"use client";

// Lesson 6: Equal parts and part of the whole (gaps FR.UNEQUAL_PARTS and
// FR.PART_PART). Script: docs/lessons/lesson-6-equal-parts.md. Step ids are
// the script's line numbers; every spoken line is in lines/equal-parts.json.

import { useEffect } from "react";
import { Choice, Confetti, CutPizza, FracTag, PizzaTable, Rate, Show } from "./blocks";
import { GridBar, PartPizza } from "./blocks2";
import {
  CountFive, CutAt, FairJudge, FiveBar, PickPiece, ShadeFive, SmallOnBig, UNFAIR3, UNFAIR4, darkFive,
} from "./blocks6";
import { INK, Piece, TEAL_DARK, piecePoint } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/equal-parts.json";
import recorded from "./lines/equal-parts.recorded.json";
import hindi from "./lines/equal-parts.hi.recorded.json";

const S = (s: Step) => s;

/** Sam's pizza: four pieces of different sizes. */
const SamsPizza = ({ cy = 115, r = 100 }: { cy?: number; r?: number }) => (
  <>
    <circle cx={180} cy={cy} r={r + 5} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
    <CutAt cx={180} cy={cy} r={r} cuts={UNFAIR4} gap={4} />
  </>
);

/** Lesson 6 check items: the fractions check's own kinds of question, with new numbers. */
const CHECK = ["check.fifths", "check.sevenths", "check.unequal_bar"];

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1, say: L["1.1"], stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.unequal" mode="guess" art={<SamsPizza />}
        options={[{ id: "a", label: "Yes" }, { id: "b", label: "No" }]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show height={240}><g className="lb-slide-in"><SamsPizza /></g></Show> }),

  // 2. Sam's pizza isn't fair
  S({ id: "2.1", section: 2, say: L["2.1"], stuck: L["2.1-stuck"], View: ({ api }) => <PickPiece api={api} big={L["2.1-big"]} other={L["2.1-other"]} /> }),
  S({ id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"], View: ({ api }) => <SmallOnBig api={api} cue={L["2.2-cue"]} /> }),
  S({
    id: "2.3", section: 2, auto: true,
    say: (m) => (m.guess === "No" ? L["2.3-right"] : L["2.3-other"]),
    View: ({ api }) => (
      <Show height={300}>
        <text x={180} y={26} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed: {String(api.memory.guess ?? "")}</text>
        <g transform="translate(0 40)"><SamsPizza cy={110} r={95} /></g>
        <text className="lb-pop" x={180} y={292} textAnchor="middle" fontSize={24} fontWeight={900} fill="#c43c2f">Not quarters ✗</text>
      </Show>
    ),
  }),

  // 3. Cut it fairly
  S({ id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"], View: ({ api }) => <CutPizza api={api} cuts={["v", "h"]} /> }),
  S({ id: "3.2", section: 3, say: L["3.2"], stuck: L["3.2-stuck"], View: ({ api }) => <PizzaTable api={api} mode="label" pizzas={1} target={4} tray={false} /> }),
  S({
    id: "3.3", section: 3, say: L["3.3"], auto: true,
    View: () => (
      <Show height={330}>
        {[0, 1, 2, 3].map((i) => <Piece key={i} cx={180} cy={150} r={118} i={i} n={4} gap={4} />)}
        {[0, 1, 2, 3].map((i) => {
          const [x, y] = piecePoint(180, 150, 118, i, 4, 0.55);
          return <FracTag key={`t${i}`} x={x} y={y} n={1} d={4} size={17} />;
        })}
        <text className="lb-pop" x={180} y={314} textAnchor="middle" fontSize={24} fontWeight={900} fill={TEAL_DARK}>Equal pieces: quarters ✓</text>
      </Show>
    ),
  }),

  // 4. Be the judge: which are cut fairly?
  S({ id: "4.1", section: 4, say: L["4.1"], stuck: L["4.1-stuck"], View: ({ api }) => <FairJudge api={api} yes={L["4.1-yes"]} no={L["4.1-no"]} /> }),
  S({
    id: "4.2", section: 4, say: L["4.2"], auto: true,
    View: () => (
      <Show height={300}>
        <circle cx={95} cy={120} r={80} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
        <CutAt cx={95} cy={120} r={75} cuts={UNFAIR4} gap={3} />
        {[0, 1, 2, 3].map((i) => <Piece key={i} cx={265} cy={120} r={75} i={i} n={4} gap={3} />)}
        <text x={95} y={240} textAnchor="middle" fontSize={20} fontWeight={900} fill="#c43c2f">4 pieces ✗</text>
        <text x={265} y={240} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>4 quarters ✓</text>
        <text x={180} y={285} textAnchor="middle" fontSize={17} fontWeight={800} fill={INK}>A fraction counts equal pieces</text>
      </Show>
    ),
  }),

  // 5. Count every piece
  S({ id: "5.1", section: 5, say: L["5.1"], stuck: L["5.1-stuck"], View: ({ api }) => <ShadeFive api={api} /> }),
  S({
    id: "5.2", section: 5, say: L["5.2"], stuck: L["5.2-stuck"],
    View: ({ api }) => <CountFive api={api} cues={[L["5.2-c1"], L["5.2-c2"], L["5.2-c3"], L["5.2-c4"], L["5.2-c5"]]} />,
  }),
  S({
    id: "5.3", section: 5, say: L["5.3"], auto: true,
    View: ({ api }) => (
      <Show height={340}>
        <FiveBar dark={darkFive(api.memory)} y={20} />
        <g className="lb-pop">
          <text x={150} y={222} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>2</text>
          <rect x={120} y={236} width={60} height={6} rx={3} fill={INK} />
          <text x={150} y={300} textAnchor="middle" fontSize={56} fontWeight={900} fill={TEAL_DARK}>5</text>
          <text x={200} y={206} fontSize={17} fontWeight={800} fill={INK}>dark pieces</text>
          <text x={200} y={284} fontSize={17} fontWeight={800} fill={TEAL_DARK}>every piece</text>
        </g>
      </Show>
    ),
  }),

  // 6. The bottom is the whole, not the leftover
  S({
    id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.eaten" mode="practice" correct="a"
        art={<>
          <PartPizza cx={180} cy={112} r={100} n={6} k={5} />
          <text x={62} y={22} textAnchor="middle" fontSize={15} fontWeight={800} fill="#4d605c">eaten</text>
        </>}
        why={{ a: L["6.1-a"], b: L["6.1-b"], c: L["6.1-c"] }}
        options={[{ id: "a", label: "1/6" }, { id: "b", label: "1/5" }, { id: "c", label: "5/6" }]} />
    ),
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], auto: true,
    View: () => (
      <Show height={330}>
        <PartPizza cx={180} cy={130} r={110} n={6} k={5} />
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = piecePoint(180, 130, 110, i, 6, 0.62);
          return (
            <g key={i} className="lb-pop" style={{ animationDelay: `${i * 0.15}s` }}>
              <circle cx={x} cy={y} r={15} fill={TEAL_DARK} />
              <text x={x} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={900} fill="#fff">{i + 1}</text>
            </g>
          );
        })}
        <text className="lb-pop" x={180} y={300} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>1 eaten, out of <tspan fill={TEAL_DARK}>6 in all</tspan></text>
      </Show>
    ),
  }),

  // 7. Your turn
  S({
    id: "7.1", section: 7, say: L["7.1"], stuck: L["7.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="catch.sam" mode="practice" correct="b"
        art={<>
          <circle cx={180} cy={118} r={103} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
          <CutAt cx={180} cy={118} r={98} cuts={UNFAIR3} gap={4} highlight={0} />
          <text x={318} y={30} textAnchor="middle" fontSize={17} fontWeight={900} fill={TEAL_DARK}>Sam&apos;s</text>
          <text x={10} y={30} fontSize={17} fontWeight={900} fill={INK}>“1/3”?</text>
        </>}
        why={{ a: L["7.1-a"], b: L["7.1-b"] }}
        options={[{ id: "a", label: "Yes, it's 1/3" }, { id: "b", label: "No, the pieces aren't equal" }]} />
    ),
  }),
  S({
    id: "7.2", section: 7, say: L["7.2"], stuck: L["7.2-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.sevenths" mode="count" correct="b"
        art={<GridBar x={20} y={70} w={320} h={90} cols={7} rows={1} dark={(c) => c === 1 || c === 3 || c === 4} />}
        why={{ a: L["7.2-again"], c: L["7.2-again"] }}
        options={[{ id: "a", label: "3/4" }, { id: "b", label: "3/7" }, { id: "c", label: "4/7" }]} />
    ),
  }),

  // 8. End-of-lesson check: the fractions check's kinds of question, new numbers, scored, nothing shown
  S({ id: "8.1", section: 8, say: L["8.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "8.2", section: 8, say: L["8.2"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[0]} mode="check" correct="c"
        options={[
          { id: "a", label: "A", picture: { model: { shape: "circle" }, value: { numerator: 0, denominator: 6 }, size: 96 } },
          { id: "b", label: "B", picture: { model: { shape: "circle", parts: [3, 1, 2, 1, 3] }, value: { numerator: 0, denominator: 5 }, size: 96 } },
          { id: "c", label: "C", picture: { model: { shape: "circle" }, value: { numerator: 0, denominator: 5 }, size: 96 } },
        ]} />
    ),
  }),
  S({
    id: "8.3", section: 8, say: L["8.3"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[1]} mode="check" correct="b"
        question={{ model: { shape: "circle" }, value: { numerator: 2, denominator: 7 }, size: 170 }}
        options={[{ id: "a", label: "2/5" }, { id: "b", label: "2/7" }, { id: "c", label: "5/7" }]} />
    ),
  }),
  S({
    id: "8.4", section: 8, say: L["8.4"],
    View: ({ api }) => (
      <Choice api={api} item={CHECK[2]} mode="check" correct="b"
        question={{ model: { shape: "bar", parts: [1, 2, 3] }, value: { numerator: 1, denominator: 3 }, size: 280 }}
        options={[{ id: "a", label: "1/3" }, { id: "b", label: "Not 1/3: the pieces aren't equal" }, { id: "c", label: "1/2" }]} />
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
      <p className="lb-pop text-3xl font-extrabold">Lesson 6 ✓</p>
    </div>
  );
}

export const lesson6: Lesson = {
  id: "equal-parts",
  number: 6,
  title: "Equal parts",
  lines: L,
  recorded,
  hindi,
  sections: 9,
  steps,
  checkItems: CHECK,
  parent: {
    before: "A pizza cut into 4 pieces of different sizes: is each piece a quarter?",
    rightGuess: "No",
    after: [
      "Three circles: which one is cut into fifths? (C)",
      "A circle in 7 equal parts, 2 shaded: what fraction?",
      "A bar in 3 unequal parts, 1 shaded: is it 1/3?",
    ],
    gotIt: "Many children call any 4 pieces \"quarters\", or count only the leftover pieces for the bottom number. Your child now checks that the pieces are equal, and counts every piece in the whole: the base of every fraction idea.",
  },
  next: { number: 7, title: "Taking away fractions" },
};
