"use client";

// The course view, shown to the parent after every lesson (and at /lessons):
// lessons 1–3 free, 4–6 locked, 7–10 coming soon. "Unlock" leads to a checkout
// that takes no money: lessons 4–10 aren't open yet, and the screen after
// "Pay" says so (stage 1 checkout in docs/free-lessons-plan.md).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSessionId, track } from "@/lib/track";
import { assignedPrice, hasSignedUp, lessonsDone, markSignedUp, rupees } from "@/lib/price";
import { lessons } from "./index";
import { markPaid, payWithRazorpay } from "./pay";

const FREE = [1, 2, 3];
const LOCKED: { n: number; title: string }[] = [
  { n: 4, title: "A fraction is one number" },
  { n: 5, title: "Comparing fractions" },
  { n: 6, title: "Equal parts" },
];
const SOON = [7, 8, 9, 10];

type View = "list" | "checkout" | "paid" | "bought";

export function Course({ after, variant }: { after?: number; variant: string }) {
  const router = useRouter();
  const [price] = useState(assignedPrice);
  const [done] = useState(lessonsDone);
  const [view, setView] = useState<View>("list");
  const [payState, setPayState] = useState<"idle" | "opening" | "failed">("idle");
  const [payMode, setPayMode] = useState<string>("");
  const base = { variant, price, currency: "INR", after: after ?? null };
  const label = rupees(price);
  const next = FREE.find((n) => !done.includes(n));

  useEffect(() => {
    track("course_viewed", { ...base, done });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  const start = (n: number, from: string) => {
    track("lesson_next_clicked", { ...base, next: n, from });
    router.push(`/lesson/${n}?v=${encodeURIComponent(variant)}`);
  };
  const unlock = (how: string, lesson?: number) => {
    track("unlock_tapped", { ...base, how, ...(lesson ? { lesson } : {}) });
    setView("checkout");
  };

  if (view === "checkout") {
    return (
      <Page footer={
        <div>
          {payState === "failed" && <p className="mb-2 text-center text-sm font-semibold text-red-600">The payment didn&apos;t go through, and you weren&apos;t charged. Please try again.</p>}
          <Btn disabled={payState === "opening"} onClick={() => {
            track("checkout_pay_tapped", base);
            if (!variant.startsWith("test-")) { setView("paid"); return; }
            setPayState("opening");
            void payWithRazorpay({ price, variant, after: after ?? null }).then((r) => {
              track(r.ok ? "payment_succeeded" : "payment_failed", { ...base, reason: r.reason });
              if (r.ok) { setPayMode(r.mode ?? ""); markPaid(); setView("bought"); setPayState("idle"); }
              else setPayState(r.reason === "dismissed" ? "idle" : "failed");
            });
          }}>{payState === "opening" ? "Opening…" : `Pay ${label} with UPI`}</Btn>
        </div>
      }>
        <BackLink onClick={() => setView("list")} />
        <p className="mt-4 text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">UNLOCK LESSONS 4–10</p>
        <h1 className="mt-1 text-2xl font-extrabold">The full fractions program</h1>
        <p className="mt-4 text-4xl font-extrabold">{label}</p>
        <p className="text-base text-[var(--lb-muted)]">One payment. No subscription.</p>
        <ul className="mt-6 space-y-3 text-lg">
          {[
            "Lessons 4, 5 and 6 straight away",
            "A new lesson every few days, up to lesson 10",
            "A re-check at the end that shows the gaps are gone",
            "Full refund if a lesson is late, or if you're not happy",
          ].map((t) => (
            <li key={t} className="flex gap-3"><Tick /> <span>{t}</span></li>
          ))}
        </ul>
      </Page>
    );
  }

  if (view === "bought") {
    return (
      <Page footer={<Btn kind="ghost" onClick={() => setView("list")}>Back to the lessons</Btn>}>
        <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-teal-soft)] text-3xl">🎉</div>
        <h1 className="mt-4 text-2xl font-extrabold">Payment received{payMode === "test" ? " (test)" : ""}</h1>
        <p className="mt-3 text-lg">
          Thank you! You&apos;ve paid <b>{label}</b> for the full fractions program. Lessons 4–6 open on this phone as soon as they&apos;re ready, and we&apos;ll message you each time a new one opens.
        </p>
        <Contact base={base} />
      </Page>
    );
  }

  if (view === "paid") {
    return (
      <Page footer={<Btn kind="ghost" onClick={() => setView("list")}>Back to the lessons</Btn>}>
        <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--lb-teal-soft)] text-3xl">🔔</div>
        <h1 className="mt-4 text-2xl font-extrabold">You haven&apos;t been charged</h1>
        <p className="mt-3 text-lg">
          Lessons 4–10 aren&apos;t open yet, so no payment was taken. We&apos;ll message you on WhatsApp the day they open, at <b>{label}</b>, the price you saw today.
        </p>
        <Contact base={base} />
      </Page>
    );
  }

  return (
    <Page footer={
      next ? (
        <div className="space-y-2">
          <Btn onClick={() => start(next, "course")}>Start lesson {next}: {lessons[next].title}</Btn>
          <Btn kind="ghost" onClick={() => unlock("button")}>Unlock lessons 4–10: {label}</Btn>
        </div>
      ) : <Btn onClick={() => unlock("button")}>Unlock lessons 4–10: {label}</Btn>
    }>
      <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">FRACTIONS · CLASS 6</p>
      <h1 className="mt-1 text-2xl font-extrabold">{after ? `Lesson ${after} done!` : "Your fractions course"}</h1>
      <p className="mt-1 text-base text-[var(--lb-muted)]">
        {next ? "Three free lessons, then the full program." : "That's all three free lessons. Unlock the rest of the program."}
      </p>
      <ol className="mt-5 space-y-2">
        {FREE.map((n) => {
          const isDone = done.includes(n);
          const isNext = n === next;
          return (
            <li key={n}>
              <button onClick={() => start(n, isDone ? "course_redo" : "course_row")}
                className={`flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-[0_2px_0_var(--lb-border)] ${isNext ? "border-2 border-[var(--lb-teal)]" : "border-2 border-transparent"}`}>
                <Badge kind={isDone ? "done" : "open"} n={n} />
                <span className="flex-1">
                  <span className="block text-xs font-black tracking-[0.08em] text-[var(--lb-muted)]">LESSON {n} · FREE</span>
                  <span className="block font-bold">{lessons[n].title}</span>
                </span>
                {isDone ? <span className="text-sm font-bold text-[var(--lb-teal-dark)]">Done</span>
                  : isNext ? <span className="rounded-full bg-[var(--lb-teal)] px-2.5 py-1 text-xs font-extrabold text-white">Up next</span> : null}
              </button>
            </li>
          );
        })}
        {LOCKED.map(({ n, title }) => (
          <li key={n}>
            <button onClick={() => unlock("locked_row", n)}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-transparent bg-[#eef2f1] p-3 text-left text-[#7d8c89]">
              <Badge kind="locked" n={n} />
              <span className="flex-1">
                <span className="block text-xs font-black tracking-[0.08em]">LESSON {n}</span>
                <span className="block font-bold">{title}</span>
              </span>
              <span className="text-sm font-bold">Locked</span>
            </button>
          </li>
        ))}
        {SOON.map((n) => (
          <li key={n} className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#d5dfdd] p-3 text-[#9aa7a4]">
            <Badge kind="soon" n={n} />
            <span className="flex-1 text-xs font-black tracking-[0.08em]">LESSON {n}</span>
            <span className="text-sm font-bold">Coming soon</span>
          </li>
        ))}
      </ol>
    </Page>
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
      <div className="sticky bottom-0 bg-[var(--lb-bg)] pt-4 pb-1">{footer}</div>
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
