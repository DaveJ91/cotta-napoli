# cotta.

**Certified Neapolitan Margherita Blind Swipe App**

> **Live App:** [https://davej91.github.io/cotta-napoli/](https://davej91.github.io/cotta-napoli/)

A blind Neapolitan Margherita swipe app for anyone planning a Naples pizza trip. Judge **94 audited Margherita pizzas** across **91 Naples pizzerias** purely by their crust, char, sauce-to-cheese balance, and dough personality before seeing the famous name above the door. Works immediately in your browser, or sign in with Google to sync across devices and match pizzas live with a partner or travel crew in a shared **Trip Room**.

---

## Highlights

- **Sign in with Google & Shareable Trip Rooms:** Start swiping immediately with local browser persistence (zero signup wall). Click **Sign in** to sync your swipes and Eaten-in-Napoli logs to your Google account via Firebase Auth + Firestore, or create a private **Trip Room** (`?room=XXXXXX`) to swipe the same deck with a partner or friend and rank mutual matches together.
- **Blind Mode with Frosted Spoiler Blur:** Judge every Margherita by eye first. In `Zoom + Bio`, real Google reviews and pizzeria histories automatically blur pizzeria names, founder surnames, streets, and neighbourhood clues until Blind Mode is toggled off or you inspect a match.
- **Zero Fabricated Specs:** Every card shows visually observed traits classified directly from all 94 audited baked Margherita photos:
  - **Style:** `Classic`, `Ruota di Carro`, `Canotto`, `Contemporary`
  - **Cornicione height:** `Thin rim`, `Medium puff`, `Tall canotto`
  - **Char & leopard spotting:** `Light bake`, `Balanced leopard`, `Heavy char`
  - **Centre balance:** `Saucy`, `Balanced`, `Cheesy & melty`
  - **Cheese look:** `Melted fior di latte`, `Chunky bufala`
- **Real Scores, Guide Honors & Verified Pizzeria History:**
  - Live Google ratings, review counts, and real customer reviews cached for all **91 pizzerias** via Google Places API (New) (fetched offline via script so no API key ever ships to the browser).
  - Verified **50 Top Pizza Italia**, **Gambero Rosso Tre Spicchi**, **Michelin Guide**, **AVPN**, and **UPSN Le Centenarie** honors.
  - Non-fiction **Pizzeria history** (founding years, owners/family lineages, and documented Naples stories) for 48 historic and notable pizzerias.
- **Smooth Swipe Physics, Comedy Engine & Basalto Dark Mode:** Velocity-aware off-screen throws with `AnimatePresence`, finger-pivot tilt, reaction bursts, legend/betrayal roasts, desktop keyboard shortcuts (`←` / `→` / `↑` / `Space` / `Z` / `B`), cryptographic random deck order per session, and Basalto Vesuviano dark mode.
- **Shortlist, Interactive Map, Pizza Crawls & 1v1 Bracket:** Rank matches, explore shortlisted pizzerias on an interactive Leaflet/OpenStreetMap Napoli map, generate walkable neighbourhood **Pizza Crawls** with Google Maps routes, settle ties with an interactive **1v1 Bracket**, log visited spots with trip ratings/notes, and export 1080x1920 Taste DNA Story cards, JSON, or CSV.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Framer Motion, Leaflet
- **Auth & Sync:** Firebase Authentication (Google OAuth) + Cloud Firestore (`cotta_users/{uid}/...` for solo sync, `cotta_rooms/{roomId}/...` for shared Trip Rooms) with automatic offline local persistence
- **Testing & Quality:** Vitest, ESLint 10, Oxlint, TypeScript `tsc -b`, and custom source guardrails (`scripts/check-guardrails.mjs`)
- **Hosting:** Static build deployed via GitHub Actions to GitHub Pages

---

## Firebase Auth & Firestore Setup

To enable Google Sign-In and cloud sync on your Firebase project:

1. In Firebase Console -> **Authentication -> Sign-in method**, enable **Google**.
2. In **Authentication -> Settings -> Authorized domains**, add `davej91.github.io` (and `127.0.0.1` / `localhost` for local development).
3. Deploy the security rules in `firestore.rules`:
   ```bash
   npx firebase-tools@latest deploy --only firestore:rules
   ```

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
| `npm run db:enrich-reviews` | Fetch live Google Places (New) ratings & reviews into `src/data/reviewsCache.json` |

---

## Deployment

Deployments to GitHub Pages are intentionally **manual** via the [Deploy to GitHub Pages](https://github.com/DaveJ91/cotta-napoli/actions/workflows/deploy.yml) workflow (`workflow_dispatch`). Triggering it builds `main` and publishes `dist/` to the `gh-pages` branch at:

**https://davej91.github.io/cotta-napoli/**
