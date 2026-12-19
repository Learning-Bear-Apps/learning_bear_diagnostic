"use client";

// Lesson 2: Equivalent fractions (gap FR.EQUIV_DIFFERENT).
// Script: docs/lessons/lesson-2-equivalent-fractions.md. Step ids are the
// script's line numbers; every spoken line is in lines/equivalent-fractions.json.

import { useEffect } from "react";
import { Choice, Confetti, FracTag, PizzaTable, CutPizza, Rate, Show, SortGame, WholePizza, Piece } from "./blocks";
import {
  CutBar, FillHalf, GridBar, HalfOutline, HalfPieces, HalfToPlate, PartPizza, ReCutHalf, ShadeBar, TapBiggest, TapNumbers,
  ThreeHalves, darkCols,
} from "./blocks2";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/equivalent-fractions.json";
import recorded from "./lines/equivalent-fractions.recorded.json";
import hindi from "./lines/equivalent-fractions.hi.recorded.json";

const Equation = ({ y, text, size = 32 }: { y: number; text: string; size?: number }) => (
  <text className="lb-pop" x={180} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>{text}</text>
);

const SAME = "They ate the same";

const S = (s: Step) => s;

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.equiv" mode="guess"
        art={<>
          {[0, 1].map((i) => <Piece key={i} cx={95} cy={105} r={78} i={i} n={2} gap={4} />)}
          {[0, 1, 2, 3].map((i) => <Piece key={i} cx={265} cy={105} r={78} i={i} n={4} gap={4} />)}
          <text x={95} y={212} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>Maya eats 1</text>
          <text x={265} y={212} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>Sam eats 2</text>
        </>}
        options={[{ id: "maya", label: "Maya" }, { id: "sam", label: "Sam" }, { id: "same", label: SAME }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show><g className="lb-slide-in"><WholePizza cx={180} cy={200} r={140} /></g></Show> }),

  // 2. Cut it again
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <CutPizza api={api} cuts={["v"]} /> }),
  S({ id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"], View: ({ api }) => <HalfToPlate api={api} /> }),
  S({ id: "2.3", section: 2, say: L["2.3"], stuck: L["2.3-stuck"], View: ({ api }) => <ReCutHalf api={api} pieces={1} /> }),
  S({
    id: "2.4", section: 2, say: L["2.4"],
    View: ({ api }) => (
      <Choice api={api} item="more.after.cut" mode="practice" correct="same"
        art={<><HalfOutline cx={130} cy={115} r={100} /><HalfPieces cx={130} cy={115} r={100} pieces={2} gap={2} labels /></>}
        why={{ same: L["2.4-right"], more: L["2.4-other"], less: L["2.4-other"] }}
        options={[{ id: "more", label: "More" }, { id: "same", label: "The same" }, { id: "less", label: "Less" }]} />
    ),
  }),
  S({ id: "2.5", section: 2, say: L["2.5"], stuck: L["2.5-stuck"], View: ({ api }) => <ReCutHalf api={api} pieces={2} /> }),
  S({
    id: "2.6", section: 2, say: L["2.6"], auto: true,
    View: () => <Show height={380}><ThreeHalves /><Equation y={340} text="1/2 = 2/4 = 4/8" /></Show>,
  }),

  // 3. Sam's plate
  S({
    id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="eat" pizzas={1} target={2} trayTitle="SAM ATE" cues={[L["3.1-cue1"], L["3.1-cue2"]]} />,
  }),
  S({ id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"], View: ({ api }) => <FillHalf api={api} /> }),
  S({
    id: "3.3", section: 3, say: L["3.3"], auto: true,
    View: () => (
      <Show height={380}>
        <HalfOutline cx={110} cy={150} r={130} />
        <HalfPieces cx={110} cy={150} r={130} pieces={2} gap={2} labels />
        <Equation y={350} text="2/4 = 1/2" size={40} />
      </Show>
    ),
  }),
  S({
    id: "3.4", section: 3, auto: true,
    say: (m) => (m.guess === SAME ? L["3.4-right"] : L["3.4-other"]),
    View: ({ api }) => (
      <Show height={320}>
        <text x={180} y={30} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <text x={95} y={80} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>Maya</text>
        <text x={265} y={80} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>Sam</text>
        <PartPizza cx={95} cy={170} r={72} n={2} k={1} />
        <PartPizza cx={265} cy={170} r={72} n={4} k={2} />
        <Equation y={300} text="1/2  =  2/4" size={36} />
      </Show>
    ),
  }),

  // 4. Why it feels like more
  S({ id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"], View: ({ api }) => <TapBiggest api={api} again={L["4.1-again"]} /> }),
  S({ id: "4.2", section: 4, say: L["4.2"], auto: true, View: () => <Show height={300}><ThreeHalves /></Show> }),

  // 5. The pattern in the numbers
  S({ id: "5.1", section: 5, say: L["5.1"], stuck: L["5.1-stuck"], View: ({ api }) => <TapNumbers api={api} row="d" cue={L["5.1-cue"]} /> }),
  S({ id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"], View: ({ api }) => <TapNumbers api={api} row="n" cue={L["5.2-cue"]} doneBefore="d" /> }),
  S({
    id: "5.3", section: 5, say: L["5.3"], stuck: L["5.3-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="next.double" mode="practice" correct="a"
        art={<text x={180} y={130} textAnchor="middle" fontSize={44} fontWeight={900} fill={INK}>1/2, 2/4, 4/8, <tspan fill={TEAL_DARK}>?</tspan></text>}
        why={{ a: L["5.3-right"], b: L["5.3-b"], c: L["5.3-c"] }}
        options={[{ id: "a", label: "8/16" }, { id: "b", label: "5/9" }, { id: "c", label: "8/10" }]} />
    ),
  }),

  // 6. Your turn: chocolate
  S({ id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"], View: ({ api }) => <ShadeBar api={api} /> }),
  S({ id: "6.2", section: 6, say: L["6.2"], stuck: L["6.2-stuck"], View: ({ api }) => <CutBar api={api} /> }),
  S({
    id: "6.3", section: 6, say: L["6.3"], stuck: L["6.3-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.sixths" mode="count" correct="4"
        art={<GridBar x={30} y={40} w={300} h={150} cols={3} rows={2} dark={darkCols(api.memory)} gap={6} />}
        why={{ "2": L["6.3-again"], "6": L["6.3-again"] }}
        options={[{ id: "2", label: "2" }, { id: "4", label: "4" }, { id: "6", label: "6" }]} />
    ),
  }),
  S({
    id: "6.4", section: 6, say: L["6.4"], auto: true,
    View: ({ api }) => (
      <Show height={420}>
        <GridBar x={30} y={30} w={300} h={90} cols={3} rows={1} dark={darkCols(api.memory)} />
        <FracTag x={180} y={160} n={2} d={3} size={20} />
        <GridBar x={30} y={200} w={300} h={90} cols={3} rows={2} dark={darkCols(api.memory)} gap={4} />
        <FracTag x={180} y={330} n={4} d={6} size={20} />
        <Equation y={404} text="2/3 = 4/6" size={30} />
      </Show>
    ),
  }),

  // 7. Quick sort
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <SortGame api={api} baskets={["Same as 1/2", "Not 1/2"]} basketOf={(c) => (c.n * 2 === c.d ? 0 : 1)}
        cards={[{ n: 2, d: 4 }, { n: 2, d: 3 }, { n: 4, d: 8 }, { n: 1, d: 4 }, { n: 3, d: 6 }, { n: 3, d: 5 }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], auto: true,
    View: () => (
      <Show height={300}>
        {[[2, 4], [4, 8], [3, 6]].map(([n, d], k) => (
          <g key={k}>
            <text x={70 + k * 110} y={110} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>{n}</text>
            <rect x={40 + k * 110} y={124} width={60} height={6} rx={3} fill={INK} />
            <text x={70 + k * 110} y={190} textAnchor="middle" fontSize={56} fontWeight={900} fill={TEAL_DARK}>{d}</text>
            <text x={70 + k * 110} y={240} textAnchor="middle" fontSize={17} fontWeight={800} fill="#4d605c">{n} × 2 = {d}</text>
          </g>
        ))}
      </Show>
    ),
  }),

  // 8. Read a picture
  S({
    id: "8.1", section: 8, say: L["8.1"], stuck: L["8.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.equiv" mode="practice" correct="same"
        art={<><PartPizza cx={95} cy={110} r={80} n={3} k={1} /><PartPizza cx={265} cy={110} r={80} n={6} k={2} /></>}
        why={{ same: L["8.1-right"], left: L["8.1-wrong"], right: L["8.1-wrong"] }}
        options={[{ id: "left", label: "The left one" }, { id: "right", label: "The right one" }, { id: "same", label: "Both the same" }]} />
    ),
  }),

  // 9. End-of-lesson check: the fractions check's own two items, scored, nothing shown
  S({ id: "9.1", section: 9, say: L["9.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "9.2", section: 9, say: L["9.2"],
    View: ({ api }) => (
      <Choice api={api} item="check.equiv.1" mode="check" correct="c"
        art={<><PartPizza cx={95} cy={110} r={80} n={2} k={1} /><PartPizza cx={265} cy={110} r={80} n={4} k={2} /></>}
        options={[{ id: "a", label: "The left one" }, { id: "b", label: "The right one" }, { id: "c", label: "Both are the same" }]} />
    ),
  }),
  S({
    id: "9.3", section: 9, say: L["9.3"],
    View: ({ api }) => (
      <Choice api={api} item="check.equiv.2" mode="check" correct="b"
        art={<text x={180} y={130} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>3/4 = ?</text>}
        options={[{ id: "a", label: "4/5" }, { id: "b", label: "6/8" }, { id: "c", label: "3/8" }]} />
    ),
  }),
  S({ id: "9.4", section: 9, say: L["9.4"], auto: true, View: Finished }),

  // 10. Rating (hand-back and parent screen follow, in the player)
  S({ id: "10.1", section: 10, say: L["10.1"], stuck: L["10.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

function Finished({ api }: { api: StepApi }) {
  useEffect(() => { api.sound("cheer"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Lesson 2 ✓</p>
    </div>
  );
}

export const lesson2: Lesson = {
  id: "equivalent-fractions",
  number: 2,
  title: "Same amount, different pieces",
  lines: L,
  recorded,
  hindi,
  sections: 10,
  steps,
  checkItems: ["check.equiv.1", "check.equiv.2"],
  parent: {
    before: "Maya eats 1 of her pizza's 2 pieces. Sam eats 2 of his 4 (same size pizza). Who ate more?",
    rightGuess: SAME,
    after: ["Which shows more pizza, 1/2 or 2/4?", "Which is the same amount as 3/4?"],
    gotIt: "Many children think 2/4 is more than 1/2 because it has more pieces. Your child now sees they're the same amount: cutting the pieces smaller doesn't change how much there is. Lesson 3 builds on this to add fractions.",
  },
  next: { number: 3, title: "Adding fractions" },
};
