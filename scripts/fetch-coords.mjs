// Fetches exact verified GPS coordinates (lat, lng) for every pizzeria in src/data/pizzas.ts
// using Google Places API (New) Text Search Pro (`places.id,places.location` -> 5,000 free/month).
// Saves to src/data/coords.json (keyed by pizzaId).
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
if (!googleKey) {
  console.error("Missing GOOGLE_PLACES_API_KEY in .env.local or env.");
  process.exit(1);
}

const pizzasSrc = readFileSync(resolve(root, "src/data/pizzas.ts"), "utf8");
const match = pizzasSrc.match(/export const PIZZAS: Pizza\[\] = (\[[\s\S]*?\n\]);/);
if (!match) throw new Error("Could not parse PIZZAS in src/data/pizzas.ts");
const pizzas = JSON.parse(match[1]);

const outPath = resolve(root, "src/data/coords.json");
const coords = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : {};

async function queryLocation(textQuery) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": googleKey,
      "X-Goog-FieldMask": "places.id,places.location",
    },
    body: JSON.stringify({
      textQuery,
      locationBias: {
        circle: {
          center: { latitude: 40.8518, longitude: 14.2681 },
          radius: 15000,
        },
      },
      maxResultCount: 1,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Places HTTP ${res.status}: ${errText.slice(0, 600)}`);
  }
  const data = await res.json();
  const loc = data.places?.[0]?.location;
  if (!loc || typeof loc.latitude !== "number" || typeof loc.longitude !== "number") return null;
  // Sanity-check that result is in the greater Naples metro area.
  if (loc.latitude < 40.7 || loc.latitude > 41.0 || loc.longitude < 14.0 || loc.longitude > 14.5) return null;
  return { lat: Number(loc.latitude.toFixed(6)), lng: Number(loc.longitude.toFixed(6)) };
}

const byPlaceKey = new Map();
let fetched = 0;

for (const pizza of pizzas) {
  const placeKey = (pizza.pizzeria + "|" + pizza.address).toLowerCase();
  if (coords[pizza.id]) continue;
  if (byPlaceKey.has(placeKey)) {
    coords[pizza.id] = byPlaceKey.get(placeKey);
    continue;
  }
  try {
    let loc = await queryLocation(`${pizza.pizzeria}, ${pizza.address}`);
    if (!loc) loc = await queryLocation(`${pizza.pizzeria}, Napoli, Italy`);
    if (loc) {
      coords[pizza.id] = loc;
      byPlaceKey.set(placeKey, loc);
    }
    fetched += 1;
    if (fetched % 20 === 0) console.log(`[${fetched}] geocoded...`);
  } catch (err) {
    console.error(`Failed ${pizza.pizzeria}:`, err.message);
    if (String(err.message).includes("HTTP 403") || String(err.message).includes("HTTP 401")) {
      process.exit(1);
    }
  }
  await new Promise((r) => setTimeout(r, 90));
}

writeFileSync(outPath, JSON.stringify(coords, null, 2) + "\n", "utf8");
console.log(`Done. Saved ${Object.keys(coords).length}/${pizzas.length} coordinates to src/data/coords.json.`);
