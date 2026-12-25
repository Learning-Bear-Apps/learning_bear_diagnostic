// Razorpay over its REST API (no SDK). Keys come from RAZORPAY_KEY_ID and
// RAZORPAY_KEY_SECRET. Until PAYMENTS_OPEN=1 (lessons 4-6 built, live keys
// set), only test visitors (?v=test-…) are sent to the checkout.

import { createHmac, timingSafeEqual } from "node:crypto";

export const INR_PRICES = [99, 499, 999, 1499]; // 99 promo, 999 regular; the others are for pages opened before 25 Dec 2026

export function keys() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) return null;
  return { id, secret, mode: id.startsWith("rzp_live_") ? ("live" as const) : ("test" as const) };
}

/** Whether this visitor may be sent to the checkout. */
export function payable(variant: string | null) {
  return process.env.PAYMENTS_OPEN === "1" || (variant ?? "").startsWith("test-");
}

export async function razorpay<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const k = keys();
  if (!k) throw new Error("razorpay keys not set");
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${k.id}:${k.secret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`razorpay ${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
}

/** Checkout's signature: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
export function signatureOk(orderId: string, paymentId: string, signature: string) {
  const k = keys();
  if (!k) return false;
  const want = createHmac("sha256", k.secret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(want);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
