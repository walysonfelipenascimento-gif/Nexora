export type NexiProvider = "groq" | "gemini";
export type NexiChatMessage = { role: "user" | "assistant"; content: string };

export class NexiProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: NexiProvider,
    public readonly status: number,
    public readonly retryable: boolean,
    public readonly code: "NOT_CONFIGURED" | "UPSTREAM_ERROR" = "UPSTREAM_ERROR",
  ) {
    super(message);
    this.name = "NexiProviderError";
  }
}

function outputLimit() {
  const configured = Number(process.env.NEXI_MAX_OUTPUT_TOKENS);
  return Number.isInteger(configured) && configured >= 128 && configured <= 4096 ? configured : 1100;
}

function providerOrder(): NexiProvider[] {
  const primary = process.env.NEXI_PRIMARY_PROVIDER?.toLowerCase() === "gemini" ? "gemini" : "groq";
  const fallback = primary === "groq" ? "gemini" : "groq";
  return [primary, fallback];
}

function configuredGeminiModel() {
  return (process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash").replace(/^models\\//, "");
}

function providerConfigured(provider: NexiProvider) {
  return provider === "groq"
    ? Boolean(process.env.GROQ_API_KEY?.trim())
    : Boolean(process.env.GEMINI_API_KEY?.trim());
}

async function readProviderError(response: Response, provider: NexiProvider): Promise<NexiProviderError> {
  const payload = await response.json().catch(() => ({}));
  const retryable = response.status === 408 || response.status === 425 || response.status === 429 || response.status >= 500;
  const upstreamCode = typeof payload?.error?.status === "string" ? payload.error.status.slice(0, 80) : undefined;
  // Log only provider metadata; never log prompts, upstream bodies, or credentials.
  console.warn("[Nexi] Provider request failed", { provider, status: response.status, retryable, upstreamCode });
  return new NexiProviderError(
    response.status === 404
      ? "O modelo configurado não foi encontrado pelo provedor."
      : response.status === 401 || response.status === 403
        ? "O provedor recusou a autenticação."
        : response.status === 429
          ? "O provedor atingiu um limite de utilização."
          : "O provedor não conseguiu processar a solicitação.",
    provider,
    response.status,
    retryable,
  );
}

async function generateGroq(system: string, messages: NexiChatMessage[]): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new NexiProviderError("Groq não configurado.", "groq", 503, false, "NOT_CONFIGURED");

  let response: Response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: system },
          ...messages.map((message) => ({ role: message.role === "assistant" ? "assistant" : "user", content: message.content })),
        ],
        max_tokens: outputLimit(),
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(30000),
      cache: "no-store",
    });
  } catch {
    throw new NexiProviderError("Não foi possível alcançar o Groq.", "groq", 504, true);
  }

  if (!response.ok) throw await readProviderError(response, "groq");
  const payload = await response.json().catch(() => null);
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new NexiProviderError("O Groq não retornou uma resposta válida.", "groq", 502, true);
  }
  return content.trim();
}

async function generateGemini(system: string, messages: NexiChatMessage[]): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new NexiProviderError("Gemini não configurado.", "gemini", 503, false, "NOT_CONFIGURED");

  const model = configuredGeminiModel();
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  let response: Response;
  try {
    response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { maxOutputTokens: outputLimit(), temperature: 0.7 },
        }),
        signal: AbortSignal.timeout(30000),
        cache: "no-store",
      },
    );
  } catch {
    throw new NexiProviderError("Não foi possível alcançar o Gemini.", "gemini", 504, true);
  }

  if (!response.ok) throw await readProviderError(response, "gemini");
  const payload = await response.json().catch(() => null);
  const parts = payload?.candidates?.[0]?.content?.parts;
  const content = Array.isArray(parts)
    ? parts.map((part: { text?: unknown }) => typeof part.text === "string" ? part.text : "").join("\n").trim()
    : "";
  if (!content) {
    throw new NexiProviderError("O Gemini não retornou uma resposta textual válida.", "gemini", 502, true);
  }
  return content;
}

export async function generateNexiReply(system: string, messages: NexiChatMessage[]) {
  const configured = providerOrder().filter(providerConfigured);
  if (configured.length === 0) {
    throw new NexiProviderError("Configure GROQ_API_KEY ou GEMINI_API_KEY nas variáveis privadas do Render.", "groq", 503, false, "NOT_CONFIGURED");
  }

  let lastError: NexiProviderError | null = null;
  for (const provider of configured) {
    try {
      const reply = provider === "groq"
        ? await generateGroq(system, messages)
        : await generateGemini(system, messages);
      return { reply, provider };
    } catch (error) {
      const normalized = error instanceof NexiProviderError
        ? error
        : new NexiProviderError("Falha inesperada no provedor.", provider, 502, true);
      lastError = normalized;
      // Always try the other configured provider. A non-retryable error can
      // still be specific to one provider (invalid model, permissions, quota, etc.).
    }
  }

  throw lastError ?? new NexiProviderError("Os provedores de IA estão indisponíveis.", "groq", 503, true);
}
