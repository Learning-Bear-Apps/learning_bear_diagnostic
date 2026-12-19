# Lesson 7: Taking away fractions

Gap: the subtraction form of **FR.ADD_ACROSS** (43% of `child` reports,
14–19 Dec, for adding): takes away the tops and the bottoms,
3/4 − 1/2 = 2/2. The report's plan promises "Add and take away fractions with
different denominators, using pictures first" (`src/content/plan.ts`).

It continues lesson 3's story into taking away: "same amount, different
pieces, so make the pieces the same size, then take away". It adds a sense
check that guards against the mistake: after taking away, the answer must be
smaller than what you started with (lesson 3's check was "bigger than each
part").

Built at `/lesson/7` (`src/lessons/lesson7.tsx`, new touches in
`src/lessons/blocks7.tsx`). The spoken lines are in
`src/lessons/lines/subtracting-fractions.json` (English, Bhavesh) and
`subtracting-fractions.hi.json` (Hindi, Aarti); those files are the source of
truth.

The lesson teaches with 5/8 − 2/8, 3/4 − 1/2, 4/5 − 1/5, 7/8 − 1/4 (chocolate)
and Anil's 7/8 − 1/2 = 6/6. The end check uses fresh numbers for the same two
kinds of question: 5/6 − 1/3, and spotting Riya's "tops and bottoms" answer to
3/8 − 1/4.

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Kabir has three quarters of a pizza. He eats half a pizza. How much is left? | Guesses 2/2 · **1/4** · 1/2 (3/4 pizza − half pizza = ?) | Guess kept for 3.5. |
| 1.2 | Let's find out. First, an easier one. | — | — |

### 2. Same-size pieces (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | Meera has five eighths of a pizza. Tap two pieces to eat them. | Taps two of the five eighths | *Munch*; the piece goes, "One eighth", "Two eighths"; "eaten 2/8". |
| 2.2 | How much pizza is left? | Chooses **3/8** · 2/8 · 7/8 | Wrong: "Count the pieces left: one, two, three." Try again. |
| 2.3 | Five eighths take away two eighths is three eighths. The pieces are still eighths, so the bottom stays eight. | — | **5/8 − 2/8 = 3/8**, bottoms in teal. |

### 3. Different sizes: make them the same (~70 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Kabir eats half a pizza, but a half is bigger than his pieces. Cut this half so its pieces are quarters. | Swipes across the half (lesson 2's re-cut) | *Crunch.* Two quarters, labelled 1/4. |
| 3.2 | A half is two quarters! Tap two pieces of his pizza. | Taps two of Kabir's three quarters | *Munch*, "One quarter", "Two quarters. That's half a pizza!" |
| 3.3 | How much pizza does Kabir have left? | Chooses **1/4** · 2/2 · 1/2 | Wrong: "Only one piece is left, and it's a quarter." |
| 3.4 | Three quarters take away a half is three quarters take away two quarters: one quarter. | — | **3/4 − 1/2 = 3/4 − 2/4 = 1/4** |
| 3.5 | Calls back to the guess. | — | — |

### 4. The sense check (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Many children take away the tops and the bottoms, and get two halves. But two halves is a whole pizza! Can Kabir have more pizza after eating some? | Chooses Yes · **No** (3/4 pizza beside the 2/2 whole) | A reply for each: eating can't give you more pizza. |
| 4.2 | When you take away, the answer must be smaller than what you started with. If it's bigger, something went wrong. | — | 3/4 "start" beside 2/2 "answer? bigger ✗". |

### 5. The rule (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | Taking away works just like adding. Make the pieces the same size, then take away the tops and keep the bottom. | — | 3/4 − 2/4 = 1/4, bottoms in teal. |
| 5.2 | Four fifths take away one fifth? | Chooses **3/5** · 3/0 · 5/5 (pizza in fifths) | A reply for each; 5/5 is named as adding, and bigger than the start. |

### 6. Your turn: chocolate (~70 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Seven eighths take away one quarter. Cut the bottom bar so its pieces are eighths. | Swipes across the "take away" bar (1/4) | *Crunch.* It shows 2/8. |
| 6.2 | One quarter is two eighths. Tap two dark pieces of the top bar to eat them. | Taps two dark eighths | *Munch*, "One eighth", "Two eighths". |
| 6.3 | How much chocolate is left now? | Chooses **5/8** · 6/4 · 6/8 (top bar only) | Wrong: "Count the dark pieces: one … five." |
| 6.4 | Seven eighths take away one quarter is seven eighths take away two eighths: five eighths. | — | **7/8 − 1/4 = 7/8 − 2/8 = 5/8** |

### 7. Catch the mistake (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Anil says seven eighths take away one half is six sixths. What is it really? | Chooses **3/8** · 6/6 · 6/8 (pizza 7/8) | A reply for each: a half is four eighths. |
| 7.2 | Always do the sense check. Six sixths is a whole pizza, more than the seven eighths Anil started with. | — | 7/8 "start" beside 6/6 "bigger ✗". |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Two last questions. | — |
| 8.2 | What is five sixths take away one third? | `check.sub.1`: 4/3 · 4/6 · **3/6** |
| 8.3 | Riya says three eighths take away one quarter is two quarters. Is she right? | `check.sub.2`: "Yes, it's 2/4" · **"No, it's 1/8"** · "No, it's 2/8" |
| 8.4 | Well done! You finished lesson 7. | Confetti. |

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after shows the guess and the two
check answers.

## New touches (`blocks7.tsx`)

- **Eat pieces** (2.1, 3.2): lesson 1's tap-to-eat, on a pizza cut into any
  number of pieces with some already gone. Which pieces were eaten is kept, so
  the next pictures match.
- **Cut the "take away" bar** (6.1): lesson 3's bar cut, on a quarter.
- **Eat from a bar** (6.2): tap dark pieces to eat them.

Reused: `ReCutHalf` (lesson 2) for 3.1, `PartPizza`, `Choice`, `Rate`.

## Voice

55 clips each. English: `node scripts/tts-elevenlabs.mjs subtracting-fractions
--voice Bhavesh`. Hindi: `node scripts/tts-sarvam.mjs subtracting-fractions
--speaker aarti_hi_customer --model bulbul:v4-flash --pace 0.9`. After changing
a line, re-voice it with `--only <id>`.

## To decide

- The fractions check has no subtraction item, so the parent's "before" is the
  lesson's own guess (3/4 − 1/2), not a check answer.
- 8.2's right answer is 3/6, not 1/2; the lesson doesn't simplify (except in
  passing in lessons 2 and 3).
- 5.2 offers 3/0 as the "tops and bottoms" answer to 4/5 − 1/5. It is a real
  mistake children make, but a fraction over 0 hasn't been met; it may puzzle
  more than teach.
