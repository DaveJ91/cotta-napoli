# Cotta PostgreSQL / Supabase Setup

Cotta automatically switches from bundled static data + Firestore to **PostgreSQL via Supabase** whenever `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured. If those variables are absent, it falls back cleanly to the bundled catalog + Firestore.

## 1. Create the Database (Supabase Free Tier)
1. Create a free project at https://supabase.com/dashboard.
2. Open **SQL Editor** and run [`migrations/001_cotta_schema.sql`](./migrations/001_cotta_schema.sql).
3. Run [`seed.sql`](./seed.sql) in the SQL Editor to load all pizzerias, pizzas, prompts, quips, and the `napoli-2027` session.
   - If you ever edit `src/data/pizzas.ts` or `src/data/quips.ts`, regenerate the seed file with `npm run db:seed:generate`.

## 2. Connect the App
- **Local dev:** copy `.env.example` to `.env.local` and paste your **Project URL** and **anon public key** (from Supabase Project Settings -> API).
- **GitHub Pages deploy:** in GitHub Repo -> Settings -> Secrets and variables -> Actions -> **Variables**, add:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  Then run the **Deploy to GitHub Pages** workflow.

## 3. Editing Prompts & Quips Live
Open Supabase **Table Editor**:
- Edit any row in `prompts` or add new prompts (lowest `sort_order` with `active = true` shows on the card).
- Add, disable (`active = false`), or edit rows in `quips` by category (`fast_swipe`, `oven`, `opening_line`, `report_reason`, `unmatch`, etc.).
- Changes appear immediately on next app load without redeploying!

## 4. Moving to Your Lenovo Mini PC Later (Zero Lock-In)
Because everything lives in standard PostgreSQL tables (`001_cotta_schema.sql`):
1. Run self-hosted Supabase via Docker on the Mini PC (https://supabase.com/docs/guides/self-hosting/docker) behind Cloudflare Tunnel or Tailscale.
2. Export your data with `pg_dump` and import with `pg_restore` (or re-run `001_cotta_schema.sql` + `seed.sql`).
3. Update `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your Mini PC URL and redeploy.
