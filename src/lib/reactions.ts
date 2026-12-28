import { historyFor } from "../data/history";
import type { Pizza } from "../data/pizzas";
import { intelFor } from "../data/reviews";
import { USER_LABEL, isYes } from "./analysis";
import type { Decision, Swipe, UserId } from "./store";

export interface SwipeReaction {
  title?: string;
  line: string;
  tone: "legend" | "trap" | "betrayal" | "streak" | "trait";
}

export interface StampSet {
  right: string;
  left: string;
  up: string;
}

const STAMP_PAIRS: readonly StampSet[] = [
  { right: "Would fold", left: "Cold slice", up: "485°C" },
  { right: "Marry the dough", left: "Needs a fork", up: "Must eat!" },
  { right: "Skip the queue", left: "Too Roman", up: "485°C" },
  { right: "Chef's kiss", left: "Closed Monday", up: "Peak crust" },
  { right: "Instant yes", left: "Mid crust", up: "485°C" },
  { right: "Take my euros", left: "Pass the menu", up: "Must eat!" },
];

/** Deterministic cheeky drag stamps per pizza card so stamps feel playful without jittering mid-drag. */
export function stampsFor(pizzaId: string): StampSet {
  let h = 0;
  for (let i = 0; i < pizzaId.length; i++) h = (h * 31 + pizzaId.charCodeAt(i)) >>> 0;
  return STAMP_PAIRS[h % STAMP_PAIRS.length];
}

const LEGEND_PASS_QUIPS: Record<string, string> = {
  "michele-margherita": "You just cold-sliced Da Michele. Julia Roberts is devastated.",
  "sorbillo-margherita": "Passed on Gino Sorbillo. All 21 Sorbillo siblings felt a disturbance.",
  "sorbillo-ruota-di-carro": "Rejected a Sorbillo cartwheel. Via dei Tribunali is filing a complaint.",
  "kalo-margherita": "Swiped left on 50 Kalo (94/100 Gambero Rosso). Bold. Reckless. Iconic.",
  "vitagliano-margherita": "You just rejected 50 Top Pizza #2 in Italy. Bold move for someone on a phone.",
  "starita-margherita": "Cold-sliced Starita (est. 1901). Sophia Loren is judging you from 1954.",
  "concettina-margherita": "Passed on Concettina ai Tre Santi. Rione Sanita wants a word.",
  "concettina-oliva-margherita": "Passed on Concettina ai Tre Santi. Ciro Oliva just sighed into his dough.",
  "portalba-margherita": "Swiped left on the world's oldest pizzeria (1738). King Ferdinand II is fuming.",
  "brandi-margherita": "Rejected Pizzeria Brandi, where Pizza Margherita was literally named in 1889.",
  "la-notizia-margherita": "Passed on Enzo Coccia's La Notizia (93/100 Gambero Rosso). Brave.",
  "dimatteo-margherita": "Cold-sliced Di Matteo. Bill Clinton had higher standards in 1994.",
};

const TRAIT_YES_QUIPS: Record<string, readonly string[]> = {
  "Heavy char": [
    "Heavy leopard char. You definitely say 'it is not burnt, it is flavour' on first dates.",
    "Maximum blister. Your smoke alarm respects the commitment.",
  ],
  "Tall canotto": [
    "Tall canotto rim. You like your crusts inflated and emotionally available.",
    "Big cornicione energy. Zero fear of extra bread.",
  ],
  "Ruota di Carro": [
    "Spills over the plate. Zero respect for table boundaries.",
    "Cartwheel slice. Hope your Napoli table is wider than your ambitions.",
  ],
  "Chunky bufala": [
    "Chunky bufala spotting. Bring extra napkins and zero white shirts.",
    "Big mozzarella clouds. High risk, elite reward.",
  ],
  Saucy: [
    "Saucy centre. Living dangerously near light-coloured linen.",
    "Tomato-forward pick. Pure San Marzano devotion.",
  ],
};

function pick(list: readonly string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

export interface EvaluateReactionArgs {
  pizza: Pizza;
  decision: Decision;
  blind: boolean;
  guest: boolean;
  partner: UserId;
  partnerSwipe?: Swipe;
  passStreak: number;
  yesStreak: number;
  swipeCount: number;
}

/**
 * Picks the funniest context-aware reaction for a swipe (if one applies),
 * prioritized from rarest/funniest drama down to streaks and visual traits.
 */
export function evaluateSwipeReaction({
  pizza,
  decision,
  blind,
  guest,
  partner,
  partnerSwipe,
  passStreak,
  yesStreak,
  swipeCount,
}: EvaluateReactionArgs): SwipeReaction | null {
  const yes = decision === "right" || decision === "up";

  // 1. The Crazy Pizza trap (Flavio Briatore's yeast-free luxury chain)
  if (pizza.id === "crazy-pizza-margherita" && yes) {
    return {
      title: "Passport Warning",
      line: "You just said yes to Flavio Briatore's EUR 65 yeast-free pizza. The AVPN is revoking your passport.",
      tone: "trap",
    };
  }
  if (pizza.id === "crazy-pizza-margherita" && decision === "left") {
    return {
      title: "Crisis Averted",
      line: "Cold-sliced Crazy Pizza. Every pizzaiolo on Via dei Tribunali just applauded.",
      tone: "trap",
    };
  }

  // 2. Couple betrayal drama (when partner already swiped the opposite!)
  if (!guest && partnerSwipe) {
    const pName = USER_LABEL[partner];
    if (decision === "left" && partnerSwipe.decision === "up") {
      return {
        title: "Diplomatic Crisis",
        line: "Oof. " + pName + " put a Must Eat on " + pizza.pizzeria + ". Enjoy the sofa tonight.",
        tone: "betrayal",
      };
    }
    if (decision === "up" && partnerSwipe.decision === "left") {
      return {
        title: "Plot Twist",
        line: "You hit 485°C Must Eat, " + pName + " gave it a Cold Slice. Negotiation required.",
        tone: "betrayal",
      };
    }
    if (decision === "left" && isYes(partnerSwipe) && swipeCount % 2 === 0) {
      return {
        title: "House Divided",
        line: pName + " swiped yes on " + pizza.pizzeria + ", you walked away. Napoli 2027 drama unlocked.",
        tone: "betrayal",
      };
    }
  }

  // 3. Blind-passing on a famous Naples icon or high-scoring guide legend
  if (decision === "left" && blind) {
    const custom = LEGEND_PASS_QUIPS[pizza.id];
    if (custom) {
      return { title: "Blind Betrayal", line: custom, tone: "legend" };
    }
    const intel = intelFor(pizza.id);
    const hist = historyFor(pizza.id);
    if (intel?.guides?.gamberoRosso === 3) {
      return {
        title: "Bold Rejection",
        line: "You just passed on a Gambero Rosso Tre Spicchi legend (" + pizza.pizzeria + "). Zero fear.",
        tone: "legend",
      };
    }
    if (intel?.guides?.leCentenarie && hist?.founded) {
      return {
        title: "History Rejected",
        line: "Cold-sliced " + pizza.pizzeria + " (est. " + hist.founded + "). A century of oven heat, gone in a flick.",
        tone: "legend",
      };
    }
  }

  // 4. Escalated 5+ streak interventions
  if (decision === "left" && passStreak >= 5 && passStreak % 5 === 0) {
    return {
      title: "Nonna Intervention",
      line: passStreak + " passes in a row. A Neapolitan nonna just crossed herself in Spaccanapoli.",
      tone: "streak",
    };
  }
  if (yes && yesStreak >= 5 && yesStreak % 5 === 0) {
    return {
      title: "Stomach Capacity Alert",
      line: yesStreak + " yeses straight. You have a few days in Naples and 1 human digestive tract.",
      tone: "streak",
    };
  }

  // 5. Periodic visual-trait roasts on yes swipes (fires every 4th yes so it stays fresh, not spammy)
  if (yes && swipeCount > 0 && swipeCount % 4 === 0) {
    const traitKey =
      pizza.char === "Heavy char"
        ? "Heavy char"
        : pizza.crustHeight === "Tall canotto"
          ? "Tall canotto"
          : pizza.style === "Ruota di Carro"
            ? "Ruota di Carro"
            : pizza.cheese === "Chunky bufala"
              ? "Chunky bufala"
              : pizza.balance === "Saucy"
                ? "Saucy"
                : null;
    if (traitKey && TRAIT_YES_QUIPS[traitKey]) {
      return {
        line: pick(TRAIT_YES_QUIPS[traitKey], swipeCount),
        tone: "trait",
      };
    }
  }

  return null;
}

const UNDO_ROASTS = [
  "Second thoughts already? Texting your ex at 1 AM energy.",
  "Another undo. Commitment issues confirmed.",
  "Undo #3. The pizzaiolo put the peel down and is staring at you.",
  "Fourth undo. At this point just move to Naples and try all 118.",
  "Still undoing. The dough has finished a second fermentation.",
];

export function undoReaction(undoCount: number): string {
  const idx = Math.max(0, Math.min(UNDO_ROASTS.length - 1, undoCount - 1));
  return UNDO_ROASTS[idx];
}

export function peekBlindReaction(pizzaId: string): string {
  const intel = intelFor(pizzaId);
  if (intel?.guides?.michelinGuide) {
    return "Oh, suddenly interested now that you saw the Michelin Guide badge?";
  }
  if (intel?.guides?.top50Pizza) {
    return "Peeking mid-swipe and spotted a 50 Top Pizza badge. Stay objective.";
  }
  return "Peeking at the name mid-swipe. The AVPN Integrity Committee has logged this.";
}

const ZOOM_ROASTS = [
  "Enhancing the cornicione at 200%. CSI: Forcella.",
  "Zooming in on the leopard spotting like a forensic dough detective.",
  "Checking the mozzarella melt up close. Respect the thoroughness.",
];

export function crustZoomReaction(zoomCount: number): string {
  return ZOOM_ROASTS[Math.abs(zoomCount) % ZOOM_ROASTS.length];
}

export function triggerHaptic(kind: "light" | "must" | "match") {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    if (kind === "light") navigator.vibrate(10);
    else if (kind === "must") navigator.vibrate([14, 30, 22]);
    else navigator.vibrate([16, 40, 16, 40, 26]);
  } catch {
    /* ignore unsupported haptic APIs */
  }
}
