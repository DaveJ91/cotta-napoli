import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { historyFor } from "../data/history";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { formatReviewCount, intelFor } from "../data/reviews";
import { mapsUrl, napoliMapUrl } from "../lib/links";
import { redactSegments } from "../lib/redact";
import type { Decision } from "../lib/store";
import { HeartIcon, StarIcon, XIcon } from "./Icons";

interface PizzaInspectSheetProps {
  pizza: Pizza;
  blind: boolean;
  canMustEat?: boolean;
  likesLocked?: boolean;
  onClose: () => void;
  onDecideButton?: (decision: Decision) => void;
}

function RedactedText({
  text,
  pizza,
  blind,
  extraTerms,
}: {
  text: string;
  pizza: Pizza;
  blind: boolean;
  extraTerms?: readonly string[];
}) {
  const segments = useMemo(() => redactSegments(text, pizza, blind, extraTerms), [text, pizza, blind, extraTerms]);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.redacted ? (
          <mark key={idx} className="redacted-bar" aria-label="Redacted pizzeria name">
            REDACTED
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  );
}

export function PizzaInspectSheet({
  pizza,
  blind,
  canMustEat = true,
  likesLocked = false,
  onClose,
  onDecideButton,
}: PizzaInspectSheetProps) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 45 });
  const intel = useMemo(() => intelFor(pizza.id), [pizza.id]);
  const history = useMemo(() => historyFor(pizza.id), [pizza.id]);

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
    onDecideButton?.(decision);
  };

  const googleReviewsUrl = intel?.google?.url ?? mapsUrl(pizza);
  const hasScores = Boolean(
    intel?.google ||
      intel?.tripAdvisor ||
      intel?.guides?.top50Pizza ||
      intel?.guides?.gamberoRosso ||
      intel?.guides?.michelinGuide,
  );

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
            <h2>Margherita</h2>
            <span className="inspect-style-pill">{STYLE_LABEL[pizza.style]}</span>
          </div>

          {!blind ? (
            <p className="inspect-place">
              <strong>{pizza.pizzeria}</strong> · {pizza.neighbourhood}
              <span className="inspect-addr">{pizza.address}</span>
            </p>
          ) : (
            <p className="inspect-blind-note">Blind Mode on: pizzeria name is redacted in reviews until you swipe.</p>
          )}

          <div className="chip-row" aria-label="Observed visual traits">
            {[pizza.crustHeight, pizza.char, pizza.balance, pizza.cheese].map((trait) => (
              <span className="essential" key={trait}>
                {trait}
              </span>
            ))}
          </div>

          {hasScores && (
            <div className="scores-panel" aria-label="Pizza scores and guide honors">
              <span className="inspect-label">Scores &amp; Napoli guides</span>
              <div className="scores-row">
                {intel?.google &&
                  (blind ? (
                    <span className="score-pill score-google">
                      <strong>★ {intel.google.rating.toFixed(1)}</strong> Google ({formatReviewCount(intel.google.reviewCount)})
                    </span>
                  ) : (
                    <a
                      className="score-pill score-google score-link"
                      href={googleReviewsUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={"Open Google Reviews for " + pizza.pizzeria}
                    >
                      <strong>★ {intel.google.rating.toFixed(1)}</strong> Google ({formatReviewCount(intel.google.reviewCount)})
                      <span className="score-arrow" aria-hidden="true">↗</span>
                    </a>
                  ))}
                {intel?.tripAdvisor && (
                  <span className="score-pill score-ta">
                    <strong>◎ {intel.tripAdvisor.rating.toFixed(1)}</strong> TripAdvisor
                    {intel.tripAdvisor.reviewCount ? " (" + formatReviewCount(intel.tripAdvisor.reviewCount) + ")" : ""}
                  </span>
                )}
                {intel?.guides?.top50Pizza && (
                  <span className="score-pill score-guide">🏆 {intel.guides.top50Pizza}</span>
                )}
                {intel?.guides?.gamberoRosso && (
                  <span className="score-pill score-guide">
                    🍕 Gambero Rosso {intel.guides.gamberoRosso} Spicchi
                  </span>
                )}
                {intel?.guides?.michelinGuide && (
                  <span className="score-pill score-michelin">✦ Michelin Guide</span>
                )}
              </div>
            </div>
          )}

          <div className="inspect-block">
            <span className="inspect-label">Bio</span>
            <p className="inspect-text">
              <RedactedText text={pizza.bio} pizza={pizza} blind={blind} extraTerms={history?.redactTerms} />
            </p>
          </div>

          {history && (
            <div className="inspect-block history-block">
              <div className="reviews-head">
                <span className="inspect-label">Pizzeria history</span>
                {blind && <span className="reviews-redacted-tag">Names redacted</span>}
              </div>
              {(history.founded || history.owners) && (
                <div className="history-meta">
                  {history.founded && (
                    <span className="history-pill">
                      <strong>Est.</strong>{" "}
                      <RedactedText text={history.founded} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
                    </span>
                  )}
                  {history.owners && (
                    <span className="history-pill">
                      <strong>Behind the oven:</strong>{" "}
                      <RedactedText text={history.owners} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
                    </span>
                  )}
                </div>
              )}
              <p className="inspect-text history-story">
                <RedactedText text={history.story} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
              </p>
            </div>
          )}

          <div className="inspect-block">
            <span className="inspect-label">Intent</span>
            <p className="inspect-text">{pizza.intent}</p>
          </div>

          <div className="inspect-block">
            <span className="inspect-label">{pizza.promptLabel}</span>
            <p className="inspect-text">{pizza.prompt}</p>
          </div>

          <div className="inspect-block reviews-block">
            <div className="reviews-head">
              <span className="inspect-label">Google reviews</span>
              {blind && intel?.google?.reviews?.length ? (
                <span className="reviews-redacted-tag">Name redacted</span>
              ) : null}
            </div>
            {intel?.google?.reviews && intel.google.reviews.length > 0 ? (
              <ul className="reviews-list">
                {intel.google.reviews.slice(0, 3).map((rev, idx) => (
                  <li key={idx} className="review-item">
                    <div className="review-meta">
                      <span className="review-stars" aria-label={rev.rating + " out of 5 stars"}>
                        {"★".repeat(Math.max(1, Math.min(5, Math.round(rev.rating))))}
                      </span>
                      <span className="review-author">{rev.author}</span>
                      {rev.relativeTime && <span className="review-time">{rev.relativeTime}</span>}
                    </div>
                    <p className="review-body">
                      "<RedactedText text={rev.text} pizza={pizza} blind={blind} extraTerms={history?.redactTerms} />"
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="reviews-empty">
                No cached Google reviews for this spot yet.
              </p>
            )}
            <a
              className="reviews-more-link"
              href={googleReviewsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {intel?.google?.reviewCount
                ? "Read all " + formatReviewCount(intel.google.reviewCount) + " reviews on Google"
                : "Open Google Reviews"}
              {blind ? " (reveals name)" : ""}
              <span aria-hidden="true"> ↗</span>
            </a>
          </div>

          <div className="card-anthem inspect-anthem">
            <span className="anthem-note" aria-hidden="true">♪</span>
            <span className="anthem-label">Oven anthem</span>
            <span className="card-anthem-text">{pizza.anthem}</span>
          </div>

          {!blind && (
            <div className="inspect-links">
              <a className="btn" href={intel?.google?.url ?? mapsUrl(pizza)} target="_blank" rel="noreferrer">
                Google Maps
              </a>
              <a className="btn" href={napoliMapUrl(pizza)} target="_blank" rel="noreferrer">
                Napoli Map
              </a>
              {intel?.tripAdvisor?.url && (
                <a className="btn" href={intel.tripAdvisor.url} target="_blank" rel="noreferrer">
                  TripAdvisor
                </a>
              )}
            </div>
          )}
        </div>

        <div className="inspect-actions">
          {onDecideButton && (
            <>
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
            </>
          )}
          <button type="button" className="btn inspect-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
