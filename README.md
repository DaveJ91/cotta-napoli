# cotta.

**Certified Neapolitan Margherita Blind Swipe App**

> **Live App:** [https://davej91.github.io/cotta-napoli/](https://davej91.github.io/cotta-napoli/)  
> **Guest Mode (no account sync):** [https://davej91.github.io/cotta-napoli/?mode=guest](https://davej91.github.io/cotta-napoli/?mode=guest)

A blind, two-person Neapolitan Margherita swipe app built for David & Ale's January 2027 Naples trip. Judge **122 real Margherita pizzas** across **118 Naples pizzerias** purely by their crust, char, sauce-to-cheese balance, and dough personality before seeing the famous name above the door.

---

## Highlights

- **Blind Mode with Tactile Redaction:** Judge every Margherita by eye first. In `Zoom + Bio`, real Google reviews and pizzeria histories automatically mask pizzeria names, founder surnames, streets, and neighbourhood clues behind `REDACTED` bars until Blind Mode is turned off or you inspect a match.
- **Zero Fabricated Specs:** Every card shows visually observed traits classified directly from all 122 real Margherita photos:
  - **Style:** `Classic`, `Ruota di Carro`, `Canotto`, `Contemporary`
  - **Cornicione height:** `Thin rim`, `Medium puff`, `Tall canotto`
  - **Char & leopard spotting:** `Light bake`, `Balanced leopard`, `Heavy char`
  - **Centre balance:** `Saucy`, `Balanced`, `Cheesy & melty`
  - **Cheese look:** `Melted fior di latte`, `Chunky bufala`
- **Real Scores, Guide Honors & Verified Pizzeria History:**
  - Live Google ratings, review counts, and real customer review snippets cached for **117 of 118 pizzerias** via Google Places API (New) (fetched offline via script so no API key ever ships to the browser).
  - Verified **50 Top Pizza Italia**, **Gambero Rosso Tre Spicchi**, and **Michelin Guide** badges.
  - Non-fiction **Pizzeria history** (founding years, owners/family lineages, and documented Naples stories) for 55 historic and notable pizzerias.
- **Smooth Swipe Physics & Non-Blocking Matches:** Full velocity-aware off-screen throws with `AnimatePresence`, continuous stack lift, clean Undo centering, non-blocking mutual match toasts, desktop keyboard shortcuts (`←` / `→` / `↑` / `Z` / `I`), and deck shuffle & style/neighbourhood filters.
- **Matches, 1v1 Pizza Bracket & Eaten-in-Napoli Tracker:** Rank mutual matches (`Double Must-Eat`, `Super Match`, `Both Swiped Right`, `One-Sided Cravings`), settle ties with an interactive single-elimination **1v1 Bracket**, log visited pizzerias with trip ratings/notes, and export PNG Share Cards, JSON, or CSV.
- **Taste Profile Analytics:** Dwell-time tracking, impulse vs. overthinking breakdown, blind-vs-revealed bias check, visual crust/char/balance preference charts, and head-to-head David vs. Ale compatibility & roasts.
- **Terracotta Forno + Farina Tipo 00 Brand System:** Warm porcelain neumorphic surfaces (`Newsreader` italic `cotta.` wordmark + `Outfit`), sculpted continuous-stroke flame-heart emblem, and offline-capable PWA support.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Framer Motion
- **Data & Sync:** Dual-backend architecture supporting **PostgreSQL / Supabase** (`supabase/migrations/`) with automatic fallback to **Firestore** and local offline persistence
- **Testing & Quality:** Vitest, ESLint 10, Oxlint, TypeScript `tsc -b`, and custom source guardrails (`scripts/check-guardrails.mjs`)
- **Hosting:** Static build deployed via GitHub Actions to GitHub Pages

---

## Local Development

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Typecheck (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run check` | Run ESLint, Oxlint, TypeScript (`tsc -b`), Vitest, and guardrail checks |
| `npm test` | Run Vitest unit test suite |
| `npm run lint` | Run Oxlint across `src/` |
| `npm run db:seed:generate` | Regenerate `supabase/seed.sql` from `src/data/pizzas.ts` and `src/data/quips.ts` |
| `npm run db:enrich-reviews` | Fetch live Google Places (New) ratings & reviews into `src/data/reviewsCache.json` |

---

## Environment Variables & Data Enrichment

Copy `.env.example` to `.env.local` (gitignored, never committed):

```bash
cp .env.example .env.local
```

### 1. Optional Google Places Review Sync (Local Only)
Set `GOOGLE_PLACES_API_KEY` (with **Places API (New)** enabled in Google Cloud) in `.env.local` and run:

```bash
npm run db:enrich-reviews
```

The script fetches ratings and reviews locally, caches them in `src/data/reviewsCache.json`, and never exposes your API key to the browser or GitHub Pages.

### 2. Optional Supabase / PostgreSQL Backend
Run the SQL migrations in `supabase/migrations/` (`001_cotta_schema.sql`, `002_ratings_and_reviews.sql`, `003_pizzeria_history.sql`) followed by `supabase/seed.sql`, then set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` (and in GitHub Repository Variables for Pages deployments). Works with Supabase Cloud Free tier or self-hosted Supabase on a local server / mini PC.

---

## Deployment

Deployments to GitHub Pages are intentionally **manual** via the [Deploy to GitHub Pages](https://github.com/DaveJ91/cotta-napoli/actions/workflows/deploy.yml) workflow (`workflow_dispatch`). Triggering it builds `main` and publishes `dist/` to the `gh-pages` branch at:

**https://davej91.github.io/cotta-napoli/**

---

## Project Structure

```text
├── public/                 # 122 real Margherita photos, favicon, PWA manifest & service worker
├── scripts/                # Seed generator, Google Places sync, and CI guardrails
├── src/
│   ├── components/         # SwipeCard, PizzaInspectSheet, MatchesView, TasteView, BracketSheet
│   ├── data/               # 122 classified pizzas, verified pizzeria history, guide honors & review cache
│   └── lib/                # Store, Supabase/Firebase sync, analytics, Blind Mode redaction, tests
└── supabase/               # Relational Postgres schema migrations & generated seed SQL
```
