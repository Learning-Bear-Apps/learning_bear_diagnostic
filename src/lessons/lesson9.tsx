"use client";

// Lesson 9: Mixed review. Everything from lessons 1–8, mixed together, so it
// holds up in a test. Script: docs/lessons/lesson-9-mixed-review.md. Step ids
// are the script's line numbers; every spoken line is in lines/mixed-review.json.

import { useEffect } from "react";
import { Choice, Confetti, FracTag, Rate, Show, SortGame } from "./blocks";
import { GridBar, PartPizza, ThreeHalves } from "./blocks2";
import { LineArt, PlaceOnLine, rowOf } from "./blocks4";
import { GettingSmaller } from "./blocks5";
import { CutAt, UNFAIR4 } from "./blocks6";
import { Quiz } from "./blocks9";
import { INK, TEAL_DARK, piecePoint } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/mixed-review.json";
import recorded from "./lines/mixed-review.recorded.json";
import hindi from "./lines/mixed-review.hi.recorded.json";

const S = (s: Step) => s;

/** Values k/d strictly between 0 and max. */
const marks = (d: number, max = 1) => Array.from({ length: max * d - 1 }, (_, k) => (k + 1) / d);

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

/** A wrapped sweet. */
const SWEET_COLORS = ["#ef476f", "#ffd166", "#118ab2", "#06d6a0"];
const Sweet = ({ x, y, k }: { x: number; y: number; k: number }) => {
  const c = SWEET_COLORS[k % SWEET_COLORS.length];
  return (
    <g>
      <path d={`M ${x - 12} ${y} l -11 -9 v 18 z M ${x + 12} ${y} l 11 -9 v 18 z`} fill={c} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={13} fill={c} stroke={INK} strokeWidth={1.8} />
      <circle cx={x - 4} cy={y - 4} r={3.5} fill="#fff" opacity={0.6} />
    </g>
  );
};

/**
 * Twelve sweets: in two rows (groups 0), or shared into 3 or 4 equal groups,
 * each group in a dashed box; `pick` highlights one group.
 */
function Sweets({ groups = 0, pick, y = 40 }: { groups?: 0 | 3 | 4; pick?: number; y?: number }) {
  if (!groups) {
    return <g>{Array.from({ length: 12 }, (_, k) => <Sweet key={k} k={k} x={40 + (k % 6) * 56} y={y + 30 + Math.floor(k / 6) * 60} />)}</g>;
  }
  const per = 12 / groups;
  const gw = 344 / groups;
  return (
    <g>
      {Array.from({ length: groups }, (_, g) => {
        const cx = 8 + gw * (g + 0.5);
        const pos: [number, number][] = per === 4
          ? [[-24, 0], [24, 0], [-24, 50], [24, 50]]
          : [[0, 0], [0, 46], [0, 92]];
        const h = per === 4 ? 104 : 142;
        return (
          <g key={g} className="lb-pop" style={{ animationDelay: `${g * 0.12}s` }}>
            <rect x={cx - gw / 2 + 5} y={y} width={gw - 10} height={h} rx={16}
              fill={pick === g ? "var(--lb-teal-soft)" : "#fff"} stroke={pick === g ? TEAL_DARK : "#c9d8d4"} strokeWidth={pick === g ? 3 : 2} strokeDasharray={pick === g ? undefined : "6 6"} />
            {pos.map(([dx, dy], j) => <Sweet key={j} k={g * per + j} x={cx + dx} y={y + 27 + dy} />)}
          </g>
        );
      })}
    </g>
  );
}

/** 1/2 + 1/4 (Kabir's sum), with his answer. */
const KabirSum = () => (
  <>
    <text x={180} y={28} textAnchor="middle" fontSize={18} fontWeight={900} fill="#4d605c">Kabir says:</text>
    <PartPizza cx={70} cy={115} r={58} n={2} k={1} />
    <text x={140} y={128} textAnchor="middle" fontSize={34} fontWeight={900} fill={INK}>+</text>
    <PartPizza cx={208} cy={115} r={58} n={4} k={1} />
    <text x={312} y={128} textAnchor="middle" fontSize={30} fontWeight={900} fill={TEAL_DARK}>= 2/6</text>
    <FracTag x={70} y={202} n={1} d={2} size={15} />
    <FracTag x={208} y={202} n={1} d={4} size={15} />
  </>
);

/** The end check's items: three topics, fresh numbers. */
const CHECK = ["check.above_one", "check.equivalent", "check.add"];

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.add" mode="guess" art={<KabirSum />}
        options={[{ id: "a", label: "Yes" }, { id: "b", label: "No" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={230}><g className="lb-slide-in"><KabirSum /></g></Show> }),

  // 2. Fractions above 1
  S({
    id: "2.1", section: 2, say: L["2.1"], auto: true,
    View: () => (
      <Show height={300}>
        <PartPizza cx={95} cy={110} r={80} n={4} k={4} />
        <PartPizza cx={265} cy={110} r={80} n={4} k={1} />
        <FracTag x={95} y={215} n={4} d={4} size={16} />
        <FracTag x={265} y={215} n={1} d={4} size={16} />
        <Big y={284} text="5/4 = 1 + 1/4" />
      </Show>
    ),
  }),
  S({
    id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"],
    View: ({ api }) => <SortGame api={api} cards={[{ n: 7, d: 5 }, { n: 3, d: 8 }, { n: 6, d: 6 }]} />,
  }),

  // 3. Comparing: more pieces, smaller pieces
  S({ id: "3.1", section: 3, say: L["3.1"], auto: true, View: () => <Show height={400}><GettingSmaller /></Show> }),
  S({
    id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="compare.thirds_fifths" correct="b" right={L["3.2-right"]}
        why={{ a: L["3.2-a"], c: L["3.2-c"] }}
        art={<>
          <Frac x={95} y={80} n={1} d={3} />
          <text x={180} y={112} textAnchor="middle" fontSize={26} fontWeight={900} fill="#4d605c">or</text>
          <Frac x={265} y={80} n={1} d={5} />
        </>}
        hintArt={<>
          <PartPizza cx={95} cy={100} r={75} n={3} k={1} />
          <PartPizza cx={265} cy={100} r={75} n={5} k={1} />
          <FracTag x={95} y={205} n={1} d={3} size={15} />
          <FracTag x={265} y={205} n={1} d={5} size={15} />
        </>}
        options={[{ id: "a", label: "1/5" }, { id: "b", label: "1/3" }, { id: "c", label: "Same" }]} />
    ),
  }),

  // 4. Equivalent fractions
  S({
    id: "4.1", section: 4, say: L["4.1"], auto: true,
    View: () => <Show height={380}><ThreeHalves /><Big y={340} text="1/2 = 2/4 = 4/8" /></Show>,
  }),
  S({
    id: "4.2", section: 4, say: L["4.2"], stuck: L["4.2-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="equiv.two_thirds" correct="a" right={L["4.2-right"]}
        why={{ b: L["4.2-b"], c: L["4.2-c"] }}
        art={<>
          <GridBar x={20} y={50} w={320} h={100} cols={3} rows={1} dark={(c) => c < 2} />
          <FracTag x={180} y={195} n={2} d={3} size={18} />
        </>}
        hintArt={<>
          <GridBar x={20} y={50} w={320} h={100} cols={6} rows={1} dark={(c) => c < 4} />
          {[1, 2].map((k) => <rect key={k} x={20 + (k * 320) / 3 - 2} y={46} width={4} height={108} fill={INK} />)}
          <text x={180} y={201} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>? / 6</text>
        </>}
        options={[{ id: "b", label: "2/6" }, { id: "a", label: "4/6" }, { id: "c", label: "3/4" }]} />
    ),
  }),

  // 5. A fraction is one number: the number line
  S({
    id: "5.1", section: 5, say: L["5.1"], auto: true,
    View: () => (
      <Show height={270}>
        <LineArt max={2} ticks={marks(4, 2)} bars={[rowOf(5, 4, 2)]} pins={[{ n: 3, d: 4 }, { n: 5, d: 4 }]} />
        <text x={180} y={262} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>further along = bigger</text>
      </Show>
    ),
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => (
      <PlaceOnLine api={api} max={2} d={3} showWhere={false} cards={[
        { n: 2, d: 3, again: L["5.2-a"] },
        { n: 4, d: 3, again: L["5.2-b"] },
      ]} />
    ),
  }),
  S({
    id: "5.3", section: 5, say: L["5.3"], auto: true,
    View: () => (
      <Show height={270}>
        <LineArt max={2} ticks={marks(3, 2)} bars={[rowOf(4, 3, 2)]} pins={[{ n: 2, d: 3 }, { n: 4, d: 3 }]} />
        <text x={180} y={262} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>4/3 is bigger, and past 1</text>
      </Show>
    ),
  }),

  // 6. Adding: back to Kabir's guess
  S({
    id: "6.1", section: 6, auto: true,
    say: (m) => (m.guess === "No" ? L["6.1-right"] : L["6.1-other"]),
    View: ({ api }) => (
      <Show height={340}>
        <text x={180} y={24} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <text x={180} y={62} textAnchor="middle" fontSize={26} fontWeight={900} fill="#c43c2f">1/2 + 1/4 = 2/6 ✗</text>
        <PartPizza cx={180} cy={170} r={90} n={4} k={3} />
        <Big y={300} text="2/4 + 1/4 = 3/4" color={TEAL_DARK} />
      </Show>
    ),
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], stuck: L["6.2-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="add.quarter_eighth" correct="a" right={L["6.2-right"]}
        why={{ b: L["6.2-b"], c: L["6.2-c"] }}
        art={<>
          <text x={180} y={30} textAnchor="middle" fontSize={26} fontWeight={900} fill={INK}>1/4 + 1/8 = ?</text>
          <PartPizza cx={95} cy={130} r={78} n={4} k={1} />
          <PartPizza cx={265} cy={130} r={78} n={8} k={1} />
        </>}
        hintArt={<>
          <text x={180} y={30} textAnchor="middle" fontSize={26} fontWeight={900} fill={INK}>2/8 + 1/8 = ?</text>
          <PartPizza cx={95} cy={130} r={78} n={8} k={2} />
          <PartPizza cx={265} cy={130} r={78} n={8} k={1} />
        </>}
        options={[{ id: "a", label: "3/8" }, { id: "b", label: "2/12" }, { id: "c", label: "2/8" }]} />
    ),
  }),

  // 7. Equal parts, and part of the whole
  S({
    id: "7.1", section: 7, say: L["7.1"], auto: true,
    View: () => (
      <Show height={250}>
        <circle cx={95} cy={100} r={80} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
        <CutAt cx={95} cy={100} r={75} cuts={UNFAIR4} gap={3} />
        <PartPizza cx={265} cy={100} r={75} n={6} k={5} />
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = piecePoint(265, 100, 75, i, 6, 0.62);
          return (
            <g key={i} className="lb-pop" style={{ animationDelay: `${i * 0.12}s` }}>
              <circle cx={x} cy={y} r={12} fill={TEAL_DARK} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={900} fill="#fff">{i + 1}</text>
            </g>
          );
        })}
        <text x={95} y={215} textAnchor="middle" fontSize={18} fontWeight={900} fill="#c43c2f">not quarters ✗</text>
        <text x={265} y={215} textAnchor="middle" fontSize={18} fontWeight={900} fill={TEAL_DARK}>6 in all</text>
      </Show>
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], stuck: L["7.2-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="part.three_eighths" correct="b" right={L["7.2-right"]}
        why={{ a: L["7.2-a"], c: L["7.2-c"] }}
        art={<GridBar x={20} y={70} w={320} h={90} cols={8} rows={1} dark={(c) => c === 1 || c === 4 || c === 6} />}
        options={[{ id: "a", label: "3/5" }, { id: "b", label: "3/8" }, { id: "c", label: "5/8" }]} />
    ),
  }),

  // 8. Taking away, and a fraction of a number
  S({
    id: "8.1", section: 8, say: L["8.1"], auto: true,
    View: () => (
      <Show height={300}>
        <PartPizza cx={180} cy={120} r={105} n={8} k={3} />
        <Big y={278} text="5/8 − 2/8 = 3/8" />
      </Show>
    ),
  }),
  S({
    id: "8.2", section: 8, say: L["8.2"], stuck: L["8.2-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="subtract.quarters" correct="a" right={L["8.2-right"]}
        why={{ b: L["8.2-b"], c: L["8.2-c"] }}
        art={<>
          <PartPizza cx={180} cy={110} r={95} n={4} k={3} />
          <text x={8} y={26} fontSize={20} fontWeight={900} fill={INK}>3/4 − 1/4</text>
        </>}
        options={[{ id: "a", label: "2/4" }, { id: "b", label: "2/0" }, { id: "c", label: "4/4" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"], auto: true,
    View: () => <Show height={240}><Sweets groups={3} pick={0} y={20} /><Big y={210} text="1/3 of 12 = 4" /></Show>,
  }),
  S({
    id: "8.4", section: 8, say: L["8.4"], stuck: L["8.4-stuck"],
    View: ({ api }) => (
      <Quiz api={api} item="quantity.quarter_12" correct="a" right={L["8.4-right"]}
        why={{ b: L["8.4-b"], c: L["8.4-c"] }}
        art={<><Sweets y={30} /><text x={180} y={200} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>1/4 of 12 = ?</text></>}
        hintArt={<Sweets groups={4} pick={0} y={20} />}
        options={[{ id: "a", label: "3" }, { id: "b", label: "4" }, { id: "c", label: "8" }]} />
    ),
  }),

  // 9. End-of-lesson check: three topics, fresh numbers, scored, nothing shown
  S({ id: "9.1", section: 9, say: L["9.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "9.2", section: 9, say: L["9.2"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[0]} mode="check" correct="b"
        question={{ model: { shape: "bar" }, value: { numerator: 6, denominator: 5 }, size: 150 }}
        options={[{ id: "a", label: "6/10" }, { id: "b", label: "6/5" }, { id: "c", label: "1/5" }]} />
    ),
  }),
  S({
    id: "9.3", section: 9, say: L["9.3"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[1]} mode="check" correct="b"
        art={<text x={180} y={130} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>3/4 = ?</text>}
        options={[{ id: "a", label: "3/8" }, { id: "b", label: "6/8" }, { id: "c", label: "4/3" }]} />
    ),
  }),
  S({
    id: "9.4", section: 9, say: L["9.4"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[2]} mode="check" correct="b"
        art={<text x={180} y={130} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>1/2 + 1/6 = ?</text>}
        options={[{ id: "a", label: "2/8" }, { id: "b", label: "4/6" }, { id: "c", label: "2/6" }]} />
    ),
  }),
  S({ id: "9.5", section: 9, say: L["9.5"], auto: true, View: Finished }),

  // 10. Rating (hand-back and parent screen follow, in the player)
  S({ id: "10.1", section: 10, say: L["10.1"], stuck: L["10.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

function Finished({ api }: { api: StepApi }) {
  useEffect(() => { api.sound("cheer"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Lesson 9 ✓</p>
    </div>
  );
}

export const lesson9: Lesson = {
  id: "mixed-review",
  number: 9,
  title: "Mixed review",
  lines: L,
  recorded,
  hindi,
  sections: 10,
  steps,
  checkItems: CHECK,
  parent: {
    before: "Kabir says 1/2 + 1/4 = 2/6. Is he right?",
    rightGuess: "No",
    after: [
      "Two bars cut in fifths, 6 parts shaded: how much?",
      "Which is the same amount as 3/4?",
      "1/2 + 1/6 = ?",
    ],
    gotIt: "In a school test the questions come mixed up, not one topic at a time. Your child just answered fractions above 1, equivalent fractions and adding, one after another, with new numbers and no help.",
  },
  next: { number: 10, title: "Re-take the check" },
};
