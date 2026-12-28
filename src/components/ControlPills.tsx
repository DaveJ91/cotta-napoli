import { MoonIcon, SunIcon } from "./Icons";

interface ControlPillsProps {
  blind: boolean;
  dark: boolean;
  onGoldClick: () => void;
  onToggleBlind: () => void;
  onToggleTheme: () => void;
}

export function ControlPills({ blind, dark, onGoldClick, onToggleBlind, onToggleTheme }: ControlPillsProps) {
  return (
    <>
      <button
        className={"theme-toggle" + (dark ? " on" : "")}
        onClick={onToggleTheme}
        aria-pressed={dark}
        aria-label={dark ? "Switch to Farina light theme" : "Switch to Basalto dark theme"}
        title={dark ? "Farina light mode" : "Basalto dark mode"}
        type="button"
      >
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>
      <button className="gold-pill" onClick={onGoldClick} type="button">
        <span className="gold-long">Cotta Gold</span>
        <span className="gold-short">Gold</span>
      </button>
      <button
        className={"blind" + (blind ? " on" : "")}
        onClick={onToggleBlind}
        aria-pressed={blind}
        title="Blind Mode hides the pizzeria until you swipe"
        type="button"
      >
        <span className="blind-dot" /> Blind {blind ? "on" : "off"}
      </button>
    </>
  );
}
