// Razorpay webhook (payment.captured): marks the order paid and emails the
// access link, for the parent whose phone closed the checkout before it
// reported back. Set up in the Razorpay dashboard with the same secret as
// RAZORPAY_WEBHOOK_SECRET.

import { createHmac, timingSafeEqual } from "node:crypto";
import { EMAIL, grantAccess } from "@/lib/access";
import { sql } from "@/lib/db";

type Entity = { id: string; order_id?: string; amount: number; status: string; method?: string; email?: string };

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const text = await request.text();
  if (text.length > 50_000) return new Response(null, { status: 413 });
  const want = Buffer.from(createHmac("sha256", secret).update(text).digest("hex"));
  const got = Buffer.from(request.headers.get("x-razorpay-signature") ?? "");
  if (want.length !== got.length || !timingSafeEqual(want, got)) return new Response(null, { status: 400 });

  let body: { event?: string; payload?: { payment?: { entity?: Entity } } };
  try { body = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  const p = body.payload?.payment?.entity;
  if (body.event !== "payment.captured" || !p?.order_id) return new Response(null, { status: 200 });

  const db = sql();
  if (!db) return new Response(null, { status: 500 });
  try {
    const email = p.email && EMAIL.test(p.email) && !p.email.endsWith("@razorpay.com") ? p.email.toLowerCase() : null;
    const rows = await db`
      UPDATE payments SET payment_id = ${p.id}, method = coalesce(method, ${p.method ?? null}),
        email = coalesce(email, ${email}), status = 'paid', paid_at = coalesce(paid_at, now())
      WHERE order_id = ${p.order_id} AND amount * 100 = ${p.amount}
      RETURNING id` as unknown[];
    if (rows.length) await grantAccess(p.order_id);
    else console.error("webhook: no matching order", p.order_id);
    return new Response(null, { status: 200 });
  } catch (e) {
    console.error("webhook failed", e);
    return new Response(null, { status: 500 });
  }
}
