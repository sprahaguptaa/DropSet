# DropSet Database (Supabase / Postgres)

Owner: Sage Stone (Database). Supabase project: `bcskupguftgwjcpkvnoo`.

## Files
- `supabase/migrations/20261014000001_schema.sql` - extensions, enums, tables, indexes
- `supabase/migrations/20261014000002_security_and_functions.sql` - RLS policies, signup trigger, pass functions, expiry job
- `supabase/migrations/20261014000003_app_users.sql` - login table for the Sprint 1 Express routes
- `supabase/migrations/20261014000004_gym_coordinates.sql` - lat/lng for the seeded gyms (US Census geocoder)
- `supabase/migrations/20261014000005_search_gyms_card_fields.sql` - `search_gyms` also returns amenities, cover photo, and the cheapest pass type/confidence
- `supabase/migrations/20261014000006_avatars_and_security.sql` - public `avatars` storage bucket (users write only `avatars/{their id}/`), and `handle_new_user()` no longer callable through the API
- `supabase/migrations/20261014000007_gym_reviews.sql` - `gym_reviews` (1-5 dumbbells, 40 words, one per user per gym), `review_reports`, and `gym_reviews_for(gym_id)`
- `supabase/migrations/20261014000008_checkout_and_front_desk.sql` - `gym_staff`, ticket `short_code`, `demo_checkout`, `desk_check_in`, `desk_stats`, demo flags; travelers can no longer self-activate
- `supabase/migrations/20261014000009_search_gyms_rating.sql` - `search_gyms` also returns `rating_avg` / `rating_count` for the result cards
- `supabase/migrations/20261014000010_daily_checkin.sql` - `profiles.training_mode`, `workouts` (one per person per local day; today or up to a week back), `my_streak(p_today)`
- `supabase/migrations/20261014000011_goals.sql` - `goals` (one open goal per lift / bodyweight / climbing) and `goal_entries`; `achieved_at` is set only by the database when an entry reaches the target
- `supabase/migrations/20261014000012_social.sql` - usernames, bio and privacy toggles on `profiles`; `follows`, `blocks`, `user_reports`, `props`, `nudges`, `partners`; privacy-checked functions for profiles, search, follow lists and the feed; hardening from an adversarial review (server-set timestamps, clamped dates, no wildcard search, no self-props, rate limits, avatar host check)
- `supabase/migrations/20261014000013_gym_ratings.sql` - `gym_ratings(gym_ids)`: average + count per gym without exposing review rows. `search_gyms` and Saved use it (migration 12 made raw reviews author-only, which had blanked every card's rating)
- `supabase/seed.sql` - 25 real Phoenix-area gyms, styles, amenities, and known pass prices
- `supabase/seed_osm_gyms.sql` - 185 more gyms in Phoenix, Tempe and Scottsdale from OpenStreetMap
- `supabase/seed_osm_<metro>.sql` - 903 gyms from OpenStreetMap in six more metros: `los_angeles` 197 (LA, Santa Monica, West Hollywood, Culver City, Pasadena, Burbank), `san_francisco` 141 (SF, Oakland), `new_york` 399 (all five boroughs), `austin` 69, `houston` 70, `miami` 27 (Miami, Miami Beach, Coral Gables). Each was name-reviewed by hand after import (studios, campus and private gyms removed).
- `supabase/scripts/import_osm_gyms.mjs` - writes those files: `node supabase/scripts/import_osm_gyms.mjs los_angeles miami` (metros are listed at the top of the script; add one there to import a new city)
- `supabase/seed_demo_data.sql` - demo day/week prices and hours for gyms with no real data (flagged `is_demo` / `hours_is_demo`), and links every current account as front-desk staff at Phoenix Rock Gym, Gecko Climbing Gym and Camelback CrossFit. Undo steps are at the top of the file.
- `supabase/seed_sample_reviews.sql` - 3 labeled sample reviews per gym for the demo, built only from each gym's style, amenities and verified price. Remove with `delete from public.gym_reviews where is_sample;`

Run migrations in order, then `seed.sql`, `seed_osm_gyms.sql` and the `seed_osm_<metro>.sql` files, then `seed_demo_data.sql` and `seed_sample_reviews.sql` last (reviews quote the day-pass price), in the Supabase SQL editor (or `supabase db reset` with the CLI). Every seed can be re-run safely. All of this is already applied to the live project.

## Tables
| Table | Purpose |
|---|---|
| `profiles` | One row per user, linked to Supabase Auth. Created automatically on signup. |
| `gyms` | Gym details, city, optional lat/lng, `google_place_id`, `stripe_account_id` (future payouts). |
| `training_styles`, `gym_training_styles` | Style tags (powerlifting, CrossFit, climbing...) used for search filters. |
| `amenities`, `gym_amenities` | Amenity tags (sauna, pool, lockers...). |
| `gym_photos` | Photo URLs per gym (empty for now). |
| `pass_options` | What a gym sells: day, week, or month pass, with price in cents and a confidence flag. |
| `purchases` | A payment attempt. Written by the backend only. |
| `passes` | The digital pass (QR `code`), status, activation and expiry. |
| `check_ins` | One per front-desk scan (`redeemed_by` = the staff member). This is the DropSet visit count. |
| `gym_staff` | Which accounts work the front desk at which gym. SQL-managed for now. |
| `workouts` | The daily check-in: what someone did on a calendar day (lift / climb / class / cardio / sport / rest), optional gym and note. Not the same as `check_ins` (front-desk pass scans). Owner-only. |
| `goals` | A target: bodyweight, a lift (squat / bench / deadlift / press) or a climbing grade (V0-V17), with start and target values. The app can't set `achieved_at` (column grants); a trigger sets it. Owner-only for now. |
| `goal_entries` | Progress over time (value + day, optionally the day's workout). Lifts and grades count the best entry, bodyweight the latest. Owner-only. |
| `follows` | Who follows whom (public profiles: no approval). You see rows you're in; follow through `follow()`. |
| `blocks` | Blocked either way = invisible to each other everywhere. Set through `set_block()`, which also removes follows, partnerships and nudges. |
| `props` | One-tap kudos on a workout or a goal hit. Written only through `toggle_props()`. |
| `nudges` | In-app nudges between mutual follows, once per pair per day. Read only through `take_nudges()`. |
| `partners` | Accountability partners (mutual, opt-in), one row per pair. The only people who see a missed day. |
| `user_reports` | Reports about a person (optionally one of their workouts). Insert-only, 20 a day. |
| `saved_gyms` | A user's favorite gyms. |
| `gym_reviews` | 1-5 dumbbell rating + up to 40 words. One per user per gym. `is_sample` rows are demo placeholders with no author. |
| `review_reports` | A user flagging a review. Insert-only for users. |

## Functions (call with `supabase.rpc(...)`)
| Function | Who calls it | What it does |
|---|---|---|
| `search_gyms(p_lat, p_lng, p_radius_m, p_city, p_style_slugs, p_max_price_cents)` | App (anon or signed in) | Gym search with distance, style, price, and city filters. Nearest first. Returns everything a result card shows, including the dumbbell rating (same reviews the gym page shows). 30 miles = `p_radius_m => 48280`. |
| `gym_reviews_for(p_gym_id)` | App (anon or signed in) | A gym's reviews, author shown as "First L." + photo, plus `is_mine`. Samples only while the gym has fewer than 3 real reviews. |
| `gym_ratings(p_gym_ids)` | App (anon or signed in), `search_gyms` | Dumbbell average + count per gym, same rule as `gym_reviews_for`. Aggregates only; the raw `gym_reviews` table is readable only by each review's author. |
| `demo_checkout(p_option_id)` | App (signed in) | Simulated payment: records a demo purchase, issues the pass, returns its id. Max 20 a day per user. |
| `desk_check_in(p_gym_id, p_code)` | Gym staff (signed in) | Takes the QR value or the 8-character code. Starts an unused pass, logs the check-in, returns who it belongs to. `already_in` within 12 hours; `expired` / `cancelled` / `not_found` change nothing. |
| `get_profile_by_username(p_username, p_today)` | App (signed in) | A public profile with every toggle applied: counts, follow state, streak, last 7 check-ins (gym only if shared), goals. Nothing if they blocked you. |
| `get_feed(p_before, p_limit)` | App (signed in) | Check-ins and goal hits from you and the people you follow, newest first (max 50 per page), with props. |
| `search_people(p_query)`, `get_follow_list(p_username, p_followers)` | App (signed in) | Find people; followers / following lists. Blocked people are left out. |
| `follow`, `set_block`, `toggle_props`, `nudge`, `take_nudges`, `set_partner`, `my_partners` | App (signed in) | The social actions; each checks blocks, mutual follows and visibility itself. |
| `my_streak(p_today)` | App (signed in) | Consecutive logged days ending today (or yesterday if today isn't logged yet). The app passes its local date. |
| `desk_stats(p_gym_id)` | Gym staff (signed in) | Check-ins today / 7 / 30 days, visitors (new vs returning), passes sold and revenue for 30 days, last 10 check-ins. |
| `activate_pass`, `validate_pass` | Not callable from the app (since migration 8) | Kept for the backend; the desk replaced them. |
| `fulfill_purchase(p_purchase_id)` | Backend only (service role) | After Stripe confirms payment: marks purchase succeeded and creates the pass. Safe to retry. |
| `expire_passes()` | Scheduled job (pg_cron every 5 min) | Marks overdue active passes as expired. |

## Security model
- Row-level security is on for every table.
- Gym catalog, styles, amenities, photos, and pass options are public to read.
- Profiles, saved gyms, purchases, passes, and check-ins are visible only to their owner.
- Clients cannot write purchases, passes, or check-ins directly. Only the backend (service role) and the functions above can, so a user cannot mark themselves as paid.
- Never put the service role key in the mobile app.

## Pass lifecycle
`purchases.pending` -> `demo_checkout` (Stripe webhook later) -> `fulfill_purchase` -> `passes.inactive` -> staff scan at `/desk` -> `desk_check_in` -> `passes.active` + `check_ins` row -> `expire_passes` -> `passes.expired`

## Data notes and open items
- `price_confidence`: `official` (gym or city website, checked 2026-10-14), `third_party` (article or blog, verify before demo).
- Many chains (EoS, Mountainside, Life Time Tempe) publish no day-pass price. For the demo they have flagged demo prices (`is_demo`). Their free-trial offers are in `gyms.notes`.
- Coordinates: 1,112 of 1,113 gyms have lat/lng (Census geocoder for the seed, OpenStreetMap for the rest), so search by distance. Still missing: `green-zone-fitness` (no address).
- OpenStreetMap data is ODbL: the app must show "© OpenStreetMap contributors" wherever it lists these gyms. Rows have `data_source = openstreetmap` and `source_url` pointing at the OSM object. OSM has no prices; for the demo, `seed_demo_data.sql` gives them flagged demo prices (+$10 in New York, +$5 in California and Florida, Planet Fitness stays $10).
- Google Places terms: store only `google_place_id` long term, fetch other details live.
- Auth is Supabase Auth (not Clerk as in the original plan). User IDs are uuids from `auth.users`. The Expo app signs in with Supabase Auth, so RLS and `activate_pass` work as written. `app_users` only serves the Sprint 1 Express login and can be dropped once that is retired.
