# Changelog

All notable changes to **cotta.** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-12-29

First public production release of **cotta.** (`https://davej91.github.io/cotta-napoli/`): a blind Neapolitan Margherita swipe app covering **94 audited baked Margherita pizzas across 91 real Naples pizzerias**.

### Added

#### Blind Swipe Engine, Brand & Motion
- **Farina Tipo 00 & Basalto Vesuviano themes:** Warm porcelain light mode paired with volcanic dark mode, Terracotta Forno brand mark, smooth Framer Motion swipe physics, card-stack lift, and photo preloading ([#4](https://github.com/DaveJ91/cotta-napoli/pull/4), [#6](https://github.com/DaveJ91/cotta-napoli/pull/6), [#11](https://github.com/DaveJ91/cotta-napoli/pull/11)).
- **Italian hand gesture dock & anime SFX bursts:** Drag-reactive hand gesture chips (`🤚` Pass, `🔥` Must eat, `🤌` Eat it), manga-style swipe SFX callouts (`BONA! 🤌`, `485°C!! 🔥`, `BASTA! 🤚`, `È COTTA!! 🤌🔥`), particle bursts, and comedy reaction engine ([#13](https://github.com/DaveJ91/cotta-napoli/pull/13), [#20](https://github.com/DaveJ91/cotta-napoli/pull/20)).
- **Blind Mode with frosted spoiler blur:** Soft blurred text with inline Blind Mode toggle in `Zoom + Bio` that redacts pizzeria names, founder surnames, streets, and neighbourhood clues until revealed ([#8](https://github.com/DaveJ91/cotta-napoli/pull/8)).
- **Randomized deck order:** Fresh shuffled card sequence per session for every user ([#10](https://github.com/DaveJ91/cotta-napoli/pull/10)).
- **Continuous swiping:** Removed blocking match modal on swipe yes so users keep flowing through the deck uninterrupted ([#5](https://github.com/DaveJ91/cotta-napoli/pull/5)).

#### Google OAuth & Shareable Trip Rooms
- **Generic Solo Mode + Google Sign-In:** Removed all hardcoded user profiles; guests persist locally in `localStorage` with zero signup wall, and signed-in Google users sync across devices via Firebase Auth + Cloud Firestore ([#14](https://github.com/DaveJ91/cotta-napoli/pull/14), [#16](https://github.com/DaveJ91/cotta-napoli/pull/16)).
- **Private Trip Rooms (`?room=XXXXXX`):** Create or join a shared room to swipe the same deck with a travel partner, compare radar polygons, and rank mutual matches, plus `Dismiss invite` for signed-out visitors ([#16](https://github.com/DaveJ91/cotta-napoli/pull/16), [#22](https://github.com/DaveJ91/cotta-napoli/pull/22)).

#### Deep Taste Lab, Archetypes & Data Visualizations
- **Neapolitan Pizza Archetype engine:** 8 data-driven crust personas rendered on an animated anime-speedline card with tap-to-gesticulate `🤌` Italian exclamations and stamped onto the 1080x1920 Taste DNA Story Card ([#20](https://github.com/DaveJ91/cotta-napoli/pull/20)).
- **6-Axis Crust DNA Radar Chart:** Custom animated SVG radar chart with optional Trip Room partner polygon overlay ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Hype vs. Crust Lab:** Circular `98x98` SVG Hype-Proof Gauge plus Fame, Guide Plaques, Google Stars, and Oven Era breakdowns ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Swipe Psychology & Hangry Drift:** Dwell-time histogram and rolling yes-rate SVG sparkline ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Crime Scene & Sleeper Crushes:** Flags guide-acclaimed legends you cold-sliced blind with 1-tap `Forgive & rescue to Shortlist 🤌` ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Naples District Affinity & Napoli Pizza Passport:** Neighbourhood affinity leaderboard and tilted ink-stamp passport with `True Love` vs. `Biggest Catfish` reality check ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **1080x1920 Taste DNA Story Card:** Client-side canvas export ready for Instagram/WhatsApp stories ([#3](https://github.com/DaveJ91/cotta-napoli/pull/3), [#11](https://github.com/DaveJ91/cotta-napoli/pull/11), [#20](https://github.com/DaveJ91/cotta-napoli/pull/20)).

#### Trip Planning Tools
- **Hangry Emergency Picker (`🎰🤌`):** Decelerating slot machine roulette that picks tonight's pizzeria from your shortlist ([#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Walkable Pizza Crawls 2.0:** Curated neighbourhood routes + Shortlist Crawl with real GPS Haversine walking distances, walk times, carb survival telemetry, and live stop checkboxes ([#11](https://github.com/DaveJ91/cotta-napoli/pull/11), [#21](https://github.com/DaveJ91/cotta-napoli/pull/21)).
- **Interactive Napoli Map, 1v1 Bracket & Crust Filters:** Leaflet/OpenStreetMap map with Google Maps links only, head-to-head tiebreaker bracket, and trait filters ([#3](https://github.com/DaveJ91/cotta-napoli/pull/3), [#11](https://github.com/DaveJ91/cotta-napoli/pull/11), [#12](https://github.com/DaveJ91/cotta-napoli/pull/12)).

### Data & Truthfulness
- **Full photo & factual audit ([#17](https://github.com/DaveJ91/cotta-napoli/pull/17)):** Visually audited every catalog card and pruned 28 non-truthful, unbaked, white-pizza, non-Naples, or misattributed entries down to **94 audited baked Naples Margheritas across 91 pizzerias**.
- **Honest badges & traits:** Removed fabricated hydration/fermentation claims and blanket `AVPN Verified` / `Wood-fired` stamps; badges display only for verified guide members.
- **Live Google reviews & verified history:** Cached 5 real pizza-first Google reviews and live scores for every pizzeria via offline Places API (New) script, plus verified non-fiction pizzeria histories and direct Google Reviews links ([#6](https://github.com/DaveJ91/cotta-napoli/pull/6), [#7](https://github.com/DaveJ91/cotta-napoli/pull/7), [#9](https://github.com/DaveJ91/cotta-napoli/pull/9), [#17](https://github.com/DaveJ91/cotta-napoli/pull/17)).
- **Automated catalog integrity suite:** Enforces Greater Naples GPS bounds, real street addresses, unique Google Place CIDs, and review coverage in CI ([#15](https://github.com/DaveJ91/cotta-napoli/pull/15), [#17](https://github.com/DaveJ91/cotta-napoli/pull/17)).

### Fixed & Polished
- **UI/UX polish across 375px, 390px, and 1280px viewports ([#18](https://github.com/DaveJ91/cotta-napoli/pull/18), [#22](https://github.com/DaveJ91/cotta-napoli/pull/22)):** Pill padding, single-row filter strip, opaque Framer Motion sheets with zero bleed-through, non-clipping Swipe Log table, side-by-side mobile 1v1 Bracket, focused 0-swipe onboarding, `Start swiping ->` empty-state CTAs, and blurred mouse-clicked toolbar toggles so `Space` always opens `Zoom + Bio`.
- **Persistence & swipe-cap hardening ([#14](https://github.com/DaveJ91/cotta-napoli/pull/14), [#15](https://github.com/DaveJ91/cotta-napoli/pull/15)):** Eliminated silent infinite deck loops and enforced synchronous swipe limits cleanly across guest and signed-in sessions.

### Security & Infrastructure
- **Hardened Cloud Firestore Security Rules ([#16](https://github.com/DaveJ91/cotta-napoli/pull/16)):** Owner-scoped `cotta_users/{uid}` rules and authenticated Trip Room member rules deployed to Firebase.
- **Production tech review & bundle optimization ([#19](https://github.com/DaveJ91/cotta-napoli/pull/19)):** Zero ESLint warnings (`--max-warnings=0`), zero Oxlint warnings, 42/42 Vitest tests passing, dynamic lazy-loading for optional `@supabase/supabase-js` (saving ~218 KB on initial load), split Firebase chunks, React `ErrorBoundary`, custom `1200x630` Open Graph card, and `cotta-shell-v4` PWA service worker cache ([#22](https://github.com/DaveJ91/cotta-napoli/pull/22)).

---

[1.0.0]: https://github.com/DaveJ91/cotta-napoli/releases/tag/v1.0.0
