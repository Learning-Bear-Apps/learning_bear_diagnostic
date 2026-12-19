"use client";

// Touches new in lesson 3 (adding fractions): put a half and a quarter on an
// empty plate, cut the half so the pieces match, and cut a bar of thirds into
// sixths next to a bar of sixths. Each block calls api.done() when finished.

import { useRef, useState } from "react";
import { FracTag, Hand, Piece, TEAL, TEAL_DARK, stagePoint, type Gesture } from "./art";
import { Stage } from "./blocks";
import { GridBar } from "./blocks2";
import type { StepApi } from "./types";

/** The empty plate: a dashed whole pizza. */
const P = { cx: 180, cy: 150, r: 120 };

function EmptyPizza({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <circle cx={cx} cy={cy} r={r + 5} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />;
}

/** Maya's plate: the half (right) and the quarter (bottom left), or after the cut three quarters. */
export function MayaPlate({ cut, tags = true, className }: { cut?: boolean; tags?: boolean; className?: string }) {
  const { cx, cy, r } = P;
  return (
    <g className={className}>
      <EmptyPizza cx={cx} cy={cy} r={r} />
      {cut ? (
        <>
          <Piece cx={cx} cy={cy} r={r} i={0} n={4} gap={4} />
          <Piece cx={cx} cy={cy} r={r} i={1} n={4} gap={4} />
        </>
      ) : <Piece cx={cx} cy={cy} r={r} i={0} n={2} gap={4} />}
      <Piece cx={cx} cy={cy} r={r} i={2} n={4} gap={4} />
      {tags && (cut ? (
        <>
          <FracTag x={cx + r * 0.42} y={cy - r * 0.42} n={1} d={4} size={15} />
          <FracTag x={cx + r * 0.42} y={cy + r * 0.42} n={1} d={4} size={15} />
        </>
      ) : <FracTag x={cx + r * 0.5} y={cy - r * 0.35} n={1} d={2} size={15} />)}
      {tags && <FracTag x={cx - r * 0.42} y={cy + r * 0.42} n={1} d={4} size={15} />}
    </g>
  );
}

// ---- 2.1: drag a half and a quarter onto the empty plate ----------------------------

type PieceId = "half" | "quarter";
const TRAY: Record<PieceId, { at: [number, number]; i: number; n: number; grab: [number, number] }> = {
  // `at` is the piece's corner (the pizza centre it is cut from) in the tray.
  half: { at: [60, 362], i: 0, n: 2, grab: [95, 362] },
  quarter: { at: [300, 330], i: 2, n: 4, grab: [265, 365] },
};
const TRAY_R = 70;

export function CombineOnPlate({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const [placed, setPlaced] = useState<PieceId[]>([]);
  const placedNow = useRef<PieceId[]>([]);
  const [drag, setDrag] = useState<{ id: PieceId; dx: number; dy: number; moved: boolean } | null>(null);
  const start = useRef<[number, number]>([0, 0]);

  const place = (id: PieceId) => {
    if (placedNow.current.includes(id)) return;
    const next = [...placedNow.current, id];
    placedNow.current = next;
    setPlaced(next);
    api.sound(next.length === 2 ? "chime" : "click");
    if (next.length === 2) setTimeout(() => api.done(), 700);
  };
  const down = (id: PieceId) => (e: React.PointerEvent) => {
    if (!svg.current || placed.includes(id)) return;
    svg.current.setPointerCapture(e.pointerId);
    setDrag({ id, dx: 0, dy: 0, moved: false });
    start.current = stagePoint(svg.current, e);
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const [x, y] = stagePoint(svg.current, e);
    const dx = x - start.current[0];
    const dy = y - start.current[1];
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 14 });
  };
  const up = () => {
    if (!drag) return;
    const y = TRAY[drag.id].grab[1] + drag.dy;
    setDrag(null);
    if (y < 270 || !drag.moved) place(drag.id);
  };

  const left = (["half", "quarter"] as PieceId[]).filter((id) => !placed.includes(id));
  const gesture: Gesture | null = drag || !left.length ? null
    : { type: "drag", from: TRAY[left[0]].grab, to: left[0] === "half" ? [P.cx + 55, P.cy] : [P.cx - 55, P.cy + 55] };

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      <EmptyPizza cx={P.cx} cy={P.cy} r={P.r} />
      {placed.map((id) => (
        <g key={id} className="lb-pop">
          <Piece cx={P.cx} cy={P.cy} r={P.r} i={TRAY[id].i} n={TRAY[id].n} gap={4} />
          {id === "half"
            ? <FracTag x={P.cx + P.r * 0.5} y={P.cy - P.r * 0.35} n={1} d={2} size={15} />
            : <FracTag x={P.cx - P.r * 0.42} y={P.cy + P.r * 0.42} n={1} d={4} size={15} />}
        </g>
      ))}
      {left.map((id) => {
        const t = TRAY[id];
        const lifted = drag?.id === id;
        const ox = lifted ? drag.dx : 0;
        const oy = lifted ? drag.dy : 0;
        return (
          <g key={id} onPointerDown={down(id)} style={{ cursor: "grab" }} className={lifted ? undefined : "lb-lift"}>
            <Piece cx={t.at[0] + ox} cy={t.at[1] + oy} r={TRAY_R} i={t.i} n={t.n} gap={0} />
          </g>
        );
      })}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 3.1: cut the half on the plate so the pieces match -----------------------------

export function CutPlateHalf({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [cut, setCut] = useState(false);
  const { cx, cy, r } = P;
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
    const onHalf = (x: number, y: number) => x > cx - 10 && Math.hypot(x - cx, y - cy) < r + 20;
    const long = Math.hypot(x1 - x0, y1 - y0) > r * 0.5;
    const tap = Math.hypot(x1 - x0, y1 - y0) < 12;
    if ((long || tap) && (onHalf(x0, y0) || onHalf(x1, y1) || onHalf((x0 + x1) / 2, (y0 + y1) / 2))) doCut();
  };
  return (
    <Stage svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }} height={330}>
      {cut ? <MayaPlate cut className="lb-pop" /> : (
        <>
          <MayaPlate />
          <path d={`M ${cx + 6} ${cy} H ${cx + r + 14}`} stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          <circle cx={cx + r + 14} cy={cy} r={7} fill={TEAL_DARK} />
        </>
      )}
      {cut && (
        <g className="lb-burst">
          <rect x={244} y={4} width={96} height={30} rx={15} fill="#00695f" />
          <text x={292} y={24} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={cut ? null : { type: "swipe", from: [cx + 8, cy + 2], to: [cx + r + 10, cy + 2] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 6.1: two bars, one third and one sixth; cut the thirds into sixths --------------

const TOP = { x: 30, y: 30, w: 300, h: 110 };
const LOW = { x: 30, y: 200, w: 300, h: 110 };
/** One third: the first column of the top bar. */
const thirdDark = (c: number) => c === 0;
/** One sixth: one cell of the bottom bar (3 columns × 2 rows). */
const sixthDark = (c: number, r: number) => c === 1 && r === 0;

export function TwoBars({ cut, tags = true, y = 0 }: { cut: boolean; tags?: boolean; y?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {cut
        ? <GridBar {...TOP} cols={3} rows={2} dark={thirdDark} gap={5} />
        : <GridBar {...TOP} cols={3} rows={1} dark={thirdDark} />}
      <GridBar {...LOW} cols={3} rows={2} dark={sixthDark} gap={5} />
      {tags && (
        <>
          <FracTag x={180} y={170} n={cut ? 2 : 1} d={cut ? 6 : 3} size={17} />
          <FracTag x={180} y={340} n={1} d={6} size={17} />
        </>
      )}
    </g>
  );
}

export function CutThirds({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [cut, setCut] = useState(false);
  const midY = TOP.y + TOP.h / 2;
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
    const nearTop = (y: number) => y > TOP.y - 40 && y < TOP.y + TOP.h + 30;
    if ((dx > TOP.w * 0.45 && dy < dx * 0.6 && nearTop((y0 + y1) / 2)) || (dx < 12 && dy < 12 && Math.abs(y1 - midY) < 30)) doCut();
  };
  return (
    <Stage height={360} svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      {cut ? <g className="lb-pop"><TwoBars cut /></g> : (
        <>
          <TwoBars cut={false} />
          <path d={`M ${TOP.x - 14} ${midY} H ${TOP.x + TOP.w + 14}`} stroke={TEAL} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          {[TOP.x - 14, TOP.x + TOP.w + 14].map((x, k) => <circle key={k} cx={x} cy={midY} r={7} fill={TEAL_DARK} />)}
        </>
      )}
      <Hand gesture={cut ? null : { type: "swipe", from: [TOP.x - 10, midY + 2], to: [TOP.x + TOP.w + 10, midY + 2] }} tick={api.hintTick} />
    </Stage>
  );
}
