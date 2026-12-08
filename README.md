# GymZ

A mobile-first gym tracker for you and your friends. Build a repeating Monday–Sunday plan, log every set (weight, reps, RPE), and see last week's numbers beside each set so you know what to beat.

- **Train**: week strip, name each day ("Push", "Legs"…), add exercises with sets × rep range @ RPE, tick off sets. "Previous" column and an overload hint ("You hit 12 reps last time. Go up to 82.5 kg.").
- **Progress**: this week vs last week (workouts, sets, volume), and an estimated-1RM trend for each exercise.
- **Friends**: add friends by a 6-letter code; see who trained this week, ranked by progress toward each person's own goal. Plans stay private.
- **Profile**: name, weekly goal, kg / lbs, theme (Auto / Light = blue / Dark = red), sign out.

Also: auto-starting rest timer (keeps the screen on), warm-up / failure / drop set types, live PR alerts, finish-workout summary with share, stall and deload hints, weekly streak, 12-week heatmap, sets per muscle, and offline-safe logging (sets save on the phone first and sync when there's signal).

Stack: Next.js 16 (App Router, Cache Components), Tailwind CSS 4, Supabase Auth + Postgres with Row Level Security. Each account only ever sees its own data.

## One-time Supabase setup

1. **Create the tables.** Supabase Dashboard → SQL Editor → New query → paste all of [`supabase/schema.sql`](supabase/schema.sql) → Run. Then do the same with [`supabase/002_features.sql`](supabase/002_features.sql) (set types, rest timer, muscles, weekly goal, friends).
2. **URLs.** Authentication → URL Configuration:
   - Site URL: `http://localhost:3000` for now (change it to your deployed URL later).
   - Redirect URLs: add `http://localhost:3000/**` (and later `https://your-domain/**`).
3. **Email link that works on any device (recommended).** Authentication → Emails → "Confirm signup" template. Replace the link with:
   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/train">Confirm your email</a>
   ```
   Without this change the default link still works, but only when it's opened in the same browser that signed up.
4. **Needed before friends can sign up:** Supabase's built-in email sender only delivers to members of your Supabase team, about 2 emails an hour. For more than a couple of users, add your own SMTP under Authentication → SMTP Settings (Resend, Postmark, etc.).

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Keys go in `.env.local` (see `.env.example`).

To try it on your phone over Wi-Fi, run `npm run dev -- -H 0.0.0.0`, open `http://<your-PC-IP>:3000`, and add that URL to Supabase's redirect URLs. On iPhone: Share → Add to Home Screen to use it like an app.

## Credits

Sign-in photo by [Aaron Brogden](https://unsplash.com/photos/man-in-black-tank-top-wearing-black-headphones-9y4MaTz2Js0) on Unsplash. Logo is an original SVG in `src/components/logo.tsx`.
