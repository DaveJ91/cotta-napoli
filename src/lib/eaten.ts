export interface EatenEntry {
  eaten: boolean;
  rating?: number;
  note?: string;
  visitedAt: number;
}

export type EatenMap = Record<string, EatenEntry>;

export const LS_EATEN = "cotta.eaten.v1";
