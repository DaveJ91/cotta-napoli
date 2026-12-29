<div align="center">

![cotta. Certified Neapolitan Margherita Blind Swipe App](public/og-card.png)

# cotta.

**Judge 94 real Naples Margherita pizzas purely by their crust, char, and sauce before seeing the famous name above the door.**

[![Live App](https://img.shields.io/badge/Live%20App-davej91.github.io%2Fcotta--napoli-c83e2b?style=for-the-badge)](https://davej91.github.io/cotta-napoli/)
[![CI](https://github.com/DaveJ91/cotta-napoli/actions/workflows/ci.yml/badge.svg)](https://github.com/DaveJ91/cotta-napoli/actions/workflows/ci.yml)
[![Release](https://img.shields.io/badge/release-v1.0.0-1f6f54?style=flat-square)](https://github.com/DaveJ91/cotta-napoli/releases)
[![Catalog](https://img.shields.io/badge/catalog-94%20Margheritas%20%C2%B7%2091%20Pizzerias-2b2724?style=flat-square)](#-truthfulness--zero-bs-catalog)
[![License: MIT](https://img.shields.io/badge/License-MIT-d9822b?style=flat-square)](LICENSE)

[Play Live](https://davej91.github.io/cotta-napoli/) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Report a Bug](https://github.com/DaveJ91/cotta-napoli/issues/new?template=bug_report.md) · [Suggest a Pizzeria Fix](https://github.com/DaveJ91/cotta-napoli/issues/new?template=pizzeria_correction.md)

</div>

---

## Why cotta.?

Every Naples pizza list turns into a hype contest. **cotta.** strips away the queue, the Instagram reel, and the century-old surname so you swipe on **94 audited baked Margherita pizzas across 91 real Naples pizzerias** by eye alone.

Start swiping immediately in your browser with zero signup wall, or sign in with Google to sync across devices and spin up a live **Trip Room** (`?room=XXXXXX`) to match pizzas with your travel partner.

---

## What's Inside

### Blind Swipe Deck & Frosted Spoilers
- **Pure blind judging:** Randomized deck order per session for every user. Toggle **Blind Mode** anytime in the top bar or inline inside `Zoom + Bio`.
- **Frosted spoiler blur:** In Blind Mode, real Google reviews and pizzeria histories automatically blur pizzeria names, founder surnames, streets, and neighbourhood clues until revealed.
- **Italian hand gesture dock & anime SFX bursts:** Drag-reactive gesture chips (`🤚` Pass, `🔥` Must eat, `🤌` Eat it) paired with manga-style reaction bursts (`BONA! 🤌`, `485°C!! 🔥`, `BASTA! 🤚`, `È COTTA!! 🤌🔥`) and a smart comedy quip engine.

### Google OAuth & Shareable Trip Rooms
- **Zero-friction solo mode:** Guest swipes, preferences, and **Eaten in Napoli** logs persist locally in `localStorage` right away.
- **Google Sign-In:** Sync your swipes and passport stamps across phone and laptop via Firebase Auth + Cloud Firestore.
- **Private Trip Rooms:** Generate a 6-character invite link (`?room=XXXXXX`) to swipe the same deck with a friend or partner, compare Crust DNA polygons side by side, and rank mutual matches.

### Deep Taste Lab & Pizza Archetypes
- **Official Neapolitan Pizza Archetype:** Unlock one of 8 crust personas (*Il Purista di Spaccanapoli*, *Il Cacciatore di Canotti*, *Il Piromane del Leopardo*, *L'Anti-Hype Snob*, and more) on an animated speedline card with tap-to-gesticulate `🤌` Italian exclamations.
- **6-Axis Crust DNA Radar Chart:** Live animated SVG radar tracking *Canotto Puff*, *Leopard Char*, *Traditional*, *Sauce Bias*, *Fior di Latte*, and *Underdog Bias* (with partner polygon overlay in Trip Rooms).
- **Hype vs. Crust Lab:** Circular **Hype-Proof Gauge** plus interactive tabs comparing your blind yes-rate against **Fame**, **Guide Plaques**, **Google Stars**, and **Oven Era**.
- **Swipe Psychology & Hangry Drift:** Dwell-time histogram and rolling yes-rate sparkline showing whether you get pickier or hungrier as the deck goes on.
- **Crime Scene & Sleeper Crushes:** Spot Michelin, Gambero Rosso, or 50 Top Pizza legends you cold-sliced blind, with 1-tap `Forgive & rescue to Shortlist 🤌`.
- **Naples District Affinity & Napoli Pizza Passport:** Discover which *quartiere* owns your palate, stamp every pizzeria you eat in real life, and see your **True Love** vs. **Biggest Catfish**.
- **1080x1920 Taste DNA Story Card:** Export a high-resolution vertical story graphic stamped with your archetype, stats, and top picks.

### Shortlist, Hangry Roulette, Crawls 2.0, Map & Bracket
- **Hangry Emergency Picker (`🎰🤌`):** Decelerating slot machine that picks tonight's pizzeria from your shortlist when nobody can decide.
- **Walkable Pizza Crawls 2.0:** Curated neighbourhood crawls (Centro Storico, Quartieri Spagnoli, Vomero, Chiaia & Mergellina, Sanità, Fuorigrotta, and your own Shortlist Crawl) with real GPS Haversine walking distances, estimated walk time, carb survival telemetry, and live stop checkboxes.
- **Interactive Napoli Map:** Leaflet + OpenStreetMap map pinning all matches with direct **Google Maps** links.
- **1v1 Bracket:** Settle ties between your top shortlisted pizzas head to head.
- **Dual Themes:** Switch anytime between **Farina Tipo 00** (warm porcelain light mode) and **Basalto Vesuviano** (volcanic dark mode).

---

## Truthfulness & Zero-BS Catalog

No made-up dough specs. Every card in `cotta.` is backed by a documented photo and factual audit:

- **Visually observed traits only:** `Style`, `Cornicione height`, `Char & leopard spotting`, `Centre balance`, and `Cheese look` are derived directly from the baked Margherita photo. No fabricated hydration percentages or fermentation hours.
- **Real Google Places reviews & scores:** Live Google ratings, review counts, and 5 pizza-first reviews cached across all **91 pizzerias** via Google Places API (New), fetched offline by script so no API key ships to the browser.
- **Verified Italian guide honors:** **50 Top Pizza Italia**, **Gambero Rosso Tre Spicchi**, **Michelin Guide**, **AVPN**, and **UPSN Le Centenarie** badges appear only for verified members.
- **Non-fiction pizzeria histories:** Documented founding years, family lineages, and Naples stories across 48 historic and notable pizzerias.
- **Automated CI integrity tests:** `src/lib/__tests__/catalogIntegrity.test.ts` enforces Greater Naples GPS bounds, real street addresses, unique Google Place CIDs, and 5 reviews per pizzeria on every push.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` | Pass (`🤚`) |
| `→` | Eat it (`🤌`) |
| `↑` | Must eat (`🔥`) |
| `Space` | Open **Zoom + Bio** for current pizza |
| `Z` | Undo last swipe |
| `Esc` | Close active sheet or modal |

---

## Tech Stack

- **UI & Motion:** React 19, TypeScript, Vite 8, Framer Motion, custom zero-dependency SVG visualizations
- **Maps:** Leaflet + OpenStreetMap
- **Auth & Realtime Sync:** Firebase Authentication (Google OAuth) + Cloud Firestore (`cotta_users/{uid}/...` & `cotta_rooms/{roomId}/...`) with offline `localStorage` fallback
- **Optional SQL Backend:** Lazy-loaded `@supabase/supabase-js` schema & seed generator (`supabase/schema.sql`, `scripts/generate-supabase-seed.mjs`)
- **Quality & Guardrails:** Vitest (`42` tests across 12 suites), ESLint 10 (`--max-warnings=0`), Oxlint, TypeScript `tsc -b`, and custom source guardrails (`scripts/check-guardrails.mjs`)
- **PWA:** Web App Manifest + Service Worker (`public/sw.js`) for offline shell & photo caching

---

## Project Structure

```text
cotta-napoli/
├── .github/                  # CI workflow, manual GitHub Pages deploy, issue & PR templates
├── public/                   # PWA manifest, service worker, OG social card, audited pizza photos
├── scripts/                  # Guardrail checks, Google Places enrichment, Supabase seed generator
├── supabase/                 # Optional relational PostgreSQL schema
├── src/
│   ├── components/           # SwipeCard, InspectSheet, TasteView, TasteVisuals, MatchesView,
│   │                         # ArchetypeCard, RouletteSheet, BracketView, MapView, AccountRoomSheet
│   ├── data/                 # Audited pizzas catalog, reviews cache, histories, Italian guide honors
│   └── lib/                  # Auth, Trip Rooms, Firestore/local stores, deepAnalytics, archetype,
│                             # crawls, shareCard canvas export, reactions, Vitest test suites
├── firestore.rules           # Owner-scoped & Trip Room-scoped Cloud Firestore Security Rules
├── CHANGELOG.md              # Full release history
├── CONTRIBUTING.md           # Contribution & truthfulness guidelines
└── LICENSE                   # MIT License
```

---

## Local Development

```bash
git clone https://github.com/DaveJ91/cotta-napoli.git
cd cotta-napoli
npm install
npm run dev
```

Copy `.env.example` to `.env.local` if you want to run the offline Google Places review enrichment script (`GOOGLE_PLACES_API_KEY`) or connect an optional Supabase backend. The web app itself runs out of the box with zero environment variables required.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Typecheck (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run check` | Run ESLint (`--max-warnings=0`), Oxlint, `tsc -b`, Vitest, and guardrail checks |
| `npm test` | Run Vitest unit & catalog integrity test suite |
| `npm run lint` | Run Oxlint across `src/` |
| `npm run db:enrich-reviews` | Fetch live Google Places (New) ratings & reviews into `src/data/reviewsCache.json` |
| `npm run db:seed:generate` | Generate SQL seed data for optional Supabase Postgres setup |

---

## Deployment

Deployments to GitHub Pages are intentionally **manual** via the [Deploy to GitHub Pages](https://github.com/DaveJ91/cotta-napoli/actions/workflows/deploy.yml) workflow (`workflow_dispatch`). Triggering it runs typecheck + build on `main` and publishes `dist/` to `gh-pages`:

**https://davej91.github.io/cotta-napoli/**

---

## Contributing & License

Contributions, bug reports, and Naples pizzeria fact checks are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR, and check [CHANGELOG.md](CHANGELOG.md) to see what shipped in each milestone.

Released under the [MIT License](LICENSE).
