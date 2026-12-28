import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { googleMapsUrl } from "../lib/links";
import { FlameIcon } from "./FlameIcon";

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.85 };

interface BracketState {
  round: Pizza[];
  nextRound: Pizza[];
  pairIndex: number;
  champion: Pizza | null;
}

function initBracket(candidates: Pizza[]): BracketState {
  const pool = candidates.slice(0, 16);
  if (pool.length <= 1) {
    return { round: pool, nextRound: [], pairIndex: 0, champion: pool[0] ?? null };
  }
  return { round: pool, nextRound: [], pairIndex: 0, champion: null };
}

function roundLabel(count: number): string {
  if (count <= 2) return "The Final";
  if (count <= 4) return "Semifinals";
  if (count <= 8) return "Quarterfinals";
  return "Round of " + count;
}

export function BracketSheet({
  candidates,
  initialBlind,
  onClose,
}: {
  candidates: Pizza[];
  initialBlind: boolean;
  onClose: () => void;
}) {
  const [state, setState] = useState<BracketState>(() => initBracket(candidates));
  const [blindBracket, setBlindBracket] = useState(initialBlind);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const left = state.round[state.pairIndex * 2];
  const right = state.round[state.pairIndex * 2 + 1];
  const totalPairs = Math.floor(state.round.length / 2);

  const pickWinner = (winner: Pizza) => {
    const updatedNext = [...state.nextRound, winner];
    const nextPair = state.pairIndex + 1;
    if (nextPair * 2 + 1 < state.round.length) {
      setState({ ...state, nextRound: updatedNext, pairIndex: nextPair });
      return;
    }
    // If the round had an odd number of pizzas, the last seed gets a bye.
    if (state.round.length % 2 === 1) {
      updatedNext.push(state.round[state.round.length - 1]);
    }
    if (updatedNext.length <= 1) {
      setState({ round: updatedNext, nextRound: [], pairIndex: 0, champion: updatedNext[0] ?? winner });
      return;
    }
    setState({ round: updatedNext, nextRound: [], pairIndex: 0, champion: null });
  };

  return (
    <motion.div
      className="sheet-back"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="sheet bracket-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Pizza Bracket tie-breaker"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        {state.champion ? (
          <div className="bracket-winner">
            <FlameIcon size={34} />
            <p className="gold-kicker">Bracket Champion</p>
            <h2>{state.champion.pizzeria}</h2>
            <p className="bracket-meta">
              {state.champion.neighbourhood} · {STYLE_LABEL[state.champion.style]} · {state.champion.crustHeight} · {state.champion.char}
            </p>
            <div className="bracket-winner-photo">
              <img src={state.champion.photo} alt={"Margherita at " + state.champion.pizzeria} />
            </div>
            <p className="bracket-quote">"{state.champion.prompt}"</p>
            <div className="match-links">
              <a className="btn primary" href={googleMapsUrl(state.champion)} target="_blank" rel="noreferrer">
                Open in Google Maps
              </a>
            </div>
            <div className="match-actions">
              <button type="button" className="btn" onClick={() => setState(initBracket(candidates))}>
                Run again
              </button>
              <button type="button" className="btn" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="bracket-head">
              <div>
                <p className="gold-kicker">{roundLabel(state.round.length)}</p>
                <h2>Pick the better crust</h2>
              </div>
              <button
                type="button"
                className={"blind" + (blindBracket ? " on" : "")}
                onClick={() => setBlindBracket((b) => !b)}
                aria-pressed={blindBracket}
              >
                <span className="blind-dot" /> Blind {blindBracket ? "on" : "off"}
              </button>
            </div>
            <p className="sheet-sub">
              Match {state.pairIndex + 1} of {totalPairs} · {state.round.length} pizzas left in the oven
            </p>

            {left && right && (
              <div className="bracket-versus">
                {[left, right].map((pizza) => (
                  <button
                    key={pizza.id}
                    type="button"
                    className="bracket-card"
                    onClick={() => pickWinner(pizza)}
                  >
                    <div className="bracket-photo">
                      <img
                        src={pizza.photo}
                        alt={blindBracket ? "Mystery Margherita" : "Margherita at " + pizza.pizzeria}
                      />
                    </div>
                    <div className="bracket-card-body">
                      <div className="bracket-card-name">
                        {blindBracket ? "Margherita · " + pizza.char : pizza.pizzeria}
                      </div>
                      <div className="bracket-card-meta">
                        {blindBracket ? STYLE_LABEL[pizza.style] : pizza.neighbourhood + " · " + STYLE_LABEL[pizza.style]}
                      </div>
                      <div className="bracket-card-prompt">{pizza.prompt}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <button type="button" className="btn" onClick={onClose}>
              Cancel bracket
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
