// Subset of the Learning Bear Scene DSL (2.1) needed for diagnostic test items.
// Same shape as learning-bear-scene-dsl/canonical-scenes/select_single_choice.scene.jsonc,
// plus the `diagnosis` block from proposals/test-and-cure.md.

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
  validation: {
    type: "optionEquals";
    target: string;
    correctOptionIds: string[];
    feedback: { mode: "deferred" | "instant" };
  };
  diagnosis: {
    /** The misconception this item is designed to detect. */
    probes: MisconceptionCode;
    /** Wrong options that reveal a misconception. Unlisted wrong options are plain slips. */
    optionMisconceptions: Partial<Record<string, MisconceptionCode>>;
  };
}
