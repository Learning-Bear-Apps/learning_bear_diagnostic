"use client";

import { FractionVisualizer } from "@/components/FractionVisualizer";
import { MathText } from "@/components/MathText";
import type { FractionProps, LayoutNode, OptionWidget, Scene, SelectState, TextProps } from "@/lib/scene";

interface Props {
  scene: Scene;
  selected: string | null;
  onSelect: (optionId: string) => void;
}

function Option({ option, selected, onSelect }: { option: OptionWidget; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`min-h-16 flex-1 rounded-2xl border-2 px-3 py-3 flex items-center justify-center text-center transition
        active:scale-[0.97] ${selected ? "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)] bg-[var(--lb-card)]"}`}
    >
      {option.type === "TextWidget" ? (
        <span className="font-semibold" style={{ fontSize: option.props.fontSize ?? 26 }}>
          <MathText text={option.props.text} />
        </span>
      ) : (
        <FractionVisualizer {...option.props} />
      )}
    </button>
  );
}

function Select({ state, selected, onSelect }: { state: SelectState; selected: string | null; onSelect: (id: string) => void }) {
  const dir = state.layout?.type === "column" ? "flex-col" : "flex-row";
  return (
    <div className={`flex ${dir} w-full`} style={{ gap: state.layout?.spacing ?? 12 }} role="group">
      {state.options.map((o) => (
        <Option key={o.id} option={o} selected={selected === o.id} onSelect={() => onSelect(o.id)} />
      ))}
    </div>
  );
}

/** Renders a scene: walks its layout tree and draws each referenced widget from scene state. */
export function SceneView({ scene, selected, onSelect }: Props) {
  const decl = new Map(scene.widgets.map((w) => [w.id, w]));

  const render = (node: LayoutNode, key: number | string): React.ReactNode => {
    if (node.type === "widgetRef") {
      const w = decl.get(node.ref);
      const state = scene.state[node.ref];
      if (!w || !state) return null;
      switch (w.type) {
        case "FractionVisualizer":
          return <FractionVisualizer key={key} {...(state as FractionProps)} />;
        case "TextWidget":
          return (
            <p key={key} className="text-center text-lg">
              <MathText text={(state as TextProps).text} />
            </p>
          );
        case "SelectWidget":
          return <Select key={key} state={state as SelectState} selected={selected} onSelect={onSelect} />;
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
        {scene.description && <p className="mt-1 text-[var(--lb-muted)]">{scene.description}</p>}
      </div>
      {render(scene.layout, "root")}
    </div>
  );
}
