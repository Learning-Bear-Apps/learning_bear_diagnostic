// Free practice sheet: short at-home activities for each misconception, given
// to parents who leave a WhatsApp number on the early-access screen. Uses
// things every home has (roti, paper, a chocolate bar). Each activity is about
// 10 minutes and works on the idea, not on drill.

import type { MisconceptionCode } from "@/content/misconceptions";

export interface Activity {
  title: string;
  /** What you need. */
  needs: string;
  steps: string[];
  /** What to listen for: the sign the right idea is landing. */
  lookFor: string;
}

export const PRACTICE: Record<MisconceptionCode, Activity[]> = {
  "FR.UNEQUAL_PARTS": [
    {
      title: "Fair shares",
      needs: "A roti or a sheet of paper",
      steps: [
        "Tear it into 3 pieces of clearly different sizes. Ask: \"Is each piece one third?\"",
        "Ask: \"If three friends got these, would it be fair?\"",
        "Now fold a fresh sheet into 3 equal strips and compare.",
      ],
      lookFor: "\"They have to be the same size, or it isn't a third.\"",
    },
    {
      title: "Spot the fake",
      needs: "Pen and paper",
      steps: [
        "Draw 4 rectangles. Split two into equal quarters and two into unequal ones.",
        "Ask your child to circle only the ones that really show quarters, and say why.",
      ],
      lookFor: "Rejecting the unequal ones even when there are 4 pieces.",
    },
    {
      title: "Fold it equal",
      needs: "Paper strips",
      steps: [
        "Ask your child to fold a strip into halves, then quarters, then eighths.",
        "Before unfolding each time, ask how they made sure the parts are equal.",
      ],
      lookFor: "Lining up the edges carefully before creasing.",
    },
  ],
  "FR.TWO_NUMBERS": [
    {
      title: "Where does it live?",
      needs: "A long strip of paper marked 0 at one end and 1 at the other",
      steps: [
        "Ask your child to put 1/2, 3/8 and 3/4 on the strip by folding.",
        "Ask: \"Is 3/8 more or less than a half?\" and check with the folds.",
      ],
      lookFor: "Treating each fraction as one spot on the line, not as two numbers.",
    },
    {
      title: "How much chocolate?",
      needs: "A chocolate bar with squares (or a drawn one)",
      steps: [
        "Ask: \"Would you rather have 3/8 or 1/2 of this bar?\"",
        "Let them break both amounts off and compare.",
      ],
      lookFor: "Talking about the amount, not \"3 and 8 are bigger numbers\".",
    },
    {
      title: "Say it as an amount",
      needs: "Nothing",
      steps: [
        "Read fractions aloud as amounts: \"three eighths\" means 3 pieces when the whole is cut into 8.",
        "Ask your child to explain 5/6 the same way, then draw it.",
      ],
      lookFor: "Linking the bottom number to the size of the pieces.",
    },
  ],
  "FR.BIGGER_DENOM": [
    {
      title: "Share the roti",
      needs: "Two rotis (or paper circles)",
      steps: [
        "Cut one into 4 equal parts and one into 8.",
        "Ask: \"Which piece would you rather eat, one of these or one of those?\"",
        "Ask: \"Why are the pieces smaller when there are more of them?\"",
      ],
      lookFor: "\"More pieces means smaller pieces.\"",
    },
    {
      title: "Party guests",
      needs: "Nothing",
      steps: [
        "Ask: \"One cake, 4 friends or 10 friends: when do you get a bigger slice?\"",
        "Then: \"So which is bigger, 1/4 or 1/10?\"",
      ],
      lookFor: "Using the sharing story to answer without being told.",
    },
    {
      title: "Strip ladder",
      needs: "Paper strips of equal length",
      steps: [
        "Fold strips into halves, quarters and eighths, and lay them one under another.",
        "Ask your child to point to 1/2, 1/4 and 1/8 and put them in order of size.",
      ],
      lookFor: "Ordering 1/8 < 1/4 < 1/2 by looking, then explaining why.",
    },
  ],
  "FR.PART_PART": [
    {
      title: "Count the whole",
      needs: "8 buttons, coins or beads of two colours",
      steps: [
        "Lay out 3 red and 5 blue. Ask: \"What fraction is red?\"",
        "If they say 3/5, ask: \"How many are there altogether?\" and let them recount.",
      ],
      lookFor: "Counting all 8 before writing the bottom number.",
    },
    {
      title: "Shade and say",
      needs: "Pen and paper",
      steps: [
        "Draw a bar split into 6 equal parts and shade 2.",
        "Ask your child to say both: \"2 out of 6 are shaded\" and \"2 shaded for every 4 not shaded\".",
      ],
      lookFor: "Seeing that the fraction compares the part with the whole.",
    },
    {
      title: "Snack check",
      needs: "Any snack in pieces",
      steps: [
        "Eat some of a plate of pieces. Ask: \"What fraction did we eat? What fraction is left?\"",
        "Check that the two fractions add up to the whole plate.",
      ],
      lookFor: "Using the total on the bottom both times.",
    },
  ],
  "FR.NOT_ABOVE_ONE": [
    {
      title: "More than one roti",
      needs: "Two rotis (or paper circles), each cut into 4",
      steps: [
        "Take 5 quarters. Ask: \"How many quarters? Is it more than one roti?\"",
        "Write it as 5/4 and as 1 and 1/4.",
      ],
      lookFor: "Accepting 5/4 as a real amount bigger than one.",
    },
    {
      title: "Keep counting",
      needs: "A paper strip marked 0, 1 and 2",
      steps: [
        "Count in halves along the strip: 1/2, 2/2, 3/2, 4/2.",
        "Ask: \"Where is 3/2? Is it allowed?\"",
      ],
      lookFor: "Carrying on past 1 without stopping.",
    },
    {
      title: "Recipe double",
      needs: "Nothing",
      steps: [
        "Ask: \"A recipe needs 3/4 cup of milk. We are making it twice. How much milk?\"",
        "Talk about 6/4 cups and what it looks like in real cups.",
      ],
      lookFor: "Being comfortable with an answer above 1.",
    },
  ],
  "FR.EQUIV_DIFFERENT": [
    {
      title: "Cut it again",
      needs: "A roti or paper circle",
      steps: [
        "Cut it in half. Then cut each half again.",
        "Ask: \"Did the amount on your plate change, or just the number of pieces?\"",
      ],
      lookFor: "\"It's the same amount, just more pieces.\"",
    },
    {
      title: "Strip match",
      needs: "Paper strips folded into halves, quarters and eighths",
      steps: [
        "Ask your child to find every strip piece that covers exactly one half.",
        "Write the names: 1/2 = 2/4 = 4/8.",
      ],
      lookFor: "Seeing different names for the same length.",
    },
    {
      title: "Money names",
      needs: "Nothing",
      steps: [
        "Ask: \"Is half of ₹100 the same as two quarters of ₹100?\"",
        "Ask your child to make up another pair like that.",
      ],
      lookFor: "Inventing their own equivalent pair.",
    },
  ],
  "FR.ADD_ACROSS": [
    {
      title: "Does 2/5 make sense?",
      needs: "Paper strips",
      steps: [
        "Show 1/2 and 1/3 with strips and put them end to end.",
        "Ask: \"Is that more or less than a half?\" Then compare with 2/5, which is less than a half.",
      ],
      lookFor: "Noticing that 1/2 + 1/3 must be more than 1/2, so 2/5 can't be right.",
    },
    {
      title: "Same-size pieces first",
      needs: "Paper circles cut into 6",
      steps: [
        "Show that 1/2 is 3/6 and 1/3 is 2/6 by laying pieces on top.",
        "Now add: 3 sixths and 2 sixths make 5 sixths.",
      ],
      lookFor: "\"You can only add pieces once they're the same size.\"",
    },
    {
      title: "Estimate before you add",
      needs: "Nothing",
      steps: [
        "Before any fraction sum, ask: \"About how big will the answer be? More than 1? Less than 1/2?\"",
        "Check the worked answer against the guess.",
      ],
      lookFor: "Catching their own wrong answer because it doesn't fit the estimate.",
    },
  ],
};

/** Activities for a parent: the child's gaps, or two "stay ahead" ones if none. */
export function practiceFor(codes: string[]): { code: MisconceptionCode; activities: Activity[] }[] {
  const known = codes.filter((c): c is MisconceptionCode => c in PRACTICE);
  const picked: MisconceptionCode[] = known.length ? known : ["FR.NOT_ABOVE_ONE", "FR.ADD_ACROSS"];
  return picked.map((code) => ({ code, activities: PRACTICE[code] }));
}
