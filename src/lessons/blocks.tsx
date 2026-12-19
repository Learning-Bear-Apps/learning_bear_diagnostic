"use client";

// The things a child does in a lesson. Four touches only, reused across
// lessons: swipe to cut, tap, drag and snap, choose an answer.
// Each block calls api.done() when its step is complete.

import { useRef, useState, type ReactNode } from "react";
import { FractionVisualizer } from "@/components/FractionVisualizer";
import type { FractionProps } from "@/lib/scene";
import {
  Bar, FracTag, Hand, INK, MiniFraction, Piece, Plate, STAGE_H, STAGE_W, StageDefs, TEAL, TEAL_DARK,
  WholePizza, piecePoint, stagePoint, wedgePath, type Gesture,
} from "./art";
import type { StepApi } from "./types";

export function Stage({ children, svgRef, height = STAGE_H, ...handlers }: {
  children: ReactNode; svgRef?: React.Ref<SVGSVGElement>; height?: number;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
  onPointerMove?: React.PointerEventHandler<SVGSVGElement>;
  onPointerUp?: React.PointerEventHandler<SVGSVGElement>;
  onPointerCancel?: React.PointerEventHandler<SVGSVGElement>;
}) {
  return (
    <svg ref={svgRef} viewBox={`0 0 ${STAGE_W} ${height}`} className="mx-auto block w-full touch-none" style={{ maxHeight: "62dvh" }}
      fontFamily="var(--font-nunito), system-ui, sans-serif" {...handlers}>
      <StageDefs />
      {children}
    </svg>
  );
}

// ---- show: nothing to do, just look ----------------------------------------

export function Show({ children, height }: { children: ReactNode; height?: number }) {
  return <Stage height={height}>{children}</Stage>;
}

// ---- swipe to cut ------------------------------------------------------------

const CUT = { cx: 180, cy: 200, r: 140 };

/** Cut a pizza with swipes along dotted guides: "v" (top to bottom), then "h". */
export function CutPizza({ api, cuts }: { api: StepApi; cuts: ("v" | "h")[] }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [made, setMade] = useState(0);
  const [crunch, setCrunch] = useState(0);
  const { cx, cy, r } = CUT;
  const nextCut = cuts[made];
  const finished = made >= cuts.length;

  const cutDone = () => {
    api.sound("crunch");
    setCrunch((c) => c + 1);
    const m = made + 1;
    setMade(m);
    if (m >= cuts.length) setTimeout(() => api.done(), 500);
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
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const swiped = nextCut === "v" ? dy > r * 0.9 && dx < dy * 0.7 : dx > r * 0.9 && dy < dx * 0.7;
    // A tap right on the dotted guide also counts, for children who can't swipe yet.
    const tapped = dx < 12 && dy < 12 && (nextCut === "v" ? Math.abs(x1 - cx) < 22 : Math.abs(y1 - cy) < 22) && Math.hypot(x1 - cx, y1 - cy) < r;
    if (swiped || tapped) cutDone();
  };

  const n = cuts.length === 1 ? 2 : 4;
  const gesture: Gesture | null = finished ? null
    : nextCut === "v" ? { type: "swipe", from: [cx + 2, cy - r - 10], to: [cx + 2, cy + r + 10] }
    : { type: "swipe", from: [cx - r - 10, cy + 2], to: [cx + r + 10, cy + 2] };

  return (
    <Stage svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      {finished ? (
        Array.from({ length: n }, (_, i) => <Piece key={i} cx={cx} cy={cy} r={r} i={i} n={n} gap={6} className="lb-pop" />)
      ) : (
        <>
          <WholePizza cx={cx} cy={cy} r={r} />
          {cuts.slice(0, made).map((c, i) => (
            <path key={i} d={c === "v" ? `M ${cx} ${cy - r - 6} V ${cy + r + 6}` : `M ${cx - r - 6} ${cy} H ${cx + r + 6}`} stroke="var(--lb-bg)" strokeWidth={9} />
          ))}
          <path d={nextCut === "v" ? `M ${cx} ${cy - r - 12} V ${cy + r + 12}` : `M ${cx - r - 12} ${cy} H ${cx + r + 12}`}
            stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          {(nextCut === "v" ? [[cx, cy - r - 12], [cx, cy + r + 12]] : [[cx - r - 12, cy], [cx + r + 12, cy]]).map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={7} fill={TEAL_DARK} />
          ))}
        </>
      )}
      {crunch > 0 && !finished && (
        <g key={crunch} className="lb-burst">
          <rect x={cx - 150} y={cy - r - 50} width={96} height={30} rx={15} fill="#00695f" />
          <text x={cx - 102} y={cy - r - 30} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- pizzas on the table: tap to label, eat, select ---------------------------

type TableMode = "label" | "eat" | "select" | "addPizza";

const smallPieceAt = (x: number, y: number, size = 26) => ({ cx: x - size / 2, cy: y + size / 2, r: size });

/**
 * One or two pizzas, cut into quarters, with a "You ate" tray.
 * - label: tap pieces to see "1/4" on each, until `target` are labelled
 * - eat: tap pieces to eat them, until `target` are eaten in all
 * - select: tap to choose pieces (tap again to put back) until exactly `target`
 * - addPizza: tap the empty plate to bring a second pizza
 */
export function PizzaTable({ api, mode, pizzas, eaten: eatenAtStart = 0, labelled: labelledAtStart = 0, target = 0, cues, hideCount, tray = true, trayTitle }: {
  api: StepApi; mode: TableMode; pizzas: 1 | 2; eaten?: number; labelled?: number; target?: number;
  cues?: string[]; hideCount?: boolean; tray?: boolean; trayTitle?: string;
}) {
  const n = 4;
  const [gone, setGone] = useState<boolean[]>(() => Array.from({ length: pizzas * n }, (_, g) => g < eatenAtStart));
  const [labelled, setLabelled] = useState<boolean[]>(() => Array.from({ length: pizzas * n }, (_, g) => g < labelledAtStart));
  const [picked, setPicked] = useState<boolean[]>(() => Array.from({ length: pizzas * n }, () => false));
  const [secondHere, setSecondHere] = useState(mode !== "addPizza");
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const doneOnce = useRef(false);
  const finish = () => { if (!doneOnce.current) { doneOnce.current = true; api.done(); } };

  const layout = pizzas === 1 ? [{ cx: 180, cy: 150, r: 118 }] : [{ cx: 92, cy: 140, r: 78 }, { cx: 268, cy: 140, r: 78 }];
  const eatenCount = gone.filter(Boolean).length;
  const pickedCount = picked.filter(Boolean).length;

  const tap = (g: number) => {
    if (doneOnce.current) return;
    if (mode === "label") {
      if (labelled[g]) return;
      const next = labelled.map((v, j) => v || j === g);
      setLabelled(next);
      api.sound("pop");
      if (next.filter(Boolean).length >= target) setTimeout(finish, 700);
    } else if (mode === "eat") {
      if (gone[g]) return;
      const next = gone.map((v, j) => v || j === g);
      setGone(next);
      api.sound("munch");
      const k = next.filter(Boolean).length;
      const cue = cues?.[k - eatenAtStart - 1];
      if (cue) void api.cue(cue);
      if (k >= target) setTimeout(finish, cue ? 200 : 600);
    } else if (mode === "select") {
      const next = picked.map((v, j) => (j === g ? !v : v));
      setPicked(next);
      api.sound(next[g] ? "pop" : "click");
      clearTimeout(settle.current);
      const k = next.filter(Boolean).length;
      if (k === target) settle.current = setTimeout(() => { api.sound("chime"); finish(); }, 700);
    }
  };

  // Where the hand points: the next piece to touch.
  const nextPiece = (() => {
    for (let g = 0; g < pizzas * n; g++) {
      if (gone[g]) continue;
      if (mode === "label" && labelled[g]) continue;
      if (mode === "select" && picked[g]) continue;
      if (pizzas === 2 && g >= n && !secondHere) continue;
      return g;
    }
    return -1;
  })();
  const second = layout[1];
  const gesture: Gesture | null = mode === "addPizza"
    ? (secondHere ? null : { type: "tap", at: [second.cx, second.cy] })
    : nextPiece < 0 ? null
    : { type: "tap", at: piecePoint(layout[Math.floor(nextPiece / n)].cx, layout[Math.floor(nextPiece / n)].cy, layout[0].r, nextPiece % n, n, 0.5) };

  const countLabel = mode === "select" ? pickedCount : eatenCount;

  return (
    <Stage>
      {layout.map((L, w) => (
        <g key={w}>
          <Plate cx={L.cx} cy={L.cy} r={L.r} />
          {w === 1 && !secondHere ? (
            <g role="button" aria-label="Bring another pizza" onPointerDown={() => {
              setSecondHere(true);
              api.sound("pop");
              setTimeout(finish, 600);
            }} style={{ cursor: "pointer" }}>
              <circle cx={L.cx} cy={L.cy} r={L.r} fill="var(--lb-teal-soft)" />
              <path d={`M ${L.cx - 18} ${L.cy} H ${L.cx + 18} M ${L.cx} ${L.cy - 18} V ${L.cy + 18}`} stroke={TEAL_DARK} strokeWidth={7} strokeLinecap="round" />
              <text x={L.cx} y={L.cy + L.r + 34} textAnchor="middle" fontSize={15} fontWeight={800} fill="#2f5f59">Another pizza</text>
            </g>
          ) : (
            <g className={w === 1 && mode === "addPizza" ? "lb-slide-in" : undefined}>
              {Array.from({ length: n }, (_, i) => {
                const g = w * n + i;
                if (gone[g]) return null;
                const [lx, ly] = piecePoint(L.cx, L.cy, L.r, i, n, 0.55);
                return (
                  <g key={i} onPointerDown={() => tap(g)} style={{ cursor: "pointer" }}>
                    <Piece cx={L.cx} cy={L.cy} r={L.r} i={i} n={n} gap={4} highlight={picked[g]}
                      style={picked[g] ? { filter: "drop-shadow(0 0 0 #00b3a4)" } : undefined} />
                    {picked[g] && <path d={wedgePath(L.cx, L.cy, L.r, i, n, 4)} fill={TEAL} opacity={0.18} pointerEvents="none" />}
                    {labelled[g] && <FracTag x={lx} y={ly} n={1} d={4} size={pizzas === 1 ? 17 : 14} />}
                  </g>
                );
              })}
            </g>
          )}
        </g>
      ))}

      {mode === "select" && (
        <g>
          <text x={180} y={300} textAnchor="middle" fontSize={16} fontWeight={800} fill="#4d605c">You chose</text>
          <FracTag x={180} y={352} n={countLabel} d={4} size={24} color={pickedCount === target ? TEAL_DARK : INK} />
        </g>
      )}

      {tray && mode !== "select" && <EatenTray count={eatenCount} label={hideCount ? "?" : eatenCount > 0 ? `${eatenCount}/4` : ""} title={trayTitle} />}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

/** The "You ate" tray: the eaten quarters in a row. */
export function EatenTray({ count, label, y = 316, glow, title = "YOU ATE" }: { count: number; label: string; y?: number; glow?: "one" | "all"; title?: string }) {
  const step = 42;
  const x0 = 180 - ((count - 1) * step) / 2 - 20;
  return (
    <g>
      <rect x={10} y={y} width={340} height={112} rx={20} fill="#fff" stroke="#dbe7e4" strokeWidth={2} />
      <text x={28} y={y + 26} fontSize={13} fontWeight={900} letterSpacing={1} fill="#4d605c">{title}</text>
      {label && (
        label.includes("/")
          ? <FracTag x={318} y={y + 34} n={label.split("/")[0]} d={label.split("/")[1]} size={15} />
          : <text x={318} y={y + 44} textAnchor="middle" fontSize={30} fontWeight={900} fill={TEAL_DARK}>{label}</text>
      )}
      {Array.from({ length: count }, (_, k) => {
        const p = smallPieceAt(x0 + k * step + 20, y + 52);
        const lit = glow === "all" || (glow === "one" && k === 0);
        return (
          <g key={k} className="lb-pop">
            <Piece cx={p.cx} cy={p.cy} r={p.r} i={0} n={4} gap={0} highlight={lit} />
            <text x={x0 + k * step + 20} y={y + 100} textAnchor="middle" fontSize={12} fontWeight={800} fill="#4d605c">{k + 1}</text>
          </g>
        );
      })}
    </g>
  );
}

// ---- tap a number in a fraction -----------------------------------------------

/** Big fraction n/d under the eaten pieces; tap `target` to hear what it means. */
export function TapFraction({ api, n, d, target, cue, eaten, doneBefore }: {
  api: StepApi; n: number; d: number; target: "n" | "d"; cue: string; eaten: number; doneBefore?: "n" | "d";
}) {
  const [tapped, setTapped] = useState(false);
  const lit = (which: "n" | "d") => (tapped && target === which) || doneBefore === which;
  const go = (which: "n" | "d") => {
    if (which !== target || tapped) { api.sound("click"); return; }
    setTapped(true);
    api.sound("chime");
    void api.cue(cue).then(() => api.done());
  };
  const numStyle = (which: "n" | "d") => ({
    fill: lit(which) ? "#fff" : INK,
  });
  const glow = tapped ? (target === "d" ? "one" : "all") : doneBefore === "d" ? "one" : undefined;
  return (
    <Stage>
      <EatenTray count={eaten} label="" y={8} glow={glow} />
      <g transform="translate(0 150)">
        {(["n", "d"] as const).map((which) => {
          const y = which === "n" ? 70 : 190;
          const on = lit(which);
          return (
            <g key={which} role="button" aria-label={which === "n" ? `The top number, ${n}` : `The bottom number, ${d}`}
              onPointerDown={() => go(which)} style={{ cursor: "pointer" }}>
              <circle cx={180} cy={y - 26} r={52} fill={on ? TEAL_DARK : "transparent"} className={target === which && !tapped ? "lb-ring" : undefined}
                stroke={target === which && !tapped ? TEAL : "none"} strokeWidth={4} />
              <text x={180} y={y} textAnchor="middle" fontSize={76} fontWeight={900} style={numStyle(which)}>{which === "n" ? n : d}</text>
            </g>
          );
        })}
        <rect x={128} y={98} width={104} height={8} rx={4} fill={INK} />
        {tapped && (
          <g className="lb-pop">
            <rect x={238} y={target === "d" ? 126 : 6} width={116} height={76} rx={16} fill={INK} />
            <text x={296} y={target === "d" ? 158 : 38} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff">
              {target === "d" ? "size of" : "how many"}
            </text>
            <text x={296} y={target === "d" ? 182 : 62} textAnchor="middle" fontSize={15} fontWeight={800} fill="#5ee0d3">
              {target === "d" ? "each piece" : "you ate"}
            </text>
          </g>
        )}
      </g>
      <Hand gesture={tapped ? null : { type: "tap", at: [196, target === "n" ? 196 : 316] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- drag a quarter onto a pizza cut into eighths ---------------------------------

/** Drag one quarter onto a pizza cut into 8: it covers two eighths. */
export function QuarterOnEighths({ api, cue }: { api: StepApi; cue: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const R = { cx: 180, cy: 150, r: 118 };
  const home: [number, number] = [118, 420]; // centre of the loose quarter (its corner)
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
    if (Math.hypot(pos[0] - R.cx, pos[1] - R.cy) < 95) {
      setPos([R.cx, R.cy]);
      setPlaced(true);
      api.sound("nope");
      void api.cue(cue).then(() => api.done());
    } else {
      setPos(home);
    }
  };

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <text x={180} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">A pizza cut into 8</text>
      {Array.from({ length: 8 }, (_, i) => (
        <Piece key={i} cx={R.cx} cy={R.cy} r={R.r} i={i} n={8} gap={0} highlight={placed && i < 2} />
      ))}
      <g onPointerDown={down} style={{ cursor: "grab" }} opacity={placed ? 0.82 : 1}
        className={placed ? undefined : "lb-lift"}>
        <Piece cx={pos[0]} cy={pos[1]} r={R.r} i={0} n={4} gap={0} highlight={!placed} />
      </g>
      {placed && (
        <>
          <path d={wedgePath(R.cx, R.cy, R.r, 0, 4)} fill={TEAL} fillOpacity={0.35} stroke={TEAL_DARK} strokeWidth={5} strokeLinejoin="round" pointerEvents="none" />
          <path d={`M ${R.cx} ${R.cy} L ${R.cx + R.r * Math.cos(-Math.PI / 4)} ${R.cy + R.r * Math.sin(-Math.PI / 4)}`} stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="6 6" />
          <g className="lb-pop">
            <rect x={232} y={26} width={112} height={34} rx={17} fill="#d9534f" />
            <text x={288} y={49} textAnchor="middle" fontSize={16} fontWeight={900} fill="#fff">Too big!</text>
          </g>
          <FracTag x={250} y={90} n={2} d={8} size={16} />
        </>
      )}
      {!placed && <text x={300} y={410} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Your quarter</text>}
      <Hand gesture={placed ? null : { type: "drag", from: [150, 380], to: [215, 120] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- drag pieces into whole pizzas ------------------------------------------------

/** Put `count` quarters back into pizzas: drag (or tap) each into the next free place. */
export function Assemble({ api, count, finale }: { api: StepApi; count: number; finale?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const plates = [{ cx: 92, cy: 120, r: 78 }, { cx: 268, cy: 120, r: 78 }];
  const [placed, setPlaced] = useState(0); // pieces placed so far, in order
  const [drag, setDrag] = useState<{ k: number; x: number; y: number; moved: boolean } | null>(null);
  const traySlot = (k: number): [number, number] => {
    const step = 42;
    const x0 = 180 - ((count - 1) * step) / 2;
    return [x0 + k * step, 380];
  };

  const place = () => {
    const s = placed + 1;
    setPlaced(s);
    if (s === 4) api.sound("chime"); else api.sound("click");
    if (s >= count) setTimeout(() => { api.sound("cheer"); api.done(); }, 500);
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
    setDrag({ ...drag, x, y, moved: drag.moved || Math.hypot(x - traySlot(drag.k)[0], y - traySlot(drag.k)[1]) > 14 });
  };
  const up = () => {
    if (!drag) return;
    const overPlates = drag.y < 230;
    setDrag(null);
    if (overPlates || !drag.moved) place();
  };

  const wholes = Math.floor(placed / 4);
  const rest = placed % 4;
  const doneAll = placed >= count;
  const firstLoose = placed;

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      {plates.map((P, w) => (
        <g key={w}>
          <Plate cx={P.cx} cy={P.cy} r={P.r} />
          {Array.from({ length: 4 }, (_, i) => (w * 4 + i < placed ? <Piece key={i} cx={P.cx} cy={P.cy} r={P.r} i={i} n={4} gap={2} className="lb-pop" /> : null))}
          {w === 0 && wholes >= 1 && (
            <g className="lb-pop">
              <circle cx={P.cx} cy={P.cy + P.r + 30} r={20} fill={TEAL_DARK} />
              <text x={P.cx} y={P.cy + P.r + 39} textAnchor="middle" fontSize={24} fontWeight={900} fill="#fff">1</text>
            </g>
          )}
          {w === 1 && doneAll && rest > 0 && <FracTag x={P.cx} y={P.cy + P.r + 34} n={rest} d={4} size={15} />}
        </g>
      ))}
      {doneAll && finale && (
        <text className="lb-pop" x={180} y={300} textAnchor="middle" fontSize={30} fontWeight={900} fill={INK}>{finale}</text>
      )}
      {!doneAll && <text x={180} y={340} textAnchor="middle" fontSize={14} fontWeight={800} fill="#4d605c">Your pieces</text>}
      {Array.from({ length: count }, (_, k) => {
        if (k < placed) return null;
        const [hx, hy] = traySlot(k);
        const [x, y] = drag?.k === k ? [drag.x, drag.y] : [hx, hy];
        const p = smallPieceAt(x, y - 14, drag?.k === k ? 44 : 30);
        return (
          <g key={k} onPointerDown={down(k)} style={{ cursor: "grab" }}>
            <circle cx={hx} cy={hy} r={22} fill="transparent" />
            <Piece cx={p.cx} cy={p.cy} r={p.r} i={0} n={4} gap={0} />
          </g>
        );
      })}
      <Hand gesture={doneAll ? null : { type: "drag", from: traySlot(firstLoose), to: [placed < 4 ? 92 : 268, 120] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- sort cards into baskets ---------------------------------------------------

export type Card = { n: number; d: number };
const byOne = (c: Card) => (c.n < c.d ? 0 : c.n === c.d ? 1 : 2);
const BY_ONE = ["Less than 1", "Exactly 1", "More than 1"];

/**
 * Drag each fraction card into its basket: by default "less than 1",
 * "exactly 1" or "more than 1"; or pass two or three baskets and a rule.
 */
export function SortGame({ api, cards, baskets: BASKETS = BY_ONE, basketOf = byOne }: {
  api: StepApi; cards: Card[]; baskets?: string[]; basketOf?: (c: Card) => number;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [sorted, setSorted] = useState<(number | null)[]>(() => cards.map(() => null));
  const [drag, setDrag] = useState<{ k: number; dx: number; dy: number; x: number; y: number } | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const home = (k: number): [number, number] => [62 + (k % 3) * 118, 58 + Math.floor(k / 3) * 104];
  const nb = BASKETS.length;
  const bw = (344 - (nb - 1) * 8) / nb;
  const basketX = (b: number) => 8 + b * (bw + 8);
  const basketAt = (x: number) => Math.max(0, Math.min(nb - 1, Math.floor((x - 8) / (bw + 8))));

  const down = (k: number) => (e: React.PointerEvent) => {
    if (!svg.current || sorted[k] !== null) return;
    const [x, y] = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
    const [hx, hy] = home(k);
    setDrag({ k, dx: x - hx, dy: y - hy, x: hx, y: hy });
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svg.current) return;
    const [x, y] = stagePoint(svg.current, e);
    setDrag({ ...drag, x: x - drag.dx, y: y - drag.dy });
  };
  const up = () => {
    if (!drag) return;
    const { k, x, y } = drag;
    setDrag(null);
    if (y < 228) return; // not over a basket: it goes back
    const b = basketAt(x);
    const right = basketOf(cards[k]) === b;
    api.answered({ card: `${cards[k].n}/${cards[k].d}`, basket: b, correct: right });
    if (right) {
      const next = sorted.map((v, j) => (j === k ? b : v));
      setSorted(next);
      api.sound("chime");
      if (next.every((v) => v !== null)) setTimeout(() => { api.sound("cheer"); api.done(); }, 600);
    } else {
      api.sound("nope");
      setWrong(k);
      setTimeout(() => setWrong((w) => (w === k ? null : w)), 1600);
    }
  };

  const firstLeft = sorted.findIndex((v) => v === null);
  const inBasket = (b: number) => cards.map((c, k) => ({ c, k })).filter(({ k }) => sorted[k] === b);

  return (
    <Stage svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      {BASKETS.map((label, b) => {
        const x = basketX(b);
        const hot = drag && drag.y >= 228 && basketAt(drag.x) === b;
        return (
          <g key={b}>
            <rect x={x} y={232} width={bw} height={200} rx={20} fill={hot ? "var(--lb-teal-soft)" : "#fff"} stroke={hot ? TEAL : "#dbe7e4"} strokeWidth={3} />
            <text x={x + bw / 2} y={258} textAnchor="middle" fontSize={15} fontWeight={900} fill={INK}>{label.split(" ").slice(0, -1).join(" ")}</text>
            <text x={x + bw / 2} y={276} textAnchor="middle" fontSize={15} fontWeight={900} fill={INK}>{label.split(" ").slice(-1)}</text>
            {inBasket(b).map(({ c, k }, j) => (
              <g key={k} transform={`translate(${x + bw / 2} ${(nb === 2 ? 304 : 308) + j * (nb === 2 ? 46 : 62)})`}>
                <g className="lb-pop">
                  <MiniFraction x={-16} y={0} n={c.n} d={c.d} size={nb === 2 ? 10 : c.d === 4 ? 13 : 11} />
                  <text x={36} y={7} textAnchor="middle" fontSize={17} fontWeight={900} fill={INK}>{c.n}/{c.d}</text>
                </g>
              </g>
            ))}
          </g>
        );
      })}
      {cards.map((c, k) => {
        if (sorted[k] !== null) return null;
        const [x, y] = drag?.k === k ? [drag.x, drag.y] : home(k);
        const lifted = drag?.k === k;
        return (
          <g key={k} onPointerDown={down(k)} style={{ cursor: "grab" }} className={wrong === k ? "lb-shake" : undefined}>
            <rect x={x - 42} y={y - 46} width={84} height={92} rx={18} fill="#fff" stroke={lifted ? TEAL : "#dbe7e4"} strokeWidth={lifted ? 3 : 2}
              style={{ filter: lifted ? "drop-shadow(0 10px 12px rgba(19,34,31,.25))" : undefined }} />
            {wrong === k ? (
              <MiniFraction x={x} y={y} n={c.n} d={c.d} size={c.d === 4 ? 15 : 12} />
            ) : (
              <>
                <text x={x} y={y - 6} textAnchor="middle" fontSize={32} fontWeight={900} fill={INK}>{c.n}</text>
                <rect x={x - 18} y={y + 2} width={36} height={4} rx={2} fill={INK} />
                <text x={x} y={y + 36} textAnchor="middle" fontSize={32} fontWeight={900} fill={INK}>{c.d}</text>
              </>
            )}
          </g>
        );
      })}
      <Hand gesture={firstLeft < 0 || drag ? null : { type: "drag", from: home(firstLeft), to: [basketX(basketOf(cards[firstLeft])) + bw / 2, 330] }} tick={api.hintTick} />
    </Stage>
  );
}

// ---- choose an answer -----------------------------------------------------------

export type ChoiceMode = "guess" | "count" | "practice" | "check";
export interface ChoiceOption { id: string; label: string; picture?: FractionProps }

/**
 * - guess: remembered, never marked
 * - count: try again until right
 * - practice: right/wrong shown at once, with one line on why
 * - check: scored, nothing shown (the end-of-lesson check)
 */
export function Choice({ api, item, mode, options, correct, why, art, question }: {
  api: StepApi; item: string; mode: ChoiceMode; options: ChoiceOption[]; correct?: string;
  why?: Record<string, string>; art?: ReactNode; question?: FractionProps;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const reveal = mode === "practice" && picked !== null;

  const pick = (o: ChoiceOption) => {
    if (picked && mode !== "count") return;
    const right = o.id === correct;
    api.answered({ item, option: o.id, correct: correct ? right : null, mode });
    if (mode === "guess") {
      setPicked(o.id);
      api.remember("guess", o.label);
      api.sound("pop");
      setTimeout(() => api.done({ option: o.id }), 300);
    } else if (mode === "check") {
      setPicked(o.id);
      api.remember(`check:${item}`, right);
      api.remember(`said:${item}`, o.label);
      api.sound("pop");
      setTimeout(() => api.done({ option: o.id, correct: right }), 300);
    } else if (mode === "count") {
      if (right) { setPicked(o.id); api.sound("chime"); setTimeout(() => api.done({ option: o.id }), 400); }
      else { api.sound("nope"); setShake(o.id); setTimeout(() => setShake(null), 500); if (why?.[o.id]) void api.cue(why[o.id]); }
    } else {
      setPicked(o.id);
      api.sound(right ? "chime" : "nope");
      const line = why?.[o.id];
      if (line) void api.cue(line).then(() => api.done({ option: o.id, correct: right }));
      else setTimeout(() => api.done({ option: o.id, correct: right }), 900);
    }
  };

  const pictures = options.some((o) => o.picture);
  return (
    <div className="flex flex-1 flex-col">
      {art && <Stage height={230}>{art}</Stage>}
      {question && <div className="my-4 flex justify-center"><FractionVisualizer {...question} /></div>}
      <div className={`mt-auto grid gap-3 pt-3 ${pictures ? "grid-cols-3" : "grid-cols-1"}`}>
        {options.map((o) => {
          const isRight = o.id === correct;
          const state = reveal ? (isRight ? "right" : o.id === picked ? "wrong" : "idle") : picked === o.id ? "picked" : "idle";
          const look = {
            right: "border-[var(--lb-good)] bg-[var(--lb-good-bg)]",
            wrong: "border-[var(--lb-bad)] bg-[var(--lb-bad-bg)]",
            picked: "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]",
            idle: "border-[var(--lb-border)] bg-white",
          }[state];
          return (
            <button key={o.id} onClick={() => pick(o)}
              className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-xl font-extrabold transition active:scale-[0.98] ${look} ${shake === o.id ? "lb-shake-html" : ""}`}>
              {o.picture ? <span className="flex flex-col items-center gap-1"><FractionVisualizer {...o.picture} size={o.picture.size ?? 56} /><span>{o.label}</span></span> : o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---- rate the lesson -------------------------------------------------------------

export function Rate({ api }: { api: StepApi }) {
  const [picked, setPicked] = useState<string | null>(null);
  const choose = (v: "happy" | "sad") => {
    if (picked) return;
    setPicked(v);
    api.remember("rating", v);
    api.answered({ rating: v });
    api.sound(v === "happy" ? "cheer" : "pop");
    setTimeout(() => api.done({ rating: v }), 500);
  };
  const face = (v: "happy" | "sad") => (
    <button key={v} onClick={() => choose(v)} aria-label={v === "happy" ? "I liked it" : "I didn't like it"}
      className={`flex flex-col items-center gap-2 rounded-3xl border-2 p-5 transition ${picked === v ? "border-[var(--lb-teal)] bg-[var(--lb-teal-soft)]" : "border-[var(--lb-border)] bg-white"}`}>
      <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill={v === "happy" ? "#ffd166" : "#c9d8d4"} />
        <circle cx="34" cy="40" r="5" fill={INK} /><circle cx="62" cy="40" r="5" fill={INK} />
        <path d={v === "happy" ? "M28 58 Q48 78 68 58" : "M30 70 Q48 54 66 70"} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
      <span className="text-lg font-extrabold">{v === "happy" ? "Yes!" : "Not really"}</span>
    </button>
  );
  return <div className="mt-8 grid grid-cols-2 gap-4">{face("happy")}{face("sad")}</div>;
}

// ---- small pictures for "show" steps ----------------------------------------------

export function Confetti() {
  const colors = ["#00b3a4", "#ffd166", "#ef476f", "#118ab2", "#e9b872"];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i} className="lb-confetti" style={{
          left: `${(i * 37) % 100}%`, background: colors[i % colors.length],
          animationDelay: `${(i % 10) * 0.08}s`, animationDuration: `${1.6 + (i % 5) * 0.25}s`,
        }} />
      ))}
    </div>
  );
}

export { Bar, FracTag, MiniFraction, Piece, Plate, WholePizza };
