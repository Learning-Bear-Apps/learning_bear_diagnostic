"use client";

// Lesson 8: Fractions of a quantity (1/3 of 12 laddoos, 3/4 of an hour).
// Script: docs/lessons/lesson-8-fraction-of-quantity.md. Step ids are the
// script's line numbers; every spoken line is in lines/fraction-of-quantity.json.

import { useEffect } from "react";
import { Choice, Confetti, Rate, Show } from "./blocks";
import {
  BigFrac, ClockFace, ClockQuarters, Laddoo, Marble, OfLine, Plate8, Plates, PizzaGroups, ShareLaddoos, TakePlates, TakeQuarter, takenFrom,
} from "./blocks8";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/fraction-of-quantity.json";
import recorded from "./lines/fraction-of-quantity.recorded.json";
import hindi from "./lines/fraction-of-quantity.hi.recorded.json";

const S = (s: Step) => s;

/** Maya's twelve laddoos, in two rows. */
const Twelve = ({ y = 70 }: { y?: number }) => (
  <>
    {Array.from({ length: 12 }, (_, k) => <Laddoo key={k} x={45 + (k % 6) * 54} y={y + Math.floor(k / 6) * 50} r={18} />)}
  </>
);

/** "1/5 of 20 = ?" as a card. */
const OfCard = ({ n, d, of }: { n: number; d: number; of: string }) => (
  <>
    <rect x={20} y={20} width={320} height={190} rx={24} fill="#fff" stroke="#dbe7e4" strokeWidth={2} />
    <BigFrac x={82} y={112} n={n} d={d} size={52} />
    <text x={120} y={130} fontSize={40} fontWeight={900} fill={INK}>{of}</text>
  </>
);

const quarterOut = (m: StepApi["memory"]) => (typeof m.quarter === "number" ? m.quarter : 0);

/** Lesson 8 check items: fresh numbers, and one everyday word problem. */
const CHECK = ["check.fifth_of_20", "check.three_quarters_16", "check.two_thirds_rupees"];

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.third_of_12" mode="guess"
        art={<>
          <text x={180} y={30} textAnchor="middle" fontSize={17} fontWeight={800} fill="#4d605c">Maya&apos;s 12 laddoos</text>
          <Twelve y={70} />
          <text x={180} y={190} textAnchor="middle" fontSize={22} fontWeight={900} fill={TEAL_DARK}>1/3 for Kabir: how many?</text>
        </>}
        options={[{ id: "a", label: "3" }, { id: "b", label: "4" }, { id: "c", label: "9" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={200}><g className="lb-slide-in"><Twelve y={60} /></g></Show> }),

  // 2. Share them fairly
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <ShareLaddoos api={api} fair={L["2.1-fair"]} done={L["2.1-done"]} /> }),
  S({
    id: "2.2", section: 2, say: L["2.2"], auto: true,
    View: () => (
      <Show height={300}>
        <Plates cy={90} tags />
        <text className="lb-pop" x={180} y={222} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>12 laddoos, 3 equal groups</text>
        <text className="lb-pop" x={180} y={268} textAnchor="middle" fontSize={26} fontWeight={900} fill={TEAL_DARK}>4 in each group</text>
      </Show>
    ),
  }),

  // 3. One third is one group
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <TakePlates api={api} target={1} cue={L["3.1-cue"]} remember="third" who="Kabir" /> }),
  S({
    id: "3.2", section: 3, auto: true,
    say: (m) => (m.guess === "4" ? L["3.2-right"] : L["3.2-other"]),
    View: ({ api }) => (
      <Show height={330}>
        <text x={180} y={24} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <Plates cy={110} taken={takenFrom(api.memory, "third", [0])} tags />
        <OfLine y={250} n={1} d={3} rest="of 12 = 4" />
      </Show>
    ),
  }),

  // 4. Two thirds: take two groups
  S({ id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"], View: ({ api }) => <TakePlates api={api} target={2} cue={L["4.1-cue"]} remember="twoThirds" who="Meera" /> }),
  S({
    id: "4.2", section: 4, say: L["4.2"], auto: true,
    View: ({ api }) => (
      <Show height={370}>
        <Plates cy={80} taken={takenFrom(api.memory, "twoThirds", [0, 1])} />
        <g className="lb-pop">
          <BigFrac x={72} y={225} n={2} d={3} size={60} />
          <text x={118} y={196} fontSize={19} fontWeight={800} fill={INK}>groups you take</text>
          <text x={118} y={270} fontSize={19} fontWeight={800} fill={TEAL_DARK}>equal groups to make</text>
        </g>
        <text className="lb-pop" x={180} y={350} textAnchor="middle" fontSize={30} fontWeight={900} fill={TEAL_DARK} style={{ animationDelay: "0.6s" }}>2/3 of 12 = 8</text>
      </Show>
    ),
  }),

  // 5. A pizza in eight slices
  S({ id: "5.1", section: 5, say: L["5.1"], stuck: L["5.1-stuck"], View: ({ api }) => <TakeQuarter api={api} cue={L["5.1-cue"]} /> }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.quarter_of_8" mode="count" correct="b"
        art={<PizzaGroups cx={180} cy={115} r={92} out={quarterOut(api.memory)} />}
        why={{ a: L["5.2-one"], c: L["5.2-four"] }}
        options={[{ id: "a", label: "1" }, { id: "b", label: "2" }, { id: "c", label: "4" }]} />
    ),
  }),
  S({
    id: "5.3", section: 5, say: L["5.3"], auto: true,
    View: ({ api }) => (
      <Show height={370}>
        <PizzaGroups cx={180} cy={135} r={105} out={quarterOut(api.memory)} />
        <OfLine y={310} n={1} d={4} rest="of 8 = 2" />
      </Show>
    ),
  }),

  // 6. Three quarters of an hour
  S({
    id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"],
    View: ({ api }) => <ClockQuarters api={api} cues={[L["6.1-c1"], L["6.1-c2"], L["6.1-c3"]]} />,
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], auto: true,
    View: () => (
      <Show height={400}>
        <ClockFace filled={[true, true, true, false]} />
        <OfLine y={348} n={3} d={4} rest="of 60 = 45" color={TEAL_DARK} />
      </Show>
    ),
  }),

  // 7. Your turn
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.quarter_of_12" mode="practice" correct="a"
        art={<>
          <text x={180} y={34} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>1/4 of 12</text>
          {[50, 137, 223, 310].map((cx) => (
            <g key={cx}>
              <Plate8 cx={cx} cy={130} r={40} />
              {[[-11, -8], [11, -8], [0, 11]].map(([dx, dy], k) => <Laddoo key={k} x={cx + dx} y={130 + dy} r={11} />)}
            </g>
          ))}
        </>}
        why={{ a: L["7.1-a"], b: L["7.1-b"], c: L["7.1-c"] }}
        options={[{ id: "a", label: "3" }, { id: "b", label: "4" }, { id: "c", label: "8" }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], stuck: L["7.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.two_fifths_of_10" mode="count" correct="b"
        art={<>
          <text x={180} y={40} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>2/5 of 10 marbles</text>
          {Array.from({ length: 10 }, (_, k) => <Marble key={k} x={22 + k * 35.1} y={125} r={14} k={[0, 2, 1, 3, 4, 1, 0, 4, 2, 3][k]} />)}
        </>}
        why={{ a: L["7.2-again"], c: L["7.2-again"] }}
        options={[{ id: "a", label: "2" }, { id: "b", label: "4" }, { id: "c", label: "5" }]} />
    ),
  }),

  // 8. End-of-lesson check: fresh numbers, scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[0]} mode="check" correct="a" art={<OfCard n={1} d={5} of="of 20 = ?" />}
        options={[{ id: "a", label: "4" }, { id: "b", label: "5" }, { id: "c", label: "15" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[1]} mode="check" correct="b" art={<OfCard n={3} d={4} of="of 16 = ?" />}
        options={[{ id: "a", label: "4" }, { id: "b", label: "12" }, { id: "c", label: "13" }]} />
    ),
  }),
  S({
    id: "8.4", section: 8, say: L["8.4"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[2]} mode="check" correct="b"
        art={<>
          <text x={180} y={34} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK}>Meera has ₹30</text>
          <g transform="translate(110 60)">
            <rect x={0} y={0} width={110} height={140} rx={8} fill="#118ab2" stroke={INK} strokeWidth={3} />
            <rect x={12} y={0} width={8} height={140} fill="#0b6d8c" />
            <rect x={34} y={30} width={60} height={14} rx={4} fill="#fff" opacity={0.85} />
            <rect x={34} y={54} width={44} height={10} rx={4} fill="#fff" opacity={0.6} />
          </g>
          <g transform="translate(232 92)">
            <rect x={0} y={0} width={84} height={54} rx={12} fill="#ffd166" stroke={INK} strokeWidth={2.5} />
            <text x={42} y={36} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>2/3</text>
          </g>
          <text x={180} y={224} textAnchor="middle" fontSize={18} fontWeight={800} fill="#4d605c">The book costs ₹ ?</text>
        </>}
        options={[{ id: "a", label: "₹10" }, { id: "b", label: "₹20" }, { id: "c", label: "₹28" }]} />
    ),
  }),
  S({ id: "8.5", section: 8, say: L["8.5"], auto: true, View: Finished }),

  // 9. Rating (hand-back and parent screen follow, in the player)
  S({ id: "9.1", section: 9, say: L["9.1"], stuck: L["9.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

function Finished({ api }: { api: StepApi }) {
  useEffect(() => { api.sound("cheer"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Lesson 8 ✓</p>
    </div>
  );
}

export const lesson8: Lesson = {
  id: "fraction-of-quantity",
  number: 8,
  title: "Fractions of a quantity",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: CHECK,
  parent: {
    before: "Maya gives 1/3 of her 12 laddoos to her brother: how many does he get?",
    rightGuess: "4",
    after: [
      "What is 1/5 of 20? (4)",
      "What is 3/4 of 16? (12)",
      "Meera spends 2/3 of ₹30 on a book: how much? (₹20)",
    ],
    gotIt: "Many children take the bottom number itself as the answer (\"1/3 of 12 is 3\"). Your child now shares the amount into equal groups (the bottom number) and takes some of them (the top number): how fractions are used for money, time and sharing.",
  },
  next: { number: 9, title: "Mixed review" },
};
