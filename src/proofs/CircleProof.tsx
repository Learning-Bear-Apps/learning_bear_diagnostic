"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { track, watchErrors } from "@/lib/track";
import { Figure, T_START, angleAtT, placeT } from "./Figure";
import { FACTS, HINTS, MOVE, TOOLS, afterLine, endingFor, neededLines, nextFact, tryMove, whyNot, type FactId, type ToolId } from "./tangents";

type Stage = "play" | "prove" | "read" | "write" | "alone" | "answer" | "end";
type Note = { tone: "good" | "bad" | "hint" | "info"; text: string };
type Log = (action: string, props?: Record<string, unknown>) => void;

const SELF = [
  { id: "alone", label: "I did it without help" },
  { id: "start", label: "I didn't know how to start" },
  { id: "middle", label: "I started, then got stuck" },
  { id: "words", label: "I knew it, but couldn't write it properly" },
];

export function CircleProof() {
  const sp = useSearchParams();
  const v = sp.get("v");
  const variant = v && /^[\w-]{1,40}$/.test(v) ? v : "test-proof";
  const [stage, setStage] = useState<Stage>("play");
  const [T, setT] = useState(T_START);
  const [proof, setProof] = useState<{ facts: FactId[]; end: string[] }>({ facts: [], end: [] });
  const began = useRef(0);

  const log: Log = (action, props = {}) =>
    track("proof_step", { variant, proof: "tangents-1", action, ms: began.current ? Date.now() - began.current : 0, ...props });

  useEffect(() => {
    began.current = Date.now();
    track("proof_step", { variant, proof: "tangents-1", action: "opened", ms: 0 });
    return watchErrors(() => "proof");
  }, [variant]);

  const go = (next: Stage) => { log(`stage_${next}`); setStage(next); window.scrollTo(0, 0); };

  if (stage === "play") return <Play T={T} setT={setT} log={log} onDone={() => go("prove")} />;
  if (stage === "prove") return <Prove T={T} setT={setT} log={log} onDone={(facts, end) => { setProof({ facts, end }); go("read"); }} />;
  if (stage === "read" || stage === "write") return <Write key={stage} T={T} proof={proof} hidden={stage === "write"} log={log} onHide={() => go("write")} onDone={() => go("alone")} />;
  return <Alone stage={stage} log={log} go={go} />;
}

/* ---------- 1. Drag and notice ---------- */

const GUESSES = [
  { id: "equal", label: "They're always equal" },
  { id: "double", label: "Orange is always double blue" },
  { id: "ninety", label: "They always add up to 90°" },
];

function Play({ T, setT, log, onDone }: { T: typeof T_START; setT: (p: typeof T_START) => void; log: Log; onDone: () => void }) {
  const [range, setRange] = useState(() => ({ lo: angleAtT(T_START), hi: angleAtT(T_START) }));
  const [guess, setGuess] = useState<string | null>(null);
  const half = Math.round(angleAtT(T) / 2);
  const moved = range.hi - range.lo > 15;
  const right = guess === "double";
  const move = (p: typeof T_START) => {
    const a = angleAtT(p);
    setT(p);
    setRange((r) => ({ lo: Math.min(r.lo, a), hi: Math.max(r.hi, a) }));
  };
  const pick = (id: string) => { log("guess", { guess: id }); setGuess(id); };

  return (
    <Page>
      <Kicker>Circles · Class 10</Kicker>
      <h1 className="mt-1 text-2xl font-extrabold">Drag T. Watch the two angles.</h1>
      <p className="mt-1 text-[var(--lb-muted)]">TP and TQ are tangents. O is the centre.</p>
      <Figure T={T} onMove={move} have={new Set()} pulse={!moved} className="mt-2 w-full" />
      <div className="grid grid-cols-2 gap-3 text-center">
        <Reading color="#ffb020" name="∠PTQ" value={half * 2} />
        <Reading color="#3178d6" name="∠OPQ" value={half} />
      </div>
      {!moved ? (
        <button onClick={() => { log("moved_for_me"); move(placeT({ x: 212, y: 60 })); }} className="mt-5 self-center p-2 font-bold text-[var(--lb-teal-dark)] underline underline-offset-4">Can&apos;t drag? Move T for me</button>
      ) : (
        <div className="lb-fade mt-5">
          <h2 className="text-lg font-extrabold">What do you notice?</h2>
          <div className="mt-2 space-y-2">
            {GUESSES.map((g) => (
              <Choice key={g.id} disabled={right} state={guess === g.id ? (right ? "good" : "bad") : undefined} onClick={() => pick(g.id)}>{g.label}</Choice>
            ))}
          </div>
          {guess && !right && <NoteBox note={{ tone: "bad", text: `Check the numbers: ${half * 2}° and ${half}°. Drag T somewhere else and look again.` }} />}
          {right && <>
            <NoteBox note={{ tone: "good", text: "It's true everywhere you tried. But the examiner will ask: why must it always be true?" }} />
            <Main onClick={onDone}>Prove it</Main>
          </>}
        </div>
      )}
    </Page>
  );
}

function Reading({ color, name, value }: { color: string; name: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white py-2 shadow-[0_2px_0_var(--lb-border)]">
      <p className="flex items-center justify-center gap-2 font-bold"><span className="h-3.5 w-3.5 rounded-full" style={{ background: color }} /><Geo t={name} /></p>
      <p className="text-3xl font-extrabold tabular-nums">{value}°</p>
    </div>
  );
}

/* ---------- 2. Choose the next step ---------- */

function Prove({ T, setT, log, onDone }: { T: typeof T_START; setT: (p: typeof T_START) => void; log: Log; onDone: (facts: FactId[], end: string[]) => void }) {
  const [order, setOrder] = useState<FactId[]>([]);
  const [tool, setTool] = useState<ToolId | null>(null);
  const [note, setNote] = useState<Note>({ tone: "info", text: "Link the orange angle to the blue one. Pick a tool to start: there's more than one good way." });
  const [hint, setHint] = useState(0);
  const [misses, setMisses] = useState(0);
  const [done, setDone] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const have = new Set(order);
  const current = TOOLS.find((t) => t.id === tool);
  const ending = endingFor(have);
  const next = nextFact(have);
  const number = (id: FactId) => order.indexOf(id) + 1;

  useEffect(() => {
    const el = list.current;
    el?.scrollTo({ top: ending && !done ? 0 : el.scrollHeight, behavior: "smooth" });
  }, [order.length, ending, done]);

  const addLine = (id: FactId) => {
    const now = new Set([...order, id]);
    setOrder([...order, id]);
    setHint(0);
    setTool(null);
    setNote({ tone: "good", text: endingFor(now) ? "Yes! That's everything you need. One last step." : afterLine(id, now) });
  };

  const use = (place: string) => {
    if (!current) return;
    const r = tryMove(have, current.id, place);
    log("move", { tool: current.id, place, result: r.ok ? r.add : r.kind, lines: order.length });
    if (r.ok) addLine(r.add);
    else setNote({ tone: "bad", text: r.say });
  };

  // The last step: which line can replace the angle we don't want?
  const swapIn = (id: FactId) => {
    if (!ending) return;
    const right = id === ending.from;
    log("finish", { into: ending.into, from: id, result: right ? "done" : "wrong" });
    if (!right) { setMisses(misses + 1); setNote({ tone: "bad", text: whyNot(ending, id) }); return; }
    setDone(true);
    setNote({ tone: "good", text: "Proved! It's true wherever T is." });
  };

  const showHint = () => {
    if (!next) return;
    log("hint", { level: hint + 1, lines: order.length, next });
    if (hint > 2) { addLine(next); return; }
    setTool(null);
    setNote({ tone: "hint", text: HINTS[next][hint] });
    setHint(hint + 1);
  };

  return (
    <main className="mx-auto flex h-dvh max-w-xl flex-col px-4 pt-3">
      <p className="text-center text-lg font-extrabold">Prove: <span className="text-[#a86400]"><Geo t="∠PTQ" /></span> = 2<span className="text-[#235fae]"><Geo t="∠OPQ" /></span></p>
      <Figure T={T} onMove={setT} have={have} className="h-[30dvh] w-full flex-none" />
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white px-3 py-2 shadow-[0_2px_0_var(--lb-border)]" aria-label="Your proof so far">
        {order.length === 0 && <p className="py-2 text-center text-[var(--lb-muted)]">Your proof will build up here.</p>}
        {order.map((id, i) => {
          const body = <><span className="block font-bold">{i + 1}. <Geo t={FACTS[id].line} /></span><span className="block text-sm text-[var(--lb-muted)]"><Geo t={FACTS[id].why} /></span></>;
          if (!ending || done) return <div key={id} className="lb-fade px-1 py-1.5">{body}</div>;
          const show = misses > 1 && id === ending.from;
          return <button key={id} onClick={() => swapIn(id)} className={`my-1 block w-full rounded-xl border-2 px-3 py-1.5 text-left active:bg-[var(--lb-teal-soft)] ${show ? "border-[var(--lb-teal-dark)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)]"}`}>{body}</button>;
        })}
        {ending && done && (
          <div className="lb-fade mt-1 rounded-xl bg-[var(--lb-good-bg)] px-3 py-2 font-bold">
            <p className="text-sm font-normal text-[var(--lb-muted)]">Putting line {number(ending.from)} into line {number(ending.into)}:</p>
            {ending.lines.map((l) => <p key={l}><Geo t={l} /></p>)}
          </div>
        )}
      </div>
      <div className="flex-none pb-4">
        <NoteBox note={note} />
        {ending && done ? <Main onClick={() => onDone(neededLines(order, ending), ending.lines)}>See the full proof</Main> : ending ? (
          <div className="lb-fade mt-2 rounded-xl border-2 border-[var(--lb-teal-dark)] bg-white px-3 py-2">
            <p className="font-extrabold">Line {number(ending.into)}: <Geo t={FACTS[ending.into].line} /></p>
            <p className="mt-1"><Geo t={`The answer can't have ${ending.swap} in it. `} /><b><Geo t={`Tap the line above that lets you swap ${ending.swap} for ${ending.want}.`} /></b></p>
          </div>
        ) : current ? (
          <div className="mt-2">
            <PanelHead title={current.name} onBack={() => setTool(null)} />
            <p className="mb-2 font-bold">{current.ask}</p>
            <div className="grid grid-cols-3 gap-2">
              {current.places.map((p) => {
                const r = tryMove(have, current.id, p.id);
                const got = !r.ok && r.kind === "again";
                return <ToolBtn key={p.id} disabled={got} glow={hint > 2 && !!next && MOVE[next].tool === current.id && MOVE[next].place === p.id} onClick={() => use(p.id)}><Geo t={p.name} />{got && " ✓"}</ToolBtn>;
              })}
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-extrabold">Your next step?</p>
              <button onClick={showHint} className="rounded-full border-2 border-[var(--lb-border)] bg-white px-4 py-1 font-bold text-[var(--lb-teal-dark)]">{hint > 2 ? "Do this step for me" : hint ? "Another hint" : "Hint"}</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TOOLS.map((t, i) => <ToolBtn key={t.id} wide={i === TOOLS.length - 1} glow={hint > 1 && !!next && MOVE[next].tool === t.id} onClick={() => { log("tool", { tool: t.id }); setTool(t.id); }}>{t.name}</ToolBtn>)}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function PanelHead({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="mb-1 flex items-center justify-between">
      <p className="font-extrabold text-[var(--lb-teal-dark)]">{title}</p>
      <button onClick={onBack} className="p-1 font-bold text-[var(--lb-muted)] underline underline-offset-4">Other tools</button>
    </div>
  );
}

/* ---------- 3. Write it out ---------- */

function Write({ T, proof, hidden, log, onHide, onDone }: { T: typeof T_START; proof: { facts: FactId[]; end: string[] }; hidden: boolean; log: Log; onHide: () => void; onDone: () => void }) {
  const [peek, setPeek] = useState(false);
  const show = !hidden || peek;
  return (
    <Page>
      <Kicker>{hidden ? "Now you write it" : "Your proof"}</Kicker>
      <h1 className="mt-1 text-2xl font-extrabold">{hidden ? "Write the whole proof in your notebook." : "This is how to write it in the exam."}</h1>
      <p className="mt-2"><b>Given:</b> TP and TQ are tangents to a circle with centre O.</p>
      <p><b>To prove:</b> <Geo t="∠PTQ = 2∠OPQ" /></p>
      <Figure T={T} have={new Set()} className="mt-1 max-h-[34dvh] w-full" />
      {show ? (
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_0_var(--lb-border)]">
          <p className="font-extrabold">Proof</p>
          <ol className="mt-1 space-y-2">
            {proof.facts.map((id, i) => <li key={id}><span className="font-bold">{i + 1}. <Geo t={FACTS[id].line} /></span><span className="block text-sm text-[var(--lb-muted)]">(<Geo t={FACTS[id].why} />)</span></li>)}
          </ol>
          <div className="mt-2 border-t border-[var(--lb-border)] pt-2 font-bold">{proof.end.map((l) => <p key={l}><Geo t={l} /></p>)}<p className="font-normal">Hence proved.</p></div>
        </div>
      ) : (
        <button onClick={() => { log("peek"); setPeek(true); }} className="self-center p-2 font-bold text-[var(--lb-teal-dark)] underline underline-offset-4">I&apos;m stuck, show me the proof</button>
      )}
      <Main onClick={hidden ? onDone : onHide}>{hidden ? "I've written it" : "Hide it, I'll write it myself"}</Main>
    </Page>
  );
}

/* ---------- 4. A new one, alone ---------- */

const NEW_PROOF = [
  ["In △OPT and △OQT:", ""],
  ["∠OPT = ∠OQT = 90°", "A tangent is perpendicular to the radius at the point of contact"],
  ["OP = OQ", "Radii"],
  ["OT = OT", "Common side"],
  ["∴ △OPT ≅ △OQT", "RHS"],
  ["∴ ∠PTO = ∠QTO", "CPCT"],
];

function Alone({ stage, log, go }: { stage: Stage; log: Log; go: (s: Stage) => void }) {
  if (stage === "end") return (
    <Page>
      <h1 className="mt-16 text-center text-3xl font-extrabold">Thank you!</h1>
      <p className="mt-3 text-center text-lg text-[var(--lb-muted)]">You proved one, wrote it out, and tried a new one. That&apos;s how proofs get easier.</p>
      <Main kind="ghost" onClick={() => location.reload()}>Do it again from the start</Main>
    </Page>
  );
  return (
    <Page>
      <Kicker>A new one, on your own</Kicker>
      <h1 className="mt-1 text-2xl font-extrabold">Prove that OT bisects <Geo t="∠PTQ" />.</h1>
      <p className="mt-2">TP and TQ are tangents to a circle with centre O.{stage === "alone" && " Do it on paper. No tools and no hints this time."}</p>
      <Figure T={T_START} have={new Set()} bisector className="mt-2 max-h-[34dvh] w-full" />
      {stage === "alone" ? <Main onClick={() => go("answer")}>I&apos;m done, show me the answer</Main> : <>
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_0_var(--lb-border)]">
          {NEW_PROOF.map(([line, why]) => <p key={line} className="py-1"><span className="font-bold"><Geo t={line} /></span>{why && <span className="text-sm text-[var(--lb-muted)]"> ({why})</span>}</p>)}
          <p className="py-1">So OT bisects <Geo t="∠PTQ" />. Hence proved.</p>
          <p className="mt-1 text-sm text-[var(--lb-muted)]">Using TP = TQ and SSS is also correct.</p>
        </div>
        <h2 className="mt-5 text-lg font-extrabold">How did it go?</h2>
        <div className="mt-2 space-y-2">{SELF.map((s) => <Choice key={s.id} onClick={() => { log("self", { result: s.id }); go("end"); }}>{s.label}</Choice>)}</div>
      </>}
    </Page>
  );
}

/* ---------- Shared pieces ---------- */

/** Text with a drawn angle sign: many phones have no ∠ that matches the font, and show a tiny one. */
function Geo({ t }: { t: string }) {
  return t.split("∠").map((part, i) => {
    if (i === 0) return <Fragment key={i}>{part}</Fragment>;
    const name = part.match(/^\S*/)![0]; // keep the sign and its letters on one line
    return (
      <Fragment key={i}>
        <span className="whitespace-nowrap"><svg viewBox="0 0 14 14" role="img" aria-label="angle " className="mr-[0.06em] inline-block h-[0.72em] w-[0.72em] align-baseline"><path d="M12 1.5L2 12.5H13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>{name}</span>
        {part.slice(name.length)}
      </Fragment>
    );
  });
}

const Page = ({ children }: { children: React.ReactNode }) => <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pt-5 pb-8">{children}</main>;
const Kicker = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-black tracking-wide text-[var(--lb-teal-dark)]">{children}</p>;

function Main({ children, onClick, kind = "primary" }: { children: React.ReactNode; onClick: () => void; kind?: "primary" | "ghost" }) {
  const look = kind === "primary" ? "bg-[var(--lb-teal-dark)] text-white shadow-[0_6px_0_#00695f] active:translate-y-[3px] active:shadow-none" : "border-2 border-[var(--lb-border)] bg-white text-[var(--lb-teal-dark)]";
  return <button onClick={onClick} className={`mt-4 mb-2 w-full rounded-2xl px-5 py-4 text-lg font-bold transition ${look}`}>{children}</button>;
}

function ToolBtn({ children, onClick, disabled, glow, wide }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; glow?: boolean; wide?: boolean }) {
  return <button onClick={onClick} disabled={disabled} className={`min-h-12 rounded-xl border-2 px-2 py-1.5 text-[15px] leading-tight font-bold active:bg-[var(--lb-teal-soft)] disabled:opacity-50 ${wide ? "col-span-2" : ""} ${glow ? "border-[var(--lb-teal-dark)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)] bg-white"}`}>{children}</button>;
}

function Choice({ children, onClick, disabled, state }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; state?: "good" | "bad" }) {
  const look = state === "good" ? "border-[var(--lb-good)] bg-[var(--lb-good-bg)]" : state === "bad" ? "border-[var(--lb-bad)] bg-[var(--lb-bad-bg)]" : "border-[var(--lb-border)] bg-white";
  return <button onClick={onClick} disabled={disabled} className={`block w-full rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold ${look}`}>{children}</button>;
}

function NoteBox({ note }: { note: Note }) {
  const look = { good: "bg-[var(--lb-good-bg)]", bad: "bg-[var(--lb-bad-bg)]", hint: "bg-[var(--lb-warn-bg)]", info: "bg-[var(--lb-teal-soft)]" }[note.tone];
  return <p key={note.text} role="status" className={`lb-fade mt-2 rounded-xl px-3 py-2 leading-snug ${look}`}><Geo t={note.text} /></p>;
}
