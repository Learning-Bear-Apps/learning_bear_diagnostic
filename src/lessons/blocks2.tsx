"use client";

// Touches new in lesson 2 (equivalent fractions): put a half on a plate, cut
// the pieces on the plate again, fill a half with quarters, tap the biggest
// piece, tap the numbers that double, shade and cut a chocolate bar.
// Same four touches as lesson 1; each block calls api.done() when finished.

import { useRef, useState } from "react";
import { FracTag, Hand, INK, Piece, PIZZA, TEAL, TEAL_DARK, pieceAngles, stagePoint, wedgePath, type Gesture } from "./art";
import { Stage } from "./blocks";
import type { StepApi } from "./types";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The dashed outline of the right half of a pizza: where Maya's half sits. */
export function HalfOutline({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <path d={wedgePath(cx, cy, r + 5, 0, 2)} fill="#fff" stroke="#c9d8d4" strokeWidth={3} strokeDasharray="7 7" />;
}

/** The right half of a pizza, as `pieces` equal pieces (1 = one half, 2 = quarters, 4 = eighths). */
export function HalfPieces({ cx, cy, r, pieces, gap = 3, labels, labelAt = 0.5, className }: {
  cx: number; cy: number; r: number; pieces: number; gap?: number; labels?: boolean;
  /** Where across each piece its label sits, 0 to 1 (0.5 = the middle; move it off a cut line). */
  labelAt?: number; className?: string;
}) {
  const n = pieces * 2;
  const tag = n >= 8 ? 12 : 15;
  return (
    <g className={className}>
      {Array.from({ length: pieces }, (_, i) => <Piece key={i} cx={cx} cy={cy} r={r} i={i} n={n} gap={gap} />)}
      {labels && Array.from({ length: pieces }, (_, i) => {
        const [a0, a1] = pieceAngles(i, n);
        const a = rad(a0 + (a1 - a0) * labelAt);
        const f = n >= 8 ? 0.62 : 0.55;
        const [x, y] = [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f];
        return <FracTag key={`t${i}`} x={x} y={y} n={1} d={n} size={tag} />;
      })}
    </g>
  );
}

/** A pizza cut into n with k pieces there, the rest drawn as empty outlines. */
export function PartPizza({ cx, cy, r, n, k }: { cx: number; cy: number; r: number; n: number; k: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (i < k
        ? <Piece key={i} cx={cx} cy={cy} r={r} i={i} n={n} gap={0} />
        : <path key={i} d={wedgePath(cx, cy, r, i, n)} fill="#fff" stroke={PIZZA.edge} strokeWidth={2.5} strokeLinejoin="round" />))}
    </g>
  );
}

/** Three halves side by side, cut into 1, 2 and 4 pieces, named 1/2, 2/4, 4/8. */
export function ThreeHalves({ y = 40, r = 74 }: { y?: number; r?: number }) {
  return (
    <g>
      {[1, 2, 4].map((pieces, k) => {
        const cx = 30 + k * 116;
        return (
          <g key={k}>
            <HalfOutline cx={cx} cy={y + r} r={r} />
            <HalfPieces cx={cx} cy={y + r} r={r} pieces={pieces} gap={2} />
            <FracTag x={cx + r / 2} y={y + 2 * r + 42} n={pieces} d={pieces * 2} size={17} />
          </g>
        );
      })}
    </g>
  );
}

// ---- 2.2: put a half on Maya's plate ---------------------------------------------

export function HalfToPlate({ api }: { api: StepApi }) {
  const [taken, setTaken] = useState<number | null>(null);
  const top = { cx: 180, cy: 110, r: 95 };
  const plate = { cx: 145, cy: 318, r: 76 }; // the half's corner; the plate is centred on the half
  const take = (i: number) => {
    if (taken !== null) return;
    setTaken(i);
    api.sound("pop");
    setTimeout(() => api.done(), 800);
  };
  return (
    <Stage>
      {[0, 1].map((i) => (i === taken ? null : (
        <g key={i} onPointerDown={() => take(i)} style={{ cursor: "pointer" }}>
          <Piece cx={top.cx} cy={top.cy} r={top.r} i={i} n={2} gap={6} />
        </g>
      )))}
      <circle cx={plate.cx + plate.r / 2} cy={plate.cy} r={plate.r + 10} fill="#fff" stroke="#dbe7e4" strokeWidth={3} />
      <text x={plate.cx + plate.r / 2} y={plate.cy + plate.r + 32} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Maya&apos;s plate</text>
      {taken !== null && (
        <g className="lb-pop">
          <HalfPieces cx={plate.cx} cy={plate.cy} r={plate.r} pieces={1} gap={0} />
          <FracTag x={plate.cx + plate.r * 0.45} y={plate.cy} n={1} d={2} size={17} />
        </g>
      )}
      <Hand gesture={taken === null ? { type: "tap", at: [top.cx + top.r * 0.5, top.cy] } : null} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 2.3, 2.5: cut the pieces on the plate again -------------------------------------

const PLATE = { cx: 120, cy: 210, r: 170 };

/** The half on the plate is `pieces` pieces; one swipe down across it cuts each in two. */
export function ReCutHalf({ api, pieces }: { api: StepApi; pieces: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [cut, setCut] = useState(false);
  const { cx, cy, r } = PLATE;
  const n2 = pieces * 4; // pieces in a whole pizza after the cut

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
    const onHalf = (x: number, y: number) => x > cx && Math.hypot(x - cx, y - cy) < r;
    // A swipe across the half, any way; a tap on it also counts.
    if ((Math.hypot(dx, dy) > r * 0.5 && (onHalf(x0, y0) || onHalf(x1, y1) || onHalf((x0 + x1) / 2, (y0 + y1) / 2)))
      || (dx < 12 && dy < 12 && onHalf(x1, y1))) doCut();
  };

  // The new cut lines: the boundaries the finer pieces add.
  const guides = Array.from({ length: pieces }, (_, k) => pieceAngles(2 * k + 1, n2)[0]);
  // One cut line (half → quarters) runs across; two (quarters → eighths) are both crossed by a swipe down.
  const swipeX = cx + r * 0.55;
  const gesture: Gesture | null = cut ? null : pieces === 1
    ? { type: "swipe", from: [cx + 10, cy], to: [cx + r + 10, cy] }
    : { type: "swipe", from: [swipeX, cy - r * 0.75], to: [swipeX, cy + r * 0.75] };

  return (
    <Stage svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      <HalfOutline cx={cx} cy={cy} r={r} />
      {cut ? (
        <HalfPieces cx={cx} cy={cy} r={r} pieces={pieces * 2} gap={5} labels className="lb-pop" />
      ) : (
        <>
          <HalfPieces cx={cx} cy={cy} r={r} pieces={pieces} gap={3} labels={pieces > 1} labelAt={0.25} />
          {pieces === 1 && <FracTag x={cx + r * 0.45} y={cy - r * 0.45} n={1} d={2} size={15} />}
          {guides.map((a, k) => (
            <path key={k} d={`M ${cx + Math.cos(rad(a)) * 14} ${cy + Math.sin(rad(a)) * 14} L ${cx + Math.cos(rad(a)) * (r + 12)} ${cy + Math.sin(rad(a)) * (r + 12)}`}
              stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          ))}
        </>
      )}
      {cut && (
        <g className="lb-burst">
          <rect x={232} y={12} width={96} height={30} rx={15} fill="#00695f" />
          <text x={280} y={32} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 3.2: fill Maya's half with Sam's two quarters ----------------------------------

export function FillHalf({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const H = { cx: 110, cy: 150, r: 130 };
  const [placed, setPlaced] = useState(0);
  const [drag, setDrag] = useState<{ k: number; x: number; y: number; moved: boolean } | null>(null);
  const slot = (k: number): [number, number] => [150 + k * 90, 380];

  const place = () => {
    const s = placed + 1;
    setPlaced(s);
    api.sound(s === 2 ? "chime" : "click");
    if (s === 2) setTimeout(() => api.done(), 600);
  };
  const down = (k: number) => (e: React.PointerEvent) => {
    if (!svg.current || k < placed) return;
    const [x, y] = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
    setDrag({ k, x, y, moved: false });
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const [x, y] = stagePoint(svg.current, e);
    setDrag({ ...drag, x, y, moved: drag.moved || Math.hypot(x - slot(drag.k)[0], y - slot(drag.k)[1]) > 14 });
  };
  const up = () => {
    if (!drag) return;
    const over = drag.y < 300;
    setDrag(null);
    if (over || !drag.moved) place();
  };

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      <text x={H.cx + H.r / 2} y={12} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Maya&apos;s half</text>
      <HalfOutline cx={H.cx} cy={H.cy} r={H.r} />
      {Array.from({ length: placed }, (_, i) => <Piece key={i} cx={H.cx} cy={H.cy} r={H.r} i={i} n={4} gap={2} className="lb-pop" />)}
      {placed === 2 && <path d={wedgePath(H.cx, H.cy, H.r + 5, 0, 2)} fill="none" stroke={TEAL} strokeWidth={6} className="lb-pop" />}
      {placed < 2 && <text x={300} y={332} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Sam&apos;s pieces</text>}
      {[0, 1].map((k) => {
        if (k < placed) return null;
        const [hx, hy] = slot(k);
        const lifted = drag?.k === k;
        const [x, y] = lifted ? [drag.x, drag.y] : [hx, hy];
        const r = lifted ? 80 : 62;
        return (
          <g key={k} onPointerDown={down(k)} style={{ cursor: "grab" }} className={lifted ? undefined : "lb-lift"}>
            <Piece cx={x - r / 2} cy={y + r / 2} r={r} i={0} n={4} gap={0} />
          </g>
        );
      })}
      <Hand gesture={placed >= 2 || drag ? null : { type: "drag", from: [slot(placed)[0], slot(placed)[1] - 10], to: [H.cx + H.r * 0.45, H.cy + (placed === 0 ? -50 : 50)] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 4.1: tap the biggest piece ---------------------------------------------------

export function TapBiggest({ api, again }: { api: StepApi; again: string }) {
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const cy = 170;
  const r = 100;
  // A quarter, a half and an eighth, each with its corner at (x, cy).
  const pieces = [{ x: 22, n: 4 }, { x: 132, n: 2 }, { x: 246, n: 8 }];
  const tap = (k: number) => {
    if (found) return;
    const right = pieces[k].n === 2;
    api.answered({ item: "biggest", option: `1/${pieces[k].n}`, correct: right });
    if (right) {
      setFound(true);
      api.sound("chime");
      setTimeout(() => api.done(), 600);
    } else {
      api.sound("nope");
      setWrong(k);
      setTimeout(() => setWrong((w) => (w === k ? null : w)), 600);
      void api.cue(again);
    }
  };
  return (
    <Stage height={360}>
      {pieces.map(({ x, n }, k) => (
        <g key={k} onPointerDown={() => tap(k)} style={{ cursor: "pointer" }} className={wrong === k ? "lb-shake" : undefined}>
          <rect x={x - 6} y={cy - r - 6} width={r + 12} height={2 * r + 12} fill="transparent" />
          <Piece cx={x} cy={cy} r={r} i={0} n={n} gap={0} highlight={found && n === 2} />
          {found && <FracTag x={x + r * 0.42} y={cy + r + 44} n={1} d={n} size={16} color={n === 2 ? TEAL_DARK : INK} />}
        </g>
      ))}
      <Hand gesture={found ? null : { type: "tap", at: [132 + r * 0.5, cy] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 5.1, 5.2: tap the numbers that double ----------------------------------------

const FRACS = [[1, 2], [2, 4], [4, 8]];
const COL = (k: number) => 70 + k * 110;
const ROW = { n: 150, d: 270 };

function Doubles({ row }: { row: "n" | "d" }) {
  const y = row === "n" ? ROW.n - 92 : ROW.d + 46;
  return (
    <g className="lb-pop">
      {[0, 1].map((k) => {
        const x0 = COL(k) + 18;
        const x1 = COL(k + 1) - 18;
        const bend = row === "n" ? -26 : 26;
        return (
          <g key={k}>
            <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + bend} ${x1} ${y}`} fill="none" stroke={TEAL_DARK} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${x1 - 10} ${y - (row === "n" ? 8 : -8)} L ${x1} ${y} L ${x1 - 12} ${y + (row === "n" ? 4 : -4)}`} fill="none" stroke={TEAL_DARK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            <text x={(x0 + x1) / 2} y={y + bend + (row === "n" ? -8 : 22)} textAnchor="middle" fontSize={20} fontWeight={900} fill={TEAL_DARK}>×2</text>
          </g>
        );
      })}
    </g>
  );
}

export function TapNumbers({ api, row, cue, doneBefore }: { api: StepApi; row: "n" | "d"; cue: string; doneBefore?: "n" | "d" }) {
  const [lit, setLit] = useState<boolean[]>([false, false, false]);
  const finished = lit.every(Boolean);
  const tap = (k: number, which: "n" | "d") => {
    if (which !== row) { api.sound("click"); return; }
    if (lit[k] || finished) return;
    const next = lit.map((v, j) => v || j === k);
    setLit(next);
    api.sound("pop");
    if (next.every(Boolean)) {
      setTimeout(() => api.sound("chime"), 250);
      void api.cue(cue).then(() => api.done());
    }
  };
  const isLit = (k: number, which: "n" | "d") => (which === row ? lit[k] : which === doneBefore);
  const firstLeft = lit.findIndex((v) => !v);
  return (
    <Stage height={400}>
      {FRACS.map(([n, d], k) => (
        <g key={k}>
          {(["n", "d"] as const).map((which) => {
            const y = ROW[which];
            const on = isLit(k, which);
            const asked = which === row && !lit[k];
            return (
              <g key={which} onPointerDown={() => tap(k, which)} style={{ cursor: "pointer" }} role="button"
                aria-label={which === "n" ? `top number ${n}` : `bottom number ${d}`}>
                <circle cx={COL(k)} cy={y - 24} r={40} fill={on ? TEAL_DARK : "transparent"} stroke={asked ? TEAL : "none"} strokeWidth={4}
                  className={asked ? "lb-ring" : undefined} />
                <text x={COL(k)} y={y} textAnchor="middle" fontSize={62} fontWeight={900} fill={on ? "#fff" : INK}>{which === "n" ? n : d}</text>
              </g>
            );
          })}
          <rect x={COL(k) - 36} y={(ROW.n + ROW.d) / 2 - 34} width={72} height={7} rx={3} fill={INK} />
        </g>
      ))}
      {doneBefore && <Doubles row={doneBefore} />}
      {finished && <Doubles row={row} />}
      <Hand gesture={finished ? null : { type: "tap", at: [COL(firstLeft) + 14, ROW[row] - 10] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- 6.1, 6.2: shade a chocolate bar, then cut every piece in two -------------------

const BAR = { x: 30, y: 70, w: 300, h: 130 };
export const CHOC = "#7a4a2a";
export const CHOC_EDGE = "#5a341c";

/** A bar of `cols` columns and `rows` rows; columns in `dark` are chocolate. */
export function GridBar({ x, y, w, h, cols, rows, dark, gap = 0 }: {
  x: number; y: number; w: number; h: number; cols: number; rows: number; dark: (c: number, r: number) => boolean; gap?: number;
}) {
  const cw = w / cols;
  const rh = h / rows;
  return (
    <g>
      {Array.from({ length: cols * rows }, (_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        return (
          <rect key={k} x={x + c * cw + gap / 2} y={y + r * rh + gap / 2} width={cw - gap} height={rh - gap} rx={4}
            fill={dark(c, r) ? CHOC : "#fff"} stroke={CHOC_EDGE} strokeWidth={2.5} />
        );
      })}
    </g>
  );
}

export function ShadeBar({ api, target = 2 }: { api: StepApi; target?: number }) {
  const [dark, setDarkState] = useState<boolean[]>([false, false, false]);
  const darkNow = useRef(dark);
  const setDark = (v: boolean[]) => { darkNow.current = v; setDarkState(v); };
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const doneOnce = useRef(false);
  const count = dark.filter(Boolean).length;
  const tap = (c: number) => {
    if (doneOnce.current) return;
    const next = darkNow.current.map((v, j) => (j === c ? !v : v));
    setDark(next);
    api.sound(next[c] ? "pop" : "click");
    clearTimeout(settle.current);
    if (next.filter(Boolean).length === target) {
      settle.current = setTimeout(() => {
        doneOnce.current = true;
        api.remember("bar", next.map((v, j) => (v ? j : -1)).filter((j) => j >= 0).join(","));
        api.sound("chime");
        api.done();
      }, 700);
    }
  };
  const firstLight = dark.findIndex((v) => !v);
  return (
    <Stage height={330}>
      {[0, 1, 2].map((c) => (
        <rect key={c} x={BAR.x + c * (BAR.w / 3)} y={BAR.y} width={BAR.w / 3} height={BAR.h} rx={4}
          fill={dark[c] ? CHOC : "#fff"} stroke={CHOC_EDGE} strokeWidth={3}
          onPointerDown={() => tap(c)} style={{ cursor: "pointer" }} />
      ))}
      <FracTag x={180} y={270} n={count} d={3} size={24} color={count === target ? TEAL_DARK : INK} />
      <Hand gesture={count >= target || firstLight < 0 ? null : { type: "tap", at: [BAR.x + (firstLight + 0.5) * (BAR.w / 3), BAR.y + BAR.h / 2] }} tick={api.hintTick} />
    </Stage>
  );
}

/** The columns the child made dark in 6.1 (0 and 1 if not known). */
export function darkCols(memory: StepApi["memory"]): (c: number) => boolean {
  const s = typeof memory.bar === "string" ? memory.bar : "0,1";
  const set = new Set(s.split(",").map(Number));
  return (c) => set.has(c);
}

export function CutBar({ api }: { api: StepApi }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [cut, setCut] = useState(false);
  const dark = darkCols(api.memory);
  const midY = BAR.y + BAR.h / 2;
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
    const nearBar = (y: number) => y > BAR.y - 40 && y < BAR.y + BAR.h + 40;
    if ((dx > BAR.w * 0.45 && dy < dx * 0.6 && nearBar((y0 + y1) / 2)) || (dx < 12 && dy < 12 && Math.abs(y1 - midY) < 26)) doCut();
  };
  return (
    <Stage height={330} svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      {cut ? (
        <g className="lb-pop"><GridBar {...BAR} cols={3} rows={2} dark={dark} gap={6} /></g>
      ) : (
        <>
          <GridBar {...BAR} cols={3} rows={1} dark={dark} />
          <path d={`M ${BAR.x - 14} ${midY} H ${BAR.x + BAR.w + 14}`} stroke={TEAL} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          {[BAR.x - 14, BAR.x + BAR.w + 14].map((x, k) => <circle key={k} cx={x} cy={midY} r={7} fill={TEAL_DARK} />)}
        </>
      )}
      {cut && (
        <g className="lb-burst">
          <rect x={132} y={18} width={96} height={30} rx={15} fill="#00695f" />
          <text x={180} y={38} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={cut ? null : { type: "swipe", from: [BAR.x - 10, midY + 2], to: [BAR.x + BAR.w + 10, midY + 2] }} tick={api.hintTick} />
    </Stage>
  );
}
