// Anonymous funnel events, stored in the `funnel_events` table.
// Never contains contact details: those only go to /api/early-access.

import { sql } from "@/lib/db";

const MAX_BODY = 2_000;
const EVENTS = new Set([
  "landing_viewed",
  "start_tapped",
  "taker_chosen",
  "test_started",
  "item_answered",
  "test_finished",
  "report_viewed",
  "price_clicked",
  "signup_submitted",
  "later_shared",
  "lessons_link_shared",
  "signup_viewed",
  "contact_started",
  "signup_failed",
  "practice_opened",
  "practice_saved",
  "fix_offered",
  "fix_started",
  "fix_answered",
  "fix_finished",
  "fix_skipped",
  "lesson_started",
  "lesson_step",
  "lesson_hint_shown",
  "lesson_answered",
  "lesson_finished",
  "parent_rated",
  "lesson_voice_changed",
  "lesson_next_clicked",
  "course_viewed",
  "unlock_tapped",
  "parent_step_viewed",
  "offer_viewed",
  "checkout_pay_tapped",
  "checkout_shown",
  "checkout_left",
  "checkout_contact_started",
  "checkout_contact_saved",
  "checkout_contact_failed",
  "payment_succeeded",
  "payment_failed",
  "lessons_clicked",
  "access_opened",
  "access_email_saved",
  "lesson_locked",
  "proof_step",
  "client_error",
]);

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return new Response(null, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const event = str(body.event, 40);
  const sid = str(body.sid, 64);
  if (!event || !EVENTS.has(event) || !sid) return new Response(null, { status: 400 });

  const { event: _e, sid: _s, price, currency, variant, grade, ts: _t, ...rest } = body;
  void _e; void _s; void _t;

  const db = sql();
  if (!db) return new Response(null, { status: 204 });
  try {
    await db`
      INSERT INTO funnel_events (event, sid, price, currency, variant, grade, props)
      VALUES (${event}, ${sid},
              ${typeof price === "number" ? Math.round(price) : null},
              ${str(currency, 3)}, ${str(variant, 40)}, ${str(grade, 4)},
              ${JSON.stringify(rest)}::jsonb)`;
  } catch (e) {
    console.error("event: insert failed", e);
  }
  return new Response(null, { status: 204 });
}
