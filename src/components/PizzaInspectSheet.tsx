import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { motion, useDragControls, type PanInfo } from "framer-motion";
import { historyFor } from "../data/history";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { formatReviewCount, intelFor } from "../data/reviews";
import { mapsUrl, napoliMapUrl } from "../lib/links";
import { redactSegments } from "../lib/redact";
import { sortReviewsPizzaFirst } from "../lib/reviewSort";
import type { Decision } from "../lib/store";
import { HeartIcon, StarIcon, XIcon } from "./Icons";

interface PizzaInspectSheetProps {
  pizza: Pizza;
  blind: boolean;
  canMustEat?: boolean;
  likesLocked?: boolean;
  onToggleBlind?: () => void;
  onClose: () => void;
  onDecideButton?: (decision: Decision) => void;
}

function BlurredText({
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
  // Always compute spoiler segments so toggling Blind Mode smoothly transitions blur in place.
  const segments = useMemo(() => redactSegments(text, pizza, true, extraTerms), [text, pizza, extraTerms]);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.redacted ? (
          <span
            key={idx}
            className={"blurred-spoiler" + (blind ? " is-blind" : "")}
            aria-label={blind ? "Hidden in Blind Mode" : undefined}
          >
            {seg.text}
          </span>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  );
}

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.85 };

export function PizzaInspectSheet({
  pizza,
  blind,
  canMustEat = true,
  likesLocked = false,
  onToggleBlind,
  onClose,
  onDecideButton,
}: PizzaInspectSheetProps) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 45 });
  const dragControls = useDragControls();
  const intel = useMemo(() => intelFor(pizza.id), [pizza.id]);
  const history = useMemo(() => historyFor(pizza.id), [pizza.id]);
  const sortedReviews = useMemo(
    () => (intel?.google?.reviews ? sortReviewsPizzaFirst(intel.google.reviews) : []),
    [intel],
  );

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

  const handleSheetDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 95 || info.velocity.y > 480) {
      onClose();
    }
  };

  const decideFromInspect = (decision: Decision) => {
    onClose();
    onDecideButton?.(decision);
  };

  const googleReviewsUrl = intel?.google?.url ?? mapsUrl(pizza);
  const guides = intel?.guides;
  const hasScores = Boolean(
    intel?.google ||
      intel?.tripAdvisor ||
      guides?.top50Pizza ||
      guides?.gamberoRosso ||
      guides?.michelinGuide ||
      guides?.avpn ||
      guides?.leCentenarie,
  );

  return (
    <motion.div
      className="sheet-back inspect-back"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
    >
      <motion.div
        className="sheet inspect-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={blind ? "Inspect mystery Margherita" : "Inspect " + pizza.pizzeria}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 0.55 }}
        onDragEnd={handleSheetDragEnd}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="inspect-grab-zone"
          aria-hidden="true"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <span className="inspect-grab-pill" />
        </div>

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

          <div className="inspect-place-row">
            <p className="inspect-place">
              <span className={"blurred-spoiler" + (blind ? " is-blind" : "")}>
                <strong>{pizza.pizzeria}</strong> · {pizza.neighbourhood}
              </span>
              <span className={"inspect-addr blurred-spoiler" + (blind ? " is-blind" : "")}>{pizza.address}</span>
            </p>
            {onToggleBlind && (
              <button
                type="button"
                className={"blind inspect-blind-toggle" + (blind ? " on" : "")}
                onClick={onToggleBlind}
                aria-pressed={blind}
                aria-label={blind ? "Turn Blind Mode off to reveal names" : "Turn Blind Mode on to blur names"}
              >
                <span className="blind-dot" /> Blind {blind ? "on" : "off"}
              </button>
            )}
          </div>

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
                {guides?.gamberoRosso && (
                  <span className="score-pill score-guide">
                    🍕 Gambero Rosso {guides.gamberoRosso} Spicchi
                    {guides.gamberoRossoScore ? " · " + guides.gamberoRossoScore + "/100" : ""}
                  </span>
                )}
                {guides?.top50Pizza && (
                  <span className="score-pill score-guide">🏆 {guides.top50Pizza}</span>
                )}
                {guides?.michelinGuide && (
                  <span className="score-pill score-michelin">✦ Michelin Guide</span>
                )}
                {guides?.avpn && (
                  <span className="score-pill score-avpn">
                    ✓ Official AVPN{typeof guides.avpn === "string" ? " " + guides.avpn : ""}
                  </span>
                )}
                {guides?.leCentenarie && (
                  <span className="score-pill score-centenarie">🏛 Le Centenarie</span>
                )}
              </div>
            </div>
          )}

          <div className="inspect-block">
            <span className="inspect-label">Bio</span>
            <p className="inspect-text">
              <BlurredText text={pizza.bio} pizza={pizza} blind={blind} extraTerms={history?.redactTerms} />
            </p>
          </div>

          {history && (
            <div className="inspect-block history-block">
              <div className="reviews-head">
                <span className="inspect-label">Pizzeria history</span>
                {blind && <span className="reviews-redacted-tag">Names blurred</span>}
              </div>
              {(history.founded || history.owners) && (
                <div className="history-meta">
                  {history.founded && (
                    <span className="history-pill">
                      <strong>Est.</strong>{" "}
                      <BlurredText text={history.founded} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
                    </span>
                  )}
                  {history.owners && (
                    <span className="history-pill">
                      <strong>Behind the oven:</strong>{" "}
                      <BlurredText text={history.owners} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
                    </span>
                  )}
                </div>
              )}
              <p className="inspect-text history-story">
                <BlurredText text={history.story} pizza={pizza} blind={blind} extraTerms={history.redactTerms} />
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
              <div className="reviews-badges">
                {sortedReviews.length > 0 && <span className="reviews-redacted-tag">Pizza-first</span>}
                {blind && sortedReviews.length > 0 ? (
                  <span className="reviews-redacted-tag">Names blurred</span>
                ) : null}
              </div>
            </div>
            {sortedReviews.length > 0 ? (
              <ul className="reviews-list">
                {sortedReviews.map((rev, idx) => (
                  <li key={idx} className="review-item">
                    <div className="review-meta">
                      <span className="review-stars" aria-label={rev.rating + " out of 5 stars"}>
                        {"★".repeat(Math.max(1, Math.min(5, Math.round(rev.rating))))}
                      </span>
                      <span className="review-author">{rev.author}</span>
                      {rev.relativeTime && <span className="review-time">{rev.relativeTime}</span>}
                    </div>
                    <p className="review-body">
                      "<BlurredText text={rev.text} pizza={pizza} blind={blind} extraTerms={history?.redactTerms} />"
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
              <a className="btn" href={googleReviewsUrl} target="_blank" rel="noreferrer">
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
      </motion.div>
    </motion.div>
  );
}
