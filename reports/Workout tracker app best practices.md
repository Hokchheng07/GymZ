# Fast Logging Beats Features: Lessons for GymZ

The best strength apps share the same core: a set row pre-filled with last session's numbers (or a target), confirmed in one tap. Around that core they add an auto-starting rest timer, live PR detection and a short finish summary. They split mainly on how much they prescribe. Hevy and Strong are fast loggers that mostly show you what you did last time. Liftosaur, Alpha Progression, RP Hypertrophy, JuggernautAI, MacroFactor Workouts (which now ships Jeff Nippard's programs) and Fitbod generate targets from rules, RPE/RIR or subjective feedback. Only Liftosaur publishes its rules in implementable form; the others publish broad descriptions, not formulas. On engineering, the clearest public example is Liftosaur's local-first PWA. It keeps state in IndexedDB as the source of truth and syncs with simple merge rules, not CRDTs. That suits a small Supabase app far better than a sync engine. On engagement, the evidence points to self-monitoring, goal setting and immediate feedback, and in a friend group, simply seeing that friends trained. It does not support badges or daily streaks, which suit lifting badly. GymZ already has the hard part: a weekly plan, a "previous" column, a double-progression hint and an e1RM chart. The gaps that matter most are:

- **Logging ergonomics and resilience:** offline writes, wake lock, a timestamp-based rest timer.
- **Data hygiene for analytics:** set types, so warm-ups stop polluting PRs and volume.
- **An auth fix that blocks friends from signing up:** Supabase's default email sender only delivers to project team members, at 2 emails per hour.
- **A forgiving weekly-consistency loop**, later extended to friends.

## The one-tap set row is the industry's shared core

Every leading logger structures the active workout the same way. Each exercise is a card holding a table of set rows: set number or type badge, previous performance, weight, reps, optional RPE/RIR, and a checkmark. Hevy pre-fills previous values and shows a "previous" column during logging ([Hevy](https://www.hevyapp.com/?p=18230)). Strong pre-loads previous-session weights and is described as needing "minimal taps", with a plate calculator one tap away ([RepReturn](https://repreturn.com/strong-app-vs-hevy/)). Prescriptive apps swap "previous" for a target. Liftosaur's sets table has Set / Target / Reps / weight columns, and reviewers describe the flow as the app showing a target and you tapping once to mark it done ([Liftosaur](https://www.liftosaur.com/)). Alpha Progression claims weight, reps and RIR are logged "in two taps", with targets that shift set-to-set for fatigue ([App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)). The common case — you did what you planned — should cost **one tap**. Changing a value costs roughly three to five: field, keypad, value, check. No independent tap-count benchmark exists, and the "fastest logger" claims in comparison blogs are unsourced. The pattern itself is consistent across all of them, though.

Set types are the second universal idiom. In Hevy every set defaults to normal and can be tagged Warm Up, Failure or Drop by tapping the set number. Drop sets show a blue "D", and the rest timer deliberately does not start before a drop set ([Hevy set types](https://www.hevyapp.com/features/workout-set-types/)). Strong ships the same tags plus warm-up and plate calculators ([Strong App Store](https://apps.apple.com/app/strong/id464254577)). MacroFactor Workouts, launched January 2026, goes further: RIR, myo-reps, partials, supersets and separate left/right loads. Its post-launch "smart progression" widens a set's target rep range and offers to fix all applicable sets at once ([MacroFactor](https://macrofactor.com/workouts/); [MacroFactor newsletter](https://macrofactor.com/mm-jan-2026/)). The prescriptive apps differ in whether targets adapt *within* a session. JuggernautAI deletes remaining sets live when you hit RPE 10 early, and offers swaps "for today or the whole block" ([Garage Gym Reviews](https://garagegymreviews.com/juggernautai-review)). Boostcamp asks the same "apply to future workouts or only today?" question on swaps and shows last week's numbers to beat ([Garage Gym Reviews](https://www.garagegymreviews.com/boostcamp-review)).

The rest timer is now table stakes. It auto-starts on the check-tap in Hevy and Strong, and mirrors to the lock screen in Alpha Progression's Live Activity, which shows the countdown *and the next set* ([WhistleOut](https://www.whistleout.com/CellPhones/Apps/hevy-app-review); [Alpha Progression](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)). A web app cannot do Live Activities. What carries over is a sticky timer bar with ±15 s and Skip that shows "Next: Bench 80 kg × 8".

### What gets praised and what gets punished

Navigation splits by product type. Pure loggers centre on "start a workout". Coached apps make today's workout plus a week view the home screen. MacroFactor uses a calendar strip over scheduled workouts ([ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)). JuggernautAI has Dashboard / Workouts / Exercises tabs, but its reviewer found the dashboard "a lot going on" and its blue-on-black text hard to read ([GGR](https://garagegymreviews.com/juggernautai-review)). Boostcamp's navigation "can be confusing" ([GGR](https://www.garagegymreviews.com/boostcamp-review)). MacroFactor Workouts reviews range from "incredibly clunky" to "the best workout tracker around" ([App Store](https://apps.apple.com/us/app/6737156524)). Liftosaur reviewers say its UI "could do with a polish" ([Liftosaur](https://www.liftosaur.com/)). Reviewers reward speed, low clutter and contrast, and punish dense dashboards and redesigns that move things.

GymZ's Today-centred weekday plan already fits the coached-app model. Its light-blue / dark-red themes fit the norm of one saturated accent per theme. There is one catch: a red dark-theme accent will collide with the near-universal "failure = red" set-type colour, so give failure sets a distinct treatment, such as an outlined "F" badge, in dark mode.

Pickers and progress views follow equally stable patterns. MacroFactor's 2026 search update added a "+" to create a custom exercise from the search screen, and a tray that collects multiple selections ([MacroFactor newsletter](https://macrofactor.com/mm-jan-2026/)). Alpha Progression sorts the library by recently performed or frequency ([App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)). For progress, every serious app charts per-exercise e1RM, volume over time and weekly sets per muscle group. Hevy lists sets per muscle group per week and a muscle distribution chart ([Hevy features](https://www.hevyapp.com/features/)). Liftosaur shows weekly volume per muscle both *as prescribed and as completed* ([Liftosaur](https://www.liftosaur.com/)). That planned-vs-done view maps directly onto GymZ's existing weekly plan.

## Published rules beat black boxes for a personal tracker

Progression logic falls into two families. Proprietary "smart" engines — RP, Alpha Progression, JuggernautAI, Fitbod — describe their inputs but not their formulas:

- **RP** raises weight by "a few percent" most weeks, and adds a rep instead when the next increment falls outside that range. It adds or removes sets from pump, soreness and workload feedback ([RP help](https://help.rpstrength.com/hc/en-us/articles/32600173777815-How-does-the-app-determine-when-to-add-weight-reps-and-sets)).
- **JuggernautAI** layers a pre-session readiness check, intra-session RPE adjustment and block-level changes. Starting volumes are individualised by sex, height and bodyweight ([JuggernautAI help](https://help.jtsstrength.com/en/articles/3-how-juggernautai-is-individualized-to-you)).
- **Fitbod** tracks per-muscle recovery from 0–100% over "usually up to 7 days" ([Fitbod help](https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout)).

None of these can be reproduced exactly, and GymZ does not need them. Liftosaur publishes three primitives that cover almost every real program ([Liftoscript docs](https://www.liftosaur.com/doc/liftoscript)):

- **`lp`, linear progression.** Add weight after N successes, and optionally cut after N failures. `lp(5lb, 2, 1, 10lb, 3)` means +5 lb after 2 successes and −10 lb after 3 failures.
- **`dp`, double progression.** Climb a rep range, then add weight and reset to the bottom. `dp(5lb, 8, 12)`.
- **`sum`, reps-sum.** Add weight when total reps across sets exceed a threshold.

StrongLifts supplies the canonical failure default: **three consecutive failed sessions → −10%** ([StrongLifts](https://stronglifts.com/stronglifts-5x5/failure/)). GymZ's existing double-progression hint is `dp`. The upgrade is to gate it on the smallest available increment, as RP and Alpha Progression both describe doing. A 2.5 kg jump on a 12 kg lateral raise is a 20% leap, so progress reps first.

RPE is where GymZ's stored data can do more than it does today. Stronger by Science documents RPE-driven load changes that are simple enough to hard-code. Its example: with a target of RPE 8, a session averaging RPE 5–6 earns +5 kg, an on-target session earns nothing, and within a session "2.5 kg change for every 0.5 point off the goal RPE" is a decent guide ([SBS](https://www.strongerbyscience.com/weekly-load-progression/)). The same source gives an AMRAP table: on the last set, 9–10 reps earns +7.5 kg, 7–8 reps +5 kg, and 5–6 reps +2.5 kg. Practical RPE→RIR mapping is 10 = 0 RIR, 9 = 1, 8 = 2, 7 = 3 ([RippedBody](https://rippedbody.com/rpe/)). Lifters are reasonably accurate within about 0–5 reps of failure, but under-rate true failure sets without anchoring ([SBS autoregulation](https://www.strongerbyscience.com/autoregulation/)).

### e1RM and PRs need effort and set type to be honest

Epley, w × (1 + r/30), is the de facto app standard; Liftosaur uses it explicitly ([Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)). It was derived from a poundage chart rather than a peer-reviewed study ([arXiv 2603.17495](https://arxiv.org/pdf/2603.17495v1.pdf)). Sources disagree on whether Brzycki is better at low or high reps, so formula choice matters less than consistency. The meaningful fix for GymZ is to fold logged RPE into the rep count: e1RM = w × (1 + (reps + RIR)/30). For 100 kg × 5 @ RPE 8 this gives about 123 kg, matching the Tuchscherer chart value of 81.1% for 5 reps at RPE 8 ([FitnessVolt](https://fitnessvolt.com/rpe-training/guides/tuchscherer-chart-explained)). Without that adjustment, a set left at RPE 7 reads as a strength drop. Cap e1RM computation at about 12 reps, because rep-to-%1RM variability is large: 70% of 1RM yields 9 reps for one lifter and 15 for another ([SBS](https://www.strongerbyscience.com/autoregulation/)).

Hevy defines the reference PR taxonomy ([Hevy help](https://help.hevyapp.com/hc/en-us/articles/35649367857175-Personal-Records-PRs-and-Set-Records-Explained-How-They-Work-in-the-Hevy-App)):

| PR type | Definition |
|---|---|
| Heaviest weight | Most weight lifted in a single set |
| Best estimated 1RM | Highest e1RM from a set's weight and reps |
| Best set volume | Highest weight × reps in one set |
| Best session volume | Highest total of weight × reps for that exercise in one workout |
| Most reps | Most reps in a single set |

Hevy also keeps a separate "set records" table — heaviest weight at each rep count — that does not fire banners ([Hevy set records](https://help.hevyapp.com/hc/en-us/articles/38279531346455-Set-Records-vs-Personal-Records)). PRs fire as a banner the moment a set is checked ([Hevy live PRs](https://help.hevyapp.com/hc/en-us/articles/36012016405655-Hevy-Live-PR-Notifications-Get-Instant-Updates-on-Your-Best-Lifts)). Warm-ups must be excluded, which is why the set-type column is a prerequisite rather than a nicety.

### Volume per muscle and stall detection close the loop

Weekly hard sets per muscle are the standard volume unit. The Schoenfeld dose-response meta-analysis found more weekly sets produce more hypertrophy ([Schoenfeld et al.](https://researchgate.net/profile/Brad-Schoenfeld/publication/305455324_Dose-response_relationship_between_weekly_resistance_training_volume_and_increases_in_muscle_mass_A_systematic_review_and_meta-analysis/links/59dc0269458515e9ab4527d6/Dose-response-relationship-between-weekly-resistance-training-volume-and-increases-in-muscle-mass-A-systematic-review-and-meta-analysis.pdf)). A review suggests **12–20 weekly sets** as a reasonable standard for trained men ([Baz-Valle et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877)).

Pelland et al.'s 2024 preprint of 67 studies compared ways of counting sets. **Fractional counting** — 1.0 per direct set, 0.5 per indirect set — fit hypertrophy best, with diminishing returns around 11 fractional sets per muscle per session ([SportRxiv](https://sportrxiv.org/index.php/server/preprint/view/460)). It was not peer-reviewed at the time, but it gives GymZ a concrete, defensible counting rule. RP's mesocycle logic supplies the rest of the frame ([RP](https://rpstrength.com/training-volume-landmarks-muscle-growth/)):

- Start at MEV and add sets weekly while recovery and performance scores stay good.
- Deload to about MV when performance drops, e.g. 12 → 20 sets over five weeks, then 6 in week six.
- Repeat the week if life stress, rather than training, explains the drop.

A simple stall flag fits GymZ's data. Flag an exercise when best per-session e1RM has not beaten the prior best over three sessions. Then suggest a 10% reset for linear lifts or a deload week for hypertrophy work. This is a synthesis; no app publishes a statistical plateau detector.

## Engineering: local-first outbox, timestamp timers, disciplined RLS

Liftosaur's write-up is the only first-party engineering account found from any of these apps. Its PWA service worker precaches `index.html` and commit-hashed bundles served `immutable`, with `index.html` handled network-first. All state lives in IndexedDB as the primary source of truth. On launch it loads local state, fetches cloud state, runs forward-only migrations on both, merges, saves and uploads. History arrays are unioned by unique key, and settings prefer the local copy. CRDTs were rejected as too complex. The author admits the downsides: offline edits from another device can be lost, naive merges created duplicates, and migrations sometimes failed ([Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)).

The lesson for GymZ is a smaller version of the same idea that avoids those failure modes:

1. Generate each set's id on the client with `crypto.randomUUID()`.
2. Write it to an IndexedDB outbox and update the UI immediately.
3. Flush with `upsert(..., { onConflict: 'id' })` on `online`, on `visibilitychange`, and at app start.

Client ids make retries idempotent, so a timeout followed by a resend cannot double-insert a set. TanStack Query's persisted, paused mutations are the off-the-shelf alternative. They need `setMutationDefaults` and `resumePausedMutations()` to survive a reload ([TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/mutations)). Next.js 16's experimental `useOffline` covers only Next requests, not direct supabase-js calls, and is "not recommended for production" ([Next.js](https://nextjs.org/docs/app/api-reference/functions/use-offline)). PowerSync's free tier would fit GymZ's usage, but projects are deactivated after a period of inactivity ([PowerSync](https://powersync.com/pricing)). A separate sync service is unjustified for a handful of single-device loggers.

### iOS constraints shape the timer

iOS installed PWAs support Web Push (16.4+), Badging and Screen Wake Lock. Wake Lock works in Home Screen apps only from 18.4. iOS does **not** support Vibration, Background Sync or `beforeinstallprompt` ([firt.dev](https://firt.dev/notes/pwa-ios/)). That determines GymZ's design:

- **Rest timer.** Store `restEndsAt` as an epoch timestamp and render from `Date.now()`. Never count interval ticks, because iOS suspends backgrounded pages ([Apple forums](https://developer.apple.com/forums/thread/133640)).
- **Wake Lock.** Hold it while a workout is active and re-acquire it on `visibilitychange`, so the app stays in the foreground and the in-app alert fires.
- **Haptics.** Use `navigator.vibrate` behind feature detection, as an Android-only bonus.
- **Installation.** Show manual "Share → Add to Home Screen" instructions when not in `display-mode: standalone`, as the Next.js PWA guide recommends ([Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)).
- **Service worker.** Under Next 16 with Turbopack, Serwist's `@serwist/turbopack` package is the documented route ([Serwist](https://serwist.pages.dev/docs/next/turbo)).
- **Storage.** Call `navigator.storage.persist()`. WebKit grants it heuristically to Home Screen apps and excludes persistent origins from LRU eviction ([WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/)).

A background "rest over" push would need VAPID, a subscriptions table and a scheduler. That is not worth it for this audience.

### Supabase specifics that bite small apps

Supabase's RLS benchmarks on a 100K-row table show large gains from small changes ([Supabase discussion #14576](https://github.com/orgs/supabase/discussions/14576)):

| Change | Before (ms) | After (ms) |
|---|---|---|
| Index on `user_id` | 171 | <0.1 |
| Wrap `auth.uid()` as `(select auth.uid())` | 179 | 9 |
| Add `TO authenticated` to the policy | 170 | <0.1 |
| Wrap a `security definer` helper in `select` | 11,000 | 7 |

The last row becomes relevant the moment GymZ adds friend visibility. Policies without `TO` apply to `anon` as well ([Supabase RLS docs](https://supabase.com/docs/guides/database/postgres/row-level-security)).

The more urgent issue is email. Supabase's default auth email provider **only sends to members of the project's organization team, at about 2 messages per hour**, and is not meant for production. With custom SMTP the limit is 30 per hour and adjustable ([Supabase SMTP docs](https://supabase.com/docs/guides/auth/auth-smtp)). GymZ's email verification will therefore fail silently for friends unless custom SMTP is configured. That makes it the single most important fix before inviting anyone.

On free plans, inactive projects are paused after about 7 days ([Supabase pricing summary](https://www.activepieces.com/blog/supabase-pricing-free-tier-limits-pro-costs-egress)). Regular use avoids this, but a holiday could trigger it.

## Engagement: weekly, forgiving, PR-centred and friend-visible

Lifting includes planned rest days, so the established streak unit is the **week**. Hevy counts consecutive weeks with at least one workout, and lets a missed week be restored by logging a backdated workout ([Hevy Help](https://help.hevyapp.com/hc/en-us/articles/34467766576279-How-to-Get-Your-Weekly-Streak-Back-in-the-Hevy-App)). Apple added streak-safe pause days and per-weekday goals in watchOS 11 after years of streak-anxiety complaints ([9to5Mac](https://9to5mac.com/2024/07/16/close-your-ringsbut-in-watchos-11-its-okay-if-you-dont/); [MacRumors](https://www.macrumors.com/2024/06/18/watchos-11-custom-activity-goals-different-days)). Silverman & Barasch (2023) explain why forgiveness matters: broken streaks reduce follow-through, **more so when people blame themselves and less so when the streak can be repaired** ([Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation); [INSEAD](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-the-key-is-keeping-them-alive-19011)). Gym-habit research found **at least four sessions a week for about six weeks** was the minimum to establish an exercise habit, and consistency was the strongest predictor ([Kaushal & Rhodes](https://pubmed.ncbi.nlm.nih.gov/25851609/)).

GymZ's weekday plan already defines the denominator. "3 of 4 planned sessions this week", a weekly streak with free backfill, and a pause mode follow naturally.

### Achievement moments

The achievement moments users value are earned and informational. Hevy's PR banner fires at the check-tap. Its post-workout summary slides cover new PRs, 7-day consistency, muscle distribution and a month calendar, and are shareable as images ([Hevy shareable](https://www.hevyapp.com/features/shareable/)). Alpha Progression's summary lists records beaten across weight, reps, volume and e1RM ([App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)).

Social reward also shapes what people train. A Radboud study of Strava clubs found runners drifted toward "kudos-worthy" activities ([Running Magazine](https://runningmagazine.ca/?p=91520)). That argues against badges and absolute-load leaderboards among friends of different strength.

### Social evidence

Social evidence is real but mostly observational. In the Radboud data, receiving kudos predicted more running, but **peer influence mattered more than kudos received** in four of five clubs ([Running Magazine](https://runningmagazine.ca/?p=91520)). The STEP UP randomised trial (n=602) found **competition** beat support and collaboration, at about 920 extra steps a day, and was the only arm still above control at follow-up ([PubMed 31498375](https://pubmed.ncbi.nlm.nih.gov/31498375/)).

Hevy's model shows the privacy controls to copy and the parts to skip ([Hevy social](https://www.hevyapp.com/features/social-features/)):

- **Copy:** private profiles with approved follows, per-workout "only me" visibility, and copying a friend's workout.
- **Skip:** the Discover feed and suggested users.

Strong has no feed at all and is still a common Reddit recommendation for fast logging ([Setgraph](https://setgraph.app/ai-blog/hevy-vs-strong)). Social features are a retention lever, not a requirement.

### Notifications

Push prompts help only modestly. In the HeartSteps micro-randomised trial, an activity suggestion raised next-30-minute steps by about 14% (p=.06), and the designers capped suggestions at about two per day ([PubMed 30192907](https://pubmed.ncbi.nlm.nih.gov/30192907/)).

### Retention

Health-and-fitness Day-30 retention sits around **3–8%** across industry benchmarks ([Business of Apps](https://businessofapps.com/data/health-fitness-app-benchmarks); [Adjust](https://www.adjust.com/blog/what-makes-a-good-retention-rate/)). For GymZ, the friends themselves are the strongest retention asset. Features should make friends' consistency visible, not add solo gamification.

## Prioritized roadmap for GymZ

These items are ordered by value per unit of effort, given what GymZ already has. "DB change" means a Supabase migration: a new column, table, index, policy or RPC.

### Must-have now

| # | Item | Implementation notes | DB change |
|---|---|---|---|
| 1 | **Custom SMTP for auth emails** (or Google OAuth / email OTP) | Configure a transactional provider with SPF/DKIM. Without it, friends never receive verification mail. Consider OTP codes so iOS links don't open Safari instead of the installed PWA. | No (project config) |
| 2 | **RLS and index hygiene** | Rewrite policies as `to authenticated using ((select auth.uid()) = user_id) with check (...)`. Add btree indexes leading on `user_id`, e.g. `(user_id, exercise_id, date desc)` on sets, which also serves the "previous" lookup. Add an explicit `.eq('user_id', uid)` in client queries. | **Yes** (policies and indexes only) |
| 3 | **One-tap set row** | The check button commits the pre-filled previous/target values. Use `type="text" inputmode="decimal"` for weight (normalise `,` → `.`) and `inputmode="numeric"` for reps, ≥16 px input font, select-all on focus, `enterkeyhint="next"`, ±2.5 kg / ±1 rep steppers, and ≥44–48 px targets with the check on the right edge. Use `tabular-nums` and show weights with trailing zeros trimmed (82.5). | No, unless sets lack a completed flag (add `completed_at`) |
| 4 | **Set types (warm-up / normal / failure / drop)** | Tap the set number to cycle the badge. Exclude warm-ups from PRs, e1RM, volume and progression hints. Skip auto-rest before drop sets. | **Yes**: `set_type` enum column on sets, default `normal` |
| 5 | **Rest timer + Wake Lock** | Auto-start on check. Store `restEndsAt` in state and IndexedDB, render from `Date.now()`, sticky bar with −15 / +15 / Skip and a "Next: …" line. Play an in-app chime, use `navigator.vibrate` where supported, and use an `aria-live` announcement. Request `wakeLock('screen')` at workout start and re-acquire on `visibilitychange`. | Optional: `rest_seconds` on plan exercises |
| 6 | **Offline-safe writes** | Client-generated UUIDs, an IndexedDB outbox (idb-keyval or Dexie), `upsert onConflict: 'id'`, and flush on `online` / `visibilitychange` / start. Show a small pending-sync count. Version the local schema from day one. Use soft deletes so offline deletes aren't resurrected. | **Yes**: `id uuid` accepted from the client, plus `updated_at` and `deleted_at` on sets (and on plan rows if edited offline) |
| 7 | **Live PR detection + finish summary** | On check, compare against prior maxima: heaviest weight, best e1RM, best set volume, and rep PR at ≥ this weight. Show a toast. The finish screen shows duration, sets, volume, PRs and "this week X/Y". Compute on read via a `security invoker` RPC rather than a PR table. | Recommended: an RPC (no table) |

### Next

| # | Item | Implementation notes | DB change |
|---|---|---|---|
| 8 | **RPE-aware e1RM** | Calculate e1RM as w × (1 + (reps + (10 − RPE))/30) when RPE is logged, using only sets with ≤12 reps. Chart the best e1RM per session and add 1M/3M/All range pills. | No |
| 9 | **Smarter progression hint** | Keep `dp` as the default. Progress reps first when the next increment exceeds about 5% of the load. Hold the load if last-set RPE ≥ target + 1; add load if ≤ target − 1. Allow `lp` for main lifts with −10% after 3 failed sessions. | **Yes**: per plan-exercise `progression_type`, `increment_kg` and optional `target_rpe` |
| 10 | **Weekly goal, weekly streak, calendar heatmap** | The goal defaults to the number of planned non-rest weekdays. The streak counts weeks that hit the goal. Backdated logs repair a missed week automatically. Add a pause/holiday range. Show long-run totals ("38 of last 52 weeks") after a break. | **Yes**: `weekly_target` on profiles, plus a `pauses` table (user_id, start, end) |
| 11 | **Weekly sets per muscle (fractional)** | Map each exercise to muscles: primary 1.0, secondary 0.5. Count non-warm-up sets with RPE ≥ about 6 (or unlogged). Show planned vs completed per muscle and colour bands (<6, 6–10, 10–20, >20). Warn above about 11 sets per muscle per session. | **Yes**: an `exercise_muscles` table (or `primary` / `secondary` arrays on exercises) |
| 12 | **Notes and today-only swaps** | Per-exercise and per-session notes. "Swap for today vs update plan", recorded as the actual exercise on the logged sets while the plan stays unchanged. | **Yes**: a `notes` column (or `session_notes` table); `planned_exercise_id` on sets if swaps should link back |
| 13 | **Plate and warm-up calculators** | Plates: a greedy per-side calculation from (target − bar)/2, using user-defined bar and plates. Warm-ups: bar × 10, 50% × 5, 70% × 3, 85% × 1 of the first working weight, rounded down to loadable plates. | Optional: `bar_kg` and `plates` JSON on profiles |
| 14 | **Installable PWA shell** | `app/manifest.ts`, Serwist via `@serwist/turbopack` with an `/~offline` page, manual iOS install instructions, `navigator.storage.persist()`. Keep chart libraries out of the logging route with dynamic imports. | No |
| 15 | **Stall flag + deload suggestion** | Flag when best e1RM hasn't improved in 3 sessions or RPE at the same load rises by ≥1. Suggest a −10% reset or a deload week (about half the sets, RPE ≤ 7). | No (computed) |
| 16 | **Minimal friend presence** | Friends by invite code with mutual acceptance. A weekly strip of who trained and their sessions vs goal, returned by a `security definer` RPC that exposes only counts. Raw sets stay private. | **Yes**: a `friendships` table and an RPC (wrap helper calls in `select`) |

### Later

| # | Item | Implementation notes | DB change |
|---|---|---|---|
| 17 | **Friends-only feed + reactions** | Finished-workout cards (PRs, volume, duration) with per-workout visibility (friends / only me), the option to hide bodyweight and notes, and reactions batched into a digest. No Discover. | **Yes**: `workouts` / session table with `visibility`, `reactions` table, cross-user read policies |
| 18 | **Copy a friend's plan** | Clone a friend's weekday plan as the fastest way to onboard. | **Yes**: depends on #16; copy via RPC |
| 19 | **Opt-in consistency challenge** | Weekly sessions-vs-goal competition rather than absolute-load leaderboards. If lift comparisons are added, make them opt-in and relative (% improvement or bodyweight-relative). | **Yes**: a `challenges` table, or derived from #10/#16 |
| 20 | **Planned-day reminders** | Opt-in web push only on planned days at a chosen time, suppressed if already trained or paused. No streak-loss guilt. Needs VAPID keys, stored subscriptions and a scheduler (`pg_cron` + Edge Function). iOS requires an installed PWA. | **Yes**: a `push_subscriptions` table and a cron job |
| 21 | **Shareable summary image** | Render the finish summary to PNG with dark/light backgrounds. | No |
| 22 | **Mesocycles and planned deloads** | Optional 4–6 week blocks with a deload week (RP's 5 + 1 is a natural default), and weekly set increases gated on a 1–4 soreness/performance check-in. | **Yes**: `blocks` / `week_index` and a `checkins` table |
| 23 | **Bodyweight and measurements** | A simple time series with a trend line. Use it for bodyweight-relative comparisons if #19 adopts them. | **Yes**: a `body_metrics` table |

GymZ should deliberately skip a sync engine (PowerSync, ElectricSQL), Supabase Realtime for the logging flow, generic badges, points and levels, public discovery, and daily streaks. Each adds cost or failure modes, and the research shows no benefit for a small private group.

## Conclusion

The research changes where GymZ's effort should go. The visible differentiators — AI programming, recovery avatars, social feeds — are mostly proprietary or paywalled, and evidence for their value is weak. The durable advantages are invisible plumbing:

- a set row that commits in one tap even with no signal in the gym;
- a set-type flag that keeps PRs and volume honest;
- an RPE-adjusted e1RM that doesn't punish a deliberately easy day.

GymZ's weekday-plan model is an asset here. It provides the denominator for planned-vs-done volume, weekly goals and forgiving streaks — things Hevy and Strong have to infer.

The less obvious implication concerns friends. Commercial apps lose roughly 92–97% of users within a month, and GymZ's audience comes with built-in accountability no commercial app can buy. Peer visibility outperformed kudos in the Strava data, and competition was the only social mechanic whose effect lasted in a randomised trial. So the highest-return social feature is not a feed. It is a privacy-preserving "who trained this week" strip, plus, eventually, an opt-in consistency challenge. Both rest on the same small schema additions as the solo features: a weekly target, set types and a friendships table. Those migrations are worth designing together now, even if the social layer ships later.
