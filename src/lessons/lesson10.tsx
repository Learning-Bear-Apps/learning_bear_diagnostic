"use client";

// Lesson 10: Re-take the check. The same kinds of question as the fractions
// check (src/content/fractions-g6.items.json), two per gap, with new numbers
// and pictures; scored, one try, nothing shown until the parent's screen,
// which shows each gap "In the first check" and "Now".
// Script: docs/lessons/lesson-10-re-check.md. Every spoken line is in
// lines/re-check.json.

import { useEffect, useState } from "react";
import { MISCONCEPTIONS, type MisconceptionCode } from "@/content/misconceptions";
import { Choice, Confetti, Rate } from "./blocks";
import { PartPizza } from "./blocks2";
import { INK, Piece, wedgePath } from "./art";
import type { Lesson, Memory, Step, StepApi } from "./types";
import L from "./lines/re-check.json";
import recorded from "./lines/re-check.recorded.json";
import hindi from "./lines/re-check.hi.recorded.json";

const S = (s: Step) => s;

/**
 * The re-check's items, in the fractions check's order (round 1, then round 2).
 * `mis` is the option that shows the gap, as in the check's optionMisconceptions;
 * it's kept here for reading the `lesson_answered` events, not used on screen.
 */
const ITEMS: { id: string; code: MisconceptionCode; correct: string; mis: string[] }[] = [
  { id: "recheck.part_part.1", code: "FR.PART_PART", correct: "b", mis: ["a"] },
  { id: "recheck.bigger_denom.1", code: "FR.BIGGER_DENOM", correct: "b", mis: ["a"] },
  { id: "recheck.unequal_parts.1", code: "FR.UNEQUAL_PARTS", correct: "c", mis: ["b"] },
  { id: "recheck.two_numbers.1", code: "FR.TWO_NUMBERS", correct: "a", mis: ["b"] },
  { id: "recheck.equiv_different.1", code: "FR.EQUIV_DIFFERENT", correct: "c", mis: ["a", "b"] },
  { id: "recheck.not_above_one.1", code: "FR.NOT_ABOVE_ONE", correct: "b", mis: ["a"] },
  { id: "recheck.add_across.1", code: "FR.ADD_ACROSS", correct: "c", mis: ["a"] },
  { id: "recheck.unequal_parts.2", code: "FR.UNEQUAL_PARTS", correct: "c", mis: ["a"] },
  { id: "recheck.bigger_denom.2", code: "FR.BIGGER_DENOM", correct: "a", mis: ["b"] },
  { id: "recheck.part_part.2", code: "FR.PART_PART", correct: "c", mis: ["a"] },
  { id: "recheck.two_numbers.2", code: "FR.TWO_NUMBERS", correct: "b", mis: ["a"] },
  { id: "recheck.equiv_different.2", code: "FR.EQUIV_DIFFERENT", correct: "b", mis: ["a"] },
  { id: "recheck.not_above_one.2", code: "FR.NOT_ABOVE_ONE", correct: "a", mis: ["b"] },
  { id: "recheck.add_across.2", code: "FR.ADD_ACROSS", correct: "a", mis: ["b"] },
];
const CHECK = ITEMS.map((i) => i.id);
const item = (k: number) => ({ item: ITEMS[k].id, correct: ITEMS[k].correct, mode: "check" as const });

/** The lesson that teaches each gap, offered on the parent's screen when it isn't fixed yet. */
const LESSON_FOR: Record<MisconceptionCode, number> = {
  "FR.NOT_ABOVE_ONE": 1, "FR.EQUIV_DIFFERENT": 2, "FR.ADD_ACROSS": 3, "FR.TWO_NUMBERS": 4,
  "FR.BIGGER_DENOM": 5, "FR.UNEQUAL_PARTS": 6, "FR.PART_PART": 6,
};

/** Right answers now, per gap (0–2). */
function rightPerGap(m: Memory): Record<MisconceptionCode, number> {
  const out = Object.fromEntries(MISCONCEPTIONS.map((x) => [x.code, 0])) as Record<MisconceptionCode, number>;
  for (const i of ITEMS) if (m[`check:${i.id}`] === true) out[i.code] += 1;
  return out;
}

/**
 * The gaps the first check found, if this phone kept them: localStorage
 * "lb_check_found", a JSON list of codes (or { found: [...] }). The check
 * (Flow.tsx) doesn't save it yet, so this is null until it does.
 */
function firstCheckGaps(): MisconceptionCode[] | null {
  try {
    const raw = localStorage.getItem("lb_check_found");
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    const list = Array.isArray(v) ? v : (v as { found?: unknown })?.found;
    if (!Array.isArray(list)) return null;
    const codes = new Set(MISCONCEPTIONS.map((x) => x.code as string));
    return list.filter((c): c is MisconceptionCode => typeof c === "string" && codes.has(c));
  } catch {
    return null;
  }
}

const Sum = ({ text }: { text: string }) => (
  <text x={180} y={130} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>{text}</text>
);

/** Two pizzas cut into thirds, with four pieces there (more than one whole). */
function FourThirds() {
  return (
    <>
      {[95, 265].map((cx, w) => (
        <g key={w}>
          {Array.from({ length: 3 }, (_, i) => (w * 3 + i < 4
            ? <Piece key={i} cx={cx} cy={110} r={80} i={i} n={3} gap={0} />
            : <path key={i} d={wedgePath(cx, 110, 80, i, 3)} fill="#fff" stroke="#c98d3f" strokeWidth={3} strokeLinejoin="round" />))}
        </g>
      ))}
    </>
  );
}

const ROUND1: Step[] = [
  S({
    id: "2.1", section: 2, say: L["2.1"],
    View: ({ api }) => (
      <Choice api={api} {...item(0)}
        question={{ model: { shape: "circle" }, value: { numerator: 2, denominator: 9 }, size: 170 }}
        options={[{ id: "a", label: "2/7" }, { id: "b", label: "2/9" }, { id: "c", label: "7/9" }]} />
    ),
  }),
  S({
    id: "2.2", section: 3, say: L["2.2"],
    View: ({ api }) => (
      <Choice api={api} {...item(1)}
        options={[{ id: "a", label: "1/5" }, { id: "b", label: "1/3" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "2.3", section: 4, say: L["2.3"],
    View: ({ api }) => (
      <Choice api={api} {...item(2)}
        options={[
          { id: "a", label: "A", picture: { model: { shape: "circle" }, value: { numerator: 0, denominator: 5 }, size: 96 } },
          { id: "b", label: "B", picture: { model: { shape: "circle", parts: [4, 1, 2, 1] }, value: { numerator: 0, denominator: 4 }, size: 96 } },
          { id: "c", label: "C", picture: { model: { shape: "circle" }, value: { numerator: 0, denominator: 4 }, size: 96 } },
        ]} />
    ),
  }),
  S({
    id: "2.4", section: 5, say: L["2.4"],
    View: ({ api }) => (
      <Choice api={api} {...item(3)}
        options={[{ id: "a", label: "1/2" }, { id: "b", label: "4/9" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "2.5", section: 6, say: L["2.5"],
    View: ({ api }) => (
      <Choice api={api} {...item(4)}
        art={<><PartPizza cx={95} cy={110} r={80} n={3} k={1} /><PartPizza cx={265} cy={110} r={80} n={6} k={2} /></>}
        options={[{ id: "a", label: "The left one" }, { id: "b", label: "The right one" }, { id: "c", label: "Both are the same" }]} />
    ),
  }),
  S({
    id: "2.6", section: 7, say: L["2.6"],
    View: ({ api }) => (
      <Choice api={api} {...item(5)} art={<FourThirds />}
        options={[{ id: "a", label: "4/6 of a pizza" }, { id: "b", label: "4/3 of a pizza" }, { id: "c", label: "1/3 of a pizza" }]} />
    ),
  }),
  S({
    id: "2.7", section: 8, say: L["2.7"],
    View: ({ api }) => (
      <Choice api={api} {...item(6)} art={<Sum text="1/3 + 1/4 = ?" />}
        options={[{ id: "a", label: "2/7" }, { id: "b", label: "1/12" }, { id: "c", label: "7/12" }]} />
    ),
  }),
];

const ROUND2: Step[] = [
  S({
    id: "3.2", section: 9, say: L["3.2"],
    View: ({ api }) => (
      <Choice api={api} {...item(7)}
        question={{ model: { shape: "bar", parts: [3, 1, 2, 1, 3] }, value: { numerator: 1, denominator: 5 }, size: 290 }}
        options={[{ id: "a", label: "1/5" }, { id: "b", label: "1/4" }, { id: "c", label: "Not 1/5: the pieces aren't equal" }]} />
    ),
  }),
  S({
    id: "3.3", section: 10, say: L["3.3"],
    View: ({ api }) => (
      <Choice api={api} {...item(8)}
        options={[{ id: "a", label: "Kabir" }, { id: "b", label: "Meera" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "3.4", section: 11, say: L["3.4"],
    View: ({ api }) => (
      <Choice api={api} {...item(9)}
        question={{ model: { shape: "bar" }, value: { numerator: 3, denominator: 7 }, size: 290 }}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "4/7" }, { id: "c", label: "3/7" }]} />
    ),
  }),
  S({
    id: "3.5", section: 12, say: L["3.5"],
    View: ({ api }) => (
      <Choice api={api} {...item(10)}
        options={[{ id: "a", label: "7/10" }, { id: "b", label: "4/5" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "3.6", section: 13, say: L["3.6"],
    View: ({ api }) => (
      <Choice api={api} {...item(11)} art={<Sum text="2/3 = ?" />}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "4/6" }, { id: "c", label: "2/6" }]} />
    ),
  }),
  S({
    id: "3.7", section: 14, say: L["3.7"],
    View: ({ api }) => (
      <Choice api={api} {...item(12)}
        options={[
          { id: "a", label: "No: 6/5 is more than 1 whole" },
          { id: "b", label: "Yes: a fraction is always less than 1" },
          { id: "c", label: "Only as a decimal" },
        ]} />
    ),
  }),
  S({
    id: "3.8", section: 15, say: L["3.8"],
    View: ({ api }) => (
      <Choice api={api} {...item(13)} art={<Sum text="1/5 + 1/5 = ?" />}
        options={[{ id: "a", label: "2/5" }, { id: "b", label: "2/10" }, { id: "c", label: "1/25" }]} />
    ),
  }),
];

const steps: Step[] = [
  // 1. Intro
  S({ id: "1.1", section: 1, say: L["1.1"], auto: true, View: Intro }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: Intro }),
  // 2. Round 1: one question per gap, in the check's order
  ...ROUND1,
  // 3. Round 2: the second question per gap
  S({ id: "3.1", section: 8, say: L["3.1"], auto: true, View: Halfway }),
  ...ROUND2,
  // 4. Done
  S({ id: "4.1", section: 16, say: L["4.1"], auto: true, View: Finished }),
  // 5. Rating (hand-back and the parent's screen follow, in the player)
  S({ id: "5.1", section: 16, say: L["5.1"], stuck: L["5.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

function Intro() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <svg viewBox="0 0 200 200" className="lb-pop h-48 w-48" aria-hidden="true">
        <rect x={38} y={22} width={124} height={160} rx={14} fill="#fff" stroke="#c9d8d4" strokeWidth={4} />
        <rect x={74} y={12} width={52} height={22} rx={8} fill="var(--lb-teal)" />
        {[62, 100, 138].map((y, i) => (
          <g key={y}>
            <rect x={56} y={y - 11} width={22} height={22} rx={5} fill="none" stroke="var(--lb-teal-dark)" strokeWidth={3.5} />
            {i === 0 && <path d={`M60 ${y} l5 6 l10 -12`} stroke="var(--lb-teal-dark)" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x={88} y={y - 4} width={56} height={8} rx={4} fill="#d5dfdd" />
          </g>
        ))}
      </svg>
      <p className="lb-pop mt-2 text-2xl font-extrabold">14 questions</p>
    </div>
  );
}

function Halfway({ api }: { api: StepApi }) {
  useEffect(() => { api.sound("chime"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <p className="lb-pop text-5xl font-extrabold text-[var(--lb-teal-dark)]">7 / 14</p>
      <p className="lb-pop mt-3 text-2xl font-extrabold">Halfway there!</p>
    </div>
  );
}

function Finished({ api }: { api: StepApi }) {
  useEffect(() => {
    api.sound("cheer");
    // One summary per child, for comparing with the first check (no new event name).
    const now = rightPerGap(api.memory);
    api.answered({ item: "recheck.summary", now, first: firstCheckGaps() });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Re-check ✓</p>
      <p className="lb-pop mt-2 text-lg font-bold text-[var(--lb-muted)]">All 14 done</p>
    </div>
  );
}

// ---- the parent's screen: each gap, in the first check and now ----------------

function ParentGaps({ memory, onRated }: { memory: Memory; onRated: (v: "yes" | "no") => void }) {
  const [first] = useState(firstCheckGaps);
  const now = rightPerGap(memory);
  const total = Object.values(now).reduce((s, n) => s + n, 0);
  const fixed = first?.filter((c) => now[c] === 2).length ?? 0;
  const title = first && first.length > 0
    ? (fixed === first.length ? `All ${first.length} gaps fixed.` : `${fixed} of ${first.length} gaps fixed.`)
    : `${total} of ${ITEMS.length} right, with no help.`;
  const nowLabel = (n: number) => (n === 2 ? "Got it ✓" : n === 1 ? "Nearly (1 of 2)" : "Not yet ✗");
  const nowLook = (n: number) => (n === 2 ? "text-[var(--lb-good)]" : n === 1 ? "text-[#a86b00]" : "text-[var(--lb-bad)]");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] select-none">
      <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">LESSON 10 · FOR THE PARENT</p>
      <h1 className="mt-2 text-2xl font-extrabold">{title}</h1>
      <p className="mt-1 text-base text-[var(--lb-muted)]">The same kinds of question as the first check, with new numbers: two per gap.</p>
      <div className="mt-4 space-y-2">
        {MISCONCEPTIONS.map(({ code, strength: name }) => {
          const before = first ? first.includes(code) : null;
          return (
            <div key={code} className="rounded-2xl bg-white px-4 py-3 shadow-[0_2px_0_var(--lb-border)]">
              <p className="text-base font-bold leading-snug">{name}</p>
              <div className={`mt-1.5 grid gap-2 text-sm ${before === null ? "grid-cols-1" : "grid-cols-2"}`}>
                {before !== null && (
                  <p><span className="block text-xs font-black tracking-[0.08em] text-[var(--lb-muted)]">FIRST CHECK</span>
                    <b className={before ? "text-[var(--lb-bad)]" : "text-[var(--lb-good)]"}>{before ? "Gap found" : "No gap"}</b></p>
                )}
                <p><span className="block text-xs font-black tracking-[0.08em] text-[var(--lb-muted)]">NOW</span>
                  <b className={nowLook(now[code])}>{nowLabel(now[code])}</b>
                  {now[code] < 2 && <span className="text-[var(--lb-muted)]"> · lesson {LESSON_FOR[code]} helps</span>}</p>
              </div>
            </div>
          );
        })}
      </div>
      {!first && (
        <p className="mt-3 text-sm text-[var(--lb-muted)]">The first check&apos;s answers weren&apos;t kept on this phone, so only today&apos;s result is shown.</p>
      )}
      <div className="mt-auto pt-6">
        <p className="mb-3 text-center text-lg font-extrabold">Did your child enjoy this?</p>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => onRated("yes")} className="w-full rounded-2xl bg-[var(--lb-teal-dark)] px-5 py-4 text-lg font-bold text-white shadow-[0_6px_0_#00695f] transition active:translate-y-[3px] active:shadow-none">Yes</button>
          <button onClick={() => onRated("no")} className="w-full rounded-2xl border-2 border-[var(--lb-border)] bg-white px-5 py-4 text-lg font-bold text-[var(--lb-teal-dark)] transition">Not really</button>
        </div>
      </div>
    </main>
  );
}

export const lesson10: Lesson = {
  id: "re-check",
  number: 10,
  title: "Re-take the check",
  lines: L,
  recorded,
  hindi,
  sections: 16,
  steps,
  checkItems: CHECK,
  // Not shown (ParentGaps replaces the standard screen); kept for the type.
  parent: {
    before: "The fractions check",
    rightGuess: "",
    after: ITEMS.map((i) => i.id),
    gotIt: "Every gap from the first check is fixed.",
  },
  Parent: ParentGaps,
};
