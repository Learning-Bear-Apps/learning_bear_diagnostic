// Drawing for the lessons: pizzas, pieces, chocolate bars and the hand that
// shows each gesture. Everything is SVG in one coordinate system per stage
// (STAGE_W × STAGE_H), so a hand position or a drop zone is just a point.

import type { CSSProperties, ReactNode } from "react";

export const STAGE_W = 360;
export const STAGE_H = 440;

export const PIZZA = { fill: "url(#lb-cheese)", edge: "#b86a2a", crust: "#e2a356", pepperoni: "#c43c2f", pepperoniDark: "#9e2b22" };
export const INK = "#13221f";
export const TEAL = "#00b3a4";
export const TEAL_DARK = "#00897d";

export function StageDefs() {
  return (
    <defs>
      <radialGradient id="lb-cheese" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stopColor="#ffe08a" />
        <stop offset="70%" stopColor="#fbcf62" />
        <stop offset="100%" stopColor="#f2b84b" />
      </radialGradient>
    </defs>
  );
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Angles of piece i of n, starting at 12 o'clock, clockwise. */
export function pieceAngles(i: number, n: number): [number, number] {
  return [-90 + (360 * i) / n, -90 + (360 * (i + 1)) / n];
}

/** Path of piece i of n of a pizza centred at (cx, cy), pushed out by `gap`. */
export function wedgePath(cx: number, cy: number, r: number, i: number, n: number, gap = 0): string {
  if (n === 1) return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const [a0, a1] = pieceAngles(i, n).map(rad);
  const mid = (a0 + a1) / 2;
  const ox = cx + Math.cos(mid) * gap;
  const oy = cy + Math.sin(mid) * gap;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${ox} ${oy} L ${ox + r * Math.cos(a0)} ${oy + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${ox + r * Math.cos(a1)} ${oy + r * Math.sin(a1)} Z`;
}

/** A point inside piece i of n, at `f` of the radius along its middle. */
export function piecePoint(cx: number, cy: number, r: number, i: number, n: number, f = 0.55): [number, number] {
  const [a0, a1] = pieceAngles(i, n).map(rad);
  const mid = (a0 + a1) / 2;
  return [cx + Math.cos(mid) * r * f, cy + Math.sin(mid) * r * f];
}

/** The crust: a thick arc along the outside of piece i of n (or the whole rim). */
function crustPath(cx: number, cy: number, r: number, i: number, n: number, gap: number, w: number): string {
  const rr = r - w / 2;
  if (n === 1) return `M ${cx - rr} ${cy} a ${rr} ${rr} 0 1 0 ${2 * rr} 0 a ${rr} ${rr} 0 1 0 ${-2 * rr} 0`;
  const [a0, a1] = pieceAngles(i, n).map(rad);
  const mid = (a0 + a1) / 2;
  const ox = cx + Math.cos(mid) * gap;
  const oy = cy + Math.sin(mid) * gap;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${ox + rr * Math.cos(a0)} ${oy + rr * Math.sin(a0)} A ${rr} ${rr} 0 ${large} 1 ${ox + rr * Math.cos(a1)} ${oy + rr * Math.sin(a1)}`;
}

function Pepperoni({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={s} fill={PIZZA.pepperoni} />
      <circle cx={x - s * 0.3} cy={y - s * 0.25} r={s * 0.2} fill={PIZZA.pepperoniDark} opacity={0.7} />
      <circle cx={x + s * 0.32} cy={y + s * 0.22} r={s * 0.15} fill={PIZZA.pepperoniDark} opacity={0.7} />
    </g>
  );
}

/** One slice of pizza: cheese, crust along the outside, a pepperoni or more. */
export function Piece({ cx, cy, r, i, n, gap = 3, style, className, onPointerDown, highlight }: {
  cx: number; cy: number; r: number; i: number; n: number; gap?: number;
  style?: CSSProperties; className?: string; highlight?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
}) {
  const [a0, a1] = pieceAngles(i, n);
  const span = a1 - a0;
  const mid = rad((a0 + a1) / 2);
  const ox = cx + Math.cos(mid) * gap;
  const oy = cy + Math.sin(mid) * gap;
  // A point at `f` of the radius, `along` the way across the slice.
  const at = (f: number, along: number): [number, number] => {
    const a = rad(a0 + span * along);
    return [ox + Math.cos(a) * r * f, oy + Math.sin(a) * r * f];
  };
  const crustW = Math.max(3, r * 0.13);
  const spots: [number, number][] = n === 1 ? [] : span >= 150 ? [[0.45, 0.3], [0.62, 0.72], [0.32, 0.78]] : span >= 80 ? [[0.42, 0.5], [0.7, 0.3], [0.68, 0.72]] : [[0.6, 0.5]];
  const s = span >= 40 ? r * 0.1 : r * 0.08;
  return (
    <g className={className} style={style} onPointerDown={onPointerDown}>
      <path d={wedgePath(cx, cy, r, i, n, gap)} fill={PIZZA.fill} stroke={PIZZA.edge} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={crustPath(cx, cy, r, i, n, gap, crustW)} fill="none" stroke={PIZZA.crust} strokeWidth={crustW} strokeLinecap="round" />
      {r > 24 && spots.map(([f, along], k) => {
        const [x, y] = at(f, along);
        return <Pepperoni key={k} x={x} y={y} s={s} />;
      })}
      {highlight && <path d={wedgePath(cx, cy, r, i, n, gap)} fill="none" stroke={TEAL_DARK} strokeWidth={5} strokeLinejoin="round" />}
    </g>
  );
}

/** A whole, uncut pizza. */
export function WholePizza({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const spots: [number, number][] = [[-0.38, -0.42], [0.36, -0.3], [-0.2, 0.42], [0.45, 0.4], [0.05, -0.05], [-0.6, 0.08], [0.1, 0.65], [0.05, -0.68]];
  const crustW = r * 0.13;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={PIZZA.fill} stroke={PIZZA.edge} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={r - crustW / 2} fill="none" stroke={PIZZA.crust} strokeWidth={crustW} />
      {spots.map(([x, y], k) => <Pepperoni key={k} x={cx + x * r} y={cy + y * r} s={r * 0.1} />)}
    </g>
  );
}

/** Where a pizza was: a dashed plate outline. */
export function Plate({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <circle cx={cx} cy={cy} r={r + 4} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />;
}

/** A small fraction label, e.g. 1/4, drawn as a pill. */
export function FracTag({ x, y, n, d, color = INK, bg = "#fff", size = 18 }: {
  x: number; y: number; n: number | string; d: number | string; color?: string; bg?: string; size?: number;
}) {
  const w = size * 1.9;
  const h = size * 2.4;
  return (
    <g className="lb-pop">
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={size * 0.5} fill={bg} stroke="#dbe7e4" strokeWidth={2} />
      <text x={x} y={y - size * 0.22} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{n}</text>
      <line x1={x - size * 0.5} x2={x + size * 0.5} y1={y + size * 0.05} y2={y + size * 0.05} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <text x={x} y={y + size * 0.95} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{d}</text>
    </g>
  );
}

/** A chocolate bar cut into n pieces with `shaded` filled, as a small picture. */
export function Bar({ x, y, w, h, n, shaded }: { x: number; y: number; w: number; h: number; n: number; shaded: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + (i * w) / n} y={y} width={w / n} height={h} rx={3}
          fill={i < shaded ? "#7a4a2a" : "#fff"} stroke="#5a341c" strokeWidth={2.5} />
      ))}
    </g>
  );
}

/** A fraction as a small picture: pizzas for quarters, chocolate bars otherwise. */
export function MiniFraction({ x, y, n, d, size = 26 }: { x: number; y: number; n: number; d: number; size?: number }) {
  const wholes = Math.max(1, Math.ceil(n / d));
  const items: ReactNode[] = [];
  for (let w = 0; w < wholes; w++) {
    const shaded = Math.min(d, n - w * d);
    if (d === 4) {
      const cx = x + (w - (wholes - 1) / 2) * size * 2.2;
      items.push(
        <g key={w}>
          <circle cx={cx} cy={y} r={size} fill="#fff" stroke={PIZZA.edge} strokeWidth={2.5} />
          {Array.from({ length: shaded }, (_, i) => <Piece key={i} cx={cx} cy={y} r={size} i={i} n={4} gap={0} />)}
          <path d={`M ${cx} ${y - size} V ${y + size} M ${cx - size} ${y} H ${cx + size}`} stroke={PIZZA.edge} strokeWidth={2} />
        </g>,
      );
    } else {
      const bw = size * 2.6;
      const bx = x - bw / 2;
      items.push(<Bar key={w} x={bx} y={y - size * 1.1 + w * size * 1.15} w={bw} h={size * 0.95} n={d} shaded={shaded} />);
    }
  }
  return <g>{items}</g>;
}

export type Gesture =
  | { type: "tap"; at: [number, number] }
  | { type: "swipe" | "drag"; from: [number, number]; to: [number, number] };

/**
 * The hand that shows a gesture. It plays once each time `tick` changes
 * (as a step starts, and again when the child seems stuck).
 */
export function Hand({ gesture, tick }: { gesture: Gesture | null; tick: number }) {
  if (!gesture || tick === 0) return null;
  const from = gesture.type === "tap" ? gesture.at : gesture.from;
  const to = gesture.type === "tap" ? gesture.at : gesture.to;
  const style = {
    "--fx": `${from[0]}px`, "--fy": `${from[1]}px`, "--tx": `${to[0]}px`, "--ty": `${to[1]}px`,
  } as CSSProperties;
  return (
    <g key={tick} className={gesture.type === "tap" ? "lb-hand lb-hand-tap" : "lb-hand lb-hand-move"} style={style} pointerEvents="none">
      {gesture.type !== "tap" && (
        <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={TEAL_DARK} strokeWidth={4}
          strokeDasharray="2 10" strokeLinecap="round" className="lb-hand-trail" />
      )}
      <g className="lb-hand-body">
        <path transform="translate(-18 -4)"
          d="M18 4c3 0 5 2 5 5v18l3-1c3-1 5 0 6 2l1 2 3-1c3-1 5 1 6 3l1 2 2-1c3 0 5 2 5 5v8c0 9-7 16-16 16h-4c-6 0-11-3-14-8L6 36c-2-3 0-6 3-6 2 0 3 1 4 2l1 2V9c0-3 2-5 4-5z"
          fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** Pointer position in the stage's own coordinates. */
export function stagePoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }): [number, number] {
  const m = svg.getScreenCTM();
  if (!m) return [0, 0];
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return [p.x, p.y];
}
