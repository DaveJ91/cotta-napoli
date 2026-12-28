import { intelFor } from "../data/reviews";
import type { RankedRow } from "./analysis";

export interface CrawlZone {
  id: string;
  name: string;
  subtitle: string;
  rows: RankedRow[];
  avgGoogle: number | null;
  routeUrl: string;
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

function zoneForNeighbourhood(neighbourhood: string): { id: string; name: string; subtitle: string } {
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

export function buildWalkingRouteUrl(rows: readonly RankedRow[]): string {
  const stops = rows.slice(0, 6).map((r) => {
    const q = r.pizza.address && r.pizza.address !== "Napoli" ? r.pizza.pizzeria + ", " + r.pizza.address : r.pizza.pizzeria + ", Napoli";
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

/** Groups matched pizzas into walkable Naples neighbourhood clusters with walking route links. */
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
      };
    })
    .sort((a, b) => b.rows.length - a.rows.length || (b.avgGoogle ?? 0) - (a.avgGoogle ?? 0));
}
