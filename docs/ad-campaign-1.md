# Ad campaign 1: fractions check demand test

Started 3 December 2026. Status at writing: all three ads approved, "Preparing"
(about to start delivering).

The question this campaign answers: **will parents of Class 6–7 children take a
free fractions check from an ad, and then click a price to fix what it finds?**
There is no product yet. The price button leads to an early-access sign-up that
takes no money.

## Setup

| | |
|---|---|
| Ad account | `learning bear` (25863958829940416), business 1582200706426376 |
| Facebook Page | Learning Bear (930741420130208): logo, cover photo, bio and link set up |
| Instagram | @learning_bear_app (17841477323656556) |
| Pixel | 1119699551029883 (in `layout.tsx`, automatic button events off). The old "lb" pixel is renamed "DO NOT USE". |
| Domain | learningbear.app verified in Meta (DNS TXT in Cloudflare) |
| Campaign | "Fractions check – demand test" (120253034763840626), objective **Leads**, Advantage+ campaign budget **₹2,000/day**, highest volume |
| Ad set | "India – parents – Lead" (120253034766860626). Optimises for the pixel **Lead** event (= early-access sign-up). India, Advantage+ audience with a 28–45 age suggestion, Advantage+ placements. Start 3 Dec 2026, 01:01 IST, no end date. |

### The three ads (same campaign, same ad set, so Meta splits the budget between them)

| Ad | ID | Hook | Link label |
|---|---|---|---|
| A – Which is bigger (quiz) | 120253034778080626 | "Which is bigger: 1/4 or 1/8?" | `?v=ad-a-quiz` |
| B – 1/2 + 1/3 = 2/5? (addition) | 120253034778300626 | "If your child adds tops and bottoms, it isn't carelessness" | `?v=ad-b-addition` |
| C – 14 questions, 5 minutes (simple) | 120253034778410626 | "Does your child really get fractions?" | `?v=ad-c-simple` |

- Images (1080×1350) and their 9:16 versions are in `ads/` (`ad-*.png`, `ad-*-story.png`), with the HTML they were rendered from. Instagram Reels uses the 9:16 version; all other placements use the 4:5 image.
- English only. Call to action: Learn more.
- No price in the links: each visitor is randomly shown ₹499, ₹999 or ₹1,499 (see README, "Price test").

## What happened during launch

1. Created the campaign, ad set and three ads as drafts through the Meta Ads connector.
2. The Page needed a logo, a cover photo (`ads/fb-cover.png`), a bio and a website link before it looked like a real business.
3. Publishing from inside the ad editor published only the open ad (C). A and B stayed as drafts.
4. A and B showed two errors: no Instagram account chosen in the editor, and "images for in-stream ads cannot be portrait". Fixed by picking @learning_bear_app under Identity in each ad. All three were then published.
5. Ads Manager previews showed Instagram's bar covering the image's "Take the free check" button on Reels. Made 9:16 versions with the content in the safe zone and set them for Instagram Reels. (Ad A briefly had B's image selected; caught before saving, checked afterwards through the API.)
6. Tested the full flow on an iPhone in Chrome and in Instagram's in-app browser. Both work end to end.
7. **Bug found in the phone test:** a reload without `?v=` lost the ad label, so the sign-up was not credited to any ad. Fixed: the label is now kept in `localStorage` (`lb_v`). Verified on the live site.
8. All three ads approved at about 01:30 IST.

## Rules while it runs

- **Do not edit the ads, ad set or budget for the first 3–4 days** (about ₹6–8k of spend). Every edit sends ads back to review and resets Meta's learning.
- Ignore Meta's "recommendations" for now; applying one changes a single ad and breaks the comparison.
- Expect the first day or two to be uneven while Meta explores. Meta will move budget toward whichever ad brings sign-ups, so spend per ad will not be equal. Compare rates, not totals.

## What to track

### Noise to exclude

- `test-ig` and any other label not starting with `ad-`: our own tests.
- Visits with no `?v=` label: direct visits and link previews.
- **Bots and link previews.** Meta's review system and Instagram's link previews load the landing page (about 20 such visits on 3 Dec between 01:03 and 01:10, before any ad ran). They never start the check, so **measure the funnel from `test_started`, not from `landing_viewed`.** Use Meta's "Link clicks" / "Landing page views" for the top of the funnel.

### The funnel (Neon, database `learning_bear_leads`)

```sql
-- Funnel by ad. Only real ad traffic; started = denominator.
SELECT variant,
  count(DISTINCT sid) FILTER (WHERE event = 'test_started')     AS started,
  count(DISTINCT sid) FILTER (WHERE event = 'test_finished')    AS finished,
  count(DISTINCT sid) FILTER (WHERE event = 'price_clicked')    AS price_clicks,
  count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signups
FROM funnel_events
WHERE variant LIKE 'ad-%'
GROUP BY variant ORDER BY variant;

-- Price test: same funnel by price, all ads together.
SELECT price,
  count(DISTINCT sid) FILTER (WHERE event = 'report_viewed')    AS saw_price,
  count(DISTINCT sid) FILTER (WHERE event = 'price_clicked')    AS price_clicks,
  count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signups
FROM funnel_events
WHERE variant LIKE 'ad-%'
GROUP BY price ORDER BY price;

-- Sign-ups (contact details stay in the database; don't paste them anywhere).
SELECT variant, price, grade, found, created_at FROM leads
WHERE variant LIKE 'ad-%' ORDER BY created_at;

-- Which misconceptions ad traffic actually has.
SELECT code, count(*) FROM funnel_events, jsonb_array_elements_text(props->'found') AS code
WHERE event = 'report_viewed' AND variant LIKE 'ad-%' GROUP BY code ORDER BY count DESC;
```

### From Ads Manager, per ad

Amount spent, impressions, CTR (link), cost per link click, landing page views,
and Results (= pixel Lead = sign-ups) with cost per result.

### The numbers that answer the question

| Step | Metric | What it tells us |
|---|---|---|
| Ad → site | Link CTR, cost per landing page view | Which hook makes parents curious |
| Site → check | `started` / landing page views | Whether the landing page earns the 5 minutes |
| Check → report | `finished` / `started` | Whether children get through 14 questions |
| Report → price | `price_clicks` / `finished`, **by price** | **Demand: would they pay to fix it, and at what price** |
| Price → sign-up | `signups` / `price_clicks` | Whether they trust us with a contact |
| Overall | Spend / sign-ups (cost per lead), by ad | What a paying-intent parent costs |

Sample sizes will be small. With roughly ₹8k of spend expect a few hundred site
visits and a few dozen finished checks, enough to see large differences (one ad
clearly ahead, a price that kills clicks), not small ones.

### Check-ins

- **Day 1:** ads Active, spend starting, no errors; the first `ad-*` events appear in the database.
- **Day 3–4:** first read of the table above. Decide whether to stop a clearly losing ad and whether the price test needs more traffic.
- **Day 7:** full read: best hook, price response, cost per sign-up. Decide the next step (more budget, new hooks, Hindi or other languages, or a rethink of the offer).

## Changes after launch

- **7 Dec 2026 (day 5): paused ad C.** Of ₹755 spent in total, C had ₹57. Ad traffic from C: 7 started the check, 1 finished, 0 price clicks. Meta had already mostly stopped showing it. A and B keep running.
- **7 Dec 2026: site sends `CompleteRegistration` to Meta when the check is finished** (`test_finished`), so an ad set can aim for finishes (51 in the first 5 days) instead of sign-ups (3).
- **7 Dec 2026: new ad set, old one paused.** Spend had been about ₹150–250/day against the ₹2,000 budget (Meta's own daily limit is ₹1,870, so billing was not the cap). Likely cause: too few sign-ups for Meta to learn from. New ad set "West Hyderabad – parents 32–50 – check finished" (120253109553970626) in the same campaign:
  - Areas: 3 km circles around Gachibowli, Kondapur, Madhapur/Hitech City, Manikonda, Narsingi/Kokapet, Tellapur, Nallagandla, Miyapur, KPHB/Kukatpally, Chandanagar (live there or recently there).
  - Age 32–50 as a hard limit (Advantage+ audience off).
  - Goal: pixel `CompleteRegistration` (check finished). `InitiateCheckout` (price click) is not allowed under the Leads objective.
  - Ads: copies of A (120253109555350626) and B (120253109555850626), same creatives and `?v=` labels, so the funnel queries still count them.
  - Old ad set "India – parents – Lead" paused. Compare before and after by date: 3–7 Dec India-wide, from 7 Dec West Hyderabad.
- **7 Dec 2026: "Who's taking the check?" step.** After "Start", visitors choose *My child*, *Me first* (child will take it later) or *Just me, I'm curious*. Stored as `props->>'taker'` (`child`, `parent_preview`, `curious`) on every event from then on, plus a `taker_chosen` event. Adults skip the hand-off and "give the phone back" screens, see a note that the report is about their own answers, and get "Send the check to my WhatsApp for later" (`later_shared`, a wa.me link that keeps the `?v=` label) above a smaller price link. `curious` finishes are not sent to Meta as `CompleteRegistration`. Judge demand (price clicks per finish) on `taker = 'child'` only. Sessions before this change have no `taker`.

  ```sql
  SELECT coalesce(props->>'taker','(before 7 Dec)') AS taker,
    count(DISTINCT sid) FILTER (WHERE event = 'test_finished') AS finished,
    count(DISTINCT sid) FILTER (WHERE event = 'price_clicked') AS price_clicks,
    count(DISTINCT sid) FILTER (WHERE event = 'later_shared')  AS saved_for_later,
    count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signups
  FROM funnel_events WHERE variant LIKE 'ad-%' GROUP BY 1 ORDER BY 1;
  ```
- **7 Dec 2026: sign-up screen reworked** (17 of the first 20 price-clickers left without signing up). The ask is now "Get my free practice sheet": three ~10-minute home activities per gap found (`src/content/practice.ts`; two "stay ahead" sets when none are found), shown right after sign-up with "Save this sheet to my WhatsApp" (a wa.me link to `/practice?c=…`). Early access at the visitor's price is still offered on the same screen. The field is WhatsApp-first (+91 fixed, number keypad, 10-digit check, stored as `+91XXXXXXXXXX`) with "Use email instead". The consent checkbox is replaced by a consent line directly above the button; tapping the button is the consent. New events: `signup_viewed`, `contact_started`, `signup_failed` (`props->>'reason'`: `invalid` or `server`), `practice_opened` (`from`: `signup` or `link`), `practice_saved`. Compare price click → sign-up before and after 7 Dec.

  ```sql
  -- Where parents drop on the sign-up screen (from 7 Dec).
  SELECT count(DISTINCT sid) FILTER (WHERE event = 'signup_viewed')    AS saw_form,
         count(DISTINCT sid) FILTER (WHERE event = 'contact_started')  AS started_typing,
         count(DISTINCT sid) FILTER (WHERE event = 'signup_failed')    AS hit_an_error,
         count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signed_up,
         count(DISTINCT sid) FILTER (WHERE event = 'practice_saved')   AS saved_sheet
  FROM funnel_events WHERE variant LIKE 'ad-%' AND created_at >= '2026-12-07';
  ```
- **8 Dec 2026: West Hyderabad ad set never delivered; replaced with one aimed at "check started".** The "check finished" ad set (120253109553970626) showed 0 impressions and ₹0 spent in its first ~28 hours, though the campaign, ad set and ads were all Active and Meta reported no errors. Likely cause: the pixel had sent `CompleteRegistration` for only a few hours (from 7 Dec 15:17, with almost no ad traffic after), so Meta had nothing to learn from, on top of a small audience. Meta doesn't allow changing the conversion event of a published ad set, so a new ad set was created with the same targeting and ads, aimed at pixel `ViewContent` (`test_started`, firing since 3 Dec):
  - "West Hyderabad – parents 32–50 – check started" (120253144804040626). Ads: A (120253144806060626) and B (120253144807280626), same creatives and `?v=` labels.
  - The "check finished" West Hyderabad ad set is paused.
  - Plan: move back to `CompleteRegistration` once it has a few dozen events. If this ad set also doesn't deliver within about 12 hours, widen the audience (5 km circles, or Advantage+ audience on with 32–50 as a suggestion).
- **9 Dec 2026: no ad visitor started the check, so more tracking was added.** By 08:15 IST the "check started" ad set had spent ₹276 (5,515 impressions, 27 link clicks, 14 page loads per Meta). About 22 ad visits reached the landing page since 8 Dec 20:21 and none recorded `taker_chosen`, against ~6 in 10 page loads starting the week before. The flow worked in a phone-sized Chrome test. New events from 9 Dec ~08:20: `start_tapped` (Start on the landing page), `client_error` (uncaught browser errors, at most 3 per page load, with the `step`), and on every event `props->>'inapp'` (`facebook`, `instagram`, `none`) and `props->>'os'` (`ios`, `android`, `other`).

  ```sql
  -- Where ad visitors stop, by browser (from 9 Dec).
  SELECT props->>'inapp' AS browser, props->>'os' AS os,
    count(DISTINCT sid) FILTER (WHERE event = 'landing_viewed') AS landed,
    count(DISTINCT sid) FILTER (WHERE event = 'start_tapped')   AS tapped_start,
    count(DISTINCT sid) FILTER (WHERE event = 'taker_chosen')   AS chose_taker,
    count(DISTINCT sid) FILTER (WHERE event = 'test_started')   AS started,
    count(DISTINCT sid) FILTER (WHERE event = 'client_error')   AS had_error
  FROM funnel_events WHERE variant LIKE 'ad-%' AND created_at >= '2026-12-09 03:00+00'
  GROUP BY 1, 2 ORDER BY landed DESC;
  ```
- **9 Dec 2026: "check started" ad set stalled too; moved to a Traffic campaign aimed at landing page views.** It spent ₹276 on the evening of 8 Dec (5,515 impressions, 27 link clicks, 0 "check started" results), then ₹0 on 9 Dec up to ~15:00. Same pattern as the "check finished" ad set: with no results, Meta stops bidding. A campaign with one shared budget needs every ad set to aim for the same thing, so a landing-page-views ad set needed its own campaign:
  - Campaign "Fractions check – demand test (page views)" (120253156795320626), objective Traffic, **₹1,000/day** campaign budget.
  - Ad set "West Hyderabad – parents 32–50 – landing page views" (120253156798520626): same 10 areas, age 32–50 hard, Advantage+ audience off. Goal: landing page views (no pixel event needed).
  - Ads A (120253156799970626) and B (120253156800760626), same creatives and `?v=` labels, so the funnel queries still count them.
  - The original campaign "Fractions check – demand test" (120253034763840626) is paused, including all its ad sets.
  - If this one also stalls, the next step is the audience: 32–50 as a suggestion (Advantage+ audience on) or 5 km circles.
- **10 Dec 2026: Audience Network removed.** The page-views campaign cleared review overnight and spent ₹389 by 14:00 (117 landing page views, about ₹3.30 each). Audience Network (ads inside third-party apps) took ₹178 of it for 68 of the page views; Instagram took ₹209 for 47. In our funnel, 125 of 193 ad landings were plain Android browsers with no Instagram or Facebook app, which matches Audience Network. Only 6 visitors tapped Start, two of them 0 seconds after the page loaded, and 1 started the check (Class 7, left before answering). The ad set is now Facebook (feed, Stories, Reels) and Instagram (feed, Stories, Reels) only, with no Audience Network, Messenger or WhatsApp. Funnel numbers from before about 14:30 IST on 10 Dec include that app traffic, so read them separately.
- **10 Dec 2026 (~14:45 IST): India-wide and West Hyderabad run side by side.** The first 4½ days (India-wide, broad audience, ₹755) gave 68 starts, 51 finishes, 20 price clicks and 3 sign-ups. The three West Hyderabad setups since 8 Dec (~₹1,700) gave 1 start. To learn which targeting to use next, both now run at the same time:
  - **India-wide:** campaign "Fractions check – demand test" (120253034763840626) turned back on, budget lowered from ₹2,000 to **₹1,000/day**. Only "India – parents – Lead" (120253034766860626) is on, with ads A and B (labels `ad-a-quiz`, `ad-b-addition`). The two West Hyderabad ad sets in this campaign stay paused.
  - **West Hyderabad:** campaign "Fractions check – demand test (page views)" (120253156795320626), ₹1,000/day, Facebook and Instagram only. New ads with their own labels: A (120253173717970626, `ad-a-quiz-wh`) and B (120253173718060626, `ad-b-addition-wh`), the same images and text (new creatives 1632390328206517 and 1862716151667735). The earlier two ads in this ad set are paused.
  - **From now on, `ad-a-quiz` / `ad-b-addition` means India-wide and `*-wh` means West Hyderabad.** Before this point, the unlabelled ads were shared by both.
  - **How to judge:** cost per finished check (with `taker = 'child'`) and cost per price click, from our database. Don't use Meta's "results", because the two campaigns optimise for different things. Read after ~4 days or ~15 finishes each. If West Hyderabad is within ~2× India-wide's cost, a local pilot through ads is realistic; if it's much worse, advertise broadly now and go local later through schools or WhatsApp groups.
  - The audiences overlap a little (India-wide includes West Hyderabad). That's left as is, because excluding it would restart the India-wide ad set's learning.

  ```sql
  SELECT CASE WHEN variant LIKE '%-wh' THEN 'west-hyd' ELSE 'india' END AS arm,
    count(DISTINCT sid) FILTER (WHERE event = 'start_tapped')  AS tapped_start,
    count(DISTINCT sid) FILTER (WHERE event = 'test_started')  AS started,
    count(DISTINCT sid) FILTER (WHERE event = 'test_finished') AS finished,
    count(DISTINCT sid) FILTER (WHERE event = 'test_finished' AND props->>'taker' = 'child') AS finished_child,
    count(DISTINCT sid) FILTER (WHERE event = 'price_clicked') AS price_clicked,
    count(DISTINCT sid) FILTER (WHERE event = 'signup_submitted') AS signed_up
  FROM funnel_events WHERE variant LIKE 'ad-%' AND created_at >= '2026-12-10 09:15+00'
  GROUP BY 1;
  ```
  Divide each campaign's Meta spend over the same period by these counts.
- **11 Dec 2026 (~17:00 IST): both arms switched to aim for "check started".** In the first ~26 hours of the side-by-side test, India-wide (aimed at sign-ups) spent only ₹5, and West Hyderabad (aimed at landing page views) spent ₹81 for 31 real Instagram/Facebook visits, 1 Start tap and 0 starts. The landing page was checked on a 360×640 Android-sized screen: it loads and Start works. Likely cause: page-view optimisation finds people who tap and leave, while sign-up optimisation has too few events (3) to deliver. Both arms now optimise for pixel `ViewContent` (= `test_started`, ~70 real events from 3–7 Dec), so the audience is the only difference:
  - **India-wide:** new ad set "India – parents – check started" (120253194548690626) in "Fractions check – demand test" (₹1,000/day). Same audience as the original (India, Advantage+ audience with a 28–45 suggestion, Advantage+ placements). Ads A (120253194548880626, `ad-a-quiz`) and B (120253194549190626, `ad-b-addition`). "India – parents – Lead" is paused.
  - **West Hyderabad:** a campaign can hold only one goal, so this is a new campaign, "Fractions check – West Hyderabad (check started)" (120253194551080626), objective Leads, ₹1,000/day. Ad set 120253194551850626: same 10 areas, 32–50 hard, Facebook and Instagram feeds, Stories and Reels. Ads A (120253194552500626, `ad-a-quiz-wh`) and B (120253194552660626, `ad-b-addition-wh`). The page-views campaign (120253156795320626) is paused.
  - The comparison query and the decision rule above still apply. Count from `2026-12-11 11:30+00`.
  - If West Hyderabad stalls on this goal again (as on 8–9 Dec), that itself answers the targeting question: the area is too small for ads to find parents who start the check.
- **11 Dec 2026 (evening): offer made concrete; free fix live for test links only.** Two site changes. Neither touches the ad goal ("check started" fires before both):
  - **Concrete program (all visitors whose child took the check):** the report's vague "10 minutes a day…" box is replaced by "Your child's 2-week plan", built from the child's own gaps. Days 1–12 cover the gaps in prerequisite order, at most 4 days each, with spare days going to Class 7 topics. Day 13 is a mixed review and day 14 a re-check. Code: `src/content/plan.ts`. Price clicks and sign-ups from here on are under the new offer, so compare them with earlier days with that in mind. Parents previewing the check see the old box.
  - **Free first fix** (`docs/free-first-fix.md`): on `main`, but shown only to `?v=test-…` links (`FIX_LIVE = false`). Log the date here when it is switched on.
  - Answer cards in the report now also show the question's picture.
- **11 Dec 2026 (~21:15 IST): Q6 reworded.** Of 54 real visitors, only 9 (17%) answered the old Q6 ("Each roti is one whole. How much roti is shaded?", picture 5/4) correctly: 28 chose 1/4 and 17 chose 5/8. For 11 of the 18 children flagged with FR.NOT_ABOVE_ONE, the flag came from 1/4 on Q6 plus "No" on Q13. So the old item was confusing, not only probing the belief. New item `fr6.not_above_one.1b`: "Each piece is 1/4 of a roti. How much roti is shaded?", with answers "5/8 / 5/4 / 1/4 of a roti". The lesson's check question was reworded the same way (`cure.not_above_one.check.1b`). The new ids keep old and new answers apart: don't pool them, and expect FR.NOT_ABOVE_ONE to be flagged less often from here on.

- **12 Dec ~13:40 IST — Audience Network removed from India.** From 11 Dec evening to 12 Dec 13:20, India spent ₹805, of which ₹614 went to Audience Network (ads in other apps). AN gave 400 of ~500 visits, 43 of 44 starts, 20 finishes, 9 price clicks and all 3 sign-ups (all plausible WhatsApp numbers). But it had an 18% click rate, nearly all visits came between 04:00 and 07:00, and there were bursts of repeated taps on an empty sign-up form, so the traffic was partly junk. India is now Facebook, Instagram, WhatsApp and Threads only, to match West Hyderabad (FB+IG). **For the India vs West Hyderabad comparison, count from `2026-12-12 08:10+00`.** Treat the AN numbers as a separate data point, not part of India.

- **13 Dec ~18:00 IST check: Ad B paused in both arms; goal switch to "check finished" refused by Meta.** Spend today to ~18:00 IST: India ₹84.82 (4,054 impressions, 59 link clicks, 8 Meta "check started"); West Hyderabad ₹5.35 (87 impressions, 2 link clicks, 0). Our funnel since `2026-12-12 08:10+00`: India 62 landings, 10 started, 7 finished, 1 price click, 0 sign-ups; West Hyderabad 6 landings, 0 started.
  - **Goal:** both arms were under ₹100 today, so the planned switch from `ViewContent` to `CompleteRegistration` was attempted. Meta refused it: error 3260011, "You can't edit your pixel, conversion event, custom conversion or optimisation for an ad set after the ad set has been published", i.e. a new ad set is needed. Nothing was published and no new objects were made; both ad sets still optimise for "check started". The refused edit sits unpublished in the Ads Manager draft for each ad set (it can't publish); discard it in Ads Manager when convenient.
  - **Ad B paused:** "1/2 + 1/3 = 2/5?" paused in India (120253194549190626) and West Hyderabad (120253194552660626), so all spend goes to Ad A ("Which is bigger" quiz; India 120253194548880626, West Hyderabad 120253194552500626, both still active). Reason: on Facebook/Instagram/WhatsApp, 28% of Ad A visitors started the check vs 8% for Ad B.
  - **For the comparison, count from `2026-12-13 12:34+00`** (Ad A only from here on).

- **14 Dec ~17:00 IST: India moved to a "price clicked" goal.** "Check started" brought quiz-takers, not parents: since Ad A only (13 Dec 18:00 IST), India had 367 landings, 77 started, 63 finished, 3 price clicks (5%, vs 36% on 3–7 Dec under the sign-up goal), 0 sign-ups. Delivery also stalled again: ₹620 on 13 Dec, almost all 19:00–23:00 IST, then ₹0 on 14 Dec to 17:00.
  - Meta won't optimise a Leads campaign for `InitiateCheckout`, so a new **Sales** campaign was made: "Fractions check – demand test (price clicked)" 120253240612120626, ₹1,000/day; ad set "India – parents – price clicked" 120253240613470626 (same audience, FB/IG/WhatsApp/Threads, no Audience Network); ad "A – Which is bigger (quiz) – India – price" 120253240615440626 (a copy of Ad A, same `?v=ad-a-quiz` link).
  - Old India ad set "India – parents – check started" 120253194548690626 paused. West Hyderabad left running unchanged.
  - The new ad uses the same `ad-a-quiz` label, so **count the price-clicked arm from `2026-12-14 11:32+00`**.
  - Why not sign-ups: at ~₹230 each, ₹1,000/day gives ~30 a week, too few for Meta to learn from (the 3–10 Dec sign-up ad set faded). Price clicks at ~₹41 give ~170 a week.

- **14 Dec ~17:15 IST: billing found as the likely cause of the stalls; West Hyderabad paused.** The whole account spent ₹0 on 4, 9, 11 and 14 Dec, across every campaign at once, with no changes in the activity log. Billing showed automatic Visa charges at a ₹770 threshold and ₹0 prepaid funds; Indian card auto-charges often need approval or fail quietly, which pauses all ads until paid. Siva added ₹5,000 of prepaid funds (~₹307 owed balance paid from it; ₹4,693 left, about 4½ days at ₹1,000/day). Earlier "Meta can't find an audience" stalls were probably partly billing pauses.
  - West Hyderabad ad set 120253194551850626 paused (₹380 spent in total, 0 price clicks). Only the India price-clicked campaign is running now.
  - Top up the funds before they run out, or the threshold card charges (and stalls) come back.

- **15 Dec ~13:00 IST check: price-clicked arm delivering steadily.** Spend ₹366 on 14 Dec (from ~19:00 IST) and ₹903 on 15 Dec by 13:00, with no stall (billing funds in place). Meta counted 11 price clicks (₹115 each). Our funnel since `2026-12-14 11:32+00`: 587 landings, 99 started, 81 finished, 11 price clicks (14% of finishers, vs ~5% under "check started"), 4 sign-ups (₹317 each). By platform: Instagram 432 landings → 5 price clicks, 1 sign-up; Facebook 71 → 4, 3; WhatsApp 61 → 2, 0. Prices clicked: ₹499 ×1, ₹999 ×5, ₹1,499 ×5.

- **16 Dec ~13:05 IST: sign-up retries live (1566dbf).** One ₹1,499 sign-up was lost on 15 Dec 00:56 UTC; the cause is unknown because the logs had expired. The form now tries three times, the API retries the insert once, and `signup_failed` records `network` or `server` plus a detail.

- **17 Dec ~15:20 IST check, and the pass mark for the build decision.** Since `2026-12-14 11:32+00`: ₹2,853 spent, 1,412 landings, 289 started, 242 finished, 35 price clicks (₹82 each), 13 sign-ups (₹219 each; 12 distinct contacts in `leads`). Split by who took the check:

  | Taker | Finished | Price clicks | Sign-ups |
  |---|---|---|---|
  | `child` | 79 | 25 (32%) | 10 (13%) |
  | `parent_preview` | 67 | 2 | 0 |
  | `curious` | 96 | 8 | 3 |

  `child` by price (finished / price clicks / sign-ups): ₹499 24/9/5, ₹999 24/6/4, ₹1,499 31/10/1.

  **Pass mark (agreed with Siva).** Read it on Sunday evening, 20 Dec 2026, or later if needed, once about 150 `child` checks have finished since `2026-12-14 11:32+00`. Measure: sign-ups ÷ finished, `taker = 'child'` only.
  - **8% or more:** build 2–3 free sample lessons (`docs/free-lessons-plan.md`).
  - **4% to under 8%:** change the offer and test again.
  - **Under 4%:** don't build.

  The mark was set after seeing the numbers above, so it is weaker evidence than one set in advance. A pass shows interest, not willingness to pay (the page says "No payment now"). Build the full program only after some parents have tried the free lessons and paid.

  ```sql
  WITH s AS (
    SELECT sid,
      (array_agg(props->>'taker' ORDER BY created_at DESC) FILTER (WHERE props->>'taker' IS NOT NULL))[1] AS taker,
      bool_or(event = 'test_finished') AS finished,
      bool_or(event = 'price_clicked') AS clicked,
      bool_or(event = 'signup_submitted') AS signed_up
    FROM funnel_events
    WHERE variant LIKE 'ad-%' AND created_at >= '2026-12-14 11:32+00'
    GROUP BY sid
  )
  SELECT count(*) FILTER (WHERE finished) AS finished,
    count(*) FILTER (WHERE clicked) AS price_clicks,
    count(*) FILTER (WHERE signed_up) AS signups,
    round(100.0 * count(*) FILTER (WHERE signed_up) / nullif(count(*) FILTER (WHERE finished), 0), 1) AS signup_pct
  FROM s WHERE taker = 'child';
  ```

- **20 Dec ~10:00 IST: demand test passed; campaign paused.** Since `2026-12-14 11:32+00`, `child` takers: 182 finished, 67 price clicks, 27 sign-ups = **14.8%** (pass mark 8%). By price (finished / price clicks / sign-ups): ₹499 61/20/9, ₹999 53/20/8, ₹1,499 68/27/10. Other takers: curious 153 finished / 5 sign-ups, parent_preview 133 / 3. Meta 17–20 Dec: ₹3,295 spent, 57 checkouts initiated. Siva asked to stop here and run new ads that test the lessons and real payments; campaign 120253240612120626 paused.

- **20 Dec ~14:00 IST: new campaign for lessons and payments.** This demand-test campaign (120253240612120626) is back to its old name and paused for good; its lifetime spend stays here. The lessons-and-payments test runs in its own campaign so its spend is separate:
  - Campaign **120253332067320626** "Fractions – lessons and payments": Sales, ₹1,000/day campaign budget.
  - Ad set **120253332067470626** "India – parents – lesson 1 finished": OFFSITE_CONVERSIONS on pixel StartTrial (lesson 1 finished), India, age_min 25 with age_range 28–45 as a suggestion, Advantage+ audience and placements, 7d click / 1d view.
  - Ad **120253332067520626** "L – Which is bigger (quiz) – India – lessons", creative 1507592434856329: same images and copy as ad A, link `?v=ad-l-quiz`.
  - Payments open to everyone (`PAYMENTS_OPEN=1`, live keys). Read after ~7 days / ₹7,000: cost per Pay tap and actual payments (variant `ad-l-quiz`, joined by `props->>'vid'`). If it barely spends in the first 2 days, switch the optimisation to CompleteRegistration. Ignore Siva's own ₹1,499 test payment (variant test-siva, refunded) in any read.

- 21 Dec: lessons page change (commit 99c1921). Of the first 19 people to reach the lessons page, 6 of 9 adults who took the check alone left without starting a lesson. They now see that the lessons are for the child, with a "Send me the link on WhatsApp" button (event `lessons_link_shared`). The lesson start screen says the words show on screen too, and the label shows the class picked. Compare lessons page → lesson started before and after this change.

- 24 Dec ~22:30 IST: parent step before the price. All 6 Pay taps so far came within about 2 seconds of the offer appearing, and Razorpay shows no payment attempts, so those taps say little about price. Unlock now opens "Please give the phone to your mum or dad" (`parent_step_viewed`), then an offer page with the child's results (`offer_viewed`), Pay under the price and a 1-second guard against double taps. `checkout_shown` (ms from tap) and `checkout_left` show whether Razorpay appeared. Read Pay taps before and after this change separately; expect fewer.

- **24 Dec ~22:55 IST: separate ₹99 campaign.** Question: will anyone pay at all? ₹99 is not the business (ads cost about ₹560 per family finishing three lessons).
  - Campaign **120253390317120626** "Fractions – lessons and payments – ₹99", ₹1,000/day; ad set **120253390317530626**, same audience and goal (StartTrial), ends 29 Dec 23:00 IST; ad **120253390322640626**, creative 1197480279527476, same images and copy, link `?v=ad-l-99&p=99`.
  - Everyone with the label `ad-l-99` sees ₹99 (`AD_PRICE` in `src/lib/price.ts`), including on a phone the link is shared to. (Random prices ended 25 Dec, see below.)
  - Read (variant `ad-l-99`, about ₹5,000, expect ~17 Unlock taps): 3+ payments = parents will pay something, find what is worth more; 1–2 = a hint, talk to them; 0 = price is not the main problem, stop price tests.
  - Not a clean price comparison: most `ad-l-quiz` results came before the parent step. Ignore `ad-l-99` events before the ad's first delivery (tests and Meta's link checks) and unpaid `test-claude` orders.
  - The ₹499–1,499 campaign (120253332067320626) was paused at 24 Dec 23:44 IST, after the ₹99 ad passed review.

- **25 Dec: ₹99 for everyone, shown as ₹999 crossed out with "Launch price"** (Siva's ask). Random prices are gone, and phones that had seen a higher price now see ₹99 too. ₹999 is crossed out because it was really offered here until 24 Dec. Events carry `was: 999` from this change on: about the first 12 hours of `ad-l-99` saw a plain ₹99, so note which when reading.

- **25 Dec, later the same day: ₹99 is now a promo and ₹999 the regular price** (Siva's ask). Labels `ad-*`, `video` and `messenger` see ₹999 crossed out and ₹99; anyone else pays ₹999 and learningbear.app says ₹999. `ad-l-99` visitors see no difference. `lb_v` is now also saved when someone lands straight on a lesson.

- **27 Dec: text under the Pay button now prepares parents for Instagram's "You're leaving our app" warning and for the payee name (N Siva Prasad).** One `ad-l-99` parent who had finished all three lessons started a ₹99 UPI payment on 26 Dec 17:31 and it timed out. Siva then paid ₹99 from Instagram's browser on Android (`test-promo`) and it worked end to end, so paying from the ad isn't blocked in general. That payment is a test, not a sale.

- **28 Dec 11:12 IST: ₹99 campaign paused early** (Siva's call; it was due to end 29 Dec 23:00). At 11:10: ₹3,769 spent, 1,794 clicks at ₹2.10; new visitors 1,180 landed, 194 finished the check, 59 started a lesson, 21 finished one, 5 finished all three, 7 tapped Unlock, 3 tapped Pay, 0 paid. Pay taps per visitor were about the same as at ₹499–1,499, so price isn't the main block. Lesson 1: 19 of 52 finished. Across both ads, 5 of the 13 people who finished all three free lessons tapped Pay. No more price tests; next is watching children do lesson 1 and talking to parents.

## Still open

- Vercel Pro before treating this as commercial traffic (deferred until the work is commercial).
- Pushes to `main` may not auto-deploy (the Vercel GitHub app for the org was pending approval). If a push does not show up, deploy with `vercel deploy --prod --yes`.
- AI-disclosure setting on the ads was left unset.
- Move the leads database out of the "Learning Bear – DEV" Neon project (see README).
