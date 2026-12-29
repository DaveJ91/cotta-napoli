import { useEffect } from "react";
import { motion } from "framer-motion";
import { GOLD_COPY, REPORT_REASONS } from "../data/quips";
import { fmtCountdown } from "../lib/pacing";

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.85 };

function useEscapeClose(onClose: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
}

export function ReportSheet({
  reasons = REPORT_REASONS,
  onSelect,
  onClose,
}: {
  reasons?: string[];
  onSelect: (reason: string) => void;
  onClose: () => void;
}) {
  useEscapeClose(onClose);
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
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Report this pizza"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Report this pizza</h2>
        <p className="sheet-sub">Choose a reason. Be petty, but be specific.</p>
        <div className="sheet-list">
          {reasons.map((reason) => (
            <button key={reason} type="button" className="sheet-item" onClick={() => onSelect(reason)}>
              {reason}
            </button>
          ))}
        </div>
        <button className="btn" type="button" onClick={onClose}>
          Cancel
        </button>
      </motion.div>
    </motion.div>
  );
}

export function LikeLockSheet({ remainingMs, onClose }: { remainingMs: number; onClose: () => void }) {
  useEscapeClose(onClose);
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
        className="sheet lock-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Out of likes"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="gold-kicker">Daily like limit</p>
        <h2>Out of likes for now.</h2>
        <p>Your dough needs 12 hours to cold-ferment.</p>
        <div className="lock-timer" role="timer" aria-live="off" aria-label={"Next like in " + fmtCountdown(remainingMs)}>
          <span className="lock-timer-label">Next like in{" "}</span>
          <span className="lock-timer-value">{fmtCountdown(remainingMs)}</span>
        </div>
        <p className="lock-gold">Nice try. Even €0.00/mo can't rush a 12-hour cold ferment.</p>
        <p className="lock-note">You can still pass, or check Matches and Taste Profile.</p>
        <button className="btn primary" type="button" onClick={onClose}>
          Back to passing
        </button>
      </motion.div>
    </motion.div>
  );
}

export function GoldSheet({ copy = GOLD_COPY, onClose }: { copy?: string; onClose: () => void }) {
  useEscapeClose(onClose);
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
        className="sheet gold-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Cotta Gold"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="gold-kicker">Cotta Gold</p>
        <h2>See who is looking at your crust</h2>
        <p>{copy}</p>
        <button className="btn primary" type="button" onClick={onClose}>
          Keep swiping
        </button>
      </motion.div>
    </motion.div>
  );
}
