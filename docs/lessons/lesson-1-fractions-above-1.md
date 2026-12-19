# Lesson 1: Fractions above 1 (draft script, 19 Dec 2026)

Gap: **FR.NOT_ABOVE_ONE**, a fraction can't be more than 1 (44% of children from
the ads). Stage 0 of `../free-lessons-plan.md`: this lesson plus Siva's
introduction, made end to end, to learn how long a lesson takes.

**About 5–6 minutes** for the child: two short voiced explanations (about 75 s
and 40 s) with hands-on parts around them.

## What already exists

The interactive parts were built in Dec as a tap-and-choose fix
(`src/content/cures/not_above_one.cure.json`, behind `FIX_LIVE`; see
`../free-first-fix.md`). The lesson reuses them as they are:

| Id | Screen |
|---|---|
| `confront.1` | "Each roti is cut into 4 equal pieces. You eat 5 pieces. How much roti did you eat?" 5/4 · "It can't be more than 1 roti" · 5/8 |
| `build.1` | Tap pieces on two rotis (quarters) to eat 7/4, with a live count |
| `practise.1` | Two bars in thirds, 4 shaded: 4/6 · **4/3** · 1/3 |
| `practise.2` | Which is more than 1 whole? 3/4 · **5/4** · 4/5 |
| `check.1b` | Rotis in sixths, 7 shaded: 7/12 · **7/6** · 1/6 of a roti (no hints) |
| `check.2` | Can 9/4 of a roti be real? **Yes: 2 rotis and 1/4 more** · No · Only as a decimal (no hints) |

What's new: the two voiced explanations (below), the happy/sad face, and the
lesson's events.

## Running order

| # | Part | Who | About |
|---|---|---|---|
| 1 | **Guess first:** `confront.1`, with no answer shown | Child | 20 s |
| 2 | **Explanation A:** what 5/4 means (voiced, animated) | Siva's voice | 75 s |
| 3 | **Your turn:** `build.1`, eat 7/4 of a roti | Child | 40 s |
| 4 | **Explanation B:** wholes and leftovers, top vs bottom (voiced, animated) | Siva's voice | 40 s |
| 5 | **Practice:** `practise.1`, `practise.2`, with instant feedback | Child | 60 s |
| 6 | **End-of-lesson check:** `check.1b`, `check.2`, no hints, one try | Child | 40 s |
| 7 | Happy or sad face | Child | 5 s |
| 8 | "Give the phone back", then the before/after | Parent | — |

Asking the question first (1), before anything is explained, makes the child
commit to an answer. Explanation A then answers that exact question, so it
lands. Their first answer is not scored.

## Explanation A: what 5/4 means (~75 s)

One line = one recording. The picture changes on each line, then the voice
plays; the next line starts when the voice ends. So lines don't need to be timed
to the animation, and any one line can be re-recorded on its own.

| Line | Siva says | On screen |
|---|---|---|
| A01 | Let's look at that roti question together. | One roti slides in. |
| A02 | This roti is cut into 4 equal pieces. | Three cut lines draw across it. |
| A03 | Each piece is one quarter of the roti. We write that as one over four. | One piece lifts slightly; the label 1/4 appears next to it. |
| A04 | Eat one piece: that's one quarter. | Piece 1 shades; counter shows **1/4**. |
| A05 | Two pieces: two quarters. Three pieces: three quarters. | Pieces 2, then 3 shade; counter 2/4, 3/4. |
| A06 | Four pieces: four quarters. That's the whole roti. | Piece 4 shades; counter **4/4**, then "= 1 whole". |
| A07 | But you're still hungry. So here comes another roti, also cut into 4. | Second roti slides in beside the first, cut into quarters. |
| A08 | You eat one more piece. | One piece of roti 2 shades. |
| A09 | Now, how much roti have you eaten? | Pause, 2 s. Counter shows "?/?". |
| A10 | Lots of children say five over eight, because there are 8 pieces on the plate. | "5/8" appears; all 8 pieces outline briefly. |
| A11 | But the bottom number doesn't count the pieces on the plate. It tells you how big each piece is. | The 8 under 5/8 crosses out. The 4 in a 1/4 label glows. |
| A12 | Each piece is still one quarter. You ate five quarters. | Each shaded piece shows "1/4" one after another, five times. |
| A13 | Five quarters is five over four. | Counter: **5/4**. |
| A14 | That's one whole roti, and one quarter more. | Roti 1 glows "1"; the extra piece glows "1/4"; under it: 5/4 = 1 + 1/4. |
| A15 | So yes: a fraction can be more than 1. | "5/4 > 1" |
| A16 | Your turn. You eat seven quarters. Tap the pieces. | Fades into `build.1`. |

## Explanation B: wholes and leftovers (~40 s)

| Line | Siva says | On screen |
|---|---|---|
| B01 | You ate seven quarters. Let's count them in wholes. | The 7/4 the child just made, still shaded. |
| B02 | Four quarters make one whole roti. | Roti 1 glows; "4/4 = 1". |
| B03 | Three quarters are left over. | The 3 shaded pieces of roti 2 glow; "3/4". |
| B04 | So seven quarters is one whole and three quarters. | 7/4 = 1 + 3/4. |
| B05 | It works with anything you cut equally. Here's a chocolate bar cut into 3 pieces. | A bar in thirds slides in. |
| B06 | Four thirds is one whole bar, and one third more. | Bar 1 fills (3/3), a second bar gets one third: 4/3 = 1 + 1/3. |
| B07 | Here's a quick way to tell. Look at the top and the bottom. | 3/4, 4/4, 5/4 in a row. |
| B08 | Top smaller than the bottom: less than one whole. | 3/4 lights up, with its roti: less than 1. |
| B09 | Top and bottom the same: exactly one whole. | 4/4 lights up: = 1. |
| B10 | Top bigger than the bottom: more than one whole. | 5/4 lights up: more than 1. |
| B11 | Let's try a couple. | Fades into `practise.1`. |

## After the check

- **The child** taps a happy or sad face: "Did you like this lesson?"
- **The parent** gets the phone back ("Give the phone back to your parent")
  and sees the before/after, built from the check's own answers, for example:
  "In the check: thought 5 quarters of roti was 5/8. After lesson 1: said 7
  sixths is 7/6 ✓". If the end check fails, say so honestly: "Not there yet.
  This idea usually takes a few short sessions."

## Recording notes for Siva

- 27 lines, about 2 minutes of speech in all. Any phone's voice memo app is
  fine; a quiet room with soft things around (a bedroom, not a kitchen).
- Phone about 20 cm from your mouth, slightly to the side.
- One file per line, named by its line number (A01, A02 … B11). Leave a second
  of silence before and after; it gets trimmed.
- Talk as you would to your own child at the table: warm and unhurried. Pause
  at the full stops.
- Say "five over four" (or "five by four", if that's what children here hear
  at school; choose one and use it every time). The words should match what
  their teachers say.
- Re-record any line freely. Nothing else has to change.

## Introduction (Siva writes; about 60–90 s)

This can't be drafted for Siva: it has to be Siva's own true story. Shape:

1. Who: "I'm Siva. I'm an engineer, and I've been teaching my own child Class
   6 maths."
2. One real, specific moment where the child got stuck on fractions (what
   they said or wrote).
3. What made it click.
4. What's next: "These lessons are what I made for my child. Now hand the
   phone to yours."

It's for the parent, so it plays before the hand-off, and it can be one
recording.

## To decide

- **Language.** The check and the ads are in English. A Hindi or Telugu voice
  version may suit many children better; it can come later, since each line is
  separate.
- **"five over four" or "five by four".**
- **How it's built.** Proposed: the explanations as animations in the page
  (the same roti drawings the child then taps), each step played with its
  recorded line, rather than as video files. Smaller downloads on mobile data,
  one look from explanation to hands-on, and a line can be re-recorded without
  re-rendering a video.
