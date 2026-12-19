"use client";

// Touches new in lesson 9 (mixed review). Only one: a practice question that
// answers back every choice. Right: a chime and a spoken reply, then the step
// ends. Wrong: a shake, the choice is crossed out, a spoken hint (and, if
// given, a picture that helps), then the child tries again. Lesson 9's other
// touches are reused from earlier lessons.

import { useState, type ReactNode } from "react";
import { Stage } from "./blocks";
import type { StepApi } from "./types";

export interface QuizOption { id: string; label: string }

export function Quiz({ api, item, options, correct, right, why, art, hintArt, height = 230 }: {
  api: StepApi; item: string; options: QuizOption[]; correct: string;
  /** Said when the child picks the right answer. */
  right: string;
  /** The hint said for each wrong option. */
  why: Record<string, string>;
  art: ReactNode;
  /** Shown in place of `art` from the first wrong answer on. */
  hintArt?: ReactNode;
  height?: number;
}) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState<string | null>(null);

  const pick = (o: QuizOption) => {
    if (solved || wrong.includes(o.id)) return;
    const isRight = o.id === correct;
    api.answered({ item, option: o.id, correct: isRight, mode: "practice", attempt: wrong.length + 1 });
    if (isRight) {
      setSolved(true);
      api.sound("chime");
      void api.cue(right).then(() => api.done({ option: o.id, tries: wrong.length + 1 }));
    } else {
      setWrong([...wrong, o.id]);
      api.sound("nope");
      setShake(o.id);
      setTimeout(() => setShake(null), 500);
      if (why[o.id]) void api.cue(why[o.id]);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <Stage height={height}>
        {hintArt && wrong.length > 0 ? <g className="lb-fade">{hintArt}</g> : art}
      </Stage>
      <div className="mt-auto grid grid-cols-1 gap-3 pt-3">
        {options.map((o) => {
          const state = solved && o.id === correct ? "right" : wrong.includes(o.id) ? "wrong" : "idle";
          const look = {
            right: "border-[var(--lb-good)] bg-[var(--lb-good-bg)]",
            wrong: "border-[var(--lb-bad)] bg-[var(--lb-bad-bg)] opacity-60 line-through",
            idle: "border-[var(--lb-border)] bg-white",
          }[state];
          return (
            <button key={o.id} onClick={() => pick(o)} disabled={state === "wrong"}
              className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-xl font-extrabold transition active:scale-[0.98] ${look} ${shake === o.id ? "lb-shake-html" : ""}`}>
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
