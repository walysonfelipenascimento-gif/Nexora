import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function checkGroq() {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return { configured: false, reachable: false, model: process.env.GROQ_MODEL || "openai/gpt-oss-120b" };
  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: "Bearer " + key },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const model = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b";
    const payload = response.ok ? await response.json().catch(() => null) : null;
    const modelAvailable = Array.isArray(payload?.data) && payload.data.some((item: { id?: string }) => item.id === model);
    return {
      configured: true,
      reachable: response.ok,
      model,
      modelAvailable,
      status: response.status,
    };
  } catch {
    return { configured: true, reachable: false, model: process.env.GROQ_MODEL || "openai/gpt-oss-120b" };
  }
}

async function checkGemini() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return { configured: false, reachable: false, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" };
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": key },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const model = (process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite").replace(/^models\//, "");
    const payload = response.ok ? await response.json().catch(() => null) : null;
    const modelAvailable = Array.isArray(payload?.models) && payload.models.some((item: { name?: string; supportedGenerationMethods?: string[] }) => item.name === "models/" + model && item.supportedGenerationMethods?.includes("generateContent"));
    return {
      configured: true,
      reachable: response.ok,
      model,
      modelAvailable,
      status: response.status,
    };
  } catch {
    return { configured: true, reachable: false, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" };
  }
}

export async function GET() {
  const [groq, gemini] = await Promise.all([checkGroq(), checkGemini()]);
  const primary = process.env.NEXI_PRIMARY_PROVIDER?.toLowerCase() === "gemini" ? "gemini" : "groq";
  const ready = (groq.reachable && ("modelAvailable" in groq ? groq.modelAvailable : false)) || (gemini.reachable && ("modelAvailable" in gemini ? gemini.modelAvailable : false));
  return NextResponse.json({
    provider: "multi-provider",
    primary,
    ready,
    generationVerified: false,
    readiness: "model_catalog_only",
    providers: { groq, gemini },
    checkedAt: new Date().toISOString(),
    message: ready
      ? "Pelo menos um provedor tem chave válida e modelo listado com suporte a geração."
      : "Nenhum modelo configurado foi confirmado como disponível para geração. Verifique as variáveis de modelo no Render.",
  }, { headers: { "Cache-Control": "no-store" } });
}
