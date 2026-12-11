"use client";

import { useEffect, useRef } from "react";
import { FractionShader, FractionVisualizer } from "@/components/FractionVisualizer";
import { MathText } from "@/components/MathText";
import type { FractionProps, FractionValue, LayoutNode, OptionWidget, Scene, SelectState, TextProps } from "@/lib/scene";

interface Props {
  scene: Scene;
  selected: string | null;
  onSelect: (optionId: string) => void;
  /** Task-mode FractionVisualizer: called whenever the learner shades or unshades a part. */
  onValue?: (value: FractionValue) => void;
  /** Instant feedback: true once the answer is locked in. Marks the options and shows the explanation. */
  revealed?: boolean;
}

type Mark = "none" | "right" | "wrong";

const OPTION_LOOK: Record<Mark | "selected", string> = {
  none: "border-[var(--lb-border)] bg-[var(--lb-card)]",
  selected: "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]",
  right: "border-[var(--lb-good)] bg-[var(--lb-good-bg)]",
  wrong: "border-[var(--lb-bad)] bg-[var(--lb-bad-bg)]",
};

function Option({ option, selected, mark, onSelect, locked }: {
  option: OptionWidget; selected: boolean; mark: Mark; onSelect: () => void; locked: boolean;
}) {
  const look = mark !== "none" ? OPTION_LOOK[mark] : selected ? OPTION_LOOK.selected : OPTION_LOOK.none;
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={locked}
      aria-pressed={selected}
      className={`relative min-h-16 flex-1 rounded-2xl border-2 px-3 py-3 flex items-center justify-center text-center transition
        ${locked ? "" : "active:scale-[0.97]"} ${look}`}
    >
      {option.type === "TextWidget" ? (
        <span className="font-semibold" style={{ fontSize: option.props.fontSize ?? 26 }}>
          <MathText text={option.props.text} />
        </span>
      ) : (
        <FractionVisualizer {...option.props} />
      )}
      {mark !== "none" && (
        <span className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-[var(--lb-card)] text-lg" aria-label={mark === "right" ? "right answer" : "wrong answer"}>
          {mark === "right" ? "✅" : "❌"}
        </span>
      )}
    </button>
  );
}

function Select({ state, selected, onSelect, marks, locked }: {
  state: SelectState; selected: string | null; onSelect: (id: string) => void; marks: Record<string, Mark>; locked: boolean;
}) {
  const dir = state.layout?.type === "column" ? "flex-col" : "flex-row";
  return (
    <div className={`flex ${dir} w-full`} style={{ gap: state.layout?.spacing ?? 12 }} role="group">
      {state.options.map((o) => (
        <Option key={o.id} option={o} selected={selected === o.id} mark={marks[o.id] ?? "none"} locked={locked}
          onSelect={() => !locked && onSelect(o.id)} />
      ))}
    </div>
  );
}

/** The explanation shown after an answer when the scene's feedback is instant. */
function Explanation({ scene, selected }: { scene: Scene; selected: string | null }) {
  const fb = scene.validation.feedback;
  const why = selected ? fb.why?.[selected] : undefined;
  const ref = useRef<HTMLDivElement>(null);
  // On a phone the explanation lands below the options: bring it into view.
  useEffect(() => { ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, []);
  if (!why && !fb.explain && !fb.picture) return null;
  return (
    <div ref={ref} className="w-full rounded-2xl bg-[var(--lb-teal-soft)] p-4 text-center" role="status">
      {why && <p className="text-lg font-bold"><MathText text={why} /></p>}
      {fb.picture && <div className="mt-3"><FractionVisualizer {...fb.picture} /></div>}
      {fb.explain && <p className="mt-3 text-lg"><MathText text={fb.explain} /></p>}
    </div>
  );
}

/** Renders a scene: walks its layout tree and draws each referenced widget from scene state. */
export function SceneView({ scene, selected, onSelect, onValue, revealed = false }: Props) {
  const decl = new Map(scene.widgets.map((w) => [w.id, w]));
  const v = scene.validation;
  const marks: Record<string, Mark> = {};
  if (revealed && v.type === "optionEquals") {
    for (const id of v.correctOptionIds) marks[id] = "right";
    if (selected && !v.correctOptionIds.includes(selected)) marks[selected] = "wrong";
  }

  const render = (node: LayoutNode, key: number | string): React.ReactNode => {
    if (node.type === "widgetRef") {
      const w = decl.get(node.ref);
      const state = scene.state[node.ref];
      if (!w || !state) return null;
      switch (w.type) {
        case "FractionVisualizer":
          return w.mode === "task" && onValue
            ? <FractionShader key={key} {...(state as FractionProps)} onChange={onValue} />
            : <FractionVisualizer key={key} {...(state as FractionProps)} />;
        case "TextWidget":
          return (
            <p key={key} className="text-center text-lg">
              <MathText text={(state as TextProps).text} />
            </p>
          );
        case "SelectWidget":
          return <Select key={key} state={state as SelectState} selected={selected} onSelect={onSelect} marks={marks} locked={revealed} />;
      }
    }
    const dir = node.type === "row" ? "flex-row" : "flex-col";
    return (
      <div key={key} className={`flex ${dir} items-center w-full`} style={{ gap: node.spacing ?? 16 }}>
        {node.children.map((c, i) => render(c, i))}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="text-center">
        <h2 className="text-2xl font-bold leading-snug">
          <MathText text={scene.title} />
        </h2>
        {scene.description && <p className="mt-1 text-[var(--lb-muted)]"><MathText text={scene.description} /></p>}
      </div>
      {render(scene.layout, "root")}
      {revealed && <Explanation scene={scene} selected={selected} />}
    </div>
  );
}
