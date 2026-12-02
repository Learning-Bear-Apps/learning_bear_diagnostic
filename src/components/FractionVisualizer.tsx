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

function Circle({ parts, shaded, size }: { parts: number[]; shaded: number; size: number }) {
  const r = size / 2 - 3;
  const c = size / 2;
  if (parts.length === 1) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={c} cy={c} r={r} fill={shaded > 0 ? SHADED : EMPTY} stroke={LINE} strokeWidth={2.5} />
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
    return <path key={i} d={d} fill={i < shaded ? SHADED : EMPTY} stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" />;
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      {slices}
    </svg>
  );
}

function Bar({ parts, shaded, size }: { parts: number[]; shaded: number; size: number }) {
  const h = Math.round(size / 4);
  const w = size - 4;
  return (
    <svg width={size} height={h + 4} viewBox={`0 0 ${size} ${h + 4}`} aria-hidden>
      {spans(parts).map(([a, b], i) => (
        <rect key={i} x={2 + a * w} y={2} width={(b - a) * w} height={h} fill={i < shaded ? SHADED : EMPTY} stroke={LINE} strokeWidth={2.5} />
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
        <Shape key={w} parts={parts} shaded={Math.min(per, Math.max(0, numerator - w * per))} size={size} />
      ))}
    </div>
  );
}
