"use client";

import { useRef } from "react";
import type { FactId, Mark } from "./tangents";

type Pt = { x: number; y: number };

const O: Pt = { x: 108, y: 122 };
const R = 78;
export const T_START: Pt = { x: 316, y: 112 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Keep T on the picture and clearly outside the circle. */
export function placeT(p: Pt): Pt {
  const x = clamp(p.x, 196, 334), y = clamp(p.y, 22, 222);
  const d = Math.hypot(x - O.x, y - O.y), min = R * 1.25;
  if (d >= min) return { x, y };
  return { x: O.x + ((x - O.x) / d) * min, y: O.y + ((y - O.y) / d) * min };
}

/** ∠PTQ in degrees. ∠OPQ is always half of it. */
export const angleAtT = (T: Pt) => (2 * Math.asin(R / Math.hypot(T.x - O.x, T.y - O.y)) * 180) / Math.PI;

const at = (c: Pt, angle: number, r: number): Pt => ({ x: c.x + r * Math.cos(angle), y: c.y + r * Math.sin(angle) });
const dir = (a: Pt, b: Pt) => Math.atan2(b.y - a.y, b.x - a.x);

/** An arc at v between the directions of a and b, the short way round. */
function arc(v: Pt, a: Pt, b: Pt, r: number, wedge = false) {
  const s = dir(v, a), e = dir(v, b);
  let turn = e - s;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  const p = at(v, s, r), q = at(v, e, r);
  const path = `A${r} ${r} 0 0 ${turn > 0 ? 1 : 0} ${q.x} ${q.y}`;
  return wedge ? `M${v.x} ${v.y}L${p.x} ${p.y}${path}Z` : `M${p.x} ${p.y}${path}`;
}

function square(v: Pt, a: Pt, b: Pt, s = 11) {
  const p = at(v, dir(v, a), s), q = at(v, dir(v, b), s);
  return `M${p.x} ${p.y}L${p.x + q.x - v.x} ${p.y + q.y - v.y}L${q.x} ${q.y}`;
}

/** Small strokes across the middle of a line: equal lengths get the same number. */
function Ticks({ a, b, n, big }: { a: Pt; b: Pt; n: 1 | 2; big?: boolean }) {
  const t = dir(a, b), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return (n === 1 ? [0] : big ? [-4, 4] : [-3, 3]).map((o) => {
    const c = at(mid, t, o), p = at(c, t + Math.PI / 2, big ? 11 : 6), q = at(c, t - Math.PI / 2, big ? 11 : 6);
    return <line key={o} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--lb-fg)" strokeWidth={big ? 4 : 2.2} strokeLinecap="round" className={big ? "" : "lb-fade"} />;
  });
}

const tri = (...p: Pt[]) => p.map(({ x, y }) => `${x},${y}`).join(" ");

const ORANGE = "#ff9d00", BLUE = "#1f66d0", PINK = "#d6247f";

/** What the voice is talking about, blinking. The two angles keep their own colours. */
function Blink({ marks, T, P, Q }: { marks: Mark[]; T: Pt; P: Pt; Q: Pt }) {
  const at: Record<string, Pt> = { O, P, Q, T };
  return <g className="lb-blink" pointerEvents="none">{marks.map((m) => {
    if (m === "=T" || m === "=O") {
      const v = m === "=T" ? T : O, n = m === "=T" ? 1 : 2;
      return <g key={m}><Ticks a={v} b={P} n={n} big /><Ticks a={v} b={Q} n={n} big /></g>;
    }
    const [a, b, c, d] = m.replace(/[∠△]/, "").split("").map((l) => at[l]);
    if (!c) return <line key={m} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={PINK} strokeWidth="6" strokeLinecap="round" />;
    if (!m.startsWith("∠")) return <polygon key={m} points={tri(...[a, b, c, d].filter(Boolean))} fill={PINK} fillOpacity=".14" stroke={PINK} strokeWidth="5" strokeLinejoin="round" />;
    if (m === "∠OPT" || m === "∠OQT") return <path key={m} d={`M${b.x} ${b.y}L${square(b, a, c, 20).slice(1)}Z`} fill={PINK} fillOpacity=".45" stroke={PINK} strokeWidth="3" strokeLinejoin="round" />;
    const colour = m === "∠PTQ" ? ORANGE : m === "∠OPQ" || m === "∠OQP" ? BLUE : PINK;
    return <path key={m} d={arc(b, a, c, m === "∠PTQ" ? 50 : 32, true)} fill={colour} fillOpacity=".8" stroke={colour} strokeWidth="3" strokeLinejoin="round" />;
  })}</g>;
}

export function Figure({ T, onMove, have, pulse, bisector, look = [], className = "" }: {
  T: Pt; onMove?: (p: Pt) => void; have: ReadonlySet<FactId>; pulse?: boolean; bisector?: boolean; look?: Mark[]; className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const phi = dir(O, T), open = Math.acos(R / Math.hypot(T.x - O.x, T.y - O.y));
  const P = at(O, phi - open, R), Q = at(O, phi + open, R);
  const lP = at(O, phi - open, R + 15), lQ = at(O, phi + open, R + 15), lT = at(T, phi, 17);

  const move = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!dragging.current || !m || !onMove) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    onMove(placeT(p));
  };
  const key = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!by || !onMove) return;
    e.preventDefault();
    onMove(placeT({ x: T.x + by[0], y: T.y + by[1] }));
  };

  return (
    <svg ref={svg} viewBox="0 0 360 244" className={className} role="group"
      aria-label="Circle with centre O. TP and TQ are tangents from T, touching at P and Q. PQ is joined.">
      <circle cx={O.x} cy={O.y} r={R} fill="white" stroke="var(--lb-line)" strokeWidth="2.5" />
      {have.has("s1") && <polygon points={tri(T, P, Q)} fill="#ffb020" fillOpacity=".12" className="lb-fade" />}
      {have.has("s2") && <polygon points={tri(O, P, Q)} fill="#3178d6" fillOpacity=".12" className="lb-fade" />}
      {have.has("k") && <polygon points={tri(O, P, T, Q)} fill="var(--lb-teal)" fillOpacity=".1" className="lb-fade" />}
      {!bisector && <>
        <path d={arc(T, P, Q, 46, true)} fill="#ffb020" opacity=".75" />
        <path d={arc(P, O, Q, 28, true)} fill="#3178d6" opacity=".7" />
      </>}
      <g stroke="var(--lb-line)" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d={`M${T.x} ${T.y}L${P.x} ${P.y}M${T.x} ${T.y}L${Q.x} ${Q.y}`} />
        <path d={`M${O.x} ${O.y}L${P.x} ${P.y}M${O.x} ${O.y}L${Q.x} ${Q.y}`} />
        {bisector ? <path d={`M${O.x} ${O.y}L${T.x} ${T.y}`} /> : <path d={`M${P.x} ${P.y}L${Q.x} ${Q.y}`} />}
      </g>
      {have.has("a") && <><Ticks a={T} b={P} n={1} /><Ticks a={T} b={Q} n={1} /></>}
      {have.has("i2") && <><Ticks a={O} b={P} n={2} /><Ticks a={O} b={Q} n={2} /></>}
      <g stroke="var(--lb-fg)" strokeWidth="2.2" fill="none">
        {have.has("p") && <path d={square(P, O, T)} className="lb-fade" />}
        {have.has("q") && <path d={square(Q, O, T)} className="lb-fade" />}
        {have.has("i1") && <><path d={arc(P, T, Q, 22)} className="lb-fade" /><path d={arc(Q, T, P, 22)} className="lb-fade" /></>}
        {have.has("i2") && [16, 20].map((r) => <path key={r} d={arc(P, O, Q, r) + arc(Q, O, P, r)} className="lb-fade" />)}
      </g>
      {look.length > 0 && <Blink key={look.join()} marks={look} T={T} P={P} Q={Q} />}
      {[O, P, Q].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3.6" fill="var(--lb-fg)" />)}
      <g fontSize="17" fontWeight="800" fill="var(--lb-fg)" textAnchor="middle" dominantBaseline="central">
        <text x={O.x - 14} y={O.y}>O</text>
        <text x={lP.x} y={lP.y}>P</text>
        <text x={lQ.x} y={lQ.y}>Q</text>
        {!onMove && <text x={lT.x} y={lT.y}>T</text>}
      </g>
      {!onMove ? <circle cx={T.x} cy={T.y} r="3.6" fill="var(--lb-fg)" /> : (
        <g role="slider" tabIndex={0} aria-label="Point T. Drag it, or use the arrow keys." aria-valuenow={Math.round(angleAtT(T))} aria-valuemin={30} aria-valuemax={110}
          aria-valuetext={`Angle PTQ is ${Math.round(angleAtT(T))} degrees`}
          className="cursor-grab outline-none focus-visible:[&>.ring]:opacity-100" style={{ touchAction: "none" }} onKeyDown={key}
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={move} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
          <circle cx={T.x} cy={T.y} r="30" fill="transparent" />
          <circle className="ring opacity-0" cx={T.x} cy={T.y} r="19" fill="none" stroke="var(--lb-fg)" strokeWidth="2" />
          {pulse && <circle cx={T.x} cy={T.y} r="21" fill="none" stroke="var(--lb-teal)" strokeWidth="3" className="lb-ring" />}
          <circle cx={T.x} cy={T.y} r="14" fill="var(--lb-teal-dark)" />
          <text x={T.x} y={T.y} fontSize="15" fontWeight="800" fill="white" textAnchor="middle" dominantBaseline="central">T</text>
        </g>
      )}
    </svg>
  );
}
