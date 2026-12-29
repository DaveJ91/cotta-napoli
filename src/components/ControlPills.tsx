interface ControlPillsProps {
  blind: boolean;
  onGoldClick: () => void;
  onToggleBlind: () => void;
}

export function ControlPills({ blind, onGoldClick, onToggleBlind }: ControlPillsProps) {
  return (
    <>
      <button
        className="gold-pill"
        onClick={(e) => {
          if (e.detail > 0) e.currentTarget.blur();
          onGoldClick();
        }}
        type="button"
      >
        <span className="gold-long">Cotta Gold</span>
        <span className="gold-short">Gold</span>
      </button>
      <button
        className={"blind" + (blind ? " on" : "")}
        onClick={(e) => {
          if (e.detail > 0) e.currentTarget.blur();
          onToggleBlind();
        }}
        aria-pressed={blind}
        title="Blind Mode hides the pizzeria until you swipe"
        type="button"
      >
        <span className="blind-dot" /> Blind {blind ? "on" : "off"}
      </button>
    </>
  );
}
