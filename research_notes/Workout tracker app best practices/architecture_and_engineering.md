# Architecture and Engineering of Workout-Tracking Apps (Next.js 16 + Supabase PWA, 2025–2026)

Scope note: research done Dec 2026 with roughly 17 searches and fetches. Primary sources: Liftosaur's own blog, firt.dev's iOS PWA table (updated 13 Oct 2026), WebKit, Next.js docs (updated Nov 2026), Supabase docs and discussions, TanStack Query docs, Serwist docs, PowerSync pricing, MDN. I found no first-party engineering write-ups from Hevy or Strong.

## 1. Offline-first / local-first patterns for workout logging

### Takeaway
The best-documented open-source example, Liftosaur, treats local storage (IndexedDB) as the source of truth and syncs to the cloud with simple merge rules rather than CRDTs. For a small Supabase app, the proportionate choice is optimistic UI plus a small persistent outbox of idempotent writes (hand-rolled, or TanStack Query persisted mutations). PowerSync, ElectricSQL and RxDB are probably more than a few-friends app needs.

### Cited Findings
- **Liftosaur offline architecture.** Liftosaur is a PWA whose service worker caches only `index.html`, the main JS/CSS bundle and the vendor bundle. Bundle URLs carry the git commit hash as a query string and are served `Cache-Control: public, max-age=31536000, immutable`. `index.html` is served `max-age=0` and handled network-first with a cache fallback. Everything else is cache-first. Old caches are deleted on activate. — [Liftosaur blog: Offline mode in Liftosaur](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Liftosaur state storage.** Every change is saved to IndexedDB and synced to the cloud. Local storage is the primary source of truth. IndexedDB was chosen over localStorage because it is async and not capped at about 5 MB. — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Liftosaur startup and sync flow:**
  1. Load local state and run migrations.
  2. Fetch cloud state and run migrations.
  3. Merge the two.
  4. Save locally and upload.
  5. Sync on every change.

  Migrations are client-side, Rails-style, keyed by timestamp, and forward-only with no rollbacks. — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Liftosaur conflict handling.** Arrays such as workout history are unioned, deduplicated by a unique key (e.g. date). Other settings prefer the local copy, on the assumption that the phone usually holds the newest data. CRDTs were considered and rejected as too complex. — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Liftosaur's acknowledged flaws.** The author says the approach is "not perfect":
  - Edits made on another device while the phone was offline can be lost.
  - Naive array merging can create duplicates (e.g. plate lists).
  - Migrations can fail unpredictably for some users.

  — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Liftosaur backend (secondary source).** A DeepWiki page reports that Liftosaur's backend is DynamoDB, S3 and AWS CDK, and that sync lives in `src/utils/sync.ts` and `src/models/versionTracker.ts`, using an AsyncQueue to serialize sync calls. This is auto-generated and not verified against the source. — [DeepWiki: astashov/liftosaur](https://deepwiki.com/astashov/liftosaur); README confirms the AWS CDK deploy — [Liftosaur README](https://raw.githubusercontent.com/astashov/liftosaur/master/README.md)
- **TanStack Query offline mutations.** Mutations that fail because the device is offline are retried in their original order when the connection returns. To survive a page reload:
  - Register a default `mutationFn` via `queryClient.setMutationDefaults(key, {...})`, because functions are not serialized. Without it, resuming fails with "No mutationFn found".
  - Wrap the app in `PersistQueryClientProvider` and call `queryClient.resumePausedMutations()` in its `onSuccess`.

  — [TanStack Query: Mutations guide](https://tanstack.com/query/latest/docs/framework/react/guides/mutations)
- **PowerSync pricing.** The free plan gives 2 GB synced per month, 500 MB hosted and 50 peak concurrent clients. Projects are deactivated after inactivity; the page says both 1 week and 2 weeks. Pro starts at $49/month. A free self-hosted Open Edition exists. — [PowerSync pricing](https://powersync.com/pricing)
- **Supabase free tier.** Free projects are paused after 7 days of inactivity, per third-party summaries. Figures for storage and egress differ between sources, so verify on supabase.com/pricing. — [Activepieces Supabase pricing summary](https://www.activepieces.com/blog/supabase-pricing-free-tier-limits-pro-costs-egress); [Supabase pricing](https://supabase.com/pricing)
- **Next.js 16 `useOffline` (experimental).** Next.js 16.x added an experimental `useOffline` hook (`next/offline`) and an `experimental.useOffline` config flag:
  - The flag detects connectivity and automatically retries blocked navigations, prefetches and Server Action requests.
  - The hook returns true once a request has failed or the browser fires `offline`.
  - The docs mark it "not recommended for production".
  - It covers Next requests only, not direct supabase-js calls from client components.

  — [Next.js useOffline](https://nextjs.org/docs/app/api-reference/functions/use-offline)
- **Hevy and Strong.** I found no official Hevy documentation of offline sync behavior. A third-party roundup only calls Hevy "offline-friendly". Fitbod documents local storage on the device and syncing when back online. — [brace-ai offline tracker roundup](https://brace-ai.pages.dev/best/best-offline-workout-tracker-apps/); [Fitbod help](https://help.fitbod.me/hc/en-us/articles/360006572594-Can-I-use-Fitbod-without-an-internet-connection)

### Inferences
- **Recommended approach for this app: a hand-rolled outbox, or TanStack Query persisted mutations, not a sync engine.**
  - Generate the set's UUID on the client (`crypto.randomUUID()`).
  - Write it to an IndexedDB outbox (e.g. via `idb-keyval` or Dexie) and update UI state at once.
  - A flusher sends `upsert(..., { onConflict: 'id' })` to Supabase when online, on `online`/`visibilitychange` events and at app start, then deletes the outbox entry on success.
  - Client-generated IDs make retries idempotent, so a duplicate submit after a timeout cannot create a second set row. This avoids the duplicate problem Liftosaur hit.
- **Conflict model.** Sets are mostly append-only and owned by one user on one device during a workout, so last-write-wins per row (an `updated_at` column) is enough. Deletes should be soft (`deleted_at`) or queued as explicit delete ops, so an offline delete is not "resurrected" by a later upsert.
- **Where to keep the active workout.** Keep it entirely in local state, persisted to IndexedDB, for the length of the session. Treat Supabase as the durable sink. This gives instant input in a basement gym and survives tab kills or iOS evicting the page from memory.
- **Scale.** PowerSync or ElectricSQL add a separate service, sync rules or shapes, and a local SQLite or PGlite layer. That is justified for multi-device collaborative editing, not for a few friends logging their own sets. PowerSync's free tier would fit the usage, but the inactivity deactivation (shared with Supabase's 7-day pause) is an operational nuisance for low-traffic personal apps.
- **Schema versioning.** Version the local storage schema (a `schemaVersion` key) from day one, per Liftosaur's migration lesson, so outbox payloads written by an old client can be migrated before replay.

### Gaps
- I could not verify Liftosaur's current sync code (version tracker, per-field merges) directly in its source. The blog post is likely from about 2021, and the architecture may have changed since its React Native and iOS app versions.
- No official engineering material from Hevy or Strong on offline sync was found.
- ElectricSQL and RxDB Supabase-integration docs were not fetched in this pass.

## 2. PWA capabilities on iOS vs Android (2025–2026) and Next.js service workers

### Takeaway
iOS installed PWAs (16.4+) support Web Push, Badging and Screen Wake Lock (Wake Lock fixed for Home Screen apps in 18.4). iOS does not support Vibration, Background Sync, Periodic Background Sync or `beforeinstallprompt`. Rest timers must be timestamp-based, and a backgrounded alert on iOS realistically needs a server-sent push. For Next.js 16 with Turbopack, Serwist's `@serwist/turbopack` package is the documented route.

### Cited Findings
- **iOS/iPadOS PWA support** (firt.dev, last updated 13 Oct 2026):

  | Feature | iOS support |
  |---|---|
  | Web Push | 16.4+, installed PWAs only, not in Safari tabs |
  | Declarative Web Push (no service worker needed) | 18.4+, installed PWAs only |
  | Badging | 16.4+, installed only |
  | Screen Wake Lock | 16.4 in Safari; 18.4+ for installed PWAs |
  | Vibration | Not supported |
  | Background Sync | Not supported |
  | Periodic Background Sync | Not supported |
  | `beforeinstallprompt` / install banner | Not supported |
  | Storage quota API | 17+ |
  | Persistent storage | 15.2+ |
  | Service worker offline | 11.3+ |

  — [firt.dev iOS PWA Compatibility](https://firt.dev/notes/pwa-ios/)
- **Wake Lock in installed PWAs.** WebKit bug 254545 tracked Wake Lock not working in Home Screen web apps. Sources say it was fixed in Safari 18.4. — [WebKit Bugzilla 254545](https://bugs.webkit.org/show_bug.cgi?id=254545); [firt.dev](https://firt.dev/notes/pwa-ios/)
- **Vibration on iOS.** A library's support page says iOS does not support the Vibration API in any browser and that Apple has given no indication of adding it as of 2026. — [web-haptics browser support](https://www.mintlify.com/lochie/web-haptics/advanced/browser-support)
- **iOS web push announcement.** WebKit announced Web Push and Badging for Home Screen web apps in iOS 16.4. — [WebKit: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/?p=13878)
- **EU caveat (vendor claim).** A vendor blog says push doesn't work in EU PWAs after Apple's iOS 17.4 DMA changes. Apple later reversed the removal of standalone PWAs, so this needs verification. — [MagicBell PWA iOS guide](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- **WebKit storage policy (Safari 17 / iOS 17, Aug 2023):**
  - A browser app gets up to 60% of disk per origin. A Home Screen web app gets the same quotas as in the browser.
  - Eviction is LRU per origin under quota pressure, storage pressure or ITP inactivity. Origins with an active page or persistent mode are excluded.
  - `navigator.storage.persist()` is granted heuristically, for example when the site is opened as a Home Screen Web App.

  — [WebKit: Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- **Next.js PWA guide** (lastUpdated 2026-11-23):
  - Use `app/manifest.ts` (`MetadataRoute.Manifest`).
  - Web push needs VAPID keys via the `web-push` package and Server Actions. Subscriptions must be stored in a DB.
  - Serve `sw.js` with `Cache-Control: no-cache, no-store, must-revalidate` and a strict CSP.
  - Do not rely on `beforeinstallprompt` because it doesn't work on iOS Safari. Show manual "Share → Add to Home Screen" instructions when not `display-mode: standalone`.
  - Test locally with `next dev --experimental-https`.
  - For offline caching it points to Serwist, with Turbopack and webpack examples.

  — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)
- **Serwist with Turbopack:**
  - Install `@serwist/turbopack`, `esbuild` and `serwist`.
  - Wrap the config with `withSerwist`.
  - Add a route handler at `app/serwist/[path]/route.ts` using `createSerwistRoute({ swSrc: "app/sw.ts", additionalPrecacheEntries: [{ url: "/~offline", revision }], useNativeEsbuild: true })`.
  - In `app/sw.ts`, use `new Serwist({ precacheEntries: self.__SW_MANIFEST, skipWaiting, clientsClaim, navigationPreload, runtimeCaching: defaultCache, fallbacks })`.
  - Wrap the layout in `SerwistProvider swUrl="/serwist/sw.js"`.
  - Serwist 10+ supports only Next.js 15+. You must create the `/~offline` page yourself.

  — [Serwist Turbopack docs](https://serwist.pages.dev/docs/next/turbo)
- **Older Serwist guidance.** The older `@serwist/next` integration required webpack, so guides recommended `next build --webpack`. Since Serwist 9.4 a separate `@serwist/cli` build step also exists. — [LogRocket: Next.js 16 PWA offline](https://blog.logrocket.com/nextjs-16-pwa-offline-support/); [Serwist config docs](https://serwist.pages.dev/docs/next/config)
- **Background timers on iOS.** iOS suspends apps shortly after they leave the foreground, so timers stop running. Apple recommends a notification for timer-end alerts, and web apps on iOS receive push even when not running. — [Apple Developer Forums thread 133640](https://developer.apple.com/forums/thread/133640); [Apple Developer Forums 735402](https://developer.apple.com/forums/thread/735402)

### Inferences
- **Rest timer.** Store `restEndsAt` (epoch ms) in state and IndexedDB, and render the remaining time from `Date.now()`. Re-sync on `visibilitychange`, and never count ticks.
  - For an alert while backgrounded, the options are a server-scheduled web push at `restEndsAt` (needs a scheduler such as Supabase `pg_cron` plus an Edge Function, or Vercel cron, which has coarse granularity) or accepting no background alert.
  - For a personal app, the in-app chime or visual alert plus Wake Lock (keep the screen on, so the app stays foreground) is the proportionate solution.
- **Wake Lock.**
  - Call `navigator.wakeLock.request('screen')` when a workout starts.
  - Re-acquire it on `visibilitychange`, because the lock is released when the page is hidden.
  - Release it when the workout finishes.
  - Feature-detect it, since iOS needs 18.4+ when installed.
- **Haptics.** Feature-detect `navigator.vibrate`. It works on Android Chrome and is a no-op or absent on iOS, so pair it with audio or visual cues.
- **Persistent storage.** Call `navigator.storage.persist()` after install, since iOS grants it heuristically for Home Screen apps. This protects the IndexedDB outbox from eviction. Still flush the outbox promptly, because there is no Background Sync on iOS. Flush on `online`, `visibilitychange` (visible) and app start instead.

### Gaps
- I did not confirm the current (2026) EU status of iOS Home Screen web apps and push.
- I did not verify whether `@serwist/turbopack` supports the dev server (versus production builds only) under Next 16.
- Android-specific limits (e.g. Chrome's push permission UX) were not researched in depth. Android Chrome generally supports all the listed APIs, including Background Sync and Vibration, but this pass did not fetch a primary source for that.

## 3. Data model patterns for workouts

### Takeaway
I found no authoritative primary source on workout schemas in this pass, so this section is mostly inference from common practice. The design should be keyed for idempotent client upserts and indexed for per-exercise history. Use Liftosaur's history-keyed-by-unique-id pattern as a reference point.

### Cited Findings
- Liftosaur keeps workout history as arrays keyed by a unique key (e.g. date) for merge and dedupe. It changed weight from a plain number to an object with units, which required a migration. That suggests storing units explicitly from the start. — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- Supabase RLS guidance: index the columns RLS policies filter on (e.g. `user_id`), and note that a column counts as indexed only if it leads a btree index. — [Supabase RLS docs](https://supabase.com/docs/guides/database/postgres/row-level-security)

### Inferences
- **Suggested tables:**

  | Table | Columns |
  |---|---|
  | `exercises` | `id`, `name`, `owner_id` (null = global), `equipment`, `category` |
  | `exercise_muscles` | `exercise_id`, `muscle`, `role` (primary/secondary) |
  | `routines` | `id`, `user_id`, `name` |
  | `routine_exercises` | `routine_id`, `exercise_id`, `position`, `target_sets`, `target_reps`, `rest_seconds` |
  | `workouts` | `id` (client uuid), `user_id`, `routine_id?`, `started_at`, `ended_at`, `notes`, `updated_at`, `deleted_at` |
  | `workout_sets` | `id` (client uuid), `workout_id`, `user_id` (denormalized for cheap RLS), `exercise_id`, `set_index`, `weight_kg numeric(6,2)`, `reps`, `rpe`, `is_warmup`, `completed_at`, `updated_at`, `deleted_at` |

- **Workouts table vs set-only log.** A sessions table plus sets is preferable to a set-only log. It gives a natural unit for history lists, duration and notes, and a session id the client can create offline.
- **Units.** Store kg canonically (numeric, not float) and keep a user preference for display units. Convert only in the UI. Round display to plate increments.
- **Indexes:**
  - `workout_sets (user_id, exercise_id, completed_at desc)` for "last time / history for this exercise".
  - `workouts (user_id, started_at desc)` for the history feed.
  - Leading `user_id` also satisfies the RLS index guidance.
- **PRs.** At a few users with thousands of sets, compute on read with a SQL function. One example is `max(weight_kg)` and best estimated 1RM (Epley: `weight*(1+reps/30)`) per exercise, grouped with `DISTINCT ON` or window functions, exposed via an RPC. Precomputing on write (trigger maintaining a `personal_records` table) only pays off if history grows large. It also complicates edits and deletes, because a deleted PR set must trigger a recompute.

### Gaps
- No primary-source engineering write-ups on Hevy or Strong schemas were found.
- No benchmark comparing PR-on-read vs PR-on-write at this scale was found.

## 4. Supabase-specific best practices

### Takeaway
Wrap `auth.uid()` in `(select auth.uid())`, index `user_id`, add `TO authenticated` on policies, and also filter by `user_id` explicitly in queries. Supabase's own benchmarks show each of these turns 170 ms+ scans into sub-10 ms queries. Configure custom SMTP before inviting friends, because the default email provider only sends to team members at 2 emails per hour.

### Cited Findings
- **RLS guidance:**
  - Use `(select auth.uid()) = user_id` rather than `auth.uid() = user_id`, so Postgres caches the value per statement via an initPlan.
  - Index policy columns.
  - Specify `to authenticated` so `anon` requests skip policy evaluation. A policy with no `TO` applies to `public`, which includes `anon`.

  — [Supabase RLS docs](https://supabase.com/docs/guides/database/postgres/row-level-security)
- **Supabase RLS benchmarks** (100K-row table, ms):

  | Change | Before | After |
  |---|---|---|
  | Index on `user_id` | 171 | <0.1 |
  | Wrap `auth.uid()` in select | 179 | 9 |
  | Wrap a `security definer` helper (e.g. `is_admin()`) in select | 11,000 | 7 |
  | Explicit `user_id` filter in the client query | 171 | 9 |
  | Add `TO authenticated` | 170 | <0.1 |

  — [Supabase discussion #14576: RLS performance and best practices](https://github.com/orgs/supabase/discussions/14576)
- **Default email provider.** It sends only to members of the project's organization team, is limited to 2 messages per hour (subject to change without notice), is best-effort, and is not for production. — [Supabase Auth SMTP docs](https://supabase.com/docs/guides/auth/auth-smtp)
- **Custom SMTP.** With custom SMTP the default auth email rate limit is 30 messages per hour, adjustable on the Rate Limits page. Supabase recommends:
  - a dedicated sending service with SPF, DKIM and DMARC
  - a custom domain
  - auth emails separated from marketing email
  - CAPTCHA protection

  — [Supabase Auth SMTP docs](https://supabase.com/docs/guides/auth/auth-smtp)

### Inferences
- **Policies.** Write per-table policies like `create policy ... on workout_sets for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);`. Denormalizing `user_id` onto `workout_sets` avoids joining through `workouts` inside the policy, which the benchmarks show can be very slow.
- **RPCs.** Use RPC (`security invoker` SQL functions, so RLS still applies) for aggregates: PRs, weekly volume and "last performance for exercise X". This saves round trips on slow gym connections compared with fetching raw sets and aggregating in JS.
- **Types.** Generate TypeScript types with the Supabase CLI (`supabase gen types typescript`) and pass them to `createClient<Database>()`. This was not re-verified in this pass, but it is standard Supabase tooling.
- **Realtime.** It is not needed for a single-user logging flow. It adds a websocket that is fragile on poor signal and does not help offline. Skip it unless friends need a live shared view.
- **Email and auth.** For a few friends, either set up a cheap transactional SMTP provider or use OAuth (Google or Apple) to avoid email limits entirely. A magic link that opens in Safari instead of the installed PWA is an iOS UX pitfall, because the session lands in the wrong storage context. Consider email OTP codes instead of links. This last point is an inference and was not verified with a source.
- **Free-tier pause.** Avoid the 7-day pause either with light regular use or by upgrading.

### Gaps
- I did not fetch the Supabase type-generation docs or the Realtime pricing and limits pages.
- I did not verify the iOS PWA storage isolation from Safari (separate cookie and localStorage jar for Home Screen apps) against a primary source in this pass.

## 5. Performance on mobile: bundle, layout shift, inputs, accessibility

### Takeaway
For fast set entry, use `inputmode="decimal"` for weight and `inputmode="numeric"` for reps on text inputs. Keep the active-workout screen a lean client component that reads from local state, and precache the app shell with versioned immutable assets (the Liftosaur pattern) so it launches offline.

### Cited Findings
- **`inputmode` values.**
  - `decimal` shows digits plus the locale's decimal separator.
  - `numeric` shows digits 0–9 only.
  - Neither guarantees a minus key.
  - `inputmode` does not enforce validity, so validate separately.

  — [MDN inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)
- **App-shell caching.** Versioned, immutable bundle URLs plus a network-first `index.html` make aggressive caching safe and enable offline launch. — [Liftosaur blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Next.js on iOS PWAs.** Next.js recommends manual install instructions on iOS and checking `display-mode: standalone`. — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

### Inferences
- **Number inputs.** Prefer `<input type="text" inputmode="decimal" pattern="[0-9]*[.,]?[0-9]*">` over `type="number"`. The latter has scroll-wheel and locale-comma quirks. Normalize `,` to `.` before saving, because European locales show a comma on the decimal keypad. Use `enterkeyhint="next"` to move from weight to reps to "complete set".
- **Tap targets and font size.** Make targets at least 44–48 px; set-complete checkboxes are tapped with sweaty hands. Use a font-size of at least 16 px on inputs to prevent iOS auto-zoom on focus.
- **Avoid layout shift.**
  - Reserve space for timers and toasts.
  - Use `font-display` with `next/font`.
  - Render the workout screen from local state synchronously, with no spinner per set.
  - Show sync status as a small fixed indicator (pending count) rather than inserted banners.
- **Bundle size.** Keep heavy chart libraries in dynamically imported history and stats routes, not the logging route. Ship supabase-js only to client routes that need it.
- **Accessibility.**
  - Label every input with the exercise and set number (e.g. `aria-label="Bench press set 2 weight"`).
  - Announce timer completion via an `aria-live` region.
  - Respect `prefers-reduced-motion`.

### Gaps
- No primary-source performance case studies for workout PWAs were found.
- Web.dev guidance on INP and CLS was not fetched in this pass, so the recommendations above rely on general practice.
