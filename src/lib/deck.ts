import type { MargheritaStyle, Pizza } from "../data/pizzas";

export type DeckFilter = "all" | MargheritaStyle | "partner";

export const DECK_FILTERS: { id: DeckFilter; label: string }[] = [
  { id: "all", label: "All styles" },
  { id: "partner", label: "Partner liked" },
  { id: "Classic", label: "Classic" },
  { id: "Ruota di Carro", label: "Ruota di Carro" },
  { id: "Canotto", label: "Canotto" },
  { id: "Contemporary", label: "Contemporary" },
];

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generates a cryptographically strong random seed string for per-session deck ordering. */
export function randomShuffleSeed(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    return buf[0].toString(36) + "-" + buf[1].toString(36);
  }
  return Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
}

/** Deterministic Fisher-Yates shuffle that does not mutate the input array. */
export function seededShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const out = items.slice();
  const rand = mulberry32(hashSeed(seedKey));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export interface BuildDeckOptions {
  pizzas: readonly Pizza[];
  seenIds: readonly string[];
  filter: DeckFilter;
  seedKey: string;
  partnerYesIds?: ReadonlySet<string>;
}

/**
 * Shuffles the full catalog deterministically by seedKey first so swipes and undos
 * never reorder remaining cards, then applies the active filter and removes seen cards.
 */
export function buildDeck({ pizzas, seenIds, filter, seedKey, partnerYesIds }: BuildDeckOptions): Pizza[] {
  const ordered = seededShuffle(pizzas, seedKey);
  const filtered = ordered.filter((p) => {
    if (filter === "all") return true;
    if (filter === "partner") return !!partnerYesIds?.has(p.id);
    return p.style === filter;
  });
  const seen = new Set(seenIds);
  const remaining = filtered.filter((p) => !seen.has(p.id));
  if (remaining.length > 0) return remaining;
  // Loop automatically only for the unfiltered main deck; narrow filters show a clear empty state.
  return filter === "all" ? filtered : [];
}
