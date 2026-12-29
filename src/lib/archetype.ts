import { PIZZA_BY_ID, type Pizza } from "../data/pizzas";
import { intelFor } from "../data/reviews";
import { isYes, soloAnalytics, type SoloAnalytics } from "./analysis";
import type { Swipe } from "./store";

export type ArchetypeId =
  | "clout-chaser"
  | "carbon-sommelier"
  | "canotto-chaser"
  | "forcella-purist"
  | "speed-demon"
  | "avpn-gatekeeper"
  | "queue-martyr"
  | "hungry-romantic";

export interface PizzaArchetype {
  id: ArchetypeId;
  title: string;
  italianTag: string;
  gesture: string;
  sfx: string;
  roast: string;
  proof: string[];
  accent: "tomato" | "gold" | "basil" | "char";
}

export const MIN_ARCHETYPE_SWIPES = 5;

function rateOf(rows: { label: string; seen: number; rate: number | null }[], label: string) {
  const row = rows.find((r) => r.label === label);
  return row && row.seen >= 2 && row.rate !== null ? { rate: row.rate, seen: row.seen } : null;
}

export function classifyArchetype(
  swipes: readonly Swipe[],
  pizzaById: Record<string, Pizza> = PIZZA_BY_ID,
  precomputed?: SoloAnalytics,
): PizzaArchetype | null {
  if (swipes.length < MIN_ARCHETYPE_SWIPES) return null;
  const a = precomputed ?? soloAnalytics([...swipes], pizzaById);

  const blindGap =
    a.blindYesRate !== null && a.revealedYesRate !== null && a.blindSeen >= 3 && a.revealedSeen >= 3
      ? a.revealedYesRate - a.blindYesRate
      : null;

  const heavyChar = rateOf(a.charLevels, "Heavy char");
  const lightBake = rateOf(a.charLevels, "Light bake");
  const tallCanotto = rateOf(a.crustHeights, "Tall canotto");
  const thinRim = rateOf(a.crustHeights, "Thin rim");
  const ruota = rateOf(a.styles, "Ruota di Carro");
  const classic = rateOf(a.styles, "Classic");

  const yesSwipes = swipes.filter(isYes);
  const yesReviewCounts = yesSwipes
    .map((s) => intelFor(s.pizzaId)?.google?.reviewCount)
    .filter((n): n is number => typeof n === "number" && n > 0);
  const avgYesReviews =
    yesReviewCounts.length >= 3
      ? Math.round(yesReviewCounts.reduce((sum, n) => sum + n, 0) / yesReviewCounts.length)
      : null;

  // 1. Clout Chaser: yes-rate jumps significantly once names are revealed.
  if (blindGap !== null && blindGap >= 15) {
    return {
      id: "clout-chaser",
      title: "The Clout Chaser",
      italianTag: "FAMOSO O NIENTE!",
      gesture: "🤌🕶️",
      sfx: "MA DAI!!",
      roast: "Your yes-rate spikes the second famous pizzeria names appear. Swiping for the Michelin sticker, not the mozzarella.",
      proof: [
        "Blind yes: " + a.blindYesRate + "%",
        "Revealed yes: " + a.revealedYesRate + "%",
        "+" + blindGap + "pt name boost",
      ],
      accent: "gold",
    };
  }

  // 2. AVPN Gatekeeper: ruthlessly rejects almost everything.
  if ((a.passRate ?? 0) >= 68) {
    return {
      id: "avpn-gatekeeper",
      title: "The AVPN Gatekeeper",
      italianTag: "NON VA BENE!",
      gesture: "🤚🧐",
      sfx: "BASTA!!",
      roast: "Even Naples is barely Neapolitan enough for you. Nonna is both terrified and quietly proud.",
      proof: [a.passRate + "% passed", a.yesCount + " survived out of " + a.count],
      accent: "char",
    };
  }

  // 3. Carbon Sommelier: obsessed with heavy leopard char.
  if (heavyChar && heavyChar.rate >= 65 && (!lightBake || heavyChar.rate - lightBake.rate >= 15)) {
    return {
      id: "carbon-sommelier",
      title: "The Carbon Sommelier",
      italianTag: "BRUCIATA È BONA!",
      gesture: "🔥👌",
      sfx: "485°C!!",
      roast: "You have definitely explained the Maillard reaction on a first date. If it is not blistered, send it back.",
      proof: [
        heavyChar.rate + "% yes on Heavy char",
        ...(lightBake ? ["vs " + lightBake.rate + "% on Light bake"] : []),
      ],
      accent: "tomato",
    };
  }

  // 4. Canotto Chaser: loves tall puffed contemporary rims.
  if (tallCanotto && tallCanotto.rate >= 60 && (!thinRim || tallCanotto.rate - thinRim.rate >= 15)) {
    return {
      id: "canotto-chaser",
      title: "The Canotto Chaser",
      italianTag: "CHE CORNICIONE!",
      gesture: "☁️🤌",
      sfx: "MAMMAMIA!!",
      roast: "You do not want a flat slice, you want an emotional-support sourdough pillow with architectural height.",
      proof: [
        tallCanotto.rate + "% yes on Tall canotto",
        ...(thinRim ? ["vs " + thinRim.rate + "% on Thin rim"] : []),
      ],
      accent: "gold",
    };
  }

  // 5. Forcella Purist: traditional cartwheel / thin-rim devotee.
  const thinScore = Math.max(ruota?.rate ?? 0, thinRim?.rate ?? 0);
  if (
    thinScore >= 60 &&
    ((ruota && ruota.rate >= 60) || (thinRim && thinRim.rate >= 60 && (!tallCanotto || thinRim.rate - tallCanotto.rate >= 12)))
  ) {
    return {
      id: "forcella-purist",
      title: "The Forcella Purist",
      italianTag: "A PORTAFOGLIO!",
      gesture: "🍕🤌",
      sfx: "VERACE!!",
      roast: "Old-school cartwheel energy. Brings exact cash, folds it in four, and refuses to pay over EUR 6.",
      proof: [
        ...(ruota ? [ruota.rate + "% yes on Ruota di Carro"] : []),
        ...(thinRim ? [thinRim.rate + "% yes on Thin rim"] : []),
        ...(classic ? [classic.rate + "% on Classic"] : []),
      ].slice(0, 3),
      accent: "basil",
    };
  }

  // 6. Queue Martyr: gravitates toward mega-reviewed historic landmarks.
  if (avgYesReviews !== null && avgYesReviews >= 12000) {
    return {
      id: "queue-martyr",
      title: "The Queue Martyr",
      italianTag: "ASPETTIAMO!",
      gesture: "⏳🤌",
      sfx: "PAZIENZA!!",
      roast: "Your love language is standing on Via dei Tribunali for 90 minutes clutching a paper ticket number.",
      proof: ["Avg " + Math.round(avgYesReviews / 1000) + "k Google reviews per pick", a.yesCount + " iconic yeses"],
      accent: "tomato",
    };
  }

  // 7. Speed Demon: blitzes through the deck on pure gut instinct.
  if (a.avgDwell !== null && a.avgDwell < 1500) {
    return {
      id: "speed-demon",
      title: "The 90-Second Instinct",
      italianTag: "SUBITO!",
      gesture: "⚡🤌",
      sfx: "WHOOSH!!",
      roast: "You decide faster than a Naples oven bakes a pie. Zero overthinking, pure primal dough reflex.",
      proof: ["Avg look: " + (a.avgDwell / 1000).toFixed(1) + "s", a.impulse + " impulse swipes"],
      accent: "gold",
    };
  }

  // 8. Hungry Romantic: generous, balanced, spiritually Neapolitan.
  return {
    id: "hungry-romantic",
    title: "The Hungry Romantic",
    italianTag: "CHE BONTÀ!",
    gesture: "❤️‍🔥🤌",
    sfx: "BELLISSIMA!!",
    roast: "Would fold for any honest wood-fired Margherita within a 3 km radius. Spiritually Neapolitan, zero regrets.",
    proof: [
      (a.yesRate ?? 0) + "% yes rate",
      a.mustCount + " Must Eats crowned",
      a.count + " Margheritas judged",
    ],
    accent: "tomato",
  };
}
