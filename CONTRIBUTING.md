# Contributing to cotta.

Thanks for helping make **cotta.** the most honest, fun Neapolitan Margherita swipe app on the web!

## Quick Start

```bash
git clone https://github.com/DaveJ91/cotta-napoli.git
cd cotta-napoli
npm install
npm run dev
```

Before opening a pull request, run the full check and build suite:

```bash
npm run check && npm run build
```

This runs ESLint (`--max-warnings=0`), Oxlint, TypeScript `tsc -b`, all Vitest unit + catalog integrity tests, source guardrails (`scripts/check-guardrails.mjs`), and a production Vite build.

---

## Core Standards

### 1. Truthfulness First (Zero-BS Catalog Rule)
If you add or update a Naples pizzeria in `src/data/pizzas.ts`, `src/data/histories.ts`, or `src/data/guides.ts`:
- **Baked Margherita only:** The photo must clearly show a baked Neapolitan Margherita (no raw dough, white pizzas, bakery trays, chef portraits, or distant storefront shots).
- **Greater Naples only:** Coordinates must fall within Greater Naples bounds (enforced automatically by `src/lib/__tests__/catalogIntegrity.test.ts`).
- **Real street address & unique Google Place CID:** No generic `"Napoli"` placeholders.
- **No fabricated dough specs:** Never invent hydration percentages, fermentation hours, or oven temperatures unless verified from an authoritative source.
- **Verified honors only:** Only attach `50 Top Pizza`, `Gambero Rosso`, `Michelin`, `AVPN`, or `UPSN Le Centenarie` badges when verified for that exact location.

### 2. Source Copy & Typography Guardrails
`scripts/check-guardrails.mjs` runs in CI and fails the build if:
- Any em dash (`\u2014`) appears in `src/`, `index.html`, or `public/`.
- The `Inter` font is loaded anywhere in HTML, CSS, or TypeScript.

### 3. Secrets Hygiene
- Never commit `.env.local` or any API keys (`GOOGLE_PLACES_API_KEY`, service keys, or tokens).
- Google Places review enrichment (`npm run db:enrich-reviews`) runs locally/offline into `src/data/reviewsCache.json` so no API key is ever bundled into the browser app.

### 4. Security Rules
- Any change to `firestore.rules` must preserve owner-scoped `cotta_users/{uid}` isolation and authenticated Trip Room boundaries. Never weaken existing rules to `allow read, write: if true`.

---

## Pull Request Workflow

1. Fork or create a feature branch from `main` (e.g. `feat/my-improvement` or `fix/pizzeria-address`).
2. Keep commits focused and include tests for new analytics, filtering, or catalog logic.
3. Verify responsive layouts in both **Farina Tipo 00** (light) and **Basalto Vesuviano** (dark) modes across mobile (`375px` / `390px`) and desktop (`1280px`).
4. Run `npm run check && npm run build` and make sure every check passes with zero warnings.
5. Open a PR using the repository PR template!
