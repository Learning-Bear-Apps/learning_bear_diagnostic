# Lesson 6: Equal parts and part of the whole

Gaps: **FR.UNEQUAL_PARTS** (14% of `child` reports, 14–19 Dec): calls a shape
cut into pieces of different sizes "quarters" or "thirds"; and
**FR.PART_PART** (7%): compares the shaded part with the unshaded part, e.g.
calls 3 shaded of 8 "3/5".

Paid lesson (one of 4–6 in `../free-lessons-plan.md`). It goes under lessons
1–3: a fraction only counts equal pieces, and the bottom number counts every
piece in the whole. Fair cuts come first, because counting pieces means
nothing until the pieces are equal.

Built at `/lesson/6` (`src/lessons/lesson6.tsx`, new touches in
`src/lessons/blocks6.tsx`). The spoken lines are in
`src/lessons/lines/equal-parts.json` (English, Bhavesh) and
`equal-parts.hi.json` (Hindi, Aarti); those files are the source of truth.
Course.tsx still shows lesson 6 as locked.

The lesson teaches with Sam's pizza cut into four unequal pieces, a fair cut
into quarters, a fair/unfair sort of six shapes, 2/5 of a chocolate bar, 1/6
of a pizza, Sam's "third" that is really a half, and 3/7 of a bar. The end
check uses the fractions check's own kinds of question
(`fr6.unequal_parts.1`, `fr6.part_part.1`, `fr6.two_numbers.1`) with new
numbers: fifths, 2/7, and a bar in three unequal parts.

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Sam cuts a pizza into four pieces for four friends. Is each piece one quarter? | Guesses Yes · **No** (the pizza is cut into four pieces of clearly different sizes) | Guess kept for 2.3. |
| 1.2 | Let's look closely. | — | — |

### 2. Sam's pizza isn't fair (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | You're hungry. Which piece would you take? Tap it. | Taps any piece | It slides out. Biggest: "Good choice! That's the biggest piece." Other: "Look at the big piece over there! Everyone would grab that one." |
| 2.2 | Is that fair? Drag the smallest piece onto the biggest one. | Drags the small slice onto the big one (a tap also works) | *Click.* It snaps inside the big piece; the uncovered part is outlined in red. "Too small! It covers only a bit of the big piece." |
| 2.3 | Calls back to the guess: the pieces aren't the same size, so they aren't quarters. A quarter is one of four equal pieces. | — | "Not quarters ✗" |

### 3. Cut it fairly (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Let's make it fair. Cut this pizza into four equal pieces. | Swipes down, then across (lesson 1's cut) | *Crunch* on each cut. |
| 3.2 | Are the pieces the same size now? Tap each piece. | Taps all four | Each shows 1/4. |
| 3.3 | Four equal pieces. Now each piece really is one quarter. That's fair! | — | "Equal pieces: quarters ✓" |

### 4. Be the judge (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Tap every one that's cut fairly, into equal pieces. | Taps among six cards: pizza in 4 unequal, bar in 4 equal, pizza in 3 equal, bar in 3 unequal, pizza in 6 equal, pizza in 3 unequal (a half and two quarters) | Fair: *chime*, the card goes teal with 1/4, 1/3 or 1/6, "Fair! Every piece is the same size." Unfair: *nope*, shake, red cross, "Not fair. The pieces are different sizes." Done when all three fair ones are found. |
| 4.2 | A fraction only counts equal pieces. Four pieces are only quarters if they are all the same size. | — | Sam's pizza "4 pieces ✗" beside "4 quarters ✓". |

### 5. Count every piece (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | This bar has five equal pieces. Make two of them dark. | Taps two pieces (tap again to undo) | Each turns chocolate; "2 dark", *chime*. |
| 5.2 | How much is dark? First count all the pieces, dark and light. Tap each one. | Taps all five | Each gets a number and the voice counts: one … five! "5 pieces in all". |
| 5.3 | Two dark pieces, out of five in all: two fifths. The top counts the dark pieces; the bottom counts every piece. | — | **2/5**, "dark pieces" by the 2, "every piece" by the 5. |

### 6. The bottom is the whole, not the leftover (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Maya ate one piece of this pizza. What fraction did she eat? | Chooses **1/6** · 1/5 · 5/6 (pizza in sixths, one piece gone) | A reply for each; 1/5 is named as comparing with the pieces left over. |
| 6.2 | The bottom number is all the pieces in the whole, not just the ones left over. | — | The six pieces, the eaten one included, are numbered 1–6. |

### 7. Your turn (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Sam cuts a pizza into three pieces and takes the big one. He says, I have one third. Is he right? | Chooses "Yes, it's 1/3" · **"No, the pieces aren't equal"** | Either way: "Sam's piece is really half the pizza!" |
| 7.2 | What fraction of this bar is dark? | Chooses 3/4 · **3/7** · 4/7 (bar of 7, 3 dark) | Wrong: "Count every piece, dark and light. There are seven." Try again. |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Three last questions. Just do your best. | — |
| 8.2 | Which one is cut into fifths? | Like `fr6.unequal_parts.1`: circles in 6 equal · 5 unequal · **5 equal** |
| 8.3 | What fraction of the circle is shaded? | Like `fr6.part_part.1`: 7 equal parts, 2 shaded: 2/5 · **2/7** · 5/7 |
| 8.4 | What fraction of this bar is shaded? | Like `fr6.two_numbers.1`: bar in 3 unequal parts, the smallest shaded: 1/3 · **Not 1/3: the pieces aren't equal** · 1/2 |
| 8.5 | Well done! You finished lesson 6. | Confetti. |

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after shows the guess and the three
check answers.

## New touches (`blocks6.tsx`)

- **Pizza cut at any angles** (`Slice`, `CutAt`): the unequal pizzas.
- **Pick a piece** (2.1) and **lay the small piece on the big one** (2.2):
  lesson 1's tap and drag-and-snap.
- **Be the judge** (4.1): tap the fair ones; unfair ones shake and are crossed.
- **Shade, then count** a bar of five (5.1, 5.2).

## Voice

53 clips each. English: `node scripts/tts-elevenlabs.mjs equal-parts --voice
Bhavesh`. Hindi: `node scripts/tts-sarvam.mjs equal-parts --speaker
aarti_hi_customer --model bulbul:v4-flash --pace 0.9`. After changing a line,
re-voice it with `--only <id>`.

## To decide

- Three check items instead of two, because the lesson covers two gaps; 8.2
  and 8.4 both test FR.UNEQUAL_PARTS (the fractions check has two items for it).
- The check's pictures are the fractions check's teal circles and bars, not
  pizza, so the child meets the same kind of picture they got wrong.
