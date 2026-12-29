# cotta.

**Certified Neapolitan Margherita Blind Swipe App**

> **Live App:** [https://davej91.github.io/cotta-napoli/](https://davej91.github.io/cotta-napoli/)

A blind Neapolitan Margherita swipe app for anyone planning a Naples pizza trip. Judge **94 audited baked Margherita pizzas** across **91 real Naples pizzerias** purely by their crust, char, sauce-to-cheese balance, and dough personality before seeing the famous name above the door. Works immediately in your browser with zero signup wall, or sign in with Google to sync across devices and match pizzas live with a partner or friend in a shared **Trip Room**.

---

## Highlights

- **Sign in with Google & Shareable Trip Rooms:** Start swiping immediately with local browser persistence. Click **Sign in** to sync your swipes and Eaten-in-Napoli logs to your Google account via Firebase Auth + Firestore, or create a private **Trip Room** (`?room=XXXXXX`) to swipe the same deck together, compare radar polygons, and rank mutual matches.
- **Blind Mode with Frosted Spoiler Blur:** Judge every Margherita by eye first. In `Zoom + Bio`, real Google reviews and pizzeria histories automatically blur pizzeria names, founder surnames, streets, and neighbourhood clues until Blind Mode is toggled off or you inspect a match.
- **Zero Fabricated Specs — 100% Audited Catalog:** Every card shows visually observed traits verified directly from all 94 baked Margherita photos (`Style`, `Cornicione height`, `Char & leopard spotting`, `Centre balance`, `Cheese look`), backed by CI integrity tests enforcing Greater Naples GPS bounds, real street addresses, and unique Google Place CIDs.
- **Real Scores, Guide Honors & Verified Pizzeria History:**
  - Live Google ratings, review counts, and real pizza-first customer reviews cached for all **91 pizzerias** via Google Places API (New) (fetched offline via script so no API key ever ships to the browser).
  - Verified **50 Top Pizza Italia**, **Gambero Rosso Tre Spicchi**, **Michelin Guide**, **AVPN**, and **UPSN Le Centenarie** honors.
  - Non-fiction **Pizzeria history** (founding years, family lineages, and documented Naples stories) for 48 historic and notable pizzerias.
- **Neapolitan Pizza Archetype, Italian Gesture Dock & Anime SFX Bursts:** Drag-reactive Italian hand gesture chips (`🤚` Pass, `🔥` Must eat, `🤌` Eat it), manga-style swipe SFX callouts (`BONA! 🤌`, `485°C!! 🔥`, `BASTA! 🤚`), and an animated **8-Archetype Crust Persona** card stamped onto your **1080×1920 Taste DNA Story Card**.
- **Deep Taste Lab (Custom SVG Visualizations):**
  - **6-Axis Crust DNA Radar Chart** (with partner overlay in Trip Rooms)
  - **Hype vs. Crust Lab** (circular **Hype-Proof Gauge** + Fame / Guide Plaques / Google Stars / Oven Era breakdown)
  - **Swipe Psychology & Hangry Drift** (Dwell-Time Histogram + rolling yes-rate SVG Sparkline)
  - **Crime Scene & Sleeper Crushes** (acclaimed legends you cold-sliced blind with 1-tap `Forgive & rescue 🤌`)
  - **Naples District Affinity** & **Napoli Pizza Passport** (vintage ink-stamp seals + `True Love` / `Biggest Catfish` reality check)
- **Shortlist, Hangry Roulette, Interactive Map, Walkable Crawls 2.0 & 1v1 Bracket:** Spin the **Hangry Emergency Picker** (`🎰🤌 We're starving, pick one!`), explore matches on an interactive Leaflet/OpenStreetMap Napoli map, customize walkable neighbourhood **Pizza Crawls** with real GPS walking distances + carb survival telemetry, settle ties in a **1v1 Bracket**, and switch anytime between **Farina Tipo 00** light mode and **Basalto Vesuviano** dark mode.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Framer Motion, Leaflet, Custom SVG Data Visualizations
- **Auth & Sync:** Firebase Authentication (Google OAuth) + Cloud Firestore (`cotta_users/{uid}/...` solo sync, `cotta_rooms/{roomId}/...` shared Trip Rooms) with automatic offline local persistence
- **Testing & Quality:** Vitest (`42` tests), ESLint 10 (`--max-warnings=0`), Oxlint, TypeScript `tsc -b`, and source guardrails (`scripts/check-guardrails.mjs`)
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
| `npm run check` | Run ESLint (`--max-warnings=0`), Oxlint, `tsc -b`, Vitest, and guardrail checks |
| `npm test` | Run Vitest unit test suite |
| `npm run lint` | Run Oxlint across `src/` |
| `npm run db:enrich-reviews` | Fetch live Google Places (New) ratings & reviews into `src/data/reviewsCache.json` |

---

## Deployment

Deployments to GitHub Pages are intentionally **manual** via the [Deploy to GitHub Pages](https://github.com/DaveJ91/cotta-napoli/actions/workflows/deploy.yml) workflow (`workflow_dispatch`). Triggering it builds `main` and publishes `dist/` to the `gh-pages` branch at:

**https://davej91.github.io/cotta-napoli/**
