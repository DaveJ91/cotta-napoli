import reviewsCacheRaw from "./reviewsCache.json";

export interface GoogleReview {
  author: string;
  rating: number;
  relativeTime: string;
  text: string;
}

export interface GuideAwards {
  /** e.g. "50 Top Pizza Italia #2", "50 Top Pizza Italia", or "50 Top Pizza Guide" */
  top50Pizza?: string;
  /** Gambero Rosso Pizzerie d'Italia Spicchi (1 to 3) */
  gamberoRosso?: 1 | 2 | 3;
  /** Verified Gambero Rosso numerical score out of 100 when documented */
  gamberoRossoScore?: number;
  /** Listed in Michelin Guide Italia */
  michelinGuide?: boolean;
  /** Official AVPN certification (true or member number like "#72") */
  avpn?: boolean | string;
  /** Official member of Unione Pizzerie Storiche Napoletane (Le Centenarie) */
  leCentenarie?: boolean;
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

const SALVO_GUIDES: GuideAwards = {
  top50Pizza: "50 Top Pizza Italia",
  michelinGuide: true,
};

const CONCETTINA_GUIDES: GuideAwards = {
  top50Pizza: "50 Top Pizza Italia",
  michelinGuide: true,
};

const SORBILLO_GUIDES: GuideAwards = {
  top50Pizza: "50 Top Pizza Italia",
  michelinGuide: true,
};

/**
 * Verified public Naples pizza guide honors (keyed by pizzaId).
 * Only includes documented awards, real Gambero Rosso /100 scores, official AVPN memberships,
 * and confirmed UPSN Le Centenarie guild members.
 */
export const GUIDE_AWARDS: Record<string, GuideAwards> = {
  "vitagliano-margherita": {
    top50Pizza: "50 Top Pizza Italia #2",
    gamberoRosso: 3,
    gamberoRossoScore: 94,
    michelinGuide: true,
  },
  "kalo-margherita": {
    top50Pizza: "50 Top Pizza Italia",
    gamberoRosso: 3,
    gamberoRossoScore: 94,
    michelinGuide: true,
  },
  "la-notizia-margherita": {
    top50Pizza: "50 Top Pizza Italia",
    gamberoRosso: 3,
    gamberoRossoScore: 93,
    michelinGuide: true,
    avpn: "#73",
  },
  "salvo-margherita": SALVO_GUIDES,
  "salvo-margherita-basilico": SALVO_GUIDES,
  "concettina-margherita": CONCETTINA_GUIDES,
  "concettina-oliva-margherita": CONCETTINA_GUIDES,
  "sorbillo-margherita": SORBILLO_GUIDES,
  "sorbillo-ruota-di-carro": SORBILLO_GUIDES,
  "michele-margherita": {
    michelinGuide: true,
    leCentenarie: true,
  },
  "starita-margherita": {
    top50Pizza: "50 Top Pizza Italia",
    michelinGuide: true,
    avpn: "#195",
    leCentenarie: true,
  },
  "petrucci-margherita": {
    top50Pizza: "50 Top Pizza Italia",
    michelinGuide: true,
  },
  "attilio-margherita": {
    top50Pizza: "50 Top Pizza Italia",
    avpn: "#72",
  },
  "bro-margherita": {
    top50Pizza: "50 Top Pizza Italia",
  },
  "ciro-cascella-30-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    michelinGuide: true,
  },
  "raf-bonetta-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "porzio-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "capuano-canotto-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "ciarly-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "gaetano-genovesi-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    avpn: true,
  },
  "mille-gourmet-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "lucignolo-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "franco-gallifuoco-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    avpn: true,
  },
  "prigiobbo-margherita": {
    top50Pizza: "50 Top Pizza Guide",
  },
  "al-22-margherita": {
    avpn: "#70",
  },
  "imperatore-1906-margherita": {
    avpn: true,
  },
  "mattozzi-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    avpn: "#2",
    leCentenarie: true,
  },
  "lombardi-margherita": {
    avpn: "#16",
    leCentenarie: true,
  },
  "trianon-margherita": {
    avpn: "#100",
    leCentenarie: true,
  },
  "portalba-margherita": {
    leCentenarie: true,
  },
  "capasso-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    leCentenarie: true,
  },
  "gorizia-1916-margherita": {
    leCentenarie: true,
  },
  "umberto-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    leCentenarie: true,
  },
  "cafasso-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    leCentenarie: true,
  },
  "carmnella-margherita": {
    top50Pizza: "50 Top Pizza Guide",
    leCentenarie: true,
  },
  "da-gennaro-bagnoli-margherita": {
    avpn: true,
    leCentenarie: true,
  },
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
