# Learning Bear: fractions check (demand test)

Phase 1 of the Test + Cure plan (`learning-bear-scene-dsl/proposals/test-and-cure.md`).

A mobile-first page for ad traffic:

```
landing → class → hand phone to child → 14 questions → report (misconceptions found)
        → "lesson 1 free" → /lessons (1–3 free) → "Unlock lessons 4–10: ₹X" → Razorpay
        → lessons 4–10 open on this phone + access link emailed
```

The demand test (early-access sign-ups, no payment) passed on 20 Dec 2026 at
14.8% of children's finished checks (`docs/ad-campaign-1.md`). Now the question is
whether parents pay after the free lessons.

## Payments and access (no login)

- `POST /api/pay/order` creates a Razorpay order; `POST /api/pay/verify` checks the
  signature and the payment with Razorpay, marks it paid and returns an access token.
  `POST /api/pay/webhook` (`payment.captured`, secret `RAZORPAY_WEBHOOK_SECRET`) does
  the same for a phone that closed before the checkout reported back.
- Each paid order gets one token (`access` table). The paying phone keeps it in
  `localStorage` (`lb_access`); the parent is emailed `/access/<token>` through
  ZeptoMail (`ZEPTOMAIL_TOKEN`), which stores it on another phone. If Razorpay gave
  no email, the "paid" screen asks for one. `access_devices` records which phones
  (`lb_vid`) used each token. After a refund, set `access.revoked = true`.
- `/lesson/4`–`/lesson/10` ask `POST /api/access/check`; without access they show
  the checkout. Test-mode payments open the lessons only while the keys are test keys.
- Until `PAYMENTS_OPEN=1`, only `?v=test-…` visitors reach the checkout; others see
  "you haven't been charged" and leave a WhatsApp number.

## Run

```
npm install
npm run dev            # http://localhost:3000
npm run build && npx next start
```

## Ad campaigns

- [Campaign 1](docs/ad-campaign-1.md): setup, what happened at launch, and what to track.

## Price

`priceFor()` in `src/lib/price.ts` decides by ad label. In the launch promo (labels starting
`ad-`, plus `video` and `messenger`) people see ₹99 with ₹999 crossed out. Everyone else really
pays ₹999, which is also what learningbear.app says; keep it that way, or the crossed-out price
isn't true. Until 24 Dec 2026 each visitor was randomly shown ₹499, ₹999 or ₹1,499. Every event
records the price shown.

| URL | Price |
|---|---|
| `/?v=ad-l-99`, `/lesson/1?v=video` | ~~₹999~~ ₹99 |
| `/` | ₹999 |
| `/?v=test-promo` | ~~₹999~~ ₹99, for trying it out |
| `/?p=19&c=USD&v=us-1` | $19 |

`v` is a free-text label, one per ad, logged with every event. It is kept in
`localStorage` (`lb_v`), so a reload or a return visit without `?v=` still counts
for the ad the visitor first came from (the latest `v` wins). Funnel by ad and
price: group the query below by `variant, price`.

## Content

- `src/content/misconceptions.ts`: the 7 misconception codes and the parent-facing copy.
  The codes are shared with the Flutter app and must not change once live.
- `src/content/fractions-g6.items.json`: 14 test items (2 per misconception) in Scene
  DSL 2.1 JSON. Each wrong option that reveals a misconception is mapped in
  `diagnosis.optionMisconceptions`.
- `src/lib/diagnose.ts`: diagnosis rule. A misconception is reported if it's hit on
  2 or more items, or on 1 item when no other item probing it was answered correctly.

## Data and privacy

- **No child identity.** Only the class (6 or 7) is asked.
- **Funnel events** (`POST /api/event`): anonymous session id, step, price variant,
  answers and timings.
- **Sign-ups** (`POST /api/early-access`): the parent's WhatsApp number or email,
  consent, class, misconceptions found, price and variant.
- **Storage:** Neon Postgres, database `learning_bear_leads` in the "Learning Bear -
  DEV" project, kept separate from `learning-bear-dev` so dev refreshes don't wipe it.
  The schema is in `db/schema.sql` (`leads`, `funnel_events`); apply it with
  `psql "$DATABASE_URL" -f db/schema.sql`. Leads are unique by contact
  (case-insensitive), and a repeat sign-up updates the row and increments `signups`.
  **Move this to its own project or production before ads go live.**
- Set `SIGNUP_WEBHOOK_URL` to also forward each sign-up, e.g. to Slack or a Google Sheet.

### Useful queries

```sql
-- Funnel by price variant
SELECT variant, price,
  count(DISTINCT sid) FILTER (WHERE event = 'landing_viewed')   AS landed,
  count(DISTINCT sid) FILTER (WHERE event = 'test_started')     AS started,
  count(DISTINCT sid) FILTER (WHERE event = 'test_finished')    AS finished,
  count(DISTINCT sid) FILTER (WHERE event = 'price_clicked')    AS price_clicks,
  count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signups
FROM funnel_events GROUP BY variant, price ORDER BY variant, price;

-- How often each misconception is found
SELECT code, count(*) FROM funnel_events, jsonb_array_elements_text(props->'found') AS code
WHERE event = 'report_viewed' GROUP BY code ORDER BY count DESC;
```

## Environment

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | **Required.** Neon connection string for `learning_bear_leads` (pooled). Locally in `.env.local`, which git ignores. |
| `NEXT_PUBLIC_META_PIXEL_ID` | Loads the Meta Pixel. Sends `ViewContent` on test start, `InitiateCheckout` on price click and `Lead` on sign-up. |
| `SIGNUP_WEBHOOK_URL` | Optional. Sign-ups are POSTed here as JSON. |

## Deploy

Vercel project `learning-bear-diagnostic`, live at https://fractions.learningbear.app
(DNS in Cloudflare: CNAME `fractions`, DNS only). `/` is prerendered as a static page
and served from the CDN. Only the two `/api/*` routes run as functions, pinned to
`fra1` (Frankfurt) in `vercel.json` to sit next to the Neon database in eu-central-1.
