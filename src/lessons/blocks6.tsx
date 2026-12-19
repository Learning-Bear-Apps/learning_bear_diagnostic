"use client";

// Touches new in lesson 6 (equal parts and part of the whole): a pizza cut
// into pieces of different sizes (pick a piece, lay the smallest on the
// biggest), judge which shapes are cut fairly, shade a chocolate bar and count
// every piece. Same four touches as lessons 1–3; each block calls api.done().

import { useRef, useState } from "react";
import { FracTag, Hand, INK, PIZZA, TEAL, TEAL_DARK, stagePoint, type Gesture } from "./art";
import { Stage } from "./blocks";
import { CHOC, CHOC_EDGE } from "./blocks2";
import type { StepApi } from "./types";

const rad = (deg: number) => (deg * Math.PI) / 180;
const BAD = "#c43c2f";

/** Point at `f` of the radius, at angle `deg` (0 = 3 o'clock, clockwise). */
function at(cx: number, cy: number, r: number, deg: number, f = 0.55): [number, number] {
  return [cx + Math.cos(rad(deg)) * r * f, cy + Math.sin(rad(deg)) * r * f];
}

function wedge(cx: number, cy: number, r: number, a0: number, a1: number, gap: number): string {
  const mid = rad((a0 + a1) / 2);
  const ox = cx + Math.cos(mid) * gap;
  const oy = cy + Math.sin(mid) * gap;
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${ox} ${oy} L ${ox + r * Math.cos(rad(a0))} ${oy + r * Math.sin(rad(a0))} A ${r} ${r} 0 ${large} 1 ${ox + r * Math.cos(rad(a1))} ${oy + r * Math.sin(rad(a1))} Z`;
}

/** One slice of pizza between two angles (degrees, clockwise from 3 o'clock): any size. */
export function Slice({ cx, cy, r, a0, a1, gap = 4, highlight, className }: {
  cx: number; cy: number; r: number; a0: number; a1: number; gap?: number; highlight?: boolean; className?: string;
}) {
  const span = a1 - a0;
  const mid = rad((a0 + a1) / 2);
  const ox = cx + Math.cos(mid) * gap;
  const oy = cy + Math.sin(mid) * gap;
  const crustW = Math.max(3, r * 0.13);
  const rr = r - crustW / 2;
  const large = span > 180 ? 1 : 0;
  const crust = `M ${ox + rr * Math.cos(rad(a0))} ${oy + rr * Math.sin(rad(a0))} A ${rr} ${rr} 0 ${large} 1 ${ox + rr * Math.cos(rad(a1))} ${oy + rr * Math.sin(rad(a1))}`;
  // Pepperoni: one per ~45°, spread across the slice.
  const count = Math.max(1, Math.round(span / 45));
  const s = r * 0.1;
  return (
    <g className={className}>
      <path d={wedge(cx, cy, r, a0, a1, gap)} fill={PIZZA.fill} stroke={PIZZA.edge} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={crust} fill="none" stroke={PIZZA.crust} strokeWidth={crustW} strokeLinecap="round" />
      {r > 24 && Array.from({ length: count }, (_, k) => {
        const a = a0 + (span * (k + 0.5)) / count;
        const f = count === 1 ? 0.6 : k % 2 ? 0.45 : 0.68;
        const [x, y] = [ox + Math.cos(rad(a)) * r * f, oy + Math.sin(rad(a)) * r * f];
        return <circle key={k} cx={x} cy={y} r={s} fill={PIZZA.pepperoni} />;
      })}
      {highlight && <path d={wedge(cx, cy, r, a0, a1, gap)} fill="none" stroke={TEAL_DARK} strokeWidth={5} strokeLinejoin="round" />}
    </g>
  );
}

/** Cut angles (degrees) from 12 o'clock round: Sam's unfair cut into four, and into three. */
export const UNFAIR4 = [-90, 75, 175, 238, 270];
export const UNFAIR3 = [-90, 90, 180, 270];
const equalCuts = (n: number) => Array.from({ length: n + 1 }, (_, k) => -90 + (360 * k) / n);

/** A pizza cut at the given angles (first to last going round once). */
export function CutAt({ cx, cy, r, cuts, gap = 4, highlight, hide }: {
  cx: number; cy: number; r: number; cuts: number[]; gap?: number; highlight?: number; hide?: number;
}) {
  return (
    <g>
      {cuts.slice(0, -1).map((a0, k) => (k === hide ? null
        : <Slice key={k} cx={cx} cy={cy} r={r} a0={a0} a1={cuts[k + 1]} gap={gap} highlight={highlight === k} />))}
    </g>
  );
}

// ---- 2.1: which piece would you take? ----------------------------------------------

const UP = { cx: 180, cy: 190, r: 140 };
/** Which of UNFAIR4's pieces is biggest and smallest. */
const BIG = 0;
const SMALL = 3;

export function PickPiece({ api, big, other }: { api: StepApi; big: string; other: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { cx, cy, r } = UP;
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    api.sound("pop");
    api.answered({ piece: k, biggest: k === BIG });
    void api.cue(k === BIG ? big : other).then(() => api.done({ piece: k }));
  };
  return (
    <Stage height={380}>
      <circle cx={cx} cy={cy} r={r + 6} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
      {UNFAIR4.slice(0, -1).map((a0, k) => (
        <g key={k} onPointerDown={() => pick(k)} style={{ cursor: "pointer" }}>
          <Slice cx={cx} cy={cy} r={r} a0={a0} a1={UNFAIR4[k + 1]} gap={picked === k ? 18 : 5} highlight={picked === k || (picked !== null && k === BIG)} />
        </g>
      ))}
      <Hand gesture={picked !== null ? null : { type: "tap", at: at(cx, cy, r, 110, 0.55) }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 2.2: lay the smallest piece on the biggest --------------------------------------

export function SmallOnBig({ api, cue }: { api: StepApi; cue: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  const [drag, setDrag] = useState<{ dx: number; dy: number; moved: boolean } | null>(null);
  const start = useRef<[number, number]>([0, 0]);
  const { cx, cy, r } = UP;
  const [s0, s1] = [UNFAIR4[SMALL], UNFAIR4[SMALL + 1]];
  const [b0, b1] = [UNFAIR4[BIG], UNFAIR4[BIG + 1]];
  const grab = at(cx, cy, r, (s0 + s1) / 2, 0.6);
  const target = at(cx, cy, r, (b0 + b1) / 2, 0.55);

  const land = () => {
    if (on) return;
    setOn(true);
    api.sound("click");
    void api.cue(cue).then(() => api.done());
  };
  const down = (e: React.PointerEvent) => {
    if (on || !svg.current) return;
    svg.current.setPointerCapture(e.pointerId);
    start.current = stagePoint(svg.current, e);
    setDrag({ dx: 0, dy: 0, moved: false });
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const [x, y] = stagePoint(svg.current, e);
    const dx = x - start.current[0];
    const dy = y - start.current[1];
    setDrag({ dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 14 });
  };
  const up = () => {
    if (!drag) return;
    const [x, y] = [grab[0] + drag.dx, grab[1] + drag.dy];
    setDrag(null);
    // Dropped over the big piece (or just tapped, for children who can't drag yet).
    const deg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
    const overBig = deg > b0 - 15 && deg < b1 + 15 && Math.hypot(x - cx, y - cy) < r + 40;
    if (overBig || !drag.moved) land();
  };

  const ox = drag?.dx ?? 0;
  const oy = drag?.dy ?? 0;
  const gesture: Gesture | null = on || drag ? null : { type: "drag", from: grab, to: target };
  return (
    <Stage height={380} svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      <circle cx={cx} cy={cy} r={r + 6} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />
      <CutAt cx={cx} cy={cy} r={r} cuts={UNFAIR4} gap={5} hide={SMALL} />
      {on ? (
        <g className="lb-pop">
          <path d={wedge(cx, cy, r, b0, b0 + (s1 - s0), 5)} fill={TEAL} opacity={0.25} />
          <Slice cx={cx} cy={cy} r={r} a0={b0} a1={b0 + (s1 - s0)} gap={5} highlight />
          <path d={wedge(cx, cy, r, b0 + (s1 - s0), b1, 5)} fill="none" stroke={BAD} strokeWidth={4} strokeDasharray="8 7" strokeLinejoin="round" />
          <g className="lb-burst">
            <rect x={236} y={2} width={116} height={30} rx={15} fill={BAD} />
            <text x={294} y={22} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">TOO SMALL!</text>
          </g>
        </g>
      ) : (
        <g onPointerDown={down} style={{ cursor: "grab" }} className={drag ? undefined : "lb-lift"}>
          <Slice cx={cx + ox} cy={cy + oy} r={r} a0={s0} a1={s1} gap={drag ? 0 : 5} highlight={!!drag} />
        </g>
      )}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 4.1: tap every shape that's cut fairly ---------------------------------------

type Shape = { kind: "pizza"; cuts: number[] } | { kind: "bar"; widths: number[] };
const pieces = (s: Shape) => (s.kind === "pizza" ? s.cuts.length - 1 : s.widths.length);
const isFair = (s: Shape) => s.kind === "pizza"
  ? s.cuts.slice(1).every((a, k) => Math.abs(a - s.cuts[k] - 360 / (s.cuts.length - 1)) < 0.5)
  : s.widths.every((w) => w === s.widths[0]);

const JUDGE: Shape[] = [
  { kind: "pizza", cuts: UNFAIR4 },
  { kind: "bar", widths: [1, 1, 1, 1] },
  { kind: "pizza", cuts: equalCuts(3) },
  { kind: "bar", widths: [2, 1, 3] },
  { kind: "pizza", cuts: equalCuts(6) },
  { kind: "pizza", cuts: UNFAIR3 },
];
const cell = (k: number): [number, number] => [62 + (k % 3) * 118, 92 + Math.floor(k / 3) * 178];

/** A chocolate bar cut into pieces of the given relative widths; `dark` pieces are chocolate. */
export function WidthBar({ x, y, w, h, widths, dark = () => true, gap = 4 }: {
  x: number; y: number; w: number; h: number; widths: number[]; dark?: (k: number) => boolean; gap?: number;
}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, k) => x + (widths.slice(0, k).reduce((a, b) => a + b, 0) / total) * w);
  return (
    <g>
      {widths.map((pw, k) => (
        <rect key={k} x={lefts[k] + gap / 2} y={y} width={(pw / total) * w - gap} height={h} rx={4}
          fill={dark(k) ? CHOC : "#fff"} stroke={CHOC_EDGE} strokeWidth={2.5} />
      ))}
    </g>
  );
}

function ShapePic({ s, cx, cy }: { s: Shape; cx: number; cy: number }) {
  return s.kind === "pizza"
    ? <CutAt cx={cx} cy={cy} r={46} cuts={s.cuts} gap={2.5} />
    : <WidthBar x={cx - 50} y={cy - 25} w={100} h={50} widths={s.widths} />;
}

export function FairJudge({ api, yes, no }: { api: StepApi; yes: string; no: string }) {
  const [found, setFound] = useState<boolean[]>(() => JUDGE.map(() => false));
  const foundNow = useRef(found);
  const [wrong, setWrong] = useState<number | null>(null);
  const [crossed, setCrossed] = useState<boolean[]>(() => JUDGE.map(() => false));
  const doneOnce = useRef(false);
  const fairCount = JUDGE.filter(isFair).length;

  const tap = (k: number) => {
    if (doneOnce.current || foundNow.current[k]) return;
    const fair = isFair(JUDGE[k]);
    api.answered({ card: k, fair });
    if (fair) {
      const next = foundNow.current.map((v, j) => v || j === k);
      foundNow.current = next;
      setFound(next);
      if (next.filter(Boolean).length === fairCount) {
        doneOnce.current = true;
        api.sound("chime");
        setTimeout(() => { api.sound("cheer"); api.done(); }, 700);
      } else {
        api.sound("chime");
        void api.cue(yes);
      }
    } else {
      api.sound("nope");
      setWrong(k);
      setCrossed((c) => c.map((v, j) => v || j === k));
      setTimeout(() => setWrong((w) => (w === k ? null : w)), 600);
      void api.cue(no);
    }
  };

  const nextFair = JUDGE.findIndex((s, k) => isFair(s) && !found[k]);
  return (
    <Stage height={370}>
      {JUDGE.map((s, k) => {
        const [x, y] = cell(k);
        const ok = found[k];
        const bad = crossed[k];
        return (
          <g key={k} onPointerDown={() => tap(k)} style={{ cursor: "pointer" }} className={wrong === k ? "lb-shake" : undefined}>
            <rect x={x - 54} y={y - 74} width={108} height={160} rx={18}
              fill={ok ? "var(--lb-teal-soft)" : "#fff"} stroke={ok ? TEAL : bad ? BAD : "#dbe7e4"} strokeWidth={ok || bad ? 3 : 2} />
            <ShapePic s={s} cx={x} cy={y - 18} />
            {ok && <FracTag x={x} y={y + 54} n={1} d={pieces(s)} size={16} color={TEAL_DARK} />}
            {bad && !ok && (
              <g className="lb-pop">
                <path d={`M ${x - 12} ${y + 42} l 24 24 M ${x + 12} ${y + 42} l -24 24`} stroke={BAD} strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
      <Hand gesture={nextFair < 0 ? null : { type: "tap", at: [cell(nextFair)[0], cell(nextFair)[1] - 18] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 5.1, 5.2: a bar of five; make two dark, then count every piece -------------------

const BAR5 = { x: 20, y: 60, w: 320, h: 120 };
const N5 = 5;
const pieceX = (k: number) => BAR5.x + (k + 0.5) * (BAR5.w / N5);

/** The pieces the child made dark in 5.1 (1 and 3 if not known). */
export function darkFive(memory: StepApi["memory"]): (k: number) => boolean {
  const s = typeof memory.dark5 === "string" ? memory.dark5 : "1,3";
  const set = new Set(s.split(",").map(Number));
  return (k) => set.has(k);
}

export function FiveBar({ dark, numbers, y = BAR5.y }: { dark: (k: number) => boolean; numbers?: (number | null)[]; y?: number }) {
  return (
    <g>
      <WidthBar x={BAR5.x} y={y} w={BAR5.w} h={BAR5.h} widths={[1, 1, 1, 1, 1]} dark={dark} gap={6} />
      {numbers?.map((v, k) => v === null ? null : (
        <g key={k} className="lb-pop">
          <circle cx={pieceX(k)} cy={y + BAR5.h / 2} r={20} fill={TEAL_DARK} />
          <text x={pieceX(k)} y={y + BAR5.h / 2 + 8} textAnchor="middle" fontSize={22} fontWeight={900} fill="#fff">{v}</text>
        </g>
      ))}
    </g>
  );
}

export function ShadeFive({ api, target = 2 }: { api: StepApi; target?: number }) {
  const [dark, setDarkState] = useState<boolean[]>(() => Array.from({ length: N5 }, () => false));
  const darkNow = useRef(dark);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const doneOnce = useRef(false);
  const tap = (k: number) => {
    if (doneOnce.current) return;
    const next = darkNow.current.map((v, j) => (j === k ? !v : v));
    darkNow.current = next;
    setDarkState(next);
    api.sound(next[k] ? "pop" : "click");
    clearTimeout(settle.current);
    if (next.filter(Boolean).length === target) {
      settle.current = setTimeout(() => {
        doneOnce.current = true;
        api.remember("dark5", next.map((v, j) => (v ? j : -1)).filter((j) => j >= 0).join(","));
        api.sound("chime");
        api.done();
      }, 700);
    }
  };
  const count = dark.filter(Boolean).length;
  const firstLight = dark.findIndex((v) => !v);
  return (
    <Stage height={260}>
      <FiveBar dark={(k) => dark[k]} />
      {Array.from({ length: N5 }, (_, k) => (
        <rect key={k} x={BAR5.x + k * (BAR5.w / N5)} y={BAR5.y} width={BAR5.w / N5} height={BAR5.h} fill="transparent"
          onPointerDown={() => tap(k)} style={{ cursor: "pointer" }} />
      ))}
      <text x={180} y={230} textAnchor="middle" fontSize={20} fontWeight={900} fill={count === target ? TEAL_DARK : INK}>{count} dark</text>
      <Hand gesture={count >= target || firstLight < 0 ? null : { type: "tap", at: [pieceX(firstLight), BAR5.y + BAR5.h / 2] }} tick={api.hintTick} />
    </Stage>
  );
}

export function CountFive({ api, cues }: { api: StepApi; cues: string[] }) {
  const dark = darkFive(api.memory);
  const [numbers, setNumbers] = useState<(number | null)[]>(() => Array.from({ length: N5 }, () => null));
  const counted = useRef(0);
  const tap = (k: number) => {
    if (numbers[k] !== null || counted.current >= N5) return;
    counted.current += 1;
    const c = counted.current;
    setNumbers((ns) => ns.map((v, j) => (j === k ? c : v)));
    if (c === N5) {
      api.sound("chime");
      void api.cue(cues[c - 1]).then(() => api.done());
    } else {
      api.sound("pop");
      void api.cue(cues[c - 1]);
    }
  };
  const next = numbers.findIndex((v) => v === null);
  const all = next < 0;
  return (
    <Stage height={260}>
      <FiveBar dark={dark} numbers={numbers} />
      {Array.from({ length: N5 }, (_, k) => (
        <rect key={k} x={BAR5.x + k * (BAR5.w / N5)} y={BAR5.y} width={BAR5.w / N5} height={BAR5.h} fill="transparent"
          onPointerDown={() => tap(k)} style={{ cursor: "pointer" }} />
      ))}
      {all && <text className="lb-pop" x={180} y={230} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>5 pieces in all</text>}
      <Hand gesture={all ? null : { type: "tap", at: [pieceX(next), BAR5.y + BAR5.h / 2] }} tick={api.hintTick} />
    </Stage>
  );
}
