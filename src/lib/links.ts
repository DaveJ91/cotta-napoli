import { mapsUrl, type Pizza } from "../data/pizzas";

export const NAPOLI_MAP_BASE = "https://davej91.github.io/napoli-map/";

export function napoliMapUrl(pizza: Pizza): string {
  return NAPOLI_MAP_BASE + "?spot=" + encodeURIComponent(pizza.id);
}

export { mapsUrl };
