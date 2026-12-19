"use client";

// Touches new in lesson 4 (a fraction is one number): a chocolate bar over a
// number line. Cut the bar (and the line) into equal pieces, tap the marks to
// count along the line, and drag a fraction card to its place on the line.
// Same touches as lessons 1–3 (swipe to cut, tap, drag and snap); each block
// calls api.done() when finished.

import { useRef, useState } from "react";
import { FracTag, Hand, INK, TEAL, TEAL_DARK, stagePoint, type Gesture } from "./art";
import { Stage } from "./blocks";
import { CHOC, CHOC_EDGE } from "./blocks2";
import type { StepApi } from "./types";

/** The line runs from x = X0 (zero) to X0 + W (one, or two when max is 2). */
export const X0 = 30;
const W = 300;
export const LINE_Y = 160;
const BAR_BOTTOM = 112;
const TAG_Y = 232;
const TRAY_Y = 306;
const EPS = 1e-6;
/** Chocolate not counted yet (tap the marks). */
const PALE = "#e3cbb4";

const xOf = (v: number, max: number) => X0 + (v * W) / max;
const same = (a: number, b: number) => Math.abs(a - b) < EPS;
/** Values k/d from 0 to max. */
const steps = (d: number, max: number) => Array.from({ length: max * d + 1 }, (_, k) => k / d);

/** One chocolate bar row: the bar is cut at `cuts`; pieces before `shade` are chocolate, the rest `rest` (white). */
export interface BarRow { cuts: number[]; shade: number; rest?: string }
/** A bar cut into d pieces per whole, with the first n chocolate. */
export const rowOf = (n: number, d: number, max: number): BarRow => ({ cuts: steps(d, max).slice(1, -1), shade: n / d });

export interface Pin { n: number; d: number; row?: 0 | 1; color?: string }

/**
 * A chocolate bar (one whole per unit) over a number line from 0 to `max`.
 * - ticks: the marks on the line (0, 1 and 2 are always drawn, taller, with labels)
 * - bars: rows of chocolate, the lowest right above the line
 * - guides: dotted lines where a cut is still to be made
 * - pins: fractions placed on the line, a dot with a tag below
 */
export function LineArt({ max = 1, ticks, bars, guides = [], pins = [], rings = [], snap }: {
  max?: 1 | 2; ticks: number[]; bars: BarRow[]; guides?: number[]; pins?: Pin[];
  /** Ticks to pulse as tap targets. */
  rings?: number[];
  /** A tick the dragged card would land on. */
  snap?: number | null;
}) {
  const x = (v: number) => xOf(v, max);
  const rowH = bars.length > 1 ? 36 : 64;
  return (
    <g>
      {bars.map((row, b) => {
        const y = BAR_BOTTOM - (bars.length - b) * rowH - (bars.length - 1 - b) * 8;
        const edges = [0, ...[...row.cuts, ...Array.from({ length: max - 1 }, (_, k) => k + 1)].sort((p, q) => p - q), max]
          .filter((v, i, a) => i === 0 || !same(v, a[i - 1]));
        return (
          <g key={b}>
            {edges.slice(0, -1).map((a, i) => {
              const z = edges[i + 1];
              const whole = Number.isInteger(Math.round(z * 1e6) / 1e6) && z < max;
              return (
                <rect key={i} x={x(a) + 1.5} y={y} width={x(z) - x(a) - (whole ? 5 : 3)} height={rowH} rx={4}
                  fill={a < row.shade - EPS ? CHOC : row.rest ?? "#fff"} stroke={CHOC_EDGE} strokeWidth={2.5} />
              );
            })}
          </g>
        );
      })}
      {guides.map((g) => (
        <g key={`g${g}`}>
          <path d={`M ${x(g)} 14 V ${LINE_Y + 16}`} stroke={TEAL_DARK} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
          <circle cx={x(g)} cy={10} r={7} fill={TEAL_DARK} />
        </g>
      ))}
      <line x1={X0 - 8} x2={xOf(max, max) + 14} y1={LINE_Y} y2={LINE_Y} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d={`M ${xOf(max, max) + 10} ${LINE_Y - 7} l 9 7 l -9 7`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {ticks.filter((t) => !Number.isInteger(Math.round(t * 1e6) / 1e6)).map((t) => (
        <line key={`t${t}`} x1={x(t)} x2={x(t)} y1={LINE_Y - 9} y2={LINE_Y + 9} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      ))}
      {Array.from({ length: max + 1 }, (_, k) => (
        <g key={`w${k}`}>
          <line x1={x(k)} x2={x(k)} y1={LINE_Y - 15} y2={LINE_Y + 15} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <text x={x(k)} y={LINE_Y + 40} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>{k}</text>
        </g>
      ))}
      {rings.map((t) => (
        <circle key={`r${t}`} cx={x(t)} cy={LINE_Y} r={16} fill="none" stroke={TEAL} strokeWidth={4} className="lb-ring" />
      ))}
      {snap != null && <circle cx={x(snap)} cy={LINE_Y} r={14} fill="var(--lb-teal-soft)" stroke={TEAL} strokeWidth={4} />}
      {pins.map((p, k) => {
        const px = x(p.n / p.d);
        const ty = TAG_Y + (p.row ?? 0) * 50;
        return (
          <g key={`p${k}`}>
            <path d={`M ${px} ${BAR_BOTTOM} V ${ty - 18}`} stroke={p.color ?? TEAL_DARK} strokeWidth={3} strokeDasharray="3 6" strokeLinecap="round" />
            <circle cx={px} cy={LINE_Y} r={9} fill={p.color ?? TEAL_DARK} stroke="#fff" strokeWidth={3} className="lb-pop" />
            <FracTag x={px} y={ty} n={p.n} d={p.d} size={16} color={p.color ?? INK} />
          </g>
        );
      })}
    </g>
  );
}

// ---- cut the bar and the line into equal pieces ---------------------------------

/** The bar over 0–1 is in `from` pieces; swipe down each dotted line until it is in `to`. */
export function CutLine({ api, from, to }: { api: StepApi; from: number; to: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number] | null>(null);
  const have = steps(from, 1).slice(1, -1);
  const all = steps(to, 1).slice(1, -1);
  const [cut, setCut] = useState<number[]>([]);
  const [crunch, setCrunch] = useState(0);
  const left = all.filter((v) => !have.some((h) => same(h, v)) && !cut.some((c) => same(c, v)));
  const cuts = [...have, ...cut];

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!left.length || !svg.current) return;
    start.current = stagePoint(svg.current, e);
    svg.current.setPointerCapture(e.pointerId);
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!left.length || !svg.current || !start.current) return;
    const [x0, y0] = start.current;
    const [x1, y1] = stagePoint(svg.current, e);
    start.current = null;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const swiped = dy > 50 && dx < dy * 0.8;
    const tapped = dx < 12 && dy < 12 && y1 < LINE_Y + 30;
    if (!swiped && !tapped) return;
    const at = swiped ? (x0 + x1) / 2 : x1;
    const near = left.map((v) => ({ v, gap: Math.abs(xOf(v, 1) - at) })).sort((a, b) => a.gap - b.gap)[0];
    if (!near || near.gap > 24) return;
    const next = [...cut, near.v];
    setCut(next);
    setCrunch((c) => c + 1);
    api.sound("crunch");
    if (next.length + have.length >= all.length) setTimeout(() => api.done(), 650);
  };

  const g = left[0];
  const gesture: Gesture | null = g === undefined ? null : { type: "swipe", from: [xOf(g, 1) + 2, 16], to: [xOf(g, 1) + 2, LINE_Y + 14] };
  return (
    <Stage height={260} svgRef={svg} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}>
      <LineArt ticks={cuts} bars={[{ cuts, shade: 1 }]} guides={left} />
      {crunch > 0 && (
        <g key={crunch} className="lb-burst">
          <rect x={232} y={214} width={96} height={30} rx={15} fill="#00695f" />
          <text x={280} y={234} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">CRUNCH!</text>
        </g>
      )}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}

// ---- tap the marks to count along the line ---------------------------------------

/** The line 0–1 in d pieces: tap each mark; it gets its name (k/d) and the bar fills up to it. */
export function TapMarks({ api, d, cues }: { api: StepApi; d: number; cues: string[] }) {
  const [named, setNamed] = useState<number[]>([]);
  const busy = useRef(false);
  const inner = Array.from({ length: d - 1 }, (_, k) => k + 1);
  const left = inner.filter((k) => !named.includes(k));
  const tap = (k: number) => {
    if (named.includes(k) || busy.current) return;
    const next = [...named, k];
    setNamed(next);
    api.sound("chime");
    const finished = next.length === inner.length;
    if (finished) busy.current = true;
    void api.cue(cues[k - 1] ?? "").then(() => { if (finished) api.done(); });
  };
  const shade = named.length ? Math.max(...named) / d : 0;
  const ticks = steps(d, 1);
  return (
    <Stage height={270}>
      <LineArt ticks={ticks} bars={[{ cuts: ticks.slice(1, -1), shade, rest: PALE }]} rings={left.map((k) => k / d)}
        pins={named.map((k) => ({ n: k, d }))} />
      {inner.map((k) => (
        <rect key={k} x={xOf(k / d, 1) - 22} y={LINE_Y - 60} width={44} height={110} fill="transparent"
          role="button" aria-label={`Mark ${k}`} style={{ cursor: "pointer" }} onPointerDown={() => tap(k)} />
      ))}
      <Hand gesture={left.length ? { type: "tap", at: [xOf(left[0] / d, 1), LINE_Y] } : null} tick={api.hintTick} />
    </Stage>
  );
}

// ---- drag a fraction card to its place on the line ---------------------------------

export interface LineCard { n: number; d: number; again: string }

/**
 * Cards in a tray under a line from 0 to `max`, marked in 1/d steps. Drag a
 * card onto the line: it snaps to the nearest mark. Right place: it stays,
 * with a chime. Anywhere else: it slides back and the voice says `again`.
 */
export function PlaceOnLine({ api, max = 1, d, cards, placed: placedBefore = [], showWhere = true }: {
  api: StepApi; max?: 1 | 2; d: number; cards: LineCard[]; placed?: Pin[];
  /** The hand drags the card to its place; false ("your turn"): only up to the line. */
  showWhere?: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [drag, setDrag] = useState<{ k: number; dx: number; dy: number; x: number; y: number } | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const home = (k: number): [number, number] => [180 + (k - (cards.length - 1) / 2) * 100, TRAY_Y];
  const snapOf = (x: number) => Math.max(0, Math.min(max, Math.round(((x - X0) / W) * max * d) / d));
  const over = (y: number) => y < 268;

  const down = (k: number) => (e: React.PointerEvent) => {
    if (!svg.current || placed.includes(k)) return;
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
    if (!over(y)) return; // not near the line: it goes back
    const c = cards[k];
    const at = snapOf(x);
    const right = same(at, c.n / c.d);
    api.answered({ card: `${c.n}/${c.d}`, at: Math.round(at * max * d) + "/" + d, correct: right });
    if (right) {
      const next = [...placed, k];
      setPlaced(next);
      api.sound(next.length === cards.length ? "cheer" : "chime");
      if (next.length === cards.length) setTimeout(() => api.done(), 700);
    } else {
      api.sound("nope");
      setWrong(k);
      setTimeout(() => setWrong((w) => (w === k ? null : w)), 900);
      void api.cue(c.again);
    }
  };

  const first = cards.findIndex((_, k) => !placed.includes(k));
  const gesture: Gesture | null = first < 0 || drag ? null
    : { type: "drag", from: home(first), to: [showWhere ? xOf(cards[first].n / cards[first].d, max) : home(first)[0], LINE_Y + 6] };
  const ticks = steps(d, max);
  return (
    <Stage height={352} svgRef={svg} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
      <LineArt max={max} ticks={ticks} bars={[{ cuts: ticks.slice(1, -1), shade: max }]}
        pins={[...placedBefore, ...placed.map((k) => ({ n: cards[k].n, d: cards[k].d }))]}
        snap={drag && over(drag.y) ? snapOf(drag.x) : null} />
      {cards.map((c, k) => {
        if (placed.includes(k)) return null;
        const lifted = drag?.k === k;
        const [x, y] = lifted ? [drag.x, drag.y] : home(k);
        return (
          <g key={k} onPointerDown={down(k)} style={{ cursor: "grab" }} className={wrong === k ? "lb-shake" : lifted ? undefined : "lb-lift"}>
            <rect x={x - 34} y={y - 40} width={68} height={80} rx={16} fill="#fff" stroke={lifted ? TEAL : "#dbe7e4"} strokeWidth={lifted ? 3 : 2}
              style={{ filter: lifted ? "drop-shadow(0 10px 12px rgba(19,34,31,.25))" : undefined }} />
            <text x={x} y={y - 6} textAnchor="middle" fontSize={28} fontWeight={900} fill={INK}>{c.n}</text>
            <rect x={x - 16} y={y + 1} width={32} height={4} rx={2} fill={INK} />
            <text x={x} y={y + 32} textAnchor="middle" fontSize={28} fontWeight={900} fill={INK}>{c.d}</text>
          </g>
        );
      })}
      <Hand gesture={gesture} tick={api.hintTick} />
    </Stage>
  );
}
