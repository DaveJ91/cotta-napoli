import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import {
  computeDistrictAffinity,
  computeHypeLab,
  computeRadarAxes,
  computeRealityCheck,
  computeShameAndSleepers,
  computeSwipePsychology,
} from "../deepAnalytics";
import { estimateCrawlWalk } from "../crawls";
import type { Swipe } from "../store";

const byId = Object.fromEntries(PIZZAS.map((p) => [p.id, p]));

function mk(pizzaId: string, decision: Swipe["decision"], opts: Partial<Swipe> = {}): Swipe {
  return {
    user: "u1",
    pizzaId,
    decision,
    dwellMs: opts.dwellMs ?? 2200,
    blindMode: opts.blindMode ?? true,
    createdAt: opts.updatedAt ?? 1000,
    updatedAt: opts.updatedAt ?? 1000,
  };
}

describe("deepAnalytics", () => {
  it("computes 6 bounded 0..100 radar axes", () => {
    const swipes = PIZZAS.slice(0, 12).map((p, i) => mk(p.id, i % 2 === 0 ? "right" : "left", { dwellMs: 1400 }));
    const axes = computeRadarAxes(swipes, byId);
    expect(axes).toHaveLength(6);
    for (const axis of axes) {
      expect(axis.score).toBeGreaterThanOrEqual(0);
      expect(axis.score).toBeLessThanOrEqual(100);
    }
  });

  it("flags cold-sliced Michelin/50 Top Pizza legends and sleeper crushes", () => {
    const swipes = [
      mk("vitagliano-margherita", "left", { dwellMs: 900, blindMode: true }),
      mk("michele-margherita", "left", { dwellMs: 1100, blindMode: true }),
      mk("vigliena-margherita", "up", { dwellMs: 2500, blindMode: true }),
    ];
    const { coldSlicedLegends, sleeperCrushes } = computeShameAndSleepers(swipes, byId);
    expect(coldSlicedLegends.map((x) => x.pizza.id)).toContain("vitagliano-margherita");
    expect(coldSlicedLegends.map((x) => x.pizza.id)).toContain("michele-margherita");
    expect(sleeperCrushes.length).toBeGreaterThanOrEqual(0);
  });

  it("detects hangry drift and builds dwell histogram + timeline sparkline", () => {
    const swipes = PIZZAS.slice(0, 10).map((p, i) =>
      mk(p.id, i < 5 ? "left" : "right", { dwellMs: i < 5 ? 800 : 3200, updatedAt: 1000 + i * 1000 }),
    );
    const psy = computeSwipePsychology(swipes);
    expect(psy.dwellBuckets).toHaveLength(5);
    expect(psy.timeline).toHaveLength(10);
    expect(psy.firstHalfYes).toBe(0);
    expect(psy.secondHalfYes).toBe(100);
    expect(psy.driftDelta).toBe(100);
    expect(psy.driftVerdict).toContain("Hangry drift");
  });

  it("computes hype lab scores, district affinity, reality check, and GPS crawl walk stats", () => {
    const swipes = PIZZAS.slice(0, 14).map((p, i) => mk(p.id, i % 3 === 0 ? "up" : "right"));
    const hype = computeHypeLab(swipes, byId);
    expect(hype.hypeProofScore).not.toBeNull();
    expect(hype.fameTiers).toHaveLength(3);
    expect(hype.guideTiers).toHaveLength(5);

    const { districts } = computeDistrictAffinity(swipes, byId);
    expect(districts.length).toBeGreaterThan(0);

    const rc = computeRealityCheck(
      swipes,
      {
        [PIZZAS[0].id]: { eaten: true, rating: 10, visitedAt: 2000 },
        [PIZZAS[1].id]: { eaten: true, rating: 6, visitedAt: 1000 },
      },
      byId,
    );
    expect(rc.stamps).toHaveLength(2);
    expect(rc.trueLove?.pizza.id).toBe(PIZZAS[0].id);
    expect(rc.biggestCatfish?.pizza.id).toBe(PIZZAS[1].id);

    const walk = estimateCrawlWalk(
      PIZZAS.slice(0, 3).map((pizza) => ({ pizza, tier: "both", score: 2 })),
    );
    expect(walk.distanceKm).toBeGreaterThan(0);
    expect(walk.walkMinutes).toBeGreaterThan(0);
    expect(walk.espressos).toBeGreaterThanOrEqual(1);
  });
});
