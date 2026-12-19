"use client";

// Lesson 3: Adding fractions (gap FR.ADD_ACROSS).
// Script: docs/lessons/lesson-3-adding-fractions.md. Step ids are the
// script's line numbers; every spoken line is in lines/adding-fractions.json.

import { useEffect } from "react";
import { Choice, Confetti, FracTag, Piece, Rate, Show } from "./blocks";
import { PartPizza } from "./blocks2";
import { CombineOnPlate, CutPlateHalf, CutThirds, MayaPlate, TwoBars } from "./blocks3";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/adding-fractions.json";
import recorded from "./lines/adding-fractions.recorded.json";
import hindi from "./lines/adding-fractions.hi.recorded.json";

const Equation = ({ y, text, size = 30, color = INK }: { y: number; text: string; size?: number; color?: string }) => (
  <text className="lb-pop" x={180} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{text}</text>
);

const S = (s: Step) => s;

/** Half a pizza + a quarter of a pizza, side by side with + and = ?. */
const HalfPlusQuarter = () => (
  <>
    <Piece cx={40} cy={110} r={95} i={0} n={2} gap={0} />
    <text x={165} y={124} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>+</text>
    <Piece cx={190} cy={70} r={95} i={1} n={4} gap={0} />
    <text x={318} y={124} textAnchor="middle" fontSize={34} fontWeight={900} fill={TEAL_DARK}>= ?</text>
    <FracTag x={80} y={210} n={1} d={2} size={15} />
    <FracTag x={225} y={210} n={1} d={4} size={15} />
  </>
);

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.add" mode="guess" art={<HalfPlusQuarter />}
        options={[{ id: "a", label: "2/6" }, { id: "b", label: "3/4" }, { id: "c", label: "2/4" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={240}><g className="lb-slide-in"><HalfPlusQuarter /></g></Show> }),

  // 2. Put them together
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <CombineOnPlate api={api} /> }),
  S({
    id: "2.2", section: 2, say: L["2.2"], auto: true,
    View: () => <Show height={330}><MayaPlate /><Equation y={318} text="1/2 + 1/4 = ?" /></Show>,
  }),

  // 3. Make the pieces the same
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <CutPlateHalf api={api} /> }),
  S({
    id: "3.2", section: 3, say: L["3.2"],
    View: ({ api }) => (
      <Choice api={api} item="count.quarters" mode="count" correct="a"
        art={<g transform="translate(57 -2) scale(0.68)"><MayaPlate cut /></g>}
        why={{ b: L["3.2-again"], c: L["3.2-again"] }}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "2/6" }, { id: "c", label: "3/8" }]} />
    ),
  }),
  S({
    id: "3.3", section: 3, say: L["3.3"], auto: true,
    View: () => (
      <Show height={360}>
        <g transform="translate(45 0) scale(0.75)"><MayaPlate cut /></g>
        <Equation y={270} text="1/2 + 1/4" size={28} />
        <Equation y={316} text="= 2/4 + 1/4" size={28} />
        <Equation y={358} text="= 3/4" size={34} color={TEAL_DARK} />
      </Show>
    ),
  }),
  S({
    id: "3.4", section: 3, auto: true,
    say: (m) => (m.guess === "3/4" ? L["3.4-right"] : L["3.4-other"]),
    View: ({ api }) => (
      <Show height={300}>
        <text x={180} y={30} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <PartPizza cx={180} cy={150} r={100} n={4} k={3} />
        <Equation y={296} text="1/2 + 1/4 = 3/4" size={32} />
      </Show>
    ),
  }),

  // 4. Why adding the tops and the bottoms is wrong
  S({
    id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="compare.across" mode="practice" correct="b"
        art={<>
          <PartPizza cx={95} cy={100} r={80} n={6} k={2} />
          <PartPizza cx={265} cy={100} r={80} n={4} k={3} />
          <FracTag x={95} y={210} n={2} d={6} size={15} />
          <FracTag x={265} y={210} n={3} d={4} size={15} />
        </>}
        why={{ a: L["4.1-wrong"], b: L["4.1-right"] }}
        options={[{ id: "a", label: "2/6" }, { id: "b", label: "3/4" }]} />
    ),
  }),

  // 5. The rule, then one to try
  S({
    id: "5.1", section: 5, say: L["5.1"], auto: true,
    View: () => (
      <Show height={300}>
        {[["2", "4", 70], ["1", "4", 180], ["3", "4", 300]].map(([n, d, x], k) => (
          <g key={k}>
            <text x={x} y={110} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>{n}</text>
            <rect x={Number(x) - 30} y={124} width={60} height={6} rx={3} fill={INK} />
            <text x={x} y={190} textAnchor="middle" fontSize={56} fontWeight={900} fill={TEAL_DARK}>{d}</text>
          </g>
        ))}
        <text x={125} y={150} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>+</text>
        <text x={240} y={150} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>=</text>
        <text x={180} y={250} textAnchor="middle" fontSize={17} fontWeight={800} fill={TEAL_DARK}>same size pieces: quarters</text>
      </Show>
    ),
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.same" mode="practice" correct="a"
        art={<>
          <PartPizza cx={180} cy={108} r={100} n={4} k={3} />
          <text x={6} y={30} fontSize={20} fontWeight={900} fill={INK}>1/4 + 2/4</text>
        </>}
        why={{ a: L["5.2-a"], b: L["5.2-b"], c: L["5.2-c"] }}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "3/8" }, { id: "c", label: "2/4" }]} />
    ),
  }),

  // 6. Your turn: chocolate
  S({ id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"], View: ({ api }) => <CutThirds api={api} /> }),
  S({
    id: "6.2", section: 6, say: L["6.2"], stuck: L["6.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.sixths" mode="count" correct="b"
        art={<g transform="translate(54 0) scale(0.7)"><TwoBars cut tags={false} /></g>}
        why={{ a: L["6.2-again"], c: L["6.2-again"] }}
        options={[{ id: "a", label: "2" }, { id: "b", label: "3" }, { id: "c", label: "4" }]} />
    ),
  }),
  S({
    id: "6.3", section: 6, say: L["6.3"], auto: true,
    View: () => (
      <Show height={420}>
        <g transform="translate(54 0) scale(0.7)"><TwoBars cut /></g>
        <Equation y={300} text="1/3 + 1/6" size={26} />
        <Equation y={340} text="= 2/6 + 1/6 = 3/6" size={26} />
        <Equation y={390} text="= 1/2" size={34} color={TEAL_DARK} />
      </Show>
    ),
  }),

  // 7. Catch the mistake
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="catch.sam" mode="practice" correct="a"
        art={<>
          <PartPizza cx={180} cy={132} r={90} n={3} k={2} />
          <text x={180} y={24} textAnchor="middle" fontSize={18} fontWeight={900} fill={INK}>Sam: 1/3 + 1/3 = 2/6 ?</text>
        </>}
        why={{ a: L["7.1-a"], b: L["7.1-b"], c: L["7.1-c"] }}
        options={[{ id: "a", label: "2/3" }, { id: "b", label: "2/6" }, { id: "c", label: "1/3" }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], auto: true,
    View: () => (
      <Show height={300}>
        <Equation y={60} text="1/2 + 1/4 = 2/6 ?" size={30} />
        <PartPizza cx={95} cy={170} r={70} n={2} k={1} />
        <PartPizza cx={265} cy={170} r={70} n={6} k={2} />
        <FracTag x={95} y={270} n={1} d={2} size={15} />
        <FracTag x={265} y={270} n={2} d={6} size={15} />
        <text x={180} y={182} textAnchor="middle" fontSize={34} fontWeight={900} fill="#c43c2f">&gt;</text>
      </Show>
    ),
  }),

  // 8. End-of-lesson check: the fractions check's own two items, scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item="check.add.1" mode="check" correct="b"
        art={<text x={180} y={130} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>1/2 + 1/3 = ?</text>}
        options={[{ id: "a", label: "2/5" }, { id: "b", label: "5/6" }, { id: "c", label: "1/6" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item="check.add.2" mode="check" correct="a"
        art={<text x={180} y={130} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>1/4 + 1/4 = ?</text>}
        options={[{ id: "a", label: "1/2" }, { id: "b", label: "2/8" }, { id: "c", label: "1/16" }]} />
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
      <p className="lb-pop text-3xl font-extrabold">Lesson 3 ✓</p>
    </div>
  );
}

export const lesson3: Lesson = {
  id: "adding-fractions",
  number: 3,
  title: "Adding fractions",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: ["check.add.1", "check.add.2"],
  parent: {
    before: "Half a pizza plus a quarter of a pizza: how much pizza?",
    rightGuess: "3/4",
    after: ["1/2 + 1/3 = ?", "1/4 + 1/4 = ?"],
    gotIt: "Many children add the tops and the bottoms (1/2 + 1/3 = 2/5). Your child now makes the pieces the same size first, then adds: the idea behind every fraction sum they'll meet.",
  },
};
