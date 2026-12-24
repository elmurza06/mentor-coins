# Mentor Coins (demo)

College peer-mentorship demo: students help each other with topics, homework and labs and get coins via QR.
All names and data are fictional. No login — you pick a demo profile from a list.

## Stack
Next.js (Vercel) + Supabase (Postgres).

## Database
- `supabase/migrations/20261224000001_init.sql` — tables, RLS, `give_coin()`
- `supabase/seed.sql` — 8 fictional students (re-runnable: clears demo data first)

Rules enforced in the database:
- coins move only through `give_coin(p_from, p_to, p_amount, p_request_id)` — one atomic transaction
- can't give to yourself, can't give more than `give_left`
- same `p_request_id` twice (double tap) counts once
- clients (anon key) can only read; direct `insert/update/delete` is denied

Reset the demo (Supabase SQL editor): `select reset_demo();`

## Run locally
1. In Supabase SQL editor run the migration, then `seed.sql`.
2. `cp .env.example .env.local` and fill in URL + anon key.
3. `npm install && npm run dev`

## Screens (design.md)
- `/` — Mentors: demo profile picker, subject filter, mentor cards
- `/mentor/<slug>` — Profile: balance, own QR code
- `/give/<slug>` — Give a coin (opened from the QR)

## QR
A mentor's QR is a plain link `https://<site>/give/<slug>`; any phone camera opens it.

## Known demo limitation
There is no login, so the "who is giving" profile is chosen on the client. Anyone can pick any profile.
That is intended for the demo; a real version needs sign-in and `auth.uid()` inside `give_coin()`.
