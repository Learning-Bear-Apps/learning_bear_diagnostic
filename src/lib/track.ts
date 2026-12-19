// Funnel tracking. No personal data goes through here: only an anonymous
// session id, the price variant and step names. Contact details are sent only
// by the early-access form, to /api/early-access.

export type FunnelEvent =
  | "landing_viewed"
  | "start_tapped"
  | "taker_chosen"
  | "test_started"
  | "item_answered"
  | "test_finished"
  | "report_viewed"
  | "price_clicked"
  | "signup_submitted"
  | "later_shared"
  | "signup_viewed"
  | "contact_started"
  | "signup_failed"
  | "practice_opened"
  | "practice_saved"
  | "fix_offered"
  | "fix_started"
  | "fix_answered"
  | "fix_finished"
  | "fix_skipped"
  | "lesson_started"
  | "lesson_step"
  | "lesson_hint_shown"
  | "lesson_answered"
  | "lesson_finished"
  | "parent_rated"
  | "lesson_voice_changed"
  | "lesson_next_clicked"
  | "course_viewed"
  | "unlock_tapped"
  | "checkout_pay_tapped"
  | "checkout_contact_started"
  | "checkout_contact_saved"
  | "checkout_contact_failed"
  | "payment_succeeded"
  | "payment_failed"
  | "client_error";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

let sessionId: string | null = null;

export function getSessionId(): string {
  if (sessionId) return sessionId;
  try {
    sessionId = sessionStorage.getItem("lb_sid");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem("lb_sid", sessionId);
    }
  } catch {
    sessionId = crypto.randomUUID();
  }
  return sessionId;
}

// Meta standard events, so ad sets can optimise for them.
const META_EVENTS: Partial<Record<FunnelEvent, string>> = {
  test_started: "ViewContent",
  test_finished: "CompleteRegistration", // all 14 answered; an ad goal with more volume than sign-ups
  price_clicked: "InitiateCheckout",
  signup_submitted: "Lead",
};

/**
 * Which browser the visit came through: ad clicks open inside the Facebook or
 * Instagram app's own browser, which behaves differently from Chrome/Safari.
 */
function browserInfo(): { inapp: string; os: string } {
  const ua = navigator.userAgent;
  const inapp = /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(ua) ? "facebook" : "none";
  const os = /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "other";
  return { inapp, os };
}

export function track(event: FunnelEvent, props: Record<string, unknown> = {}) {
  const body = JSON.stringify({
    event,
    sid: getSessionId(),
    ts: Date.now(),
    path: (location.pathname + location.search).slice(0, 300),
    ...browserInfo(),
    ...props,
  });
  try {
    if (!navigator.sendBeacon?.("/api/event", new Blob([body], { type: "application/json" }))) {
      void fetch("/api/event", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
    }
  } catch {
    // Tracking must never break the test.
  }
  const meta = META_EVENTS[event];
  // "Just curious" adults are not who the ads should look for, so their
  // finishes are not reported to Meta as an ad goal.
  if (event === "test_finished" && props.taker === "curious") return;
  if (meta && window.fbq) {
    window.fbq("track", meta, { value: props.price, currency: props.currency });
  }
}

let errorsSent = 0;

/**
 * Report uncaught browser errors as funnel events (at most 3 per page load),
 * so a page that breaks only in some browsers shows up in the data.
 */
export function watchErrors(step: () => string): () => void {
  const report = (message: string, source?: string, line?: number) => {
    if (errorsSent >= 3) return;
    errorsSent += 1;
    track("client_error", { message: message.slice(0, 300), source: source?.slice(0, 200), line, step: step() });
  };
  const onError = (e: ErrorEvent) => report(e.message || String(e.error), e.filename, e.lineno);
  const onRejection = (e: PromiseRejectionEvent) => report(`unhandled rejection: ${String(e.reason)}`);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
