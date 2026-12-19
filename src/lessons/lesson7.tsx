"use client";

// Lesson 7: Taking away fractions (subtraction form of FR.ADD_ACROSS).
// Script: docs/lessons/lesson-7-subtracting-fractions.md. Step ids are the
// script's line numbers; every spoken line is in lines/subtracting-fractions.json.

import { useEffect } from "react";
import { Choice, Confetti, FracTag, Piece, Rate, Show } from "./blocks";
import { PartPizza, ReCutHalf } from "./blocks2";
import { CutQuarterBar, EatFromBar, EatSlices, LeftPizza, TakeBars, barEaten, eatenFrom } from "./blocks7";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/subtracting-fractions.json";
import recorded from "./lines/subtracting-fractions.recorded.json";
import hindi from "./lines/subtracting-fractions.hi.recorded.json";

const S = (s: Step) => s;
const BAD = "#c43c2f";

type Term = [number, number] | string;

/** A sum written large, e.g. 5/8 − 2/8 = 3/8: tops in ink, bottoms (the piece size) in teal. */
const Sum = ({ y, terms, size = 40 }: { y: number; terms: Term[]; size?: number }) => {
  const width = (t: Term) => (typeof t === "string" ? size * 0.9 : size * 1.35);
  const total = terms.reduce((s, t) => s + width(t), 0);
  const x0 = 180 - total / 2;
  return (
    <g className="lb-pop">
      {terms.map((t, k) => {
        const mid = x0 + terms.slice(0, k).reduce((s, u) => s + width(u), 0) + width(t) / 2;
        if (typeof t === "string") {
          return <text key={k} x={mid} y={y + size * 0.55} textAnchor="middle" fontSize={size * 0.9} fontWeight={900} fill={INK}>{t}</text>;
        }
        return (
          <g key={k}>
            <text x={mid} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={INK}>{t[0]}</text>
            <rect x={mid - size * 0.45} y={y + size * 0.2} width={size * 0.9} height={size * 0.1} rx={2} fill={INK} />
            <text x={mid} y={y + size * 1.15} textAnchor="middle" fontSize={size} fontWeight={900} fill={TEAL_DARK}>{t[1]}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Kabir's three quarters − half a pizza = ? */
const KabirSum = () => (
  <>
    <PartPizza cx={80} cy={105} r={72} n={4} k={3} />
    <text x={172} y={118} textAnchor="middle" fontSize={44} fontWeight={900} fill={INK}>−</text>
    <Piece cx={205} cy={105} r={72} i={0} n={2} gap={0} />
    <text x={316} y={118} textAnchor="middle" fontSize={34} fontWeight={900} fill={TEAL_DARK}>= ?</text>
    <FracTag x={80} y={205} n={3} d={4} size={14} />
    <FracTag x={241} y={205} n={1} d={2} size={14} />
  </>
);

/** Lesson 7 check items: fresh numbers, the same kinds of question. */
const CHECK = ["check.sub.1", "check.sub.2"];

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.sub" mode="guess" art={<KabirSum />}
        options={[{ id: "a", label: "2/2" }, { id: "b", label: "1/4" }, { id: "c", label: "1/2" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={230}><g className="lb-slide-in"><KabirSum /></g></Show> }),

  // 2. Same-size pieces: Meera eats two eighths
  S({
    id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"],
    View: ({ api }) => <EatSlices api={api} n={8} k={5} target={2} memKey="meera" cues={[L["2.1-c1"], L["2.1-c2"]]} />,
  }),
  S({
    id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.eighths" mode="count" correct="a"
        art={<LeftPizza cx={180} cy={113} r={105} n={8} k={5} eaten={eatenFrom(api.memory, "meera", 5, 2)} />}
        why={{ b: L["2.2-again"], c: L["2.2-again"] }}
        options={[{ id: "a", label: "3/8" }, { id: "b", label: "2/8" }, { id: "c", label: "7/8" }]} />
    ),
  }),
  S({
    id: "2.3", section: 2, say: L["2.3"], auto: true,
    View: ({ api }) => (
      <Show height={360}>
        <LeftPizza cx={180} cy={125} r={110} n={8} k={5} eaten={eatenFrom(api.memory, "meera", 5, 2)} />
        <Sum y={282} terms={[[5, 8], "−", [2, 8], "=", [3, 8]]} />
      </Show>
    ),
  }),

  // 3. Different sizes: Kabir eats half a pizza
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <ReCutHalf api={api} pieces={1} /> }),
  S({
    id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"],
    View: ({ api }) => <EatSlices api={api} n={4} k={3} target={2} memKey="kabir" cues={[L["3.2-c1"], L["3.2-c2"]]} />,
  }),
  S({
    id: "3.3", section: 3, say: L["3.3"], stuck: L["3.3-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.quarter" mode="count" correct="a"
        art={<LeftPizza cx={180} cy={113} r={105} n={4} k={3} eaten={eatenFrom(api.memory, "kabir", 3, 2)} />}
        why={{ b: L["3.3-again"], c: L["3.3-again"] }}
        options={[{ id: "a", label: "1/4" }, { id: "b", label: "2/2" }, { id: "c", label: "1/2" }]} />
    ),
  }),
  S({
    id: "3.4", section: 3, say: L["3.4"], auto: true,
    View: ({ api }) => (
      <Show height={380}>
        <g transform="translate(60 0) scale(0.67)"><LeftPizza cx={180} cy={130} r={120} n={4} k={3} eaten={eatenFrom(api.memory, "kabir", 3, 2)} /></g>
        <Sum y={220} terms={[[3, 4], "−", [1, 2]]} size={34} />
        <Sum y={310} terms={["=", [3, 4], "−", [2, 4], "=", [1, 4]]} size={34} />
      </Show>
    ),
  }),
  S({
    id: "3.5", section: 3, auto: true,
    say: (m) => (m.guess === "1/4" ? L["3.5-right"] : L["3.5-other"]),
    View: ({ api }) => (
      <Show height={300}>
        <text x={180} y={30} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <LeftPizza cx={180} cy={150} r={100} n={4} k={3} eaten={eatenFrom(api.memory, "kabir", 3, 2)} />
        <Sum y={266} terms={[[3, 4], "−", [1, 2], "=", [1, 4]]} size={26} />
      </Show>
    ),
  }),

  // 4. The sense check
  S({
    id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="sense.more" mode="practice" correct="b"
        art={<>
          <text x={95} y={20} textAnchor="middle" fontSize={15} fontWeight={800} fill="#4d605c">Kabir had</text>
          <PartPizza cx={95} cy={110} r={78} n={4} k={3} />
          <FracTag x={95} y={210} n={3} d={4} size={14} />
          <text x={265} y={20} textAnchor="middle" fontSize={15} fontWeight={800} fill={BAD}>after eating?</text>
          <PartPizza cx={265} cy={110} r={78} n={2} k={2} />
          <FracTag x={265} y={210} n={2} d={2} size={14} color={BAD} />
        </>}
        why={{ a: L["4.1-wrong"], b: L["4.1-right"] }}
        options={[{ id: "a", label: "Yes" }, { id: "b", label: "No" }]} />
    ),
  }),
  S({
    id: "4.2", section: 4, say: L["4.2"], auto: true,
    View: () => (
      <Show height={330}>
        <text x={90} y={20} textAnchor="middle" fontSize={15} fontWeight={800} fill="#4d605c">start</text>
        <text x={270} y={20} textAnchor="middle" fontSize={15} fontWeight={800} fill={BAD}>answer?</text>
        <PartPizza cx={90} cy={105} r={70} n={4} k={3} />
        <PartPizza cx={270} cy={105} r={70} n={2} k={2} />
        <FracTag x={90} y={200} n={3} d={4} size={14} />
        <FracTag x={270} y={200} n={2} d={2} size={14} color={BAD} />
        <text className="lb-pop" x={270} y={250} textAnchor="middle" fontSize={18} fontWeight={900} fill={BAD}>bigger ✗</text>
        <text className="lb-pop" x={180} y={290} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK}>Take away: the answer must be</text>
        <text className="lb-pop" x={180} y={318} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>smaller than the start</text>
      </Show>
    ),
  }),

  // 5. The rule, then one to try
  S({
    id: "5.1", section: 5, say: L["5.1"], auto: true,
    View: () => (
      <Show height={300}>
        <Sum y={70} terms={[[3, 4], "−", [2, 4], "=", [1, 4]]} size={56} />
        <text x={180} y={200} textAnchor="middle" fontSize={17} fontWeight={800} fill={TEAL_DARK}>same size pieces: quarters</text>
        <text x={180} y={232} textAnchor="middle" fontSize={17} fontWeight={800} fill={INK}>take away the tops, keep the bottom</text>
      </Show>
    ),
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.fifths" mode="practice" correct="a"
        art={<>
          <LeftPizza cx={180} cy={115} r={100} n={5} k={4} eaten={new Set([3])} />
          <text x={6} y={30} fontSize={20} fontWeight={900} fill={INK}>4/5 − 1/5</text>
        </>}
        why={{ a: L["5.2-a"], b: L["5.2-b"], c: L["5.2-c"] }}
        options={[{ id: "a", label: "3/5" }, { id: "b", label: "3/0" }, { id: "c", label: "5/5" }]} />
    ),
  }),

  // 6. Your turn: chocolate, 7/8 − 1/4
  S({ id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"], View: ({ api }) => <CutQuarterBar api={api} /> }),
  S({ id: "6.2", section: 6, say: L["6.2"], stuck: L["6.2-stuck"], View: ({ api }) => <EatFromBar api={api} cues={[L["2.1-c1"], L["2.1-c2"]]} /> }),
  S({
    id: "6.3", section: 6, say: L["6.3"], stuck: L["6.3-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.choc" mode="count" correct="a"
        art={<g transform="translate(0 30)"><TakeBars cut eaten={barEaten(api.memory)} low={false} labels={false} /></g>}
        why={{ b: L["6.3-again"], c: L["6.3-again"] }}
        options={[{ id: "a", label: "5/8" }, { id: "b", label: "6/4" }, { id: "c", label: "6/8" }]} />
    ),
  }),
  S({
    id: "6.4", section: 6, say: L["6.4"], auto: true,
    View: ({ api }) => (
      <Show height={420}>
        <g transform="translate(54 0) scale(0.7)"><TakeBars cut eaten={barEaten(api.memory)} /></g>
        <Sum y={270} terms={[[7, 8], "−", [1, 4]]} size={32} />
        <Sum y={350} terms={["=", [7, 8], "−", [2, 8], "=", [5, 8]]} size={32} />
      </Show>
    ),
  }),

  // 7. Catch the mistake
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="catch.anil" mode="practice" correct="a"
        art={<>
          <text x={180} y={24} textAnchor="middle" fontSize={18} fontWeight={900} fill={INK}>Anil: 7/8 − 1/2 = 6/6 ?</text>
          <PartPizza cx={180} cy={132} r={90} n={8} k={7} />
        </>}
        why={{ a: L["7.1-a"], b: L["7.1-b"], c: L["7.1-c"] }}
        options={[{ id: "a", label: "3/8" }, { id: "b", label: "6/6" }, { id: "c", label: "6/8" }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], auto: true,
    View: () => (
      <Show height={330}>
        <text x={180} y={50} textAnchor="middle" fontSize={28} fontWeight={900} fill={INK}>7/8 − 1/2 = 6/6 ?</text>
        <text x={90} y={90} textAnchor="middle" fontSize={15} fontWeight={800} fill="#4d605c">start</text>
        <text x={270} y={90} textAnchor="middle" fontSize={15} fontWeight={800} fill={BAD}>Anil&apos;s answer</text>
        <PartPizza cx={90} cy={170} r={66} n={8} k={7} />
        <PartPizza cx={270} cy={170} r={66} n={6} k={6} />
        <FracTag x={90} y={262} n={7} d={8} size={14} />
        <FracTag x={270} y={262} n={6} d={6} size={14} color={BAD} />
        <text className="lb-pop" x={270} y={312} textAnchor="middle" fontSize={18} fontWeight={900} fill={BAD}>bigger ✗</text>
      </Show>
    ),
  }),

  // 8. End-of-lesson check: fresh numbers, scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[0]} mode="check" correct="c"
        art={<text x={180} y={130} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK}>5/6 − 1/3 = ?</text>}
        options={[{ id: "a", label: "4/3" }, { id: "b", label: "4/6" }, { id: "c", label: "3/6" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[1]} mode="check" correct="b"
        art={<>
          <text x={180} y={90} textAnchor="middle" fontSize={22} fontWeight={800} fill="#4d605c">Riya says</text>
          <text x={180} y={150} textAnchor="middle" fontSize={44} fontWeight={900} fill={INK}>3/8 − 1/4 = 2/4</text>
        </>}
        options={[{ id: "a", label: "Yes, it's 2/4" }, { id: "b", label: "No, it's 1/8" }, { id: "c", label: "No, it's 2/8" }]} />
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
      <p className="lb-pop text-3xl font-extrabold">Lesson 7 ✓</p>
    </div>
  );
}

export const lesson7: Lesson = {
  id: "subtracting-fractions",
  number: 7,
  title: "Taking away fractions",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: CHECK,
  parent: {
    before: "Three quarters of a pizza, take away half a pizza: how much is left?",
    rightGuess: "1/4",
    after: ["5/6 − 1/3 = ?", "Riya says 3/8 − 1/4 = 2/4. Is she right?"],
    gotIt: "Many children take away the tops and the bottoms (3/4 − 1/2 = 2/2, a whole pizza!). Your child now makes the pieces the same size first, then takes away, and checks the answer is smaller than what they started with.",
  },
  next: { number: 8, title: "Fractions of a quantity" },
};
