"use client";

// Touches new in lesson 8 (fractions of a quantity): share twelve laddoos onto
// three plates, take plates for a third or two thirds, take one group of a
// pizza in eight slices, take three quarters of a clock. The same touches as
// lessons 1–6 (drag and snap, tap); each block calls api.done().

import { useRef, useState } from "react";
import { Hand, INK, Piece, TEAL, TEAL_DARK, stagePoint, type Gesture } from "./art";
import { Stage } from "./blocks";
import type { StepApi } from "./types";

const rad = (deg: number) => (deg * Math.PI) / 180;

// ---- pictures ------------------------------------------------------------------

/** A laddoo: a round orange sweet with little dots. */
export function Laddoo({ x, y, r = 15 }: { x: number; y: number; r?: number }) {
  const dots: [number, number][] = [[-0.35, 0.1], [0.3, -0.25], [0.15, 0.4], [-0.1, -0.45], [0.5, 0.2], [-0.45, -0.3]];
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#f5a524" stroke="#c4760f" strokeWidth={2} />
      {dots.map(([dx, dy], k) => <circle key={k} cx={x + dx * r} cy={y + dy * r} r={r * 0.1} fill="#d4820f" />)}
      <circle cx={x - r * 0.38} cy={y - r * 0.4} r={r * 0.22} fill="#ffd98a" opacity={0.8} />
    </g>
  );
}

const MARBLE = ["#118ab2", "#ef476f", "#06a77d", "#7b5ea7", "#f08a24"];

/** A glass marble. */
export function Marble({ x, y, r = 14, k = 0 }: { x: number; y: number; r?: number; k?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={MARBLE[k % MARBLE.length]} stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#fff" opacity={0.7} />
    </g>
  );
}

/** A round plate. */
export function Plate8({ cx, cy, r, glow }: { cx: number; cy: number; r: number; glow?: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={glow ? "var(--lb-teal-soft)" : "#fff"} stroke={glow ? TEAL : "#c9d8d4"} strokeWidth={glow ? 4 : 3} />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="none" stroke="#e3ecea" strokeWidth={2} />
    </g>
  );
}

/** Where laddoo `s` (0–3) sits on a plate. */
const slot = (cx: number, cy: number, s: number, d = 17): [number, number] => [cx + (s % 2 ? d : -d), cy + (s < 2 ? -d : d)];

/** A stacked fraction in big digits, e.g. 2 over 3. */
export function BigFrac({ x, y, n, d, size = 44, color = INK }: { x: number; y: number; n: number | string; d: number | string; size?: number; color?: string }) {
  return (
    <g>
      <text x={x} y={y - size * 0.18} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{n}</text>
      <rect x={x - size * 0.5} y={y - 3} width={size} height={6} rx={3} fill={color} />
      <text x={x} y={y + size * 0.92} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{d}</text>
    </g>
  );
}

/** "2/3 of 12 = 8", as big digits. `rest` is what follows the fraction. */
export function OfLine({ y, n, d, rest, color = INK }: { y: number; n: number; d: number; rest: string; color?: string }) {
  return (
    <g className="lb-pop">
      <BigFrac x={120} y={y} n={n} d={d} size={40} color={color} />
      <text x={150} y={y + 14} fontSize={36} fontWeight={900} fill={INK}>{rest}</text>
    </g>
  );
}

// ---- three plates of laddoos ------------------------------------------------------

const PLATE_X = [62, 180, 298];
const PLATE_R = 54;

/** Three plates of four laddoos; `taken` plates are lifted and ringed in teal. */
export function Plates({ cy, taken = [], tags }: { cy: number; taken?: number[]; tags?: boolean }) {
  return (
    <g>
      {PLATE_X.map((cx, p) => {
        const on = taken.includes(p);
        const y = on ? cy - 14 : cy;
        return (
          <g key={p}>
            <Plate8 cx={cx} cy={y} r={PLATE_R} glow={on} />
            {[0, 1, 2, 3].map((s) => { const [x, yy] = slot(cx, y, s); return <Laddoo key={s} x={x} y={yy} />; })}
            {tags && <text x={cx} y={y + PLATE_R + 26} textAnchor="middle" fontSize={18} fontWeight={900} fill={on ? TEAL_DARK : "#4d605c"}>4</text>}
          </g>
        );
      })}
    </g>
  );
}

/** Which plates a step took (from memory), e.g. "1" or "0,2". */
export function takenFrom(memory: StepApi["memory"], key: string, fallback: number[]): number[] {
  const v = memory[key];
  return typeof v === "string" && v ? v.split(",").map(Number) : fallback;
}

// ---- 2.1: share twelve laddoos onto three plates ------------------------------------

const PILE = Array.from({ length: 12 }, (_, k): [number, number] => [45 + (k % 6) * 54, 48 + Math.floor(k / 6) * 50]);
const SHARE_Y = 262;

export function ShareLaddoos({ api, fair, done: doneLine }: { api: StepApi; fair: string; done: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [plates, setPlates] = useState<number[][]>([[], [], []]);
  const platesNow = useRef(plates);
  const [drag, setDrag] = useState<{ k: number; dx: number; dy: number; moved: boolean } | null>(null);
  const start = useRef<[number, number]>([0, 0]);
  const [shake, setShake] = useState<number | null>(null);
  const doneOnce = useRef(false);

  const counts = plates.map((p) => p.length);
  const onPlate = new Set(plates.flat());
  const fewest = (ps: number[][]) => {
    const c = ps.map((p) => p.length);
    return c.indexOf(Math.min(...c));
  };

  const place = (k: number, p: number) => {
    const ps = platesNow.current;
    const min = Math.min(...ps.map((x) => x.length));
    if (ps[p].length > min) {
      // Keep it fair: this plate is ahead.
      api.sound("pop");
      setShake(p);
      setTimeout(() => setShake((s) => (s === p ? null : s)), 450);
      void api.cue(fair);
      return;
    }
    const next = ps.map((x, j) => (j === p ? [...x, k] : x));
    platesNow.current = next;
    setPlates(next);
    if (next.flat().length === 12) {
      doneOnce.current = true;
      api.sound("chime");
      void api.cue(doneLine).then(() => api.done());
    } else api.sound("click");
  };

  const down = (k: number) => (e: React.PointerEvent) => {
    if (doneOnce.current || !svg.current) return;
    svg.current.setPointerCapture(e.pointerId);
    start.current = stagePoint(svg.current, e);
    setDrag({ k, dx: 0, dy: 0, moved: false });
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const [x, y] = stagePoint(svg.current, e);
    const dx = x - start.current[0];
    const dy = y - start.current[1];
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 12 });
  };
  const up = () => {
    if (!drag) return;
    const { k, dx, dy, moved } = drag;
    setDrag(null);
    if (!moved) { place(k, fewest(platesNow.current)); return; } // a tap deals it to the next plate
    const [x, y] = [PILE[k][0] + dx, PILE[k][1] + dy];
    const p = PLATE_X.findIndex((cx) => Math.hypot(x - cx, y - SHARE_Y) < PLATE_R + 26);
    if (p >= 0) place(k, p);
  };

  const nextK = PILE.findIndex((_, k) => !onPlate.has(k));
  const gesture: Gesture | null = drag || nextK < 0 ? null : { type: "drag", from: PILE[nextK], to: [PLATE_X[fewest(plates)], SHARE_Y] };
  return (
    <Stage height={360} svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      <rect x={14} y={18} width={332} height={110} rx={20} fill="#fff7e6" stroke="#f1d9a8" strokeWidth={2} />
      {PLATE_X.map((cx, p) => (
        <g key={p} className={shake === p ? "lb-shake" : undefined}>
          <Plate8 cx={cx} cy={SHARE_Y} r={PLATE_R} glow={counts.every((c) => c === 4)} />
          {plates[p].map((k, s) => { const [x, y] = slot(cx, SHARE_Y, s); return <g key={k} className="lb-pop"><Laddoo x={x} y={y} /></g>; })}
          <text x={cx} y={SHARE_Y + PLATE_R + 28} textAnchor="middle" fontSize={20} fontWeight={900} fill={counts[p] === 4 ? TEAL_DARK : INK}>{counts[p]}</text>
        </g>
      ))}
      {PILE.map(([x, y], k) => {
        if (onPlate.has(k)) return null;
        const d = drag?.k === k ? drag : null;
        return (
          <g key={k} onPointerDown={down(k)} style={{ cursor: "grab" }}>
            <circle cx={x + (d?.dx ?? 0)} cy={y + (d?.dy ?? 0)} r={24} fill="transparent" />
            <Laddoo x={x + (d?.dx ?? 0)} y={y + (d?.dy ?? 0)} r={d ? 18 : 16} />
          </g>
        );
      })}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 3.1, 4.1: tap plates to take a third, or two thirds ------------------------------

export function TakePlates({ api, target, cue, remember, who }: { api: StepApi; target: number; cue: string; remember: string; who: string }) {
  const [taken, setTaken] = useState<number[]>([]);
  const takenNow = useRef(taken);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const doneOnce = useRef(false);
  const CY = 130;
  const tap = (p: number) => {
    if (doneOnce.current) return;
    const cur = takenNow.current;
    let next: number[];
    if (cur.includes(p)) next = cur.filter((x) => x !== p);
    else if (target === 1) next = [p];
    else next = [...cur, p];
    takenNow.current = next;
    setTaken(next);
    api.sound(next.includes(p) ? "pop" : "click");
    clearTimeout(settle.current);
    if (next.length === target) {
      settle.current = setTimeout(() => {
        doneOnce.current = true;
        api.remember(remember, [...next].sort().join(","));
        api.answered({ plates: next.length });
        api.sound("chime");
        void api.cue(cue).then(() => api.done());
      }, target === 1 ? 300 : 700);
    }
  };
  const k = taken.length;
  const nextP = PLATE_X.findIndex((_, p) => !taken.includes(p));
  return (
    <Stage height={330}>
      <Plates cy={CY} taken={taken} tags />
      {taken.map((p) => <text key={p} className="lb-pop" x={PLATE_X[p]} y={50} textAnchor="middle" fontSize={17} fontWeight={900} fill={TEAL_DARK}>{who}</text>)}
      {PLATE_X.map((cx, p) => (
        <circle key={p} cx={cx} cy={CY} r={PLATE_R + 12} fill="transparent" onPointerDown={() => tap(p)} style={{ cursor: "pointer" }} />
      ))}
      <text x={180} y={262} textAnchor="middle" fontSize={20} fontWeight={800} fill="#4d605c">{k} of 3 plates</text>
      <text x={180} y={304} textAnchor="middle" fontSize={30} fontWeight={900} fill={k === target ? TEAL_DARK : INK}>{k * 4} laddoos</text>
      <Hand gesture={k >= target || nextP < 0 ? null : { type: "tap", at: [PLATE_X[nextP], CY] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 5.1: a pizza in eight slices, four groups of two; take one group ----------------

const PZ = { cx: 180, cy: 165, r: 125 };

/** Eight slices in four groups of two; group `out` is pulled out and ringed. */
export function PizzaGroups({ cx = PZ.cx, cy = PZ.cy, r = PZ.r, out, onTap }: {
  cx?: number; cy?: number; r?: number; out?: number | null; onTap?: (q: number) => void;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 10} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
      {[0, 1, 2, 3].map((q) => {
        const mid = rad(-45 + 90 * q);
        const push = q === out ? r * 0.2 : r * 0.07;
        return (
          <g key={q} transform={`translate(${Math.cos(mid) * push} ${Math.sin(mid) * push})`}
            onPointerDown={onTap ? () => onTap(q) : undefined} style={onTap ? { cursor: "pointer" } : undefined}>
            <Piece cx={cx} cy={cy} r={r} i={2 * q} n={8} gap={1.5} highlight={q === out} />
            <Piece cx={cx} cy={cy} r={r} i={2 * q + 1} n={8} gap={1.5} highlight={q === out} />
          </g>
        );
      })}
    </g>
  );
}

export function TakeQuarter({ api, cue }: { api: StepApi; cue: string }) {
  const [out, setOut] = useState<number | null>(null);
  const tap = (q: number) => {
    if (out !== null) return;
    setOut(q);
    api.sound("pop");
    api.remember("quarter", q);
    void api.cue(cue).then(() => api.done());
  };
  const [hx, hy] = [PZ.cx + Math.cos(rad(-45)) * PZ.r * 0.55, PZ.cy + Math.sin(rad(-45)) * PZ.r * 0.55];
  return (
    <Stage height={330}>
      <PizzaGroups out={out} onTap={tap} />
      <Hand gesture={out !== null ? null : { type: "tap", at: [hx, hy] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 6.1: tap three quarters of an hour on a clock --------------------------------------

const CLK = { cx: 180, cy: 165, r: 130 };

function sector(cx: number, cy: number, r: number, q: number): string {
  const a0 = rad(-90 + 90 * q);
  const a1 = rad(90 * q);
  return `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
}
const sectorPoint = (q: number, f = 0.55): [number, number] => {
  const a = rad(-45 + 90 * q);
  return [CLK.cx + Math.cos(a) * CLK.r * f, CLK.cy + Math.sin(a) * CLK.r * f];
};

/** A clock face in four quarters of 15 minutes; `filled` quarters are teal. */
export function ClockFace({ filled }: { filled: boolean[] }) {
  const { cx, cy, r } = CLK;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 8} fill="#fff" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((q) => filled[q] && (
        <g key={q} className="lb-pop">
          <path d={sector(cx, cy, r, q)} fill={TEAL} opacity={0.35} />
          <text x={sectorPoint(q)[0]} y={sectorPoint(q)[1] + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>15 min</text>
        </g>
      ))}
      {Array.from({ length: 60 }, (_, m) => {
        const a = rad(-90 + m * 6);
        const long = m % 5 === 0;
        const r0 = r - (long ? 14 : 6);
        return <line key={m} x1={cx + r0 * Math.cos(a)} y1={cy + r0 * Math.sin(a)} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)}
          stroke={INK} strokeWidth={long ? 3 : 1.2} />;
      })}
      {[[12, 0], [3, 90], [6, 180], [9, 270]].map(([h, deg]) => {
        const a = rad(-90 + deg);
        return <text key={h} x={cx + (r - 32) * Math.cos(a)} y={cy + (r - 32) * Math.sin(a) + 9} textAnchor="middle" fontSize={24} fontWeight={900} fill={INK}>{h}</text>;
      })}
      {[0, 90, 180, 270].map((deg) => {
        // The quarter lines stop short of the numbers.
        const a = rad(-90 + deg);
        return <line key={deg} x1={cx} y1={cy} x2={cx + (r - 52) * Math.cos(a)} y2={cy + (r - 52) * Math.sin(a)} stroke={TEAL_DARK} strokeWidth={3} strokeDasharray="6 6" />;
      })}
      <circle cx={cx} cy={cy} r={7} fill={INK} />
    </g>
  );
}

export function ClockQuarters({ api, cues, target = 3 }: { api: StepApi; cues: string[]; target?: number }) {
  const [filled, setFilled] = useState<boolean[]>([false, false, false, false]);
  const count = useRef(0);
  const tap = (q: number) => {
    if (filled[q] || count.current >= target) return;
    count.current += 1;
    const c = count.current;
    setFilled((f) => f.map((v, j) => v || j === q));
    if (c === target) {
      api.sound("chime");
      void api.cue(cues[c - 1]).then(() => api.done());
    } else {
      api.sound("pop");
      void api.cue(cues[c - 1]);
    }
  };
  const k = filled.filter(Boolean).length;
  const nextQ = filled.findIndex((v) => !v);
  return (
    <Stage height={370}>
      <ClockFace filled={filled} />
      {[0, 1, 2, 3].map((q) => (
        <path key={q} d={sector(CLK.cx, CLK.cy, CLK.r, q)} fill="transparent" onPointerDown={() => tap(q)} style={{ cursor: "pointer" }} />
      ))}
      <text x={180} y={350} textAnchor="middle" fontSize={26} fontWeight={900} fill={k >= target ? TEAL_DARK : INK}>{k * 15} minutes</text>
      <Hand gesture={k >= target || nextQ < 0 ? null : { type: "tap", at: sectorPoint(nextQ) }} tick={api.hintTick} />
    </Stage>
  );
}
