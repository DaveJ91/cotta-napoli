import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { Pizza } from "../data/pizzas";
import { OPENING_LINES, compatForWith } from "../data/quips";
import { mapsUrl, napoliMapUrl } from "../lib/links";
import { FlameIcon } from "./FlameIcon";

function OpeningLine({ lines }: { lines: string[] }) {
  const [i, setI] = useState(-1);
  const pool = lines.length ? lines : OPENING_LINES;
  return (
    <div className="opening">
      <button className="btn opening-btn" type="button" onClick={() => setI((n) => (n + 1) % pool.length)}>
        Send Opening Line
      </button>
      {i >= 0 && <p className="opening-line">"{pool[i]}"</p>}
    </div>
  );
}

export function MatchOverlay({
  pizza,
  openingLines = OPENING_LINES,
  compatTails,
  onClose,
  onSee,
}: {
  pizza: Pizza;
  openingLines?: string[];
  compatTails?: string[];
  onClose: () => void;
  onSee: () => void;
}) {
  const compat = useMemo(() => compatForWith(pizza.id, pizza.pizzeria, compatTails), [pizza.id, pizza.pizzeria, compatTails]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="match"
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="It's a Cotta"
      >
        <div className="match-photo">
          <img src={pizza.photo} alt={"Margherita at " + pizza.pizzeria} />
        </div>
        <FlameIcon size={34} />
        <h2>It's a Cotta!</h2>
        <p className="match-sub">You both fell for the crust before knowing the name.</p>
        <p className="compat-readout">
          {compat.pct}% compatible: {compat.line}
        </p>
        <p className="match-place">
          {pizza.pizzeria} <span>· {pizza.neighbourhood}</span>
        </p>
        <OpeningLine lines={openingLines} />
        <div className="match-links">
          <a className="btn primary" href={mapsUrl(pizza)} target="_blank" rel="noreferrer">
            Open in Google Maps
          </a>
          <a className="btn" href={napoliMapUrl(pizza)} target="_blank" rel="noreferrer">
            Open on Napoli Map
          </a>
        </div>
        <div className="match-actions">
          <button className="btn" type="button" onClick={onClose}>
            Keep swiping
          </button>
          <button className="btn" type="button" onClick={onSee}>
            See matches
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
