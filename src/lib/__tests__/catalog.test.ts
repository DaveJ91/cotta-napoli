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
      style: "Ruota di Carro",
      crust_height: "Thin rim",
      char_level: "Balanced leopard",
      centre_balance: "Saucy",
      cheese_look: "Melted fior di latte",
      bio: "Short king",
      intent: "Dinner",
      prompt_label: "Looking for",
      prompt: "Someone willing to queue.",
      credit: "Napoli map gallery",
      essentials: ["Thin rim", "Balanced leopard", "Saucy"],
      anthem: "Brick oven crackle",
    });
    expect(pizza).not.toBeNull();
    expect(pizza?.pizzeria).toBe("L'Antica Pizzeria da Michele");
    expect(pizza?.style).toBe("Ruota di Carro");
    expect(pizza?.crustHeight).toBe("Thin rim");
    expect(pizza?.char).toBe("Balanced leopard");
    expect(pizza?.balance).toBe("Saucy");
    expect(pizza?.cheese).toBe("Melted fior di latte");
    expect(pizza?.promptLabel).toBe("Looking for");
    expect(pizza?.essentials).toEqual(["Thin rim", "Balanced leopard", "Saucy"]);
  });

  it("coerces unknown style and visual traits cleanly to safe defaults", () => {
    const pizza = mapPizzaCardRow({
      id: "custom-1",
      photo_url: "./photos/x.jpg",
      pizzeria: "New Spot",
      neighbourhood: "Vomero",
      address: "Via X, Napoli",
      style: "Experimental",
      crust_height: "Unknown",
      char_level: "Burnt",
      centre_balance: "Soggy",
      cheese_look: "Cheddar",
      bio: "Bio",
      intent: "Intent",
      prompt_label: "",
      prompt: "",
      credit: null,
      essentials: null,
      anthem: "Oven hum",
    });
    expect(pizza?.style).toBe("Classic");
    expect(pizza?.crustHeight).toBe("Medium puff");
    expect(pizza?.char).toBe("Balanced leopard");
    expect(pizza?.balance).toBe("Balanced");
    expect(pizza?.cheese).toBe("Melted fior di latte");
    expect(pizza?.promptLabel).toBe("Looking for");
    expect(pizza?.prompt).toBe("Bio");
    expect(pizza?.essentials).toEqual(["Medium puff", "Balanced leopard", "Balanced"]);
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
