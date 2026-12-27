"use client";

// The course view, shown to the parent after every lesson (and at /lessons):
// lessons 1–3 free, 4–10 locked until paid. "Unlock" opens the checkout; a
// verified payment stores an access token on this phone and emails the parent a
// link that opens the lessons on another phone (src/lib/access.ts). While
// payments are closed to ad visitors (PAYMENTS_OPEN unset), "Pay" takes no money
// and asks for a WhatsApp number instead.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSessionId, track } from "@/lib/track";
import { checkGaps, hasSignedUp, lessonResults, lessonsDone, markSignedUp, priceFor, rememberedTaker, rupees } from "@/lib/price";
import { hasAccess, saveToken, savedToken } from "./access";
import { lessons } from "./index";
import { GAP_TOPICS } from "@/content/plan";
import { MISCONCEPTIONS } from "@/content/misconceptions";
import { loadRazorpay, payWithRazorpay } from "./pay";

const FREE = [1, 2, 3];
const PAID = [4, 5, 6, 7, 8, 9, 10];

/** Taps this soon after the offer appears are a double tap on the button before it, not a decision. */
const TAP_GUARD_MS = 1000;

type View = "list" | "parent" | "checkout" | "paid" | "bought";

export function Course({ after, variant, locked, onUnlocked }: { after?: number; variant: string; locked?: number; onUnlocked?: () => void }) {
  const router = useRouter();
  const { price, was } = priceFor(variant);
  const [done] = useState(lessonsDone);
  const [who] = useState(rememberedTaker);
  const [view, setView] = useState<View>(locked ? "parent" : "list");
  const [payState, setPayState] = useState<"idle" | "opening" | "failed">("idle");
  const [payMode, setPayMode] = useState<string>("");
  const [emailed, setEmailed] = useState(false);
  const [access, setAccess] = useState<"checking" | "yes" | "no">(() => (savedToken() ? "checking" : "no"));
  const base = { variant, price, was, currency: "INR", after: after ?? null };
  const label = rupees(price);
  const open = access === "yes";
  const next = [...FREE, ...(open ? PAID : [])].find((n) => !done.includes(n));

  useEffect(() => {
    track("course_viewed", { ...base, done, ...(locked ? { locked } : {}) });
    if (savedToken()) void hasAccess().then((a) => setAccess(a === "no" ? "no" : "yes"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shownAt = useRef(0);
  useEffect(() => {
    window.scrollTo(0, 0);
    shownAt.current = performance.now();
    if (view === "parent") { track("parent_step_viewed", { ...base, ...(locked ? { locked } : {}) }); void loadRazorpay(); }
    if (view === "checkout") track("offer_viewed", base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const start = (n: number, from: string) => {
    track("lesson_next_clicked", { ...base, next: n, from });
    // Paid on the locked lesson's own page: the URL is already right, so open it here.
    if (n === locked && onUnlocked) { onUnlocked(); return; }
    router.push(`/lesson/${n}?v=${encodeURIComponent(variant)}`);
  };
  const unlock = (how: string, lesson?: number) => {
    track("unlock_tapped", { ...base, how, ...(lesson ? { lesson } : {}) });
    setView("parent");
  };

  // The child is often still holding the phone here. The button sits mid-screen,
  // away from "Unlock" at the bottom, so a double tap can't skip this step.
  if (view === "parent") {
    return (
      <Page footer={null}>
        <BackLink onClick={() => setView("list")} />
        <div className="mt-24 text-center">
          <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">FOR PARENTS</p>
          <h1 className="mt-2 text-2xl font-extrabold">Please give the phone to your mum or dad</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">The next page shows them how you did, and the price of lessons 4–10.</p>
          <div className="mt-8"><Btn onClick={() => { if (performance.now() - shownAt.current >= TAP_GUARD_MS) setView("checkout"); }}>I&apos;m the parent</Btn></div>
        </div>
      </Page>
    );
  }

  if (view === "checkout") {
    const pay = () => {
      if (performance.now() - shownAt.current < TAP_GUARD_MS) return;
      track("checkout_pay_tapped", { ...base, read_ms: Math.round(performance.now() - shownAt.current) });
      setPayState("opening");
      void payWithRazorpay({ price, variant, after: after ?? null, base }).then((r) => {
        if (r.reason === "closed") { track("payment_failed", { ...base, reason: "closed" }); setPayState("idle"); setView("paid"); return; }
        track(r.ok ? "payment_succeeded" : "payment_failed", { ...base, reason: r.reason, mode: r.mode });
        if (r.ok && r.token) {
          saveToken(r.token);
          setAccess("yes"); setEmailed(!!r.emailed); setPayMode(r.mode ?? ""); setView("bought"); setPayState("idle");
        } else setPayState(r.reason === "dismissed" ? "idle" : "failed");
      });
    };
    return (
      <Page footer={null}>
        <BackLink onClick={() => setView("list")} />
        <p className="mt-4 text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">FOR THE PARENT</p>
        <h1 className="mt-1 text-2xl font-extrabold">The full fractions program</h1>
        {locked && <p className="mt-2 text-base text-[var(--lb-muted)]">Lesson {locked} is part of the full program.</p>}
        <SoFar />
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-4xl font-extrabold">
          <Was amount={was} className="text-2xl" /> {label}
          {was && <span className="rounded-full bg-[var(--lb-teal-soft)] px-3 py-1 text-sm font-extrabold text-[var(--lb-teal-dark)]">Launch price</span>}
        </p>
        <p className="text-base text-[var(--lb-muted)]">One payment for lessons 4–10. No subscription.</p>
        <div className="mt-4">
          {payState === "failed" && <p className="mb-2 text-center text-sm font-semibold text-red-600">The payment didn&apos;t go through, and you weren&apos;t charged. Please try again.</p>}
          <Btn disabled={payState === "opening"} onClick={pay}>{payState === "opening" ? "Opening secure payment…" : `Pay ${label}`}</Btn>
          <p className="mt-3 text-center text-sm text-[var(--lb-muted)]">
            {payState === "opening" ? "This can take a few seconds." : <>Next: enter your mobile number and choose your UPI app. If Instagram or Facebook asks, tap <b>Continue</b>. The payment may show the name <b>N Siva Prasad</b>, the founder of Learning Bear. Payments are handled by Razorpay.</>}
          </p>
        </div>
        <ul className="mt-6 space-y-3 text-lg">
          {[
            "All 7 lessons, 4 to 10, open straight away",
            "A re-check at the end that shows which gaps are gone",
            "Works on any phone: we email you a link",
            "Full refund if you're not happy",
          ].map((t) => (
            <li key={t} className="flex gap-3"><Tick /> <span>{t}</span></li>
          ))}
        </ul>
        <ol className="mt-6 space-y-1 text-base text-[var(--lb-muted)]">
          {PAID.map((n) => <li key={n}>Lesson {n}: {lessons[n].title}</li>)}
        </ol>
      </Page>
    );
  }

  if (view === "bought") {
    const first = PAID.find((n) => !done.includes(n)) ?? 4;
    return (
      <Page footer={<Btn onClick={() => start(first, "bought")}>Start lesson {first}: {lessons[first].title}</Btn>}>
        <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-teal-soft)] text-3xl">🎉</div>
        <h1 className="mt-4 text-2xl font-extrabold">Payment received{payMode === "test" ? " (test)" : ""}</h1>
        <p className="mt-3 text-lg">
          Thank you! Lessons 4 to 10 are now open on this phone.
        </p>
        <AccessLink base={base} emailed={emailed} />
      </Page>
    );
  }

  if (view === "paid") {
    return (
      <Page footer={<Btn kind="ghost" onClick={() => setView("list")}>Back to the lessons</Btn>}>
        <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-teal-soft)] text-3xl">🔔</div>
        <h1 className="mt-4 text-2xl font-extrabold">You haven&apos;t been charged</h1>
        <p className="mt-3 text-lg">
          Payments open in a few days, so no money was taken. We&apos;ll message you on WhatsApp the day they open, at <b>{label}</b>, the price you saw today.
        </p>
        <Contact base={base} />
      </Page>
    );
  }

  return (
    <Page footer={
      open ? (next ? <Btn onClick={() => start(next, "course")}>Start lesson {next}: {lessons[next].title}</Btn> : null)
      : next ? (
        <div className="space-y-2">
          <Btn onClick={() => start(next, "course")}>Start lesson {next}: {lessons[next].title}</Btn>
          <Btn kind="ghost" onClick={() => unlock("button")}>Unlock lessons 4–10: <Was amount={was} /> {label}</Btn>
        </div>
      ) : <Btn onClick={() => unlock("button")}>Unlock lessons 4–10: <Was amount={was} onDark /> {label}</Btn>
    }>
      <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">FRACTIONS · CLASS {who.grade ?? "6–7"}</p>
      <h1 className="mt-1 text-2xl font-extrabold">{after ? `Lesson ${after} done!` : "Your fractions course"}</h1>
      <p className="mt-1 text-base text-[var(--lb-muted)]">
        {open ? "The full program is open on this phone."
          : next ? "Three free lessons, then the full program."
          : "That's all three free lessons. Unlock the rest of the program."}
      </p>
      {!open && done.length === 0 && who.taker && who.taker !== "child" && <ForTheChild base={base} />}
      <ol className="mt-5 space-y-2">
        {[...FREE, ...(open ? PAID : [])].map((n) => {
          const isDone = done.includes(n);
          const isNext = n === next;
          return (
            <li key={n}>
              <button onClick={() => start(n, isDone ? "course_redo" : "course_row")}
                className={`flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-[0_2px_0_var(--lb-border)] ${isNext ? "border-2 border-[var(--lb-teal)]" : "border-2 border-transparent"}`}>
                <Badge kind={isDone ? "done" : "open"} n={n} />
                <span className="flex-1">
                  <span className="block text-xs font-black tracking-[0.08em] text-[var(--lb-muted)]">LESSON {n}{n <= 3 && !open ? " · FREE" : ""}</span>
                  <span className="block font-bold">{lessons[n].title}</span>
                </span>
                {isDone ? <span className="text-sm font-bold text-[var(--lb-teal-dark)]">Done</span>
                  : isNext ? <span className="rounded-full bg-[var(--lb-teal)] px-2.5 py-1 text-xs font-extrabold text-white">Up next</span> : null}
              </button>
            </li>
          );
        })}
        {!open && PAID.map((n) => (
          <li key={n}>
            <button onClick={() => unlock("locked_row", n)}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-transparent bg-[#eef2f1] p-3 text-left text-[#7d8c89]">
              <Badge kind="locked" n={n} />
              <span className="flex-1">
                <span className="block text-xs font-black tracking-[0.08em]">LESSON {n}</span>
                <span className="block font-bold">{lessons[n].title}</span>
              </span>
              <span className="text-sm font-bold">{access === "checking" ? "…" : "Locked"}</span>
            </button>
          </li>
        ))}
      </ol>
      {!open && <p className="mt-5 text-center text-base text-[var(--lb-muted)]">Lessons 4–10: <Was amount={was} /> <b className="text-[var(--lb-ink,inherit)]">{label}</b>, one payment</p>}
    </Page>
  );
}

/** The regular price, crossed out, for people in the promo. */
function Was({ amount, className = "", onDark }: { amount: number | null; className?: string; onDark?: boolean }) {
  if (!amount) return null;
  return (
    <s className={`font-semibold ${onDark ? "opacity-80" : "text-[var(--lb-muted)]"} ${className}`}>
      <span className="sr-only">Regular price </span>{rupees(amount)}
    </s>
  );
}

/** What this phone knows about the child: gaps from the check, and the questions at the end of each free lesson. */
function SoFar() {
  const [results] = useState(lessonResults);
  const [gaps] = useState(() => MISCONCEPTIONS.filter((m) => checkGaps().includes(m.code)).map((m) => GAP_TOPICS[m.code].title));
  const rows = FREE.filter((n) => results[n]);
  if (!rows.length && !gaps.length) return null;
  return (
    <div className="mt-4 rounded-2xl bg-white p-4 shadow-[0_2px_0_var(--lb-border)]">
      <p className="text-xs font-black tracking-[0.1em] text-[var(--lb-muted)]">YOUR CHILD SO FAR</p>
      {gaps.length > 0 && <p className="mt-2 text-base">Gaps the check found: <b>{gaps.join(", ")}</b></p>}
      {rows.length > 0 && (
        <ul className="mt-2 space-y-1 text-base">
          {rows.map((n) => (
            <li key={n} className="flex justify-between gap-3">
              <span>{lessons[n].title}</span>
              <b className="flex-none">{results[n].right} of {results[n].total} right</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A parent who took the check alone: the lessons are for the child, so offer a link for later. */
function ForTheChild({ base }: { base: Record<string, unknown> }) {
  const send = () => {
    track("lessons_link_shared", base);
    const url = `https://fractions.learningbear.app/lessons?v=${encodeURIComponent(String(base.variant ?? "later"))}`;
    const text = `Free fractions lessons for my child, about 5 minutes each (turn the sound on): ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <div className="mt-4 rounded-2xl bg-[var(--lb-teal-soft)] p-4">
      <p className="text-base">
        <b>These lessons are for your child:</b> about 5 minutes each, with sound. Do lesson 1 together now, or send yourself the link for tonight.
      </p>
      <button onClick={send} className="mt-3 w-full rounded-2xl border-2 border-[var(--lb-border)] bg-white px-5 py-3 text-base font-bold text-[var(--lb-teal-dark)]">
        Send me the link on WhatsApp
      </button>
    </div>
  );
}

/** After paying: the emailed link, or a box to email it, plus "send to my WhatsApp". */
function AccessLink({ base, emailed }: { base: Record<string, unknown>; emailed: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "invalid" | "error" | "sent">(emailed ? "sent" : "idle");
  const token = savedToken();
  const link = token ? `https://fractions.learningbear.app/access/${token}` : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) { setState("invalid"); return; }
    setState("sending");
    const res = await fetch("/api/access/email", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email: email.trim() }),
    }).catch(() => null);
    const ok = res?.ok && (await res.json().catch(() => null))?.ok;
    track("access_email_saved", { ...base, ok: !!ok });
    setState(ok ? "sent" : "error");
  };

  return (
    <div className="mt-5 space-y-4">
      {state === "sent" ? (
        <p className="rounded-2xl bg-[var(--lb-teal-soft)] p-4 text-base">
          We&apos;ve emailed you a link that opens the lessons on any phone or tablet. Check your inbox (and spam) for &quot;Your Learning Bear lessons are unlocked&quot;.
        </p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="em" className="block font-semibold">Your email, for a link that opens the lessons on another phone</label>
          <input id="em" type="email" inputMode="email" autoComplete="email" value={email}
            onChange={(e) => { setEmail(e.target.value); if (state === "invalid") setState("idle"); }}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-2xl border-2 border-[var(--lb-border)] bg-white px-4 py-4 text-lg outline-none focus:border-[var(--lb-teal)]" />
          {state === "invalid" && <p className="mt-2 text-sm font-semibold text-red-600">Please check the email address.</p>}
          {state === "error" && <p className="mt-2 text-sm font-semibold text-red-600">That didn&apos;t send. Please try again, or use WhatsApp below.</p>}
          <div className="mt-3"><Btn type="submit" kind="ghost" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Email me the link"}</Btn></div>
        </form>
      )}
      {link && (
        <a href={`https://wa.me/?text=${encodeURIComponent(`My Learning Bear lessons: ${link}`)}`} target="_blank" rel="noopener"
          className="block text-center text-base font-bold text-[var(--lb-teal-dark)] underline">Send the link to my WhatsApp</a>
      )}
    </div>
  );
}

/** WhatsApp number for the "lessons are open" message, unless this phone already gave one. */
function Contact({ base }: { base: Record<string, unknown> }) {
  const [known] = useState(hasSignedUp);
  const [number, setNumber] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "invalid" | "error" | "saved">("idle");
  const typed = useRef(false);
  const digits = number.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

  if (known) return <p className="mt-4 text-base text-[var(--lb-muted)]">We&apos;ll use the WhatsApp number you gave us.</p>;
  if (state === "saved") return <p className="mt-5 rounded-2xl bg-[var(--lb-teal-soft)] p-4 font-bold">Saved. We&apos;ll message you once, when the lessons open.</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(digits)) { setState("invalid"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: `+91${digits}`, contactType: "whatsapp", consent: true,
          price: base.price, currency: "INR", variant: base.variant, sid: getSessionId(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      markSignedUp();
      track("checkout_contact_saved", base);
      setState("saved");
    } catch (err) {
      track("checkout_contact_failed", { ...base, detail: String(err).slice(0, 80) });
      setState("error");
    }
  };

  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="wa" className="block font-semibold">Your WhatsApp number</label>
      <div className="mt-2 flex items-stretch rounded-2xl border-2 border-[var(--lb-border)] bg-white focus-within:border-[var(--lb-teal)]">
        <span className="flex items-center pl-4 pr-2 text-lg font-semibold text-[var(--lb-muted)]">+91</span>
        <input id="wa" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={number}
          onChange={(e) => {
            if (!typed.current && e.target.value) { typed.current = true; track("checkout_contact_started", base); }
            setNumber(e.target.value);
            if (state === "invalid") setState("idle");
          }}
          placeholder="98xxx xxxxx" className="w-full rounded-r-2xl bg-transparent py-4 pr-4 text-lg outline-none" />
      </div>
      {state === "invalid" && <p className="mt-2 text-sm font-semibold text-red-600">Please enter a 10-digit mobile number.</p>}
      {state === "error" && <p className="mt-2 text-sm font-semibold text-red-600">That didn&apos;t save. Please try again.</p>}
      <p className="mt-3 text-xs text-[var(--lb-muted)]">
        By tapping, you confirm you&apos;re the parent or guardian and agree Learning Bear may message you about this program. No spam, no calls. <Link href="/privacy" target="_blank" className="underline">Privacy</Link>
      </p>
      <div className="mt-3"><Btn type="submit" disabled={state === "sending"}>{state === "sending" ? "Saving…" : "Message me when they open"}</Btn></div>
    </form>
  );
}

function Page({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-6 pb-[max(20px,env(safe-area-inset-bottom))]">
      <div className="flex-1">{children}</div>
      {footer && <div className="sticky bottom-0 bg-[var(--lb-bg)] pt-4 pb-1">{footer}</div>}
    </main>
  );
}

function Btn({ children, onClick, kind = "primary", type = "button", disabled }: {
  children: React.ReactNode; onClick?: () => void; kind?: "primary" | "ghost"; type?: "button" | "submit"; disabled?: boolean;
}) {
  const look = kind === "primary"
    ? "bg-[var(--lb-teal-dark)] text-white shadow-[0_6px_0_#00695f] active:translate-y-[3px] active:shadow-none"
    : "border-2 border-[var(--lb-border)] bg-white text-[var(--lb-teal-dark)]";
  return <button type={type} onClick={onClick} disabled={disabled} className={`w-full rounded-2xl px-5 py-4 text-lg font-bold transition disabled:opacity-50 ${look}`}>{children}</button>;
}

function BackLink({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="text-base font-bold text-[var(--lb-teal-dark)]">‹ Back to the lessons</button>;
}

function Tick() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" className="mt-0.5 flex-none" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="var(--lb-teal-soft)" />
      <path d="M7 12.5l3.2 3.2L17 9" stroke="var(--lb-teal-dark)" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Badge({ kind, n }: { kind: "done" | "open" | "locked" | "soon"; n: number }) {
  const ring = "flex h-10 w-10 flex-none items-center justify-center rounded-full text-base font-extrabold";
  if (kind === "done") {
    return (
      <span className={`${ring} bg-[var(--lb-teal)] text-white`} aria-label="Done">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
    );
  }
  if (kind === "locked") {
    return (
      <span className={`${ring} bg-[#dfe6e4]`} aria-label="Locked">
        <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
          <rect x="2" y="8.5" width="14" height="10" rx="2.5" fill="#8a9895" />
          <path d="M5 8.5V6a4 4 0 018 0v2.5" stroke="#8a9895" strokeWidth="2.4" fill="none" />
        </svg>
      </span>
    );
  }
  if (kind === "soon") return <span className={`${ring} border-2 border-dashed border-[#d5dfdd]`}>{n}</span>;
  return <span className={`${ring} bg-[var(--lb-teal-soft)] text-[var(--lb-teal-dark)]`}>{n}</span>;
}
