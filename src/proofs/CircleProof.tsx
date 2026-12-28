"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { track, watchErrors } from "@/lib/track";
import { Figure, T_START, angleAtT, placeT } from "./Figure";
import { FACTS, TOOLS, canFinish, finish, hintFor, neededLines, tryMove, type FactId, type ToolId } from "./tangents";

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
  const [tool, setTool] = useState<ToolId | "join" | null>(null);
  const [picked, setPicked] = useState<FactId[]>([]);
  const [note, setNote] = useState<Note>({ tone: "info", text: "Pick a tool below. There's more than one good way to start." });
  const [hint, setHint] = useState(0);
  const [ending, setEnding] = useState<{ facts: FactId[]; lines: string[] } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const have = new Set(order);
  const current = TOOLS.find((t) => t.id === tool);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [order.length, ending]);

  const use = (place: string) => {
    if (!current) return;
    const r = tryMove(have, current.id, place);
    log("move", { tool: current.id, place, result: r.ok ? r.add : r.kind, lines: order.length });
    if (!r.ok) { setNote({ tone: "bad", text: r.say }); return; }
    const next = [...order, r.add];
    setOrder(next);
    setHint(0);
    setTool(null);
    setNote(canFinish(new Set(next))
      ? { tone: "good", text: "You now have enough to finish. Can you see how?" }
      : { tone: "good", text: "Yes. That line is in your proof. What does it let you do?" });
  };

  const pickLine = (id: FactId) => {
    if (picked.includes(id)) { setPicked(picked.filter((p) => p !== id)); return; }
    const two = [...picked, id];
    if (two.length < 2) { setPicked(two); return; }
    const lines = finish(two[0], two[1]);
    log("join", { lines: two.join("+"), result: lines ? "done" : "wrong" });
    setPicked([]);
    if (!lines) { setNote({ tone: "bad", text: "Those two don't lead straight to the answer. Look for two lines that share an angle, so one can go inside the other, and leave only ∠OPQ and ∠PTQ." }); return; }
    setTool(null);
    setEnding({ facts: neededLines(order, two[0], two[1]), lines });
    setNote({ tone: "good", text: "Proved! It's true wherever T is." });
  };

  const showHint = () => {
    log("hint", { level: hint + 1, lines: order.length });
    setTool(null); setPicked([]);
    setNote({ tone: "hint", text: hintFor(have, hint) });
    setHint(Math.min(hint + 1, 2));
  };

  return (
    <main className="mx-auto flex h-dvh max-w-xl flex-col px-4 pt-3">
      <p className="text-center text-lg font-extrabold">Prove: <span className="text-[#a86400]"><Geo t="∠PTQ" /></span> = 2<span className="text-[#235fae]"><Geo t="∠OPQ" /></span></p>
      <Figure T={T} onMove={setT} have={have} className="h-[30dvh] w-full flex-none" />
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white px-3 py-2 shadow-[0_2px_0_var(--lb-border)]" aria-label="Your proof so far">
        {order.length === 0 && <p className="py-2 text-center text-[var(--lb-muted)]">Your proof will build up here.</p>}
        {order.map((id, i) => {
          const body = <><span className="block font-bold">{i + 1}. <Geo t={FACTS[id].line} /></span><span className="block text-sm text-[var(--lb-muted)]"><Geo t={FACTS[id].why} /></span></>;
          return tool === "join"
            ? <button key={id} aria-pressed={picked.includes(id)} onClick={() => pickLine(id)} className={`my-1 block w-full rounded-xl border-2 px-3 py-1.5 text-left ${picked.includes(id) ? "border-[var(--lb-teal-dark)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)]"}`}>{body}</button>
            : <div key={id} className="lb-fade px-1 py-1.5">{body}</div>;
        })}
        {ending && <div className="lb-fade mt-1 rounded-xl bg-[var(--lb-good-bg)] px-3 py-2 font-bold">{ending.lines.map((l) => <p key={l}><Geo t={l} /></p>)}</div>}
      </div>
      <div className="flex-none pb-4">
        <NoteBox note={note} />
        {ending ? <Main onClick={() => onDone(ending.facts, ending.lines)}>See the full proof</Main> : current ? (
          <div className="mt-2">
            <PanelHead title={current.name} onBack={() => setTool(null)} />
            <p className="mb-2 font-bold">{current.ask}</p>
            <div className="grid grid-cols-3 gap-2">
              {current.places.map((p) => <ToolBtn key={p.id} onClick={() => use(p.id)}><Geo t={p.name} /></ToolBtn>)}
            </div>
          </div>
        ) : tool === "join" ? (
          <div className="mt-2">
            <PanelHead title="Join two lines" onBack={() => { setTool(null); setPicked([]); }} />
            <p className="font-bold">Tap two lines of your proof, above.</p>
          </div>
        ) : (
          <div className="mt-2">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-extrabold">Your next step?</p>
              <button onClick={showHint} className="rounded-full border-2 border-[var(--lb-border)] bg-white px-4 py-1 font-bold text-[var(--lb-teal-dark)]">{hint ? "Another hint" : "Hint"}</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TOOLS.map((t) => <ToolBtn key={t.id} onClick={() => { log("tool", { tool: t.id }); setTool(t.id); }}>{t.name}</ToolBtn>)}
              <ToolBtn disabled={order.length < 2} onClick={() => { log("tool", { tool: "join" }); setTool("join"); }}>Join two lines</ToolBtn>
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
  return t.split("∠").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <svg viewBox="0 0 14 14" role="img" aria-label="angle " className="mr-[0.06em] inline-block h-[0.72em] w-[0.72em] align-baseline"><path d="M12 1.5L2 12.5H13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      {part}
    </Fragment>
  ));
}

const Page = ({ children }: { children: React.ReactNode }) => <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pt-5 pb-8">{children}</main>;
const Kicker = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-black tracking-wide text-[var(--lb-teal-dark)]">{children}</p>;

function Main({ children, onClick, kind = "primary" }: { children: React.ReactNode; onClick: () => void; kind?: "primary" | "ghost" }) {
  const look = kind === "primary" ? "bg-[var(--lb-teal-dark)] text-white shadow-[0_6px_0_#00695f] active:translate-y-[3px] active:shadow-none" : "border-2 border-[var(--lb-border)] bg-white text-[var(--lb-teal-dark)]";
  return <button onClick={onClick} className={`mt-4 mb-2 w-full rounded-2xl px-5 py-4 text-lg font-bold transition ${look}`}>{children}</button>;
}

function ToolBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button onClick={onClick} disabled={disabled} className="min-h-12 rounded-xl border-2 border-[var(--lb-border)] bg-white px-2 py-1.5 text-[15px] leading-tight font-bold active:bg-[var(--lb-teal-soft)] disabled:opacity-40">{children}</button>;
}

function Choice({ children, onClick, disabled, state }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; state?: "good" | "bad" }) {
  const look = state === "good" ? "border-[var(--lb-good)] bg-[var(--lb-good-bg)]" : state === "bad" ? "border-[var(--lb-bad)] bg-[var(--lb-bad-bg)]" : "border-[var(--lb-border)] bg-white";
  return <button onClick={onClick} disabled={disabled} className={`block w-full rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold ${look}`}>{children}</button>;
}

function NoteBox({ note }: { note: Note }) {
  const look = { good: "bg-[var(--lb-good-bg)]", bad: "bg-[var(--lb-bad-bg)]", hint: "bg-[var(--lb-warn-bg)]", info: "bg-[var(--lb-teal-soft)]" }[note.tone];
  return <p key={note.text} role="status" className={`lb-fade mt-2 rounded-xl px-3 py-2 leading-snug ${look}`}><Geo t={note.text} /></p>;
}
