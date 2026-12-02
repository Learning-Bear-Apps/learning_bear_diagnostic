// Misconception catalogue for the Grade 6 fractions pilot.
// Codes are shared with the Flutter app (phase 2) and must not change once live.
// Source of truth for the list: learning-bear-scene-dsl/proposals/test-and-cure.md

export type MisconceptionCode =
  | "FR.UNEQUAL_PARTS"
  | "FR.TWO_NUMBERS"
  | "FR.BIGGER_DENOM"
  | "FR.PART_PART"
  | "FR.NOT_ABOVE_ONE"
  | "FR.EQUIV_DIFFERENT"
  | "FR.ADD_ACROSS";

export interface Misconception {
  code: MisconceptionCode;
  /** Short label a parent understands. */
  title: string;
  /** What the child believes, in plain words. */
  belief: string;
  /** Why it matters later, so the parent sees the cost of leaving it. */
  whyItMatters: string;
  /** What a child who has it right understands. Shown under "strengths". */
  strength: string;
}

// Prerequisite order: earlier gaps are fixed first (see proposal, section 3).
export const MISCONCEPTIONS: Misconception[] = [
  {
    code: "FR.UNEQUAL_PARTS",
    title: "Parts don't have to be equal",
    belief:
      "Thinks any 3 pieces make \"thirds\", even when the pieces are different sizes.",
    whyItMatters:
      "Every fraction idea rests on equal parts. Without it, comparing and adding fractions becomes guesswork.",
    strength: "Knows fractions need equal parts",
  },
  {
    code: "FR.TWO_NUMBERS",
    title: "A fraction is two separate numbers",
    belief:
      "Reads 3/8 as \"a 3 and an 8\" and thinks it's bigger than 1/2 because 3 and 8 are bigger numbers.",
    whyItMatters:
      "Children who don't see a fraction as one amount struggle with decimals, percentages and ratios in Grades 7–8.",
    strength: "Sees a fraction as one amount",
  },
  {
    code: "FR.BIGGER_DENOM",
    title: "Bigger bottom number means bigger fraction",
    belief: "Thinks 1/8 is more than 1/4 because 8 is more than 4.",
    whyItMatters:
      "This one quietly breaks comparing, ordering and adding fractions, and it often survives into Grade 8.",
    strength: "Knows more pieces means smaller pieces",
  },
  {
    code: "FR.PART_PART",
    title: "Compares to the leftover, not the whole",
    belief:
      "Sees 3 shaded and 5 unshaded and says 3/5 instead of 3/8.",
    whyItMatters:
      "Mixing up \"part of the whole\" with \"part to part\" causes errors in ratio and probability later.",
    strength: "Compares the part to the whole",
  },
  {
    code: "FR.NOT_ABOVE_ONE",
    title: "Fractions can't be more than 1",
    belief: "Believes a fraction is always less than one whole, so 5/4 \"isn't allowed\".",
    whyItMatters:
      "Mixed numbers, measurement and the number line all need fractions above 1.",
    strength: "Understands fractions can be more than 1",
  },
  {
    code: "FR.EQUIV_DIFFERENT",
    title: "Same amount, different names, seen as different",
    belief: "Thinks 2/4 is more than 1/2 because it has more pieces.",
    whyItMatters:
      "Adding fractions and simplifying both depend on seeing that 1/2, 2/4 and 4/8 are the same amount.",
    strength: "Recognises equivalent fractions",
  },
  {
    code: "FR.ADD_ACROSS",
    title: "Adds tops and bottoms",
    belief: "Writes 1/2 + 1/3 = 2/5 by adding the top numbers and the bottom numbers.",
    whyItMatters:
      "This rule \"looks right\" and gets marked wrong all the way through school until the idea behind it is fixed.",
    strength: "Adds fractions as amounts",
  },
];

export const MISCONCEPTION_BY_CODE = Object.fromEntries(
  MISCONCEPTIONS.map((m) => [m.code, m]),
) as Record<MisconceptionCode, Misconception>;
