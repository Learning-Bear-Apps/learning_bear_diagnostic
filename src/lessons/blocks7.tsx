"use client";

// Touches new in lesson 7 (taking away fractions): eat pieces from a pizza
// cut into n, cut a chocolate bar's quarter into eighths, and eat eighths from
// another bar. Same touches as lessons 1–3; each block calls api.done() when
// finished.

import { useRef, useState } from "react";
import { FracTag, Hand, INK, PIZZA, Piece, TEAL, TEAL_DARK, piecePoint, stagePoint, wedgePath } from "./art";
import { Stage } from "./blocks";
import { CHOC, CHOC_EDGE } from "./blocks2";
import type { StepApi } from "./types";

// ---- pizza: eat pieces ---------------------------------------------------------------

/** The pieces eaten in an earlier step, kept under `key` (the last ones present if not known). */
export function eatenFrom(memory: StepApi["memory"], key: string, k: number, target: number): Set<number> {
  const s = memory[key];
  if (typeof s === "string" && s) return new Set(s.split(",").map(Number));
  return new Set(Array.from({ length: target }, (_, j) => k - 1 - j));
}

/** A pizza cut into n: pieces below k are there unless eaten; the rest are empty plate. */
export function LeftPizza({ cx, cy, r, n, k, eaten = new Set(), gap = 3 }: {
  cx: number; cy: number; r: number; n: number; k: number; eaten?: Set<number>; gap?: number;
}) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (i < k && !eaten.has(i)
        ? <Piece key={i} cx={cx} cy={cy} r={r} i={i} n={n} gap={gap} />
        : <path key={i} d={wedgePath(cx, cy, r, i, n, gap)} fill="#fff" stroke="#c9d8d4" strokeWidth={2.5} strokeDasharray={i < k ? "6 6" : undefined} strokeLinejoin="round" />))}
    </g>
  );
}

const EAT = { cx: 180, cy: 150, r: 125 };

/** Pizza cut into n with k pieces there; tap `target` pieces to eat them. Remembers which under `memKey`. */
export function EatSlices({ api, n, k, target, cues, memKey }: {
  api: StepApi; n: number; k: number; target: number; cues: string[]; memKey: string;
}) {
  const [eaten, setEaten] = useState<number[]>([]);
  const eatenNow = useRef<number[]>([]);
  const { cx, cy, r } = EAT;
  const tap = (i: number) => {
    if (eatenNow.current.length >= target || eatenNow.current.includes(i)) return;
    const next = [...eatenNow.current, i];
    eatenNow.current = next;
    setEaten(next);
    api.sound("munch");
    const cue = cues[next.length - 1];
    const finished = next.length >= target;
    if (finished) api.remember(memKey, next.join(","));
    const p = cue ? api.cue(cue) : Promise.resolve();
    if (finished) void p.then(() => setTimeout(() => api.done(), 300));
  };
  const set = new Set(eaten);
  const nextPiece = Array.from({ length: k }, (_, i) => i).find((i) => !set.has(i));
  const finished = eaten.length >= target;
  return (
    <Stage height={340}>
      <LeftPizza cx={cx} cy={cy} r={r} n={n} k={k} eaten={set} />
      {Array.from({ length: k }, (_, i) => (set.has(i) ? null : (
        <path key={`t${i}`} d={wedgePath(cx, cy, r, i, n, 3)} fill="transparent" onPointerDown={() => tap(i)} style={{ cursor: "pointer" }} />
      )))}
      {eaten.map((i) => {
        const [x, y] = piecePoint(cx, cy, r, i, n, 0.6);
        return <text key={`m${i}`} className="lb-burst" x={x} y={y + 6} textAnchor="middle" fontSize={15} fontWeight={900} fill={PIZZA.edge}>munch!</text>;
      })}
      <text x={130} y={318} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">eaten</text>
      <FracTag x={190} y={312} n={eaten.length} d={n} size={17} color={finished ? TEAL_DARK : INK} />
      <Hand gesture={finished || nextPiece === undefined ? null : { type: "tap", at: piecePoint(cx, cy, r, nextPiece, n, 0.55) }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- chocolate: seven eighths take away one quarter ----------------------------------------

const TOP = { x: 30, y: 44, w: 300, h: 110 };
const LOW = { x: 30, y: 212, w: 300, h: 100 };
const COLS = 4;
/** Cell k of a 4 × 2 bar: column k % 4, row k / 4. */
const cellXY = (b: typeof TOP, k: number): [number, number] => [b.x + (k % COLS) * (b.w / COLS), b.y + Math.floor(k / COLS) * (b.h / 2)];
/** Seven eighths: every cell but the last. */
const HAVE = 7;

/** The cells eaten from the top bar in 6.2 (6 and 5 if not known). */
export function barEaten(memory: StepApi["memory"]): Set<number> {
  const s = memory.barEaten;
  return new Set(typeof s === "string" && s ? s.split(",").map(Number) : [6, 5]);
}

function Cell({ b, k, dark, gap = 5, onTap }: { b: typeof TOP; k: number; dark: boolean; gap?: number; onTap?: () => void }) {
  const [x, y] = cellXY(b, k);
  const cw = b.w / COLS;
  const rh = b.h / 2;
  return (
    <rect x={x + gap / 2} y={y + gap / 2} width={cw - gap} height={rh - gap} rx={4}
      fill={dark ? CHOC : "#fff"} stroke={CHOC_EDGE} strokeWidth={2.5}
      onPointerDown={onTap} style={onTap ? { cursor: "pointer" } : undefined} />
  );
}

/** Both bars: the top one in eighths (seven dark, minus any eaten), the bottom one a quarter (cut into eighths or not). */
export function TakeBars({ cut, eaten = new Set(), labels = true, low = true, onTap }: {
  cut: boolean; eaten?: Set<number>; labels?: boolean; low?: boolean; onTap?: (k: number) => void;
}) {
  return (
    <g>
      {labels && (
        <>
          <text x={TOP.x} y={TOP.y - 12} fontSize={16} fontWeight={900} letterSpacing={1} fill="#4d605c">HAVE</text>
          {low && <text x={LOW.x} y={LOW.y - 12} fontSize={16} fontWeight={900} letterSpacing={1} fill="#4d605c">TAKE AWAY</text>}
          <text x={TOP.x + TOP.w} y={TOP.y - 12} textAnchor="end" fontSize={18} fontWeight={900} fill={INK}>{HAVE}/8</text>
          {low && <text x={LOW.x + LOW.w} y={LOW.y - 12} textAnchor="end" fontSize={18} fontWeight={900} fill={cut ? TEAL_DARK : INK}>{cut ? "2/8" : "1/4"}</text>}
        </>
      )}
      {Array.from({ length: 8 }, (_, k) => (
        <Cell key={`t${k}`} b={TOP} k={k} dark={k < HAVE && !eaten.has(k)}
          onTap={onTap && k < HAVE && !eaten.has(k) ? () => onTap(k) : undefined} />
      ))}
      {!low ? null : cut
        ? Array.from({ length: 8 }, (_, k) => <Cell key={`l${k}`} b={LOW} k={k} dark={k % COLS === 0} />)
        : Array.from({ length: COLS }, (_, c) => (
          <rect key={`l${c}`} x={LOW.x + c * (LOW.w / COLS)} y={LOW.y} width={LOW.w / COLS} height={LOW.h} rx={4}
            fill={c === 0 ? CHOC : "#fff"} stroke={CHOC_EDGE} strokeWidth={2.5} />
        ))}
    </g>
  );
}

/** 6.1: swipe across the bottom bar to cut its quarters into eighths. */
export function CutQuarterBar({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [cut, setCut] = useState(false);
  const midY = LOW.y + LOW.h / 2;
  const doCut = () => {
    if (cut) return;
    setCut(true);
    api.sound("crunch");
    setTimeout(() => api.done(), 700);
  };
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (cut || !svg.current) return;
    start.current = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (cut || !svg.current || !start.current) return;
    const [x0, y0] = start.current;
    const [x1, y1] = stagePoint(svg.current, e);
    start.current = null;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const nearLow = (y: number) => y > LOW.y - 30 && y < LOW.y + LOW.h + 40;
    // A swipe across the bottom bar; a tap on its dotted line also counts.
    if ((dx > LOW.w * 0.45 && dy < dx * 0.6 && nearLow((y0 + y1) / 2)) || (dx < 12 && dy < 12 && Math.abs(y1 - midY) < 30)) doCut();
  };
  return (
    <Stage height={340} svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      {cut ? <g className="lb-pop"><TakeBars cut /></g> : (
        <>
          <TakeBars cut={false} />
          <path d={`M ${LOW.x - 14} ${midY} H ${LOW.x + LOW.w + 14}`} stroke={TEAL} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          {[LOW.x - 14, LOW.x + LOW.w + 14].map((x, k) => <circle key={k} cx={x} cy={midY} r={7} fill={TEAL_DARK} />)}
        </>
      )}
      {cut && (
        <g className="lb-burst">
          <rect x={200} y={247} width={96} height={30} rx={15} fill="#00695f" />
          <text x={248} y={267} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={cut ? null : { type: "swipe", from: [LOW.x - 10, midY + 2], to: [LOW.x + LOW.w + 10, midY + 2] }} tick={api.hintTick} />
    </Stage>
  );
}

/** 6.2: tap two dark pieces of the top bar to eat them. */
export function EatFromBar({ api, cues }: { api: StepApi; cues: string[] }) {
  const [eaten, setEaten] = useState<number[]>([]);
  const eatenNow = useRef<number[]>([]);
  const target = 2;
  const tap = (k: number) => {
    if (eatenNow.current.length >= target || eatenNow.current.includes(k)) return;
    const next = [...eatenNow.current, k];
    eatenNow.current = next;
    setEaten(next);
    api.sound("munch");
    const finished = next.length >= target;
    if (finished) api.remember("barEaten", next.join(","));
    const p = cues[next.length - 1] ? api.cue(cues[next.length - 1]) : Promise.resolve();
    if (finished) void p.then(() => setTimeout(() => api.done(), 300));
  };
  const set = new Set(eaten);
  const finished = eaten.length >= target;
  const nextCell = Array.from({ length: HAVE }, (_, k) => HAVE - 1 - k).find((k) => !set.has(k));
  const at = (k: number): [number, number] => {
    const [x, y] = cellXY(TOP, k);
    return [x + TOP.w / COLS / 2, y + TOP.h / 4];
  };
  return (
    <Stage height={340}>
      <TakeBars cut eaten={set} onTap={finished ? undefined : tap} />
      {eaten.map((k) => (
        <text key={k} className="lb-burst" x={at(k)[0]} y={at(k)[1] + 6} textAnchor="middle" fontSize={15} fontWeight={900} fill={CHOC_EDGE}>munch!</text>
      ))}
      <Hand gesture={finished || nextCell === undefined ? null : { type: "tap", at: at(nextCell) }} tick={api.hintTick} />
    </Stage>
  );
}
