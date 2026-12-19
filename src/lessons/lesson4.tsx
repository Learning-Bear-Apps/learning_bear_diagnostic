"use client";

// Lesson 4: A fraction is one number (gap FR.TWO_NUMBERS).
// Script: docs/lessons/lesson-4-fraction-one-number.md. Step ids are the
// script's line numbers; every spoken line is in lines/fraction-one-number.json.

import { useEffect } from "react";
import { Choice, Confetti, Rate, Show } from "./blocks";
import { CutLine, LineArt, PlaceOnLine, TapMarks, rowOf } from "./blocks4";
import { INK, TEAL_DARK } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/fraction-one-number.json";
import recorded from "./lines/fraction-one-number.recorded.json";
import hindi from "./lines/fraction-one-number.hi.recorded.json";

const S = (s: Step) => s;

/** Values k/d strictly between 0 and max. */
const marks = (d: number, max = 1) => Array.from({ length: max * d - 1 }, (_, k) => (k + 1) / d);

/** Two fractions as bare numbers, for "which is bigger?". */
const TwoFractions = ({ a, b }: { a: [number, number]; b: [number, number] }) => (
  <>
    {[a, b].map(([n, d], k) => {
      const x = k === 0 ? 95 : 265;
      return (
        <g key={k}>
          <text x={x} y={92} textAnchor="middle" fontSize={64} fontWeight={900} fill={INK}>{n}</text>
          <rect x={x - 34} y={106} width={68} height={7} rx={3.5} fill={INK} />
          <text x={x} y={178} textAnchor="middle" fontSize={64} fontWeight={900} fill={INK}>{d}</text>
        </g>
      );
    })}
    <text x={180} y={128} textAnchor="middle" fontSize={26} fontWeight={900} fill={TEAL_DARK}>or</text>
  </>
);

/** A line with pins, scaled to fit the answer card's picture (360 × 230). */
const Fit = ({ children }: { children: React.ReactNode }) => <g transform="translate(18 -4) scale(0.9)">{children}</g>;

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.two_numbers" mode="guess" art={<TwoFractions a={[3, 8]} b={[1, 2]} />}
        options={[{ id: "a", label: "3/8" }, { id: "b", label: "1/2" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "1.2", section: 1, say: L["1.2"], auto: true,
    View: () => <Show height={260}><g className="lb-slide-in"><LineArt ticks={[]} bars={[{ cuts: [], shade: 1 }]} /></g></Show>,
  }),

  // 2. A bar over a line: one half
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <CutLine api={api} from={1} to={2} /> }),
  S({ id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"], View: ({ api }) => <TapMarks api={api} d={2} cues={[L["2.2-1"]]} /> }),
  S({
    id: "2.3", section: 2, say: L["2.3"], auto: true,
    View: () => <Show height={270}><LineArt ticks={[0.5]} bars={[rowOf(1, 2, 1)]} pins={[{ n: 1, d: 2 }]} /></Show>,
  }),

  // 3. Quarters and eighths: count along the line
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <CutLine api={api} from={2} to={4} /> }),
  S({
    id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"],
    View: ({ api }) => <TapMarks api={api} d={4} cues={[L["3.2-1"], L["3.2-2"], L["3.2-3"]]} />,
  }),
  S({
    id: "3.3", section: 3, say: L["3.3"], auto: true,
    View: () => (
      <Show height={310}>
        <LineArt ticks={marks(4)} bars={[rowOf(2, 4, 1)]} pins={[{ n: 1, d: 2, row: 1 }, { n: 2, d: 4 }]} />
        <text x={210} y={290} fontSize={20} fontWeight={900} fill={TEAL_DARK}>same place!</text>
      </Show>
    ),
  }),
  S({ id: "3.4", section: 3, say: L["3.4"], stuck: L["3.4-stuck"], View: ({ api }) => <CutLine api={api} from={4} to={8} /> }),

  // 4. Where does three eighths live?
  S({
    id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"],
    View: ({ api }) => <PlaceOnLine api={api} d={8} cards={[{ n: 3, d: 8, again: L["4.1-again"] }]} />,
  }),
  S({
    id: "4.2", section: 4, say: L["4.2"], stuck: L["4.2-stuck"],
    View: ({ api }) => <PlaceOnLine api={api} d={8} placed={[{ n: 3, d: 8 }]} cards={[{ n: 1, d: 2, again: L["4.2-again"] }]} />,
  }),
  S({
    id: "4.3", section: 4, say: L["4.3"], auto: true,
    View: () => (
      <Show height={290}>
        <LineArt ticks={marks(8)} bars={[rowOf(3, 8, 1), rowOf(1, 2, 1)]} pins={[{ n: 3, d: 8 }, { n: 1, d: 2 }]} />
        <text x={180} y={282} textAnchor="middle" fontSize={18} fontWeight={900} fill={TEAL_DARK}>further along: bigger</text>
      </Show>
    ),
  }),
  S({
    id: "4.4", section: 4, auto: true,
    say: (m) => (m.guess === "1/2" ? L["4.4-right"] : L["4.4-other"]),
    View: ({ api }) => (
      <Show height={290}>
        <text x={180} y={24} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <g transform="translate(0 20)">
          <LineArt ticks={marks(8)} bars={[rowOf(3, 8, 1), rowOf(1, 2, 1)]} pins={[{ n: 3, d: 8 }, { n: 1, d: 2 }]} />
        </g>
      </Show>
    ),
  }),

  // 5. Big numbers don't make a big fraction
  S({
    id: "5.1", section: 5, say: L["5.1"], stuck: L["5.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="catch.sam.tenths" mode="practice" correct="b"
        art={<Fit><LineArt ticks={marks(10)} bars={[rowOf(3, 10, 1), rowOf(1, 2, 1)]} pins={[{ n: 3, d: 10 }, { n: 1, d: 2 }]} /></Fit>}
        why={{ a: L["5.1-a"], b: L["5.1-b"], c: L["5.1-c"] }}
        options={[{ id: "a", label: "3/10" }, { id: "b", label: "1/2" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], auto: true,
    View: () => (
      <Show height={270}>
        <LineArt ticks={marks(10)} bars={[]} pins={[{ n: 3, d: 10 }, { n: 1, d: 2 }]} />
        <path d="M 60 80 H 300" stroke={TEAL_DARK} strokeWidth={6} strokeLinecap="round" />
        <path d="M 288 68 L 304 80 L 288 92" fill="none" stroke={TEAL_DARK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={180} y={52} textAnchor="middle" fontSize={22} fontWeight={900} fill={TEAL_DARK}>further along = bigger</text>
      </Show>
    ),
  }),

  // 6. Past one (lesson 1's five quarters)
  S({
    id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"],
    View: ({ api }) => <PlaceOnLine api={api} max={2} d={4} cards={[{ n: 5, d: 4, again: L["6.1-again"] }]} />,
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], auto: true,
    View: () => (
      <Show height={300}>
        <LineArt max={2} ticks={marks(4, 2)} bars={[rowOf(5, 4, 2)]} pins={[{ n: 5, d: 4 }]} />
        <text x={180} y={296} textAnchor="middle" fontSize={24} fontWeight={900} fill={INK}>5/4 = 1 + 1/4</text>
      </Show>
    ),
  }),

  // 7. Your turn: three on one line
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <PlaceOnLine api={api} max={2} d={4} showWhere={false} cards={[
        { n: 3, d: 4, again: L["7.1-a"] },
        { n: 3, d: 2, again: L["7.1-b"] },
        { n: 1, d: 4, again: L["7.1-c"] },
      ]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], stuck: L["7.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="biggest.line" mode="practice" correct="c"
        art={<Fit><LineArt max={2} ticks={marks(4, 2)} bars={[rowOf(8, 4, 2)]} pins={[{ n: 1, d: 4 }, { n: 3, d: 4 }, { n: 3, d: 2 }]} /></Fit>}
        why={{ a: L["7.2-a"], b: L["7.2-b"], c: L["7.2-c"] }}
        options={[{ id: "a", label: "1/4" }, { id: "b", label: "3/4" }, { id: "c", label: "3/2" }]} />
    ),
  }),

  // 8. End-of-lesson check: the check's own kind of question, fresh numbers, scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item="check.one_number.1" mode="check" correct="b"
        art={<TwoFractions a={[5, 8]} b={[3, 4]} />}
        options={[{ id: "a", label: "5/8" }, { id: "b", label: "3/4" }, { id: "c", label: "Same" }]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item="check.one_number.2" mode="check" correct="b"
        art={<TwoFractions a={[2, 5]} b={[1, 2]} />}
        options={[{ id: "a", label: "2/5" }, { id: "b", label: "1/2" }, { id: "c", label: "Same" }]} />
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
      <p className="lb-pop text-3xl font-extrabold">Lesson 4 ✓</p>
    </div>
  );
}

export const lesson4: Lesson = {
  id: "fraction-one-number",
  number: 4,
  title: "A fraction is one number",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: ["check.one_number.1", "check.one_number.2"],
  parent: {
    before: "Which is bigger: 3/8 or 1/2?",
    rightGuess: "1/2",
    after: ["Which is bigger: 5/8 or 3/4?", "Which is bigger: 2/5 or 1/2?"],
    gotIt: "Many children read 3/8 as \"a 3 and an 8\" and think it beats 1/2 because the numbers are bigger. Your child now sees a fraction as one number with its own place on the number line, and compares by where it sits, not by its digits.",
  },
  next: { number: 5, title: "Comparing fractions" },
};
