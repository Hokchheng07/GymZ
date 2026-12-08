# Training-Logic Features of Leading Strength-Training Apps (2025–2026)

Scope: how leading apps (RP Hypertrophy, JuggernautAI, Alpha Progression, Fitbod, Liftosaur, Hevy, Strong, StrongLifts, Jeff Nippard programs) plan programs and drive progressive overload, with formulas, rules and defaults a developer could reimplement in a weekly-plan tracker that stores sets as (date, exercise, set number, weight, reps, RPE).

Source caveat: most app algorithms are proprietary. Vendor help centres describe inputs and broad rules but rarely exact formulas. Liftosaur (open, scriptable) and StrongLifts publish concrete rules. Stronger by Science, RP's own articles and the Pelland et al. preprint are the best quantitative sources. Two key help pages (RP help centre article on weight/reps/sets; Hevy workout-settings page) returned HTTP 403 when fetched directly, so their content is taken from search-result summaries only.

## Progression models and how apps suggest the next session's weight/reps

### Takeaway
Simple apps use deterministic rules: linear (add X after success, cut ~10% after 3 failures), double progression (climb a rep range, then add load and reset reps), or reps-sum thresholds. "Smart" apps (RP, Alpha Progression, JuggernautAI) layer RPE/RIR or subjective feedback on top, but do not publish formulas. Liftosaur's documented `lp` / `dp` / `sum` primitives plus Stronger by Science's RPE- and AMRAP-based increment tables are the most implementable specifications.

### Cited Findings
**Liftosaur (most explicit, open specification)**
- Linear progression `lp(increase, increaseAttempts, currentIncreaseAttempt, decrease, decreaseAttempts, currentDecreaseAttempt)`: adds weight after N successful completions of all prescribed sets × reps (N defaults to 1). It can also reduce weight after N failures. The increase can be absolute (`5lb`) or a percentage (`5%`). Example: `lp(5lb, 2, 1, 10lb, 3)` = +5 lb after 2 successes, −10 lb after 3 failures. — [Liftosaur Liftoscript docs](https://www.liftosaur.com/doc/liftoscript)
- Double progression `dp(weightIncrease, minReps, maxReps)`: increase reps within min–max. At the top of the range, add weight and reset to min reps. Examples: `dp(5lb, 8, 12)`, `dp(5%, 6, 10)`. — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)
- Reps-sum `sum(threshold, increase)`: add weight when total reps across all sets exceed the threshold, e.g. `3x10+ / progress: sum(30, 5lb)`. The docs say "more than"; whether equal counts is unclear. — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)
- `progress: none` disables progression for a week or day (e.g. deload). Weight rounding uses equipment-aware `increment()`, `decrement()` and `roundWeight()` (next achievable plate/dumbbell weight). — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)
- RPE-prescribed sets: `Bench Press / 3x12 @8` derives the weight from an internal RPE table (`rpeMultiplier(reps 1–24, RPE 1–10)` returns a fraction of 1RM; e.g. 13 reps @9 → 0.6). `@8+` logs actual RPE. — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)

**StrongLifts (linear progression defaults)**
- Default: if you fail to complete all sets of an exercise for 3 sessions in a row, the weight decreases by 10% next time. Users can configure a larger drop (>20%) or trigger after 1–2 failures. The app also detects a ≥1-week layoff. — [StrongLifts failure guide](https://stronglifts.com/stronglifts-5x5/failure/); [StrongLifts increments/deload settings](https://support.stronglifts.com/article/71-increments)

**RP Hypertrophy (RP Strength)**
- Weight rises by "a few percent" most weeks. If the next available weight increment falls outside that range, the app adds one rep to each set instead. — [RP help centre: how the app adds weight, reps and sets](https://help.rpstrength.com/hc/en-us/articles/32600173777815-How-does-the-app-determine-when-to-add-weight-reps-and-sets) (via search summary; direct fetch returned 403)
- Sets are adjusted from post-exercise feedback on pump, soreness and perceived workload. Low pump, little soreness and "easy" workload push toward more sets. High pump, lingering soreness and "overwhelming" push toward fewer. The calculation runs continuously, so every session reflects past feedback. Users can manually add or delete sets. — [RP help centre](https://help.rpstrength.com/hc/en-us/articles/32600173777815-How-does-the-app-determine-when-to-add-weight-reps-and-sets)
- Anecdote (not official): one user reported the app favoured adding reps for about the first 16 weeks, then mostly added weight. — same search results; treat as weak evidence.

**Alpha Progression**
- The app reads previous performances and sets target weight and reps per set, adapting to how hard recent sessions were. It is plate- and dumbbell-aware: if the ideal load can't be built from available increments, it adjusts (e.g. suggests more reps when the next weight jump is too big). RIR logging is optional and "not required" by the progression algorithm. RIR targets and periodization (sets and effort rising week to week) are optional plan features. Progression recommendations are a Pro feature. The formula is unpublished. — [Alpha Progression blog: vs Hevy](https://alphaprogression.com/en/blog/alpha-progression-vs-hevy); [Alpha Progression homepage](https://alphaprogression.com/en); [App Store listing](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)

**JuggernautAI (powerlifting focus)**
- Feedback loops at several levels: a pre-session readiness check (sleep, mood, energy, soreness) modifies that day's volume or load. Intra-session, you log RPE on the top set and back-off set, and remaining sets adjust in real time. A post-session readiness score is a "running, weighted average". Weekly, block-level (hypertrophy → strength → peaking) and program-level adjustments follow. Starting MEV/MRV values are individualized by sex, height and bodyweight. No percentages or formulas are published. — [JuggernautAI help: how it is individualized](https://help.jtsstrength.com/en/articles/3-how-juggernautai-is-individualized-to-you)
- App Store reviewers describe 1–5 scales for motivation, sleep, calorie intake and soreness. Some complain that loads never approach failure or that warm-ups ignore entered limits. — [JuggernautAI App Store](https://apps.apple.com/us/app/juggernautai/id1515756471)

**Fitbod**
- ML-driven. Tracks per-muscle recovery (0–100%; full recovery "usually up to 7 days", cardio included) and a per-muscle Strength Score (50 = average user). The overall score averages the muscle scores. The formula and recovery-decay model are unpublished. — [Fitbod help: How Fitbod creates your workout](https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout); [Fitbod blog: muscle strength](https://fitbod.me/blog/muscle-strength/); [Fitbod help: strength score](https://help.fitbod.me/hc/en-us/articles/12732749777047)

**Jeff Nippard programs**
- His program sheets split working sets into "early sets" (slightly lower RPE) and a "last set" pushed to failure, except in intro and deload weeks. — [Nippard program sheet (Google Sheets)](https://docs.google.com/spreadsheets/d/1kB-oBAlM4FoEgacidqViN_FnkBro7uw9/edit) (via search summary)
- In interviews he describes fixed rep ranges (5–10, 10–15, 15–20) and progressing by comparing with last week, adding a rep, weight or a set. — [Rosetta transcript: best progression schemes for a bro split](https://rosetta.to/u/jeffnippard/the-best-progression-schemes-for-a-bodybuilding-bro-split-training-footage)
- A spreadsheet note says that with 2.5 lb as the smallest plate, the minimum increase is 5 lb (rounding increment = 5). — search summary of Nippard sheet. Weak, secondary.

**Research-based increment rules (Stronger by Science, Zourdos-style)**
- Fixed weekly progression: +5 kg from week 1 to 2, then +2.5 kg/week. A fixed +2.5 kg/week is suggested for novice–intermediates to avoid going "too much too soon". — [SBS: weekly load progression](https://www.strongerbyscience.com/weekly-load-progression/)
- APRE / AMRAP-based (last set to failure in e.g. 5×4+): 9–10 reps → +7.5 kg; 7–8 → +5 kg; 5–6 → +2.5 kg. Percentage version: +3.5% / +2% / +1% of 1RM. Mann et al. (2010) found APRE beat a predetermined progression in collegiate football players. — [SBS: weekly load progression](https://www.strongerbyscience.com/weekly-load-progression/)
- RPE-based: progression is inverse to RPE, using the last set's RPE or the session average. Target RPE 7–8 with an actual average of 5–6 → +5 kg; at target → no change. Example: target RPE 8, day RPEs 5/7/9 → +5/+2.5/0 kg. Within a session, "2.5 kg change for every 0.5 point off the goal RPE" is a decent guide. Above-target RPE → smaller increase or hold. — [SBS: weekly load progression](https://www.strongerbyscience.com/weekly-load-progression/)
- Alternative rule of thumb: adjust load about 4% per rep off the RIR target (2 RIR off → ~8%). — [RippedBody: RPE guide](https://rippedbody.com/rpe/)
- RPE stops (volume autoregulation): keep doing sets at the same load until a set reaches an RPE "stop" above target (e.g. first set 6 reps @7, stop at @9). A stop 2 points above target yields more sets than 1 point above. — [SBS: The Science of Autoregulation (Helms)](https://www.strongerbyscience.com/autoregulation/)

### Inferences
- A personal tracker can cover most real-world needs with three rule types per exercise: `lp` (compounds, beginners), `dp` (accessories and hypertrophy), and RPE-adjusted `dp` (hold the load if the last set's RPE ≥ target + 1; add load if ≤ target − 1). The stored (weight, reps, RPE) tuple is enough for all of them.
- RP's "add a rep when the plate jump is too big" and Alpha Progression's "more reps when the next weight is too big" are both a double progression gated by the smallest available increment. Implement it as: if increment/current_weight > ~5%, progress reps first. The ~5% threshold is my estimate; RP only says "a few percent".
- Typical increments (synthesized from the SBS/StrongLifts/Liftosaur examples, not from a single authoritative table): lower-body barbell lifts +2.5–5 kg (5–10 lb); upper-body barbell lifts +1–2.5 kg (2.5–5 lb); dumbbells limited by rack jumps (often 1–2.5 kg per hand); machines by pin stack. Percentage-based increments (1–5%) scale better across strength levels.

### Gaps
- No public formula for RP, Alpha Progression, JuggernautAI or Fitbod progression; only qualitative descriptions.
- Strong and Hevy do not auto-progress loads. Both pre-fill "previous" values (Hevy routines; Strong history). I found no official help-centre statement confirming this, so treat it as unverified.
- No authoritative published table of upper- vs lower-body increments. StrongLifts' defaults are documented in its increments article, which I did not fetch directly.

## Estimated 1RM formulas, accuracy and use in apps

### Takeaway
Epley (w × (1 + r/30)) is the de facto app standard (Liftosaur uses it explicitly). Brzycki (w × 36/(37 − r)) is the main alternative. Both are reasonable at ≤10 reps and degrade at higher reps. An RPE-aware table (Tuchscherer) lets a tracker that logs RPE compute e1RM from sets not taken to failure.

### Cited Findings
- Epley: 1RM = w × (1 + r/30). Brzycki: 1RM = w / (1.0278 − 0.0278 r) = w × 36/(37 − r). Epley was derived from a poundage chart, not a peer-reviewed study. — [arXiv 2603.17495](https://arxiv.org/pdf/2603.17495v1.pdf)
- Epley is described as the most widely used formula in commercial gyms and apps. Mayhew is reportedly more accurate at 10–15 reps. — [TopEndSports 1RM calculator](https://www.topendsports.com/testing/calculators/1repmax.htm)
- Sources disagree on which formula suits which rep range: Brzycki better at 1–5 reps, or Brzycki better at 9–10 because Epley over-predicts there. Flag as unresolved. — [dev.to comparison](https://dev.to/ffmicheck/the-two-1rm-formulas-that-give-different-answers-and-which-one-to-trust-8ib); [TopEndSports](https://www.topendsports.com/testing/calculators/1repmax.htm)
- Liftosaur's `calculate1RM` uses Epley. — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)
- Hevy's "Best 1RM" uses a set's weight and reps to estimate the maximum single, and shows true or projected 1RM. — [Hevy help: PRs and set records](https://help.hevyapp.com/hc/en-us/articles/35649367857175-Personal-Records-PRs-and-Set-Records-Explained-How-They-Work-in-the-Hevy-App)
- Tuchscherer RPE chart (as reproduced on secondary sites): rows are RPE, columns are reps 1–12. Values cited: RPE 10 × 1 = 100%; RPE 9.5 × 1 = 97.8%; RPE 10 × 3 = 92.2% = RPE 8 × 1 (diagonal: one RPE step ≈ one rep in reserve); RPE 8 × 5 = 81.1%. One site lists 84% for RPE 8 × 5, likely an error. It is an average across lifters. — [FitnessVolt: Tuchscherer chart explained](https://fitnessvolt.com/rpe-training/guides/tuchscherer-chart-explained); [FitnessVolt RPE calculator](https://fitnessvolt.com/rpe-calculator/)
- Variability: 70% of 1RM can yield 9 reps for one person and 15 for another. — [SBS: autoregulation](https://www.strongerbyscience.com/autoregulation/). Reps allowed by %1RM vary widely: 85% → 5–9; 80% → 8–12; 75% → 9–15; 70% → 11–18. — [RippedBody RPE](https://rippedbody.com/rpe/)
- RIR/RPE scale: 10 = 0 RIR; 9.5 = no more reps but slightly more load; 9 = 1 RIR; 8.5 = 1–2; 8 = 2; 7.5 = 2–3; 7 = 3; 5–6 = 4–6 RIR. — [RippedBody RPE](https://rippedbody.com/rpe/)
- RIR estimation accuracy: trained and untrained lifters estimated reps remaining accurately within 0–5 reps of failure on chest press. On leg press, men were accurate within 0–5 and women within 0–3. High-rep sets were harder to rate until near RPE 9. Failure sets were under-rated (6–9) without "anchoring". — [SBS: autoregulation (Helms)](https://www.strongerbyscience.com/autoregulation/)

### Inferences
- Implementation: e1RM = weight × (1 + (reps + RIR)/30), where RIR = 10 − RPE when logged and 0 otherwise. This is an Epley-on-effective-reps approximation of the Tuchscherer chart. Example: 100 kg × 5 @ RPE 8 → effective 7 reps → ~123 kg; the Tuchscherer chart gives 100/0.811 ≈ 123 kg, so they agree closely. Only compute e1RM for sets with reps ≤ ~12 to limit error, and display it as an estimate.
- For trend charts, use the best e1RM per session per exercise.

### Gaps
- Could not access Tuchscherer's original chart. Values come from secondary reproductions.
- I found no confirmation of which formula Strong uses.

## PR types and detection

### Takeaway
Hevy is the reference model: heaviest weight, best e1RM, best set volume (w × r), best session volume, most reps, plus a separate "set records" table (heaviest weight for each rep count) that does not trigger alerts. PRs are detected live when a set is checked off.

### Cited Findings
- Hevy PR types for weight × reps exercises: Heaviest Weight, Best 1RM (estimated), Best Set Volume (weight × reps), Best Session Volume (sum over all sets of that exercise in one workout), and most reps. Duration exercises get Best Time only. Assisted exercises have no weight-based PRs. — [Hevy help: PRs explained](https://help.hevyapp.com/hc/en-us/articles/35649367857175-Personal-Records-PRs-and-Set-Records-Explained-How-They-Work-in-the-Hevy-App)
- Set Records = heaviest weight lifted for a specific rep count. They are kept in a table at the bottom of the exercise summary and do not trigger live PR banners or medals. — [Hevy help: Set Records vs PRs](https://help.hevyapp.com/hc/en-us/articles/38279531346455-Set-Records-vs-Personal-Records)
- Live PR notification: when a set is checked off and beats a record, a banner shows which PR was achieved. — [Hevy help: Live PR notifications](https://help.hevyapp.com/hc/en-us/articles/36012016405655-Hevy-Live-PR-Notifications-Get-Instant-Updates-on-Your-Best-Lifts)

### Inferences
- Detection algorithm for the (date, exercise, set, weight, reps, RPE) schema: on each set save, compare against per-exercise maxima from all earlier dates. Check max(weight), max(e1RM), max(weight × reps), max(reps at weight ≥ this weight), and the session-volume sum. A rep-PR at a given weight is "reps > max reps ever done at ≥ this weight", which is equivalent to a set-record table keyed by reps. Exclude warm-up sets. The schema lacks a warm-up flag, so add one, or treat sets below ~50% of the session's top weight as warm-ups (heuristic).

### Gaps
- Strong's exact PR categories are not documented in the sources found (App Store copy mentions PRs and 1RM charts only generically).

## Deloads, mesocycles, fatigue management, stall detection

### Takeaway
Two families. (1) Rule-based LP resets: after 3 consecutive failed sessions, cut the load 10% (StrongLifts, Starting Strength app, SteelRep). (2) Mesocycle-based (RP): start at MEV, add sets weekly from soreness and performance scores until MRV or a performance drop, then deload to about MV for a week. JuggernautAI uses readiness scores. No app publishes a statistically defined "plateau detector".

### Cited Findings
- StrongLifts: 3 consecutive failed sessions → −10% (configurable). — [StrongLifts failure](https://stronglifts.com/stronglifts-5x5/failure/)
- SteelRep tracks consecutive failed sessions per lift and recommends a deload after 3 failures on LP. The Starting Strength app reportedly deloads after 3 failed attempts. — [SteelRep blog](https://steelrep-web.pages.dev/blog/how-steelrep-recommends-a-deload/); [Starting Strength forum](https://startingstrength.com/resources/forum/starting-strength-app/77996-app-deload.html)
- Starting Strength "reset" = 5–10% load drop without changing the program. Layoff-based sizing: 5% if under 40, 10% if over 40. After 3–4 weeks off, reset 10%. Some Starting Strength authors argue against routine resets. — [Starting Strength: the reset](https://mail.startingstrength.com/article/the-reset-why-and-how); [Starting Strength: why I stopped taking weight off](https://mail.startingstrength.com/article/why-i-stopped-taking-weight-off-the-bar)
- RP mesocycle rules: begin at MEV. Each week, score soreness recovery 1–4 (1 = none, 2 = healed well before next session, 3 = healed just in time, 4 = still sore) and performance 1–4 (1 = beat targets easily, 2 = hit targets, 3 = struggled, 4 = couldn't match last week). Both scores 1 → add 2–3 sets. A mix of 1s and 2s → add 1 set. Any 3 with soreness 3–4 → hold. Performance 4 → recovery session or deload. Example: MEV 12 → 12, 14, 16, 18, 20 sets (weeks 1–5), then a week-6 deload to ~MV (6 sets). At MRV: recovery session, deload to MV, or a new meso at MEV with fresh exercises. If performance drops under unusual life stress, repeat the week before concluding MRV was hit. — [RP: Training volume landmarks](https://rpstrength.com/training-volume-landmarks-muscle-growth/)
- JuggernautAI: readiness is a running weighted average. End-of-block check-ins drive bigger changes. — [JuggernautAI help](https://help.jtsstrength.com/en/articles/3-how-juggernautai-is-individualized-to-you)
- Fitbod: per-muscle recovery % (0–100) steers exercise selection away from fatigued muscles. Full recovery takes up to ~7 days. — [Fitbod help](https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout)
- Distinction: a deload manages short-term fatigue; a reset lowers load because it is no longer productive. — [RepStack guide: deload vs reset](https://repstack.pages.dev/guides/deload-vs-reset/) (secondary)

### Inferences
- A simple stall detector for this schema: per exercise, track best e1RM per session. Flag a "stall" if the max over the last 3 sessions has not exceeded the previous best (or the RPE at the same load rises by ≥1 over 2–3 sessions). Then suggest: (a) LP lifts −10% reset; (b) hypertrophy blocks, a deload week at ~50% of sets and RPE ≤ 6–7. The 50% figure is consistent with RP's 20 → 6 example (~70% cut) and common practice, but no single primary source fixes it.
- Planned deload every 4–6 weeks (RP's 5 accumulation weeks + 1 deload is a natural default).

### Gaps
- The Bell et al. deload recommendations paper (Strength & Conditioning Journal) could not be parsed (compressed PDF), so I have no peer-reviewed numeric deload consensus (frequency, % reductions).

## Weekly volume tracking per muscle group

### Takeaway
Apps count "hard sets" (sets near failure) per muscle per week. RP uses MV/MEV/MAV/MRV landmarks. The common evidence-based band is roughly 10–20 weekly sets per muscle. The best current method for mapping exercises to muscles is fractional counting: 1.0 for direct (primary) sets, 0.5 for indirect (secondary). Pelland et al. found it fit hypertrophy data best.

### Cited Findings
- RP definitions: MV ≈ 6 sets/week per muscle when trained ≥2×/week. MEV = least volume that grows muscle (meso starting point). MAV = progression range between MEV and MRV. MRV = recovery ceiling. — [RP: volume landmarks](https://rpstrength.com/training-volume-landmarks-muscle-growth/)
- RP chest example: MV ~4 sets/week; MEV ~6 direct sets/week; 4–12 sets per session. MRV scales with frequency: ~20 (2×/week), ~25 (3×), ~30 (4×), ~35 (5–6×). — [RP help: Chest](https://help.rpstrength.com/hc/en-us/articles/32433153518359-Chest) (via search summary)
- Back: a secondary summary of RP's chart says at least 10 direct sets/week for intermediate-advanced lifters. Table layout was garbled, so this is weak. — [Google Doc summary](https://docs.google.com/document/d/1dnKu8QX4jrdJbPL7HC11bofZMu8EqfVM1L6y5khKhmM/export?format=pdf)
- Schoenfeld, Ogborn & Krieger (2016/2017, J Sports Sci; 15 studies, 34 groups): graded dose-response, more weekly sets → more hypertrophy. A separate meta-analysis found the same for strength. — [Schoenfeld et al. dose-response (ResearchGate PDF)](https://researchgate.net/profile/Brad-Schoenfeld/publication/305455324_Dose-response_relationship_between_weekly_resistance_training_volume_and_increases_in_muscle_mass_A_systematic_review_and_meta-analysis/links/59dc0269458515e9ab4527d6/Dose-response-relationship-between-weekly-resistance-training-volume-and-increases-in-muscle-mass-A-systematic-review-and-meta-analysis.pdf); [Strength meta-analysis (PubMed 28755103)](https://pubmed.ncbi.nlm.nih.gov/28755103/)
- Review: 12–20 weekly sets per muscle "may be an optimum standard recommendation" for young trained men. It notes a 2017 meta-analysis favouring >9 weekly sets, and an inverted-U at high volumes has been proposed. — [Baz-Valle et al., PMC8884877](https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877)
- Pelland, Remmert, Robinson, Hinson, Zourdos (2024 SportRxiv preprint, 67 studies): compared total, direct and fractional (indirect sets = 0.5) counting. Fractional fit hypertrophy best and direct fit strength best. Diminishing returns per session: ~11 fractional sets for hypertrophy and ~2 direct sets for strength. Frequency affected strength consistently but not hypertrophy. Not peer-reviewed at the time. — [Pelland et al. preprint](https://sportrxiv.org/index.php/server/preprint/view/460)
- JuggernautAI individualizes starting MEV/MRV by sex, height and bodyweight. — [JuggernautAI help](https://help.jtsstrength.com/en/articles/3-how-juggernautai-is-individualized-to-you)

### Inferences
- Data model: an exercise → muscle table with weight 1.0 (primary) / 0.5 (secondary). Examples: bench press = chest 1.0, triceps 0.5, front delt 0.5; row = upper back/lats 1.0, biceps 0.5, rear delt 0.5; squat = quads 1.0, glutes 0.5 (adductors 0.5). Weekly volume per muscle = Σ (counted sets × weight). Count a set as "hard" only if RPE ≥ ~6–7 (RIR ≤ 3–4), or if RPE is missing and the set is not a warm-up.
- UI bands: < 6 sets = maintenance (MV) zone; 6–10 = low/MEV; 10–20 = productive; > 20 = high (check recovery). Per-session cap: warn above ~10–12 fractional sets for one muscle (Pelland's ~11 and RP's 12/session chest ceiling).

### Gaps
- No complete, sourced RP per-muscle table (quads, hamstrings, delts, arms, calves) was retrieved. RP publishes muscle-specific help pages, but only the chest page surfaced.
- The ACSM 2026 resistance-training position stand was not found. I could not confirm whether it updates the volume guidance.

## Warm-up calculators, plate calculators, rest timers, supersets

### Takeaway
Hevy and Strong ship warm-up calculators (percentage-of-working-weight ramps, rounded to plates), plate calculators and per-exercise rest timers with a routine-level default. Liftosaur defines warm-ups as percentages of the first working set with a "skip if ≤ weight" rule. Exact app defaults were mostly not retrievable.

### Cited Findings
- Liftosaur warm-ups are percentages of the first working set (not 1RM). `0%` = empty bar. Each default warm-up can have "Skip if ≤" weight. Per-set rest is allowed: `warmup: 1x5 50% 30s, 1x3 80% 90s`. `warmup: none` disables them. — [Liftosaur docs](https://www.liftosaur.com/doc/liftoscript)
- Hevy settings include a rest timer (a default that applies to all exercises added to a new routine), a warm-up calculator with adjustable percentages (a starting value of 40% is referenced) and reps, plate-calculator rounding, and "Smart Superset Scrolling". — [Hevy help: Workout settings (timer, warm-up calculator, plate calculator, smart superset scrolling)](https://help.hevyapp.com/hc/en-us/articles/33882110558743-Workout-Settings-Preferences-Timer-Warm-up-calculator-Plate-Calculator-Smart-Superset-Scrolling) (via search summary; direct fetch 403)
- Strong: auto countdown rest timer, a warm-up calculator ("tells you which weights to warm up with"), a plate calculator, and set tags (Warm Up, Failure, Drop Set). — [Strong App Store listing](https://apps.apple.com/app/strong/id464254577)
- Generic warm-up guidance: work up to 50–70% of e1RM, or ramp 40% → 90% before a max attempt. — [Endomondo 1RM tool](https://www.endomondo.com/tool/one-rep-max-calculator) (weak, secondary)

### Inferences
- Reasonable warm-up ramp (as % of first working weight): empty bar × 10, 40–50% × 5–8, 60–70% × 3–5, 80–85% × 1–3, rounded down to loadable plates. Skip sets below the bar weight, and fewer for light or accessory lifts. This is Hevy/Liftosaur-like, but the exact defaults are my synthesis.
- Plate calculator: greedy algorithm — per side = (target − bar)/2, subtracting the largest available plate repeatedly. Bar 20 kg / 45 lb; plates 25, 20, 15, 10, 5, 2.5, 1.25 kg. Round the target down to the nearest achievable load (2 × smallest plate).
- Rest defaults (common practice, not sourced to an app): heavy compounds 2–3 min, accessories/isolation 60–90 s. Supersets rest after the last exercise in the group.

### Gaps
- Exact Hevy and Strong defaults for warm-up percentages, rest-timer seconds and plate lists could not be verified (403 / no help article found). Primary evidence on rest-interval recommendations (e.g. Schoenfeld 2016 on 3 min vs 1 min) was not retrieved in this pass.

## Other features users value

### Takeaway
Across the apps reviewed, core table-stakes features are routines/templates, per-exercise history with "previous" values, notes, set tags (warm-up/failure/drop), PR celebrations, bodyweight/measurements, charts and exercise substitutions. Differentiators are auto-progression and volume/recovery dashboards.

### Cited Findings
- Alpha Progression free tier: logging, full exercise library, body measurements. Pro: plan generator, progression recommendations, charts. — [Alpha Progression vs Hevy](https://alphaprogression.com/en/blog/alpha-progression-vs-hevy)
- Strong: set tags (Warm Up / Failure / Drop), warm-up and plate calculators, rest timer. — [Strong App Store](https://apps.apple.com/app/strong/id464254577)
- RP: users can add or delete sets manually and override prescriptions. Starting a new meso "with fresh exercises" implies exercise rotation and substitution. — [RP help](https://help.rpstrength.com/hc/en-us/articles/32600173777815-How-does-the-app-determine-when-to-add-weight-reps-and-sets); [RP volume landmarks](https://rpstrength.com/training-volume-landmarks-muscle-growth/)
- Hevy: exercise performance tracking and history per exercise, plus PR and set-record views. — [Hevy exercise performance](https://www.hevyapp.com/features/exercise-performance/)

### Inferences
- For a personal tracker, highest value per effort: (1) pre-fill last session's weight/reps with a suggested target from dp/lp; (2) PR detection; (3) weekly fractional sets per muscle; (4) stall flag + deload suggestion; (5) warm-up and plate helper; (6) notes per exercise and per session; (7) a substitution list keyed by shared primary muscle and movement pattern.

### Gaps
- No systematic user-survey data on feature importance was found. Ranking is inferred from feature placement and paywalling, not measured preference.
