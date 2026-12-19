# Lesson 8: Fractions of a quantity

Aim (from `src/content/plan.ts`): "1/3 of 12 sweets, 3/4 of an hour: fractions
in everyday problems." The gap it closes: children who read "1/3 of 12" as 3
(the bottom number itself) or as 12 − 3 = 9, because they have only met a
fraction as part of one shape, never of a set of things.

Paid lesson (after lessons 4–6 in `../free-lessons-plan.md`). It builds on
lesson 6 (the bottom number counts equal pieces) and turns it round: to find a
fraction of an amount, **the bottom number says how many equal groups to
make; the top number says how many groups to take.** The child shares first,
then takes.

Built at `/lesson/8` (`src/lessons/lesson8.tsx`, new touches in
`src/lessons/blocks8.tsx`). The spoken lines are in
`src/lessons/lines/fraction-of-quantity.json` (English, Bhavesh) and
`fraction-of-quantity.hi.json` (Hindi, Aarti); those files are the source of
truth. Course.tsx still shows lesson 8 as coming soon.

The lesson teaches with Maya's 12 laddoos shared onto three plates (1/3, then
2/3 for Meera), a pizza in eight slices in four groups (1/4 of 8), and a clock
in four quarters of 15 minutes (3/4 of an hour). The end check uses fresh
numbers: 1/5 of 20, 3/4 of 16, and a word problem (2/3 of ₹30).

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Maya has twelve laddoos. She gives one third of them to her brother Kabir. How many does Kabir get? | Guesses 3 · **4** · 9 (twelve laddoos shown) | Guess kept for 3.2. |
| 1.2 | Let's share them and find out. | — | The laddoos slide in. |

### 2. Share them fairly (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | One third means three equal groups. Share the twelve laddoos onto three plates, fairly. Drag a laddoo onto a plate. | Drags laddoos onto plates, one at a time (a tap deals it to the plate with fewest) | *Click*, it pops onto the plate, the plate's count goes up. Dropped on a plate that is ahead: the plate shakes, "Give the other plates one first, to keep it fair." All twelve: plates glow teal, *chime*, "Four on every plate. Fair!" |
| 2.2 | Twelve laddoos, in three equal groups. Four in each group. | — | "12 laddoos, 3 equal groups / 4 in each group". |

### 3. One third is one group (~30 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | One third is one of the three groups. Tap a plate to give it to Kabir. | Taps a plate | It lifts, ringed teal, "Kabir" above it; "1 of 3 plates, 4 laddoos"; *chime*, "One plate for Kabir." |
| 3.2 | Calls back to the guess: one third of twelve is four, one group out of three. | — | **1/3 of 12 = 4** under the plates. |

### 4. Two thirds: take two groups (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Now Meera asks for two thirds of the twelve laddoos. Tap the plates for two thirds. | Taps two plates (tap again to put back) | Each lifts with "Meera"; "2 of 3 plates, 8 laddoos"; *chime*, "Two plates. Four and four: eight laddoos." |
| 4.2 | The bottom number says how many equal groups to make. The top number says how many groups to take. Two thirds of twelve is eight. | — | Big **2/3**: "groups you take" by the 2, "equal groups to make" by the 3; then **2/3 of 12 = 8**. |

### 5. A pizza in eight slices (~45 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | A pizza with eight slices, in four equal groups. Anil eats one quarter. Tap one group for him. | Taps any slice | Its group of two slides out, ringed; *pop*, "One quarter for Anil." |
| 5.2 | How many slices did Anil eat? | Chooses 1 · **2** · 4 (tries until right) | 1: "One quarter is a whole group. Count its slices." 4: "Four is the number of groups. Count the slices in one group." |
| 5.3 | One quarter of eight slices is two slices. Four equal groups; take one. | — | **1/4 of 8 = 2**. |

### 6. Three quarters of an hour (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Kabir reads for three quarters of an hour. An hour is sixty minutes; four equal groups make fifteen minutes each. Tap three quarters of the clock. | Taps three quarters of a clock face | Each turns teal with "15 min"; the voice counts "Fifteen. Thirty. Forty-five minutes!"; *chime*. |
| 6.2 | Three quarters of an hour is forty-five minutes. Four groups of fifteen; take three. | — | **3/4 of 60 = 45** under the clock. |

### 7. Your turn (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | What is one quarter of twelve? | Chooses **3** · 4 · 8 (twelve laddoos on four plates) | A line for each; 4 is named as the number of groups, 8 as 12 − 4. |
| 7.2 | Sam has ten marbles and gives away two fifths. How many does he give away? | Chooses 2 · **4** · 5 (ten marbles in a row, not grouped) | Wrong: "Make five equal groups of two. Then take two groups." Try again. |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Three last questions. Just do your best. | — |
| 8.2 | What is one fifth of twenty? | **4** · 5 · 15 |
| 8.3 | What is three quarters of sixteen? | 4 · **12** · 13 |
| 8.4 | Meera has thirty rupees. She spends two thirds of it on a book. How much does the book cost? | ₹10 · **₹20** · ₹28 |
| 8.5 | Well done! You finished lesson eight. | Confetti. |

The wrong options are the usual mistakes: the bottom number itself (5), one
group instead of the top number's groups (4, ₹10), and taking the top number
away (15, 13, ₹28).

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after shows the guess and the three
check answers.

## New touches (`blocks8.tsx`)

- **Share onto plates** (2.1): drag and snap, one laddoo at a time; a plate
  that is ahead refuses it (nothing is marked wrong, the voice says why). A tap
  deals the laddoo to the next plate, for children who can't drag yet.
- **Take plates** (3.1, 4.1): tap to take a group, tap again to put back.
- **Take a group of slices** (5.1): a pizza in eight slices, drawn as four
  groups of two; one tap pulls out a whole group.
- **Take quarters of a clock** (6.1): tap quarters of a clock face; the voice
  counts the minutes.
- Pictures: `Laddoo`, `Marble`, `Plate8`, `BigFrac`, `OfLine`, `ClockFace`.

## Voice

47 clips each. English: `node scripts/tts-elevenlabs.mjs fraction-of-quantity
--voice Bhavesh`. Hindi: `node scripts/tts-sarvam.mjs fraction-of-quantity
--speaker aarti_hi_customer --model bulbul:v4-flash --pace 0.9`. After
changing a line, re-voice it with `--only <id>`.

## To decide

- Laddoos instead of generic "sweets": more Indian and easy to draw. The plan
  says "sweets"; laddoos are sweets.
- The check has no pictures, only "1/5 of 20 = ?" cards and the book: a
  picture of 20 things would invite counting groups instead of using the
  fraction. The fractions check has no item on this topic, so these items are
  new, not variations of check items.
- The Hindi 6.1 says "पौना घंटा, यानी तीन चौथाई घंटा", the everyday word first.
