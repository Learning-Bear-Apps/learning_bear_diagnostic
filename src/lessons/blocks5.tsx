"use client";

// Touches new in lesson 5 (comparing fractions): cut one pizza into 2, then 4,
// then 8 pieces while one piece of each size goes on a shelf; lay an eighth on
// a quarter; tap the smallest of three slices. Each block calls api.done() when
// finished.

import { useRef, useState } from "react";
import { FracTag, Hand, INK, Piece, TEAL, TEAL_DARK, WholePizza, piecePoint, stagePoint, wedgePath, type Gesture } from "./art";
import { Stage } from "./blocks";
import type { StepApi } from "./types";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Piece 0 of a pizza cut into n, turned so it points straight up from its corner (x, y). */
export function UpPiece({ x, y, r, n, highlight, className }: { x: number; y: number; r: number; n: number; highlight?: boolean; className?: string }) {
  return (
    <g className={className}>
      {/* The turn sits on its own group: a CSS animation on the same element would replace it. */}
      <g transform={`rotate(${-180 / n} ${x} ${y})`}>
        <Piece cx={x} cy={y} r={r} i={0} n={n} gap={0} highlight={highlight} />
      </g>
    </g>
  );
}

// ---- 2.1–2.3: cut the same pizza into 2, 4, then 8 ---------------------------------

const CUT = { cx: 180, cy: 160, r: 125 };
/** The cut lines each stage adds, as angles through the centre (90 = top to bottom). */
const GUIDES: Record<number, number[]> = { 1: [90], 2: [0], 4: [45, 135] };
const SHELF_X: Record<number, number> = { 2: 65, 4: 180, 8: 295 };

/** One piece of each size cut so far, side by side: the piece gets smaller. */
function Shelf({ sizes }: { sizes: number[] }) {
  return (
    <g>
      <rect x={10} y={316} width={340} height={122} rx={20} fill="#fff" stroke="#dbe7e4" strokeWidth={2} />
      <text x={28} y={340} fontSize={13} fontWeight={900} letterSpacing={1} fill="#4d605c">ONE PIECE</text>
      {sizes.map((n) => (
        <g key={n}>
          <UpPiece x={SHELF_X[n]} y={410} r={52} n={n} className="lb-pop" />
          <text x={SHELF_X[n]} y={433} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>1/{n}</text>
        </g>
      ))}
    </g>
  );
}

/** The pizza is in `from` pieces (1, 2 or 4); swipe along the dotted guides to make twice as many. */
export function CutMore({ api, from, cue }: { api: StepApi; from: 1 | 2 | 4; cue: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const guides = GUIDES[from];
  const [cut, setCut] = useState<number[]>([]); // guide angles cut so far
  const [crunch, setCrunch] = useState(0);
  const { cx, cy, r } = CUT;
  const finished = cut.length >= guides.length;
  const n = finished ? from * 2 : from;
  const left = guides.filter((a) => !cut.includes(a));

  const doCut = (a: number) => {
    const next = [...cut, a];
    setCut(next);
    setCrunch((c) => c + 1);
    api.sound("crunch");
    if (next.length >= guides.length) setTimeout(() => void api.cue(cue).then(() => api.done()), 450);
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (finished || !svg.current) return;
    start.current = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (finished || !svg.current || !start.current) return;
    const [x0, y0] = start.current;
    const [x1, y1] = stagePoint(svg.current, e);
    start.current = null;
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len > r * 0.75) {
      // A long swipe across the pizza, roughly along a guide not cut yet.
      const mid: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2];
      if (Math.hypot(mid[0] - cx, mid[1] - cy) > r) return;
      const ang = ((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 180) % 180;
      const hit = left.find((a) => { const d = Math.abs(ang - a); return Math.min(d, 180 - d) < 25; });
      if (hit !== undefined) doCut(hit);
    } else if (len < 12 && Math.hypot(x1 - cx, y1 - cy) < r) {
      // A tap right on a dotted guide also counts, for children who can't swipe yet.
      const hit = left.find((a) => Math.abs((x1 - cx) * Math.sin(rad(a)) - (y1 - cy) * Math.cos(rad(a))) < 22);
      if (hit !== undefined) doCut(hit);
    }
  };

  const ends = (a: number, ext: number): [[number, number], [number, number]] => [
    [cx - Math.cos(rad(a)) * ext, cy - Math.sin(rad(a)) * ext],
    [cx + Math.cos(rad(a)) * ext, cy + Math.sin(rad(a)) * ext],
  ];
  const gesture: Gesture | null = finished || !left.length ? null
    : { type: "swipe", from: ends(left[0], r + 10)[0], to: ends(left[0], r + 10)[1] };
  const shelf = [2, 4, 8].filter((k) => k <= n);

  return (
    <Stage svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      {n === 1 ? <WholePizza cx={cx} cy={cy} r={r} /> : (
        <g key={n} className={finished ? "lb-pop" : undefined}>
          {Array.from({ length: n }, (_, i) => (
            <Piece key={i} cx={cx} cy={cy} r={r} i={i} n={n} gap={finished ? 5 : 3} highlight={finished && i === 0} />
          ))}
        </g>
      )}
      {!finished && cut.map((a) => {
        const [p, q] = ends(a, r + 6);
        return <path key={a} d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke="var(--lb-bg)" strokeWidth={9} />;
      })}
      {!finished && left.map((a) => {
        const [p, q] = ends(a, r + 12);
        return (
          <g key={a}>
            <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
            <circle cx={p[0]} cy={p[1]} r={7} fill={TEAL_DARK} />
            <circle cx={q[0]} cy={q[1]} r={7} fill={TEAL_DARK} />
          </g>
        );
      })}
      {finished && (() => {
        const [lx, ly] = piecePoint(cx, cy, r, 0, n, n === 2 ? 0.5 : 0.62);
        return <FracTag x={lx + 6} y={ly - 4} n={1} d={n} size={n === 8 ? 13 : 16} color={TEAL_DARK} />;
      })()}
      {crunch > 0 && (
        <g key={crunch} className="lb-burst">
          <rect x={6} y={4} width={96} height={30} rx={15} fill="#00695f" />
          <text x={54} y={24} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Shelf sizes={shelf} />
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

/** 2.4: the pizza cut 2, 4 and 8 ways, and one piece of each laid on top of each other. */
export function GettingSmaller() {
  const nest = { x: 180, y: 360, r: 150 };
  return (
    <g>
      {[2, 4, 8].map((n, k) => {
        const x = 65 + k * 115;
        return (
          <g key={n}>
            {Array.from({ length: n }, (_, i) => <Piece key={i} cx={x} cy={62} r={46} i={i} n={n} gap={2} highlight={i === 0} />)}
            <text x={x} y={132} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">{n} pieces</text>
          </g>
        );
      })}
      {[2, 4, 8].map((n) => <UpPiece key={n} x={nest.x} y={nest.y} r={nest.r} n={n} highlight className="lb-pop" />)}
      <FracTag x={nest.x - 112} y={nest.y - 34} n={1} d={2} size={15} />
      <FracTag x={nest.x - 66} y={nest.y - 96} n={1} d={4} size={15} />
      <FracTag x={nest.x} y={nest.y - 106} n={1} d={8} size={15} color={TEAL_DARK} />
    </g>
  );
}

// ---- 3.1: lay an eighth on a quarter ---------------------------------------------------

const Q = { cx: 180, cy: 150, r: 118 };

function PizzaInQuarters() {
  return <>{Array.from({ length: 4 }, (_, i) => <Piece key={i} cx={Q.cx} cy={Q.cy} r={Q.r} i={i} n={4} gap={0} />)}</>;
}

/** The eighth sitting on the top-right quarter, the uncovered half of the quarter left pale. */
export function EighthOnQuarterPic() {
  return (
    <g>
      <PizzaInQuarters />
      <path d={wedgePath(Q.cx, Q.cy, Q.r, 1, 8)} fill="#fff" fillOpacity={0.6} stroke={TEAL_DARK} strokeWidth={3} strokeDasharray="6 6" />
      <Piece cx={Q.cx} cy={Q.cy} r={Q.r} i={0} n={8} gap={0} highlight />
      <path d={wedgePath(Q.cx, Q.cy, Q.r + 4, 0, 4)} fill="none" stroke={TEAL} strokeWidth={5} strokeLinejoin="round" />
      <FracTag x={piecePoint(Q.cx, Q.cy, Q.r, 0, 8, 0.62)[0]} y={piecePoint(Q.cx, Q.cy, Q.r, 0, 8, 0.62)[1]} n={1} d={8} size={13} color={TEAL_DARK} />
      <FracTag x={Q.cx + Q.r + 14} y={Q.cy - Q.r * 0.7} n={1} d={4} size={15} />
      <text x={Q.cx + Q.r + 14} y={Q.cy - Q.r * 0.7 - 30} textAnchor="middle" fontSize={12} fontWeight={800} fill="#4d605c">quarter</text>
    </g>
  );
}

export function EighthOnQuarter({ api, cue }: { api: StepApi; cue: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const home: [number, number] = [130, 420]; // the loose eighth's corner
  const [pos, setPos] = useState<[number, number]>(home);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [placed, setPlaced] = useState(false);

  const down = (e: React.PointerEvent) => {
    if (placed || !svg.current) return;
    const p = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
    setDrag([p[0] - pos[0], p[1] - pos[1]]);
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const p = stagePoint(svg.current, e);
    setPos([p[0] - drag[0], p[1] - drag[1]]);
  };
  const up = () => {
    if (!drag) return;
    setDrag(null);
    const moved = Math.hypot(pos[0] - home[0], pos[1] - home[1]) > 14;
    // Dropped over the pizza, or just tapped: it slides into place.
    if (Math.hypot(pos[0] - Q.cx, pos[1] - Q.cy) < 110 || !moved) {
      setPos([Q.cx, Q.cy]);
      setPlaced(true);
      api.sound("click");
      void api.cue(cue).then(() => api.done());
    } else {
      setPos(home);
    }
  };

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <text x={180} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">A pizza cut into 4</text>
      {placed ? <EighthOnQuarterPic /> : (
        <>
          <PizzaInQuarters />
          <path d={wedgePath(Q.cx, Q.cy, Q.r + 4, 0, 4)} fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="8 7" strokeLinejoin="round" className="lb-ring" />
          <g onPointerDown={down} style={{ cursor: "grab" }} className={drag ? undefined : "lb-lift"}>
            <circle cx={pos[0] + 30} cy={pos[1] - 70} r={50} fill="transparent" />
            <Piece cx={pos[0]} cy={pos[1]} r={Q.r} i={0} n={8} gap={0} highlight />
          </g>
          <text x={290} y={410} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Your eighth</text>
          <FracTag x={250} y={360} n={1} d={8} size={14} />
        </>
      )}
      {placed && (
        <>
          <g className="lb-pop">
            <rect x={12} y={26} width={116} height={34} rx={17} fill="#d9534f" />
            <text x={70} y={49} textAnchor="middle" fontSize={16} fontWeight={900} fill="#fff">Only half!</text>
          </g>
        </>
      )}
      <Hand gesture={placed || drag ? null : { type: "drag", from: [home[0] + 25, home[1] - 70], to: [Q.cx + 40, Q.cy - 60] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 4.1: tap the smallest of three slices ---------------------------------------------

/** Slices from three same-size pizzas: a third, a twelfth and a sixth, pointing up. */
const SLICES = [{ x: 85, n: 3 }, { x: 205, n: 12 }, { x: 300, n: 6 }];
const SLICE = { y: 170, r: 95 };

export function ThreeSlices({ tags, onTap, wrong, found }: {
  tags?: boolean; onTap?: (k: number) => void; wrong?: number | null; found?: boolean;
}) {
  return (
    <g>
      {SLICES.map(({ x, n }, k) => (
        <g key={k} onPointerDown={onTap ? () => onTap(k) : undefined} style={onTap ? { cursor: "pointer" } : undefined}
          className={wrong === k ? "lb-shake" : undefined}>
          <rect x={x - (n === 3 ? 84 : n === 6 ? 50 : 34)} y={SLICE.y - SLICE.r - 10} width={n === 3 ? 168 : n === 6 ? 100 : 68} height={SLICE.r + 20} fill="transparent" />
          <UpPiece x={x} y={SLICE.y} r={SLICE.r} n={n} highlight={found && n === 12} />
          {tags && <FracTag x={x} y={SLICE.y + 36} n={1} d={n} size={14} color={n === 12 ? TEAL_DARK : INK} />}
        </g>
      ))}
    </g>
  );
}

export function TapSmallest({ api, again }: { api: StepApi; again: string }) {
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const tap = (k: number) => {
    if (found) return;
    const right = SLICES[k].n === 12;
    api.answered({ item: "smallest", option: `1/${SLICES[k].n}`, correct: right });
    if (right) {
      setFound(true);
      api.sound("chime");
      setTimeout(() => api.done(), 900);
    } else {
      api.sound("nope");
      setWrong(k);
      setTimeout(() => setWrong((w) => (w === k ? null : w)), 600);
      void api.cue(again);
    }
  };
  // The hand shows a tap first; only when the child is stuck does it point at the thin slice.
  const gesture: Gesture | null = found ? null
    : api.hintTick > 1 ? { type: "tap", at: [SLICES[1].x, SLICE.y - SLICE.r * 0.6] }
    : { type: "tap", at: [180, SLICE.y + 30] };
  return (
    <Stage height={240}>
      <ThreeSlices tags={found} onTap={tap} wrong={wrong} found={found} />
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}
