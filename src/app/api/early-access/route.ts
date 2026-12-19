// Early-access sign-ups: stored in the `leads` table (one row per contact; a
// repeat sign-up updates it). Optionally also forwarded to SIGNUP_WEBHOOK_URL.

import { sql } from "@/lib/db";

const MAX_BODY = 4_000;
const CODE = /^FR\.[A-Z_]+$/;

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return Response.json({ ok: false }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const contact = typeof body.contact === "string" ? body.contact.trim().slice(0, 120) : "";
  const contactType = body.contactType === "email" ? "email" : "whatsapp";
  if (!contact || body.consent !== true) return Response.json({ ok: false }, { status: 400 });

  const lead = {
    contact,
    contactType,
    grade: typeof body.grade === "string" ? body.grade.slice(0, 4) : null,
    found: Array.isArray(body.found) ? body.found.filter((c): c is string => typeof c === "string" && CODE.test(c)).slice(0, 10) : [],
    price: typeof body.price === "number" && Number.isFinite(body.price) ? Math.round(body.price) : null,
    currency: body.currency === "USD" ? "USD" : "INR",
    variant: typeof body.variant === "string" ? body.variant.slice(0, 40) : null,
    sid: typeof body.sid === "string" ? body.sid.slice(0, 64) : null,
  };

  const db = sql();
  if (!db) {
    console.error("early-access: DATABASE_URL not set");
    return Response.json({ ok: false }, { status: 500 });
  }
  const save = () => db`
      INSERT INTO leads (contact, contact_type, consent, grade, found, price, currency, variant, sid)
      VALUES (${lead.contact}, ${lead.contactType}, true, ${lead.grade}, ${lead.found}, ${lead.price}, ${lead.currency}, ${lead.variant}, ${lead.sid})
      ON CONFLICT (lower(contact)) DO UPDATE SET
        updated_at = now(), contact_type = EXCLUDED.contact_type,
        grade = COALESCE(EXCLUDED.grade, leads.grade),
        found = CASE WHEN cardinality(EXCLUDED.found) > 0 THEN EXCLUDED.found ELSE leads.found END,
        price = EXCLUDED.price, currency = EXCLUDED.currency,
        variant = EXCLUDED.variant, sid = EXCLUDED.sid, signups = leads.signups + 1`;
  try {
    try {
      await save();
    } catch (e) {
      // One retry rides out a brief database hiccup.
      console.error("early-access: insert failed, retrying", e);
      await new Promise((r) => setTimeout(r, 300));
      await save();
    }
  } catch (e) {
    console.error("early-access: insert failed", e);
    return Response.json({ ok: false }, { status: 500 });
  }

  const webhook = process.env.SIGNUP_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "early_access", at: new Date().toISOString(), ...lead }),
      });
    } catch (e) {
      console.error("early-access: webhook failed", e);
    }
  }

  return Response.json({ ok: true });
}
