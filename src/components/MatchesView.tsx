import { lazy, Suspense, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { chatForWith } from "../data/quips";
import { intelFor } from "../data/reviews";
import {
  SOLO_TIER_LABEL,
  SOLO_TIER_NOTE,
  TIER_LABEL,
  TIER_NOTE,
  rankMatches,
  type Participant,
  type RankedRow,
  type Tier,
} from "../lib/analysis";
import { buildCrawlZones, buildWalkingRouteUrl, estimateCrawlWalk } from "../lib/crawls";
import type { EatenMap } from "../lib/eaten";
import { googleMapsUrl } from "../lib/links";
import type { Swipe, SwipeMap } from "../lib/store";
import { MapPinIcon } from "./Icons";
import { PizzaInspectSheet } from "./PizzaInspectSheet";

const BracketSheet = lazy(() => import("./BracketSheet").then((m) => ({ default: m.BracketSheet })));
const NapoliMapView = lazy(() => import("./NapoliMapView").then((m) => ({ default: m.NapoliMapView })));
const RouletteSheet = lazy(() => import("./RouletteSheet").then((m) => ({ default: m.RouletteSheet })));

const TIERS: Tier[] = ["double", "super", "both", "onesided"];
type EatenFilter = "all" | "todo" | "eaten";
type MatchesMode = "list" | "map" | "crawls";

function Badge({ label, s }: { label: string; s?: Swipe }) {
  const cls = !s ? "none" : s.decision === "up" ? "up" : s.decision === "right" ? "yes" : "no";
  return (
    <span className={"badge badge-" + cls}>
      {label}: {s ? (s.decision === "up" ? "★ Must Eat" : s.decision === "right" ? "♥ Yes" : "✕ Pass") : "not yet"}
    </span>
  );
}

export function MatchesView({
  pizzas,
  chatPreviews,
  swipes,
  me,
  partner,
  roomId,
  signedIn,
  blind,
  dark = false,
  unmatched,
  eaten,
  onUnmatch,
  onToggleEaten,
  onUpdateEaten,
  onGoSwipe,
  onOpenRoom,
}: {
  pizzas: Pizza[];
  chatPreviews?: string[];
  swipes: SwipeMap;
  me: Participant;
  partner: Participant | null;
  roomId: string | null;
  signedIn: boolean;
  blind: boolean;
  dark?: boolean;
  unmatched: string[];
  eaten: EatenMap;
  onUnmatch: (id: string) => void;
  onToggleEaten: (id: string) => void;
  onUpdateEaten: (id: string, patch: { rating?: number; note?: string }) => void;
  onGoSwipe: () => void;
  onOpenRoom: () => void;
}) {
  const [mode, setMode] = useState<MatchesMode>("list");
  const [filter, setFilter] = useState<EatenFilter>("all");
  const [bracketOpen, setBracketOpen] = useState(false);
  const [rouletteOpen, setRouletteOpen] = useState(false);
  const [excludedStops, setExcludedStops] = useState<Record<string, boolean>>({});
  const [inspectPizza, setInspectPizza] = useState<Pizza | null>(null);

  const visibleByTier = useMemo(() => {
    const ranked = rankMatches(swipes, me.id, partner?.id, pizzas);
    const hidden = new Set(unmatched);
    return {
      double: ranked.double.filter((row) => !hidden.has(row.pizza.id)),
      super: ranked.super.filter((row) => !hidden.has(row.pizza.id)),
      both: ranked.both.filter((row) => !hidden.has(row.pizza.id)),
      onesided: ranked.onesided.filter((row) => !hidden.has(row.pizza.id)),
    };
  }, [swipes, me.id, partner?.id, unmatched, pizzas]);

  const allShortlist = useMemo(() => TIERS.flatMap((t) => visibleByTier[t]), [visibleByTier]);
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
  const rouletteCandidates = useMemo(() => {
    const todo = allShortlist.filter((r) => !eaten[r.pizza.id]?.eaten).map((r) => r.pizza);
    return todo.length >= 2 ? todo : bracketCandidates;
  }, [allShortlist, eaten, bracketCandidates]);
  const crawlZones = useMemo(() => buildCrawlZones(allShortlist), [allShortlist]);

  const tierLabels = partner ? TIER_LABEL : SOLO_TIER_LABEL;
  const tierNotes = partner ? TIER_NOTE : SOLO_TIER_NOTE;

  return (
    <section className="page" aria-label="Matches">
      <div className="matches-head">
        <div>
          <h2 className="page-title">The Shortlist</h2>
          <p className="page-sub">
            {partner
              ? "Ranked by how much " + me.label + " and " + partner.label + " both wanted it. Names revealed."
              : roomId && signedIn
                ? "Room " + roomId + " is live. Share the invite link to match pizzas together."
                : signedIn
                  ? "Your synced Naples shortlist. Create a Trip Room anytime to match with someone."
                  : "Your shortlist, saved locally in this browser. Names revealed."}
          </p>
        </div>
        <div className="matches-head-actions">
          <button type="button" className="btn room-launch" onClick={onOpenRoom}>
            {roomId && signedIn ? "Room " + roomId : "Trip Room"}
          </button>
          {total >= 2 && (
            <button type="button" className="btn bracket-launch" onClick={() => setBracketOpen(true)}>
              1v1 Bracket
            </button>
          )}
        </div>
      </div>

      <div className="matches-mode-tabs" role="tablist" aria-label="Shortlist view mode">
        {(
          [
            ["list", "List"],
            ["map", "Map"],
            ["crawls", "Pizza Crawls"],
          ] as [MatchesMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={"mode-tab" + (mode === id ? " on" : "")}
            onClick={() => setMode(id)}
          >
            {mode === id && (
              <motion.span
                layoutId="matches-mode-pill"
                className="mode-pill-bg"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                aria-hidden="true"
              />
            )}
            <span className="pill-label">
              {id === "map" && <MapPinIcon />}
              {label}
            </span>
          </button>
        ))}
      </div>

      {rouletteCandidates.length >= 2 && (
        <button type="button" className="hangry-btn" onClick={() => setRouletteOpen(true)}>
          <span className="hangry-emoji" aria-hidden="true">🎰🤌</span>
          <span className="hangry-text">
            <strong>We&apos;re starving, pick one!</strong>
            <small>Spin {rouletteCandidates.length} shortlisted ovens</small>
          </span>
          <span className="hangry-go" aria-hidden="true">Spin →</span>
        </button>
      )}

      {mode === "map" && (
        <Suspense fallback={<div className="page-loading">Loading Napoli map...</div>}>
          <NapoliMapView
            pizzas={pizzas}
            shortlist={allShortlist}
            eaten={eaten}
            dark={dark}
            onInspect={setInspectPizza}
          />
        </Suspense>
      )}

      {mode === "crawls" && (
        <div className="crawl-list">
          {crawlZones.length === 0 ? (
            <div className="empty-cta">
              <p className="empty">Swipe yes on a few Margheritas to generate walkable Naples pizza crawls.</p>
              <button type="button" className="btn primary" onClick={onGoSwipe}>
                Start swiping →
              </button>
            </div>
          ) : (
            crawlZones.map((zone) => {
              const activeRows = zone.rows.filter((r) => !excludedStops[zone.id + ":" + r.pizza.id]);
              const walk = estimateCrawlWalk(activeRows);
              const activeRouteUrl = buildWalkingRouteUrl(activeRows);
              return (
                <article key={zone.id} className="crawl-card">
                  <div className="crawl-head">
                    <div>
                      <h3 className="crawl-title">{zone.name}</h3>
                      <p className="crawl-sub">{zone.subtitle}</p>
                    </div>
                    <div className="crawl-stats">
                      <span className="crawl-count">
                        {activeRows.length}/{zone.rows.length} {zone.rows.length === 1 ? "stop" : "stops"}
                      </span>
                      {zone.avgGoogle !== null && <span className="crawl-avg">★ {zone.avgGoogle.toFixed(1)} avg</span>}
                    </div>
                  </div>
                  {activeRows.length > 0 && (
                    <div className="crawl-telemetry" aria-label="Crawl walking and survival stats">
                      {activeRows.length > 1 && (
                        <span className="crawl-tele-chip">
                          🚶 {walk.distanceKm} km · ~{walk.walkMinutes} min
                        </span>
                      )}
                      <span className="crawl-tele-chip">☕ {walk.espressos} {walk.espressos === 1 ? "espresso" : "espressos"}</span>
                      <span className="crawl-tele-chip">👖 {walk.waistband}</span>
                    </div>
                  )}
                  <div className="crawl-stops">
                    {zone.rows.map((row, idx) => {
                      const stopKey = zone.id + ":" + row.pizza.id;
                      const isIncluded = !excludedStops[stopKey];
                      const gRating = intelFor(row.pizza.id)?.google?.rating;
                      return (
                        <div key={row.pizza.id} className={"crawl-stop-wrap" + (isIncluded ? "" : " is-off")}>
                          <button
                            type="button"
                            className={"crawl-stop-check" + (isIncluded ? " on" : "")}
                            aria-pressed={isIncluded}
                            aria-label={(isIncluded ? "Exclude " : "Include ") + row.pizza.pizzeria + " from route"}
                            onClick={() =>
                              setExcludedStops((prev) => ({ ...prev, [stopKey]: !prev[stopKey] }))
                            }
                          >
                            {isIncluded ? "✓" : "+"}
                          </button>
                          <button
                            type="button"
                            className="crawl-stop-pill"
                            onClick={() => setInspectPizza(row.pizza)}
                          >
                            <span className="crawl-num">{idx + 1}</span>
                            <span className="crawl-stop-name">{row.pizza.pizzeria}</span>
                            {gRating && <span className="crawl-stop-score">★ {gRating.toFixed(1)}</span>}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <a
                    className={"btn primary crawl-route-btn" + (activeRows.length === 0 ? " disabled-link" : "")}
                    href={activeRouteUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-disabled={activeRows.length === 0}
                    onClick={(e) => {
                      if (activeRows.length === 0) e.preventDefault();
                    }}
                  >
                    {activeRows.length === 0
                      ? "Select at least one stop"
                      : activeRows.length > 1
                        ? "Open " + activeRows.length + "-stop walking route in Google Maps ↗"
                        : "Open stop in Google Maps ↗"}
                  </a>
                </article>
              );
            })
          )}
        </div>
      )}

      {mode === "list" && (
        <>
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

          {total === 0 && (
            <div className="empty-cta">
              <p className="empty">No yeses yet. Go swipe some Margheritas.</p>
              <button type="button" className="btn primary" onClick={onGoSwipe}>
                Start swiping →
              </button>
            </div>
          )}
          {total > 0 && filteredTotal === 0 && (
            <p className="empty">
              {filter === "eaten"
                ? "None ticked off in Napoli yet. Mark a match eaten once you visit."
                : "You ate every pizza on your shortlist. Respect."}
            </p>
          )}

          {TIERS.map((t) =>
            filteredByTier[t].length ? (
              <div key={t} className="tier">
                <div className="tier-head">
                  <h3>{tierLabels[t]}</h3>
                  <span>{tierNotes[t]}</span>
                </div>
                <ul className="rows">
                  {filteredByTier[t].map((row) => {
                    const trip = eaten[row.pizza.id];
                    const isEaten = !!trip?.eaten;
                    const gRating = intelFor(row.pizza.id)?.google?.rating;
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
                                {gRating ? " · ★ " + gRating.toFixed(1) : ""}
                              </div>
                            </div>
                            <div className="row-links">
                              <a className="maps" href={googleMapsUrl(row.pizza)} target="_blank" rel="noreferrer">
                                Google Maps
                              </a>
                            </div>
                          </div>
                          <div className="badges">
                            {partner ? (
                              <>
                                <Badge label={me.label} s={row.mine} />
                                <Badge label={partner.label} s={row.theirs} />
                              </>
                            ) : (
                              <Badge label={me.label} s={row.mine} />
                            )}
                          </div>
                          <p className="chat-preview">{chatForWith(row.pizza.id, chatPreviews)}</p>

                          {isEaten && (
                            <div className="eaten-panel">
                              <div className="eaten-rate-row">
                                <span className="eaten-rate-label">Reality score</span>
                                <div
                                  className="eaten-scores"
                                  role="group"
                                  aria-label={"Reality score for " + row.pizza.pizzeria}
                                >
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
        </>
      )}

      <AnimatePresence>
        {bracketOpen && (
          <Suspense fallback={null}>
            <BracketSheet
              key="bracket-sheet"
              candidates={bracketCandidates}
              initialBlind={blind}
              onClose={() => setBracketOpen(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rouletteOpen && (
          <Suspense fallback={null}>
            <RouletteSheet
              key="roulette-sheet"
              candidates={rouletteCandidates}
              onClose={() => setRouletteOpen(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {inspectPizza && (
          <PizzaInspectSheet
            key={"match-inspect-" + inspectPizza.id}
            pizza={inspectPizza}
            blind={false}
            onClose={() => setInspectPizza(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
