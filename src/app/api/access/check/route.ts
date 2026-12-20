// Whether this phone's access token opens lessons 4–10.

import { checkAccess } from "@/lib/access";

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 500) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const token = typeof body.token === "string" ? body.token : "";
  const device = typeof body.device === "string" && /^[\w-]{8,64}$/.test(body.device) ? body.device : null;
  try {
    return Response.json({ ok: await checkAccess(token, device) });
  } catch (e) {
    console.error("access/check failed", e);
    return Response.json({ ok: false, error: "server" }, { status: 500 });
  }
}
