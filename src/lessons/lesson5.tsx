"use client";

// Lesson 5: Comparing fractions (gap FR.BIGGER_DENOM).
// Script: docs/lessons/lesson-5-comparing-fractions.md. Step ids are the
// script's line numbers; every spoken line is in lines/comparing-fractions.json.

import { useEffect } from "react";
import { Choice, Confetti, FracTag, Rate, Show, SortGame, WholePizza } from "./blocks";
import { GridBar, PartPizza } from "./blocks2";
import { CutMore, EighthOnQuarter, EighthOnQuarterPic, GettingSmaller, TapSmallest, ThreeSlices, UpPiece } from "./blocks5";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/comparing-fractions.json";
import recorded from "./lines/comparing-fractions.recorded.json";
import hindi from "./lines/comparing-fractions.hi.recorded.json";

const S = (s: Step) => s;

const Big = ({ x = 180, y, text, size = 30, color = INK }: { x?: number; y: number; text: string; size?: number; color?: string }) => (
  <text className="lb-pop" x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{text}</text>
);

/** A fraction written large, top over bottom, the bottom in teal. */
const Frac = ({ x, y, n, d, size = 56 }: { x: number; y: number; n: number; d: number; size?: number }) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>{n}</text>
    <rect x={x - size * 0.55} y={y + size * 0.22} width={size * 1.1} height={size * 0.11} rx={3} fill={INK} />
    <text x={x} y={y + size * 1.2} textAnchor="middle" fontSize={size} fontWeight={900} fill={TEAL_DARK}>{d}</text>
  </g>
);

/** "a/b or c/d?" as two big fractions. */
const WhichFrac = ({ a, b }: { a: [number, number]; b: [number, number] }) => (
  <>
    <Frac x={95} y={90} n={a[0]} d={a[1]} />
    <text x={180} y={122} textAnchor="middle" fontSize={26} fontWeight={900} fill="#4d605c">or</text>
    <Frac x={265} y={90} n={b[0]} d={b[1]} />
  </>
);

/** Two people, each with a share of the same (uncut) pizza. */
const TwoShares = ({ who, d }: { who: [string, string]; d: [number, number] }) => (
  <>
    {who.map((name, k) => {
      const x = k === 0 ? 95 : 265;
      return (
        <g key={name}>
          <text x={x} y={22} textAnchor="middle" fontSize={18} fontWeight={900} fill={INK}>{name}</text>
          <WholePizza cx={x} cy={102} r={62} />
          <FracTag x={x} y={200} n={1} d={d[k]} size={16} />
        </g>
      );
    })}
  </>
);

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.compare" mode="guess" art={<TwoShares who={["Maya", "Kabir"]} d={[4, 8]} />}
        options={[{ id: "a", label: "1/4" }, { id: "b", label: "1/8" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={220}><g className="lb-slide-in"><WholePizza cx={180} cy={110} r={100} /></g></Show> }),

  // 2. Cut the same pizza into 2, 4, 8
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <CutMore api={api} from={1} cue={L["2.1-cue"]} /> }),
  S({ id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"], View: ({ api }) => <CutMore api={api} from={2} cue={L["2.2-cue"]} /> }),
  S({ id: "2.3", section: 2, say: L["2.3"], stuck: L["2.3-stuck"], View: ({ api }) => <CutMore api={api} from={4} cue={L["2.3-cue"]} /> }),
  S({ id: "2.4", section: 2, say: L["2.4"], auto: true, View: () => <Show height={400}><GettingSmaller /></Show> }),

  // 3. Lay an eighth on a quarter
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <EighthOnQuarter api={api} cue={L["3.1-cue"]} /> }),
  S({
    id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="compare.quarter_eighth" mode="count" correct="a"
        art={<g transform="translate(45 -4) scale(0.75)"><EighthOnQuarterPic /></g>}
        why={{ b: L["3.2-again"] }}
        options={[{ id: "a", label: "1/4" }, { id: "b", label: "1/8" }]} />
    ),
  }),
  S({
    id: "3.3", section: 3, auto: true,
    say: (m) => (m.guess === "1/4" ? L["3.3-right"] : L["3.3-other"]),
    View: ({ api }) => (
      <Show height={300}>
        <text x={180} y={30} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <UpPiece x={100} y={210} r={120} n={4} highlight />
        <UpPiece x={275} y={210} r={120} n={8} />
        <FracTag x={100} y={236} n={1} d={4} size={15} color={TEAL_DARK} />
        <FracTag x={275} y={236} n={1} d={8} size={15} />
        <Big y={294} text="1/4 is more than 1/8" size={26} />
      </Show>
    ),
  }),

  // 4. Tap the smallest slice
  S({ id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"], View: ({ api }) => <TapSmallest api={api} again={L["4.1-again"]} /> }),
  S({
    id: "4.2", section: 4, say: L["4.2"], auto: true,
    View: () => (
      <Show height={310}>
        <ThreeSlices tags found />
        <Big y={270} text="12 is the biggest number," size={20} />
        <Big y={298} text="but 1/12 is the smallest piece" size={20} color={TEAL_DARK} />
      </Show>
    ),
  }),

  // 5. The rule, then sort
  S({
    id: "5.1", section: 5, say: L["5.1"], auto: true,
    View: () => (
      <Show height={350}>
        {[2, 4, 8].map((d, k) => <Frac key={d} x={60 + k * 120} y={60} n={1} d={d} size={50} />)}
        {[120, 240].map((x) => <text key={x} x={x} y={96} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>&gt;</text>)}
        {[2, 4, 8].map((d, k) => <UpPiece key={d} x={60 + k * 120} y={262} r={55} n={d} highlight={d === 8} />)}
        <Big y={310} text="Bigger bottom number," size={20} />
        <Big y={338} text="smaller piece" size={20} color={TEAL_DARK} />
      </Show>
    ),
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => (
      <SortGame api={api} baskets={["More than 1/4", "Less than 1/4"]} basketOf={(c) => (c.n / c.d > 1 / 4 ? 0 : 1)}
        cards={[{ n: 1, d: 8 }, { n: 1, d: 2 }, { n: 1, d: 6 }, { n: 1, d: 3 }, { n: 1, d: 10 }]} />
    ),
  }),

  // 6. Same tops, not just one
  S({
    id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="compare.three" mode="practice" correct="a" art={<WhichFrac a={[3, 4]} b={[3, 8]} />}
        why={{ a: L["6.1-right"], b: L["6.1-wrong"] }}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "3/8" }]} />
    ),
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], auto: true,
    View: () => (
      <Show height={280}>
        <PartPizza cx={88} cy={110} r={78} n={4} k={3} />
        <PartPizza cx={272} cy={110} r={78} n={8} k={3} />
        <FracTag x={88} y={230} n={3} d={4} size={17} color={TEAL_DARK} />
        <FracTag x={272} y={230} n={3} d={8} size={17} />
        <text x={180} y={122} textAnchor="middle" fontSize={34} fontWeight={900} fill={INK}>&gt;</text>
      </Show>
    ),
  }),
  S({
    id: "6.3", section: 6, say: L["6.3"], stuck: L["6.3-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="compare.choc" mode="practice" correct="a" art={<WhichFrac a={[2, 3]} b={[2, 5]} />}
        why={{ a: L["6.3-right"], b: L["6.3-wrong"] }}
        options={[{ id: "a", label: "2/3" }, { id: "b", label: "2/5" }]} />
    ),
  }),
  S({
    id: "6.4", section: 6, say: L["6.4"], auto: true,
    View: () => (
      <Show height={320}>
        <GridBar x={30} y={10} w={300} h={80} cols={3} rows={1} dark={(c) => c < 2} />
        <FracTag x={130} y={125} n={2} d={3} size={17} color={TEAL_DARK} />
        <GridBar x={30} y={165} w={300} h={80} cols={5} rows={1} dark={(c) => c < 2} />
        <FracTag x={90} y={280} n={2} d={5} size={17} />
      </Show>
    ),
  }),

  // 7. Catch the mistake
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="catch.sam" mode="practice" correct="b"
        art={<>
          <text x={180} y={34} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK}>Sam: 1/10 is bigger than 1/5,</text>
          <text x={180} y={64} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK}>because 10 &gt; 5</text>
          <g transform="translate(0 32) scale(1 0.92)"><WhichFrac a={[1, 10]} b={[1, 5]} /></g>
        </>}
        why={{ a: L["7.1-a"], b: L["7.1-b"], c: L["7.1-c"] }}
        options={[{ id: "a", label: "1/10" }, { id: "b", label: "1/5" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], auto: true,
    View: () => (
      <Show height={330}>
        <GridBar x={30} y={20} w={300} h={80} cols={5} rows={1} dark={(c) => c === 0} />
        <FracTag x={60} y={140} n={1} d={5} size={16} color={TEAL_DARK} />
        <GridBar x={30} y={180} w={300} h={80} cols={10} rows={1} dark={(c) => c < 2} />
        <path d="M 90 14 V 268" stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="6 6" className="lb-pop" />
        <FracTag x={60} y={300} n={2} d={10} size={16} color={TEAL_DARK} />
      </Show>
    ),
  }),

  // 8. End-of-lesson check: the fractions check's kind of question, new numbers; scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item="check.compare.1" mode="check" correct="b"
        art={<><text x={180} y={40} textAnchor="middle" fontSize={22} fontWeight={900} fill="#4d605c">Which is bigger?</text><g transform="translate(0 20)"><WhichFrac a={[1, 9]} b={[1, 7]} /></g></>}
        options={[{ id: "a", label: "1/9" }, { id: "b", label: "1/7" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item="check.compare.2" mode="check" correct="b"
        art={<TwoShares who={["Anil", "Meera"]} d={[5, 3]} />}
        options={[{ id: "a", label: "Anil" }, { id: "b", label: "Meera" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({ id: "8.4", section: 8, say: L["8.4"], auto: true, View: Finished }),

  // 9. Rating (hand-back and parent screen follow, in the player)
  S({ id: "9.1", section: 9, say: L["9.1"], stuck: L["9.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

function Finished({ api }: { api: StepApi }) {
  useEffect(() => { api.sound("cheer"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Lesson 5 ✓</p>
    </div>
  );
}

export const lesson5: Lesson = {
  id: "comparing-fractions",
  number: 5,
  title: "Comparing fractions",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: ["check.compare.1", "check.compare.2"],
  parent: {
    before: "One quarter or one eighth of the same pizza: which is more?",
    rightGuess: "1/4",
    after: ["Which is bigger: 1/9 or 1/7?", "Anil gets 1/5 of a pizza, Meera 1/3 of the same pizza. Who gets more?"],
    gotIt: "Many children think 1/8 is more than 1/4 because 8 is more than 4. Your child now knows that more pieces means smaller pieces: the idea behind comparing, ordering and adding fractions.",
  },
  next: { number: 6, title: "Equal parts" },
};
