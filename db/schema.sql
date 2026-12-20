-- Schema for the fractions check (learning_bear_diagnostic).
-- Apply with: psql "$DATABASE_URL" -f db/schema.sql   (idempotent)

-- Early-access sign-ups. One row per contact; a repeat sign-up updates it.
CREATE TABLE IF NOT EXISTS leads (
  id            bigserial PRIMARY KEY,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  contact       text        NOT NULL,
  contact_type  text        NOT NULL CHECK (contact_type IN ('email', 'whatsapp')),
  consent       boolean     NOT NULL,
  grade         text,
  found         text[]      NOT NULL DEFAULT '{}',   -- misconception codes, e.g. FR.BIGGER_DENOM
  price         integer,
  currency      text,
  variant       text,                                -- ad set / price variant label (?v=)
  sid           text,                                -- anonymous session id, joins to funnel_events
  signups       integer     NOT NULL DEFAULT 1
);
CREATE UNIQUE INDEX IF NOT EXISTS leads_contact_key ON leads (lower(contact));

-- Anonymous funnel events: landing_viewed … signup_submitted.
CREATE TABLE IF NOT EXISTS funnel_events (
  id          bigserial PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now(),
  event       text        NOT NULL,
  sid         text        NOT NULL,
  price       integer,
  currency    text,
  variant     text,
  grade       text,
  props       jsonb       NOT NULL DEFAULT '{}'      -- item id, option, ms, found, …
);
CREATE INDEX IF NOT EXISTS funnel_events_event_created ON funnel_events (event, created_at);
CREATE INDEX IF NOT EXISTS funnel_events_sid ON funnel_events (sid);

-- Razorpay payments for the fractions program. One row per order; `status`
-- goes created -> paid once the checkout's signature checks out.
CREATE TABLE IF NOT EXISTS payments (
  id            bigserial PRIMARY KEY,
  created_at    timestamptz NOT NULL DEFAULT now(),
  paid_at       timestamptz,
  order_id      text        NOT NULL UNIQUE,         -- Razorpay order_…
  payment_id    text,                                -- Razorpay pay_…
  status        text        NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed')),
  mode          text        NOT NULL CHECK (mode IN ('test', 'live')),
  amount        integer     NOT NULL,                -- rupees
  currency      text        NOT NULL DEFAULT 'INR',
  method        text,                                -- upi, card, …
  variant       text,
  sid           text,
  after_lesson  integer
);

-- Paid access (20 Dec 2026). The checkout's email goes on the payment; each
-- paid order gets one access token. The phone that paid keeps the token, and
-- the parent is emailed a link (/access/<token>) to open the lessons elsewhere.
ALTER TABLE payments ADD COLUMN IF NOT EXISTS email text;

CREATE TABLE IF NOT EXISTS access (
  id          bigserial PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now(),
  token       text        NOT NULL UNIQUE,
  order_id    text        NOT NULL UNIQUE REFERENCES payments (order_id),
  mode        text        NOT NULL CHECK (mode IN ('test', 'live')),
  emailed_at  timestamptz,
  revoked     boolean     NOT NULL DEFAULT false        -- set by hand after a refund
);

-- Phones that have opened the lessons with a token (visitor id, lb_vid), to see
-- whether links get shared.
CREATE TABLE IF NOT EXISTS access_devices (
  token       text        NOT NULL,
  device      text        NOT NULL,
  first_seen  timestamptz NOT NULL DEFAULT now(),
  last_seen   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (token, device)
);
