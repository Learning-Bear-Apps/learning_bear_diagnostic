# Plan: free lessons after the price click (draft, 15 Dec 2026)

**Status:** plan only. Nothing is built. Lesson work stays on hold until Siva
decides the demand test has enough data (see `ad-campaign-1.md`). This plan
replaces the 5-minute tap-and-choose fix in `free-first-fix.md` as the next step;
that doc's data on which gaps to fix first still applies.

## The idea

Today a parent who clicks the price gets a sign-up form and a free practice
sheet. Most Indian parents won't pay for something they haven't seen work, from
a brand they don't know. So instead of asking for money next, give the child
**free audio-visual lessons on the gaps the check found**. Ask for payment only
after the child has used them.

This tests two things, one after the other:
1. **Demand.** Do parents want a fix? Measured by the price click, which stays
   *before* the parent learns anything is free, so it remains a clean signal.
2. **The solution.** Do children engage with the lessons, and do parents pay
   once their child has?

## The flow

1. Child finishes the check → parent sees the report → parent taps the price
   (`price_clicked`, unchanged).
2. **Save progress:** parent gives WhatsApp (or email): "Save your child's
   progress and get the practice sheet." This replaces today's sign-up form, so
   we can still reach the parents whose child engaged.
3. **Siva's introduction**, 60–90 seconds, voice over simple visuals (no face on
   camera): an engineer who has been teaching his own child Class 6 maths,
   learned where his child struggled with fractions, and what turned it around.
   Include one real, specific detail of that struggle. It must be true. This is
   the trust step.
4. **Hand-off:** "Now give the phone to your child." The check already does this,
   so parents will expect it.
5. **Lessons.** Each one follows the same rhythm: 1–2 minutes of voiced,
   animated explanation, then hands-on, then a little more explanation, then
   hands-on again. Each lesson targets one gap from the report.
6. **After each lesson:** the child taps a happy or sad face. At the end, the
   parent answers one question: "Did your child enjoy this?"
7. **The pay step**, once the free part is used: offer the paid program (see
   "What the parent pays for").

Lessons must be audio-visual and animated, not tap-and-choose screens.

## Build in stages

Ten to twelve lessons (about an hour) is the eventual free part. Don't build them
all first.

- **Stage 1:** the introduction plus **2–3 lessons** for the most common gaps
  (see `free-first-fix.md`, "Which gap to fix first"). Show them to ad
  traffic and measure.
- **Stage 2:** if children finish lesson 1 and start lesson 2 at good rates,
  build the rest. If they drop out partway through lesson 1, fix engagement
  first. Building more lessons won't help.

## What to measure

Track per child (anonymous `sid`), per lesson, in `funnel_events`:

| Signal | Event(s) to add | Why it matters |
|---|---|---|
| Intro watched to the end | `intro_started`, `intro_finished` | Does the trust step hold parents? |
| Lesson started / finished | `lesson_started`, `lesson_finished` (with lesson id) | The main engagement funnel |
| Where children drop out | `lesson_step` (with step index) | What to fix in each lesson |
| Comes back another day | same `sid` (or saved contact) on a later date | **The strongest signal:** returning by choice |
| Child's verdict | `lesson_rated` (happy/sad) | Why they leave, not just when |
| Parent's verdict | `parent_rated` | What the person who pays thinks |
| Pays (or reserves) | `pay_clicked`, then real payment | The answer to "would they pay?" |

Don't judge on "did they sit through an hour in one go". Children will spread
it over days, and that's fine.

**Key early numbers (stage 1):**
- Lesson 1 finished, as a share of lesson 1 started.
- Lesson 2 started, as a share of lesson 1 finished.
- Children who return on a later day.
- Pay or reserve step taken, as a share of parents whose child finished the free lessons.

Set target numbers for these before launch, so the result isn't judged after
the fact.

## What the parent pays for (to decide)

If the free hour already covers fractions, the paid offer must be clearly more.
Options:
- **The full 2-week program:** daily practice so the fix sticks.
- **A re-check** that proves the gaps are gone, with a before/after for the parent.
- **The next topic** (decimals, ratios) when it exists.

Price: keep the current test prices (₹499 / ₹999 / ₹1,499). In the ad test so
far, price clicks were not concentrated on the cheapest (14–15 Dec: 1 at ₹499,
5 at ₹999, 5 at ₹1,499). Whether that holds when real money is asked is part of
this test.

## Talking to parents

Clicks show what happened, not why. Message the parents who gave WhatsApp:
- Those whose child finished: offer the paid program.
- Those who don't pay: ask "What would make this a yes for you?" Answers like
  "show it works" or "who are you?" point to trust, "too expensive" points to
  price, and "not now" or "my child is fine" points to weak demand.

## Open questions

- Who records the voice and makes the animations, and how long does one lesson take to make?
- The format the lessons are built in. The scene DSL in `learning-bear-scene-dsl`
  needs to support audio and animation, or the lessons need another format.
- Whether to keep the practice sheet once lessons exist, or drop it.
- The targets for the key early numbers above.
