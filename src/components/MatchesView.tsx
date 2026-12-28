import { lazy, Suspense, useMemo, useState } from "react";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { chatForWith } from "../data/quips";
import { TIER_LABEL, TIER_NOTE, USER_LABEL, isYes, rankMatches, type RankedRow, type Tier } from "../lib/analysis";
import type { EatenMap } from "../lib/eaten";
import { mapsUrl, napoliMapUrl } from "../lib/links";
import type { Swipe, SwipeMap, UserId } from "../lib/store";
import { PizzaInspectSheet } from "./PizzaInspectSheet";

const BracketSheet = lazy(() => import("./BracketSheet").then((m) => ({ default: m.BracketSheet })));

const TIERS: Tier[] = ["double", "super", "both", "onesided"];
type EatenFilter = "all" | "todo" | "eaten";

function guestRank(swipes: SwipeMap, pizzaById: Record<string, Pizza>): Record<Tier, RankedRow[]> {
  const out: Record<Tier, RankedRow[]> = {
    double: [],
    super: [],
    both: [],
    onesided: [],
  };
  for (const swipe of Object.values(swipes)) {
    if (!isYes(swipe)) continue;
    const pizza = pizzaById[swipe.pizzaId];
    if (!pizza) continue;
    const tier: Tier = swipe.decision === "up" ? "super" : "onesided";
    out[tier].push({ pizza, tier, david: swipe, score: swipe.decision === "up" ? 3 : 2 });
  }
  return out;
}

function Badge({ user, s }: { user: UserId; s?: Swipe }) {
  const cls = !s ? "none" : s.decision === "up" ? "up" : s.decision === "right" ? "yes" : "no";
  return (
    <span className={"badge badge-" + cls}>
      {USER_LABEL[user]}: {s ? (s.decision === "up" ? "★ Must Eat" : s.decision === "right" ? "♥ Yes" : "✕ Pass") : "not yet"}
    </span>
  );
}

export function MatchesView({
  pizzas,
  pizzaById,
  chatPreviews,
  swipes,
  guest,
  blind,
  unmatched,
  eaten,
  onUnmatch,
  onToggleEaten,
  onUpdateEaten,
}: {
  pizzas: Pizza[];
  pizzaById: Record<string, Pizza>;
  chatPreviews?: string[];
  swipes: SwipeMap;
  guest: boolean;
  blind: boolean;
  unmatched: string[];
  eaten: EatenMap;
  onUnmatch: (id: string) => void;
  onToggleEaten: (id: string) => void;
  onUpdateEaten: (id: string, patch: { rating?: number; note?: string }) => void;
}) {
  const [filter, setFilter] = useState<EatenFilter>("all");
  const [bracketOpen, setBracketOpen] = useState(false);
  const [inspectPizza, setInspectPizza] = useState<Pizza | null>(null);

  const visibleByTier = useMemo(() => {
    const ranked = guest ? guestRank(swipes, pizzaById) : rankMatches(swipes, pizzas);
    const hidden = new Set(unmatched);
    return {
      double: ranked.double.filter((row) => !hidden.has(row.pizza.id)),
      super: ranked.super.filter((row) => !hidden.has(row.pizza.id)),
      both: ranked.both.filter((row) => !hidden.has(row.pizza.id)),
      onesided: ranked.onesided.filter((row) => !hidden.has(row.pizza.id)),
    };
  }, [swipes, guest, unmatched, pizzas, pizzaById]);

  const allShortlist = useMemo(
    () => TIERS.flatMap((t) => visibleByTier[t]),
    [visibleByTier],
  );
  const total = allShortlist.length;
  const eatenCount = allShortlist.filter((row) => eaten[row.pizza.id]?.eaten).length;
  const todoCount = total - eatenCount;

  const filteredByTier = useMemo(() => {
    const matchFilter = (row: RankedRow) => {
      const isEaten = !!eaten[row.pizza.id]?.eaten;
      if (filter === "eaten") return isEaten;
      if (filter === "todo") return !isEaten;
      return true;
    };
    return {
      double: visibleByTier.double.filter(matchFilter),
      super: visibleByTier.super.filter(matchFilter),
      both: visibleByTier.both.filter(matchFilter),
      onesided: visibleByTier.onesided.filter(matchFilter),
    };
  }, [visibleByTier, eaten, filter]);

  const filteredTotal = TIERS.reduce((n, t) => n + filteredByTier[t].length, 0);
  const bracketCandidates = useMemo(() => allShortlist.map((r) => r.pizza), [allShortlist]);

  return (
    <section className="page" aria-label="Matches">
      <div className="matches-head">
        <div>
          <h2 className="page-title">The Shortlist</h2>
          <p className="page-sub">
            {guest ? "Your guest shortlist. Nothing here is saved." : "Ranked by how much you both wanted it. Names revealed."}
          </p>
        </div>
        {total >= 2 && (
          <button type="button" className="btn bracket-launch" onClick={() => setBracketOpen(true)}>
            1v1 Bracket
          </button>
        )}
      </div>

      {total > 0 && (
        <div className="matches-bar" role="group" aria-label="Filter shortlist by trip status">
          {(
            [
              ["all", "All (" + total + ")"],
              ["todo", "To eat (" + todoCount + ")"],
              ["eaten", "Eaten (" + eatenCount + ")"],
            ] as [EatenFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={"filter-pill" + (filter === id ? " on" : "")}
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {total === 0 && <p className="empty">No yeses yet. Go swipe some Margheritas.</p>}
      {total > 0 && filteredTotal === 0 && (
        <p className="empty">
          {filter === "eaten" ? "None ticked off in Napoli yet. Mark a match eaten once you visit." : "You ate every pizza on your shortlist. Respect."}
        </p>
      )}

      {TIERS.map((t) =>
        filteredByTier[t].length ? (
          <div key={t} className="tier">
            <div className="tier-head">
              <h3>{TIER_LABEL[t]}</h3>
              <span>{TIER_NOTE[t]}</span>
            </div>
            <ul className="rows">
              {filteredByTier[t].map((row) => {
                const trip = eaten[row.pizza.id];
                const isEaten = !!trip?.eaten;
                return (
                  <li key={row.pizza.id} className={"row" + (isEaten ? " row-eaten" : "")}>
                    <button
                      type="button"
                      className="thumb-btn"
                      onClick={() => setInspectPizza(row.pizza)}
                      aria-label={"Inspect " + row.pizza.pizzeria + " scores and reviews"}
                    >
                      <img className="thumb" src={row.pizza.photo} alt="" loading="lazy" />
                    </button>
                    <div className="row-body">
                      <div className="row-top">
                        <div className="row-title-block">
                          <button type="button" className="row-name-btn" onClick={() => setInspectPizza(row.pizza)}>
                            {row.pizza.pizzeria}
                          </button>
                          <div className="row-meta">
                            {row.pizza.neighbourhood} · {STYLE_LABEL[row.pizza.style]}
                          </div>
                        </div>
                        <div className="row-links">
                          <a className="maps" href={mapsUrl(row.pizza)} target="_blank" rel="noreferrer">
                            Maps
                          </a>
                          <a className="maps maps-napoli" href={napoliMapUrl(row.pizza)} target="_blank" rel="noreferrer">
                            Napoli Map
                          </a>
                        </div>
                      </div>
                      <div className="badges">
                        {guest ? (
                          <span className="badge badge-yes">Your pick</span>
                        ) : (
                          <>
                            <Badge user="david" s={row.david} />
                            <Badge user="ale" s={row.ale} />
                          </>
                        )}
                      </div>
                      <p className="chat-preview">{chatForWith(row.pizza.id, chatPreviews)}</p>

                      {isEaten && (
                        <div className="eaten-panel">
                          <div className="eaten-rate-row">
                            <span className="eaten-rate-label">Reality score</span>
                            <div className="eaten-scores" role="group" aria-label={"Reality score for " + row.pizza.pizzeria}>
                              {[6, 7, 8, 9, 10].map((score) => (
                                <button
                                  key={score}
                                  type="button"
                                  className={"score-dot" + (trip.rating === score ? " on" : "")}
                                  onClick={() => onUpdateEaten(row.pizza.id, { rating: score })}
                                  aria-pressed={trip.rating === score}
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                          </div>
                          <input
                            type="text"
                            className="eaten-note-input"
                            maxLength={140}
                            value={trip.note ?? ""}
                            placeholder="Trip note (queue, char, vibe)..."
                            aria-label={"Trip note for " + row.pizza.pizzeria}
                            onChange={(e) => onUpdateEaten(row.pizza.id, { note: e.target.value })}
                          />
                        </div>
                      )}

                      <div className="row-foot">
                        <button
                          type="button"
                          className={"eaten-toggle" + (isEaten ? " on" : "")}
                          onClick={() => onToggleEaten(row.pizza.id)}
                          aria-pressed={isEaten}
                        >
                          {isEaten ? "✓ Eaten in Napoli" : "Mark eaten"}
                        </button>
                        <button className="unmatch-btn" type="button" onClick={() => onUnmatch(row.pizza.id)}>
                          Unmatch
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null,
      )}

      {bracketOpen && (
        <Suspense fallback={null}>
          <BracketSheet
            candidates={bracketCandidates}
            initialBlind={blind}
            onClose={() => setBracketOpen(false)}
          />
        </Suspense>
      )}

      {inspectPizza && (
        <PizzaInspectSheet pizza={inspectPizza} blind={false} onClose={() => setInspectPizza(null)} />
      )}
    </section>
  );
}
