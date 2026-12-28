import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import { crustZoomReaction, evaluateSwipeReaction, peekBlindReaction, stampsFor, undoReaction } from "../reactions";

const byId = Object.fromEntries(PIZZAS.map((p) => [p.id, p]));

describe("comedy reaction engine", () => {
  it("roasts anyone who swipes yes on Crazy Pizza", () => {
    const res = evaluateSwipeReaction({
      pizza: byId["crazy-pizza-margherita"],
      decision: "right",
      blind: true,
      guest: false,
      partner: "ale",
      passStreak: 0,
      yesStreak: 1,
      swipeCount: 1,
    });
    expect(res?.tone).toBe("trap");
    expect(res?.line).toContain("AVPN");
  });

  it("roasts blind-passing on Da Michele", () => {
    const res = evaluateSwipeReaction({
      pizza: byId["michele-margherita"],
      decision: "left",
      blind: true,
      guest: true,
      partner: "ale",
      passStreak: 1,
      yesStreak: 0,
      swipeCount: 2,
    });
    expect(res?.tone).toBe("legend");
    expect(res?.line).toContain("Julia Roberts");
  });

  it("fires partner betrayal alert when passing on partner's Must Eat", () => {
    const res = evaluateSwipeReaction({
      pizza: byId["starita-margherita"],
      decision: "left",
      blind: true,
      guest: false,
      partner: "ale",
      partnerSwipe: {
        user: "ale",
        pizzaId: "starita-margherita",
        decision: "up",
        dwellMs: 2000,
        blindMode: true,
        createdAt: 1,
        updatedAt: 1,
      },
      passStreak: 1,
      yesStreak: 0,
      swipeCount: 3,
    });
    expect(res?.tone).toBe("betrayal");
    expect(res?.line).toContain("Ale");
  });

  it("escalates undo, peek, zoom, and 5-streak reactions cleanly", () => {
    expect(undoReaction(1)).toContain("1 AM");
    expect(undoReaction(3)).toContain("Undo #3");
    expect(peekBlindReaction("michele-margherita")).toContain("Michelin");
    expect(crustZoomReaction(0)).toContain("CSI: Forcella");
    expect(stampsFor("michele-margherita").right.length).toBeGreaterThan(2);

    const streak = evaluateSwipeReaction({
      pizza: byId["acunzo-margherita"],
      decision: "left",
      blind: false,
      guest: true,
      partner: "ale",
      passStreak: 5,
      yesStreak: 0,
      swipeCount: 5,
    });
    expect(streak?.tone).toBe("streak");
    expect(streak?.line).toContain("Spaccanapoli");
  });
});
