// The rules of one proof, with no screen code: which moves are true, what each needs first,
// and what to say when a move doesn't work.
//
// TP and TQ are tangents to a circle with centre O. Prove ∠PTQ = 2∠OPQ. (NCERT Class 10, ch. 10)
//
// Both usual routes work: through triangle TPQ (a, i1, s1, p, d) and through triangle OPQ and
// the quadrilateral (p, q, k, i2, s2).

export type FactId = "a" | "p" | "q" | "i1" | "i2" | "s1" | "s2" | "k" | "d";
export type ToolId = "tangents" | "radius" | "isosceles" | "sum" | "split";

/** A line of the proof, as it would be written in the exam. */
export const FACTS: Record<FactId, { line: string; why: string; needs: FactId[] }> = {
  a: { line: "TP = TQ", why: "Tangents from an outside point are equal", needs: [] },
  p: { line: "∠OPT = 90°", why: "A tangent is perpendicular to the radius at the point of contact", needs: [] },
  q: { line: "∠OQT = 90°", why: "A tangent is perpendicular to the radius at the point of contact", needs: [] },
  i1: { line: "∠TPQ = ∠TQP", why: "Angles opposite equal sides, in △TPQ", needs: ["a"] },
  i2: { line: "OP = OQ, so ∠OPQ = ∠OQP", why: "Radii are equal, and angles opposite equal sides are equal", needs: [] },
  s1: { line: "∠TPQ = 90° − ½∠PTQ", why: "Angle sum of △TPQ: ∠PTQ + 2∠TPQ = 180°", needs: ["i1"] },
  s2: { line: "∠POQ = 180° − 2∠OPQ", why: "Angle sum of △OPQ: ∠POQ + 2∠OPQ = 180°", needs: ["i2"] },
  k: { line: "∠POQ + ∠PTQ = 180°", why: "Angles of OPTQ add up to 360°, and two of them are 90°", needs: ["p", "q"] },
  d: { line: "∠OPQ = 90° − ∠TPQ", why: "∠OPT is made of ∠OPQ and ∠TPQ", needs: ["p"] },
};

export const TOOLS: { id: ToolId; name: string; ask: string; places: { id: string; name: string }[] }[] = [
  { id: "tangents", name: "Equal tangents", ask: "Which two lengths does it make equal?", places: [
    { id: "TP-TQ", name: "TP and TQ" }, { id: "OP-OQ", name: "OP and OQ" }, { id: "TP-PQ", name: "TP and PQ" } ] },
  { id: "radius", name: "Radius meets tangent at 90°", ask: "Where is that right angle?", places: [
    { id: "TPQ", name: "∠TPQ" }, { id: "OPT", name: "∠OPT" }, { id: "OQT", name: "∠OQT" } ] },
  { id: "isosceles", name: "Equal sides, equal angles", ask: "In which triangle?", places: [
    { id: "OPT", name: "△OPT" }, { id: "TPQ", name: "△TPQ" }, { id: "OPQ", name: "△OPQ" } ] },
  { id: "sum", name: "Angles add up", ask: "In which shape?", places: [
    { id: "OPQ", name: "△OPQ" }, { id: "TPQ", name: "△TPQ" }, { id: "OPTQ", name: "OPTQ (4 sides)" } ] },
  { id: "split", name: "Split a big angle", ask: "Which angle is made of two smaller ones?", places: [
    { id: "PTQ", name: "∠PTQ" }, { id: "OPT", name: "∠OPT" }, { id: "OQT", name: "∠OQT" } ] },
];

export type MoveResult = { ok: true; add: FactId; say?: string } | { ok: false; kind: "wrong" | "early" | "again" | "detour"; say: string };

const early = (say: string): MoveResult => ({ ok: false, kind: "early", say });
const wrong = (say: string): MoveResult => ({ ok: false, kind: "wrong", say });

/** What happens when a tool is used in a place, given what's proved so far. */
export function tryMove(have: ReadonlySet<FactId>, tool: ToolId, place: string): MoveResult {
  const add = (id: FactId, say?: string): MoveResult =>
    have.has(id) ? { ok: false, kind: "again", say: "You already have that line. What does it let you do next?" } : { ok: true, add: id, say };
  switch (`${tool}:${place}`) {
    case "tangents:TP-TQ": return add("a");
    case "tangents:OP-OQ": return wrong("They are equal, but because they're radii. This tool is only for tangents.");
    case "tangents:TP-PQ": return wrong("PQ isn't a tangent: it cuts through the circle. Which two lines only touch it?");

    case "radius:OPT": return add("p");
    case "radius:OQT": return add("q");
    case "radius:TPQ": return wrong("PQ isn't a radius: it doesn't go to the centre O. Which line from P does?");

    case "isosceles:TPQ": return have.has("a") ? add("i1") : early("Good triangle. But which two of its sides are equal, and how do you know? Prove that first.");
    case "isosceles:OPQ": return add("i2");
    case "isosceles:OPT": return wrong("OP is a radius and TP is a tangent. Drag T: TP changes and OP doesn't, so they aren't equal in general.");

    case "sum:TPQ": return have.has("i1") ? add("s1") : early("True, but it leaves you with two unknown angles, ∠TPQ and ∠TQP. Can you show they're equal first?");
    case "sum:OPQ": return have.has("i2") ? add("s2") : early("True, but it leaves you with two unknown angles, ∠OPQ and ∠OQP. Can you show they're equal first?");
    case "sum:OPTQ":
      if (have.has("p") && have.has("q")) return add("k");
      if (have.has("p") || have.has("q")) return early(`Nearly. The four angles add up to 360°. You know the one at ${have.has("p") ? "P" : "Q"}. What about the one at ${have.has("p") ? "Q" : "P"}?`);
      return early("The four angles add up to 360°, but you don't know any of them yet. Can you find the ones at P and Q?");

    case "split:OPT": return have.has("p") ? add("d") : early("Good idea: ∠OPT is ∠OPQ and ∠TPQ together. But how big is ∠OPT? Find that first.");
    case "split:OQT": return { ok: false, kind: "detour", say: "That works at Q, but the question asks about ∠OPQ. Which angle has ∠OPQ inside it?" };
    case "split:PTQ": return wrong("Nothing is drawn through T to split ∠PTQ. Look for an angle that PQ cuts in two.");
  }
  return wrong("That doesn't work here.");
}

const PAIRS: { pair: [FactId, FactId]; lines: string[] }[] = [
  { pair: ["s1", "d"], lines: ["∠OPQ = 90° − (90° − ½∠PTQ)", "∠OPQ = ½∠PTQ", "∴ ∠PTQ = 2∠OPQ"] },
  { pair: ["s2", "k"], lines: ["(180° − 2∠OPQ) + ∠PTQ = 180°", "∴ ∠PTQ = 2∠OPQ"] },
];

/** The last step: two proved lines that together give the answer. Null if these two don't. */
export function finish(x: FactId, y: FactId): string[] | null {
  return PAIRS.find(({ pair: [a, b] }) => (a === x && b === y) || (a === y && b === x))?.lines ?? null;
}

export const canFinish = (have: ReadonlySet<FactId>) => PAIRS.some(({ pair }) => pair.every((f) => have.has(f)));

/** Only the lines the ending really uses, in the order they were proved. */
export function neededLines(order: readonly FactId[], x: FactId, y: FactId): FactId[] {
  const used = new Set<FactId>();
  const walk = (id: FactId) => { used.add(id); FACTS[id].needs.forEach(walk); };
  walk(x); walk(y);
  return order.filter((id) => used.has(id));
}

const ROUTE_1: FactId[] = ["a", "i1", "s1", "p", "d"];
const ROUTE_2: FactId[] = ["i2", "s2", "p", "q", "k"];

/** The line to hint at next: the route with fewer lines left to prove. */
export function nextFact(have: ReadonlySet<FactId>): FactId | null {
  if (canFinish(have)) return null;
  const left = (r: FactId[]) => r.filter((f) => !have.has(f));
  const one = left(ROUTE_1), two = left(ROUTE_2);
  return (two.length < one.length ? two : one)[0];
}

/** Three hints for each line: a question, then the tool, then the whole move. */
export const HINTS: Record<FactId | "finish", [string, string, string]> = {
  a: ["Look at T. What kind of lines leave it?", "Two tangents from the same point. Try “Equal tangents”.", "Use “Equal tangents” on TP and TQ."],
  i1: ["You know TP = TQ. What kind of triangle does that make?", "Try “Equal sides, equal angles”.", "Use “Equal sides, equal angles” in △TPQ."],
  s1: ["Two angles of △TPQ are equal. Can you write them using ∠PTQ?", "Try “Angles add up”.", "Use “Angles add up” in △TPQ."],
  p: ["You need the angle where the circle and the tangent meet. What's special there?", "Try “Radius meets tangent at 90°”.", "Use “Radius meets tangent at 90°” at ∠OPT."],
  d: ["Look at P. PQ cuts a 90° angle into two parts. Which ones?", "Try “Split a big angle”.", "Use “Split a big angle” on ∠OPT."],
  i2: ["OP and OQ are both radii. What does that tell you about △OPQ?", "Try “Equal sides, equal angles”.", "Use “Equal sides, equal angles” in △OPQ."],
  s2: ["Two angles of △OPQ are equal. What's left for ∠POQ?", "Try “Angles add up”.", "Use “Angles add up” in △OPQ."],
  q: ["You know the angle at P. Is Q any different?", "Try “Radius meets tangent at 90°” again.", "Use “Radius meets tangent at 90°” at ∠OQT."],
  k: ["You know two angles of the four-sided shape OPTQ. What about the other two?", "Try “Angles add up”.", "Use “Angles add up” in OPTQ."],
  finish: ["You have everything you need. Which two of your lines share an angle?", "Tap “Join two lines” and look for an angle you can replace.", ""],
};

export function hintFor(have: ReadonlySet<FactId>, level: number): string {
  const next = nextFact(have);
  if (next) return HINTS[next][Math.min(level, 2)];
  if (level < 2) return HINTS.finish[level];
  const pair = PAIRS.find(({ pair }) => pair.every((f) => have.has(f)))!.pair;
  return `Join “${FACTS[pair[0]].line}” and “${FACTS[pair[1]].line}”.`;
}
