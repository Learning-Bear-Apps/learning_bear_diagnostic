"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import logo from "@/assets/logo.png";
import itemsJson from "@/content/fractions-g6.items.json";
import { CURES } from "@/content/cures";
import { MISCONCEPTION_BY_CODE, type MisconceptionCode } from "@/content/misconceptions";
import { FractionVisualizer } from "@/components/FractionVisualizer";
import { MathText } from "@/components/MathText";
import { Plan } from "@/components/Plan";
import { PracticeSheet } from "@/components/PracticeSheet";
import { SceneView } from "@/components/SceneView";
import { diagnose, isCorrect, type Answer } from "@/lib/diagnose";
import type { Beat, FractionProps, FractionValue, OptionWidget, Scene, SelectState } from "@/lib/scene";
import { getSessionId, track, watchErrors } from "@/lib/track";

const ITEMS = itemsJson as Scene[];

// Free first fix (docs/free-first-fix.md). Off for ad visitors until tested in
// the Instagram and Facebook in-app browsers; test links (?v=test-…) always get it.
const FIX_LIVE = false;

type Step =
  | "landing" | "who" | "grade" | "handoff" | "test" | "done" | "report" | "early" | "thanks"
  // Free first fix (docs/free-first-fix.md): the child fixes one gap right after the report.
  | "fix_handoff" | "fix" | "fix_done" | "fix_result";

interface FixAnswer { itemId: string; beat: Beat; optionId: string | null; correct: boolean }

/** Price comes from the ad URL, e.g. ?p=499 or ?p=19&c=USD, one value per ad set. */
// Price test: with no ?p= in the link, each visitor is randomly given one of
// these prices, kept in localStorage so a returning visitor sees the same one.
const INR_PRICES = [499, 999, 1499];

function assignedPrice(): number {
  try {
    const saved = Number(localStorage.getItem("lb_price"));
    if (INR_PRICES.includes(saved)) return saved;
    const pick = INR_PRICES[Math.floor(Math.random() * INR_PRICES.length)];
    localStorage.setItem("lb_price", String(pick));
    return pick;
  } catch {
    return 999;
  }
}

// Ad label (?v=): remembered so a reload, back-navigation or a later return
// without the query string is still credited to the ad the visitor came from.
function adVariant(fromUrl: string | null): string | undefined {
  try {
    if (fromUrl) {
      localStorage.setItem("lb_v", fromUrl.slice(0, 40));
      return fromUrl;
    }
    return localStorage.getItem("lb_v") ?? undefined;
  } catch {
    return fromUrl ?? undefined;
  }
}

function usePrice() {
  const sp = useSearchParams();
  const currency = sp.get("c")?.toUpperCase() === "USD" ? "USD" : "INR";
  const raw = Number(sp.get("p"));
  const fromUrl = Number.isFinite(raw) && raw > 0 && raw < 100000 ? Math.round(raw) : null;
  const [random] = useState(() => (currency === "INR" && fromUrl === null ? assignedPrice() : null));
  const amount = fromUrl ?? random ?? 19;
  const label = currency === "USD" ? `$${amount}` : `₹${amount.toLocaleString("en-IN")}`;
  const v = sp.get("v");
  const [variant] = useState(() => adVariant(v));
  return { amount, currency, label, variant: v ?? variant };
}

function Button({ children, onClick, disabled, kind = "primary", type = "button" }: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; kind?: "primary" | "ghost"; type?: "button" | "submit";
}) {
  const base = "w-full rounded-2xl py-4 px-5 text-lg font-bold transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";
  const look = kind === "primary"
    ? "bg-[var(--lb-teal)] text-white shadow-[0_6px_0_var(--lb-teal-dark)] active:shadow-none active:translate-y-[3px]"
    : "text-[var(--lb-teal-dark)]";
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${look}`}>{children}</button>;
}

function Screen({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-6 pb-5">
      <div className="flex-1 flex flex-col">{children}</div>
      {footer && <div className="pt-4 sticky bottom-0 bg-[var(--lb-bg)] pb-[env(safe-area-inset-bottom)]">{footer}</div>}
    </main>
  );
}

function Logo({ size }: { size: number }) {
  return (
    <Image src={logo} alt="Learning Bear" width={size} height={size} priority
      className="rounded-[22%] shadow-sm" style={{ width: size, height: size }} />
  );
}

function Brand() {
  return (
    <p className="flex items-center gap-2 text-base font-extrabold tracking-wide text-[var(--lb-teal-dark)]">
      <Logo size={32} /> Learning Bear
    </p>
  );
}

// Who is answering. Adults often try the check themselves first (the child may
// not be around), and their report says nothing about a child, so their
// answers and price clicks are kept apart in the data.
type Taker = "child" | "parent_preview" | "curious";

const TAKERS: { id: Taker; label: string; hint: string }[] = [
  { id: "child", label: "My child", hint: "They're with me now" },
  { id: "parent_preview", label: "Me first", hint: "My child will take it later" },
  { id: "curious", label: "Just me, I'm curious", hint: "" },
];

function laterLink(variant: string | undefined): string {
  const url = `https://fractions.learningbear.app/?v=${encodeURIComponent(variant ?? "later")}`;
  const text = `Free 5-minute fractions check for my child (Class 6-7): ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function optionText(item: Scene, optionId: string): OptionWidget | undefined {
  const select = item.state[item.validation.target] as SelectState;
  return select.options.find((o) => o.id === optionId);
}

/** One answer shown in the report or the before/after card: the question, its picture and what was chosen. */
function AnswerCard({ label, item, optionId, who, mark }: {
  label: string; item: Scene; optionId: string; who: string; mark?: "right" | "wrong";
}) {
  const picked = optionText(item, optionId);
  const picture = item.state.picture as FractionProps | undefined;
  return (
    <div className="rounded-xl bg-[var(--lb-card)] p-3 text-sm">
      <p className="text-[var(--lb-muted)]">{label}</p>
      <p className="font-semibold"><MathText text={item.title} /></p>
      {picture && <div className="mt-2 flex justify-start"><FractionVisualizer {...picture} size={56} /></div>}
      <div className="mt-1 flex items-center gap-2">
        <span>{who}</span>
        {picked?.type === "TextWidget" ? (
          <strong><MathText text={picked.props.text} /></strong>
        ) : picked ? (
          <FractionVisualizer {...picked.props} size={52} />
        ) : null}
        {mark && <span aria-label={mark === "right" ? "right" : "wrong"}>{mark === "right" ? "✅" : "❌"}</span>}
      </div>
    </div>
  );
}

const isCorrectOption = (scene: Scene, optionId: string | null) => !!optionId && isCorrect(scene, optionId);

const sameValue = (a: FractionValue | null, b: FractionValue) =>
  !!a && a.numerator === b.numerator && a.denominator === b.denominator;

export function Flow() {
  const price = usePrice();
  const [step, setStep] = useState<Step>("landing");
  const [taker, setTaker] = useState<Taker | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [fixIndex, setFixIndex] = useState(0);
  const [fixValue, setFixValue] = useState<FractionValue | null>(null);
  const [fixRevealed, setFixRevealed] = useState(false);
  const [fixAnswers, setFixAnswers] = useState<FixAnswer[]>([]);
  const [fixOutcome, setFixOutcome] = useState<"passed" | "not_yet" | null>(null);
  const fixOffered = useRef(false);
  const shownAt = useRef(0);
  const base = { price: price.amount, currency: price.currency, variant: price.variant, grade, taker, ...(fixOutcome ? { fix: fixOutcome } : {}) };
  const isChild = taker === "child";
  const stepRef = useRef<Step>(step);

  useEffect(() => watchErrors(() => stepRef.current), []);
  useEffect(() => { stepRef.current = step; }, [step]);

  useEffect(() => {
    track("landing_viewed", { price: price.amount, currency: price.currency, variant: price.variant });
  }, [price.amount, price.currency, price.variant]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (step === "test" || step === "fix") shownAt.current = performance.now();
  }, [step, index, fixIndex]);

  const result = useMemo(() => (step === "report" || step === "early" || step === "thanks" || step.startsWith("fix_") || step === "fix" ? diagnose(ITEMS, answers) : null), [step, answers]);

  // The gap the free fix targets: the first one in the report that has a cure. Children only,
  // and until FIX_LIVE is switched on, only for test links (?v=test-…).
  const fixEnabled = FIX_LIVE || !!price.variant?.startsWith("test-");
  const fixCode: MisconceptionCode | null = fixEnabled && isChild && result ? (result.found.find((f) => CURES[f.code])?.code ?? null) : null;
  const cure = fixCode ? CURES[fixCode]! : null;

  useEffect(() => {
    if (step === "report" && result) {
      track("report_viewed", { ...base, found: result.found.map((f) => f.code), correct: result.correct });
      if (fixCode && !fixOffered.current) {
        fixOffered.current = true;
        track("fix_offered", { ...base, code: fixCode });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  if (step === "landing") {
    return (
      <Screen footer={<Button onClick={() => { track("start_tapped", { price: price.amount, currency: price.currency, variant: price.variant }); setStep("who"); }}>Start the free 5-minute check</Button>}>
        <Brand />
        <h1 className="mt-6 text-[2rem] font-extrabold leading-tight">
          Does your child <span className="text-[var(--lb-teal-dark)]">really</span> understand fractions?
        </h1>
        <p className="mt-3 text-lg text-[var(--lb-muted)]">
          Most fraction mistakes come from one wrong idea, not carelessness. This check finds the exact idea, not just a score.
        </p>
        <div className="my-7 flex justify-center gap-4">
          <FractionVisualizer model={{ shape: "circle" }} value={{ numerator: 1, denominator: 4 }} size={96} />
          <span className="self-center text-3xl font-bold text-[var(--lb-muted)]">vs</span>
          <FractionVisualizer model={{ shape: "circle" }} value={{ numerator: 1, denominator: 8 }} size={96} />
        </div>
        <ul className="space-y-2 text-base">
          <li>✅ 14 quick picture questions</li>
          <li>✅ For children in Class 6 or 7</li>
          <li>✅ Free, no sign-up needed</li>
        </ul>
        <p className="mt-auto pt-8 text-center text-sm text-[var(--lb-muted)]">
          <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </Screen>
    );
  }

  if (step === "who") {
    const choose = () => {
      if (!taker) return;
      track("taker_chosen", { price: price.amount, currency: price.currency, variant: price.variant, taker });
      setStep(taker === "curious" ? "handoff" : "grade");
    };
    return (
      <Screen footer={<Button disabled={!taker} onClick={choose}>Next</Button>}>
        <Brand />
        <h1 className="mt-6 text-2xl font-extrabold">Who&apos;s taking the check?</h1>
        <p className="mt-1 text-[var(--lb-muted)]">Lots of parents try it themselves first. That&apos;s fine.</p>
        <div className="mt-6 space-y-3">
          {TAKERS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTaker(t.id)} aria-pressed={taker === t.id}
              className={`w-full rounded-2xl border-2 px-5 py-4 text-left ${taker === t.id ? "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)] bg-[var(--lb-card)]"}`}>
              <span className="block text-lg font-bold">{t.label}</span>
              {t.hint && <span className="block text-sm text-[var(--lb-muted)]">{t.hint}</span>}
            </button>
          ))}
        </div>
      </Screen>
    );
  }

  if (step === "grade") {
    return (
      <Screen footer={<Button disabled={!grade} onClick={() => setStep("handoff")}>Next</Button>}>
        <Brand />
        <h1 className="mt-6 text-2xl font-extrabold">Which class is your child in?</h1>
        <p className="mt-1 text-[var(--lb-muted)]">We only ask for the class. No names.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {["6", "7"].map((g) => (
            <button key={g} type="button" onClick={() => setGrade(g)} aria-pressed={grade === g}
              className={`rounded-2xl border-2 py-5 text-2xl font-bold ${grade === g ? "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)] bg-[var(--lb-card)]"}`}>
              {g}
            </button>
          ))}
        </div>
      </Screen>
    );
  }

  if (step === "handoff") {
    if (!isChild) {
      return (
        <Screen footer={<Button onClick={() => { track("test_started", base); setStep("test"); }}>Start</Button>}>
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <Logo size={96} />
            <h1 className="mt-4 text-2xl font-extrabold">Here&apos;s what your child will see</h1>
            <p className="mt-3 text-lg text-[var(--lb-muted)]">
              14 picture questions. At the end you&apos;ll see the kind of report a parent gets. Your answers stay separate from children&apos;s results.
            </p>
          </div>
        </Screen>
      );
    }
    return (
      <Screen footer={<Button onClick={() => { track("test_started", base); setStep("test"); }}>I&apos;m ready! Let&apos;s go</Button>}>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <Logo size={96} />
          <h1 className="mt-4 text-2xl font-extrabold">Now hand the phone to your child</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">
            Hi! 14 quick questions about fractions. It&apos;s not a test you can fail. Just pick what you think is right. No help from grown-ups!
          </p>
        </div>
      </Screen>
    );
  }

  if (step === "test") {
    const item = ITEMS[index];
    const next = () => {
      if (!selected) return;
      const ms = Math.round(performance.now() - shownAt.current);
      const all = [...answers, { itemId: item.id, optionId: selected, ms }];
      setAnswers(all);
      track("item_answered", { ...base, item: item.id, index, option: selected, ms });
      setSelected(null);
      if (index + 1 < ITEMS.length) setIndex(index + 1);
      else {
        track("test_finished", base);
        setStep(isChild ? "done" : "report");
      }
    };
    return (
      <Screen footer={<Button disabled={!selected} onClick={next}>{index + 1 < ITEMS.length ? "Next" : "Finish"}</Button>}>
        <div className="flex items-center gap-3">
          <div className="h-3 flex-1 rounded-full bg-[var(--lb-border)] overflow-hidden">
            <div className="h-full rounded-full bg-[var(--lb-teal)] transition-all" style={{ width: `${(index / ITEMS.length) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold text-[var(--lb-muted)] tabular-nums">{index + 1}/{ITEMS.length}</span>
        </div>
        <div className="mt-8">
          <SceneView key={item.id} scene={item} selected={selected} onSelect={setSelected} />
        </div>
      </Screen>
    );
  }

  if (step === "done") {
    return (
      <Screen footer={<Button onClick={() => setStep("report")}>Show my child&apos;s report</Button>}>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-6xl">🎉</p>
          <h1 className="mt-4 text-2xl font-extrabold">All done, great work!</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">Please give the phone back to your parent.</p>
        </div>
      </Screen>
    );
  }

  if (step === "report" && result) {
    const n = result.found.length;
    const fixed = fixOutcome === "passed";
    const left = fixed ? n - 1 : n;
    const cta = fixed
      ? left > 0 ? `Fix the other ${left === 1 ? "one" : left} in 2 weeks: ${price.label}` : `Make it stick in 2 weeks: ${price.label}`
      : n > 0 ? `Fix ${n === 1 ? "this" : "these"} in 2 weeks: ${price.label}` : `Keep them ahead: ${price.label}`;
    const clickPrice = () => { track("price_clicked", { ...base, found: result.found.map((f) => f.code) }); setStep("early"); };
    const canFix = !!cure && !fixOutcome;
    const shareLater = () => {
      track("later_shared", base);
      window.open(laterLink(price.variant), "_blank", "noopener");
    };
    const footer = isChild ? (
      canFix ? (
        <div className="space-y-1">
          <Button onClick={() => setStep("fix_handoff")}>Fix the first gap now, free</Button>
          <Button kind="ghost" onClick={() => { track("fix_skipped", { ...base, code: fixCode }); clickPrice(); }}>Skip. See the program: {price.label}</Button>
        </div>
      ) : (
        <Button onClick={clickPrice}>{cta}</Button>
      )
    ) : (
      <div className="space-y-1">
        <Button onClick={shareLater}>Send the check to my WhatsApp for later</Button>
        <Button kind="ghost" onClick={clickPrice}>See the program: {price.label}</Button>
      </div>
    );
    return (
      <Screen footer={footer}>
        <Brand />
        {!isChild && (
          <p className="mt-4 rounded-2xl bg-[var(--lb-teal-soft)] p-3 text-sm">
            This report is about <strong>your</strong> answers. When your child takes the check, it shows the exact wrong ideas <strong>they</strong> are using, with their own answers as proof.
          </p>
        )}
        <h1 className="mt-4 text-2xl font-extrabold">
          {n === 0 ? "No hidden gaps found 🎉" : `We found ${n} hidden ${n === 1 ? "gap" : "gaps"} in fractions`}
        </h1>
        <p className="mt-1 text-[var(--lb-muted)]">
          {n === 0
            ? `${result.correct} of ${result.total} right. ${isChild ? "Your child has" : "You have"} the core fraction ideas in place.`
            : isChild
              ? "These aren't careless slips. Each one is a wrong idea your child is using consistently."
              : "In a child's report, each of these is a wrong idea they use consistently, not a careless slip."}
        </p>

        {canFix && fixCode && (
          <section className="mt-5 rounded-2xl border-2 border-[var(--lb-teal)] bg-[var(--lb-teal-soft)] p-4">
            <h2 className="text-lg font-extrabold">Let&apos;s fix the first one now. 5 minutes, free.</h2>
            <p className="mt-1">
              &quot;{MISCONCEPTION_BY_CODE[fixCode].title}&quot; can often be fixed in one short session. Your child does it on this phone, with rotis. Then you&apos;ll see a before and after.
            </p>
          </section>
        )}

        <div className="mt-5 space-y-4">
          {result.found.map((f) => {
            const m = MISCONCEPTION_BY_CODE[f.code];
            const ev = f.evidence[0];
            const isFixed = fixed && f.code === fixCode;
            return (
              <section key={f.code} className={`rounded-2xl border-2 p-4 ${isFixed ? "border-[var(--lb-good)] bg-[var(--lb-good-bg)]" : "border-[var(--lb-warn-border)] bg-[var(--lb-warn-bg)]"}`}>
                {isFixed && <p className="mb-1 text-sm font-extrabold text-[var(--lb-good)]">✅ Fixed just now</p>}
                <h2 className="text-lg font-extrabold">{m.title}</h2>
                <p className="mt-1"><MathText text={m.belief} /></p>
                <div className="mt-3">
                  <AnswerCard label="In the check:" item={ev.item} optionId={ev.optionId} who={isChild ? "Your child chose:" : "You chose:"} />
                </div>
                <p className="mt-3 text-sm"><strong>Why it matters:</strong> <MathText text={m.whyItMatters} /></p>
              </section>
            );
          })}
        </div>

        {result.strengths.length > 0 && (
          <section className="mt-5">
            <h2 className="font-extrabold">What&apos;s already strong</h2>
            <ul className="mt-2 space-y-1">
              {result.strengths.map((c) => <li key={c}>✅ {MISCONCEPTION_BY_CODE[c].strength}</li>)}
            </ul>
          </section>
        )}

        {isChild ? (
          <div className="mt-6">
            <Plan gaps={result.found.map((f) => f.code)} fixed={fixed ? fixCode : null} />
          </div>
        ) : (
        <section className="mt-6 rounded-2xl bg-[var(--lb-teal-soft)] p-4">
          <h2 className="text-lg font-extrabold">
            {n > 0 ? "Fix the idea, not just the answers" : "Stay ahead of Class 7"}
          </h2>
          <p className="mt-1">
            {n > 0
              ? "10 minutes a day of hands-on fraction play, built around exactly these gaps. Your child cuts, shades and builds fractions until the right idea clicks, then we check again."
              : "Hands-on fraction play that builds the ideas Class 7 depends on: comparing, adding and fractions above 1."}
          </p>
        </section>
        )}
      </Screen>
    );
  }

  if (step === "fix_handoff" && cure && fixCode) {
    const begin = () => {
      track("fix_started", { ...base, code: fixCode });
      setFixIndex(0); setFixAnswers([]); setSelected(null); setFixValue(null); setFixRevealed(false);
      setStep("fix");
    };
    return (
      <Screen footer={
        <div className="space-y-1">
          <Button onClick={begin}>I&apos;m ready! Let&apos;s go</Button>
          <Button kind="ghost" onClick={() => setStep("report")}>Not now</Button>
        </div>
      }>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <Logo size={96} />
          <h1 className="mt-4 text-2xl font-extrabold">Hand the phone to your child again</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">
            Hi again! {cure.scenes.length} short screens with rotis. Tap what you think is right. If you get one wrong, that&apos;s how we learn!
          </p>
        </div>
      </Screen>
    );
  }

  if (step === "fix" && cure && fixCode) {
    const { beat, scene } = cure.scenes[fixIndex];
    const v = scene.validation;
    const isBuild = v.type === "valueEquals";
    const built = isBuild && sameValue(fixValue, v.targetValue);
    const instant = v.feedback.mode === "instant";
    const revealed = isBuild ? built : fixRevealed;
    const record = () => {
      const correct = isBuild ? built : isCorrectOption(scene, selected);
      const ms = Math.round(performance.now() - shownAt.current);
      const answer: FixAnswer = { itemId: scene.id, beat, optionId: isBuild ? null : selected, correct };
      track("fix_answered", { ...base, code: fixCode, item: scene.id, beat, option: answer.optionId, value: isBuild ? fixValue : undefined, correct, ms });
      return answer;
    };
    const advance = (all: FixAnswer[]) => {
      setSelected(null); setFixValue(null); setFixRevealed(false);
      if (fixIndex + 1 < cure.scenes.length) { setFixIndex(fixIndex + 1); return; }
      const passed = all.filter((a) => a.beat === "check").every((a) => a.correct);
      setFixOutcome(passed ? "passed" : "not_yet");
      track("fix_finished", { ...base, code: fixCode, passed });
      setStep("fix_done");
    };
    const onButton = () => {
      if (!isBuild && instant && !fixRevealed) {
        // First tap locks the answer and shows why; the second moves on.
        setFixAnswers([...fixAnswers, record()]);
        setFixRevealed(true);
        return;
      }
      const all = isBuild || !instant ? [...fixAnswers, record()] : fixAnswers;
      setFixAnswers(all);
      advance(all);
    };
    const last = fixIndex + 1 === cure.scenes.length;
    const label = !isBuild && instant && !fixRevealed ? (beat === "confront" ? "See what happens" : "Check") : last ? "Finish" : "Next";
    const disabled = isBuild ? !built : !selected;
    return (
      <Screen footer={<Button disabled={disabled} onClick={onButton}>{label}</Button>}>
        <div className="flex items-center gap-3">
          <div className="h-3 flex-1 rounded-full bg-[var(--lb-border)] overflow-hidden">
            <div className="h-full rounded-full bg-[var(--lb-teal)] transition-all" style={{ width: `${(fixIndex / cure.scenes.length) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold text-[var(--lb-muted)] tabular-nums">{fixIndex + 1}/{cure.scenes.length}</span>
        </div>
        <div className="mt-8">
          <SceneView key={scene.id} scene={scene} selected={selected} onSelect={setSelected}
            onValue={isBuild ? setFixValue : undefined} revealed={revealed} />
          {isBuild && fixValue && !built && (
            <p className="mt-4 text-center text-lg font-semibold" aria-live="polite">
              You ate <MathText text={`${fixValue.numerator}/${fixValue.denominator}`} /> of a roti
              {fixValue.numerator === fixValue.denominator ? ": exactly 1 whole!" : fixValue.numerator > fixValue.denominator ? ": more than 1 whole!" : ""}
            </p>
          )}
        </div>
      </Screen>
    );
  }

  if (step === "fix_done") {
    return (
      <Screen footer={<Button onClick={() => setStep("fix_result")}>Show me how it went</Button>}>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-6xl">🌟</p>
          <h1 className="mt-4 text-2xl font-extrabold">Brilliant work!</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">Please give the phone back to your parent.</p>
        </div>
      </Screen>
    );
  }

  if (step === "fix_result" && result && cure && fixCode) {
    const m = MISCONCEPTION_BY_CODE[fixCode];
    const passed = fixOutcome === "passed";
    const before = result.found.find((f) => f.code === fixCode)!.evidence[0];
    const checks = cure.scenes.filter((c) => c.beat === "check");
    const afterScene = checks[0].scene;
    const after = fixAnswers.find((a) => a.itemId === afterScene.id);
    const others = result.found.filter((f) => f.code !== fixCode);
    const left = passed ? others.length : result.found.length;
    const cta = !passed
      ? `Fix ${left === 1 ? "it" : "them"} in 2 weeks: ${price.label}`
      : left > 0 ? `Fix the other ${left === 1 ? "one" : left} in 2 weeks: ${price.label}` : `Make it stick in 2 weeks: ${price.label}`;
    const clickPrice = () => { track("price_clicked", { ...base, found: result.found.map((f) => f.code), from: "fix_result" }); setStep("early"); };
    return (
      <Screen footer={
        <div className="space-y-1">
          <Button onClick={clickPrice}>{cta}</Button>
          <Button kind="ghost" onClick={() => setStep("report")}>Back to the report</Button>
        </div>
      }>
        <Brand />
        <h1 className="mt-4 text-2xl font-extrabold">{passed ? "Fixed! ✅" : "Not there yet, and that's normal"}</h1>
        <p className="mt-1 text-lg">&quot;{m.title}&quot;</p>
        <div className="mt-5 space-y-3">
          <AnswerCard label="Before, in the check:" item={before.item} optionId={before.optionId} who="Your child chose:" mark="wrong" />
          {after?.optionId && (
            <AnswerCard label="After, just now:" item={afterScene} optionId={after.optionId} who="Your child chose:" mark={after.correct ? "right" : "wrong"} />
          )}
        </div>
        <p className="mt-5 text-lg">
          {passed
            ? "Your child worked it out with rotis: 4 quarters make 1 whole, so 5 or 7 quarters make more than 1. Then they answered new questions on their own, with no hints."
            : "Your child got part of the way. This idea usually takes 3 or 4 short sessions to stick, and that's what the 2-week program does: it comes back to the idea until it holds."}
        </p>
        {others.length > 0 && (
          <section className="mt-5 rounded-2xl border-2 border-[var(--lb-warn-border)] bg-[var(--lb-warn-bg)] p-4">
            <h2 className="font-extrabold">{others.length === 1 ? "1 more gap to fix" : `${others.length} more gaps to fix`}</h2>
            <ul className="mt-2 space-y-1">
              {others.map((f) => <li key={f.code}>• {MISCONCEPTION_BY_CODE[f.code].title}</li>)}
            </ul>
          </section>
        )}
        <div className="mt-5">
          <Plan gaps={result.found.map((f) => f.code)} fixed={passed ? fixCode : null} />
        </div>
      </Screen>
    );
  }

  if (step === "early" && result) {
    return <EarlyAccess price={price} base={base} found={result.found.map((f) => f.code)} onDone={() => setStep("thanks")} />;
  }

  if (step === "thanks" && result) {
    const codes = result.found.map((f) => f.code);
    return <Thanks price={price} base={base} codes={codes} onBack={() => setStep("report")} />;
  }

  return null;
}

type Base = Record<string, unknown>;

function practiceUrl(codes: string[]): string {
  return `https://fractions.learningbear.app/practice${codes.length ? `?c=${codes.join(",")}` : ""}`;
}

function Thanks({ price, base, codes, onBack }: {
  price: ReturnType<typeof usePrice>; base: Base; codes: string[]; onBack: () => void;
}) {
  useEffect(() => {
    track("practice_opened", { ...base, found: codes, from: "signup" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = () => {
    track("practice_saved", { ...base, found: codes });
    const text = `Fractions practice sheet from Learning Bear: ${practiceUrl(codes)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <Screen footer={<Button onClick={save}>Save this sheet to my WhatsApp</Button>}>
      <Brand />
      <h1 className="mt-4 text-2xl font-extrabold">Here&apos;s your free practice sheet</h1>
      <p className="mt-1 text-[var(--lb-muted)]">
        About 10 minutes each. Do one a day. Ask &quot;how do you know?&quot; more than you tell.
      </p>
      <p className="mt-3 rounded-2xl bg-[var(--lb-teal-soft)] p-3 text-sm">
        You&apos;re also on the early list for the full program at <strong>{price.label}</strong>. We&apos;ll send one WhatsApp message when it opens.
      </p>
      <div className="mt-6"><PracticeSheet codes={codes} /></div>
      <div className="mt-6"><Button kind="ghost" onClick={onBack}>Back to the report</Button></div>
    </Screen>
  );
}

const SIGNUP_TRIES = 3;
const SIGNUP_TIMEOUT_MS = 10_000;

/**
 * Save a sign-up, retrying dropped connections and server errors: each one costs
 * real ad money. Safe to repeat, because the API keeps one row per contact.
 * Returns null once saved, or why it failed (never includes the contact).
 */
async function saveSignup(body: Record<string, unknown>): Promise<{ reason: "server" | "network"; detail: string } | null> {
  let failure: { reason: "server" | "network"; detail: string } | null = null;
  for (let i = 0; i < SIGNUP_TRIES; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, i * 1000));
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), SIGNUP_TIMEOUT_MS);
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: abort.signal,
      });
      if (res.ok) return null;
      failure = { reason: "server", detail: String(res.status) };
      if (res.status < 500) break; // the same request would be refused again
    } catch (e) {
      failure = { reason: "network", detail: String(e).slice(0, 120) };
    } finally {
      clearTimeout(timer);
    }
  }
  return failure;
}

function EarlyAccess({ price, base, found, onDone }: {
  price: ReturnType<typeof usePrice>; base: Base; found: string[]; onDone: () => void;
}) {
  const [mode, setMode] = useState<"whatsapp" | "email">("whatsapp");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "invalid" | "error">("idle");
  const typed = useRef(false);

  useEffect(() => {
    track("signup_viewed", { ...base, found });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const digits = contact.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const phoneOk = /^[6-9]\d{9}$/.test(digits);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());
  const valid = mode === "whatsapp" ? phoneOk : emailOk;

  const onType = (v: string) => {
    if (!typed.current && v) {
      typed.current = true;
      track("contact_started", { ...base, contactType: mode });
    }
    setContact(v);
    if (state === "invalid") setState("idle");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setState("invalid");
      track("signup_failed", { ...base, reason: "invalid", contactType: mode });
      return;
    }
    setState("sending");
    const failure = await saveSignup({
      contact: mode === "whatsapp" ? `+91${digits}` : contact.trim(),
      contactType: mode,
      consent: true, // given by tapping the button under the consent line
      grade: base.grade,
      found,
      price: price.amount,
      currency: price.currency,
      variant: price.variant,
      sid: getSessionId(),
    });
    if (failure) {
      setState("error");
      track("signup_failed", { ...base, ...failure, contactType: mode });
      return;
    }
    track("signup_submitted", { ...base, contactType: mode });
    onDone();
  };

  const n = found.length;
  return (
    <form onSubmit={submit} className="contents">
      <Screen footer={
        <div>
          <p className="mb-3 text-center text-xs text-[var(--lb-muted)]">
            By tapping, you confirm you&apos;re the parent or guardian and agree Learning Bear may message you about this program. No spam, no calls. <Link href="/privacy" target="_blank" className="underline">Privacy</Link>
          </p>
          <Button type="submit" disabled={state === "sending"}>{state === "sending" ? "Saving…" : "Get my free practice sheet"}</Button>
        </div>
      }>
        <Brand />
        <h1 className="mt-4 text-2xl font-extrabold">
          {n > 0 ? `Start today: a free practice sheet for ${n === 1 ? "this gap" : "these gaps"}` : "Start today: a free practice sheet"}
        </h1>
        <p className="mt-2 text-lg text-[var(--lb-muted)]">
          Short activities with things you have at home, like a roti and a strip of paper. About 10 minutes a day.
        </p>
        <p className="mt-3 rounded-2xl bg-[var(--lb-teal-soft)] p-3">
          The full 2-week program opens soon to a small group of families. Early families get it at <strong>{price.label}</strong>. <strong>No payment now.</strong>
        </p>

        <label className="mt-6 block font-semibold" htmlFor="contact">
          {mode === "whatsapp" ? "Your WhatsApp number" : "Your email"}
        </label>
        {mode === "whatsapp" ? (
          <div className="mt-2 flex items-stretch rounded-2xl border-2 border-[var(--lb-border)] bg-[var(--lb-card)] focus-within:border-[var(--lb-teal)]">
            <span className="flex items-center pl-4 pr-2 text-lg font-semibold text-[var(--lb-muted)]">+91</span>
            <input
              id="contact" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14}
              value={contact} onChange={(e) => onType(e.target.value)} placeholder="98xxx xxxxx"
              className="w-full rounded-r-2xl bg-transparent py-4 pr-4 text-lg outline-none"
            />
          </div>
        ) : (
          <input
            id="contact" type="email" inputMode="email" autoComplete="email"
            value={contact} onChange={(e) => onType(e.target.value)} placeholder="you@email.com"
            className="mt-2 w-full rounded-2xl border-2 border-[var(--lb-border)] bg-[var(--lb-card)] px-4 py-4 text-lg outline-none focus:border-[var(--lb-teal)]"
          />
        )}
        {state === "invalid" && (
          <p className="mt-2 text-sm font-semibold text-red-600">
            {mode === "whatsapp" ? "Please enter a 10-digit mobile number." : "Please enter a valid email."}
          </p>
        )}
        <button type="button" className="mt-3 self-start text-sm font-semibold text-[var(--lb-teal-dark)] underline"
          onClick={() => { setMode(mode === "whatsapp" ? "email" : "whatsapp"); setContact(""); setState("idle"); }}>
          {mode === "whatsapp" ? "Use email instead" : "Use WhatsApp instead"}
        </button>
        <p className="mt-4 text-sm text-[var(--lb-muted)]">
          What happens next: you see the sheet right away. We send one message when the program opens. That&apos;s it.
        </p>
        {state === "error" && <p className="mt-3 text-sm font-semibold text-red-600">That didn&apos;t save. Please try again.</p>}
      </Screen>
    </form>
  );
}
