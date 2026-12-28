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
  { id: "split", name: "Split an angle", ask: "Which angle does the line PQ cut into two?", places: [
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

/**
 * The last step: put one line inside another. `into` still has an angle the answer doesn't want
 * (`swap`), and `from` says what that angle is in terms of the one it does (`want`).
 */
export interface Ending { into: FactId; from: FactId; swap: string; want: string; lines: string[] }
const ENDINGS: Ending[] = [
  { into: "k", from: "s2", swap: "∠POQ", want: "∠OPQ", lines: ["(180° − 2∠OPQ) + ∠PTQ = 180°", "∴ ∠PTQ = 2∠OPQ"] },
  { into: "d", from: "s1", swap: "∠TPQ", want: "∠PTQ", lines: ["∠OPQ = 90° − (90° − ½∠PTQ)", "∠OPQ = ½∠PTQ", "∴ ∠PTQ = 2∠OPQ"] },
];

export const endingFor = (have: ReadonlySet<FactId>): Ending | null => ENDINGS.find((e) => have.has(e.into) && have.has(e.from)) ?? null;

/** Why a line can't be used in the last step. */
export function whyNot(e: Ending, id: FactId): string {
  if (id === e.into) return `That's the line we're changing. Which other line tells you what ${e.swap} is?`;
  if (FACTS[id].line.includes(e.swap)) return `It has ${e.swap}, but it doesn't bring in ${e.want}. Look for one with both.`;
  return `That line doesn't have ${e.swap} in it. Look for one with ${e.swap} and ${e.want}.`;
}

/** Only the lines the ending really uses, in the order they were proved. */
export function neededLines(order: readonly FactId[], e: Ending): FactId[] {
  const used = new Set<FactId>();
  const walk = (id: FactId) => { used.add(id); FACTS[id].needs.forEach(walk); };
  walk(e.into); walk(e.from);
  return order.filter((id) => used.has(id));
}

/** What a new line is good for: says where the proof has got to, without naming the next tool. */
export function afterLine(id: FactId, have: ReadonlySet<FactId>): string {
  switch (id) {
    case "a": return "Yes. So △TPQ has two equal sides.";
    case "i1": return "Yes. So you can now write ∠TPQ using only the orange angle.";
    case "s1": return "Yes! ∠TPQ is now linked to the orange angle. Link ∠TPQ to the blue one too, and you're nearly done.";
    case "p": return "Yes. PQ cuts that 90° into two parts, and one of them is the blue angle.";
    case "q": return have.has("p") ? "Yes. Now you know two angles of the four-sided shape OPTQ." : "Yes. The same thing happens at P.";
    case "d": return "Yes! ∠TPQ is now linked to the blue angle. Link ∠TPQ to the orange one too, and you're nearly done.";
    case "i2": return "Yes. So △OPQ has two equal angles, and one of them is the blue angle.";
    case "s2": return "Yes! ∠POQ is now linked to the blue angle. Link ∠POQ to the orange one too, and you're nearly done.";
    case "k": return "Yes! ∠POQ is now linked to the orange angle. Link ∠POQ to the blue one too, and you're nearly done.";
  }
}

const ROUTE_1: FactId[] = ["a", "i1", "s1", "p", "d"];
const ROUTE_2: FactId[] = ["i2", "s2", "p", "q", "k"];

/** The line to hint at next: the route with fewer lines left to prove. */
export function nextFact(have: ReadonlySet<FactId>): FactId | null {
  if (endingFor(have)) return null;
  const left = (r: FactId[]) => r.filter((f) => !have.has(f));
  const one = left(ROUTE_1), two = left(ROUTE_2);
  return (two.length < one.length ? two : one)[0];
}

/** Something on the picture that can blink: a side, an angle, a right angle, equal marks, or a shape. */
export type Mark = "TP" | "TQ" | "OP" | "OQ" | "PQ" | "=T" | "=O" | "∠PTQ" | "∠OPQ" | "∠OQP" | "∠TPQ" | "∠TQP" | "∠POQ" | "∠OPT" | "∠OQT" | "△TPQ" | "△OPQ" | "△OPT" | "OPTQ";
/** One thing said, and what blinks while it's said. */
export interface Beat { say: string; show?: Mark[] }

/** First hint: show why the next line is true, on the picture. Choosing the tool is left to the student. */
export const SHOW: Record<FactId, [Beat, Beat]> = {
  a: [{ say: "TP and TQ both start at T, and both just touch the circle.", show: ["TP", "TQ"] }, { say: "Tangents from the same point are equal.", show: ["TP", "TQ", "=T"] }],
  i1: [{ say: "TP and TQ are equal.", show: ["TP", "TQ", "=T"] }, { say: "So the two angles opposite them are equal too.", show: ["∠TPQ", "∠TQP"] }],
  s1: [{ say: "These two angles are equal.", show: ["∠TPQ", "∠TQP"] }, { say: "Together with the orange angle, they add up to 180°.", show: ["△TPQ", "∠PTQ"] }],
  p: [{ say: "OP is a radius, and TP is a tangent.", show: ["OP", "TP"] }, { say: "They always meet at 90°.", show: ["∠OPT"] }],
  d: [{ say: "This whole angle at P is 90°.", show: ["∠OPT"] }, { say: "The line PQ cuts it into two parts: the blue angle, and ∠TPQ.", show: ["PQ", "∠OPQ", "∠TPQ"] }],
  i2: [{ say: "OP and OQ are both radii, so they're equal.", show: ["OP", "OQ", "=O"] }, { say: "So the two angles opposite them are equal too.", show: ["∠OPQ", "∠OQP"] }],
  s2: [{ say: "These two angles are equal.", show: ["∠OPQ", "∠OQP"] }, { say: "Together with ∠POQ, they add up to 180°.", show: ["△OPQ", "∠POQ"] }],
  q: [{ say: "OQ is a radius, and TQ is a tangent.", show: ["OQ", "TQ"] }, { say: "They meet at 90° too, just like at P.", show: ["∠OQT"] }],
  k: [{ say: "OPTQ has four sides, so its angles add up to 360°.", show: ["OPTQ"] }, { say: "The ones at P and Q are 90° each, so the other two add up to 180°.", show: ["∠OPT", "∠OQT", "∠POQ", "∠PTQ"] }],
};

/** Second hint: the whole move. */
export const TELL: Record<FactId, string> = {
  a: "Use “Equal tangents” on TP and TQ.",
  i1: "Use “Equal sides, equal angles” in △TPQ.",
  s1: "Use “Angles add up” in △TPQ.",
  p: "Use “Radius meets tangent at 90°” at ∠OPT.",
  d: "Use “Split an angle” on ∠OPT.",
  i2: "Use “Equal sides, equal angles” in △OPQ.",
  s2: "Use “Angles add up” in △OPQ.",
  q: "Use “Radius meets tangent at 90°” at ∠OQT.",
  k: "Use “Angles add up” in OPTQ.",
};

/** What a proved line is about, to blink when it's added. */
export const RESULT: Record<FactId, Mark[]> = {
  a: ["TP", "TQ", "=T"], i1: ["∠TPQ", "∠TQP"], s1: ["∠TPQ", "∠PTQ"], p: ["∠OPT"], q: ["∠OQT"],
  d: ["∠OPQ", "∠TPQ"], i2: ["OP", "OQ", "=O", "∠OPQ", "∠OQP"], s2: ["∠POQ", "∠OPQ"], k: ["∠POQ", "∠PTQ"],
};

/** The place a move was tried, so a wrong move can be seen too. */
export function placeMarks(tool: ToolId, place: string): Mark[] {
  if (tool === "tangents") return place.split("-") as Mark[];
  if (place === "OPTQ") return ["OPTQ"];
  return [`${tool === "radius" || tool === "split" ? "∠" : "△"}${place}` as Mark];
}

const colour = (angle: string) => (angle === "∠OPQ" ? "the blue angle" : "the orange angle");
/** The last step, said and shown. */
export const endingBeats = (e: Ending): Beat[] => [
  { say: SAY.enough },
  { say: `This line still has ${e.swap} in it.`, show: [e.swap as Mark] },
  { say: `Tap the line that lets you swap ${e.swap} for ${colour(e.want)}.`, show: [e.swap as Mark, e.want as Mark] },
];
export const endingHint = (e: Ending): Beat => ({ say: `This line tells you what ${e.swap} is, using ${colour(e.want)}. Tap it.`, show: [e.swap as Mark, e.want as Mark] });

/** Everything else the page says. */
export const SAY = {
  notice: "What do you notice about the two angles?",
  check: "Check the numbers. Drag T somewhere else and look again.",
  right: "It's true everywhere you tried. But the examiner will ask: why must it always be true?",
  intro: "Link the orange angle to the blue one. Pick a tool to start, or tap Hint and I'll show you on the picture.",
  enough: "Yes! That's everything you need. One last step.",
  proved: "Proved! The orange angle is double the blue one, wherever T is.",
  read: "This is how to write it in the exam. Read it once, then hide it.",
  write: "Now write the whole proof in your notebook.",
  alone: "Here's a new one. Do it on paper, on your own.",
};

/** The move that proves each line, so a hint can point at it, or do it. */
export const MOVE: Record<FactId, { tool: ToolId; place: string }> = {
  a: { tool: "tangents", place: "TP-TQ" }, p: { tool: "radius", place: "OPT" }, q: { tool: "radius", place: "OQT" },
  i1: { tool: "isosceles", place: "TPQ" }, i2: { tool: "isosceles", place: "OPQ" },
  s1: { tool: "sum", place: "TPQ" }, s2: { tool: "sum", place: "OPQ" }, k: { tool: "sum", place: "OPTQ" }, d: { tool: "split", place: "OPT" },
};
