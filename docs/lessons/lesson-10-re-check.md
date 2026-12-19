# Lesson 10: Re-take the check

Aim (from "What the parent pays for" in `../free-lessons-plan.md`): **the same
kind of 5-minute check; the parent sees which gaps are now fixed.** This is
the proof for the parent: every gap the fractions check tests, checked again
after the lessons, shown side by side with the first check.

Paid lesson, the last of the program (no `next`). Built at `/lesson/10`
(`src/lessons/lesson10.tsx`; no new touches, so no `blocks10.tsx`). The spoken
lines are in `src/lessons/lines/re-check.json` (English, Bhavesh) and
`re-check.hi.json` (Hindi, Aarti); those files are the source of truth.
Course.tsx still shows lesson 10 as "coming soon".

It is built in the lesson format (LessonPlayer), not as a change to the check
in `Flow.tsx`: voiced questions, one try, nothing marked until the end.

## What it checks

Two questions for each of the seven gaps the fractions check tests
(`src/content/fractions-g6.items.json`), each the same **kind** of question as
the check's item, with new numbers and pictures so it can't be remembered,
and not the numbers lessons 1–6 used in their own end checks. Same order as
the check: one round of seven (one per gap), then a second round of seven.

| Re-check item | Like | Question | Right | Shows the gap |
|---|---|---|---|---|
| `recheck.part_part.1` | `fr6.part_part.1` | Circle, 2 of 9 shaded | 2/9 | 2/7 |
| `recheck.bigger_denom.1` | `fr6.bigger_denom.1` | 1/3 or 1/5? | 1/3 | 1/5 |
| `recheck.unequal_parts.1` | `fr6.unequal_parts.1` | Which circle is in quarters? (5 equal · 4 unequal · 4 equal) | 4 equal | 4 unequal |
| `recheck.two_numbers.1` | `fr6.two_numbers.1` | 1/2 or 4/9? | 1/2 | 4/9 |
| `recheck.equiv_different.1` | `fr6.equiv_different.1` | Pizza 1/3 vs pizza 2/6: which is more? | Both the same | either pizza |
| `recheck.not_above_one.1` | `fr6.not_above_one.1b` | Two pizzas in thirds, 4 pieces there | 4/3 of a pizza | 4/6 of a pizza |
| `recheck.add_across.1` | `fr6.add_across.1` | 1/3 + 1/4 | 7/12 | 2/7 |
| `recheck.unequal_parts.2` | `fr6.unequal_parts.2` | Bar in 5 unequal parts, 1 shaded | Not 1/5: the pieces aren't equal | 1/5 |
| `recheck.bigger_denom.2` | `fr6.bigger_denom.2` | Kabir 1/4, Meera 1/8 of a pizza: who gets more? | Kabir | Meera |
| `recheck.part_part.2` | `fr6.part_part.2` | Bar, 3 of 7 shaded | 3/7 | 3/4 |
| `recheck.two_numbers.2` | `fr6.two_numbers.2` | 7/10 or 4/5? | 4/5 | 7/10 |
| `recheck.equiv_different.2` | `fr6.equiv_different.2` | Same amount as 2/3? | 4/6 | 3/4 |
| `recheck.not_above_one.2` | `fr6.not_above_one.2` | Meera says 6/5 isn't a real fraction. Right? | No: 6/5 is more than 1 whole | Yes: always less than 1 |
| `recheck.add_across.2` | `fr6.add_across.2` | 1/5 + 1/5 | 2/5 | 2/10 |

The "shows the gap" option is kept in `ITEMS` in `lesson10.tsx` (`mis`), for
reading the events. The pictures follow the check: teal circles and bars where
the check used them, pizza where the check (and lessons 1–2) used food.

## The lesson, step by step (~5 minutes)

### 1. Intro (~12 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Remember the fractions check you took at the very start? Let's take it again, with new questions, and see how much you've learned. | — | A clipboard pops up. |
| 1.2 | Fourteen quick questions. Nobody will say right or wrong as you go, so just do your best. | — | "14 questions". |

### 2. Round 1: one question per gap (~2 min)

Scored, one try, no hints, nothing shown (Choice `check` mode). If the child
waits 6 s, the question is said again, as in lessons 4–6.

| # | Says | Child does |
|---|---|---|
| 2.1 | What fraction of the circle is shaded? | 2/7 · **2/9** · 7/9 |
| 2.2 | Which is bigger: one third, or one fifth? Or are they the same? | 1/5 · **1/3** · Same |
| 2.3 | Which circle is cut into quarters? | A (5 equal) · B (4 unequal) · **C (4 equal)** |
| 2.4 | Which is bigger: one half, or four ninths? Or are they the same? | **1/2** · 4/9 · Same |
| 2.5 | Both pizzas are the same size. Which one shows more pizza? | The left one · The right one · **Both are the same** |
| 2.6 | Each piece is one third of a pizza. How much pizza is here? | 4/6 · **4/3** · 1/3 of a pizza |
| 2.7 | What is one third plus one quarter? | 2/7 · 1/12 · **7/12** |

### 3. Round 2: the second question per gap (~2 min)

| # | Says | Child does |
|---|---|---|
| 3.1 | Halfway there! Seven more. | — (*chime*, "7 / 14") |
| 3.2 | What fraction of this bar is shaded? | 1/5 · 1/4 · **Not 1/5: the pieces aren't equal** |
| 3.3 | Kabir gets one quarter of a pizza. Meera gets one eighth of the same pizza. Who gets more? | **Kabir** · Meera · Same |
| 3.4 | And this bar? What fraction is shaded? | 3/4 · 4/7 · **3/7** |
| 3.5 | Which is bigger: seven tenths, or four fifths? Or are they the same? | 7/10 · **4/5** · Same |
| 3.6 | Which fraction is the same amount as two thirds? | 3/4 · **4/6** · 2/6 |
| 3.7 | Meera says six fifths can't be a real fraction, because the top number is bigger. Is she right? | **No: 6/5 is more than 1 whole** · Yes: a fraction is always less than 1 · Only as a decimal |
| 3.8 | Last one! What is one fifth plus one fifth? | **2/5** · 2/10 · 1/25 |

### 4. Celebration

| # | Says | Answers back |
|---|---|---|
| 4.1 | You did it! All fourteen questions. Look how much you know now. | Confetti, *cheer*, "Re-check ✓". The child sees no score. |

### 5. Rating and hand-back

Rate (happy/sad face), then "Now give the phone back to your mum or dad".

## The parent's screen

Lesson 10 has its own parent screen (`ParentGaps`), passed to the player with
the new optional `Lesson.Parent` field. One card per gap, in the check's
prerequisite order, named by the skill (each gap's `strength` line) from
`src/content/misconceptions.ts`:

- **In the first check:** "Gap found" or "No gap", if this phone kept the
  first check's result (see below).
- **Now:** "Got it ✓" (both right), "Nearly (1 of 2)", or "Not yet ✗", with
  "lesson N helps" (the lesson that teaches that gap) when it isn't both right.
- Headline: "N of M gaps fixed" (fixed = both questions right now), or, with
  no first check on this phone, "X of 14 right, with no help".
- Then "Did your child enjoy this?" (`parent_rated`), as in every lesson.

**The first check's result isn't kept on the phone yet.** The check
(`Flow.tsx`) keeps its answers only in memory, so today the screen shows "Now"
only, with a line saying so. The lesson already reads `localStorage`
`lb_check_found` (a JSON list of gap codes, or `{ "found": [...] }`): when the
check saves `result.found.map((f) => f.code)` there on the report screen, the
"In the first check" column appears with no change here.

## Events (no new names)

- Each answer: `lesson_answered` with `item` (`recheck.<gap>.<1|2>`, so the
  gap is in the id), `option`, `correct`, `mode: "check"`; and `lesson_step`.
- At the celebration (4.1): one `lesson_answered` with `item:
  "recheck.summary"`, `now` (right answers per gap code, 0–2) and `first` (the
  first check's gaps from this phone, or null).
- `lesson_finished`: `passed` is true only if all 14 are right.

## Voice

21 clips each. English: `node scripts/tts-elevenlabs.mjs re-check --voice
Bhavesh`. Hindi: `node scripts/tts-sarvam.mjs re-check --speaker
aarti_hi_customer --model bulbul:v4-flash --pace 0.9`. After changing a line,
re-voice it with `--only <id>`.

## To decide

- Rule 1 (a touch every 15 s) holds from 2.1 on; the intro is about 12 s with
  nothing to touch.
- "Fixed" means both questions right now. The check's own rule (a gap needs
  two wrong answers, or one wrong with no right) is looser; a child with one
  right of two shows as "Nearly", not as fixed.
- Whether the child should see a score at the end. Now only the parent does.
- When lesson 10 opens: the plan says "a few days later, to show the fix
  lasted", so perhaps only some days after lesson 6 is finished.
