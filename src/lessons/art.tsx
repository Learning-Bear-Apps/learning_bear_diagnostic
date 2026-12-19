// Drawing for the lessons: rotis, pieces, chocolate bars and the hand that
// shows each gesture. Everything is SVG in one coordinate system per stage
// (STAGE_W × STAGE_H), so a hand position or a drop zone is just a point.

import type { CSSProperties, ReactNode } from "react";

export const STAGE_W = 360;
export const STAGE_H = 440;

export const ROTI = { fill: "url(#lb-roti)", edge: "#c98d3f", spot: "#b87a33" };
export const INK = "#13221f";
export const TEAL = "#00b3a4";
export const TEAL_DARK = "#00897d";

export function StageDefs() {
  return (
    <defs>
      <radialGradient id="lb-roti" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stopColor="#f3cf92" />
        <stop offset="75%" stopColor="#e7b46c" />
        <stop offset="100%" stopColor="#d99f55" />
      </radialGradient>
    </defs>
  );
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Angles of piece i of n, starting at 12 o'clock, clockwise. */
export function pieceAngles(i: number, n: number): [number, number] {
  return [-90 + (360 * i) / n, -90 + (360 * (i + 1)) / n];
}

/** Path of piece i of n of a roti centred at (cx, cy), pushed out by `gap`. */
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

/** One piece of roti, with a couple of toasted spots. */
export function Piece({ cx, cy, r, i, n, gap = 3, style, className, onPointerDown, highlight }: {
  cx: number; cy: number; r: number; i: number; n: number; gap?: number;
  style?: CSSProperties; className?: string; highlight?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
}) {
  const [sx, sy] = piecePoint(cx, cy, r, i, n, 0.5);
  const [tx, ty] = piecePoint(cx, cy, r, i, n, 0.78);
  return (
    <g className={className} style={style} onPointerDown={onPointerDown}>
      <path d={wedgePath(cx, cy, r, i, n, gap)} fill={ROTI.fill} stroke={highlight ? TEAL_DARK : ROTI.edge}
        strokeWidth={highlight ? 5 : 3} strokeLinejoin="round" />
      {n > 1 && r > 24 && (
        <>
          <ellipse cx={sx} cy={sy} rx={r * 0.07} ry={r * 0.045} fill={ROTI.spot} opacity={0.5} />
          <ellipse cx={tx} cy={ty} rx={r * 0.05} ry={r * 0.035} fill={ROTI.spot} opacity={0.45} />
        </>
      )}
    </g>
  );
}

/** A whole, uncut roti. */
export function WholeRoti({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const spots: [number, number, number][] = [[-0.38, -0.47, 0.09], [0.4, -0.23, 0.06], [-0.23, 0.45, 0.1], [0.48, 0.5, 0.07], [0.08, -0.72, 0.05], [-0.68, 0.14, 0.055]];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={ROTI.fill} stroke={ROTI.edge} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={r * 0.88} fill="none" stroke="#dca35a" strokeWidth={2} opacity={0.6} />
      {spots.map(([x, y, s], k) => (
        <ellipse key={k} cx={cx + x * r} cy={cy + y * r} rx={s * r} ry={s * r * 0.62} fill={ROTI.spot} opacity={0.5} />
      ))}
    </g>
  );
}

/** Where a roti was: a dashed plate outline. */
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

/** A fraction as a small picture: rotis for quarters, chocolate bars otherwise. */
export function MiniFraction({ x, y, n, d, size = 26 }: { x: number; y: number; n: number; d: number; size?: number }) {
  const wholes = Math.max(1, Math.ceil(n / d));
  const items: ReactNode[] = [];
  for (let w = 0; w < wholes; w++) {
    const shaded = Math.min(d, n - w * d);
    if (d === 4) {
      const cx = x + (w - (wholes - 1) / 2) * size * 2.2;
      items.push(
        <g key={w}>
          <circle cx={cx} cy={y} r={size} fill="#fff" stroke={ROTI.edge} strokeWidth={2.5} />
          {Array.from({ length: shaded }, (_, i) => <Piece key={i} cx={cx} cy={y} r={size} i={i} n={4} gap={0} />)}
          <path d={`M ${cx} ${y - size} V ${y + size} M ${cx - size} ${y} H ${cx + size}`} stroke={ROTI.edge} strokeWidth={2} />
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
