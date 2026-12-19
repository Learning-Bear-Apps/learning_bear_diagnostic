// Confirms a checkout payment: checks Razorpay's signature, then asks Razorpay
// for the payment itself before marking the order paid.

import { sql } from "@/lib/db";
import { razorpay, signatureOk } from "@/lib/razorpay";

const ID = /^[A-Za-z0-9_]{6,40}$/;

type Payment = { id: string; order_id: string; status: string; amount: number; method?: string };

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 2_000) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return Response.json({ ok: false }, { status: 400 }); }

  const orderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");
  if (!ID.test(orderId) || !ID.test(paymentId) || !/^[a-f0-9]{64}$/.test(signature)) {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!signatureOk(orderId, paymentId, signature)) return Response.json({ ok: false, error: "signature" }, { status: 400 });

  const db = sql();
  if (!db) return Response.json({ ok: false }, { status: 500 });
  try {
    const rows = await db`SELECT amount FROM payments WHERE order_id = ${orderId}` as { amount: number }[];
    if (!rows.length) return Response.json({ ok: false, error: "order" }, { status: 404 });
    const p = await razorpay<Payment>(`/payments/${paymentId}`);
    const good = p.order_id === orderId && p.amount === rows[0].amount * 100 && (p.status === "captured" || p.status === "authorized");
    await db`
      UPDATE payments SET payment_id = ${paymentId}, method = ${p.method ?? null},
        status = ${good ? "paid" : "failed"}, paid_at = ${good ? new Date().toISOString() : null}
      WHERE order_id = ${orderId}`;
    return good ? Response.json({ ok: true }) : Response.json({ ok: false, error: p.status }, { status: 402 });
  } catch (e) {
    console.error("pay/verify failed", e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
