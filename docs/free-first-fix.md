# Plan: free first fix (draft, 11 Dec 2026)

**Status (11 Dec):** v1 (FR.NOT_ABOVE_ONE) is built and on main, but shown only
to test links (`?v=test-…`) while it is checked in the Instagram and Facebook
in-app browsers. To launch it for ad visitors, set `FIX_LIVE = true` in
`src/components/Flow.tsx` and log the date in `ad-campaign-1.md`.

**On hold (11 Dec):** not switching it on for now. Siva's view: a lesson made of
tap-and-choose screens isn't engaging enough for a Class 6 child; real lessons
need audio, visuals and animation. Lesson work waits until the demand test
(India vs West Hyderabad, read around 15 Dec) shows parents want the program.

After the report, the child fixes their first gap on the spot, free, in about
5 minutes. The parent sees a before/after, and only then do we ask them to pay
for the rest.

This pulls one slice of phase 2 (the cure) into the phase 1 website. See
`learning-bear-scene-dsl/proposals/test-and-cure.md`, sections 4 and 7.

## Why

From 3 to 7 Dec, ad traffic gave us 68 starts, 51 finishes and 20 price clicks,
but only **3 sign-ups**. Parents want the fix. They stop when we ask for a phone
number for something they can't see, from a brand with no Instagram channel and
no videos. Showing the fix work on their own child is the fastest trust we can
build.

It also gives us two things:
- **A stronger demand signal.** A price click after a visible result means more
  than one after a fake door.
- **An early test of phase 2's riskiest assumption:** does a 5-minute cure
  actually move a misconception?

## Which gap to fix first: what the data says

These are real reports (all `report_viewed` events, excluding `test-*`), up to 11 Dec:

- **52 reports, 33 with at least one gap.** Each report flagged 1.3 gaps on
  average, and 19 flagged none.

| Gap | Reports with it | Share of the 33 with a gap |
|---|---|---|
| **FR.NOT_ABOVE_ONE**: fractions can't be more than 1 | **18** | 55% |
| **FR.ADD_ACROSS**: adds tops and bottoms | **16** | 48% |
| FR.TWO_NUMBERS | 11 | 33% |
| FR.EQUIV_DIFFERENT | 9 | 27% |
| FR.BIGGER_DENOM | 7 | 21% |
| FR.PART_PART | 2 | 6% |
| FR.UNEQUAL_PARTS | 2 | 6% |

- **One cure (NOT_ABOVE_ONE)** reaches 18 of the 33 (55%).
- **Two cures (NOT_ABOVE_ONE + ADD_ACROSS)** reach 27 of the 33 (82%). No other
  pair does better.

Caveats:
- Almost all of these reports came before the "Who's taking the check?" step was
  added on 7 Dec. Some were parents trying the check themselves, not children.
- Class 6 textbooks teach fractions above 1. Some of these children may simply
  not have reached that chapter yet. That makes the fix easier to land, but it
  is less of a "hidden" gap.

**Decision: build NOT_ABOVE_ONE first (v1), then ADD_ACROSS (v2).** ADD_ACROSS is
also the hook of ad B, so parents arriving from that ad will recognise it.

The fix targets the child's first gap **that has a cure**. A child with
TWO_NUMBERS and NOT_ABOVE_ONE gets the NOT_ABOVE_ONE fix in v1. This breaks the
prerequisite order on purpose: one visible win matters more here.

## The flow

```
report (as today)
  └─ child has a curable gap?
       no  → offer as today
       yes → "Let's fix the first one now. 5 minutes, free."   [Fix it now] / [Skip]
              → hand the phone to your child
              → confront → build → practise ×2 → check ×2     (child)
              → "All done! Give the phone back."
              → before/after card                               (parent)
              → offer: "1 fixed. N more to go. Fix them all in 2 weeks: ₹X"
```

- **Only when the child took the check** (`taker = child`). For
  `parent_preview` and `curious`, keep today's report and offer.
- **Before/after card if the check passes.** Example: *"In the check: said 5
  quarters is 5/8. Just now: said 4 thirds is 4/3 ✓"*. Each answer is shown with
  its picture.
- **If the check fails,** say so honestly: *"Not there yet. This idea usually
  takes 3–4 short sessions."* That is itself the case for the paid program. Don't
  loop the child; the proposal's rule is to stop after one retry.
- **Skip stays visible** on the fix intro, so parents in a hurry still reach the
  offer.

## Cure v1: FR.NOT_ABOVE_ONE

The cure follows the four steps in the proposal. Every screen uses the same
scene JSON as the test items, so the Flutter app can reuse it in phase 2.

| Step | Screen | Feedback |
|---|---|---|
| **Confront** | "Each roti is cut into 4 equal pieces. You eat 5 pieces. How much roti did you eat?" Options: **5/4** · *"Can't be more than 1 roti"* · 5/8. Then reveal: two rotis, 5 quarters shaded. "That's 1 whole roti and 1 more quarter = **5/4**. More than 1!" | Reveal is shown whatever they chose |
| **Build** | Two rotis cut into quarters. "Tap pieces to eat **7/4** of a roti." A live counter shows 1/4 … 4/4 = 1 whole … 5/4 … 7/4. | Counter, plus a ✓ at 7/4 |
| **Practise 1** | Picture: two bars in thirds, 4 shaded. "How much is shaded?" 4/3 · 4/6 · 1/3 | Instant, one line on why |
| **Practise 2** | "Which is more than 1 whole?" 3/4 · **5/4** · 4/5 | Instant, one line on why |
| **Check 1** | Picture: rotis in sixths, 7 shaded (same form as test item 1). 7/12 · **7/6** · 1/6 | None |
| **Check 2** | "Can 9/4 of a roti be real?" **Yes, it's 2 rotis and a quarter** · No, fractions are less than 1 · Only as a decimal | None |

**Passing the check:** both check items right. That compares directly with the
two test items, which each had one trap option for this misconception.

## Cure v2: FR.ADD_ACROSS (sketch)

- **Confront:** "Is 1/2 + 1/3 = 2/5? Is 2/5 more or less than the 1/2 you
  started with?" Picture: half a roti plus a third of a roti, next to 2/5 of a
  roti. Adding left you with *less*.
- **Build:** cut both into sixths, so 3/6 + 2/6 = 5/6. Pieces have to match
  before you can count them.
- **Practise:** 1/4 + 1/4, then 1/3 + 1/6.
- **Check:** 1/2 + 1/4 (options 2/6 · **3/4** · 1/8), and 1/5 + 1/5 (options
  **2/5** · 2/10 · 1/25).
- **Build widget:** needs "re-cut into smaller pieces". This is more work than
  v1, hence second.

## What to build (in this repo)

1. **Cure content:** `src/content/cures/not_above_one.json`. Scenes in the
   existing DSL, with `beat` tags as in the proposal's section 4. For practise
   items, add a one-line `why` per wrong option.
2. **Instant feedback in `SceneView`:** `validation.feedback.mode` is already
   typed as `"deferred" | "instant"`. Implement `instant`: ✓/✗, the `why` line,
   then Next.
3. **Tap-to-shade widget** for the build step: N wholes × D parts, tap to toggle
   a piece, live fraction label. Its DSL name should match a Flutter widget if
   one fits (check `UnitWholeAssembler`). Otherwise give it a new name and add it
   to the scene DSL.
4. **`FractionVisualizer` reveal:** it already draws several wholes when the
   numerator is bigger than the denominator. Add a short shade-in animation for
   the confront reveal.
5. **Flow steps** in `Flow.tsx`: `fix_intro` → `fix_handoff` → `fix` → `fix_done`
   → `fix_result`, then into the existing offer. Change the offer copy when the
   fix happened ("1 fixed, N more to go").
6. **Events:**
   - `fix_offered`, `fix_started`, `fix_skipped`;
   - `fix_answered` (beat, item, option, correct, ms);
   - `fix_finished` with `{ code, passed }`.

   The Meta goal stays `ViewContent` (check started), so ad delivery isn't
   affected.

**Size:** about 3 days for v1. Day 1 is the widget and feedback, day 2 the
content and flow, day 3 testing on Android in the Instagram and Facebook in-app
browsers, which is where almost all ad traffic lands. Add about 2 days for v2.

## How we'll judge it

Baseline is 3–7 Dec: 51 finishes, 20 price clicks (39%), 3 sign-ups (6% of
finishes).

| Question | Measure | Good sign |
|---|---|---|
| Do children do the fix? | `fix_started` ÷ `fix_offered` | ≥ 60% |
| Do they finish it? | `fix_finished` ÷ `fix_started` | ≥ 70% |
| Does it work? | `passed` ÷ `fix_finished` | ≥ 60% |
| **Does it build trust?** | sign-ups ÷ reports with a fix shown, vs 6% baseline | **≥ 15%** |

- **Sample size:** read it after about 40 reports where the fix was offered.
- **No A/B split:** at around 10 finishes a day a split would take weeks.
  Instead, compare with the baseline and compare within the arm (fixed vs
  skipped). Record the date the fix went live in `ad-campaign-1.md`, so the
  change can be separated from the targeting test.

## Open decisions

1. **Real payment at the end, or early-access sign-up as today?**
   Recommendation: keep the sign-up for v1, so the fix is the only thing that
   changes and we can read its effect. Add a real payment (for example Razorpay
   at the launch price) in the next step, once the fix shows it lifts sign-ups.
2. **When to launch:** after the India vs West Hyderabad read, about 15 Dec, so
   the page and the targeting don't change at the same time.
3. **Parent previews:** should `parent_preview` takers also get to try the fix
   on themselves? Recommendation: no for v1. The before/after only persuades when
   it is their child's.
