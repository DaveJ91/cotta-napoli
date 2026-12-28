import type { Pizza } from "../data/pizzas";

export interface RedactSegment {
  text: string;
  redacted: boolean;
}

// Common generic Italian/pizza words we must NOT redact from normal review sentences.
const STOP_WORDS = new Set([
  "pizzeria",
  "antica",
  "pizza",
  "pizze",
  "margherita",
  "napoli",
  "naples",
  "italia",
  "italy",
  "trattoria",
  "osteria",
  "ristorante",
  "fratelli",
  "sorelle",
  "figlio",
  "figlia",
  "figlie",
  "cantina",
  "palazzo",
  "terrazza",
  "centro",
  "storico",
  "piazza",
  "corso",
  "viale",
  "largo",
  "salita",
  "vicolo",
  "porta",
  "borgo",
  "nuova",
  "vecchia",
  "grande",
  "piccola",
  "della",
  "dello",
  "delle",
  "degli",
  "dalla",
  "santo",
  "santa",
  "santi",
  "olio",
  "forno",
  "farina",
  "impasto",
  "pomodoro",
  "bianco",
  "nero",
  "fresco",
  "maturo",
  "popolo",
  "mare",
  "acqua",
  "mille",
  "gourmet",
  "boutique",
  "crazy",
  "regina",
  "oltre",
  "basta",
  "prima",
  "oggi",
  "domani",
  "ieri",
  "tavolo",
  "riservato",
  "viaggio",
  "benvenuti",
  "palato",
  "fortuna",
  "vittoria",
  "storia",
  "locale",
  "vero",
  "verace",
  "veraci",
  "maestri",
  "pizzaioli",
  "pizzaiolo",
  "notizia",
  "alba",
  "stella",
  "doro",
]);

function stripDiacritics(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildAccentInsensitivePattern(term: string): string {
  const clean = stripDiacritics(term.trim());
  let out = "";
  for (const ch of clean) {
    if (/[aA]/.test(ch)) out += "[aàáâãäåAÀÁÂÃÄÅ]";
    else if (/[eE]/.test(ch)) out += "[eèéêëEÈÉÊË]";
    else if (/[iI]/.test(ch)) out += "[iìíîïIÌÍÎÏ]";
    else if (/[oO]/.test(ch)) out += "[oòóôõöOÒÓÔÕÖ]";
    else if (/[uU]/.test(ch)) out += "[uùúûüUÙÚÛÜ]";
    else if (/\s/.test(ch)) out += "\\s+";
    else out += escapeRegex(ch);
  }
  return out;
}

/**
 * Extracts identifying phrases (full pizzeria name, distinctive tokens, neighbourhood,
 * and optional extra surnames/clues) so Blind Mode can redact spoiler mentions.
 */
export function spoilerTermsFor(
  pizza: Pick<Pizza, "pizzeria" | "neighbourhood">,
  extraTerms?: readonly string[],
): string[] {
  const terms = new Set<string>();
  const addPhrase = (raw: string) => {
    const t = raw.trim();
    if (t.length >= 4) terms.add(t);
  };

  addPhrase(pizza.pizzeria);
  if (pizza.neighbourhood && stripDiacritics(pizza.neighbourhood).toLowerCase() !== "napoli") {
    addPhrase(pizza.neighbourhood);
  }

  // Also add individual distinctive name words (e.g. "Sorbillo", "Michele", "Vitagliano", "Kalò", "Starita").
  const words = pizza.pizzeria.split(/[\s'"`.,/()-]+/).filter(Boolean);
  for (const w of words) {
    const norm = stripDiacritics(w).toLowerCase();
    if (norm.length >= 4 && !STOP_WORDS.has(norm)) {
      terms.add(w);
    }
  }

  if (extraTerms) {
    for (const extra of extraTerms) {
      addPhrase(extra);
    }
  }

  // Match longest phrases first so "Gino Sorbillo" redacts as one block instead of two.
  return [...terms].sort((a, b) => b.length - a.length);
}

export function redactSegments(
  text: string,
  pizza: Pick<Pizza, "pizzeria" | "neighbourhood">,
  blind: boolean,
  extraTerms?: readonly string[],
): RedactSegment[] {
  if (!blind || !text) return [{ text, redacted: false }];
  const terms = spoilerTermsFor(pizza, extraTerms);
  if (terms.length === 0) return [{ text, redacted: false }];

  const pattern = terms.map((t) => "\\b" + buildAccentInsensitivePattern(t) + "\\b").join("|");
  const re = new RegExp(pattern, "gi");

  const out: RedactSegment[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > cursor) {
      out.push({ text: text.slice(cursor, match.index), redacted: false });
    }
    out.push({ text: match[0], redacted: true });
    cursor = match.index + match[0].length;
    if (match[0].length === 0) re.lastIndex += 1;
  }
  if (cursor < text.length) {
    out.push({ text: text.slice(cursor), redacted: false });
  }
  return out.length ? out : [{ text, redacted: false }];
}

export function redactPlainText(
  text: string,
  pizza: Pick<Pizza, "pizzeria" | "neighbourhood">,
  blind: boolean,
  extraTerms?: readonly string[],
): string {
  return redactSegments(text, pizza, blind, extraTerms)
    .map((seg) => (seg.redacted ? "[REDACTED]" : seg.text))
    .join("");
}
