export type NexiStoredMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

const STORAGE_KEY = "nexi-shared-conversation-v1";
const MAX_MESSAGES = 100;
const MAX_CONTENT_LENGTH = 12000;

export function readNexiLocalHistory(): NexiStoredMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" && item.content.trim().length > 0
      )
      .slice(-MAX_MESSAGES)
      .map((item) => ({
        role: item.role as "user" | "assistant",
        content: (item.content as string).slice(0, MAX_CONTENT_LENGTH),
        createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

export function writeNexiLocalHistory(messages: NexiStoredMessage[]) {
  if (typeof window === "undefined") return;
  try {
    const safe = messages
      .filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.trim())
      .slice(-MAX_MESSAGES)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, MAX_CONTENT_LENGTH),
        createdAt: item.createdAt || new Date().toISOString(),
      }));
    if (safe.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Browser storage may be disabled or full; chat must remain usable in memory.
  }
}

export function clearNexiLocalHistory() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
}
