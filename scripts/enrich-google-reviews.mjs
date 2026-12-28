// Fetches real Google Maps ratings & reviews (Google Places API New) and optional TripAdvisor ratings
// for every pizzeria in src/data/pizzas.ts, saving to src/data/reviewsCache.json and supabase/seed_reviews.sql.
// Usage: GOOGLE_PLACES_API_KEY=... npm run db:enrich-reviews
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

function loadDotEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
}

const root = resolve(".");
loadDotEnv(resolve(root, ".env.local"));
loadDotEnv(resolve(root, ".env"));

const googleKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || "";
const tripAdvisorKey = process.env.TRIPADVISOR_API_KEY || "";

if (!googleKey && !tripAdvisorKey) {
  console.error("Missing API key. Set GOOGLE_PLACES_API_KEY (and optionally TRIPADVISOR_API_KEY) in .env.local or env.");
  process.exit(1);
}

const pizzasSrc = readFileSync(resolve(root, "src/data/pizzas.ts"), "utf8");
const m = pizzasSrc.match(/export const PIZZAS: Pizza\[\] = (\[[\s\S]*?\n\]);/);
if (!m) throw new Error("Could not parse PIZZAS in src/data/pizzas.ts");
const pizzas = JSON.parse(m[1]);

const cachePath = resolve(root, "src/data/reviewsCache.json");
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};

function trimSnippet(raw, maxLen = 360) {
  const clean = String(raw).replace(/\u2014/g, " - ").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, "").replace(/[,;:\-\s]+$/, "");
  return (cut || clean.slice(0, maxLen).trim()) + "...";
}

const refreshAll = process.argv.includes("--refresh");

async function queryGoogleText(textQuery) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": googleKey,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.reviews",
    },
    body: JSON.stringify({
      textQuery,
      languageCode: "en",
      maxResultCount: 1,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Places HTTP ${res.status}: ${errText.slice(0, 1200)}`);
  }
  const data = await res.json();
  return data.places?.[0] ?? null;
}

async function fetchGooglePlace(pizza) {
  let place = await queryGoogleText(`${pizza.pizzeria}, ${pizza.address}`);
  if (!place || typeof place.rating !== "number") {
    place = await queryGoogleText(`${pizza.pizzeria}, Napoli, Italy`);
  }
  if (!place || typeof place.rating !== "number") return null;
  // Google Places API (New) returns up to 5 reviews per place. Keep all available reviews.
  const reviews = (place.reviews ?? [])
    .filter((r) => r?.text?.text)
    .slice(0, 5)
    .map((r) => ({
      author: String(r.authorAttribution?.displayName || "Google reviewer").replace(/\u2014/g, "-"),
      rating: Number(r.rating) || 5,
      relativeTime: r.relativePublishTimeDescription || "",
      text: trimSnippet(r.text.text, 360),
    }));
  return {
    rating: Number(place.rating),
    reviewCount: Number(place.userRatingCount) || 0,
    url: place.googleMapsUri || undefined,
    reviews,
  };
}

async function fetchTripAdvisor(pizza) {
  const searchUrl =
    "https://api.content.tripadvisor.com/api/v1/location/search?key=" +
    encodeURIComponent(tripAdvisorKey) +
    "&searchQuery=" +
    encodeURIComponent(`${pizza.pizzeria} Napoli`) +
    "&category=restaurants&language=en";
  const sRes = await fetch(searchUrl, { headers: { accept: "application/json" } });
  if (!sRes.ok) return null;
  const sData = await sRes.json();
  const locId = sData.data?.[0]?.location_id;
  if (!locId) return null;
  const dUrl =
    `https://api.content.tripadvisor.com/api/v1/location/${locId}/details?key=` +
    encodeURIComponent(tripAdvisorKey) +
    "&language=en";
  const dRes = await fetch(dUrl, { headers: { accept: "application/json" } });
  if (!dRes.ok) return null;
  const d = await dRes.json();
  if (!d.rating) return null;
  return {
    rating: Number(d.rating),
    reviewCount: d.num_reviews ? Number(d.num_reviews) : undefined,
    rankText: d.ranking_data?.ranking_string || undefined,
    url: d.web_url || undefined,
  };
}

const byPlaceKey = new Map();
let fetched = 0;
let skipped = 0;

for (const pizza of pizzas) {
  const placeKey = (pizza.pizzeria + "|" + pizza.address).toLowerCase();
  const existing = cache[pizza.id] ?? {};
  const needsGoogle = googleKey && (refreshAll || !existing.google || (existing.google.reviews?.length ?? 0) < 5);
  const needsTA = tripAdvisorKey && (refreshAll || !existing.tripAdvisor);
  if (!needsGoogle && !needsTA) {
    skipped += 1;
    continue;
  }

  // Reuse fetched data if another pizza belongs to the exact same pizzeria.
  if (byPlaceKey.has(placeKey)) {
    cache[pizza.id] = { ...existing, ...byPlaceKey.get(placeKey) };
    continue;
  }

  const next = { ...existing };
  try {
    if (needsGoogle) {
      const g = await fetchGooglePlace(pizza);
      if (g) next.google = g;
    }
    if (needsTA) {
      const ta = await fetchTripAdvisor(pizza);
      if (ta) next.tripAdvisor = ta;
    }
    cache[pizza.id] = next;
    byPlaceKey.set(placeKey, next);
    fetched += 1;
    writeFileSync(cachePath, JSON.stringify(cache, null, 2) + "\n", "utf8");
    console.log(`[${fetched}] ${pizza.pizzeria}: Google=${next.google?.rating ?? "-"} TA=${next.tripAdvisor?.rating ?? "-"}`);
    await new Promise((r) => setTimeout(r, 120));
  } catch (err) {
    console.warn(`Failed ${pizza.pizzeria}: ${err.message}`);
    if (/HTTP (401|403)/.test(err.message)) {
      console.error("Stopping early on auth/permission error. Check Places API (New) and key restrictions.");
      process.exit(1);
    }
  }
}

console.log(`Done. Enriched ${fetched} pizzerias (${skipped} already cached). Saved to src/data/reviewsCache.json.`);
