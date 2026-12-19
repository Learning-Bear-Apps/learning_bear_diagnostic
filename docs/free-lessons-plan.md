# Plan: free lessons after the price click (draft, 15 Dec 2026; updated 19 Dec)

**Status:** planning. Nothing is built. The demand test is effectively a pass:
on 19 Dec, 21 of 148 finished `child` checks (14.2%) led to a sign-up, against
a pass mark of 8% at 150 (see `ad-campaign-1.md`, 17 Dec). Building starts after
the formal read on Sunday 20 Dec. This plan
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
2. **The solution**, as three questions in order:
   1. **Will a child sit through our lessons?** They finish lesson 1, start
      lesson 2, and come back another day without being asked.
   2. **Do the lessons fix the gap?** The child gets right, after the lesson,
      the kind of question they got wrong in the check.
   3. **Will the parent pay once they've seen it?** They tap pay, then actually
      pay.

   Each depends on the one before. No to 1: fix the lessons first. Yes to 1
   but no to 3: the lessons work for children, but the offer or price doesn't
   work for parents; ask them which. Yes to all three: build the full program.

## The flow

1. Child finishes the check → parent sees the report → parent taps the price
   (`price_clicked`, unchanged).
2. **Save progress:** parent gives WhatsApp (or email): "Save your child's
   progress and get the practice sheet." This replaces today's sign-up form, so
   we can still reach the parents whose child engaged.
3. **Siva's introduction**, under a minute (made last; see "Build in stages"), voice over simple visuals (no face on
   camera): an engineer who has been teaching his own child Class 6 maths,
   learned where his child struggled with fractions, and what turned it around.
   Include one real, specific detail of that struggle. It must be true. This is
   the trust step.
4. **Hand-off:** "Now give the phone to your child." The check already does this,
   so parents will expect it.
5. **Lessons.** Each one follows the same rhythm: 1–2 minutes of voiced,
   animated explanation, then hands-on, then a little more explanation, then
   hands-on again. Each lesson targets one gap from the report.
6. **End-of-lesson check:** one or two questions of the same kind the child got
   wrong in the check, with different numbers and pictures (not the same item,
   so it can't be remembered). No hints, and no second try before it is
   recorded. The earlier cure work has check items to start from (e.g.
   `cure.not_above_one.check.1b`).
7. **After each lesson:** the child taps a happy or sad face.
8. **Parent's before and after:** when the parent gets the phone back, show
   what changed, e.g. "In the check: thought 5/4 was impossible. After lesson 1:
   shaded 5/4 correctly." Then one question: "Did your child enjoy this?" This
   is the parent's proof that it works, and may be the strongest reason to pay.
9. **The pay step**, after the three free lessons. Stage 1: the locked-lessons
   checkout, with no charge (see "Stage 1 checkout"). Stage 2: a real payment
   that unlocks lessons 4–6 at once (see "The pay step").

Lessons must be audio-visual and animated, not tap-and-choose screens.

## Build in stages

**Decided 19 Dec: a phased release.** Lessons 1–3 are free. Paying unlocks
lessons 4, 5 and 6 at once, so they must be built before the pay step goes live.
After that, a new lesson comes out every few days until the program is complete.

- **Stage 0:** make **one lesson (Fractions above 1)** end
  to end. This shows how long a lesson takes to make, and so how often new
  lessons can come out after lesson 6.
- **Stage 1:** **free lessons 1–3**, plus the introduction, shown to ad traffic.
  Lessons 1–3 decide whether children like it, so they get the attention first:
  the look and feel, how each idea is taught, and what the child touches and
  does. The introduction is a standard format and is made last (decided
  19 Dec).
  No real payment yet: parents whose child finishes lesson 3 see the
  locked-lessons checkout (see "Stage 1 checkout"). Measure engagement, the
  end-of-lesson checks and the parent signals (see "What to measure"). Build
  lessons 4–6 meanwhile.
  - **Gate:** if children drop out partway through lesson 1, or few start
    lesson 2, fix lessons 1–3 before finishing 4–6. More lessons won't help.
- **Stage 2:** once lessons 4–6 are ready, switch on the pay step: paying unlocks
  4–6 straight away. Then release a new lesson every few days. Message the
  stage 1 parents with the offer too.

Why 1–3 go out first (agreed 19 Dec): payment can't be measured until 4–6
exist, whichever order is chosen, so releasing 1–3 early costs no time. It adds
engagement data while 4–6 are built, and avoids building 4–6 the same way if
lesson 1 doesn't hold children. Set the stage 1 targets (engagement) and the
stage 2 target (share who pay) before each stage starts. Count stage 1 parents
who pay later, from the WhatsApp offer, separately: they weren't offered at the
moment their child finished.

## The first three lessons

Gaps found in the 147 `child` reports from ad traffic, 14–19 Dec (a child can
have several):

| Gap | Children | Share |
|---|---|---|
| FR.NOT_ABOVE_ONE: a fraction can't be more than 1 | 65 | 44% |
| FR.ADD_ACROSS: adds tops and bottoms | 63 | 43% |
| FR.EQUIV_DIFFERENT: 1/2 and 2/4 are different amounts | 48 | 33% |
| FR.TWO_NUMBERS: a fraction is two numbers, not one | 45 | 31% |
| FR.BIGGER_DENOM: 1/8 is bigger than 1/4 | 38 | 26% |
| FR.UNEQUAL_PARTS | 21 | 14% |
| FR.PART_PART | 11 | 7% |

28 of the 147 (19%) had no gap. The Q6 item behind FR.NOT_ABOVE_ONE was reworded
on 11 Dec, so these counts use the new item.

The order:
1. **Fractions above 1** (FR.NOT_ABOVE_ONE). The most common gap and the easiest
   win; many Class 6 children simply haven't met it yet.
2. **Equivalent fractions** (FR.EQUIV_DIFFERENT). Needed before adding makes sense.
3. **Adding fractions** (FR.ADD_ACROSS). Builds directly on lesson 2, and it's the
   mistake parents recognise (ad B's hook).

Lessons 2 and 3 tell one story: "same amount, different pieces, so make the
pieces the same, then add". That makes the free part feel like a course, not
separate videos.

To decide:
- Does every child get all three in this order, or only the ones for their own
  gaps? The same three for everyone is simpler to build and compare.
- What children with no gaps get (19%): perhaps the next topic, or a harder
  version.

## Lessons 4–6 (paid)

The next most common gaps in the same 147 `child` reports. They cover the
ideas underneath the first three, so they also shore up lessons 1–3:

4. **A fraction is one number** (FR.TWO_NUMBERS, 31%): fractions on a number
   line, compared by size, not by their digits.
5. **Comparing fractions** (FR.BIGGER_DENOM, 26%): the same roti cut into 2, 4
   and 8 pieces; one piece gets smaller.
6. **Equal parts and part of the whole** (FR.UNEQUAL_PARTS 14%,
   FR.PART_PART 7%): fair cuts, and counting the shaded part against all the
   pieces.

**Built 20 Dec** at `/lesson/4`, `/lesson/5` and `/lesson/6` (docs in `lessons/`), voiced in English and Hindi. Still locked on the course view: nothing links to them until payment opens them.

**Lessons 7–10 built 20 Dec** (topics from the report's 2-week plan, `src/content/plan.ts`): 7 Taking away fractions, 8 Fractions of a quantity, 9 Mixed review, 10 Re-take the check (per-gap "first check / now" for the parent; the "first check" column needs the check to save its gaps in `localStorage.lb_check_found`, on Monday's list). Also locked on the course view.

To decide: whether a child who doesn't have one of these gaps still gets that
lesson (simplest: yes, as practice), and what comes after lesson 6.

## Making the lessons

This decides how long each lesson takes, so settle it first.

**Look and feel agreed 19 Dec** (see `lessons/lesson-1-fractions-above-1.md`,
"Rules for every lesson"): voice-led steps where the child does each action,
a hand previewing every gesture, no mute. **No mascot in v1:** a Learning Bear
character is held back as an engagement fix if lessons 1–3 don't hold children.

- **Voice: Siva's own** (decided 19 Dec). It adds authenticity and ties the
  lessons to the introduction and the trust it builds.
- **Animation:** Manim (already set up in `learning-bear-tools`), a video tool,
  or animation built into the app.
- **Hands-on parts:** these must be interactive, so they can't be inside a video.
  They sit between the video clips. The scene DSL (`learning-bear-scene-dsl`) could
  run them; it needs to play the clips and audio in between, or the lessons need
  another format.
- **Where it runs:** in the diagnostic site (Next.js), straight after the price
  click, so ad traffic reaches it with no app install.

**Before building (Siva):**
- Write down the true story of your child's struggle with fractions, for the
  introduction.
- Message a few parents who signed up: what do they expect to get? Their answers
  should shape the lessons.

## What to measure

Track per child (anonymous `sid`), per lesson, in `funnel_events`:

| Signal | Event(s) to add | Why it matters |
|---|---|---|
| Intro watched to the end | `intro_started`, `intro_finished` | Does the trust step hold parents? |
| Lesson started / finished | `lesson_started`, `lesson_finished` (with lesson id) | The main engagement funnel |
| Where children drop out | `lesson_step` (with step index) | What to fix in each lesson |
| Comes back another day | same `sid` (or saved contact) on a later date | **The strongest signal:** returning by choice |
| **Lesson fixed the gap** | `lesson_checked` (lesson id, gap code, item id, correct) | **Do the lessons work?** Compare with the same gap in the check |
| Child's verdict | `lesson_rated` (happy/sad) | Why they leave, not just when |
| Parent's verdict | `parent_rated` | What the person who pays thinks |
| Parent looked at the before/after | `progress_viewed` (shown), `progress_read` (stayed on it a few seconds, or opened the detail) | Does the parent care about visible progress, the main thing they'd pay for? |
| Parent reaches for the locked lessons | `unlock_tapped`, then `checkout_pay_tapped` (stage 1 checkout, by price) | **The strongest payment signal without real money.** "Pay" is the step that counts |
| Sees the offer / taps pay / pays | `pay_viewed`, `pay_clicked`, `paid` (from the payment provider's confirmation, not the browser) | **The answer to "would they pay?"** |
| Refund asked | `refunded` | Whether the payment was a real yes |

Don't judge on "did they sit through an hour in one go". Children will spread
it over days, and that's fine.

**Key early numbers (stage 1, child):**
- Lesson 1 finished, as a share of lesson 1 started.
- Lesson 2 started, as a share of lesson 1 finished.
- End-of-lesson check passed, as a share of children who finished the lesson
  (all of them had that gap in the check).
- Children who return on a later day.

**Key early numbers (stage 1, parent):** early warnings for payment. None of
them proves a parent will pay; a child who enjoys free lessons doesn't mean the
parent will pay, since free videos and apps can feel good enough. But if
parents ignore the before/after and don't ask about lessons 4–6, rethink the
offer before stage 2.
- Before/after read, as a share of parents shown it.
- "Did your child enjoy this?" answered yes, as a share of parents asked.
- "Unlock" tapped, as a share of parents whose child finished lesson 3, by price.
- **"Pay" pressed on the checkout**, as a share of parents whose child finished
  lesson 3, by price.

**Key number (stage 2):**
- Paid, as a share of parents who saw the offer, by price. Report refunds
  separately. Compare with the stage 1 "Pay pressed" share to see how well that
  predicted real payment. Message the stage 1 parents who pressed "Pay" when
  lessons 4–6 open, at the price they saw, and count them separately.

Set target numbers for these before launch, so the result isn't judged after
the fact.

## Stage 1 checkout

Agreed 19 Dec, in place of a "tell me when lessons 4–6 open" button. After
lesson 3, the parent sees how close they are to paying, but no money moves.

1. **The course view:** lessons 1–3 ticked, **lessons 4–6 locked**, and lessons
   7–10 marked **"coming soon"**, not just locked, so the course doesn't promise
   more than is built. The parent's price is shown (₹499 / ₹999 / ₹1,499, the
   same split as the ad test).
2. **"Unlock lessons 4–10: ₹999"** opens a checkout screen: the price, what's
   included, and a **"Pay with UPI"** button.
3. Pressing pay shows an honest screen: "Lessons 4–10 aren't open yet, so you
   haven't been charged. We'll message you on WhatsApp the day they open, at
   this price."

**Built 19 Dec** (`src/lessons/Course.tsx`; also at `/lessons`). Shown after
**every** lesson, not only lesson 3, once the parent has rated it: the next
free lesson is the main button, "Unlock lessons 4–10" the second, and tapping
a locked lesson also opens the checkout. The parent's price is the one the
check gave this phone (`lb_price`), or a new random one from the same three.
If this phone hasn't given a WhatsApp number yet, the no-charge screen asks
for one (saved to `leads` like the check's sign-up; a number saved here keeps
the gaps saved with it earlier). Events, each with `after` (the lesson just
finished, or null on `/lessons`), `price` and `variant`: `course_viewed`,
`unlock_tapped` (`how`: button or locked_row), `checkout_pay_tapped`,
`checkout_contact_started`, `checkout_contact_saved`, `lesson_next_clicked`
(`from`: course, course_row, course_redo). Count the plan's "Pay pressed after
lesson 3" with `after = 3`; taps after lessons 1 and 2 are counted apart.

**Razorpay, test mode (19 Dec).** For test visitors (`?v=test-…`), "Pay"
opens Razorpay Standard Checkout instead of the no-charge screen:
`/api/pay/order` makes an order at the parent's price, `/api/pay/verify`
checks the signature and the payment with Razorpay, and the `payments` table
records it (`mode` test or live). Everyone else still gets the no-charge
screen; the server refuses their orders. Going live: put live keys in
`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` on Vercel and set `PAYMENTS_OPEN=1`,
only once lessons 4–6 exist. Events: `payment_succeeded`, `payment_failed`.

**Not a payment that fails on purpose.** Sending parents to Razorpay for a
payment designed to fail was considered and rejected:
- Parents would believe they were paying, then think the payment or the
  business was broken: the trust the lessons are meant to build is lost.
- Payment providers expect real transactions on a live account; deliberate
  failures may get it flagged before it's needed. (Their terms weren't
  checked; treat this as a risk.)
- A "failed" UPI payment can still debit the parent.
- Reaching the gateway adds one tap, not commitment. Pressing "Pay" is the
  signal; only real money is stronger, and that's stage 2.

## The pay step

Intent to buy is the one thing the ad test hasn't measured: the 14% who left a
number did it before seeing a lesson and with "No payment now". Only real money
answers it, so the pay step asks for a real payment.

**What they buy: the full program, starting today.** Paying unlocks lessons
4–6 at once; the rest comes out on a schedule, said plainly:
- "The full fractions program. Lessons 4–6 open now; a new lesson every [few]
  days after that, then a re-check that proves the gaps are gone."
- Pay now by UPI or card.
- **Full refund** if a lesson doesn't come out on time, or if the parent is
  unhappy.

**Not a softer step.** A free "reserve" button repeats what the sign-up already
measured. A ₹99 deposit is better than nothing, but paying ₹99 isn't paying ₹999.

**Price:** keep ₹499 / ₹999 / ₹1,499, each parent offered the same price
their report showed. The ad test (14–19 Dec, `child` checks)
showed similar sign-ups at all three (8, 7, 6) and the most price clicks at
₹1,499, so whether ₹1,499 holds when money is asked is a main result.

**Needed before launch (Siva; not lesson work):**
- A payment provider (e.g. Razorpay or Cashfree). Setting one up needs business
  details and KYC.
- A refund policy and terms page. The provider asks for them anyway.
- A release pace that can be kept after lesson 6. If parents pay, it has to be
  delivered.

**Expect small numbers.** About a third of child checks lead to a price click,
and only some of those children will finish all three lessons. At ₹1,000/day
that may mean a handful of payers a week: enough to tell "nobody pays" from
"some pay", not enough to compare prices finely. Set the target before launch
(see "Open questions").

**Those who don't pay:** message them: "What would make this a yes?" (see
"Talking to parents").

## What the parent pays for

If the free lessons already cover the main fractions gaps, the paid offer must
be clearly more. Options:
- **The full 2-week program:** daily practice so the fix sticks.
- **A re-check** that proves the gaps are gone, with a before/after for the parent.
  The free end-of-lesson check gives a small before/after for one gap; the paid
  re-check would cover every gap, a few days later, to show the fix lasted.
- **The next topic** (decimals, ratios) when it exists.


## Talking to parents

Clicks show what happened, not why. Message the parents who gave WhatsApp:
- Those whose child finished: offer the paid program.
- Those who don't pay: ask "What would make this a yes for you?" Answers like
  "show it works" or "who are you?" point to trust, "too expensive" points to
  price, and "not now" or "my child is fine" points to weak demand.

## Open questions

- Who records the voice and makes the animations, and how long does one lesson
  take to make? Stage 0 answers the second part. See "Making the lessons".
- Whether to keep the practice sheet once lessons exist, or drop it.
- The targets for the key early numbers above, including the share who pay.
- ~~Pre-order or "starts today"?~~ **Decided 19 Dec: starts today.** Paying
  unlocks lessons 4–6 at once (see "Build in stages"). A pre-order was dropped
  because a "no" couldn't be told apart from "I won't pay for something that
  doesn't exist yet". Still open: how often new lessons come out after lesson 6
  (stage 0 tells how long one takes).
