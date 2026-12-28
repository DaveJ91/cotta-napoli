import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import {
  blindVerdict,
  compareUsers,
  compatibility,
  rankMatches,
  soloAnalytics,
  toCsv,
  userSwipes,
  type Participant,
} from "../analysis";
import { swipeKey, type Swipe, type SwipeMap, type UserId } from "../store";

const ME: Participant = { id: "uid_alex", label: "Alex" };
const PARTNER: Participant = { id: "uid_sam", label: "Sam" };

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
  it("places double must-eat, super match, both yes, and one-sided in the right tiers for two room members", () => {
    const [p1, p2, p3, p4, p5] = PIZZAS;
    const swipes: SwipeMap = {};
    addSwipe(swipes, ME.id, p1.id, "up");
    addSwipe(swipes, PARTNER.id, p1.id, "up");

    addSwipe(swipes, ME.id, p2.id, "up");
    addSwipe(swipes, PARTNER.id, p2.id, "right");

    addSwipe(swipes, ME.id, p3.id, "right");
    addSwipe(swipes, PARTNER.id, p3.id, "right");

    addSwipe(swipes, ME.id, p4.id, "right");
    addSwipe(swipes, PARTNER.id, p4.id, "left");

    addSwipe(swipes, ME.id, p5.id, "left");
    addSwipe(swipes, PARTNER.id, p5.id, "left");

    const ranked = rankMatches(swipes, ME.id, PARTNER.id);
    expect(ranked.double.map((r) => r.pizza.id)).toEqual([p1.id]);
    expect(ranked.super.map((r) => r.pizza.id)).toEqual([p2.id]);
    expect(ranked.both.map((r) => r.pizza.id)).toEqual([p3.id]);
    expect(ranked.onesided.map((r) => r.pizza.id)).toEqual([p4.id]);

    const compat = compatibility(swipes, ME.id, PARTNER.id);
    expect(compat).toEqual({ bothSeen: 5, agree: 4, pct: 80 });
  });

  it("ranks solo swipes cleanly when no partner is present", () => {
    const [p1, p2, p3] = PIZZAS;
    const swipes: SwipeMap = {};
    addSwipe(swipes, ME.id, p1.id, "up");
    addSwipe(swipes, ME.id, p2.id, "right");
    addSwipe(swipes, ME.id, p3.id, "left");

    const ranked = rankMatches(swipes, ME.id, null);
    expect(ranked.super.map((r) => r.pizza.id)).toEqual([p1.id]);
    expect(ranked.both.map((r) => r.pizza.id)).toEqual([p2.id]);
    expect(ranked.double).toEqual([]);
    expect(ranked.onesided).toEqual([]);
  });
});

describe("soloAnalytics & compareUsers", () => {
  it("computes blind vs revealed delta, streaks, and disagreements", () => {
    const [p1, p2, p3] = PIZZAS;
    const swipes: SwipeMap = {};
    addSwipe(swipes, ME.id, p1.id, "left", { blindMode: true, dwellMs: 900, updatedAt: 1000 });
    addSwipe(swipes, ME.id, p2.id, "right", { blindMode: false, dwellMs: 3000, updatedAt: 2000 });
    addSwipe(swipes, ME.id, p3.id, "up", { blindMode: false, dwellMs: 6000, updatedAt: 3000 });

    addSwipe(swipes, PARTNER.id, p1.id, "right", { blindMode: true, dwellMs: 1200, updatedAt: 1000 });
    addSwipe(swipes, PARTNER.id, p2.id, "left", { blindMode: true, dwellMs: 1500, updatedAt: 2000 });

    const myStats = soloAnalytics(userSwipes(swipes, ME.id));
    expect(myStats.count).toBe(3);
    expect(myStats.yesCount).toBe(2);
    expect(myStats.mustCount).toBe(1);
    expect(myStats.longestYesRun).toBe(2);
    expect(myStats.blindYesRate).toBe(0);
    expect(myStats.revealedYesRate).toBe(100);
    expect(myStats.crustHeights.map((r) => r.label)).toEqual(["Thin rim", "Medium puff", "Tall canotto"]);
    expect(myStats.charLevels.map((r) => r.label)).toEqual(["Light bake", "Balanced leopard", "Heavy char"]);
    expect(myStats.balances.map((r) => r.label)).toEqual(["Saucy", "Balanced", "Cheesy & melty"]);
    expect(myStats.crustHeights.reduce((sum, r) => sum + r.seen, 0)).toBe(3);
    expect(blindVerdict(myStats)).toContain("jumps 100 points");

    const cmp = compareUsers(swipes, ME, PARTNER);
    expect(cmp.disagreements).toHaveLength(2);
    expect(cmp.me.label).toBe("Alex");
    expect(cmp.partner.label).toBe("Sam");
  });
});

describe("toCsv", () => {
  it("includes participant labels, eaten-in-Napoli metadata, and escapes commas and quotes", () => {
    const p = PIZZAS[0];
    const swipes: SwipeMap = {};
    addSwipe(swipes, ME.id, p.id, "up");
    const csv = toCsv(
      swipes,
      {
        [p.id]: { eaten: true, rating: 10, note: 'Incredible, "leopard" char', visitedAt: 1_700_000_000_000 },
      },
      { [ME.id]: ME.label },
    );
    expect(csv).toContain("eatenInNapoli,tripRating,tripNote");
    expect(csv).toContain("Alex,");
    expect(csv).toContain('yes,10,"Incredible, ""leopard"" char"');
  });
});
