// Subset of the Learning Bear Scene DSL (2.1) needed for diagnostic test items
// and cures. Same shape as learning-bear-scene-dsl/canonical-scenes/
// select_single_choice.scene.jsonc and task_single_widget_construction.scene.jsonc
// (a FractionVisualizer in task mode, checked with valueEquals), plus the
// `diagnosis` block and cure format from proposals/test-and-cure.md.

import type { MisconceptionCode } from "@/content/misconceptions";

export interface FractionValue {
  numerator: number;
  denominator: number;
}

export interface FractionProps {
  model: {
    shape: "circle" | "bar";
    /** Relative sizes for unequal parts. Omit for equal parts. */
    parts?: number[];
    /** Task mode only: how many wholes to draw for the learner to shade. */
    wholes?: number;
  };
  value: FractionValue;
  size?: number;
}

export interface TextProps {
  text: string;
  fontSize?: number;
}

export type OptionWidget =
  | { id: string; type: "TextWidget"; props: TextProps }
  | { id: string; type: "FractionVisualizer"; props: FractionProps };

export interface SelectState {
  mode: "single";
  layout?: { type: "column" | "row" | "grid"; spacing?: number };
  options: OptionWidget[];
}

export type WidgetType = "FractionVisualizer" | "TextWidget" | "SelectWidget";

export interface WidgetDecl {
  id: string;
  mode: "view" | "task";
  type: WidgetType;
}

export type LayoutNode =
  | { type: "widgetRef"; ref: string }
  | { type: "column" | "row"; spacing?: number; children: LayoutNode[] };

/** Shown after an answer when feedback is instant. */
export interface Feedback {
  mode: "deferred" | "instant";
  /** One line per option: why it is right or wrong. */
  why?: Record<string, string>;
  /** Shown under the answer whatever was chosen (the "confront" reveal). */
  explain?: string;
  picture?: FractionProps;
}

export interface OptionValidation {
  type: "optionEquals";
  target: string;
  correctOptionIds: string[];
  feedback: Feedback;
}

export interface ValueValidation {
  type: "valueEquals";
  target: string;
  targetValue: FractionValue;
  feedback: Feedback;
}

export interface Scene {
  id: string;
  dslVersion: "2.1";
  type: "scene";
  mode: "task";
  title: string;
  description?: string;
  state: Record<string, unknown>;
  widgets: WidgetDecl[];
  layout: LayoutNode;
  validation: OptionValidation | ValueValidation;
  diagnosis: {
    /** The misconception this item is designed to detect. */
    probes: MisconceptionCode;
    /** Wrong options that reveal a misconception. Unlisted wrong options are plain slips. */
    optionMisconceptions: Partial<Record<string, MisconceptionCode>>;
  };
}

/** A cure: a fixed sequence of scenes, each tagged with its beat (proposal, section 4). */
export type Beat = "confront" | "build" | "practise" | "check";

export interface Cure {
  type: "cure";
  misconception: MisconceptionCode;
  scenes: { beat: Beat; scene: Scene }[];
}
