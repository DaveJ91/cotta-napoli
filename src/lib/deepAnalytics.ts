import { historyFor } from "../data/history";
import { PIZZA_BY_ID, type Pizza } from "../data/pizzas";
import { intelFor } from "../data/reviews";
import { isYes, type RateRow } from "./analysis";
import { zoneForNeighbourhood } from "./crawls";
import type { EatenMap } from "./eaten";
import type { Swipe } from "./store";

export interface RadarAxis {
  id: "canotto" | "char" | "cheese" | "tradition" | "hypeProof" | "instinct";
  label: string;
  score: number; // 0..100
}

export interface DwellBucket {
  label: string;
  count: number;
  pct: number;
}

export interface TimelinePoint {
  index: number;
  yesRate: number;
}

export interface SwipePsychology {
  dwellBuckets: DwellBucket[];
  peakBucketIndex: number;
  firstHalfYes: number | null;
  secondHalfYes: number | null;
  driftDelta: number | null;
  driftVerdict: string;
  timeline: TimelinePoint[];
}

export interface HypeLabData {
  hypeProofScore: number | null;
  hypeVerdict: string;
  fameTiers: RateRow[];
  ratingTiers: RateRow[];
  guideTiers: RateRow[];
  eraTiers: RateRow[];
}

export interface ColdSlicedLegend {
  pizza: Pizza;
  swipe: Swipe;
  accolade: string;
  prestige: number;
}

export interface SleeperCrush {
  pizza: Pizza;
  swipe: Swipe;
  reviewCount: number;
  googleRating: number | null;
}

export interface DistrictStat {
  id: string;
  name: string;
  seen: number;
  yes: number;
  must: number;
  rate: number;
}

export interface PassportStamp {
  pizza: Pizza;
  rating?: number;
  note?: string;
  visitedAt: number;
  blindDecision?: Swipe["decision"];
}

export interface RealityCheckData {
  stamps: PassportStamp[];
  avgRating: number | null;
  avgMustEatRating: number | null;
  avgYesRating: number | null;
  trueLove: PassportStamp | null;
  biggestCatfish: PassportStamp | null;
}

function pctOf(n: number, d: number): number | null {
  return d ? Math.round((n / d) * 100) : null;
}

function rateBucket(list: readonly Swipe[], label: string): RateRow {
  const seen = list.length;
  const yes = list.filter(isYes).length;
  return { label, seen, yes, rate: pctOf(yes, seen) };
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function foundedYear(pizzaId: string): number | null {
  const f = historyFor(pizzaId)?.founded;
  if (!f) return null;
  const m = f.match(/\b(17|18|19|20)\d{2}\b/);
  return m ? Number(m[0]) : null;
}

/** 6-axis Crust DNA radar profile computed strictly from real swipes & audited pizza metadata. */
export function computeRadarAxes(
  swipes: readonly Swipe[],
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): RadarAxis[] {
  if (swipes.length === 0) {
    return [
      { id: "canotto", label: "Canotto", score: 0 },
      { id: "char", label: "Char", score: 0 },
      { id: "cheese", label: "Cheese", score: 0 },
      { id: "tradition", label: "Tradition", score: 0 },
      { id: "hypeProof", label: "Hype-Proof", score: 0 },
      { id: "instinct", label: "Instinct", score: 0 },
    ];
  }

  const rateWhere = (pred: (p: Pizza) => boolean) => {
    const matched = swipes.filter((s) => {
      const p = pizzaById[s.pizzaId];
      return p ? pred(p) : false;
    });
    return matched.length ? (matched.filter(isYes).length / matched.length) * 100 : null;
  };

  // Canotto axis: tall canotto yes-rate (fallback medium puff)
  const tallR = rateWhere((p) => p.crustHeight === "Tall canotto" || p.style === "Canotto");
  const thinR = rateWhere((p) => p.crustHeight === "Thin rim");
  const canotto =
    tallR !== null && thinR !== null
      ? clamp(50 + (tallR - thinR) * 0.55)
      : tallR !== null
        ? clamp(tallR)
        : 50;

  // Char axis: heavy char preference vs light bake
  const heavyR = rateWhere((p) => p.char === "Heavy char");
  const lightR = rateWhere((p) => p.char === "Light bake");
  const char =
    heavyR !== null && lightR !== null
      ? clamp(50 + (heavyR - lightR) * 0.55)
      : heavyR !== null
        ? clamp(heavyR)
        : 50;

  // Cheese axis: cheesy & melty / chunky bufala vs saucy
  const cheesyR = rateWhere((p) => p.balance === "Cheesy & melty" || p.cheese === "Chunky bufala");
  const saucyR = rateWhere((p) => p.balance === "Saucy");
  const cheese =
    cheesyR !== null && saucyR !== null
      ? clamp(50 + (cheesyR - saucyR) * 0.55)
      : cheesyR !== null
        ? clamp(cheesyR)
        : 50;

  // Tradition axis: Classic / Ruota di Carro / Historic vs Contemporary / Canotto
  const classicR = rateWhere((p) => p.style === "Classic" || p.style === "Ruota di Carro");
  const modernR = rateWhere((p) => p.style === "Contemporary" || p.style === "Canotto");
  const tradition =
    classicR !== null && modernR !== null
      ? clamp(50 + (classicR - modernR) * 0.55)
      : classicR !== null
        ? clamp(classicR)
        : 50;

  // Hype-Proof axis: prefers <2k review local gems over 10k+ mega-famous queues
  const gemR = rateWhere((p) => (intelFor(p.id)?.google?.reviewCount ?? 9999) < 2000);
  const fameR = rateWhere((p) => (intelFor(p.id)?.google?.reviewCount ?? 0) >= 8000);
  const hypeProof =
    gemR !== null && fameR !== null
      ? clamp(55 + (gemR - fameR) * 0.6)
      : gemR !== null
        ? clamp(gemR)
        : 50;

  // Instinct axis: faster avg dwell => higher score (0.8s -> 100, 6s+ -> 15)
  const dwells = swipes.map((s) => s.dwellMs).filter((d) => d > 0);
  const avgMs = dwells.length ? dwells.reduce((a, b) => a + b, 0) / dwells.length : 3000;
  const instinct = clamp(100 - ((avgMs - 800) / 5200) * 85, 12, 100);

  return [
    { id: "canotto", label: "Canotto", score: canotto },
    { id: "char", label: "Char", score: char },
    { id: "cheese", label: "Cheese", score: cheese },
    { id: "tradition", label: "Tradition", score: tradition },
    { id: "hypeProof", label: "Hype-Proof", score: hypeProof },
    { id: "instinct", label: "Instinct", score: instinct },
  ];
}

/** Analyzes blind taste against Google fame, guide plaques, star ratings, and oven founding eras. */
export function computeHypeLab(
  swipes: readonly Swipe[],
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): HypeLabData {
  const valid = swipes.filter((s) => Boolean(pizzaById[s.pizzaId]));

  const mega = valid.filter((s) => (intelFor(s.pizzaId)?.google?.reviewCount ?? 0) >= 10000);
  const local = valid.filter((s) => {
    const c = intelFor(s.pizzaId)?.google?.reviewCount ?? 0;
    return c >= 1000 && c < 10000;
  });
  const hidden = valid.filter((s) => {
    const c = intelFor(s.pizzaId)?.google?.reviewCount ?? 0;
    return c > 0 && c < 1000;
  });

  const fameTiers = [
    rateBucket(mega, "Mega-famous (10k+)"),
    rateBucket(local, "Local icons (1k-10k)"),
    rateBucket(hidden, "Hidden gems (<1k)"),
  ];

  const ratingTiers = [
    rateBucket(
      valid.filter((s) => (intelFor(s.pizzaId)?.google?.rating ?? 0) >= 4.6),
      "Google 4.6+ stars",
    ),
    rateBucket(
      valid.filter((s) => {
        const r = intelFor(s.pizzaId)?.google?.rating ?? 0;
        return r >= 4.3 && r < 4.6;
      }),
      "Google 4.3-4.5 stars",
    ),
    rateBucket(
      valid.filter((s) => {
        const r = intelFor(s.pizzaId)?.google?.rating ?? 9;
        return r < 4.3;
      }),
      "Google under 4.3",
    ),
  ];

  const hasGuide = (id: string) => {
    const g = intelFor(id)?.guides;
    return Boolean(g?.michelinGuide || g?.top50Pizza || g?.gamberoRosso || g?.avpn || g?.leCentenarie);
  };
  const guideTiers = [
    rateBucket(valid.filter((s) => Boolean(intelFor(s.pizzaId)?.guides?.michelinGuide)), "Michelin Guide"),
    rateBucket(valid.filter((s) => Boolean(intelFor(s.pizzaId)?.guides?.top50Pizza)), "50 Top Pizza"),
    rateBucket(valid.filter((s) => Boolean(intelFor(s.pizzaId)?.guides?.avpn)), "Official AVPN"),
    rateBucket(valid.filter((s) => Boolean(intelFor(s.pizzaId)?.guides?.leCentenarie)), "Le Centenarie"),
    rateBucket(valid.filter((s) => !hasGuide(s.pizzaId)), "Unlisted ovens"),
  ];

  const eraTiers = [
    rateBucket(
      valid.filter((s) => {
        const y = foundedYear(s.pizzaId);
        return y !== null && y < 1950;
      }),
      "Historic (Pre-1950)",
    ),
    rateBucket(
      valid.filter((s) => {
        const y = foundedYear(s.pizzaId);
        return y !== null && y >= 1950 && y < 2000;
      }),
      "Mid-century (1950-99)",
    ),
    rateBucket(
      valid.filter((s) => {
        const y = foundedYear(s.pizzaId);
        return y !== null && y >= 2000;
      }),
      "New wave (2000+)",
    ),
  ];

  // Compute Hype-Proof score (0..100): high when user loves unlisted/hidden gems & does not just follow mega queues.
  let hypeProofScore: number | null = null;
  if (valid.length >= 6) {
    const megaRate = fameTiers[0].rate;
    const gemRate = fameTiers[2].rate ?? fameTiers[1].rate;
    const unlistedRate = guideTiers[4].rate;
    const michelinRate = guideTiers[0].rate ?? guideTiers[1].rate;

    let score = 55;
    if (gemRate !== null && megaRate !== null) score += (gemRate - megaRate) * 0.45;
    if (unlistedRate !== null && michelinRate !== null) score += (unlistedRate - michelinRate) * 0.35;
    hypeProofScore = clamp(score, 8, 98);
  }

  let hypeVerdict = "Swipe at least 6 Margheritas to measure your immunity to Naples queue hype.";
  if (hypeProofScore !== null) {
    if (hypeProofScore >= 75) {
      hypeVerdict = "Completely immune to tourist queues. You fall for corner ovens that do not even have a PR agency.";
    } else if (hypeProofScore >= 52) {
      hypeVerdict = "Balanced radar. You respect a classic legend, but a humble neighbourhood crust can still steal your heart.";
    } else if (hypeProofScore >= 32) {
      hypeVerdict = "Your eyes naturally drift toward Michelin and 50 Top Pizza doughs. Good taste, longer lines.";
    } else {
      hypeVerdict = "Certified VIP palate. The bigger the Naples queue and plaque count, the faster you swipe right.";
    }
  }

  return { hypeProofScore, hypeVerdict, fameTiers, ratingTiers, guideTiers, eraTiers };
}

/** Dwell-time histogram, session timeline sparkline, and first-half vs second-half Hangry Drift. */
export function computeSwipePsychology(swipes: readonly Swipe[]): SwipePsychology {
  const ordered = swipes.slice().sort((a, b) => a.updatedAt - b.updatedAt);
  const buckets = [
    { label: "<1s", min: 0, max: 1000, count: 0 },
    { label: "1-2s", min: 1000, max: 2000, count: 0 },
    { label: "2-4s", min: 2000, max: 4000, count: 0 },
    { label: "4-8s", min: 4000, max: 8000, count: 0 },
    { label: "8s+", min: 8000, max: Infinity, count: 0 },
  ];
  for (const s of ordered) {
    const b = buckets.find((x) => s.dwellMs >= x.min && s.dwellMs < x.max) ?? buckets[buckets.length - 1];
    b.count += 1;
  }
  const total = ordered.length;
  const dwellBuckets: DwellBucket[] = buckets.map((b) => ({
    label: b.label,
    count: b.count,
    pct: total ? Math.round((b.count / total) * 100) : 0,
  }));
  let peakBucketIndex = 0;
  for (let i = 1; i < dwellBuckets.length; i++) {
    if (dwellBuckets[i].count > dwellBuckets[peakBucketIndex].count) peakBucketIndex = i;
  }

  // Rolling yes-rate timeline (cumulative window of up to 8 cards)
  const timeline: TimelinePoint[] = [];
  for (let i = 0; i < ordered.length; i++) {
    const start = Math.max(0, i - 7);
    const slice = ordered.slice(start, i + 1);
    const rate = Math.round((slice.filter(isYes).length / slice.length) * 100);
    timeline.push({ index: i + 1, yesRate: rate });
  }

  let firstHalfYes: number | null = null;
  let secondHalfYes: number | null = null;
  let driftDelta: number | null = null;
  let driftVerdict = "Swipe at least 8 cards to track whether your standards rise or collapse mid-session.";

  if (ordered.length >= 8) {
    const mid = Math.floor(ordered.length / 2);
    const first = ordered.slice(0, mid);
    const second = ordered.slice(mid);
    firstHalfYes = pctOf(first.filter(isYes).length, first.length);
    secondHalfYes = pctOf(second.filter(isYes).length, second.length);
    if (firstHalfYes !== null && secondHalfYes !== null) {
      driftDelta = secondHalfYes - firstHalfYes;
      if (driftDelta >= 12) {
        driftVerdict =
          "Hangry drift detected: your yes-rate jumped +" +
          driftDelta +
          " points in the second half. Carb deprivation is winning.";
      } else if (driftDelta <= -12) {
        driftVerdict =
          "Standards got " +
          Math.abs(driftDelta) +
          " points stricter as you went. Your inner AVPN inspector woke up.";
      } else {
        driftVerdict = "Remarkably steady standards from card #1 to card #" + ordered.length + ". Zero hangry panic.";
      }
    }
  }

  return { dwellBuckets, peakBucketIndex, firstHalfYes, secondHalfYes, driftDelta, driftVerdict, timeline };
}

/** Finds acclaimed legends cold-sliced by the user AND humble sleeper crushes loved purely on crust. */
export function computeShameAndSleepers(
  swipes: readonly Swipe[],
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): { coldSlicedLegends: ColdSlicedLegend[]; sleeperCrushes: SleeperCrush[] } {
  const coldSlicedLegends: ColdSlicedLegend[] = [];
  const sleeperCrushes: SleeperCrush[] = [];

  for (const s of swipes) {
    const pizza = pizzaById[s.pizzaId];
    if (!pizza) continue;
    const intel = intelFor(pizza.id);
    const g = intel?.guides;

    if (s.decision === "left") {
      let prestige = 0;
      let accolade = "";
      if (g?.top50Pizza?.includes("#")) {
        prestige += 100;
        accolade = g.top50Pizza;
      } else if (g?.gamberoRosso === 3) {
        prestige += 90;
        accolade = "Gambero Rosso 3 Spicchi" + (g.gamberoRossoScore ? " (" + g.gamberoRossoScore + "/100)" : "");
      } else if (g?.michelinGuide) {
        prestige += 80;
        accolade = "Michelin Guide";
      } else if (g?.top50Pizza) {
        prestige += 70;
        accolade = g.top50Pizza;
      } else if (g?.leCentenarie) {
        prestige += 60;
        accolade = "Le Centenarie Historic Guild";
      } else if (g?.avpn) {
        prestige += 50;
        accolade = "Official AVPN" + (typeof g.avpn === "string" ? " " + g.avpn : "");
      } else if ((intel?.google?.rating ?? 0) >= 4.7 && (intel?.google?.reviewCount ?? 0) >= 500) {
        prestige += 40;
        accolade = "★ " + intel!.google!.rating.toFixed(1) + " Google";
      }

      if (prestige > 0) {
        // Bonus tie-break for blind cold-slices and fast dismissals
        const score = prestige + (s.blindMode ? 15 : 0) + (s.dwellMs < 2000 ? 5 : 0);
        coldSlicedLegends.push({ pizza, swipe: s, accolade, prestige: score });
      }
    } else if (isYes(s)) {
      const reviewCount = intel?.google?.reviewCount ?? 99999;
      const hasMajorPlaque = Boolean(g?.michelinGuide || g?.top50Pizza || g?.gamberoRosso);
      if (!hasMajorPlaque && reviewCount > 0 && reviewCount < 1500) {
        sleeperCrushes.push({
          pizza,
          swipe: s,
          reviewCount,
          googleRating: intel?.google?.rating ?? null,
        });
      }
    }
  }

  coldSlicedLegends.sort((a, b) => b.prestige - a.prestige || a.swipe.dwellMs - b.swipe.dwellMs);
  sleeperCrushes.sort(
    (a, b) =>
      (b.swipe.decision === "up" ? 1 : 0) - (a.swipe.decision === "up" ? 1 : 0) ||
      a.reviewCount - b.reviewCount,
  );

  return {
    coldSlicedLegends: coldSlicedLegends.slice(0, 5),
    sleeperCrushes: sleeperCrushes.slice(0, 4),
  };
}

/** Aggregates swipe affinity across Naples' real pizza districts. */
export function computeDistrictAffinity(
  swipes: readonly Swipe[],
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): { districts: DistrictStat[]; soulDistrict: DistrictStat | null } {
  const map = new Map<string, { id: string; name: string; seen: number; yes: number; must: number }>();

  for (const s of swipes) {
    const p = pizzaById[s.pizzaId];
    if (!p) continue;
    const z = zoneForNeighbourhood(p.neighbourhood);
    const cur = map.get(z.id) ?? { id: z.id, name: z.name, seen: 0, yes: 0, must: 0 };
    cur.seen += 1;
    if (isYes(s)) cur.yes += 1;
    if (s.decision === "up") cur.must += 1;
    map.set(z.id, cur);
  }

  const districts: DistrictStat[] = [...map.values()]
    .filter((d) => d.seen >= 2)
    .map((d) => ({ ...d, rate: Math.round((d.yes / d.seen) * 100) }))
    .sort((a, b) => b.rate - a.rate || b.yes - a.yes || b.seen - a.seen);

  const soulDistrict = districts.find((d) => d.yes >= 2) ?? districts[0] ?? null;
  return { districts, soulDistrict };
}

/** Builds the Napoli Pizza Passport stamps and Blind-vs-Reality accuracy verdict. */
export function computeRealityCheck(
  swipes: readonly Swipe[],
  eaten: EatenMap,
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): RealityCheckData {
  const swipeByPizza = new Map(swipes.map((s) => [s.pizzaId, s]));
  const stamps: PassportStamp[] = [];

  for (const [pizzaId, entry] of Object.entries(eaten)) {
    if (!entry?.eaten) continue;
    const pizza = pizzaById[pizzaId];
    if (!pizza) continue;
    stamps.push({
      pizza,
      rating: entry.rating,
      note: entry.note,
      visitedAt: entry.visitedAt,
      blindDecision: swipeByPizza.get(pizzaId)?.decision,
    });
  }

  stamps.sort((a, b) => b.visitedAt - a.visitedAt);

  const rated = stamps.filter((s): s is PassportStamp & { rating: number } => typeof s.rating === "number");
  const avg = (list: { rating: number }[]) =>
    list.length ? Number((list.reduce((sum, x) => sum + x.rating, 0) / list.length).toFixed(1)) : null;

  const avgRating = avg(rated);
  const avgMustEatRating = avg(rated.filter((s) => s.blindDecision === "up"));
  const avgYesRating = avg(rated.filter((s) => s.blindDecision === "right"));

  const trueLove =
    rated
      .slice()
      .sort((a, b) => b.rating - a.rating || (b.blindDecision === "up" ? 1 : 0) - (a.blindDecision === "up" ? 1 : 0))[0] ??
    null;

  const catfishPool = rated.filter((s) => s.rating <= 7 && (s.blindDecision === "up" || s.blindDecision === "right"));
  const biggestCatfish =
    catfishPool
      .slice()
      .sort((a, b) => a.rating - b.rating || (b.blindDecision === "up" ? 1 : 0) - (a.blindDecision === "up" ? 1 : 0))[0] ??
    null;

  return { stamps, avgRating, avgMustEatRating, avgYesRating, trueLove, biggestCatfish };
}
