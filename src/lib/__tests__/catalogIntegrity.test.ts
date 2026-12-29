import { describe, expect, it } from "vitest";
import coordsRaw from "../../data/coords.json";
import { PIZZERIA_HISTORY } from "../../data/history";
import { PIZZAS } from "../../data/pizzas";
import { GUIDE_AWARDS } from "../../data/reviews";
import reviewsCacheRaw from "../../data/reviewsCache.json";

describe("catalog & asset integrity", () => {
  const pizzaIds = new Set(PIZZAS.map((p) => p.id));

  it("has unique pizza IDs, real street addresses, observed visual traits, and zero fabricated specs", () => {
    expect(pizzaIds.size).toBe(PIZZAS.length);
    for (const pizza of PIZZAS) {
      expect(pizza.photo.startsWith("./photos/"), `Unexpected photo path for ${pizza.id}`).toBe(true);
      expect(pizza.address.trim().toLowerCase(), `Generic address for ${pizza.id}`).not.toBe("napoli");
      expect(pizza.address.trim().length, `Too-short address for ${pizza.id}`).toBeGreaterThanOrEqual(10);
      expect(pizza.bio, `Fabricated hydration claim in ${pizza.id}`).not.toMatch(/\b\d+\s*%?\s*hydration\b/i);
      expect(pizza.bio, `Fabricated cm measurement in ${pizza.id}`).not.toMatch(/\b\d+(\.\d+)?\s*cm\b/i);
      expect(pizza.essentials.length).toBeGreaterThanOrEqual(3);
      expect(pizza.crustHeight).toBeTruthy();
      expect(pizza.char).toBeTruthy();
      expect(pizza.balance).toBeTruthy();
      expect(pizza.cheese).toBeTruthy();
    }
  });

  it("has Greater Naples GPS coords, unique Google Place CIDs per pizzeria, and zero orphan keys", () => {
    const coords = coordsRaw as Record<string, { lat: number; lng: number }>;
    const reviews = reviewsCacheRaw as Record<
      string,
      { google?: { rating: number; url?: string; reviews: unknown[] } }
    >;

    const cidToPizzerias = new Map<string, Set<string>>();

    for (const pizza of PIZZAS) {
      const c = coords[pizza.id];
      expect(c, `Missing coords for ${pizza.id}`).toBeDefined();
      expect(c.lat, `Lat out of Naples range for ${pizza.id}`).toBeGreaterThanOrEqual(40.78);
      expect(c.lat, `Lat out of Naples range for ${pizza.id}`).toBeLessThanOrEqual(40.93);
      expect(c.lng, `Lng out of Naples range for ${pizza.id}`).toBeGreaterThanOrEqual(14.13);
      expect(c.lng, `Lng out of Naples range for ${pizza.id}`).toBeLessThanOrEqual(14.37);

      const g = reviews[pizza.id]?.google;
      expect(g?.rating, `Missing Google rating for ${pizza.id}`).toBeGreaterThan(0);
      expect(g?.reviews?.length ?? 0, `Too few reviews for ${pizza.id}`).toBeGreaterThanOrEqual(4);

      const cid = g?.url?.match(/cid=(\d+)/)?.[1];
      if (cid) {
        if (!cidToPizzerias.has(cid)) cidToPizzerias.set(cid, new Set());
        cidToPizzerias.get(cid)!.add(pizza.pizzeria);
      }
    }

    for (const [cid, names] of cidToPizzerias.entries()) {
      expect(names.size, `Duplicate Google CID ${cid} across: ${[...names].join(", ")}`).toBe(1);
    }

    for (const id of Object.keys(coords)) expect(pizzaIds.has(id), `Orphan coords key: ${id}`).toBe(true);
    for (const id of Object.keys(reviews)) expect(pizzaIds.has(id), `Orphan reviews key: ${id}`).toBe(true);
    for (const id of Object.keys(PIZZERIA_HISTORY)) expect(pizzaIds.has(id), `Orphan history key: ${id}`).toBe(true);
    for (const id of Object.keys(GUIDE_AWARDS)) expect(pizzaIds.has(id), `Orphan guide key: ${id}`).toBe(true);
  });
});
