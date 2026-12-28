import { describe, expect, it } from "vitest";
import { LIKE_LIMIT, LIKE_WINDOW_MS, fmtCountdown, likePacing } from "../pacing";
import type { Swipe } from "../store";

function mkSwipe(pizzaId: string, decision: Swipe["decision"], updatedAt: number): Swipe {
  return {
    user: "user1",
    pizzaId,
    decision,
    dwellMs: 1200,
    blindMode: true,
    createdAt: updatedAt,
    updatedAt,
  };
}

describe("likePacing", () => {
  const now = 1_700_000_000_000;

  it("ignores passes and counts only right/up swipes inside the 12h window", () => {
    const swipes: Swipe[] = [
      mkSwipe("p1", "left", now - 1000),
      mkSwipe("p2", "right", now - 5000),
      mkSwipe("p3", "up", now - 10_000),
      mkSwipe("p4", "right", now - LIKE_WINDOW_MS - 1),
    ];
    const p = likePacing(swipes, now);
    expect(p.used).toBe(2);
    expect(p.remaining).toBe(LIKE_LIMIT - 2);
    expect(p.locked).toBe(false);
    expect(p.unlockAt).toBeNull();
    expect(p.nextExpiryAt).toBe(now - 10_000 + LIKE_WINDOW_MS);
  });

  it("locks at LIKE_LIMIT and computes unlockAt from the oldest of the 10 active likes", () => {
    const swipes: Swipe[] = Array.from({ length: LIKE_LIMIT }, (_, i) =>
      mkSwipe("p" + i, i === 0 ? "up" : "right", now - (LIKE_LIMIT - i) * 60_000),
    );
    const p = likePacing(swipes, now);
    expect(p.locked).toBe(true);
    expect(p.remaining).toBe(0);
    expect(p.unlockAt).toBe(now - LIKE_LIMIT * 60_000 + LIKE_WINDOW_MS);
  });

  it("unlocks once the oldest active like ages past 12 hours", () => {
    const swipes: Swipe[] = Array.from({ length: LIKE_LIMIT }, (_, i) =>
      mkSwipe("p" + i, "right", now - (LIKE_LIMIT - i) * 60_000),
    );
    const afterUnlock = now - LIKE_LIMIT * 60_000 + LIKE_WINDOW_MS;
    const p = likePacing(swipes, afterUnlock);
    expect(p.locked).toBe(false);
    expect(p.remaining).toBe(1);
  });
});

describe("fmtCountdown", () => {
  it("formats hours, minutes, and seconds with leading zeros", () => {
    expect(fmtCountdown(0)).toBe("00:00:00");
    expect(fmtCountdown(-5000)).toBe("00:00:00");
    expect(fmtCountdown(3_661_000)).toBe("01:01:01");
    expect(fmtCountdown(59_100)).toBe("00:01:00");
  });
});
