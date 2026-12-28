import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import { blindVerdict, compareUsers, compatibility, rankMatches, soloAnalytics, toCsv, userSwipes } from "../analysis";
import { swipeKey, type Swipe, type SwipeMap, type UserId } from "../store";

function addSwipe(
  map: SwipeMap,
  user: UserId,
  pizzaId: string,
  decision: Swipe["decision"],
  opts: Partial<Pick<Swipe, "dwellMs" | "blindMode" | "updatedAt">> = {},
) {
  const ts = opts.updatedAt ?? 1_700_000_000_000;
  map[swipeKey(user, pizzaId)] = {
    user,
    pizzaId,
    decision,
    dwellMs: opts.dwellMs ?? 2000,
    blindMode: opts.blindMode ?? true,
    createdAt: ts,
    updatedAt: ts,
  };
}

describe("rankMatches & compatibility", () => {
  it("places double must-eat, super match, both yes, and one-sided in the right tiers", () => {
    const [p1, p2, p3, p4, p5] = PIZZAS;
    const swipes: SwipeMap = {};
    addSwipe(swipes, "david", p1.id, "up");
    addSwipe(swipes, "ale", p1.id, "up");

    addSwipe(swipes, "david", p2.id, "up");
    addSwipe(swipes, "ale", p2.id, "right");

    addSwipe(swipes, "david", p3.id, "right");
    addSwipe(swipes, "ale", p3.id, "right");

    addSwipe(swipes, "david", p4.id, "right");
    addSwipe(swipes, "ale", p4.id, "left");

    addSwipe(swipes, "david", p5.id, "left");
    addSwipe(swipes, "ale", p5.id, "left");

    const ranked = rankMatches(swipes);
    expect(ranked.double.map((r) => r.pizza.id)).toEqual([p1.id]);
    expect(ranked.super.map((r) => r.pizza.id)).toEqual([p2.id]);
    expect(ranked.both.map((r) => r.pizza.id)).toEqual([p3.id]);
    expect(ranked.onesided.map((r) => r.pizza.id)).toEqual([p4.id]);

    const compat = compatibility(swipes);
    expect(compat).toEqual({ bothSeen: 5, agree: 4, pct: 80 });
  });
});

describe("soloAnalytics & compareUsers", () => {
  it("computes blind vs revealed delta, streaks, and disagreements", () => {
    const [p1, p2, p3] = PIZZAS;
    const swipes: SwipeMap = {};
    addSwipe(swipes, "david", p1.id, "left", { blindMode: true, dwellMs: 900, updatedAt: 1000 });
    addSwipe(swipes, "david", p2.id, "right", { blindMode: false, dwellMs: 3000, updatedAt: 2000 });
    addSwipe(swipes, "david", p3.id, "up", { blindMode: false, dwellMs: 6000, updatedAt: 3000 });

    addSwipe(swipes, "ale", p1.id, "right", { blindMode: true, dwellMs: 1200, updatedAt: 1000 });
    addSwipe(swipes, "ale", p2.id, "left", { blindMode: true, dwellMs: 1500, updatedAt: 2000 });

    const dStats = soloAnalytics(userSwipes(swipes, "david"));
    expect(dStats.count).toBe(3);
    expect(dStats.yesCount).toBe(2);
    expect(dStats.mustCount).toBe(1);
    expect(dStats.longestYesRun).toBe(2);
    expect(dStats.blindYesRate).toBe(0);
    expect(dStats.revealedYesRate).toBe(100);
    expect(dStats.crustHeights.map((r) => r.label)).toEqual(["Thin rim", "Medium puff", "Tall canotto"]);
    expect(dStats.charLevels.map((r) => r.label)).toEqual(["Light bake", "Balanced leopard", "Heavy char"]);
    expect(dStats.balances.map((r) => r.label)).toEqual(["Saucy", "Balanced", "Cheesy & melty"]);
    expect(dStats.crustHeights.reduce((sum, r) => sum + r.seen, 0)).toBe(3);
    expect(blindVerdict(dStats)).toContain("jumps 100 points");

    const cmp = compareUsers(swipes);
    expect(cmp.disagreements).toHaveLength(2);
  });
});

describe("toCsv", () => {
  it("includes eaten-in-Napoli metadata and escapes commas and quotes", () => {
    const p = PIZZAS[0];
    const swipes: SwipeMap = {};
    addSwipe(swipes, "david", p.id, "up");
    const csv = toCsv(swipes, {
      [p.id]: { eaten: true, rating: 10, note: 'Incredible, "leopard" char', visitedAt: 1_700_000_000_000 },
    });
    expect(csv).toContain("eatenInNapoli,tripRating,tripNote");
    expect(csv).toContain('yes,10,"Incredible, ""leopard"" char"');
  });
});
