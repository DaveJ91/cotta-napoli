import { describe, expect, it } from "vitest";
import { generateRoomCode, isValidRoomCode, normalizeRoomCode } from "../rooms";

describe("Trip Room code utilities", () => {
  it("generates valid 6-character unambiguous uppercase codes", () => {
    const codes = Array.from({ length: 20 }, () => generateRoomCode());
    for (const c of codes) {
      expect(c).toHaveLength(6);
      expect(isValidRoomCode(c)).toBe(true);
      expect(c).not.toMatch(/[01IO]/);
    }
    expect(new Set(codes).size).toBeGreaterThan(15);
  });

  it("normalizes user-typed codes and validates length/charset", () => {
    expect(normalizeRoomCode(" forno-7 ")).toBe("FORNO7");
    expect(isValidRoomCode(normalizeRoomCode("forno-7"))).toBe(true);
    expect(isValidRoomCode("AB12")).toBe(false);
    expect(isValidRoomCode("invalid!")).toBe(false);
  });
});
