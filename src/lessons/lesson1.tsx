"use client";

// Lesson 1: Fractions above 1 (gap FR.NOT_ABOVE_ONE).
// Script: docs/lessons/lesson-1-fractions-above-1.md. Step ids are the
// script's line numbers, so Siva's recordings can be named after them.

import { useEffect } from "react";
import {
  Assemble, Bar, Choice, Confetti, CutRoti, EatenTray, FracTag, MiniFraction, Piece, Plate, QuarterOnEighths, Rate, RotiTable,
  Show, SortGame, TapFraction, WholeRoti,
} from "./blocks";
import { INK, TEAL, TEAL_DARK, wedgePath } from "./art";
import type { Lesson, Step, StepApi } from "./types";

const Equation = ({ y, text }: { y: number; text: string }) => (
  <text className="lb-pop" x={180} y={y} textAnchor="middle" fontSize={32} fontWeight={900} fill={INK}>{text}</text>
);

/** Two plates: `wholes` full rotis and `rest` quarters on the next one. */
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
    say: "Here's a puzzle. A roti is cut into 4 equal pieces. You eat 5 pieces. How much roti did you eat?",
    stuck: "Pick the one you think is right. It's only a guess.",
    View: ({ api }) => (
      <Choice api={api} item="confront.1" mode="guess"
        art={<>
          {Array.from({ length: 4 }, (_, i) => <Piece key={i} cx={95} cy={110} r={80} i={i} n={4} gap={4} />)}
          <text x={235} y={100} fontSize={22} fontWeight={900} fill={INK}>Eat 5</text>
          <text x={235} y={128} fontSize={22} fontWeight={900} fill={INK}>pieces</text>
        </>}
        options={[
          { id: "a", label: "5/4" },
          { id: "b", label: "It can't be more than 1 roti" },
          { id: "c", label: "5/8" },
        ]} />
    ),
  }),
  S({ id: "1.2", section: 1, say: "Let's find out.", auto: true, View: () => <Show><g className="lb-slide-in"><WholeRoti cx={180} cy={200} r={140} /></g></Show> }),

  // 2. Cut and eat
  S({
    id: "2.1", section: 2,
    say: "Here's a roti. Cut it into 4 equal pieces. Swipe down across it, then across again.",
    stuck: "Swipe your finger along the dotted line.",
    View: ({ api }) => <CutRoti api={api} cuts={["v", "h"]} />,
  }),
  S({
    id: "2.2", section: 2, say: "Each piece is one quarter of the roti. Tap a piece.", stuck: "Tap one of the pieces.",
    View: ({ api }) => <RotiTable api={api} mode="label" rotis={1} target={1} tray={false} />,
  }),
  S({
    id: "2.3", section: 2, say: "Tap the others.", stuck: "Tap the other pieces too.",
    View: ({ api }) => <RotiTable api={api} mode="label" rotis={1} labelled={1} target={4} tray={false} />,
  }),
  S({
    id: "2.4", section: 2, say: "Now eat them, one at a time.", stuck: "Tap a piece to eat it.",
    View: ({ api }) => <RotiTable api={api} mode="eat" rotis={1} target={4} cues={["One quarter.", "Two quarters.", "Three quarters.", "Four quarters!"]} />,
  }),
  S({
    id: "2.5", section: 2, say: "Four quarters. That's the whole roti!", auto: true,
    View: FourQuarters,
  }),
  S({
    id: "2.6", section: 2, say: "Still hungry? Tap the plate for another roti.", stuck: "Tap the empty plate.",
    View: ({ api }) => <RotiTable api={api} mode="addRoti" rotis={2} eaten={4} />,
  }),
  S({
    id: "2.7", section: 2, say: "Eat one more piece.", stuck: "Tap a piece of the new roti.",
    View: ({ api }) => <RotiTable api={api} mode="eat" rotis={2} eaten={4} target={5} hideCount />,
  }),

  // 3. What is five quarters?
  S({
    id: "3.1", section: 3, say: "How many quarters did you eat? Count them.", stuck: "Count the pieces in You ate.",
    View: ({ api }) => (
      <Choice api={api} item="count.5" mode="count" correct="5"
        art={<EatenTray count={5} label="?" y={40} />}
        why={{ "4": "Count again: one, two, three, four, five.", "8": "Count again: one, two, three, four, five." }}
        options={[{ id: "4", label: "4" }, { id: "5", label: "5" }, { id: "8", label: "8" }]} />
    ),
  }),
  S({
    id: "3.2", section: 3, say: "Five quarters. We write that as five over four.", auto: true,
    View: () => (
      <Show>
        <EatenTray count={5} label="" y={8} glow="all" />
        <FracTag x={180} y={250} n={5} d={4} size={52} />
      </Show>
    ),
  }),
  S({
    id: "3.3", section: 3, say: "Tap the four.", stuck: "Tap the number at the bottom, the four.",
    View: ({ api }) => <TapFraction api={api} n={5} d={4} target="d" eaten={5} cue="The four tells you the size of each piece. Quarters." />,
  }),
  S({
    id: "3.4", section: 3, say: "Now tap the five.", stuck: "Tap the number on top, the five.",
    View: ({ api }) => <TapFraction api={api} n={5} d={4} target="n" eaten={5} doneBefore="d" cue="The five tells you how many you ate." />,
  }),

  // 4. Why not 5/8?
  S({
    id: "4.1", section: 4,
    say: "Lots of children say five over eight, because there are 8 pieces on the plates. So is each piece an eighth? Here's a roti cut into 8. Drag one of your pieces onto it.",
    stuck: "Drag your piece onto the roti.",
    View: ({ api }) => <QuarterOnEighths api={api} cue="Too big!" />,
  }),
  S({
    id: "4.2", section: 4, say: "Your piece covers two eighths. It's a quarter, not an eighth. So it's not five over eight.", auto: true,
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
    id: "5.1", section: 5, say: "Now put your five quarters back into rotis. Drag them onto the plates.", stuck: "Drag a piece up onto the plate.",
    View: ({ api }) => <Assemble api={api} count={5} />,
  }),
  S({
    id: "5.2", section: 5, say: "One whole roti, and one quarter more. Five over four is more than one whole!", auto: true,
    View: () => <Wholes wholes={1} rest={1} equation="5/4 = 1 + 1/4" />,
  }),
  S({
    id: "5.3", section: 5, auto: true,
    say: (m) => (m.guess === "5/4"
      ? "Remember your guess? You said five over four. You were right, and now you know why!"
      : "Remember your guess? Now you know why it's five over four."),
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
    id: "6.1", section: 6, say: "Your turn. Choose seven quarters of a roti. Tap the pieces.", stuck: "Tap pieces until you have seven.",
    View: ({ api }) => <RotiTable api={api} mode="select" rotis={2} target={7} />,
  }),
  S({
    id: "6.2", section: 6, say: "Seven quarters. How many whole rotis is that? Drag them into rotis.", stuck: "Drag each piece onto a plate.",
    View: ({ api }) => <Assemble api={api} count={7} />,
  }),
  S({
    id: "6.3", section: 6, say: "One whole and three quarters. Seven over four!", auto: true,
    View: () => <Wholes wholes={1} rest={3} equation="7/4 = 1 + 3/4" />,
  }),

  // 7. Quick sort
  S({
    id: "7.1", section: 7,
    say: "Now a quick game. Put each one in the right basket: less than one whole, exactly one, or more than one.",
    stuck: "Drag a card down into a basket.",
    View: ({ api }) => <SortGame api={api} cards={[{ n: 3, d: 4 }, { n: 4, d: 4 }, { n: 5, d: 4 }, { n: 2, d: 3 }, { n: 3, d: 3 }, { n: 4, d: 3 }]} />,
  }),
  S({
    id: "7.2", section: 7, auto: true,
    say: "Did you spot the trick? Look at the top and the bottom. Top smaller than the bottom: less than one. The same: exactly one. Top bigger: more than one whole.",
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
    id: "8.1", section: 8, say: "Each chocolate bar is one whole. How much is shaded?", stuck: "Count the shaded pieces. Each bar is cut into 3.",
    View: ({ api }) => (
      <Choice api={api} item="practise.1" mode="practice" correct="b"
        art={<><Bar x={60} y={40} w={240} h={64} n={3} shaded={3} /><Bar x={60} y={130} w={240} h={64} n={3} shaded={1} /></>}
        why={{
          b: "Right! Each piece is one third of a bar. Four pieces make four over three, more than one bar.",
          a: "Not quite. Each piece is one third of one bar, so four pieces make four over three.",
          c: "Look again: four pieces are shaded, not one.",
        }}
        options={[{ id: "a", label: "4/6" }, { id: "b", label: "4/3" }, { id: "c", label: "1/3" }]} />
    ),
  }),

  // 9. End-of-lesson check: scored, no hints shown
  S({ id: "9.1", section: 9, say: "Two last questions. Just do your best.", auto: true, View: () => <div className="flex-1" /> }),
  S({
    id: "9.2", section: 9, say: "Each piece is one sixth of a roti. How much roti is there?",
    View: ({ api }) => (
      <Choice api={api} item="check.1b" mode="check" correct="b"
        art={<SixthsPicture />}
        options={[{ id: "a", label: "7/12 of a roti" }, { id: "b", label: "7/6 of a roti" }, { id: "c", label: "1/6 of a roti" }]} />
    ),
  }),
  S({
    id: "9.3", section: 9, say: "Can nine over four of a roti be real?",
    View: ({ api }) => (
      <Choice api={api} item="check.2" mode="check" correct="a"
        options={[
          { id: "a", label: "Yes: 2 rotis and 1/4 more" },
          { id: "b", label: "No, a fraction is always less than 1" },
          { id: "c", label: "Only as a decimal" },
        ]} />
    ),
  }),
  S({
    id: "9.4", section: 9, say: "Well done! You finished lesson 1.", auto: true,
    View: Finished,
  }),

  // 10. Rating (the hand-back and parent screen come after, in the player)
  S({ id: "10.1", section: 10, say: "Did you like this lesson?", stuck: "Tap a face.", View: ({ api }) => <Rate api={api} /> }),
];

/** check.1b as rotis: two rotis cut into sixths, 7 pieces there. */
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
  recorded: [],
  sections: 10,
  steps,
  checkItems: ["check.1b", "check.2"],
};
