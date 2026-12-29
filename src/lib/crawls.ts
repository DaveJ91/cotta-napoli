import coordsRaw from "../data/coords.json";
import { intelFor } from "../data/reviews";
import type { RankedRow } from "./analysis";

const COORDS = coordsRaw as Record<string, { lat: number; lng: number }>;

export interface CrawlWalkStats {
  distanceKm: number;
  walkMinutes: number;
  espressos: number;
  waistband: string;
}

export interface CrawlZone {
  id: string;
  name: string;
  subtitle: string;
  rows: RankedRow[];
  avgGoogle: number | null;
  routeUrl: string;
  walk: CrawlWalkStats;
}

interface ZoneRule {
  id: string;
  name: string;
  subtitle: string;
  match: RegExp;
}

const ZONE_RULES: readonly ZoneRule[] = [
  {
    id: "centro-storico",
    name: "Centro Storico & Tribunali",
    subtitle: "Ancient Greek decumani & historic alleys",
    match: /centro storico|tribunali|santa chiara|portanova|pendino|carit|vittorio emanuele/i,
  },
  {
    id: "forcella-mercato",
    name: "Forcella, Mercato & Garibaldi",
    subtitle: "Old eastern gates & railway classics",
    match: /forcella|mercato|garibaldi|porta nolana|porta capuana|duchesca|nazionale|poggioreale/i,
  },
  {
    id: "sanita-materdei",
    name: "Rione Sanita & Materdei",
    subtitle: "Vibrant northern quarters & historic ovens",
    match: /sanit|materdei|vergini/i,
  },
  {
    id: "pignasecca-spagnoli",
    name: "Pignasecca & Quartieri Spagnoli",
    subtitle: "Open-air street market & Spanish Quarters",
    match: /pignasecca|montesanto|spagnoli/i,
  },
  {
    id: "chiaia-lungomare",
    name: "Chiaia, Mergellina & Seafront",
    subtitle: "Gulf promenade, Santa Lucia & Borgo Marinari",
    match: /chiaia|mergellina|santa lucia|lungomare|marinari|posillipo/i,
  },
  {
    id: "vomero",
    name: "Vomero & Colli Aminei",
    subtitle: "Hilltop funicular district & neighbourhood icons",
    match: /vomero|colli aminei/i,
  },
  {
    id: "fuorigrotta-bagnoli",
    name: "Fuorigrotta, Bagnoli & Soccavo",
    subtitle: "Western Naples contemporary & stadium legends",
    match: /fuorigrotta|bagnoli|soccavo/i,
  },
];

export function zoneForNeighbourhood(neighbourhood: string): { id: string; name: string; subtitle: string } {
  for (const rule of ZONE_RULES) {
    if (rule.match.test(neighbourhood)) {
      return { id: rule.id, name: rule.name, subtitle: rule.subtitle };
    }
  }
  return {
    id: "greater-napoli",
    name: "Greater Naples",
    subtitle: "Outer neighbourhood ovens worth the detour",
  };
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Estimates real Naples walking distance & carb-survival telemetry from verified GPS coordinates. */
export function estimateCrawlWalk(rows: readonly RankedRow[]): CrawlWalkStats {
  const pts = rows
    .slice(0, 6)
    .map((r) => COORDS[r.pizza.id])
    .filter((c): c is { lat: number; lng: number } => Boolean(c));
  let straightKm = 0;
  for (let i = 1; i < pts.length; i++) {
    straightKm += haversineKm(pts[i - 1], pts[i]);
  }
  // Naples street alleys average ~1.25x straight-line distance; ~4.4 km/h walking speed.
  const distanceKm = Number((straightKm * 1.25).toFixed(1));
  const walkMinutes = pts.length > 1 ? Math.max(3, Math.round((distanceKm / 4.4) * 60)) : 0;
  const stops = rows.length;
  const espressos = Math.max(1, Math.min(5, Math.ceil(stops * 0.75)));
  const waistband =
    stops >= 4
      ? "Elasticated mandatory"
      : stops === 3
        ? "Top button undone"
        : stops === 2
          ? "Comfortable stretch"
          : "Standard belt";
  return { distanceKm, walkMinutes, espressos, waistband };
}

export function buildWalkingRouteUrl(rows: readonly RankedRow[]): string {
  const stops = rows.slice(0, 6).map((r) => {
    const q =
      r.pizza.address && r.pizza.address !== "Napoli"
        ? r.pizza.pizzeria + ", " + r.pizza.address
        : r.pizza.pizzeria + ", Napoli";
    return encodeURIComponent(q);
  });
  if (stops.length === 0) return "https://www.google.com/maps/search/?api=1&query=Naples+pizza";
  if (stops.length === 1) return "https://www.google.com/maps/search/?api=1&query=" + stops[0];
  const origin = stops[0];
  const destination = stops[stops.length - 1];
  const waypoints = stops.slice(1, -1);
  return (
    "https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=" +
    origin +
    "&destination=" +
    destination +
    (waypoints.length ? "&waypoints=" + waypoints.join("%7C") : "")
  );
}

/** Groups matched pizzas into walkable Naples neighbourhood clusters with real GPS walking stats. */
export function buildCrawlZones(rows: readonly RankedRow[]): CrawlZone[] {
  const map = new Map<string, { id: string; name: string; subtitle: string; rows: RankedRow[] }>();
  const seenPizzerias = new Set<string>();

  for (const row of rows) {
    const dedupeKey = row.pizza.pizzeria.toLowerCase();
    if (seenPizzerias.has(dedupeKey)) continue;
    seenPizzerias.add(dedupeKey);

    const z = zoneForNeighbourhood(row.pizza.neighbourhood);
    const existing = map.get(z.id);
    if (existing) existing.rows.push(row);
    else map.set(z.id, { ...z, rows: [row] });
  }

  return [...map.values()]
    .map((z) => {
      const ratings = z.rows
        .map((r) => intelFor(r.pizza.id)?.google?.rating)
        .filter((n): n is number => typeof n === "number");
      const avgGoogle = ratings.length
        ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
        : null;
      return {
        ...z,
        avgGoogle,
        routeUrl: buildWalkingRouteUrl(z.rows),
        walk: estimateCrawlWalk(z.rows),
      };
    })
    .sort((a, b) => b.rows.length - a.rows.length || (b.avgGoogle ?? 0) - (a.avgGoogle ?? 0));
}
