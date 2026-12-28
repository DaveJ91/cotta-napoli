import { describe, expect, it } from "vitest";
import { redactPlainText, redactSegments } from "../redact";

describe("Blind-Mode review and history redaction", () => {
  const pizza = {
    pizzeria: "L'Antica Pizzeria da Michele",
    neighbourhood: "Forcella",
  };

  it("redacts pizzeria name, distinctive surname, and neighbourhood in Blind Mode", () => {
    const review = "Best pizza at Da Michele in Forcella! Honestly Michele never misses, worth the queue.";
    const redacted = redactPlainText(review, pizza, true);
    expect(redacted).not.toContain("Michele");
    expect(redacted).not.toContain("Forcella");
    expect(redacted).toContain("[REDACTED]");
    expect(redacted).toContain("Best pizza");
    expect(redacted).toContain("worth the queue.");
  });

  it("handles accent differences (e.g. Kalo vs Kalò, Sanita vs Sanità)", () => {
    const kalo = { pizzeria: "50 Kalò", neighbourhood: "Mergellina" };
    const text = "50 Kalo in Mergellina has unreal dough, Kalo is easily top 5.";
    const redacted = redactPlainText(text, kalo, true);
    expect(redacted).not.toMatch(/kalo/i);
    expect(redacted).not.toMatch(/mergellina/i);
  });

  it("leaves text completely unredacted when Blind Mode is off", () => {
    const review = "Da Michele in Forcella is legendary.";
    expect(redactPlainText(review, pizza, false)).toBe(review);
    expect(redactSegments(review, pizza, false)).toEqual([{ text: review, redacted: false }]);
  });

  it("redacts extra founder surnames and story clues in Blind Mode", () => {
    const text = "Michele Condurro opened in 1906 and Julia Roberts filmed Eat Pray Love here.";
    const redacted = redactPlainText(text, pizza, true, ["Condurro", "Eat Pray Love", "Julia Roberts"]);
    expect(redacted).toContain("[REDACTED]");
    expect(redacted).not.toContain("Condurro");
    expect(redacted).not.toContain("Eat Pray Love");
    expect(redacted).not.toContain("Julia Roberts");
    expect(redactPlainText(text, pizza, false, ["Condurro", "Eat Pray Love"])).toBe(text);
  });
});
