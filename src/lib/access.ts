// Paid access to lessons 4–10, without a login. Each paid order gets one token.
// The phone that paid stores it (localStorage lb_access); the parent is emailed
// a link, /access/<token>, that stores it on any other phone.

import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { accessEmail, sendEmail } from "@/lib/email";
import { keys } from "@/lib/razorpay";

const SITE = "https://fractions.learningbear.app";
export const TOKEN = /^[A-Za-z0-9_-]{32}$/;
export const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,180}\.[A-Za-z]{2,24}$/;

export const accessLink = (token: string) => `${SITE}/access/${token}`;

/**
 * Give a paid order its token (once), and email the link if we have an email
 * and haven't sent it yet. Safe to call again: from the checkout and from the
 * webhook, in either order.
 */
export async function grantAccess(orderId: string): Promise<{ token: string; emailed: boolean } | null> {
  const db = sql();
  if (!db) return null;
  const paid = await db`SELECT mode, amount, payment_id, email FROM payments WHERE order_id = ${orderId} AND status = 'paid'` as
    { mode: "test" | "live"; amount: number; payment_id: string; email: string | null }[];
  if (!paid.length) return null;
  const p = paid[0];

  await db`
    INSERT INTO access (token, order_id, mode) VALUES (${randomBytes(24).toString("base64url")}, ${orderId}, ${p.mode})
    ON CONFLICT (order_id) DO NOTHING`;
  const rows = await db`SELECT token, emailed_at FROM access WHERE order_id = ${orderId}` as { token: string; emailed_at: string | null }[];
  const { token, emailed_at } = rows[0];
  if (emailed_at) return { token, emailed: true };
  if (!p.email) return { token, emailed: false };

  // Claim the send first, so the checkout and the webhook don't both email.
  const claimed = await db`UPDATE access SET emailed_at = now() WHERE order_id = ${orderId} AND emailed_at IS NULL RETURNING id` as unknown[];
  if (!claimed.length) return { token, emailed: true };
  const mail = accessEmail({ link: accessLink(token), amount: p.amount, paymentId: p.payment_id });
  const sent = await sendEmail(p.email, mail.subject, mail.html, mail.text);
  if (!sent) await db`UPDATE access SET emailed_at = NULL WHERE order_id = ${orderId}`;
  return { token, emailed: sent };
}

/**
 * Whether a token opens the lessons. Test-mode payments count only while the
 * site still runs on test keys, so they stop working once payments go live.
 */
export async function checkAccess(token: string, device: string | null): Promise<boolean> {
  const db = sql();
  if (!db || !TOKEN.test(token)) return false;
  const rows = await db`
    SELECT a.mode FROM access a JOIN payments p ON p.order_id = a.order_id
    WHERE a.token = ${token} AND NOT a.revoked AND p.status = 'paid'` as { mode: string }[];
  if (!rows.length) return false;
  if (rows[0].mode === "test" && keys()?.mode !== "test") return false;
  if (device) {
    await db`
      INSERT INTO access_devices (token, device) VALUES (${token}, ${device})
      ON CONFLICT (token, device) DO UPDATE SET last_seen = now()`;
  }
  return true;
}
