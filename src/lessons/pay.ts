// Razorpay Standard Checkout: create an order on our server, open Razorpay's
// sheet, then have the server check the result before calling it paid.

import { getSessionId, track } from "@/lib/track";

type Result = { ok: boolean; reason?: string; mode?: string; token?: string; emailed?: boolean };
type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (e: string, f: (r: { error?: { reason?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => RzpInstance } }

let loading: Promise<boolean> | null = null;

/** Load Razorpay's script once. Called early (on the parent step), so the payment screen opens sooner. */
export function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  loading ??= new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => { loading = null; s.remove(); resolve(false); };
    document.body.appendChild(s);
  });
  return loading;
}

export async function payWithRazorpay({ price, variant, after, base }: { price: number; variant: string; after: number | null; base: Record<string, unknown> }): Promise<Result> {
  const tapped = performance.now();
  const since = () => Math.round(performance.now() - tapped);
  if (!(await loadRazorpay()) || !window.Razorpay) return { ok: false, reason: "script" };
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
    let shown = false;
    // Razorpay's frame posts "render" when its screen is drawn (undocumented, so only used for tracking).
    const onMessage = (e: MessageEvent) => {
      if (shown || e.origin !== "https://api.razorpay.com") return;
      let d: unknown = e.data;
      try { if (typeof d === "string") d = JSON.parse(d); } catch { return; }
      if ((d as { event?: string } | null)?.event !== "render") return;
      shown = true;
      track("checkout_shown", { ...base, ms: since() });
    };
    // Closing the tab or the in-app browser never reaches ondismiss.
    const onLeave = () => track("checkout_left", { ...base, ms: since(), shown });
    window.addEventListener("message", onMessage);
    window.addEventListener("pagehide", onLeave);
    const done = (r: Result) => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pagehide", onLeave);
      if (!settled) { settled = true; resolve(r); }
    };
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
