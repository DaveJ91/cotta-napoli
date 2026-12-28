import { mapsUrl, type Pizza } from "../data/pizzas";
import { intelFor } from "../data/reviews";

/** Opens the exact Google Maps place listing when cached, falling back to a Google Maps search. */
export function googleMapsUrl(pizza: Pizza): string {
  return intelFor(pizza.id)?.google?.url ?? mapsUrl(pizza);
}

export { mapsUrl };
