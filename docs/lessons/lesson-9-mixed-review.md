# Lesson 9: Mixed review

Aim (from `src/content/plan.ts`): everything from the two weeks, mixed
together, so it holds up in a test. A school test doesn't say "this is the
adding question": the child has to spot what kind of question it is. So the
topics come interleaved, not in lesson order, and every beat is short.

Paid lesson (after lessons 7 and 8, before the re-check in lesson 10). It
covers lessons 1–6 (fractions above 1, equivalent fractions, adding, a
fraction is one number, comparing, equal parts and part of the whole) and
has one item each on taking away fractions (lesson 7) and a fraction of a
number (lesson 8). It doesn't depend on lessons 7 and 8's files.

Built at `/lesson/9` (`src/lessons/lesson9.tsx`; the one new touch is in
`src/lessons/blocks9.tsx`). The spoken lines are in
`src/lessons/lines/mixed-review.json` (English, Bhavesh) and
`mixed-review.hi.json` (Hindi, Aarti); those files are the source of truth.

## The shape

Each beat is a **"remember?"**: one picture and one or two spoken lines
that recall the idea, then a **mixed practice question**. Every answer is
answered back by voice: right gets a chime and a short reply saying why;
wrong gets a shake, the option is crossed out, a spoken hint (often with a
picture that helps, e.g. the bar re-cut into sixths, the sweets shared into
four groups), and the child tries again. Two touch tasks from earlier
lessons keep it hands-on: lesson 1's sort game and lesson 4's number line.

Order: above 1 → comparing → equivalent → number line → adding → part of the
whole → taking away → fraction of a number → check.

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Welcome back; today mixes everything. Kabir says one half plus one quarter is two sixths. Is he right? | Guesses Yes · **No** (half a pizza + a quarter = "2/6") | Guess kept for 6.1. |
| 1.2 | Let's warm up. We'll come back to Kabir soon. | — | — |

### 2. Fractions above 1 (lesson 1)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | Remember five quarters? Four quarters make one whole pizza; one more makes five over four. | — | A whole pizza and a quarter; **5/4 = 1 + 1/4**. |
| 2.2 | Sort these: less than one, exactly one, more than one. | Drags 7/5, 3/8, 6/6 into baskets (lesson 1's `SortGame`) | Right: *chime*. Wrong basket: it slides back showing its picture. Stuck: "Top bigger than the bottom: more than one." |

### 3. Comparing (lesson 5)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Remember: more pieces, smaller pieces. One eighth is smaller than one quarter. | — | Lesson 5's pizzas in 2, 4, 8 with one piece of each stacked. |
| 3.2 | Which is bigger: one third or one fifth? | 1/5 · **1/3** · Same | Right: "A pizza cut into three has bigger pieces…". 1/5: "Five is a bigger number, but fifths are smaller pieces." Same: "Which pieces are bigger?" Hint picture: a third and a fifth of a pizza. |

### 4. Equivalent fractions (lesson 2)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Remember: half a pizza is two quarters, and four eighths. Same amount, more pieces. | — | Lesson 2's three halves, **1/2 = 2/4 = 4/8**. |
| 4.2 | This bar is in thirds, two dark. Which fraction is the same amount? | 2/6 · **4/6** · 3/4 | Right: "two thirds become four sixths". Wrong: the bar is re-cut into sixths ("? / 6") with a hint to count the dark pieces. |

### 5. A fraction is one number (lesson 4)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | Remember: a fraction is one number, with its place on the line. Further along means bigger. | — | 3/4 and 5/4 on a line from 0 to 2. |
| 5.2 | This line is cut into thirds. Drag each card to its place. | Drags 2/3 and 4/3 onto a 0–2 line in thirds (lesson 4's `PlaceOnLine`, the hand only shows the lift) | Right: *chime*. Wrong: slides back, "count two (four) marks from zero". |
| 5.3 | Four thirds is further along, so bigger, and past one whole. | — | Both pinned. |

### 6. Adding (lesson 3), back to the guess

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Calls back to the guess (right / other). Kabir added tops and bottoms; halves and quarters are different pieces; one half is two quarters; two quarters plus one quarter is three quarters. | — | "1/2 + 1/4 = 2/6 ✗", pizza with 3/4, **2/4 + 1/4 = 3/4**. |
| 6.2 | Your turn. One quarter plus one eighth? | **3/8** · 2/12 · 2/8 | Right: "one quarter is two eighths…". 2/12: "That adds the tops and bottoms, like Kabir." 2/8: "a quarter is bigger than an eighth." Hint picture: the quarter re-cut into two eighths, "2/8 + 1/8". |

### 7. Equal parts and part of the whole (lesson 6)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Remember: a fraction only counts equal pieces, and the bottom counts every piece. | — | Sam's unequal pizza "not quarters ✗"; a pizza in sixths numbered 1–6, "6 in all". |
| 7.2 | Meera made three pieces of this bar dark. What fraction is dark? | 3/5 · **3/8** · 5/8 | Right: "three out of eight in all". 3/5: "That compares dark with light." 5/8: "That's the light part." |

### 8. Taking away (lesson 7) and a fraction of a number (lesson 8)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 8.1 | Taking away works like adding: same-size pieces, the bottom stays the same. | — | A pizza in eighths, 3 left; **5/8 − 2/8 = 3/8**. |
| 8.2 | Anil has three quarters of a pizza and eats one quarter. How much is left? | **2/4** · 2/0 · 4/4 | Right: "two quarters, half a pizza". 2/0: "Don't take away the bottoms." 4/4: "He ate a piece, so less, not more." |
| 8.3 | For one third of twelve sweets, share them into three equal groups: four each. | — | Twelve sweets in three groups, one highlighted; **1/3 of 12 = 4**. |
| 8.4 | Meera gives one quarter of her twelve sweets to Sam. How many? | **3** · 4 · 8 | Right: "four groups, three in each". Wrong: the sweets regroup into four boxes of three, with a hint. |

### 9. End-of-lesson check: scored, no hints, one try

Three topics, fresh numbers, none seen in lessons 1–8's checks.

| # | Says | Child does |
|---|---|---|
| 9.1 | Three last questions, all mixed up. Just do your best. | — |
| 9.2 | Each bar is one whole. How much chocolate is dark? | Two bars in fifths, 6 shaded: 6/10 · **6/5** · 1/5 (FR.NOT_ABOVE_ONE) |
| 9.3 | Which fraction is the same amount as three quarters? | 3/8 · **6/8** · 4/3 (FR.EQUIV_DIFFERENT) |
| 9.4 | One half plus one sixth? | 2/8 · **4/6** · 2/6 (FR.ADD_ACROSS) |
| 9.5 | Well done! You finished lesson 9. | Confetti. |

### 10. Rating and hand-back

Rate, then hand back. The parent's before/after shows the guess (Kabir's
sum) and the three check answers.

## New touch (`blocks9.tsx`)

- **`Quiz`**: a choice that answers back every pick by voice, crosses out a
  wrong pick, can swap in a hint picture after the first wrong pick, and
  lets the child try again. (Lessons 1–6's `Choice` either ends the step on
  any pick, with a reply, or lets the child retry without a reply on the
  right answer; the review asks for both.)

## Voice

57 clips each. English: `node scripts/tts-elevenlabs.mjs mixed-review --voice
Bhavesh`. Hindi: `node scripts/tts-sarvam.mjs mixed-review --speaker
aarti_hi_customer --model bulbul:v4-flash --pace 0.9`. After changing a line,
re-voice it with `--only <id>`. The main path is about 3 minutes of speech;
with the child's touches, about 6 minutes.

## To decide

- The check covers three of the most common gaps (above 1, equivalent,
  adding). Comparing, the number line, equal parts, taking away and fraction
  of a number are practised but not scored; lesson 10's re-check scores them.
- 8.2 offers "2/0" as the take-away-the-bottoms answer. It's what children
  write, but it isn't a number; swap it for another wrong answer if it
  confuses.
- Sweets are drawn as wrapped sweets; lesson 8 may use another picture for
  sharing. Make them match once lesson 8 lands.
