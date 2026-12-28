import { describe, expect, it } from "vitest";
import { DEFAULT_QUIPS } from "../../data/quips";
import { buildQuipBank, mapPizzaCardRow } from "../catalog";

describe("mapPizzaCardRow", () => {
  it("maps valid Postgres v_pizza_cards rows into Pizza objects", () => {
    const pizza = mapPizzaCardRow({
      id: "michele-margherita",
      photo_url: "./photos/michele-margherita.jpg",
      pizzeria: "L'Antica Pizzeria da Michele",
      neighbourhood: "Forcella",
      address: "Via Cesare Sersale 1, Napoli",
      style: "Classic",
      age: 24,
      bio: "Short king",
      intent: "Dinner",
      prompt_label: "Looking for",
      prompt: "Someone willing to queue.",
      credit: "Napoli map gallery",
      essentials: ["28cm", "460°C"],
      anthem: "Brick oven crackle",
    });
    expect(pizza).not.toBeNull();
    expect(pizza?.pizzeria).toBe("L'Antica Pizzeria da Michele");
    expect(pizza?.promptLabel).toBe("Looking for");
    expect(pizza?.essentials).toEqual(["28cm", "460°C"]);
  });

  it("coerces unknown style/age cleanly to safe defaults", () => {
    const pizza = mapPizzaCardRow({
      id: "custom-1",
      photo_url: "./photos/x.jpg",
      pizzeria: "New Spot",
      neighbourhood: "Vomero",
      address: "Via X, Napoli",
      style: "Experimental",
      age: 99,
      bio: "Bio",
      intent: "Intent",
      prompt_label: "",
      prompt: "",
      credit: null,
      essentials: null,
      anthem: "Oven hum",
    });
    expect(pizza?.style).toBe("Classic");
    expect(pizza?.age).toBe(24);
    expect(pizza?.promptLabel).toBe("Looking for");
    expect(pizza?.prompt).toBe("Bio");
    expect(pizza?.essentials).toEqual([]);
  });
});

describe("buildQuipBank", () => {
  it("overrides populated categories from Postgres while keeping defaults for missing ones", () => {
    const bank = buildQuipBank([
      { category: "oven", body: "Fresh from Postgres at 485°C." },
      { category: "gold_copy", body: "Custom Gold copy from DB." },
      { category: "report_reason", body: "Suspiciously round." },
    ]);
    expect(bank.oven).toEqual(["Fresh from Postgres at 485°C."]);
    expect(bank.goldCopy).toBe("Custom Gold copy from DB.");
    expect(bank.reportReasons).toEqual(["Suspiciously round."]);
    expect(bank.fastSwipe).toEqual(DEFAULT_QUIPS.fastSwipe);
    expect(bank.openingLines).toEqual(DEFAULT_QUIPS.openingLines);
  });
});
