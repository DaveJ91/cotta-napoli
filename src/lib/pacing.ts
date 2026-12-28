import type { Swipe } from "./store";

export const MUST_EAT_LIMIT = 3;
export const LIKE_LIMIT = 10;
export const LIKE_WINDOW_MS = 12 * 60 * 60 * 1000;

export interface LikePacing {
  used: number;
  remaining: number;
  locked: boolean;
  unlockAt: number | null;
  /** Timestamp when the oldest active like in the window expires, if any. */
  nextExpiryAt: number | null;
}

/**
 * Daily like pacing, derived from the swipe records themselves.
 * A like is a current right swipe or Super Like. Likes from the last 12 hours count.
 * With 10 or more in that window, likes lock until enough of them age past 12 hours
 * for the count to drop below 10 (the oldest of the 10 most recent likes, plus 12 hours).
 * Because it reads synced swipes, it follows the user across devices, and Reset all data lifts it.
 */
export function likePacing(list: Swipe[], now: number): LikePacing {
  const times = list
    .filter((s) => s.decision === "right" || s.decision === "up")
    .map((s) => s.updatedAt || s.createdAt)
    .filter((t) => now - t < LIKE_WINDOW_MS)
    .sort((a, b) => a - b);
  const locked = times.length >= LIKE_LIMIT;
  const unlockAt = locked ? times[times.length - LIKE_LIMIT] + LIKE_WINDOW_MS : null;
  const nextExpiryAt = times.length > 0 ? times[0] + LIKE_WINDOW_MS : null;
  return {
    used: times.length,
    remaining: Math.max(0, LIKE_LIMIT - times.length),
    locked,
    unlockAt,
    nextExpiryAt,
  };
}

export function fmtCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hh = String(Math.floor(total / 3600)).padStart(2, "0");
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return hh + ":" + mm + ":" + ss;
}
