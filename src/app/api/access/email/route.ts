// When the checkout gave us no email, or the send failed: the parent types one
// on the "paid" screen, and we send the access link there. Only until it's sent.

import { EMAIL, grantAccess, TOKEN } from "@/lib/access";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 500) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const token = typeof body.token === "string" ? body.token : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!TOKEN.test(token)) return Response.json({ ok: false }, { status: 400 });
  if (!EMAIL.test(email)) return Response.json({ ok: false, error: "email" }, { status: 400 });

  const db = sql();
  if (!db) return Response.json({ ok: false }, { status: 500 });
  try {
    const rows = await db`
      UPDATE payments p SET email = ${email} FROM access a
      WHERE a.token = ${token} AND p.order_id = a.order_id AND a.emailed_at IS NULL
      RETURNING p.order_id` as { order_id: string }[];
    if (!rows.length) return Response.json({ ok: false, error: "taken" }, { status: 409 });
    const access = await grantAccess(rows[0].order_id);
    return Response.json({ ok: !!access?.emailed });
  } catch (e) {
    console.error("access/email failed", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
