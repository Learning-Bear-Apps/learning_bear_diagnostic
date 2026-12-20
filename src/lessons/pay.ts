// Razorpay Standard Checkout: create an order on our server, open Razorpay's
// sheet, then have the server check the result before calling it paid.

import { getSessionId } from "@/lib/track";

type Result = { ok: boolean; reason?: string; mode?: string; token?: string; emailed?: boolean };
type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (e: string, f: (r: { error?: { reason?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => RzpInstance } }

function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export async function payWithRazorpay({ price, variant, after }: { price: number; variant: string; after: number | null }): Promise<Result> {
  if (!(await loadScript()) || !window.Razorpay) return { ok: false, reason: "script" };
  const res = await fetch("/api/pay/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price, variant, after, sid: getSessionId() }),
  }).catch(() => null);
  if (res?.status === 403) return { ok: false, reason: "closed" };
  const order = res?.ok ? await res.json() : null;
  if (!order?.ok) return { ok: false, reason: "order" };

  return new Promise<Result>((resolve) => {
    let settled = false;
    const done = (r: Result) => { if (!settled) { settled = true; resolve(r); } };
    const rzp = new window.Razorpay!({
      key: order.key,
      order_id: order.orderId,
      amount: order.amount,
      currency: "INR",
      name: "Learning Bear",
      description: "Fractions program: lessons 4–10",
      theme: { color: "#00897d" },
      handler: async (r: RzpResponse) => {
        const v = await fetch("/api/pay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r),
        }).catch(() => null);
        const out = v?.ok ? await v.json().catch(() => null) : null;
        done(out?.ok ? { ok: true, mode: order.mode, token: out.token, emailed: out.emailed } : { ok: false, reason: "verify" });
      },
      modal: { ondismiss: () => done({ ok: false, reason: lastError ?? "dismissed" }) },
    });
    // A failed attempt keeps the sheet open for another try; report it only if they give up.
    let lastError: string | undefined;
    rzp.on("payment.failed", (r) => { lastError = r.error?.reason ?? "failed"; });
    rzp.open();
  });
}
