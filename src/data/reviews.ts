import reviewsCacheRaw from "./reviewsCache.json";

export interface GoogleReview {
  author: string;
  rating: number;
  relativeTime: string;
  text: string;
}

export interface GuideAwards {
  /** e.g. "50 Top Pizza Italia #2" or "50 Top Pizza Italia" */
  top50Pizza?: string;
  /** Gambero Rosso Pizzerie d'Italia Spicchi (1 to 3) */
  gamberoRosso?: 1 | 2 | 3;
  /** Listed in Michelin Guide Italia */
  michelinGuide?: boolean;
}

export interface PizzeriaReviewCacheEntry {
  google?: {
    rating: number;
    reviewCount: number;
    url?: string;
    reviews: GoogleReview[];
  };
  tripAdvisor?: {
    rating: number;
    reviewCount?: number;
    rankText?: string;
    url?: string;
  };
}

export interface PizzeriaIntel extends PizzeriaReviewCacheEntry {
  guides?: GuideAwards;
}

/**
 * Verified public Naples pizza guide honors (keyed by pizzaId).
 * Google & TripAdvisor ratings/reviews are populated separately from live APIs
 * into src/data/reviewsCache.json via `npm run db:enrich-reviews`.
 */
export const GUIDE_AWARDS: Record<string, GuideAwards> = {
  "vitagliano-margherita": { top50Pizza: "50 Top Pizza Italia #2" },
  "kalo-margherita": { top50Pizza: "50 Top Pizza Italia Top 10", gamberoRosso: 3 },
  "salvo-margherita": { top50Pizza: "50 Top Pizza Italia" },
  "salvo-margherita-basilico": { top50Pizza: "50 Top Pizza Italia" },
  "concettina-margherita": { top50Pizza: "50 Top Pizza Italia", gamberoRosso: 3, michelinGuide: true },
  "concettina-oliva-margherita": { top50Pizza: "50 Top Pizza Italia", gamberoRosso: 3, michelinGuide: true },
  "la-notizia-margherita": { gamberoRosso: 3, michelinGuide: true },
  "michele-margherita": { michelinGuide: true },
  "sorbillo-margherita": { top50Pizza: "50 Top Pizza Italia", michelinGuide: true },
  "sorbillo-ruota-di-carro": { top50Pizza: "50 Top Pizza Italia", michelinGuide: true },
  "starita-margherita": { top50Pizza: "50 Top Pizza Italia", michelinGuide: true },
  "petrucci-margherita": { michelinGuide: true },
};

const cachedReviews = reviewsCacheRaw as Record<string, PizzeriaReviewCacheEntry>;

export function intelFor(pizzaId: string): PizzeriaIntel | null {
  const cached = cachedReviews[pizzaId];
  const guides = GUIDE_AWARDS[pizzaId];
  if (!cached && !guides) return null;
  return { ...(cached ?? {}), ...(guides ? { guides } : {}) };
}

export function formatReviewCount(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}
