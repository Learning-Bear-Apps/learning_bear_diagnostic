// Creates a Razorpay order for the fractions program at the parent's price.

import { sql } from "@/lib/db";
import { INR_PRICES, keys, payable, razorpay } from "@/lib/razorpay";

const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 2_000) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return Response.json({ ok: false }, { status: 400 }); }

  const price = typeof body.price === "number" ? body.price : NaN;
  const variant = str(body.variant, 40);
  const sid = str(body.sid, 64);
  const after = typeof body.after === "number" && Number.isInteger(body.after) ? body.after : null;
  if (!INR_PRICES.includes(price)) return Response.json({ ok: false, error: "price" }, { status: 400 });
  if (!payable(variant)) return Response.json({ ok: false, error: "closed" }, { status: 403 });

  const k = keys();
  const db = sql();
  if (!k || !db) {
    console.error("pay/order: razorpay keys or DATABASE_URL not set");
    return Response.json({ ok: false }, { status: 500 });
  }

  try {
    const order = await razorpay<{ id: string }>("/orders", {
      method: "POST",
      body: {
        amount: price * 100,
        currency: "INR",
        receipt: `lb_${Date.now()}`,
        notes: { product: "fractions-program", variant: variant ?? "", sid: sid ?? "" },
      },
    });
    await db`
      INSERT INTO payments (order_id, mode, amount, currency, variant, sid, after_lesson)
      VALUES (${order.id}, ${k.mode}, ${price}, 'INR', ${variant}, ${sid}, ${after})`;
    return Response.json({ ok: true, orderId: order.id, key: k.id, amount: price * 100, mode: k.mode });
  } catch (e) {
    console.error("pay/order failed", e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
