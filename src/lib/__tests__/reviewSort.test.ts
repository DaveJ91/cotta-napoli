import { describe, expect, it } from "vitest";
import { pizzaRelevanceScore, sortReviewsPizzaFirst } from "../reviewSort";

describe("sortReviewsPizzaFirst", () => {
  it("surfaces reviews describing crust, dough, and Margherita above generic queue reviews", () => {
    const reviews = [
      { author: "A", rating: 4, relativeTime: "1w ago", text: "Long wait outside, friendly staff, quick seating." },
      {
        author: "B",
        rating: 5,
        relativeTime: "2w ago",
        text: "Unreal Margherita with airy blistered crust, San Marzano tomato, and creamy fior di latte.",
      },
      { author: "C", rating: 5, relativeTime: "3w ago", text: "Great vibe and fair prices." },
      { author: "D", rating: 5, relativeTime: "1m ago", text: "Soft wood-fired dough and fresh basil." },
    ];
    const sorted = sortReviewsPizzaFirst(reviews);
    expect(sorted[0].author).toBe("B");
    expect(sorted[1].author).toBe("D");
    expect(sorted[2].author).toBe("A");
    expect(sorted[3].author).toBe("C");
  });

  it("scores dough and Margherita mentions higher than generic praise", () => {
    expect(pizzaRelevanceScore("Airy cornicione and balanced Margherita")).toBeGreaterThan(
      pizzaRelevanceScore("Nice waiter and fast table"),
    );
  });
});
