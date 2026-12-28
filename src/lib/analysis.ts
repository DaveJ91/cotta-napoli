import {
  PIZZAS,
  PIZZA_BY_ID,
  type CentreBalance,
  type CharLevel,
  type CrustHeight,
  type MargheritaStyle,
  type Pizza,
} from "../data/pizzas";
import type { EatenMap } from "./eaten";
import { swipeKey, type Swipe, type SwipeMap, type UserId } from "./store";

export interface Participant {
  id: UserId;
  label: string;
}

export const isYes = (s?: Swipe) => !!s && (s.decision === "right" || s.decision === "up");
const points = (s?: Swipe) => (!s ? 0 : s.decision === "up" ? 3 : s.decision === "right" ? 2 : 0);

export function get(swipes: SwipeMap, user: UserId, pizzaId: string): Swipe | undefined {
  return swipes[swipeKey(user, pizzaId)];
}

export function userSwipes(swipes: SwipeMap, user: UserId, pizzas: readonly Pizza[] = PIZZAS): Swipe[] {
  return pizzas.map((p) => get(swipes, user, p.id)).filter((s): s is Swipe => !!s);
}

export function mustEatCount(swipes: SwipeMap, user: UserId, pizzas: readonly Pizza[] = PIZZAS): number {
  return userSwipes(swipes, user, pizzas).filter((s) => s.decision === "up").length;
}

export type Tier = "double" | "super" | "both" | "onesided";

export interface RankedRow {
  pizza: Pizza;
  tier: Tier;
  mine?: Swipe;
  theirs?: Swipe;
  score: number;
}

export const TIER_LABEL: Record<Tier, string> = {
  double: "Double Must-Eat",
  super: "Super Match",
  both: "Both Swiped Right",
  onesided: "One-Sided Cravings",
};

export const TIER_NOTE: Record<Tier, string> = {
  double: "Both of you hit 485°C",
  super: "One Must Eat, one yes",
  both: "Two yeses, no doubt",
  onesided: "Only one of you fell for it",
};

export const SOLO_TIER_LABEL: Record<Tier, string> = {
  double: "Must-Eat",
  super: "485°C Must-Eat",
  both: "Would Fold",
  onesided: "Would Fold",
};

export const SOLO_TIER_NOTE: Record<Tier, string> = {
  double: "Top of your list",
  super: "Your 485°C priority stops",
  both: "Solid Naples picks",
  onesided: "Solid Naples picks",
};

export function rankMatches(
  swipes: SwipeMap,
  meId: UserId,
  partnerId?: UserId | null,
  pizzas: readonly Pizza[] = PIZZAS,
): Record<Tier, RankedRow[]> {
  const out: Record<Tier, RankedRow[]> = { double: [], super: [], both: [], onesided: [] };
  for (const pizza of pizzas) {
    const m = get(swipes, meId, pizza.id);
    const t = partnerId ? get(swipes, partnerId, pizza.id) : undefined;
    const my = isYes(m);
    const ty = isYes(t);

    if (!partnerId) {
      if (!my) continue;
      const tier: Tier = m!.decision === "up" ? "super" : "both";
      out[tier].push({ pizza, tier, mine: m, score: points(m) });
      continue;
    }

    if (!my && !ty) continue;
    let tier: Tier;
    if (my && ty) {
      if (m!.decision === "up" && t!.decision === "up") tier = "double";
      else if (m!.decision === "up" || t!.decision === "up") tier = "super";
      else tier = "both";
    } else {
      tier = "onesided";
    }
    const score = points(m) + points(t) - Math.abs(points(m) - points(t)) * 0.1;
    out[tier].push({ pizza, tier, mine: m, theirs: t, score });
  }
  for (const tier of Object.keys(out) as Tier[]) {
    out[tier].sort((x, y) => y.score - x.score || x.pizza.pizzeria.localeCompare(y.pizza.pizzeria));
  }
  return out;
}

export interface Compat {
  bothSeen: number;
  agree: number;
  pct: number | null;
}

export function compatibility(
  swipes: SwipeMap,
  meId: UserId,
  partnerId: UserId,
  pizzas: readonly Pizza[] = PIZZAS,
): Compat {
  let bothSeen = 0;
  let agree = 0;
  for (const p of pizzas) {
    const m = get(swipes, meId, p.id);
    const t = get(swipes, partnerId, p.id);
    if (!m || !t) continue;
    bothSeen++;
    if (isYes(m) === isYes(t)) agree++;
  }
  return { bothSeen, agree, pct: bothSeen ? Math.round((agree / bothSeen) * 100) : null };
}

export interface Award {
  title: string;
  headline: string;
  detail: string;
  pizza?: Pizza;
}

export function awards(
  swipes: SwipeMap,
  me: Participant,
  partner: Participant,
  pizzas: readonly Pizza[] = PIZZAS,
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): Award[] {
  const labels: Record<string, string> = { [me.id]: me.label, [partner.id]: partner.label };
  const all = [me.id, partner.id].flatMap((u) => userSwipes(swipes, u, pizzas));
  const yeses = all.filter((s) => isYes(s) && s.dwellMs > 0);
  const fastest = yeses.slice().sort((a, b) => a.dwellMs - b.dwellMs)[0];

  let complicated: { pizza: Pizza; gap: number; m: Swipe; t: Swipe } | null = null;
  for (const pizza of pizzas) {
    const m = get(swipes, me.id, pizza.id);
    const t = get(swipes, partner.id, pizza.id);
    if (!m || !t) continue;
    const gap = Math.abs(points(m) - points(t));
    if (isYes(m) !== isYes(t) && (!complicated || gap > complicated.gap)) complicated = { pizza, gap, m, t };
  }

  const byPizzeria = new Map<string, { name: string; score: number; bothLiked: boolean; cards: Pizza[] }>();
  for (const pizza of pizzas) {
    const m = get(swipes, me.id, pizza.id);
    const t = get(swipes, partner.id, pizza.id);
    const e = byPizzeria.get(pizza.pizzeria) ?? { name: pizza.pizzeria, score: 0, bothLiked: false, cards: [] };
    e.score += points(m) + points(t);
    if (isYes(m) && isYes(t)) e.bothLiked = true;
    e.cards.push(pizza);
    byPizzeria.set(pizza.pizzeria, e);
  }
  const unanimous = [...byPizzeria.values()].filter((e) => e.bothLiked).sort((x, y) => y.score - x.score)[0];

  const decisionWord = (s: Swipe) => (s.decision === "up" ? "Must Eat" : s.decision === "right" ? "Would Fold" : "Cold Slice");

  return [
    {
      title: "Love at First Sight",
      headline: fastest ? pizzaById[fastest.pizzaId]?.pizzeria ?? fastest.pizzaId : "Not yet",
      detail: fastest
        ? (labels[fastest.user] ?? "Someone") + " said yes in " + (fastest.dwellMs / 1000).toFixed(1) + "s. Fastest yes of the deck."
        : "Swipe a few cards and the quickest yes wins.",
      pizza: fastest ? pizzaById[fastest.pizzaId] : undefined,
    },
    {
      title: "It's Complicated",
      headline: complicated ? complicated.pizza.pizzeria : "No drama yet",
      detail: complicated
        ? me.label + ": " + decisionWord(complicated.m) + ". " + partner.label + ": " + decisionWord(complicated.t) + ". Biggest disagreement so far."
        : "So far you two agree wherever you have both swiped.",
      pizza: complicated?.pizza,
    },
    {
      title: "Unanimous #1 Pizzeria",
      headline: unanimous ? unanimous.name : "Still open",
      detail: unanimous
        ? "You both said yes here. Top combined score: " + unanimous.score + " points."
        : "Needs one Margherita you both said yes to.",
      pizza: unanimous?.cards[0],
    },
  ];
}

export interface Roast {
  title: string;
  headline: string;
  detail: string;
}

export function profileRoasts(
  swipes: SwipeMap,
  me: Participant,
  partner: Participant,
  pizzas: readonly Pizza[] = PIZZAS,
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): Roast[] {
  const stats = (u: UserId) => {
    const list = userSwipes(swipes, u, pizzas);
    const yes = list.filter(isYes).length;
    return { seen: list.length, yes, rate: list.length ? yes / list.length : 0 };
  };
  const m = stats(me.id);
  const t = stats(partner.id);
  let pickier: Roast;
  if (!m.seen || !t.seen) {
    pickier = { title: "Who's Pickier", headline: "Jury still out", detail: "Both of you need to swipe before anyone gets judged." };
  } else if (Math.abs(m.rate - t.rate) < 0.05) {
    pickier = {
      title: "Who's Pickier",
      headline: "Equally easy",
      detail:
        me.label + " said yes to " + Math.round(m.rate * 100) + "%, " + partner.label + " to " + Math.round(t.rate * 100) + "%. Nobody is playing hard to get.",
    };
  } else {
    const picky = m.rate < t.rate ? me.label : partner.label;
    const easy = m.rate < t.rate ? partner.label : me.label;
    pickier = {
      title: "Who's Pickier",
      headline: picky,
      detail:
        me.label + " said yes to " + Math.round(m.rate * 100) + "% of cards, " + partner.label + " to " + Math.round(t.rate * 100) + "%. " + easy + " would fold for almost anyone.",
    };
  }

  const bias = (u: UserId) => {
    const list = userSwipes(swipes, u, pizzas);
    const tallCards = list.filter((s) => pizzaById[s.pizzaId]?.crustHeight === "Tall canotto");
    const thinCards = list.filter((s) => pizzaById[s.pizzaId]?.crustHeight === "Thin rim");
    const tallRate = tallCards.length ? tallCards.filter(isYes).length / tallCards.length : null;
    const thinRate = thinCards.length ? thinCards.filter(isYes).length / thinCards.length : null;
    return { tallRate, thinRate, gap: tallRate !== null && thinRate !== null ? tallRate - thinRate : null };
  };
  const bm = bias(me.id);
  const bt = bias(partner.id);
  const describe = (name: string, b: ReturnType<typeof bias>) => {
    if (b.gap === null) return name + ": not enough data";
    const pts = Math.round(b.gap * 100);
    if (pts >= 20) return name + ": shamelessly into tall rims (+" + pts + ")";
    if (pts <= -20) return name + ": prefers thin rims (+" + -pts + " for thin crusts)";
    return name + ": refreshingly unbiased";
  };
  const shallow: Roast = {
    title: "Crust Height Bias",
    headline: "Unmeasured",
    detail: describe(me.label, bm) + ". " + describe(partner.label, bt) + ". Compares tall canotto rims against thin rims.",
  };
  if (bm.gap !== null || bt.gap !== null) {
    const gm = bm.gap ?? -9;
    const gt = bt.gap ?? -9;
    if (Math.max(gm, gt) < 0.2 && Math.min(gm, gt) > -0.2) shallow.headline = "No height bias detected";
    else if (gm >= gt) shallow.headline = gm >= 0.2 ? me.label + " likes them tall" : partner.label + " likes them thin";
    else shallow.headline = gt >= 0.2 ? partner.label + " likes them tall" : me.label + " likes them thin";
  }

  return [pickier, shallow];
}

export function decisionLabel(s?: Swipe): string {
  if (!s) return "Not swiped";
  return s.decision === "up" ? "Must Eat" : s.decision === "right" ? "Would Fold" : "Cold Slice";
}

function csvCell(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function toCsv(swipes: SwipeMap, eaten: EatenMap = {}, labels: Record<string, string> = {}): string {
  const header = [
    "user",
    "pizzaId",
    "pizzeria",
    "neighbourhood",
    "style",
    "decision",
    "decisionLabel",
    "dwellMs",
    "blindMode",
    "eatenInNapoli",
    "tripRating",
    "tripNote",
    "createdAt",
    "updatedAt",
  ];
  const rows = Object.values(swipes)
    .slice()
    .sort((a, b) => a.updatedAt - b.updatedAt)
    .map((s) => {
      const p = PIZZA_BY_ID[s.pizzaId];
      const trip = eaten[s.pizzaId];
      return [
        labels[s.user] ?? s.user,
        s.pizzaId,
        p?.pizzeria,
        p?.neighbourhood,
        p?.style,
        s.decision,
        decisionLabel(s),
        s.dwellMs,
        s.blindMode,
        trip?.eaten ? "yes" : "no",
        trip?.rating ?? "",
        trip?.note ?? "",
        new Date(s.createdAt).toISOString(),
        new Date(s.updatedAt).toISOString(),
      ];
    });
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

export function toJson(
  swipes: SwipeMap,
  eaten: EatenMap = {},
  labels: Record<string, string> = {},
  roomId?: string | null,
): string {
  const rows = Object.values(swipes)
    .slice()
    .sort((a, b) => a.updatedAt - b.updatedAt)
    .map((s) => {
      const p = PIZZA_BY_ID[s.pizzaId];
      const trip = eaten[s.pizzaId];
      return {
        ...s,
        userLabel: labels[s.user] ?? s.user,
        pizzeria: p?.pizzeria,
        neighbourhood: p?.neighbourhood,
        style: p?.style,
        ...(trip?.eaten ? { eatenInNapoli: true, tripRating: trip.rating, tripNote: trip.note } : {}),
      };
    });
  return JSON.stringify(
    { app: "Cotta", room: roomId ?? "solo", exportedAt: new Date().toISOString(), swipes: rows, eaten },
    null,
    2,
  );
}

export function download(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- V3+ swipe analytics ---------- */

export interface Telemetry {
  undos: number;
  reports: number;
  goldClicks: number;
  unmatches: number;
  longestYesStreak: number;
  longestPassStreak: number;
  curYesStreak: number;
  curPassStreak: number;
}

export const EMPTY_TELEMETRY: Telemetry = {
  undos: 0,
  reports: 0,
  goldClicks: 0,
  unmatches: 0,
  longestYesStreak: 0,
  longestPassStreak: 0,
  curYesStreak: 0,
  curPassStreak: 0,
};

export type TelemetryMap = Record<string, Telemetry>;

export function telemetryFor(map: TelemetryMap, actor: string): Telemetry {
  return { ...EMPTY_TELEMETRY, ...(map[actor] ?? {}) };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const pctOf = (n: number, d: number) => (d ? Math.round((n / d) * 100) : null);

export interface RateRow {
  label: string;
  yes: number;
  seen: number;
  rate: number | null;
}

export interface ExtremeSwipe {
  swipe: Swipe;
  pizza?: Pizza;
}

export interface SoloAnalytics {
  count: number;
  yesCount: number;
  mustCount: number;
  passCount: number;
  yesRate: number | null;
  mustRate: number | null;
  passRate: number | null;
  avgDwell: number | null;
  totalDwell: number;
  dwellYes: number | null;
  dwellNo: number | null;
  dwellSuper: number | null;
  fastest?: ExtremeSwipe;
  slowest?: ExtremeSwipe;
  impulse: number;
  considered: number;
  overthinking: number;
  speed: number | null;
  blindSeen: number;
  blindYesRate: number | null;
  revealedSeen: number;
  revealedYesRate: number | null;
  styles: RateRow[];
  crustHeights: RateRow[];
  charLevels: RateRow[];
  balances: RateRow[];
  neighbourhoods: RateRow[];
  longestYesRun: number;
  longestPassRun: number;
}

function rateRow(label: string, list: Swipe[]): RateRow {
  const yes = list.filter(isYes).length;
  return { label, yes, seen: list.length, rate: pctOf(yes, list.length) };
}

export function soloAnalytics(list: Swipe[], pizzaById: Record<string, Pizza> = PIZZA_BY_ID): SoloAnalytics {
  const count = list.length;
  const yesCount = list.filter(isYes).length;
  const mustCount = list.filter((s) => s.decision === "up").length;
  const passCount = list.filter((s) => s.decision === "left").length;
  const avgDwell = mean(list.map((s) => s.dwellMs));
  const dwellOf = (f: (s: Swipe) => boolean) => mean(list.filter(f).map((s) => s.dwellMs));
  const byDwell = list.slice().sort((a, b) => a.dwellMs - b.dwellMs);
  const fastest = byDwell[0] ? { swipe: byDwell[0], pizza: pizzaById[byDwell[0].pizzaId] } : undefined;
  const slow = byDwell[byDwell.length - 1];
  const slowest = slow ? { swipe: slow, pizza: pizzaById[slow.pizzaId] } : undefined;

  const blind = list.filter((s) => s.blindMode);
  const revealed = list.filter((s) => !s.blindMode);

  const styleGroups: { label: string; match: (st: MargheritaStyle) => boolean }[] = [
    { label: "Classic", match: (st) => st === "Classic" },
    { label: "Ruota di carro", match: (st) => st === "Ruota di Carro" },
    { label: "Canotto", match: (st) => st === "Canotto" },
    { label: "Contemporary", match: (st) => st === "Contemporary" },
  ];
  const styles = styleGroups.map((g) =>
    rateRow(g.label, list.filter((s) => g.match(pizzaById[s.pizzaId]?.style ?? "Classic"))),
  );

  const crustHeights = (["Thin rim", "Medium puff", "Tall canotto"] as readonly CrustHeight[]).map((h) =>
    rateRow(h, list.filter((s) => pizzaById[s.pizzaId]?.crustHeight === h)),
  );

  const charLevels = (["Light bake", "Balanced leopard", "Heavy char"] as readonly CharLevel[]).map((c) =>
    rateRow(c, list.filter((s) => pizzaById[s.pizzaId]?.char === c)),
  );

  const balances = (["Saucy", "Balanced", "Cheesy & melty"] as readonly CentreBalance[]).map((b) =>
    rateRow(b, list.filter((s) => pizzaById[s.pizzaId]?.balance === b)),
  );

  const byHood = new Map<string, Swipe[]>();
  for (const s of list) {
    const hood = pizzaById[s.pizzaId]?.neighbourhood;
    if (!hood) continue;
    const group = byHood.get(hood);
    if (group) group.push(s);
    else byHood.set(hood, [s]);
  }
  const neighbourhoods = [...byHood.entries()]
    .map(([label, xs]) => rateRow(label, xs))
    .filter((r) => r.seen >= 2)
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0) || b.seen - a.seen || a.label.localeCompare(b.label))
    .slice(0, 3);

  const chrono = list.slice().sort((a, b) => a.updatedAt - b.updatedAt);
  let longestYesRun = 0;
  let longestPassRun = 0;
  let runYes = 0;
  let runPass = 0;
  for (const s of chrono) {
    if (isYes(s)) {
      runYes++;
      runPass = 0;
    } else {
      runPass++;
      runYes = 0;
    }
    longestYesRun = Math.max(longestYesRun, runYes);
    longestPassRun = Math.max(longestPassRun, runPass);
  }

  return {
    count,
    yesCount,
    mustCount,
    passCount,
    yesRate: pctOf(yesCount, count),
    mustRate: pctOf(mustCount, count),
    passRate: pctOf(passCount, count),
    avgDwell,
    totalDwell: list.reduce((a, s) => a + s.dwellMs, 0),
    dwellYes: dwellOf((s) => s.decision === "right"),
    dwellNo: dwellOf((s) => s.decision === "left"),
    dwellSuper: dwellOf((s) => s.decision === "up"),
    fastest,
    slowest,
    impulse: list.filter((s) => s.dwellMs < 1500).length,
    considered: list.filter((s) => s.dwellMs >= 1500 && s.dwellMs <= 5000).length,
    overthinking: list.filter((s) => s.dwellMs > 5000).length,
    speed: avgDwell === null ? null : Math.max(0, Math.min(1, (12000 - avgDwell) / 11000)),
    blindSeen: blind.length,
    blindYesRate: pctOf(blind.filter(isYes).length, blind.length),
    revealedSeen: revealed.length,
    revealedYesRate: pctOf(revealed.filter(isYes).length, revealed.length),
    styles,
    crustHeights,
    charLevels,
    balances,
    neighbourhoods,
    longestYesRun,
    longestPassRun,
  };
}

export function speedVerdict(a: SoloAnalytics): string {
  if (a.avgDwell === null) return "No swipes yet. The timer is stretching.";
  const s = a.avgDwell / 1000;
  if (s < 1.5) return "Under 1.5 seconds a card. You decide like a wood oven: instantly, and very hot.";
  if (s < 3.5) return "Quick but not reckless. You read the bio, mostly the first line.";
  if (s < 6) return "A considered pace. You are weighing crusts like a sommelier weighs corks.";
  return "Over six seconds a card. At this rate the Margherita goes cold waiting for you.";
}

export function pickinessVerdict(a: SoloAnalytics): string {
  if (a.passRate === null) return "Swipe a few cards and your standards will be measured.";
  if (a.passRate >= 70) return "Passing " + a.passRate + "%. The AVPN would like a word about your standards.";
  if (a.passRate >= 40) return "Passing " + a.passRate + "%. Selective, with a soft spot for a good cornicione.";
  if (a.passRate >= 15) return "Passing only " + a.passRate + "%. Generous. Possibly just hungry.";
  return "Passing " + a.passRate + "%. You would fold for a pizza menu.";
}

export function blindVerdict(a: SoloAnalytics): string {
  if (a.blindYesRate === null || a.revealedYesRate === null) return "Not enough swipes yet in both modes to compare.";
  const gap = a.revealedYesRate - a.blindYesRate;
  if (Math.abs(gap) < 10) return "Almost identical. You are loyal to the crust, not the sign above the door.";
  if (gap >= 10) return "Yes rate jumps " + gap + " points once names appear. Famous signs are doing some of the flirting.";
  return "Yes rate drops " + -gap + " points once names appear. The mystery was working in their favour.";
}

export interface Disagreement {
  pizza: Pizza;
  mine: Swipe;
  theirs: Swipe;
}

export interface Comparison {
  bothSeen: number;
  agree: number;
  pct: number | null;
  me: Participant;
  partner: Participant;
  meStats: SoloAnalytics;
  partnerStats: SoloAnalytics;
  pickier: string;
  hesitator: string;
  disagreements: Disagreement[];
}

export function compareUsers(
  swipes: SwipeMap,
  me: Participant,
  partner: Participant,
  pizzas: readonly Pizza[] = PIZZAS,
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
): Comparison {
  const compat = compatibility(swipes, me.id, partner.id, pizzas);
  const meStats = soloAnalytics(userSwipes(swipes, me.id, pizzas), pizzaById);
  const partnerStats = soloAnalytics(userSwipes(swipes, partner.id, pizzas), pizzaById);
  let pickier = "Both need to swipe first";
  if (meStats.count && partnerStats.count) {
    if (meStats.yesRate === partnerStats.yesRate) pickier = "Equally picky";
    else pickier = (meStats.yesRate ?? 0) < (partnerStats.yesRate ?? 0) ? me.label : partner.label;
  }
  let hesitator = "Both need to swipe first";
  if (meStats.avgDwell !== null && partnerStats.avgDwell !== null) {
    if (Math.abs(meStats.avgDwell - partnerStats.avgDwell) < 250) hesitator = "Neck and neck";
    else hesitator = meStats.avgDwell > partnerStats.avgDwell ? me.label : partner.label;
  }
  const disagreements: Disagreement[] = [];
  for (const pizza of pizzas) {
    const m = get(swipes, me.id, pizza.id);
    const t = get(swipes, partner.id, pizza.id);
    if (!m || !t) continue;
    if (isYes(m) !== isYes(t)) disagreements.push({ pizza, mine: m, theirs: t });
  }
  disagreements.sort(
    (x, y) => Math.abs(points(y.mine) - points(y.theirs)) - Math.abs(points(x.mine) - points(x.theirs)),
  );
  return {
    bothSeen: compat.bothSeen,
    agree: compat.agree,
    pct: compat.pct,
    me,
    partner,
    meStats,
    partnerStats,
    pickier,
    hesitator,
    disagreements: disagreements.slice(0, 3),
  };
}

export function fmtSeconds(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "-";
  return (ms / 1000).toFixed(1) + " s";
}

export function fmtDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  if (total < 60) return total + " s";
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + "m " + String(s).padStart(2, "0") + "s";
}
