import type { GoogleReview } from "../data/reviews";

const PIZZA_SIGNALS: readonly [RegExp, number][] = [
  [/\bmargherita\b/i, 4],
  [/\b(crust|cornicione|rim|dough|impasto)\b/i, 4],
  [/\b(char|leopard|blister|wood[- ]?fired|forno|oven)\b/i, 3],
  [/\b(mozzarella|fior di latte|bufala|buffalo|cheese)\b/i, 3],
  [/\b(tomato|san marzano|sauce|basil|oil)\b/i, 2],
  [/\b(airy|soft|light|fluffy|crispy|chewy|melt|fold|slice|pizza)\b/i, 1],
];

/** Scores how specifically a review talks about the pizza itself vs generic queue/service. */
export function pizzaRelevanceScore(text: string): number {
  let score = 0;
  for (const [pattern, weight] of PIZZA_SIGNALS) {
    if (pattern.test(text)) score += weight;
  }
  return score;
}

/**
 * Sorts reviews so ones discussing the pizza, crust, dough, or Margherita rise to the top,
 * while preserving Google's original relevance order on ties.
 */
export function sortReviewsPizzaFirst(reviews: readonly GoogleReview[]): GoogleReview[] {
  return reviews
    .map((rev, idx) => ({ rev, idx, score: pizzaRelevanceScore(rev.text) }))
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map((entry) => entry.rev);
}
