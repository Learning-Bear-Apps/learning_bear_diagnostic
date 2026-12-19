import type { ComponentType } from "react";
import type { Sound } from "./voice";

/** What a lesson remembers between steps (the child's guess, check answers). */
export type Memory = Record<string, string | number | boolean>;

/** What the player gives each step's view. */
export interface StepApi {
  /** The step is finished; the player moves on after the line has been said. */
  done: (props?: Record<string, unknown>) => void;
  /** Say a short cue (e.g. "two quarters"), without blocking the step. */
  cue: (text: string) => Promise<void>;
  sound: (s: Sound) => void;
  /** Changes when the hand should show the gesture (step start, and when stuck). */
  hintTick: number;
  /** Report an answer (for the lesson's events). */
  answered: (props: Record<string, unknown>) => void;
  memory: Memory;
  remember: (key: string, value: string | number | boolean) => void;
}

export interface Step {
  id: string;
  /** Progress bar segment (1-based). */
  section: number;
  /** Siva's line for this step. */
  say: string | ((m: Memory) => string);
  /** A shorter line, said when the child seems stuck. Defaults to `say`. */
  stuck?: string;
  /** Advance on its own once the line has been said (nothing to do). */
  auto?: boolean;
  View: ComponentType<{ api: StepApi }>;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  /** Every spoken line, by clip id (src/lessons/lines/<lesson id>.json). */
  lines: Record<string, string>;
  /** Clip ids with a recording at public/lessons/<lesson id>/<clip id>.mp3 (written by scripts/split-recording.mjs). */
  recorded: string[];
  /** Line ids with a Hindi voice clip (public/lessons/<lesson id>/hi/<id>.mp3). */
  hindi: string[];
  sections: number;
  steps: Step[];
  /** Ids of the scored end-of-lesson check items. */
  checkItems: string[];
  /** The parent's before/after screen. */
  parent: {
    /** The guess question, as the parent should read it. */
    before: string;
    /** The guess that was right. */
    rightGuess: string;
    /** One row per check item, in checkItems order. */
    after: string[];
    /** Shown when every check item is right. */
    gotIt: string;
  };
  /**
   * Optional: replaces the before/after cards of the parent's screen (lesson 10's
   * re-check shows a row per gap). It must offer "Did your child enjoy this?"
   * and call onRated. Lessons without it get the standard screen from `parent`.
   */
  Parent?: ComponentType<{ memory: Memory; onRated: (v: "yes" | "no") => void }>;
  /** The next lesson, offered at the very end. */
  next?: { number: number; title: string };
}
