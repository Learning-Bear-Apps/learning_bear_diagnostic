"use client";

// Lesson 1: Fractions above 1 (gap FR.NOT_ABOVE_ONE).
// Script: docs/lessons/lesson-1-fractions-above-1.md. Step ids are the
// script's line numbers, so Siva's recordings can be named after them.

import { useEffect } from "react";
import {
  Assemble, Bar, Choice, Confetti, CutPizza, EatenTray, FracTag, MiniFraction, Piece, Plate, QuarterOnEighths, Rate, PizzaTable,
  Show, SortGame, TapFraction, WholePizza,
} from "./blocks";
import { INK, TEAL, TEAL_DARK, wedgePath } from "./art";
import type { Lesson, Step, StepApi } from "./types";
import L from "./lines/fractions-above-1.json";
import recorded from "./lines/fractions-above-1.recorded.json";
import hindi from "./lines/fractions-above-1.hi.recorded.json";

const Equation = ({ y, text }: { y: number; text: string }) => (
  <text className="lb-pop" x={180} y={y} textAnchor="middle" fontSize={32} fontWeight={900} fill={INK}>{text}</text>
);

/** Two plates: `wholes` full pizzas and `rest` quarters on the next one. */
function Wholes({ wholes, rest, equation }: { wholes: number; rest: number; equation: string }) {
  const plates = [{ cx: 92, cy: 120, r: 78 }, { cx: 268, cy: 120, r: 78 }];
  return (
    <Show>
      {plates.map((P, w) => {
        const pieces = w < wholes ? 4 : w === wholes ? rest : 0;
        return (
          <g key={w}>
            <Plate cx={P.cx} cy={P.cy} r={P.r} />
            {Array.from({ length: pieces }, (_, i) => <Piece key={i} cx={P.cx} cy={P.cy} r={P.r} i={i} n={4} gap={2} />)}
            {w < wholes
              ? <g><circle cx={P.cx} cy={P.cy + P.r + 30} r={20} fill={TEAL_DARK} /><text x={P.cx} y={P.cy + P.r + 39} textAnchor="middle" fontSize={24} fontWeight={900} fill="#fff">1</text></g>
              : pieces > 0 && <FracTag x={P.cx} y={P.cy + P.r + 34} n={pieces} d={4} size={15} />}
          </g>
        );
      })}
      <Equation y={300} text={equation} />
    </Show>
  );
}

const S = (s: Step) => s;

const steps: Step[] = [
  // 1. Guess
  S({
    id: "1.1", section: 1,
    say: L["1.1"],
    stuck: L["1.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="confront.1" mode="guess"
        art={<>
          {Array.from({ length: 4 }, (_, i) => <Piece key={i} cx={95} cy={110} r={80} i={i} n={4} gap={4} />)}
          <text x={235} y={100} fontSize={22} fontWeight={900} fill={INK}>Eat 5</text>
          <text x={235} y={128} fontSize={22} fontWeight={900} fill={INK}>pieces</text>
        </>}
        options={[
          { id: "a", label: "5/4" },
          { id: "b", label: "It can't be more than 1 pizza" },
          { id: "c", label: "5/8" },
        ]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: L["1.2"], auto: true, View: () => <Show><g className="lb-slide-in"><WholePizza cx={180} cy={200} r={140} /></g></Show> }),

  // 2. Cut and eat
  S({
    id: "2.1", section: 2,
    say: L["2.1"],
    stuck: L["2.1-stuck"],
    View: ({ api }) => <CutPizza api={api} cuts={["v", "h"]} />,
  }),
  S({
    id: "2.2", section: 2, say: L["2.2"], stuck: L["2.2-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="label" pizzas={1} target={1} tray={false} />,
  }),
  S({
    id: "2.3", section: 2, say: L["2.3"], stuck: L["2.3-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="label" pizzas={1} labelled={1} target={4} tray={false} />,
  }),
  S({
    id: "2.4", section: 2, say: L["2.4"], stuck: L["2.4-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="eat" pizzas={1} target={4} cues={[L["2.4-cue1"], L["2.4-cue2"], L["2.4-cue3"], L["2.4-cue4"]]} />,
  }),
  S({
    id: "2.5", section: 2, say: L["2.5"], auto: true,
    View: FourQuarters,
  }),
  S({
    id: "2.6", section: 2, say: L["2.6"], stuck: L["2.6-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="addPizza" pizzas={2} eaten={4} />,
  }),
  S({
    id: "2.7", section: 2, say: L["2.7"], stuck: L["2.7-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="eat" pizzas={2} eaten={4} target={5} hideCount />,
  }),

  // 3. What is five quarters?
  S({
    id: "3.1", section: 3, say: L["3.1"], stuck: L["3.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="count.5" mode="count" correct="5"
        art={<EatenTray count={5} label="?" y={40} />}
        why={{ "4": L["3.1-again"], "8": L["3.1-again"] }}
        options={[{ id: "4", label: "4" }, { id: "5", label: "5" }, { id: "8", label: "8" }]} />
    ),
  }),
  S({
    id: "3.2", section: 3, say: L["3.2"], auto: true,
    View: () => (
      <Show>
        <EatenTray count={5} label="" y={8} glow="all" />
        <FracTag x={180} y={250} n={5} d={4} size={52} />
      </Show>
    ),
  }),
  S({
    id: "3.3", section: 3, say: L["3.3"], stuck: L["3.3-stuck"],
    View: ({ api }) => <TapFraction api={api} n={5} d={4} target="d" eaten={5} cue={L["3.3-cue"]} />,
  }),
  S({
    id: "3.4", section: 3, say: L["3.4"], stuck: L["3.4-stuck"],
    View: ({ api }) => <TapFraction api={api} n={5} d={4} target="n" eaten={5} doneBefore="d" cue={L["3.4-cue"]} />,
  }),

  // 4. Why not 5/8?
  S({
    id: "4.1", section: 4,
    say: L["4.1"],
    stuck: L["4.1-stuck"],
    View: ({ api }) => <QuarterOnEighths api={api} cue={L["4.1-cue"]} />,
  }),
  S({
    id: "4.2", section: 4, say: L["4.2"], auto: true,
    View: () => (
      <Show>
        {Array.from({ length: 8 }, (_, i) => <Piece key={i} cx={180} cy={150} r={118} i={i} n={8} gap={0} highlight={i < 2} />)}
        <path d={wedgePath(180, 150, 118, 0, 4)} fill={TEAL} fillOpacity={0.35} stroke={TEAL_DARK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 180 150 L 263.4 66.6" stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="6 6" />
        <FracTag x={250} y={90} n={2} d={8} size={16} />
        <g className="lb-pop">
          <text x={180} y={340} textAnchor="middle" fontSize={52} fontWeight={900} fill="#9aa9a6">5/8</text>
          <line x1={118} y1={326} x2={242} y2={318} stroke="#d9534f" strokeWidth={8} strokeLinecap="round" />
        </g>
      </Show>
    ),
  }),

  // 5. More than one whole
  S({
    id: "5.1", section: 5, say: L["5.1"], stuck: L["5.1-stuck"],
    View: ({ api }) => <Assemble api={api} count={5} />,
  }),
  S({
    id: "5.2", section: 5, say: L["5.2"], auto: true,
    View: () => <Wholes wholes={1} rest={1} equation="5/4 = 1 + 1/4" />,
  }),
  S({
    id: "5.3", section: 5, auto: true,
    say: (m) => (m.guess === "5/4"
      ? L["5.3-right"]
      : L["5.3-other"]),
    View: ({ api }) => (
      <Show height={300}>
        <text x={180} y={30} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You guessed {String(api.memory.guess ?? "")}</text>
        <text x={180} y={70} textAnchor="middle" fontSize={18} fontWeight={800} fill="#4d605c">The answer</text>
        <FracTag x={180} y={150} n={5} d={4} size={44} color={TEAL_DARK} />
        <Equation y={270} text="= 1 + 1/4" />
      </Show>
    ),
  }),

  // 6. Your turn: seven quarters
  S({
    id: "6.1", section: 6, say: L["6.1"], stuck: L["6.1-stuck"],
    View: ({ api }) => <PizzaTable api={api} mode="select" pizzas={2} target={7} />,
  }),
  S({
    id: "6.2", section: 6, say: L["6.2"], stuck: L["6.2-stuck"],
    View: ({ api }) => <Assemble api={api} count={7} />,
  }),
  S({
    id: "6.3", section: 6, say: L["6.3"], auto: true,
    View: () => <Wholes wholes={1} rest={3} equation="7/4 = 1 + 3/4" />,
  }),

  // 7. Quick sort
  S({
    id: "7.1", section: 7,
    say: L["7.1"],
    stuck: L["7.1-stuck"],
    View: ({ api }) => <SortGame api={api} cards={[{ n: 3, d: 4 }, { n: 4, d: 4 }, { n: 5, d: 4 }, { n: 2, d: 3 }, { n: 3, d: 3 }, { n: 4, d: 3 }]} />,
  }),
  S({
    id: "7.2", section: 7, auto: true,
    say: L["7.2"],
    View: () => (
      <Show height={380}>
        {[["3", "4", "Less than 1", "top smaller"], ["4", "4", "Exactly 1", "the same"], ["5", "4", "More than 1", "top bigger"]].map(([n, d, label, rule], b) => (
          <g key={b}>
            <rect x={8 + b * 116} y={20} width={108} height={300} rx={20} fill="#fff" stroke="#dbe7e4" strokeWidth={3} />
            <text x={62 + b * 116} y={56} textAnchor="middle" fontSize={15} fontWeight={900} fill={INK}>{label}</text>
            <text x={62 + b * 116} y={140} textAnchor="middle" fontSize={44} fontWeight={900} fill={TEAL_DARK}>{n}</text>
            <rect x={36 + b * 116} y={152} width={52} height={5} rx={2} fill={INK} />
            <text x={62 + b * 116} y={202} textAnchor="middle" fontSize={44} fontWeight={900} fill={INK}>{d}</text>
            <MiniFraction x={62 + b * 116} y={262} n={Number(n)} d={4} size={b === 2 ? 16 : 22} />
            <text x={62 + b * 116} y={352} textAnchor="middle" fontSize={15} fontWeight={800} fill="#4d605c">{rule}</text>
          </g>
        ))}
      </Show>
    ),
  }),

  // 8. Read a picture
  S({
    id: "8.1", section: 8, say: L["8.1"], stuck: L["8.1-stuck"],
    View: ({ api }) => (
      <Choice api={api} item="practise.1" mode="practice" correct="b"
        art={<><Bar x={60} y={40} w={240} h={64} n={3} shaded={3} /><Bar x={60} y={130} w={240} h={64} n={3} shaded={1} /></>}
        why={{
          b: L["8.1-right"],
          a: L["8.1-a"],
          c: L["8.1-c"],
        }}
        options={[{ id: "a", label: "4/6" }, { id: "b", label: "4/3" }, { id: "c", label: "1/3" }]} />
    ),
  }),

  // 9. End-of-lesson check: scored, no hints shown
  S({ id: "9.1", section: 9, say: L["9.1"], auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "9.2", section: 9, say: L["9.2"],
    View: ({ api }) => (
      <Choice api={api} item="check.1b" mode="check" correct="b"
        art={<SixthsPicture />}
        options={[{ id: "a", label: "7/12 of a pizza" }, { id: "b", label: "7/6 of a pizza" }, { id: "c", label: "1/6 of a pizza" }]} />
    ),
  }),
  S({
    id: "9.3", section: 9, say: L["9.3"],
    View: ({ api }) => (
      <Choice api={api} item="check.2" mode="check" correct="a"
        options={[
          { id: "a", label: "Yes: 2 pizzas and 1/4 more" },
          { id: "b", label: "No, a fraction is always less than 1" },
          { id: "c", label: "Only as a decimal" },
        ]} />
    ),
  }),
  S({
    id: "9.4", section: 9, say: L["9.4"], auto: true,
    View: Finished,
  }),

  // 10. Rating (the hand-back and parent screen come after, in the player)
  S({ id: "10.1", section: 10, say: L["10.1"], stuck: L["10.1-stuck"], View: ({ api }) => <Rate api={api} /> }),
];

/** check.1b as pizzas: two pizzas cut into sixths, 7 pieces there. */
function SixthsPicture() {
  return (
    <>
      {[95, 265].map((cx, w) => (
        <g key={w}>
          {Array.from({ length: 6 }, (_, i) => (w * 6 + i < 7
            ? <Piece key={i} cx={cx} cy={110} r={80} i={i} n={6} gap={0} />
            : <path key={i} d={wedgePath(cx, 110, 80, i, 6)} fill="#fff" stroke="#c98d3f" strokeWidth={3} strokeLinejoin="round" />))}
        </g>
      ))}
    </>
  );
}

function FourQuarters({ api }: { api: StepApi }) {
  useSound(api, "cheer");
  return (
    <Show>
      <Plate cx={180} cy={150} r={118} />
      <g className="lb-pop">
        {Array.from({ length: 4 }, (_, i) => <Piece key={i} cx={180} cy={150} r={118} i={i} n={4} gap={1} />)}
      </g>
      <EatenTray count={4} label="4/4" glow="all" />
      <Equation y={300} text="4/4 = 1 whole" />
    </Show>
  );
}

function Finished({ api }: { api: StepApi }) {
  useSound(api, "cheer");
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Confetti />
      <p className="lb-pop text-3xl font-extrabold">Lesson 1 ✓</p>
    </div>
  );
}

function useSound(api: StepApi, s: Parameters<StepApi["sound"]>[0]) {
  useEffect(() => { api.sound(s); }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

export const lesson1: Lesson = {
  id: "fractions-above-1",
  number: 1,
  title: "Fractions bigger than 1",
  lines: L,
  recorded,
  hindi,
  sections: 10,
  steps,
  checkItems: ["check.1b", "check.2"],
  parent: {
    before: "A pizza is cut into 4 equal pieces. Eat 5 pieces: how much pizza is that?",
    rightGuess: "5/4",
    after: ["7 pieces, each 1/6 of a pizza:", "Can 9/4 of a pizza be real?"],
    gotIt: "Many children think a fraction can never be more than 1. Your child now sees that 5 quarters of a pizza is 5/4: more than one whole.",
  },
  next: { number: 2, title: "Same amount, different pieces" },
};
