"use client";

import { useState } from "react";
import type { FractionProps } from "@/lib/scene";

const SHADED = "var(--lb-teal)";
const EMPTY = "var(--lb-empty)";
const LINE = "var(--lb-line)";

function weights(props: FractionProps): number[] {
  return props.model.parts ?? Array.from({ length: props.value.denominator }, () => 1);
}

/** Start and end of each part as fractions of the whole (0..1). */
function spans(parts: number[]): [number, number][] {
  const total = parts.reduce((s, p) => s + p, 0);
  return parts.map((_, i) => {
    const before = parts.slice(0, i).reduce((s, p) => s + p, 0);
    return [before / total, (before + parts[i]) / total];
  });
}

interface ShapeProps {
  parts: number[];
  /** Whether each part is shaded. */
  on: boolean[];
  size: number;
  /** Task mode: called with the part index when it is tapped. */
  onTap?: (i: number) => void;
}

const fill = (on: boolean) => (on ? SHADED : EMPTY);

function tapProps(onTap: ShapeProps["onTap"], i: number) {
  return onTap ? { onClick: () => onTap(i), style: { cursor: "pointer", transition: "fill 150ms" } } : {};
}

function Circle({ parts, on, size, onTap }: ShapeProps) {
  const r = size / 2 - 3;
  const c = size / 2;
  if (parts.length === 1) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={c} cy={c} r={r} fill={fill(on[0])} stroke={LINE} strokeWidth={2.5} {...tapProps(onTap, 0)} />
      </svg>
    );
  }
  const slices = spans(parts).map(([a, b], i) => {
    const start = -Math.PI / 2 + a * Math.PI * 2;
    const end = -Math.PI / 2 + b * Math.PI * 2;
    const x1 = c + r * Math.cos(start);
    const y1 = c + r * Math.sin(start);
    const x2 = c + r * Math.cos(end);
    const y2 = c + r * Math.sin(end);
    const large = end - start > Math.PI ? 1 : 0;
    const d = `M ${c} ${c} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
    return <path key={i} d={d} fill={fill(on[i])} stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" {...tapProps(onTap, i)} />;
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      {slices}
    </svg>
  );
}

function Bar({ parts, on, size, onTap }: ShapeProps) {
  const h = Math.round(size / 4);
  const w = size - 4;
  return (
    <svg width={size} height={h + 4} viewBox={`0 0 ${size} ${h + 4}`} aria-hidden>
      {spans(parts).map(([a, b], i) => (
        <rect key={i} x={2 + a * w} y={2} width={(b - a) * w} height={h} fill={fill(on[i])} stroke={LINE} strokeWidth={2.5} {...tapProps(onTap, i)} />
      ))}
    </svg>
  );
}

/** Draws a fraction. Values above 1 are drawn as several wholes side by side. */
export function FractionVisualizer(props: FractionProps) {
  const size = props.size ?? 160;
  const parts = weights(props);
  const per = parts.length;
  const { numerator } = props.value;
  const wholes = props.model.parts ? 1 : Math.max(1, Math.ceil(numerator / per));
  const Shape = props.model.shape === "bar" ? Bar : Circle;
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3"
      role="img"
      aria-label={`${props.model.shape} cut into ${per} parts, ${numerator} shaded`}
    >
      {Array.from({ length: wholes }, (_, w) => (
        <Shape key={w} parts={parts} on={parts.map((_, i) => w * per + i < numerator)} size={size} />
      ))}
    </div>
  );
}

/**
 * Task mode (canonical scene task_single_widget_construction): the learner taps
 * pieces to shade them. The value is the number of shaded pieces over the
 * pieces in one whole, so shading past one whole gives a fraction above 1.
 */
export function FractionShader({ model, value, size = 120, onChange }: FractionProps & {
  onChange: (value: { numerator: number; denominator: number }) => void;
}) {
  const per = value.denominator;
  const wholes = model.wholes ?? 1;
  const parts = Array.from({ length: per }, () => 1);
  const [on, setOn] = useState<boolean[]>(() => Array.from({ length: per * wholes }, (_, i) => i < value.numerator));
  const Shape = model.shape === "bar" ? Bar : Circle;
  const tap = (i: number) => {
    const next = on.map((v, j) => (j === i ? !v : v));
    setOn(next);
    onChange({ numerator: next.filter(Boolean).length, denominator: per });
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-3" role="group" aria-label={`${wholes} ${model.shape}s cut into ${per} parts. Tap a part to shade it.`}>
      {Array.from({ length: wholes }, (_, w) => (
        <Shape key={w} parts={parts} on={on.slice(w * per, (w + 1) * per)} size={size} onTap={(i) => tap(w * per + i)} />
      ))}
    </div>
  );
}
