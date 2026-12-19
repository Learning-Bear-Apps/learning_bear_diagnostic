# Lesson 5: Comparing fractions

Gap: **FR.BIGGER_DENOM** (26% of `child` reports, 14–19 Dec): thinks 1/8 is
more than 1/4 because 8 is more than 4.

The idea: cut the same pizza into 2, 4 and 8 pieces and one piece gets
smaller each time. So with the same top number, the bigger bottom number is the
smaller fraction. Then unit fractions, then same tops that aren't 1.

Built at `/lesson/5` (`src/lessons/lesson5.tsx`, new touches in
`src/lessons/blocks5.tsx`). The spoken lines are in
`src/lessons/lines/comparing-fractions.json` (English, Bhavesh) and
`comparing-fractions.hi.json` (Hindi, Aarti); those files are the source of
truth. Paid lesson: it stays locked in `Course.tsx` until the pay step opens.

The lesson teaches with 1/2, 1/4, 1/8, then 1/3, 1/6, 1/12, a sort around 1/4
(1/2, 1/3, 1/6, 1/8, 1/10), 3/4 vs 3/8, 2/3 vs 2/5 and 1/10 vs 1/5. The end
check asks the fractions check's two kinds of question (`fr6.bigger_denom.1`
"Which is bigger?" and `.2` "Who gets more of the same pizza?") with new
numbers: 1/9 vs 1/7, and Anil's 1/5 vs Meera's 1/3.

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Maya gets one quarter of a pizza, Kabir one eighth of the same pizza. Who gets more? | Guesses 1/4 · 1/8 · Same (two uncut pizzas) | Guess kept for 3.3. |
| 1.2 | Let's cut a pizza and see. | — | A pizza slides in. |

### 2. Cut the same pizza into 2, 4, 8 (~70 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | Cut it into two equal pieces: swipe down the dotted line. | Swipes down | *Crunch.* One half outlined, 1/2; a half goes on the "One piece" shelf. *Two pieces. Each piece is a half.* |
| 2.2 | Now cut it again, across the middle. | Swipes across | *Crunch.* 1/4; a quarter joins the shelf. *Four pieces… Smaller!* |
| 2.3 | Cut it once more, along both slanting lines. | Two diagonal swipes | *Crunch, crunch.* 1/8 joins the shelf. *Eight pieces… Even smaller!* |
| 2.4 | The more pieces we cut, the smaller each piece gets. | — | The three pizzas, and the half, quarter and eighth laid on top of each other. |

### 3. Lay an eighth on a quarter (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Here is a pizza cut into quarters. Drag your eighth onto one quarter. | Drags the eighth onto the pizza | *Click.* It covers half the quarter; the other half stays pale. "Only half!" *The eighth covers only half of the quarter!* |
| 3.2 | So which piece is bigger? | Chooses **1/4** · 1/8 | Wrong: "Look: the eighth covers only half of the quarter." |
| 3.3 | Calls back to the guess. | — | Quarter and eighth slices side by side: 1/4 is more than 1/8. |

### 4. The smallest slice (~30 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Three slices from three same-size pizzas. Tap the smallest slice. | Taps a third, a **twelfth** or a sixth (unlabelled) | Wrong: shake, "Look for the thinnest slice." Right: chime, labels appear. The hand shows a plain tap first, and points at the twelfth only once the child is stuck. |
| 4.2 | One twelfth is the smallest slice, but twelve is the biggest number! | — | "12 is the biggest number, but 1/12 is the smallest piece." |

### 5. The rule, then sort (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | Same tops: the bigger the bottom number, the smaller the piece. | — | 1/2 > 1/4 > 1/8, bottoms in teal, each piece under it. |
| 5.2 | More than a quarter, or less? Drag each to the right basket. | Sorts 1/8, 1/2, 1/6, 1/3, 1/10 | Wrong basket: slides back and shows its picture. |

### 6. Same tops that aren't 1 (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | Which is more pizza: three quarters, or three eighths? | Chooses **3/4** · 3/8 (numbers only) | A reply for each. |
| 6.2 | Three pieces each, but the quarters are bigger. | — | 3/4 and 3/8 pizzas. |
| 6.3 | Chocolate: two thirds of a bar, or two fifths? | Chooses **2/3** · 2/5 | A reply for each. |
| 6.4 | Two big pieces, or two small pieces. | — | The two bars. |

### 7. Catch the mistake (~30 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Sam says 1/10 is bigger than 1/5, because 10 > 5. Which is really bigger? | Chooses 1/10 · **1/5** · Same | A reply for each. |
| 7.2 | One fifth is as big as two tenths. | — | A bar of fifths over a bar of tenths. |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Two last questions. | — |
| 8.2 | Which is bigger: one ninth, or one seventh? Or the same? | 1/9 · **1/7** · Same |
| 8.3 | Anil gets 1/5 of a pizza, Meera 1/3 of the same pizza. Who gets more? | Anil · **Meera** · Same |
| 8.4 | Well done! You finished lesson five. | Confetti. |

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after compares the guess (1/4 or
1/8) and the two check answers.
