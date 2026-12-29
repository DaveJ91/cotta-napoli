import { useEffect, useMemo, useState } from "react";
import {
  PIZZAS,
  type CentreBalance,
  type CharLevel,
  type CheeseLook,
  type CrustHeight,
  type MargheritaStyle,
  type Pizza,
} from "../data/pizzas";
import { DEFAULT_QUIPS, type QuipBank } from "../data/quips";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

const LS_CATALOG_PIZZAS = "cotta.catalog.pizzas.v2";
const LS_CATALOG_QUIPS = "cotta.catalog.quips.v1";

export interface PizzaCardRow {
  id: string;
  photo_url: string;
  pizzeria: string;
  neighbourhood: string;
  address: string;
  style: string;
  crust_height: string;
  char_level: string;
  centre_balance: string;
  cheese_look: string;
  bio: string;
  intent: string;
  prompt_label: string;
  prompt: string;
  credit: string | null;
  essentials: string[] | null;
  anthem: string;
}

export interface QuipRow {
  category: string;
  body: string;
  sort_order?: number;
}

const VALID_STYLES = new Set<MargheritaStyle>(["Classic", "Ruota di Carro", "Canotto", "Contemporary"]);
const VALID_CRUST_HEIGHTS = new Set<CrustHeight>(["Thin rim", "Medium puff", "Tall canotto"]);
const VALID_CHAR_LEVELS = new Set<CharLevel>(["Light bake", "Balanced leopard", "Heavy char"]);
const VALID_BALANCES = new Set<CentreBalance>(["Saucy", "Balanced", "Cheesy & melty"]);
const VALID_CHEESES = new Set<CheeseLook>(["Melted fior di latte", "Chunky bufala"]);

export function mapPizzaCardRow(row: PizzaCardRow): Pizza | null {
  if (!row || typeof row.id !== "string" || typeof row.pizzeria !== "string") return null;
  const style: MargheritaStyle = VALID_STYLES.has(row.style as MargheritaStyle)
    ? (row.style as MargheritaStyle)
    : "Classic";
  const crustHeight: CrustHeight = VALID_CRUST_HEIGHTS.has(row.crust_height as CrustHeight)
    ? (row.crust_height as CrustHeight)
    : "Medium puff";
  const char: CharLevel = VALID_CHAR_LEVELS.has(row.char_level as CharLevel)
    ? (row.char_level as CharLevel)
    : "Balanced leopard";
  const balance: CentreBalance = VALID_BALANCES.has(row.centre_balance as CentreBalance)
    ? (row.centre_balance as CentreBalance)
    : "Balanced";
  const cheese: CheeseLook = VALID_CHEESES.has(row.cheese_look as CheeseLook)
    ? (row.cheese_look as CheeseLook)
    : "Melted fior di latte";
  const essentials =
    Array.isArray(row.essentials) && row.essentials.length > 0 ? row.essentials : [crustHeight, char, balance];
  return {
    id: row.id,
    photo: row.photo_url,
    pizzeria: row.pizzeria,
    neighbourhood: row.neighbourhood,
    address: row.address,
    style,
    crustHeight,
    char,
    balance,
    cheese,
    bio: row.bio,
    intent: row.intent,
    promptLabel: row.prompt_label || "Looking for",
    prompt: row.prompt || row.bio,
    credit: row.credit ?? "",
    essentials,
    anthem: row.anthem ?? "",
  };
}

export function buildQuipBank(rows: readonly QuipRow[], fallback: QuipBank = DEFAULT_QUIPS): QuipBank {
  const byCat = new Map<string, string[]>();
  for (const r of rows) {
    if (!r || typeof r.category !== "string" || typeof r.body !== "string") continue;
    const trimmed = r.body.trim();
    if (!trimmed) continue;
    const bucket = byCat.get(r.category);
    if (bucket) bucket.push(trimmed);
    else byCat.set(r.category, [trimmed]);
  }
  const list = (cat: string, def: string[]) => {
    const found = byCat.get(cat);
    return found && found.length > 0 ? found : def;
  };
  const single = (cat: string, def: string) => {
    const found = byCat.get(cat);
    return found && found.length > 0 ? found[0] : def;
  };
  return {
    fastSwipe: list("fast_swipe", fallback.fastSwipe),
    leftStreak: list("left_streak", fallback.leftStreak),
    rightStreak: list("right_streak", fallback.rightStreak),
    superLike: list("super_like", fallback.superLike),
    blindOn: list("blind_on", fallback.blindOn),
    blindOff: list("blind_off", fallback.blindOff),
    loop: list("loop", fallback.loop),
    hesitation: list("hesitation", fallback.hesitation),
    oven: list("oven", fallback.oven),
    reportReasons: list("report_reason", fallback.reportReasons),
    chatPreviews: list("chat_preview", fallback.chatPreviews),
    unmatch: list("unmatch", fallback.unmatch),
    compatTails: list("compat_tail", fallback.compatTails),
    openingLines: list("opening_line", fallback.openingLines),
    revealLeft: list("reveal_left", fallback.revealLeft),
    revealRight: list("reveal_right", fallback.revealRight),
    revealUp: list("reveal_up", fallback.revealUp),
    goldCopy: single("gold_copy", fallback.goldCopy),
    reportDone: single("report_done", fallback.reportDone),
    outOfSupers: single("out_of_supers", fallback.outOfSupers),
  };
}

function readCached<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeCached(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* ignore storage quota errors */
  }
}

export type CatalogSource = "bundled" | "cache" | "supabase";

export function useCottaCatalog() {
  const [pizzas, setPizzas] = useState<Pizza[]>(() => {
    if (!isSupabaseConfigured) return PIZZAS;
    const cached = readCached<Pizza[]>(LS_CATALOG_PIZZAS, []);
    return cached.length > 0 ? cached : PIZZAS;
  });
  const [quips, setQuips] = useState<QuipBank>(() => {
    if (!isSupabaseConfigured) return DEFAULT_QUIPS;
    return readCached<QuipBank>(LS_CATALOG_QUIPS, DEFAULT_QUIPS);
  });
  const [source, setSource] = useState<CatalogSource>(() => {
    if (!isSupabaseConfigured) return "bundled";
    const cached = readCached<Pizza[]>(LS_CATALOG_PIZZAS, []);
    return cached.length > 0 ? "cache" : "bundled";
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    const load = async () => {
      try {
        const sb = await getSupabaseClient();
        if (!sb || !active) return;
        const [cardsRes, quipsRes] = await Promise.all([
          sb.from("v_pizza_cards").select("*").order("sort_order", { ascending: true }),
          sb.from("quips").select("category, body, sort_order").eq("active", true).order("sort_order", { ascending: true }),
        ]);
        if (!active) return;

        let loadedAny = false;
        if (!cardsRes.error && Array.isArray(cardsRes.data) && cardsRes.data.length > 0) {
          const mapped = (cardsRes.data as PizzaCardRow[])
            .map(mapPizzaCardRow)
            .filter((p): p is Pizza => p !== null);
          if (mapped.length > 0) {
            setPizzas(mapped);
            writeCached(LS_CATALOG_PIZZAS, mapped);
            loadedAny = true;
          }
        }

        if (!quipsRes.error && Array.isArray(quipsRes.data) && quipsRes.data.length > 0) {
          const nextQuips = buildQuipBank(quipsRes.data as QuipRow[], DEFAULT_QUIPS);
          setQuips(nextQuips);
          writeCached(LS_CATALOG_QUIPS, nextQuips);
          loadedAny = true;
        }

        if (loadedAny) setSource("supabase");
      } catch {
        /* offline: cached or bundled catalog stays active */
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const pizzaById = useMemo<Record<string, Pizza>>(
    () => Object.fromEntries(pizzas.map((p) => [p.id, p])),
    [pizzas],
  );

  return { pizzas, pizzaById, quips, source };
}
