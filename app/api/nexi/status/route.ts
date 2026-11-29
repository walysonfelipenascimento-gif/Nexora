import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function checkGroq() {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return { configured: false, reachable: false, model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile" };
  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: "Bearer " + key },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    return {
      configured: true,
      reachable: response.ok,
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      status: response.status,
    };
  } catch {
    return { configured: true, reachable: false, model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile" };
  }
}

async function checkGemini() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return { configured: false, reachable: false, model: process.env.GEMINI_MODEL || "gemini-2.5-flash" };
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": key },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    return {
      configured: true,
      reachable: response.ok,
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      status: response.status,
    };
  } catch {
    return { configured: true, reachable: false, model: process.env.GEMINI_MODEL || "gemini-2.5-flash" };
  }
}

export async function GET() {
  const [groq, gemini] = await Promise.all([checkGroq(), checkGemini()]);
  const primary = process.env.NEXI_PRIMARY_PROVIDER?.toLowerCase() === "gemini" ? "gemini" : "groq";
  const ready = groq.reachable || gemini.reachable;
  return NextResponse.json({
    provider: "multi-provider",
    primary,
    ready,
    providers: { groq, gemini },
    message: ready
      ? "Pelo menos um provedor está acessível; a geração de respostas deve ser validada em uma conversa."
      : "Nenhum provedor está configurado e acessível no momento.",
  }, { headers: { "Cache-Control": "no-store" } });
}
