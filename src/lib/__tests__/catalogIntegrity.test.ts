import { describe, expect, it } from "vitest";
import coordsRaw from "../../data/coords.json";
import { PIZZERIA_HISTORY } from "../../data/history";
import { PIZZAS } from "../../data/pizzas";
import { GUIDE_AWARDS } from "../../data/reviews";
import reviewsCacheRaw from "../../data/reviewsCache.json";

describe("catalog & asset integrity", () => {
  const pizzaIds = new Set(PIZZAS.map((p) => p.id));

  it("has unique pizza IDs, valid photo paths, and observed visual traits for every pizza", () => {
    expect(pizzaIds.size).toBe(PIZZAS.length);
    for (const pizza of PIZZAS) {
      expect(pizza.photo.startsWith("./photos/"), `Unexpected photo path for ${pizza.id}`).toBe(true);
      expect(pizza.essentials.length).toBeGreaterThanOrEqual(3);
      expect(pizza.crustHeight).toBeTruthy();
      expect(pizza.char).toBeTruthy();
      expect(pizza.balance).toBeTruthy();
      expect(pizza.cheese).toBeTruthy();
    }
  });

  it("has verified GPS coordinates and cached Google ratings for 100% of pizzas with zero orphan keys", () => {
    const coords = coordsRaw as Record<string, { lat: number; lng: number }>;
    const reviews = reviewsCacheRaw as Record<string, { google?: { rating: number; reviews: unknown[] } }>;

    for (const pizza of PIZZAS) {
      expect(coords[pizza.id], `Missing coords for ${pizza.id}`).toBeDefined();
      expect(reviews[pizza.id]?.google?.rating, `Missing Google rating for ${pizza.id}`).toBeGreaterThan(0);
      expect(reviews[pizza.id]?.google?.reviews?.length ?? 0).toBeGreaterThanOrEqual(4);
    }

    for (const id of Object.keys(coords)) expect(pizzaIds.has(id), `Orphan coords key: ${id}`).toBe(true);
    for (const id of Object.keys(reviews)) expect(pizzaIds.has(id), `Orphan reviews key: ${id}`).toBe(true);
    for (const id of Object.keys(PIZZERIA_HISTORY)) expect(pizzaIds.has(id), `Orphan history key: ${id}`).toBe(true);
    for (const id of Object.keys(GUIDE_AWARDS)) expect(pizzaIds.has(id), `Orphan guide key: ${id}`).toBe(true);
  });
});
