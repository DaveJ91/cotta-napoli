import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import { buildDeck, randomShuffleSeed, seededShuffle } from "../deck";

describe("seededShuffle & randomShuffleSeed", () => {
  it("is deterministic for the same seed and differs across seeds", () => {
    const a1 = seededShuffle(PIZZAS, "david:0:0").map((p) => p.id);
    const a2 = seededShuffle(PIZZAS, "david:0:0").map((p) => p.id);
    const b = seededShuffle(PIZZAS, "ale:0:0").map((p) => p.id);

    expect(a1).toEqual(a2);
    expect(a1).not.toEqual(b);
    expect(a1).toHaveLength(PIZZAS.length);
  });

  it("generates distinct random seeds for independent sessions", () => {
    const seeds = new Set(Array.from({ length: 12 }, () => randomShuffleSeed()));
    expect(seeds.size).toBe(12);
  });
});

describe("buildDeck", () => {
  it("keeps remaining order stable as cards are marked seen", () => {
    const full = buildDeck({ pizzas: PIZZAS, seenIds: [], filter: "all", seedKey: "david:0:1" });
    const afterOne = buildDeck({
      pizzas: PIZZAS,
      seenIds: [full[0].id],
      filter: "all",
      seedKey: "david:0:1",
    });
    expect(afterOne.map((p) => p.id)).toEqual(full.slice(1).map((p) => p.id));
  });

  it("filters by Margherita style and returns empty once all matching cards are seen", () => {
    const canotto = buildDeck({ pizzas: PIZZAS, seenIds: [], filter: "Canotto", seedKey: "david:0:0" });
    expect(canotto.length).toBeGreaterThan(0);
    expect(canotto.every((p) => p.style === "Canotto")).toBe(true);

    const exhausted = buildDeck({
      pizzas: PIZZAS,
      seenIds: canotto.map((p) => p.id),
      filter: "Canotto",
      seedKey: "david:0:0",
    });
    expect(exhausted).toEqual([]);
  });

  it("supports partner-liked catch-up queue without leaking non-liked cards", () => {
    const partnerYes = new Set([PIZZAS[0].id, PIZZAS[3].id]);
    const queue = buildDeck({
      pizzas: PIZZAS,
      seenIds: [PIZZAS[0].id],
      filter: "partner",
      seedKey: "ale:0:0",
      partnerYesIds: partnerYes,
    });
    expect(queue.map((p) => p.id)).toEqual([PIZZAS[3].id]);
  });

  it("loops automatically only on the unfiltered deck when all cards are seen", () => {
    const looped = buildDeck({
      pizzas: PIZZAS,
      seenIds: PIZZAS.map((p) => p.id),
      filter: "all",
      seedKey: "david:0:0",
    });
    expect(looped).toHaveLength(PIZZAS.length);
  });
});
