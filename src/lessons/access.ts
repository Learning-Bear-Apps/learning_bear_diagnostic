// This phone's paid access to lessons 4–10: the token from the checkout or from
// the emailed link, kept in localStorage and checked with the server.

import { visitorId } from "@/lib/track";

const KEY = "lb_access";

export function savedToken(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
export function saveToken(token: string) {
  try { localStorage.setItem(KEY, token); } catch { /* private mode */ }
}

/** "yes" / "no", or "unknown" when the server couldn't be asked. */
export async function hasAccess(): Promise<"yes" | "no" | "unknown"> {
  const token = savedToken();
  if (!token) return "no";
  try {
    const res = await fetch("/api/access/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, device: visitorId() }),
    });
    if (!res.ok) return "unknown";
    return (await res.json()).ok ? "yes" : "no";
  } catch {
    return "unknown";
  }
}
