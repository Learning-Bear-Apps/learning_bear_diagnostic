// The 2-week program, made concrete: a day-by-day plan built from the child's
// own gaps, shown with the offer. It describes what the parent would buy; it is
// not the program itself (that is phase 2, see docs/free-first-fix.md).

import type { MisconceptionCode } from "@/content/misconceptions";

export interface PlanTopic {
  /** Short skill name a parent recognises. */
  title: string;
  /** What the child does on those days. */
  doing: string;
}

export const GAP_TOPICS: Record<MisconceptionCode, PlanTopic> = {
  "FR.UNEQUAL_PARTS": { title: "Equal parts", doing: "Cut rotis and bars fairly, and spot the unfair cuts." },
  "FR.TWO_NUMBERS": { title: "A fraction is one number", doing: "Put fractions on a number line and compare them by size, not by their digits." },
  "FR.BIGGER_DENOM": { title: "Comparing fractions", doing: "Cut the same roti into 2, 4 and 8 pieces and see one piece get smaller." },
  "FR.PART_PART": { title: "Part of the whole", doing: "Count the shaded part against all the pieces, not against the leftover." },
  "FR.NOT_ABOVE_ONE": { title: "Fractions above 1", doing: "Shade past one whole roti and write it as 5/4, 7/4 and 1 and 3/4." },
  "FR.EQUIV_DIFFERENT": { title: "Equivalent fractions", doing: "Re-cut 1/2 into 2/4 and 4/8 and see that the amount doesn't change." },
  "FR.ADD_ACROSS": { title: "Adding fractions", doing: "Make the pieces the same size first, then add. Check the answer is bigger than each part." },
};

/** Class 7 topics that fill the days a child's gaps don't need. */
const STRETCH: PlanTopic[] = [
  { title: "Fractions on the number line", doing: "Place and order fractions, including ones above 1." },
  { title: "Fractions of a quantity", doing: "1/3 of 12 sweets, 3/4 of an hour: fractions in everyday problems." },
  { title: "Adding and subtracting fractions", doing: "Add and take away fractions with different denominators, using pictures first." },
];

export interface PlanBlock extends PlanTopic {
  from: number;
  to: number;
  kind: "gap" | "fixed" | "stretch" | "review" | "recheck";
}

const GAP_DAYS = 12; // days 1–12; day 13 is review, day 14 is the re-check
const MAX_PER_GAP = 4;
const FIXED_DAYS = 2; // a gap fixed in the free session only needs locking in

/**
 * Splits days 1–12 across the child's gaps in prerequisite order (earlier gaps
 * get any spare day), at most 4 days each. A gap already fixed in the free
 * session gets 2 days. Days left over go to Class 7 stretch topics.
 */
export function buildPlan(gaps: MisconceptionCode[], fixed: MisconceptionCode | null = null): PlanBlock[] {
  const days: number[] = gaps.map((c) => (c === fixed ? FIXED_DAYS : 0));
  const open = gaps.map((c, i) => (c === fixed ? -1 : i)).filter((i) => i >= 0);
  let left = GAP_DAYS - days.reduce((s, d) => s + d, 0);
  if (open.length) {
    const per = Math.min(MAX_PER_GAP, Math.floor(left / open.length));
    for (const i of open) days[i] = Math.max(1, per);
    left = GAP_DAYS - days.reduce((s, d) => s + d, 0);
    for (const i of open) {
      if (left <= 0) break;
      if (days[i] < MAX_PER_GAP) { days[i] += 1; left -= 1; }
    }
  }

  const blocks: PlanBlock[] = [];
  let day = 1;
  gaps.forEach((c, i) => {
    if (days[i] <= 0) return;
    const t = GAP_TOPICS[c];
    blocks.push(c === fixed
      ? { ...t, doing: `Started today ✅ Now we make it stick. ${t.doing}`, from: day, to: day + days[i] - 1, kind: "fixed" }
      : { ...t, from: day, to: day + days[i] - 1, kind: "gap" });
    day += days[i];
  });
  for (const s of STRETCH) {
    if (day > GAP_DAYS) break;
    const to = Math.min(GAP_DAYS, day + MAX_PER_GAP - 1);
    blocks.push({ ...s, from: day, to, kind: "stretch" });
    day = to + 1;
  }
  blocks.push(
    { title: "Mixed review", doing: "Everything from the two weeks, mixed together, so it holds up in a test.", from: 13, to: 13, kind: "review" },
    { title: "Re-take the check", doing: "The same kind of 5-minute check. You see which gaps are now fixed.", from: 14, to: 14, kind: "recheck" },
  );
  return blocks;
}

/**
 * One line on who made the program, shown under the plan. Leave null until the
 * real wording is agreed: an invented "about us" line would be worse than none.
 */
export const MAKER_LINE: string | null = "Made by Siva Prasad, an engineer and a parent of a Class 6 child.";
