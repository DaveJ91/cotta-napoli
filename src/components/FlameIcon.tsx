import { useId } from "react";

/**
 * Board 1 (Terracotta Forno) mark: sculpted continuous terracotta flame
 * whose lower curve folds inward into a quiet heart.
 */
export function FlameIcon({
  size = 30,
  className,
  tiled = false,
}: {
  size?: number;
  className?: string;
  tiled?: boolean;
}) {
  const uid = useId();
  const gradId = "cotta-grad-" + uid;
  const shadowId = "cotta-sh-" + uid;

  const mark = (
    <svg
      className={tiled ? undefined : className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D65D3B" />
          <stop offset="100%" stopColor="#B54125" />
        </linearGradient>
        <filter id={shadowId} x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="1.2" dy="1.8" stdDeviation="1.4" floodColor="#7A311C" floodOpacity="0.24" />
        </filter>
      </defs>
      <g filter={"url(#" + shadowId + ")"}>
        {/* Outer flame contour curling smoothly at the base into an open heart */}
        <path
          d="M29.2 51.6C21.1 50.3 15.5 43.7 15.5 35.6C15.5 28.4 19.8 23.6 24.4 18.8C27.2 15.8 29.8 12.6 31.1 8.5C35.2 12.4 37.6 17.8 37.4 23.3C39.6 21.8 41.3 19.6 42.1 17.1C45.9 21.6 48.5 27.6 48.5 34.8C48.5 43.3 42.9 50.2 34.8 51.6"
          stroke={"url(#" + gradId + ")"}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner heart nestled in the base of the flame */}
        <path
          d="M29.2 51.6C25.3 48.2 22.8 44.3 22.8 40.3C22.8 36.8 25.4 34.4 28.4 34.4C30.4 34.4 31.4 35.5 32 36.8C32.6 35.5 33.6 34.4 35.6 34.4C38.6 34.4 41.2 36.8 41.2 40.3C41.2 44.3 38.7 48.2 34.8 51.6"
          stroke={"url(#" + gradId + ")"}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );

  if (!tiled) return mark;
  return (
    <span className={"brand-mark" + (className ? " " + className : "")} aria-hidden="true">
      {mark}
    </span>
  );
}
