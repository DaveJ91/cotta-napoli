import { useEffect, useState, type MouseEvent } from "react";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { mapsUrl, napoliMapUrl } from "../lib/links";
import type { Decision } from "../lib/store";
import { HeartIcon, StarIcon, XIcon } from "./Icons";

interface PizzaInspectSheetProps {
  pizza: Pizza;
  blind: boolean;
  canMustEat: boolean;
  likesLocked: boolean;
  onClose: () => void;
  onDecideButton: (decision: Decision) => void;
}

export function PizzaInspectSheet({
  pizza,
  blind,
  canMustEat,
  likesLocked,
  onClose,
  onDecideButton,
}: PizzaInspectSheetProps) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 45 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handlePhotoClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
    setZoomed((z) => !z);
  };

  const handlePhotoMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const decideFromInspect = (decision: Decision) => {
    onClose();
    onDecideButton(decision);
  };

  return (
    <div className="sheet-back inspect-back" onClick={onClose}>
      <div
        className="sheet inspect-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={blind ? "Inspect mystery Margherita" : "Inspect " + pizza.pizzeria}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inspect-scroll">
          <button
            type="button"
            className={"inspect-photo-btn" + (zoomed ? " zoomed" : "")}
            onClick={handlePhotoClick}
            onMouseMove={handlePhotoMove}
            aria-label={zoomed ? "Reset crust zoom" : "Zoom into crust photo"}
          >
            <img
              src={pizza.photo}
              alt={blind ? "Mystery Margherita crust closeup" : "Margherita at " + pizza.pizzeria}
              style={{ transformOrigin: origin.x + "% " + origin.y + "%" }}
            />
            <span className="inspect-zoom-badge">{zoomed ? "Tap to reset" : "Tap to zoom crust"}</span>
          </button>

          <div className="inspect-head">
            <h2>
              Margherita<span className="card-age">, {pizza.age}h</span>
            </h2>
            <span className="inspect-style-pill">{STYLE_LABEL[pizza.style]}</span>
          </div>

          {!blind ? (
            <p className="inspect-place">
              <strong>{pizza.pizzeria}</strong> · {pizza.neighbourhood}
              <span className="inspect-addr">{pizza.address}</span>
            </p>
          ) : (
            <p className="inspect-blind-note">Blind Mode on: pizzeria name stays hidden until you swipe.</p>
          )}

          <div className="chip-row" aria-label="Pizza specs">
            {pizza.essentials.map((e) => (
              <span className="essential" key={e}>
                {e}
              </span>
            ))}
          </div>

          <div className="inspect-block">
            <span className="inspect-label">Bio</span>
            <p className="inspect-text">{pizza.bio}</p>
          </div>

          <div className="inspect-block">
            <span className="inspect-label">Intent</span>
            <p className="inspect-text">{pizza.intent}</p>
          </div>

          <div className="inspect-block">
            <span className="inspect-label">{pizza.promptLabel}</span>
            <p className="inspect-text">{pizza.prompt}</p>
          </div>

          <div className="card-anthem inspect-anthem">
            <span className="anthem-note" aria-hidden="true">♪</span>
            <span className="anthem-label">Oven anthem</span>
            <span className="card-anthem-text">{pizza.anthem}</span>
          </div>

          {!blind && (
            <div className="inspect-links">
              <a className="btn" href={mapsUrl(pizza)} target="_blank" rel="noreferrer">
                Google Maps
              </a>
              <a className="btn" href={napoliMapUrl(pizza)} target="_blank" rel="noreferrer">
                Napoli Map
              </a>
            </div>
          )}
        </div>

        <div className="inspect-actions">
          <button
            type="button"
            className="act act-pass"
            onClick={() => decideFromInspect("left")}
            aria-label="Pass"
          >
            <XIcon />
          </button>
          <button
            type="button"
            className="act act-must"
            onClick={() => decideFromInspect("up")}
            aria-disabled={!canMustEat || likesLocked}
            aria-label="Must eat"
          >
            <StarIcon />
          </button>
          <button
            type="button"
            className="act act-eat"
            onClick={() => decideFromInspect("right")}
            aria-disabled={likesLocked}
            aria-label="Eat it"
          >
            <HeartIcon />
          </button>
          <button type="button" className="btn inspect-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
