import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import { classifyArchetype, MIN_ARCHETYPE_SWIPES } from "../archetype";
import type { Swipe } from "../store";

function mk(pizzaId: string, decision: Swipe["decision"], opts: Partial<Swipe> = {}): Swipe {
  return {
    user: "u1",
    pizzaId,
    decision,
    dwellMs: opts.dwellMs ?? 2400,
    blindMode: opts.blindMode ?? true,
    createdAt: 1000,
    updatedAt: 1000,
  };
}

describe("classifyArchetype", () => {
  it("returns null before MIN_ARCHETYPE_SWIPES", () => {
    const swipes = PIZZAS.slice(0, MIN_ARCHETYPE_SWIPES - 1).map((p) => mk(p.id, "right"));
    expect(classifyArchetype(swipes)).toBeNull();
  });

  it("identifies The Clout Chaser when revealed yes-rate spikes over blind yes-rate", () => {
    const swipes = [
      ...PIZZAS.slice(0, 4).map((p) => mk(p.id, "left", { blindMode: true })),
      ...PIZZAS.slice(4, 8).map((p) => mk(p.id, "right", { blindMode: false })),
    ];
    const arch = classifyArchetype(swipes);
    expect(arch?.id).toBe("clout-chaser");
    expect(arch?.gesture).toContain("🤌");
  });

  it("identifies The AVPN Gatekeeper when pass rate is >= 68%", () => {
    const swipes = [
      ...PIZZAS.slice(0, 6).map((p) => mk(p.id, "left")),
      mk(PIZZAS[6].id, "right"),
    ];
    const arch = classifyArchetype(swipes);
    expect(arch?.id).toBe("avpn-gatekeeper");
  });

  it("identifies The Carbon Sommelier for heavy char lovers", () => {
    const heavy = PIZZAS.filter((p) => p.char === "Heavy char").slice(0, 4);
    const light = PIZZAS.filter((p) => p.char === "Light bake").slice(0, 3);
    const swipes = [
      ...heavy.map((p) => mk(p.id, "right")),
      ...light.map((p) => mk(p.id, "left")),
    ];
    const arch = classifyArchetype(swipes);
    expect(arch?.id).toBe("carbon-sommelier");
  });

  it("identifies The Canotto Chaser for tall rim devotees", () => {
    const tall = PIZZAS.filter((p) => p.crustHeight === "Tall canotto" && p.char !== "Heavy char").slice(0, 4);
    const thin = PIZZAS.filter((p) => p.crustHeight === "Thin rim" && p.char !== "Heavy char").slice(0, 3);
    const swipes = [
      ...tall.map((p) => mk(p.id, "right")),
      ...thin.map((p) => mk(p.id, "left")),
    ];
    const arch = classifyArchetype(swipes);
    expect(arch?.id).toBe("canotto-chaser");
  });
});
