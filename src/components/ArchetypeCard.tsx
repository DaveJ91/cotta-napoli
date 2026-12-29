import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MIN_ARCHETYPE_SWIPES, type PizzaArchetype } from "../lib/archetype";

const GESTURE_EXCLAMATIONS = [
  "CHE BONTÀ! 🤌",
  "MAMMA MIA! 🔥",
  "VERACE! 🍕",
  "PERFETTO! 👌",
  "485°C!! ⚡",
  "A PORTAFOGLIO! 🤌",
];

export function ArchetypeCard({
  archetype,
  swipeCount,
}: {
  archetype: PizzaArchetype | null;
  swipeCount: number;
}) {
  const [tapCount, setTapCount] = useState(0);
  const [popText, setPopText] = useState<string | null>(null);

  if (!archetype) {
    const remaining = Math.max(1, MIN_ARCHETYPE_SWIPES - swipeCount);
    const pct = Math.min(100, Math.round((swipeCount / MIN_ARCHETYPE_SWIPES) * 100));
    return (
      <div className="analytics-card archetype-card archetype-locked">
        <div className="archetype-head">
          <span className="archetype-kicker">Neapolitan Pizza Archetype</span>
          <span className="archetype-gesture-badge locked" aria-hidden="true">
            🤌
          </span>
        </div>
        <h3 className="archetype-title">Unlock your crust persona</h3>
        <p className="archetype-roast">
          Swipe {remaining} more {remaining === 1 ? "Margherita" : "Margheritas"} to reveal your official Naples pizza
          archetype.
        </p>
        <div className="archetype-progress" aria-hidden="true">
          <span style={{ width: pct + "%" }} />
        </div>
      </div>
    );
  }

  const handleGesticulate = () => {
    const next = tapCount + 1;
    setTapCount(next);
    setPopText(GESTURE_EXCLAMATIONS[next % GESTURE_EXCLAMATIONS.length]);
    window.setTimeout(() => {
      setPopText((cur) => (cur === GESTURE_EXCLAMATIONS[next % GESTURE_EXCLAMATIONS.length] ? null : cur));
    }, 950);
  };

  return (
    <motion.div
      className={"analytics-card archetype-card archetype-" + archetype.accent}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
    >
      <div className="anime-speedlines" aria-hidden="true" />
      <div className="archetype-inner">
        <div className="archetype-head">
          <div className="archetype-title-wrap">
            <span className="archetype-kicker">{archetype.italianTag}</span>
            <h3 className="archetype-title">{archetype.title}</h3>
          </div>
          <motion.button
            type="button"
            className="archetype-gesture-badge"
            onClick={handleGesticulate}
            aria-label="Tap to gesticulate in Italian"
            title="Tap to gesticulate"
            key={tapCount}
            animate={
              tapCount > 0
                ? { rotate: [0, -16, 16, -12, 8, 0], scale: [1, 1.22, 0.95, 1.12, 1] }
                : { rotate: [0, -6, 6, 0] }
            }
            transition={{ duration: tapCount > 0 ? 0.45 : 0.6, ease: "easeOut" }}
            whileTap={{ scale: 0.9 }}
          >
            <span className="archetype-gesture-emoji">{archetype.gesture}</span>
            <span className="archetype-sfx-tag">{archetype.sfx}</span>
          </motion.button>
        </div>

        <AnimatePresence>
          {popText && (
            <motion.div
              key={tapCount}
              className="archetype-comic-pop"
              initial={{ opacity: 0, scale: 0.6, y: 8, rotate: -6 }}
              animate={{ opacity: 1, scale: 1.05, y: -4, rotate: -3 }}
              exit={{ opacity: 0, scale: 0.85, y: -16 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              aria-live="polite"
            >
              {popText}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="archetype-roast">{archetype.roast}</p>

        <div className="archetype-proofs" aria-label="Supporting swipe proof">
          {archetype.proof.map((item) => (
            <span key={item} className="archetype-proof-pill">
              {item}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
