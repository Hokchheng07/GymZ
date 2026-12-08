# UI/UX Design Patterns of Leading Strength-Training / Workout-Logging Apps (2025–2026)

Scope: Hevy, Strong, MacroFactor Workouts (which hosts Jeff Nippard's programs and videos), RP Hypertrophy, JuggernautAI, Fitbod, Alpha Progression, Boostcamp and Liftosaur. Research date: Dec 2026.

Source quality: Most text sources are vendor pages, App Store listings, or comparison blogs written by competing apps (setgraph, repreturn, dr-muscle, Boostcamp's and Alpha Progression's own blogs). Independent hands-on reviews with screen-level detail are rare. Garage Gym Reviews and TechRadar were the best independent sources found. Screenshot-only details could not be verified as text. Items from general product knowledge that I could not source are kept out of Cited Findings and appear under Inferences or Gaps.

---

## 1. Active-workout / set-logging screen (set rows, previous values, inline entry, tick-to-complete, set types, supersets, notes, tap count)

### Takeaway
The leading pattern is the same across apps. Each exercise is a card holding a table of set rows with these columns: set number or type, the previous performance, weight, reps, and optionally RPE or RIR, plus a checkmark. Previous values are pre-filled, so in the common case logging a set is a single tap on the check. Apps that prescribe training (Liftosaur, Alpha Progression, MacroFactor, Juggernaut, RP) show a target per set and reduce logging to "confirm, or adjust then confirm."

### Cited Findings
- **Hevy pre-fills values:** Hevy pre-fills previous values and shows a "previous" column while you log. Hevy's own comparison page rates its logging speed as a tie with Strong (a biased source). — [Hevy comparison page](https://www.hevyapp.com/?p=18230); [Android Authority/WhistleOut review](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **Hevy set types:** Every set defaults to normal and can be labelled Warm Up, Failure, or Drop. To change the type, tap the set number in the SET column, which opens a menu. Drop sets show a blue "D" on the left. Types can be mixed within an exercise and set in routines as well as in live workouts. A stopwatch shows top-left during a live workout. — [Hevy: Workout Set Types](https://www.hevyapp.com/features/workout-set-types/)
- **Hevy feature list:** Supersets, custom exercise notes, Previous Workout Values, a weight plate calculator, a warm-up set calculator, RPE, and Add/Remove Sets. — [Hevy features](https://www.hevyapp.com/features/)
- **Hevy overlays within reach:** One reviewer says the plate calculator, rest timer, and previous-performance overlay are all within easy reach mid-set, with no hunting through menus. — [Android Authority/WhistleOut review](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **Strong:**
  - Previous-session weights are pre-loaded.
  - Set input needs "minimal taps", and the plate calculator is one tap away.
  - A competitor blog calls Strong the fastest logger, citing unnamed "user benchmarks".
  - The same blog says Hevy is fast but has "slightly more navigation between some screens".

  — [RepReturn Strong vs Hevy](https://repreturn.com/strong-app-vs-hevy/) (low-rigour source)
- **Alpha Progression:**
  - The App Store listing claims weight, reps, and RIR are logged "in two taps", with notes and last sets visible.
  - Before each set it shows a target weight and reps, based on previous workouts and on what was already done that day. Targets change set to set to account for fatigue (Pro only).
  - It supports supersets, drop sets, bodyweight, assisted, and timed exercises, and works offline.

  — [Alpha Progression App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **Liftosaur:** Each exercise is a card with a sets table (columns: Set, Target, Reps, lb). Warm-up rows are marked "W", and there are buttons to add warm-up sets, add sets, and finish the day. Reviewers describe the flow as "app shows target, you tap once to mark done". The program auto-adjusts after each workout. — [Liftosaur](https://www.liftosaur.com/)
- **MacroFactor Workouts (launched Jan 2026):**
  - Tracking includes RIR, failure sets, drop sets, partial reps, myo-reps, supersets, and separate left/right weights and reps.
  - Programs show "clear targets for sets, reps, and RIR".

  — [MacroFactor Workouts](https://macrofactor.com/workouts/)
- **MacroFactor screens (screenshot catalogue):** A set-logging table with a numeric keypad, and bottom sheets for set types (Warm-Up, Myo, Failure) and exercise options. — [ScreensDesign: MacroFactor Workouts](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **MacroFactor "progression wand":** This tool corrects targets. A post-launch update added "smart progression", which widens a set's target rep range and offers to fix all applicable sets at once. — [MacroFactor Jan 2026 newsletter](https://macrofactor.com/mm-jan-2026/)
- **JuggernautAI:**
  - You log weight, reps, sets, plus RPE/RIR.
  - If you hit RPE 10 early, the app can delete the remaining sets live. In the reviewer's example, a third pull-up set was removed.
  - Exercises can be swapped for a single day or for the whole block.

  — [Garage Gym Reviews: JuggernautAI](https://garagegymreviews.com/juggernautai-review)
- **Boostcamp:**
  - Each training day lists planned exercises with set and rep targets, and RPE targets and rest timers can be added.
  - After week 1, each workout shows the previous week's sets, reps, and weight so you know what to beat.
  - A swap asks "apply to future workouts or only today?"
  - An automatic per-set plate calculator shows plates per side.

  — [Garage Gym Reviews: Boostcamp](https://www.garagegymreviews.com/boostcamp-review)
- **RP Hypertrophy:**
  - The app adjusts the next week's plan from pump, soreness, and workload feedback. — [App Store](https://apps.apple.com/us/app/rp-hypertrophy/id1555614554)
  - It collects pump, soreness, effort, fatigue, joint pain, and performance feedback. — [Dr. Muscle](https://dr-muscle.com/rp-hypertrophy-app-for-strength-training-expert-review/)
  - A Dr. Muscle review claims the app is web-based, can't be used offline, and is basic-looking. This is contradicted by the native iOS App Store listing, and the reviewer is a competitor, so treat it as unreliable/outdated. — [Dr. Muscle (amp)](https://dr-muscle.com/rp-hypertrophy-app-review/amp)

### Inferences
- **Canonical row:** `[set# / type badge] [previous "80×8"] [kg input] [reps input] [RPE optional] [✓]`. The row turns into a "completed" visual state on check. Strong colours completed rows green, a widely known pattern I did not find in text. Tapping the set number to change type (W/D/F badges) is the shared idiom in Hevy and Strong, and Liftosaur also uses "W".
- **Tap count:**
  - 1 tap when previous or target values are accepted (Hevy/Strong pre-fill, Liftosaur "tap once").
  - About 3–5 taps when a value changes: tap field, numeric keypad, type, then check.
  - Alpha Progression's marketing claims 2 taps including RIR.
- **Prescriptive apps add a "target" column or ghost values.** The UX differentiator is whether targets adapt intra-session: Alpha Progression adjusts for fatigue, Juggernaut removes sets after RPE 10, and MacroFactor offers bulk "fix all sets".
- **Placement of notes, swaps and plate calc:** Per-exercise notes and swap/replace actions live in an exercise overflow menu or bottom sheet. Plate calculators attach to the weight cell.

### Gaps
- No text source describes Strong's or Hevy's exact row visuals (completed-row colour, superset colour bars, swipe-to-delete). Those details are from screenshots and general knowledge, not verified here.
- I found no detailed text description of the RP Hypertrophy or JuggernautAI set-row layout.
- No independent tap-count benchmarks exist. The "fastest logger" claims are unsourced.

---

## 2. Rest timers

### Takeaway
The rest timer is now table stakes. It auto-starts when a set is checked, appears as an in-app bar or overlay, and mirrors to the lock screen and Dynamic Island via iOS Live Activities and to the watch. Per-exercise defaults with a quick ± adjustment are standard. Smart exceptions, such as not starting rest between drop sets, mark the polished apps.

### Cited Findings
- **Hevy:**
  - The timer starts automatically after each completed set and is in the free tier. A reviewer says it is clean enough that you "don't lose your rest period fiddling with the app". — [WhistleOut/Android Authority](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
  - It can be toggled per exercise within supersets. Limitation: you can't preset different rest lengths for different sets within one exercise. — [WhistleOut/Android Authority](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **Hevy Live Activity and drop sets:** Hevy lists "Automatic Rest Timer" and "Live Activity" as features, and the rest timer does not start before a set labelled as a drop set. — [Hevy features](https://www.hevyapp.com/features/); [Hevy set types](https://www.hevyapp.com/features/workout-set-types/)
- **Strong:** The rest timer starts automatically when you finish a set. A review says Strong's timer UX and interface are slightly more refined than Hevy's. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/); [WhistleOut](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **Alpha Progression:** The rest timer is free and runs as a Live Activity showing the countdown and the next set on the lock screen and in the Dynamic Island. In v6.8 the Live Activity became a countdown bar during rest. — [Alpha Progression App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **MacroFactor:** "Customizable rest timers". — [MacroFactor Workouts](https://macrofactor.com/workouts/)
- **Liftosaur:** Rest timers can be controlled by the program script. A Reddit user says the timer starts on demand. — [Liftosaur](https://www.liftosaur.com/)
- **RP Hypertrophy:** Reportedly does not prescribe rest periods. — [Dr. Muscle](https://dr-muscle.com/rp-hypertrophy-app-for-strength-training-expert-review/)

### Inferences
- **Mobile web (Next.js) equivalent:** Live Activities are not available. Recreate the pattern with:
  - a sticky bottom timer bar above the tab bar or keyboard, with large −15s / +15s / Skip buttons;
  - the Vibration API (Android only; iOS Safari doesn't support it);
  - Web Notifications or Push from a service worker for the "rest over" alert;
  - a timestamp-based (not interval-based) countdown, so it survives backgrounding.
- **Show the next set in the timer bar** ("Next: Bench 80 kg × 8"), as Alpha Progression's Live Activity does. This lets the user glance once and lift.
- **Skip auto-rest** for drop sets, myo-rep mini-sets and the first exercise of a superset.

### Gaps
- I found no text sources on haptic patterns or sound defaults in these apps.

---

## 3. Navigation, home/today, program view, planned vs done

### Takeaway
Bottom tab bars with 3–5 tabs dominate. Pure loggers (Hevy, Strong) centre the tab bar on starting a workout from a routine or template. Coached/program apps (Juggernaut, MacroFactor, Boostcamp, RP) make "Today's workout" plus a week or program progress view the home screen. Planned versus done is shown as target values next to actual entries, and as previous-week numbers to beat.

### Cited Findings
- **JuggernautAI:**
  - Three main tabs: Dashboard (program progress and weekly overview), Workouts (today's plan), and Exercises (demos and cues), plus a Profile.
  - The reviewer found the dashboard "a little confusing at first… a lot going on".
  - A daily readiness check-in (1–5 ratings for motivation, sleep, food, soreness/fatigue, plus per-muscle soreness) adjusts that day's loads only.

  — [GGR JuggernautAI](https://garagegymreviews.com/juggernautai-review)
- **MacroFactor Workouts:**
  - A bottom nav that includes a "Levels" tab for muscle groups, and a central floating action button on a dashboard.
  - The home screen has a calendar strip and a list of scheduled workouts, and a shortcuts modal lets you start or log workouts.
  - Onboarding generates a program from goals, days per week, session length, split, optional deload, and gym/equipment profiles.

  — [ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **MacroFactor gym profiles:** Multiple gym profiles can be selected per workout. — [MacroFactor](https://macrofactor.com/workouts/)
- **Alpha Progression:** The plan editor supports dragging exercises between days and importing days from other plans (v6.4). Multiple gyms, each with its own equipment, switch with one tap. — [App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **Boostcamp:**
  - An intake quiz recommends a program, and the library holds 132 official programs plus about 12,000 user-made ones, with user reviews on programs.
  - A Community tab has likes and comments.
  - Navigation "can be confusing", and some users found interface updates confusing.

  — [GGR Boostcamp](https://www.garagegymreviews.com/boostcamp-review)
- **Hevy:** A social feed of followed lifters' workouts and a community routine library (5/3/1, GZCLP, PHUL, PPL). Strong has no social features. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/)
- **Hevy (other sources):** Hevy also has a web app, which Strong lacks. — [setgraph comparison](https://setgraph.app/articles/hevy-vs-strong-app-comparison-2026)
- **Liftosaur:** Program editing is text-based ("Bicep Curl / 3x10 / 20lb"). A desktop web editor exists because typing programs on a phone "can indeed be tedious". — [Liftosaur](https://www.liftosaur.com/)

### Inferences
- **Recommended tab set** for a small team: **Today/Home**, **Program** (week grid), **History** (calendar plus list), **Progress** (charts), and **Exercises** (library). Alternatively, put Exercises inside the picker and use a profile or settings icon in the header.
- **Make "Start / Resume workout" the primary CTA** in the thumb zone. An active session should persist as a minimised bar above the tab bar, a common Hevy/Strong idiom not verified in text here.
- **Planned vs done:**
  - Show target ghost values in inputs, with actual values replacing them.
  - On the week view, mark each day as done, skipped, or upcoming.
  - Juggernaut and Boostcamp's "apply swap to today only vs future" prompt is a good pattern for plan divergence.
- **Keep the dashboard simple.** Juggernaut's dense dashboard is a recurring complaint.

### Gaps
- I could not find a text-verified current tab list for Hevy or Strong. From general knowledge, Hevy uses Home(feed) / Workout / Profile and Strong uses Profile / History / Workout / Exercises / Measure. Verify against current screenshots.

---

## 4. Exercise picker / library

### Takeaway
The best pickers combine:
- fast type-ahead search;
- muscle and equipment filter chips;
- sort by recent or frequent;
- inline creation of custom exercises from the search screen;
- a multi-select "tray" so several exercises can be added at once;
- demo media (video or animation) one tap away.

### Cited Findings
- **MacroFactor search update (Jan–Feb 2026):**
  - A "+" button at the top of search creates a custom exercise.
  - Added exercises slide into a track (tray) above the search.
  - Collapsing the search reveals a management interface.
  - Faster filtering and grouping of similar variants are in progress.

  — [MacroFactor newsletter](https://macrofactor.com/mm-jan-2026/)
- **MacroFactor library:**
  - 900+ exercises with tips and cues, and Jeff Nippard technique videos.
  - The FAQ claims "600+ demo videos with three camera angles". This conflicts with the 900+ figure on the same page.
  - Includes "smart suggestions" for swaps and custom exercises.

  — [MacroFactor](https://macrofactor.com/workouts/)
- **MacroFactor equipment search:** Equipment search is grouped by category, and there are filter and sort bottom sheets. — [ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **Alpha Progression:** The exercise database can sort by popularity, most recently performed, or frequency (v6.6). — [App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **Boostcamp:**
  - Demos are animations, not videos, which the reviewer flags as confusing for beginners.
  - Custom exercises are easy to add, but the program builder has a learning curve.

  — [GGR Boostcamp](https://www.garagegymreviews.com/boostcamp-review)
- **Strong:** Exercise search is described as fast. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/)
- **Hevy:** Has a library that is easier to browse, which suits newer lifters. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/)
- **Hevy custom exercises:** "Create Custom Exercises" is listed as a feature. — [Hevy features](https://www.hevyapp.com/features/)
- **JuggernautAI:** A dedicated Exercises tab has demo videos and written cues. — [GGR JuggernautAI](https://garagegymreviews.com/juggernautai-review)

### Inferences
- **Default sort and filters:** Default to a "Recent" section above A–Z. Put filter chips (muscle, equipment) in a horizontal scroll row under a sticky search field. A "Create '<query>'" row appears when search yields nothing.
- **Use multi-select with a sticky "Add (3)" button** at the bottom, in the thumb zone.

### Gaps
- No text sources detail Hevy's or Strong's filter UI (muscle/equipment dropdowns) in the current versions.

---

## 5. Progress, history, PRs, summaries

### Takeaway
The common chart set covers:
- e1RM trend per exercise;
- volume over time;
- sets per muscle group per week;
- bodyweight.

Muscle-volume visualisation (heatmaps or body maps) is now a differentiator moved behind paywalls. PRs are flagged live during the set with a brief celebration, and the post-workout summary lists records beaten.

### Cited Findings
- **Strong:** Per-exercise estimated-1RM trend, automatic PR flagging within sets, and a brief PR animation the reviewer finds more motivating than Hevy's. Both apps chart volume over time and bodyweight. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/)
- **Hevy:**
  - Live PR notification during a workout.
  - Muscle distribution chart, muscle group workout chart, and sets per muscle group per week.
  - Home-screen widgets.
  - Full graph history is a Pro feature.

  — [Hevy features](https://www.hevyapp.com/features/); [WhistleOut](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **Alpha Progression:**
  - The post-workout summary shows records beaten: weight, reps, volume, e1RM, e10RM, and best per muscle group.
  - Pro charts cover strength, volume, sets per muscle, workouts per week, bodyweight, and measurements.
  - A 3-month range was added in v6.8.

  — [App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **MacroFactor:**
  - "Graph your gains" shows volume and progress per muscle with PRs and achievements highlighted.
  - It has a PR tracker, a volume tracker, progress photos, and a customizable dashboard.

  — [MacroFactor](https://macrofactor.com/workouts/)
- **MacroFactor screens:** Time-range pill controls (1W / 1M / 3M), a completion summary with PRs, and weight trends with projections. — [ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **Boostcamp:** Pro offers per-lift progress charts, progress photos, and a weekly volume heatmap by body part. Most analytics are paywalled. Notifications preview the next workout and give weekly summaries. — [GGR Boostcamp](https://www.garagegymreviews.com/boostcamp-review)
- **Fitbod:** Body tab → Recovery shows a muscle recovery avatar with "Fresh Muscle Groups" (editable). — [App Store developer reply / TechRadar](https://www.techradar.com/health-fitness/fitbod-app-review)
- **Fitbod (Dr. Muscle):** Rated this interaction highly (4.8/5) as a joy to interact with. — [Dr. Muscle Fitbod 2025](https://dr-muscle.com/fitbod-workout-app-review/)
- **Liftosaur:** Graphs of weight, reps, and volume per exercise, and weekly volume per muscle shown both as prescribed and as completed. — [Liftosaur](https://www.liftosaur.com/)
- **Charts neither Strong nor Hevy offers:** A review states neither tracks mesocycle-level overload. Contrast this with Hevy's own "sets per muscle group per week" feature, which conflicts with the review's claim of no weekly sets per muscle. — [RepReturn](https://repreturn.com/strong-app-vs-hevy/) vs [Hevy features](https://www.hevyapp.com/features/)

### Inferences
- **Minimum viable progress set:**
  - a per-exercise e1RM line chart (Epley/Brzycki) with time-range pills;
  - a best-set table;
  - weekly sets per muscle as a bar chart or a body map;
  - a history calendar with dots or a heatmap.
- **Celebrate PRs at the moment of the check-tap** with a small badge or confetti and a short haptic, then list them on the summary.
- **Prescribed vs completed weekly volume** (Liftosaur) is a cheap, high-value view for a program-driven app.

### Gaps
- I found no textual source for calendar heatmap designs specific to Hevy or Strong. Hevy has a calendar and streak view from general knowledge, which is unverified here.

---

## 6. Visual design language, praise and complaints

### Takeaway
Dark-first, high-contrast UIs with a single accent colour are the norm. The visible numbers (weight × reps) are the hero element. Reviewers reward polish and speed: Strong is praised for refinement and Hevy for being clean and modern. They penalise:
- clutter (Juggernaut's dashboard);
- low contrast (Juggernaut's blue-on-black);
- confusing navigation or redesigns (Boostcamp);
- "clunky" flows (MacroFactor Workouts, early reviews);
- a dated look (RP; Liftosaur's "could do with a polish").

### Cited Findings
- **Hevy vs Strong styling:** Hevy is "modern, clean" (self-description) and Strong is more minimal. One review calls Strong's UI older, while others praise Strong for interface polish. — [setgraph](https://setgraph.app/articles/hevy-vs-strong-app-comparison-2026); [WhistleOut](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- **JuggernautAI:** Blue text on a black background was hard to read at times, and the reviewer found no light/dark toggle. The app was also praised as "extremely intuitive". — [GGR JuggernautAI](https://garagegymreviews.com/juggernautai-review)
- **MacroFactor Workouts:** User reviews range from "incredibly clunky" to "the best workout tracker around". — [App Store](https://apps.apple.com/us/app/6737156524)
- **MacroFactor Workouts self-description:** "Sleek interface with serious power". It reuses MacroFactor's "plate" search design, so there is a shared design system across its Nutrition and Workouts apps. — [MacroFactor](https://macrofactor.com/workouts/); [newsletter](https://macrofactor.com/mm-jan-2026/)
- **MacroFactor theming:** Has a dark theme option, and a blue highlight marks the selected date. — [ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **Liftosaur:** Described as simple and uncluttered, with a small dinosaur mascot. Reviewers requested dark mode and said the "UI could do with a polish". — [Liftosaur](https://www.liftosaur.com/)
- **Alpha Progression:** Users praise "a layout that is easy to understand and navigate". — [App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **RP Hypertrophy:** Described as basic-looking. This comes from a competitor source. — [Dr. Muscle](https://dr-muscle.com/rp-hypertrophy-app-review/amp)
- **Fitbod:** Some Trustpilot users call it tough to navigate, slow and crash-prone. — [Trustpilot](https://www.trustpilot.com/review/fitbod.me)

### Inferences
- **Recommended design tokens:**
  - a dark default plus a light theme;
  - one saturated accent for primary actions and completed state;
  - semantic colours for set types (warm-up yellow/orange, drop blue, which is consistent with Hevy's blue "D", failure red);
  - tabular-number font features (`font-variant-numeric: tabular-nums`) so columns of weights align;
  - large 18–24px numerals in set rows.
- **Number formatting:** Use trimmed decimals (82.5, not 82.50), a unit shown once in the column header, "80 × 8" for previous values, and thousands separators for volume (12,450 kg).
- **Micro-interactions that read as polish:**
  - the row fills or animates on check;
  - a PR badge pop;
  - the timer bar slides up;
  - optimistic UI with no spinners mid-workout.

### Gaps
- No reliable text sources give typography or font choices for these apps.

---

## 7. Mobile ergonomics (thumb reach, tap targets, keypads, one-handed, gym-friendly)

### Takeaway
Explicit ergonomic documentation is scarce. The evidence is indirect: speed claims ("minimal taps", "two taps"), numeric keypads in set tables, one-tap plate calculators, offline support, and lock-screen or watch surfaces that avoid unlocking the phone.

### Cited Findings
- **MacroFactor:** A set-logging table with a numeric keypad, plus picker wheels and numeric steppers in onboarding. — [ScreensDesign](https://screensdesign.com/apps/macrofactor-workouts-tracker/?vs=255124)
- **Offline support:** Alpha Progression works fully offline, and Boostcamp lists offline mode as a pro. RP reportedly requires a connection, which a reviewer flagged as a problem in gyms with poor reception (disputed source). — [Alpha App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793); [GGR Boostcamp](https://www.garagegymreviews.com/boostcamp-review); [Dr. Muscle](https://dr-muscle.com/rp-hypertrophy-app-review/amp)
- **Lock-screen glanceability:** Alpha Progression's Live Activity shows the countdown and next set on the lock screen. — [Alpha App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **Watch and widgets:** Hevy offers Apple Watch support and home-screen widgets. Strong's watch experience is described as more polished. — [Hevy features](https://www.hevyapp.com/features/); [setgraph](https://setgraph.app/articles/hevy-vs-strong-app-comparison-2026)
- **Strong's Apple Watch help:** Strong maintains a dedicated "Strong for Apple Watch" help category with 9 articles. — [Strong Help Center](https://help.strongapp.io/)
- **Plate calculators:** Boostcamp, Hevy, Strong, MacroFactor and Liftosaur all show plate calculators, which remove mental arithmetic mid-set. — [GGR Boostcamp](https://www.garagegymreviews.com/boostcamp-review); [Hevy](https://www.hevyapp.com/features/); [RepReturn](https://repreturn.com/strong-app-vs-hevy/); [MacroFactor newsletter](https://macrofactor.com/mm-jan-2026/); [Liftosaur](https://www.liftosaur.com/)

### Inferences (web-specific implementation guidance)
- **Inputs:**
  - Use `inputmode="decimal"` for weight and `inputmode="numeric"` for reps, with `enterkeyhint="next"` to move from weight to reps to check.
  - Select-all on focus, so you overwrite rather than append.
  - Add ± stepper buttons (±2.5 kg / ±1 rep) for adjustments without the keyboard.
- **Tap targets:** At least 44–48px. Make the checkmark the largest target on the right edge, which is easy for a right thumb, and make the whole row tappable for "accept previous".
- **Layout:**
  - A sticky bottom action area holds Add Set, Finish and the timer.
  - Avoid top-corner primary actions.
  - Use `env(safe-area-inset-bottom)` padding.
  - Keep the focused row visible above the virtual keyboard with `scrollIntoView` plus the visualViewport API.
- **Resilience:**
  - Offline-first with local persistence (IndexedDB) and background sync, since gyms often have poor signal.
  - The Screen Wake Lock API keeps the screen on mid-workout.
  - Use swipe-to-delete with an undo toast rather than confirm dialogs.
- **Glanceability:** Show the current exercise and next set in large type, and make completed versus pending state obvious from arm's length.

### Gaps
- No studies or reviews quantify thumb reach or tap-target sizes in these apps. The guidance above is inferred, not sourced.
- No information was found on sweaty-hand or glove usability testing by any vendor.
- A Jeff Nippard standalone app was not found. In 2025–26 his programs and technique videos ship inside MacroFactor Workouts (owned programs importable; six programs at launch), which also bundles with MacroFactor Nutrition.
