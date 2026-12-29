import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { intelFor } from "../data/reviews";
import { googleMapsUrl } from "../lib/links";

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.85 };

const SPIN_CALLOUTS = [
  "Consulting San Gennaro... 🙏",
  "Vetoing 90-minute tourist queues...",
  "Measuring cornicione energy... 🤌",
  "Checking wood-oven vibes... 🔥",
  "Asking Nonna for permission...",
];

const COWARD_ROASTS = [
  "Spin again (coward)",
  "Spin again (still indecisive? 🤚)",
  "Spin again (just get a panino)",
  "Spin again (Naples is closing!!)",
];

export function RouletteSheet({
  candidates,
  onClose,
}: {
  candidates: Pizza[];
  onClose: () => void;
}) {
  const [spinning, setSpinning] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [spinCount, setSpinCount] = useState(1);
  const [callout, setCallout] = useState(SPIN_CALLOUTS[0]);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const runSpin = useCallback(
    (avoidId?: string) => {
      if (candidates.length === 0) return;
      clearTimers();
      setSpinning(true);

      const pool = candidates.length > 1 && avoidId ? candidates.filter((p) => p.id !== avoidId) : candidates;
      const targetPizza = pool[Math.floor(Math.random() * pool.length)];
      const targetIdx = Math.max(0, candidates.findIndex((p) => p.id === targetPizza.id));

      // Decelerating slot-machine reel cadence
      const steps = 14;
      let elapsed = 0;
      for (let i = 0; i < steps; i++) {
        const delay = 55 + i * i * 6;
        elapsed += delay;
        const stepIdx = i === steps - 1 ? targetIdx : (targetIdx + steps - i) % candidates.length;
        const msg = SPIN_CALLOUTS[i % SPIN_CALLOUTS.length];
        const t = window.setTimeout(() => {
          setActiveIndex(stepIdx);
          setCallout(msg);
          if (i === steps - 1) setSpinning(false);
        }, elapsed);
        timers.current.push(t);
      }
    },
    [candidates, clearTimers],
  );

  useEffect(() => {
    const startId = window.setTimeout(() => runSpin(), 40);
    return () => {
      window.clearTimeout(startId);
      clearTimers();
    };
  }, [runSpin, clearTimers]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const winner = candidates[activeIndex] ?? candidates[0];
  if (!winner) return null;
  const gRating = intelFor(winner.id)?.google?.rating;
  const cowardLabel = COWARD_ROASTS[Math.min(spinCount - 1, COWARD_ROASTS.length - 1)];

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
        className="sheet roulette-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Hangry Pizza Roulette"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="gold-kicker">Hangry Emergency Picker</p>
        <h2>{spinning ? "Picking tonight's oven..." : "Destino has spoken! 🤌"}</h2>
        <p className="sheet-sub">{spinning ? callout : "Stop debating and start walking."}</p>

        <div className={"roulette-stage" + (spinning ? " is-spinning" : " is-locked")}>
          <AnimatePresence mode="wait">
            <motion.div
              key={winner.id + "-" + (spinning ? "spin" : "win")}
              className="roulette-frame"
              initial={{ opacity: 0.55, scale: spinning ? 0.96 : 0.9, y: spinning ? 14 : 0 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0.4, y: -14 }}
              transition={{ duration: spinning ? 0.08 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={winner.photo} alt={"Margherita at " + winner.pizzeria} />
              {!spinning && (
                <motion.span
                  className="roulette-sfx-badge"
                  initial={{ opacity: 0, scale: 0.5, rotate: -14 }}
                  animate={{ opacity: 1, scale: 1, rotate: -6 }}
                  transition={{ type: "spring", stiffness: 420, damping: 20 }}
                >
                  DESTINO!! 🤌🔥
                </motion.span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="roulette-info">
          <h3>{winner.pizzeria}</h3>
          <p>
            {winner.neighbourhood} · {STYLE_LABEL[winner.style]}
            {gRating ? " · ★ " + gRating.toFixed(1) : ""}
          </p>
        </div>

        <div className="roulette-actions">
          <a
            className={"btn primary" + (spinning ? " disabled-link" : "")}
            href={googleMapsUrl(winner)}
            target="_blank"
            rel="noreferrer"
            aria-disabled={spinning}
            onClick={(e) => {
              if (spinning) e.preventDefault();
            }}
          >
            Go here in Google Maps ↗
          </a>
          <div className="roulette-sub-actions">
            <button
              type="button"
              className="btn"
              disabled={spinning}
              onClick={() => {
                setSpinCount((c) => c + 1);
                runSpin(winner.id);
              }}
            >
              {cowardLabel}
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
