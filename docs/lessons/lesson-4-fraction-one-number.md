# Lesson 4: A fraction is one number

Gap: **FR.TWO_NUMBERS** (31% of `child` reports, 14–19 Dec): the child reads
3/8 as "a 3 and an 8", two separate numbers, and thinks it beats 1/2 because 3
and 8 are bigger than 1 and 2.

The first paid lesson (see `../free-lessons-plan.md`, "Lessons 4–6"). It
teaches the idea underneath lessons 1–3: a fraction is **one number with one
place on the number line**, and you compare fractions by where they sit, not by
their digits. It links back to lesson 2 (2/4 sits where 1/2 sits) and lesson 1
(5/4 sits past 1).

Built at `/lesson/4` (`src/lessons/lesson4.tsx`, new touches in
`src/lessons/blocks4.tsx`). The spoken lines are in
`src/lessons/lines/fraction-one-number.json` (English, Bhavesh) and
`fraction-one-number.hi.json` (Hindi, Aarti); those files are the source of
truth.

**The picture.** A chocolate bar (one whole) sits right above a number line from
0 to 1 (0 to 2 in sections 6–7, two bars). Cutting the bar cuts the line: each
cut is also a mark. So "three eighths" is both three pieces of the bar and the
third mark from zero.

**New touches** (same four as before: swipe to cut, tap, drag and snap, choose):
- **Cut the line:** swipe down a dotted line through the bar and the line (a tap
  on the dotted line also counts). *Crunch*; the bar splits and a mark appears.
- **Tap the marks:** each mark gets its name (1/4, 2/4 …), the voice counts it,
  and the bar fills with chocolate up to that mark.
- **Place on the line:** drag a fraction card up to the line; it snaps to the
  nearest mark (the mark lights up while dragging). Right place: it stays, a pin
  and a dotted line up to the bar. Anywhere else: it shakes back and the voice
  gives one counting hint.

The lesson teaches with 1/2, quarters, 3/8 vs 1/2, 3/10 vs 1/2, 5/4, and 1/4,
3/4, 3/2. The end check uses the fractions check's own kind of question
("Which is bigger?", with "Same" as a choice) with fresh numbers: 5/8 vs 3/4
and 2/5 vs 1/2. In both, the wrong answer has the bigger digits, like the
check's items (1/2 vs 3/8, `fr6.two_numbers.1`; 5/6 vs 7/12,
`fr6.two_numbers.2`).

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Which is bigger: three eighths, or one half? | Guesses 3/8 · 1/2 · Same | Guess kept for 4.4. |
| 1.2 | A fraction is not two numbers. It is one number, with its own place on a line. | — | The bar and the line slide in. |

### 2. One half on the line (~50 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | One whole chocolate bar; under it a number line, 0 to 1. Cut it into two equal pieces. | Swipes down the dotted line | *Crunch.* Two halves; a mark in the middle. |
| 2.2 | The mark in the middle is one half too. Tap it. | Taps the mark | *Chime*, "One half." Tag 1/2; the first half of the bar fills with chocolate. |
| 2.3 | One half is one number. It lives halfway from 0 to 1. | — | — |

### 3. Quarters and eighths: count along the line (~80 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Cut each half again, to make quarters. | Swipes down two dotted lines | *Crunch* each time. |
| 3.2 | Tap the marks, and count the quarters from zero. | Taps the three marks | *One quarter… two quarters… three quarters.* Each gets its tag; the chocolate fills up to it. |
| 3.3 | Two quarters is in the same place as one half. Same place, same number! | — | 2/4 and 1/2 on the same pin (lesson 2). |
| 3.4 | Cut once more, into eighths. | Swipes down four dotted lines | *Crunch* each time. |

### 4. Where does three eighths live? (~70 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | The eight says the line is cut into eighths; the three says count three from zero. Drag it to its place. | Drags the 3/8 card to the line | Right: pin, *chime*. Wrong: "Count the eighths from zero: one, two, three." |
| 4.2 | Now drag one half to its place. | Drags 1/2 | Wrong: "One half is right in the middle." |
| 4.3 | 3/8 comes before 1/2: closer to zero, so smaller. 1/2 is further along, so bigger, even though its numbers are smaller. | — | Two bars, 3/8 and 1/2 shaded, pinned on the same line. |
| 4.4 | Calls back to the guess. | — | — |

### 5. Big digits don't make a big fraction (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | Sam says 3/10 is bigger than 1/2, because 3 and 10 are big numbers. Which is bigger? | Chooses 3/10 · **1/2** · Same (both on a line) | A reply for each. |
| 5.2 | Don't look at the top and the bottom one by one. Ask: where is it on the line? Further along means bigger. | — | Arrow: further along = bigger. |

### 6. Past one (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | The line doesn't stop at one. Remember five quarters from lesson 1? Drag it to its place. | Drags 5/4 onto a 0–2 line in quarters | Wrong: "Four quarters take you to one. Then one more." |
| 6.2 | Past one: one whole and one quarter more. Still one number, with one place. | — | 5/4 = 1 + 1/4 |

### 7. Your turn (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Put each one in its place on the line. | Drags 3/4, 3/2, 1/4 onto the 0–2 line | One hint per card. The hand only shows the drag up to the line, not the place. |
| 7.2 | Which of the three is the biggest? | Chooses 1/4 · 3/4 · **3/2** | A reply for each. |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Two last questions. | — |
| 8.2 | Which is bigger: five eighths, or three quarters? | `check.one_number.1`: 5/8 · **3/4** · Same |
| 8.3 | Which is bigger: two fifths, or one half? | `check.one_number.2`: 2/5 · **1/2** · Same |
| 8.4 | Well done! You finished lesson 4. | Confetti. |

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after compares the guess (3/8 or 1/2)
and the two check answers.

## Voice

55 clips. English: Bhavesh, `node scripts/tts-elevenlabs.mjs fraction-one-number
--voice Bhavesh` (223 s). Hindi: Aarti from the hand-written
`fraction-one-number.hi.json`, `node scripts/tts-sarvam.mjs fraction-one-number
--speaker aarti_hi_customer --model bulbul:v4-flash --pace 0.9` (286 s). After
changing a line, re-voice it with `--only <id>`.
