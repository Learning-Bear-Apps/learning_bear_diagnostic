# Lesson 3: Adding fractions

Gap: **FR.ADD_ACROSS** (43% of `child` reports, 14–19 Dec): adds the tops and
the bottoms, 1/2 + 1/3 = 2/5.

It finishes the story of lessons 2 and 3: "same amount, different pieces, so
make the pieces the same, then add". Lesson 2's re-cut is the key move here.

Built at `/lesson/3` (`src/lessons/lesson3.tsx`, new touches in
`src/lessons/blocks3.tsx`). The spoken lines are in
`src/lessons/lines/adding-fractions.json` (English, Bhavesh) and
`adding-fractions.hi.json` (Hindi, Aarti); those files are the source of truth.

The lesson teaches with 1/2 + 1/4, 1/4 + 2/4, 1/3 + 1/6 and 1/3 + 1/3, so the
end check (the fractions check's own items, 1/2 + 1/3 and 1/4 + 1/4) is a
fresh case.

## The lesson, step by step (~6 minutes)

### 1. Guess (20 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 1.1 | Maya has half a pizza, then adds a quarter. How much pizza now? | Guesses 2/6 · 3/4 · 2/4 | Guess kept for 3.4. |
| 1.2 | Let's put them together and see. | — | — |

### 2. Put them together (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 2.1 | Drag the half and the quarter onto the empty plate. | Drags both onto the dotted pizza | *Click*; each snaps into place, labelled 1/2 and 1/4. |
| 2.2 | Together they fill most of a pizza. But how much? The pieces are different sizes, so we can't just count them. | — | One slot left empty. |

### 3. Make the pieces the same (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 3.1 | Remember lesson 2? Cut the half so all the pieces are the same size. | Swipes across the half | *Crunch.* Three quarters. |
| 3.2 | How much pizza is on the plate? | Chooses **3/4** · 2/6 · 3/8 | Wrong: "Count the quarters: one, two, three." |
| 3.3 | A half and a quarter make three quarters. | — | **1/2 + 1/4 = 2/4 + 1/4 = 3/4** |
| 3.4 | Calls back to the guess. | — | — |

### 4. Why adding tops and bottoms is wrong (~30 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 4.1 | Lots of children add the tops and the bottoms: two sixths. Which is more pizza? | Chooses 2/6 or **3/4** (pizzas) | Either way: two sixths is less than the half Maya started with; adding can't give less. |

### 5. The rule (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 5.1 | The bottom is the size of the pieces. Add only same-size pieces: add the tops, keep the bottom. | — | 2/4 + 1/4 = 3/4, bottoms in teal. |
| 5.2 | One quarter plus two quarters? | Chooses **3/4** · 3/8 · 2/4 | A reply for each. |

### 6. Your turn: chocolate (~60 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 6.1 | One third plus one sixth. Cut the top bar so its pieces match. | Swipes across the top bar | *Crunch.* Both bars now in sixths. |
| 6.2 | How many sixths are dark, in both bars together? | Chooses 2 · **3** · 4 | Wrong: "two on top, one below." |
| 6.3 | Three sixths, and three sixths is a half (lesson 2)! | — | 1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2 |

### 7. Catch the mistake (~40 s)

| # | Says | Child does | Answers back |
|---|---|---|---|
| 7.1 | Sam says 1/3 + 1/3 = 2/6. What is it really? | Chooses **2/3** · 2/6 · 1/3 | A reply for each. |
| 7.2 | The answer must be bigger than each part you added. | — | 2/6 is smaller than 1/2 ✗ |

### 8. End-of-lesson check: scored, no hints, one try

| # | Says | Child does |
|---|---|---|
| 8.1 | Two last questions. | — |
| 8.2 | What is one half plus one third? | `fr6.add_across.1`: 2/5 · **5/6** · 1/6 |
| 8.3 | What is one quarter plus one quarter? | `fr6.add_across.2`: **1/2** · 2/8 · 1/16 |
| 8.4 | Well done! You finished all three lessons. | Confetti. |

### 9. Rating and hand-back

Rate, then hand back. The parent's before/after compares the guess and the two
check answers.
