# Lesson 1: Fractions above 1 (draft 2, 19 Dec 2026)

**Pizza, not roti (19 Dec 2026):** the lesson now uses a pizza, like lessons 2
and 3 (understood everywhere, so the lessons also work for ads outside India).
The script below still says roti.

**Voices (19 Dec 2026):** English is ElevenLabs' "Bhavesh - Indian English &
Hindi" (Eleven v4, stability 0.5, similarity 0.75), made with
`scripts/tts-elevenlabs.mjs` on the Starter plan (commercial licence; library
voices need a paid plan for the API). Hindi is Sarvam's Aarti
(`scripts/tts-sarvam.mjs`). Siva's own recording is kept for the introduction.
Change a line in the JSON, then re-run the script with `--only <id>`.

Gap: **FR.NOT_ABOVE_ONE**, a fraction can't be more than 1 (44% of children from
the ads). Stage 0 of `../free-lessons-plan.md`: this one lesson, made end to
end, to learn how long a lesson takes and to watch real children use it.

**Draft 2 replaces "watch, then do".** Draft 1 had the child listen for 75
seconds before touching anything. Here the voice asks the child to do each
step, and the idea comes from what their own hands just did.

## Built (19 Dec 2026): test link only

**https://fractions.learningbear.app/lesson/1?v=test-siva** (nothing on the
site links to it yet, and search engines are told to skip it). A computer voice
reads any line that has no recording yet. Every spoken line (main lines, cues,
"stuck" lines) is in `src/lessons/lines/fractions-above-1.json`; Siva reads them
all in one take from `lesson-1-recording-sheet.md`, and
`node scripts/split-recording.mjs <file>` cuts it into
`public/lessons/fractions-above-1/<clip id>.mp3` and lists them in
`fractions-above-1.recorded.json`. Change a line's words and its recording no
longer matches, so it falls back to the computer voice until re-recorded. On test links, `&at=7.1` opens
the lesson at a given step.

Code: `src/lessons/` (the player, the four touches, the voice and sounds,
lesson 1's steps); page `src/app/lesson/1/`. Events, each with `lesson` and the
link's `v` as `variant`: `lesson_started`, `lesson_step` (step, ms, hints),
`lesson_hint_shown` (step: where children get stuck), `lesson_answered`
(every choice, sort drop and rating; check items have `mode: "check"`),
`lesson_finished` (passed, guess), `parent_rated` (enjoyed yes/no).

Changes from the script while building: 6.1 is "choose seven quarters" (tap to
pick, tap again to put back) rather than "eat"; 7.2 and 7.3 are one line; the
check's 7/6 is drawn as rotis ("How much roti is there?") and 8.1 as chocolate
bars, so the lesson keeps the same objects throughout. If a phone has no
working voice, each line stays up for as long as it takes to read.

## Rules for every lesson

1. **Never more than ~15 seconds without the child touching something.** No
   "tap to continue" as a stand-in: every touch does something to the roti.
2. **The voice leads; the child barely reads.** On screen: the objects, the
   numbers, and at most a few words.
3. **Every touch answers back** with a sound and a small movement (cut: crunch;
   eat: munch; snap into place: click; right: chime).
4. **Real thing, then picture, then number.** The roti comes first; 5/4 is
   written only after the child has eaten five quarters.
5. **Guess first, then find out.** The child commits to an answer before
   anything is explained, and the lesson comes back to that guess.
6. **Every action is shown before the child does it.** As each step starts, a
   hand plays the gesture once (the swipe, the tap, the drag) while the voice
   asks for it. **Stuck for 6 seconds?** The voice repeats the instruction more
   simply and the hand plays again. Nothing is ever marked wrong during the
   lesson; only the end-of-lesson check is scored.
7. **Same objects everywhere:** the roti (cut into equal pieces) and the
   chocolate bar. Lessons 2 and 3 reuse them.

8. **The voice can't be turned off.** It guides every step, so there is no
   mute. The speaker at the top pulses while the voice plays; tapping it plays
   the line again (there is no separate "Hear it again" button). The words also
   show in the speech bubble, for a phone whose sound is low.

### Four touches, reused in lessons 2 and 3

| Touch | Here | Later |
|---|---|---|
| **Swipe to cut** (cuts snap to dotted guides, so pieces are always equal) | Cut a roti into quarters | L2: re-cut quarters into eighths, see 1/2 = 2/4 = 4/8 |
| **Tap** a piece | Eat a piece | Select pieces |
| **Drag and snap** a piece | Build wholes; test whether a quarter fits an eighth | L2: lay 2/4 on 1/2; L3: re-cut, then combine |
| **Choose** an answer | Guess, count, practice, check | Same |

## The lesson, step by step (~6 minutes)

Each step: Siva's line (one recording), what the child does, what answers back.
Lines in *italics* are short cues played on a touch.

### 1. Guess (20 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Here's a puzzle. A roti is cut into 4 equal pieces. You eat 5 pieces. How much roti did you eat? | Chooses: **5/4** · "It can't be more than 1 roti" · **5/8** | No right or wrong. Their choice stays in a corner as "Your guess". |
| 1.2 | Let's find out. | — | The roti slides in. |

### 2. Cut and eat (~90 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 2.1 | Here's a roti. Cut it into 4 equal pieces. Swipe across it, then across again. | Swipes twice along the dotted lines | *Crunch* on each cut. 4 pieces, gaps between them. |
| 2.2 | Each piece is one quarter of the roti. Tap a piece. | Taps any piece | It wiggles and shows **1/4**. |
| 2.3 | Tap the others. | Taps the other three | Each shows 1/4: all the same size. |
| 2.4 | Now eat them, one at a time. | Taps pieces one by one | Each flies into "You ate" with a *munch*. Count under it: *one quarter… two quarters… three quarters… four quarters!* (1/4, 2/4, 3/4, 4/4) |
| 2.5 | Four quarters. That's the whole roti! | — | 4/4 = 1 whole. Small cheer. |
| 2.6 | Still hungry? Tap the plate for another roti. | Taps the plate | A second roti slides in, already cut into 4. |
| 2.7 | Eat one more piece. | Taps a piece | *Munch.* "You ate" now has 5 pieces; the count shows **?** |

### 3. What is five quarters? (~60 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 3.1 | How many quarters did you eat? Count them. | Chooses 4 · **5** · 8 | Right: *chime*. Not 5: the eaten pieces light up one by one, counted aloud, then the choice is offered again. |
| 3.2 | Five quarters. We write that as five over four. | — | **5/4** builds itself under the eaten pieces. |
| 3.3 | Tap the four. | Taps the 4 | *The four tells you the size of each piece: quarters.* The 4 links to one piece. |
| 3.4 | Now tap the five. | Taps the 5 | *The five tells you how many you ate.* The 5 links to all five pieces. |

### 4. Why not 5/8? (~40 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Lots of children say five over eight, because there are 8 pieces on the plates. So is each piece an eighth? Here's a roti cut into 8. Drag one of your pieces onto it. | Drags a quarter onto the roti cut into eighths | It covers **two** eighths, not one. *Too big!* |
| 4.2 | Your piece covers two eighths. It's a quarter, not an eighth. So it's not five over eight. | — | 5/8 crosses out. |

### 5. More than one whole (~40 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 5.1 | Now put your five quarters back into rotis. Drag them onto the plate. | Drags the 5 pieces onto an empty roti outline | Each snaps in with a *click*. After four: the roti is whole, *chime*, label **1**. The fifth goes to a new outline: **1/4**. |
| 5.2 | One whole roti, and one quarter more. Five over four is more than one whole! | — | 5/4 = 1 + 1/4. Cheer. |
| 5.3 | Remember your guess? | — | "Your guess" comes back. Said 5/4: *You were right, and now you know why.* Anything else: *Now you know why it's five over four.* |

### 6. Your turn: seven quarters (~60 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Your turn. Eat seven quarters of a roti. | Taps pieces on two cut rotis (existing `build.1`; tap again to put one back) | Live count: 1/4 … 7/4. At 7/4: *chime*. |
| 6.2 | Seven quarters. How many whole rotis is that? Drag them into rotis. | Drags the 7 pieces into outlines | First outline fills: **1**. Three left: **3/4**. |
| 6.3 | One whole and three quarters. Seven over four! | — | 7/4 = 1 + 3/4. |

### 7. Quick sort (~60 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Now a quick game. Put each one in the right basket: less than one whole, exactly one, or more than one. | Drags cards into three baskets: 3/4, 4/4, 5/4, then 2/3, 3/3, 4/3 (the last three as chocolate bars) | Each card turns into its picture as it lands. Wrong basket: it slides back and shows its picture, then they try again. |
| 7.2 | Did you spot the trick? Look at the top and the bottom. | — | The cards line up by basket. |
| 7.3 | Top smaller than the bottom: less than one. The same: exactly one. Top bigger: more than one whole. | — | Each basket lights up as it's named. |

### 8. Read a picture (~20 s)

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 8.1 | Each chocolate bar is one whole. How much is shaded? | Chooses 4/6 · **4/3** · 1/3 (existing `practise.1`) | Right: *chime*. Wrong: one line on why, as built. |

### 9. End-of-lesson check (~40 s): scored, no hints, one try

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 9.1 | Two last questions. Just do your best. | — | — |
| 9.2 | (reads the question) | `check.1b`: rotis in sixths, 7 shaded: 7/12 · **7/6** · 1/6 of a roti | Nothing shown. |
| 9.3 | (reads the question) | `check.2`: Can 9/4 of a roti be real? **Yes: 2 rotis and 1/4 more** · No · Only as a decimal | Nothing shown. |
| 9.4 | Well done! You finished lesson 1. | — | Confetti. "Lesson 1 ✓" on the progress bar. |

### 10. Rating and hand-back

| # | Siva says | Child does | Answers back |
|---|---|---|---|
| 10.1 | Did you like this lesson? | Taps a happy or sad face | — |
| 10.2 | Now give the phone back to your mum or dad. | — | Parent's before/after (see below). |

**Parent's before/after**, built from the child's own answers: "In the check:
thought 5 quarters of roti was 5/8. After lesson 1: said 7 sixths is 7/6 ✓."
If the end check fails, say so honestly: "Not there yet. This idea usually
takes a few short sessions."

## What already exists

From the December tap-and-choose fix (`src/content/cures/not_above_one.cure.json`):
`confront.1` (step 1.1), `build.1` (6.1), `practise.1` (8.1), `check.1b` and
`check.2` (9.2, 9.3), and the before/after screen. `practise.2` is dropped: the
sort game covers it.

New to build: swipe to cut, eat-and-count, drag and snap into wholes, the
eighths overlay, the sort game, the voice-led step player, sounds, the
progress bar, the rating, and these events: `lesson_step` (step id, ms),
`lesson_hint_shown` (step id: where children get stuck), `lesson_checked`,
`lesson_rated`.

## Recording notes for Siva

- 29 lines plus about 6 short cues ("one quarter", "too big!" …),
  about 345 words or 3 minutes of speech, plus the questions read aloud in the check. A computer voice stands in until they're recorded.
- Any phone's voice memo app, in a quiet room with soft things around.
- One file per line, named by its number (2.1, 3.3 …).
- Talk as you would to your own child at the table: warm, unhurried.
- Say "five over four" or "five by four", whichever children here hear at
  school, and use it every time.

## To decide

- **"over" or "by"** for reading fractions aloud.
- **Language:** English first; a Hindi or Telugu voice later, line by line.
- ~~**The look**~~ **Agreed 19 Dec** from three mockups (cutting, tap the 4,
  the sort game): the fractions check's teal and rounded font, the progress bar
  at the top, the pulsing speaker that replays the line, a hand previewing
  every action. Mockups: https://claude.ai/artifact/8bnWQQ2MJebiBQot6qu1B3
  (private to Siva).
- **Mascot: not in v1.** A Learning Bear character that acts out the steps is
  an engagement lever to try only if lessons 1–3 don't hold children. It would
  need about 10 consistent animations (e.g. made with Higgsfield).
- **"Mum or dad"** in 10.2, or another phrase that fits more families.

The introduction (Siva's story) is made last; see `../free-lessons-plan.md`.
