import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import type { Pizza } from "../data/pizzas";
import { GUIDE_AWARDS } from "../data/reviews";
import { stampsFor } from "../lib/reactions";
import type { Decision } from "../lib/store";

function VerifiedBadge({ avpn }: { avpn: boolean | string }) {
  const [open, setOpen] = useState(false);
  const label = typeof avpn === "string" ? "AVPN " + avpn : "AVPN Member";
  return (
    <span className="verified-wrap">
      <button
        type="button"
        className="verified"
        aria-expanded={open}
        aria-label={label}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#2F6840" />
          <path d="M7 12.4 10.2 15.6 17 8.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </button>
      {open && (
        <span className="verified-tip" role="tooltip">
          Verified Associazione Verace Pizza Napoletana member.
        </span>
      )}
    </span>
  );
}

export interface ExitIntent {
  decision: Decision;
  vx?: number;
  vy?: number;
}

export interface SwipeCardHandle {
  nudge: (decision: Decision) => void;
}

interface Props {
  cardKey: string;
  pizza: Pizza;
  blind: boolean;
  depth: number;
  active: boolean;
  restored?: boolean;
  onCommitSwipe: (decision: Decision, velocity?: { x: number; y: number }) => void;
  canMustEat: boolean;
  onMustEatBlocked: () => void;
  /** Daily like lock: right and up swipes bounce back smoothly instead of flying off. */
  likesLocked?: boolean;
  onLikeBlocked?: () => void;
  /** Shared 0..1 drag progress so the cards behind can lift continuously during drag. */
  dragProgress?: MotionValue<number>;
  /** Shared live drag offsets so the bottom action bar can react continuously without React state. */
  dragX?: MotionValue<number>;
  dragY?: MotionValue<number>;
  /** Open the detailed crust zoom & full bio sheet. */
  onInspect?: () => void;
}

const X_THRESHOLD = 95;
const Y_THRESHOLD = 85;
const SNAP_SPRING = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.75 };
const STACK_SPRING = { type: "spring" as const, stiffness: 320, damping: 28, mass: 0.72 };

export const SwipeCard = forwardRef<SwipeCardHandle, Props>(function SwipeCard(
  {
    cardKey,
    pizza,
    blind,
    depth,
    active,
    restored = false,
    onCommitSwipe,
    canMustEat,
    onMustEatBlocked,
    likesLocked = false,
    onLikeBlocked,
    dragProgress,
    dragX,
    dragY,
    onInspect,
  },
  ref,
) {
  const isPresent = useIsPresent();
  const [imgLoaded, setImgLoaded] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const pivot = useMotionValue(1);
  // Wide rotation curve modulated by whether thumb grabbed top or bottom half of the card.
  const rotate = useTransform([x, pivot], ([lx, p]: number[]) => (lx / 420) * 22 * p);
  const sheenOpacity = useTransform(x, [-160, 0, 160], [0.22, 0, 0.22]);
  const sheenX = useTransform(x, [-160, 160], ["-18%", "18%"]);
  const stamps = stampsFor(pizza.id);
  const rightOpacity = useTransform(x, [18, 105], [0, 1]);
  const leftOpacity = useTransform(x, [-105, -18], [1, 0]);
  const rightScale = useTransform(x, [18, 105], [0.76, 1.06]);
  const leftScale = useTransform(x, [-105, -18], [1.06, 0.76]);
  const upScale = useTransform(y, [-135, -24], [1.08, 0.76]);
  const upFade = useTransform([x, y], ([lx, ly]: number[]) => {
    const vertical = Math.max(0, Math.min(1, (-ly - 24) / 85));
    const horizontal = Math.min(1, Math.abs(lx) / 90);
    return vertical * (1 - horizontal);
  });

  const ownProgress = useTransform([x, y], ([lx, ly]: number[]) =>
    Math.min(1, Math.max(Math.abs(lx) / 140, Math.max(0, -ly) / 140)),
  );
  useMotionValueEvent(ownProgress, "change", (v) => {
    if (active && isPresent && dragProgress) dragProgress.set(v);
  });
  useMotionValueEvent(x, "change", (v) => {
    if (active && isPresent && dragX) dragX.set(v);
  });
  useMotionValueEvent(y, "change", (v) => {
    if (active && isPresent && dragY) dragY.set(v);
  });
  useEffect(() => {
    if (active && isPresent) {
      dragProgress?.set(0);
      dragX?.set(0);
      dragY?.set(0);
    }
  }, [active, isPresent, dragProgress, dragX, dragY, pizza.id]);

  const pointerDownAt = useRef<{ x: number; y: number } | null>(null);

  const snapBack = () => {
    animate(x, 0, SNAP_SPRING);
    animate(y, 0, SNAP_SPRING);
  };

  useImperativeHandle(ref, () => ({
    nudge: (decision: Decision) => {
      const dx = decision === "right" ? 42 : decision === "left" ? -42 : 0;
      const dy = decision === "up" ? -42 : 0;
      animate(x, [0, dx, 0], { duration: 0.34, ease: [0.22, 1, 0.36, 1] });
      animate(y, [0, dy, 0], { duration: 0.34, ease: [0.22, 1, 0.36, 1] });
    },
  }));

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const ox = info.offset.x;
    const oy = info.offset.y;
    const vx = info.velocity.x;
    const vy = info.velocity.y;
    const upByDistance = oy < -Y_THRESHOLD && Math.abs(oy) > Math.abs(ox) * 1.1;
    const upByFlick = vy < -620 && oy < -42 && Math.abs(oy) > Math.abs(ox);

    if (upByDistance || upByFlick) {
      if (likesLocked) {
        onLikeBlocked?.();
        snapBack();
        return;
      }
      if (!canMustEat) {
        onMustEatBlocked();
        snapBack();
        return;
      }
      onCommitSwipe("up", { x: vx, y: vy });
      return;
    }
    if (ox > X_THRESHOLD || (vx > 580 && ox > 34)) {
      if (likesLocked) {
        onLikeBlocked?.();
        snapBack();
        return;
      }
      onCommitSwipe("right", { x: vx, y: vy });
      return;
    }
    if (ox < -X_THRESHOLD || (vx < -580 && ox < -34)) {
      onCommitSwipe("left", { x: vx, y: vy });
      return;
    }
    snapBack();
  };

  // Back cards lift smoothly during drag, then spring cleanly into place on promotion.
  const fallbackProgress = useMotionValue(0);
  const progress = dragProgress ?? fallbackProgress;
  const restScale = depth === 0 ? 1 : depth === 1 ? 0.955 : 0.91;
  const restY = depth === 0 ? 0 : depth === 1 ? 11 : 20;
  const nextScale = depth === 1 ? 1 : 0.955;
  const nextY = depth === 1 ? 0 : 11;
  const backScale = useTransform(progress, [0, 1], [restScale, nextScale]);
  const backY = useTransform(progress, [0, 1], [restY, nextY]);

  const cardVariants = {
    restoredInitial: { x: 0, y: -14, scale: 0.92, opacity: 0 },
    active: { x: 0, y: 0, scale: 1, opacity: 1, transition: STACK_SPRING },
    back: { opacity: depth === 1 ? 0.96 : 0.88, transition: STACK_SPRING },
    exit: (intents?: Record<string, ExitIntent>) => {
      const intent = intents?.[cardKey];
      const decision = intent?.decision ?? "left";
      const vw = typeof window !== "undefined" ? window.innerWidth : 480;
      const vh = typeof window !== "undefined" ? window.innerHeight : 844;
      const throwX = Math.max(vw * 1.15, 620);
      const throwY = Math.max(vh * 1.1, 860);
      const speed = Math.hypot(intent?.vx ?? 0, intent?.vy ?? 0);
      // Fast flicks glide off quicker; gentle releases and button taps take a lush 0.42s arc.
      const duration = speed > 900 ? 0.30 : speed > 450 ? 0.36 : 0.42;

      if (decision === "up") {
        return {
          x: (intent?.vx ?? 0) * 0.12,
          y: -throwY,
          opacity: [1, 1, 0],
          transition: {
            duration,
            ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
            opacity: { duration, times: [0, 0.62, 1], ease: "easeOut" as const },
          },
        };
      }

      const dir = decision === "right" ? 1 : -1;
      const arcY = Math.max(-40, Math.min(110, 48 + (intent?.vy ?? 0) * 0.08));
      return {
        x: dir * throwX,
        y: arcY,
        opacity: [1, 1, 0],
        transition: {
          duration,
          ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
          opacity: { duration, times: [0, 0.58, 1], ease: "easeOut" as const },
        },
      };
    },
  };

  return (
    <motion.div
      className={"card" + (active ? " card-active" : "") + (!isPresent ? " card-exiting" : "")}
      style={{
        x: active || !isPresent ? x : 0,
        y: active || !isPresent ? y : backY,
        rotate: active || !isPresent ? rotate : 0,
        scale: active || !isPresent ? 1 : backScale,
        zIndex: !isPresent ? 30 : 10 - depth,
        pointerEvents: isPresent ? undefined : "none",
      }}
      variants={cardVariants}
      initial={restored ? "restoredInitial" : false}
      animate={active ? "active" : "back"}
      exit="exit"
      drag={active && isPresent}
      dragElastic={0.88}
      dragMomentum={false}
      onPointerDown={(e) => {
        if (!active || !isPresent) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const relY = (e.clientY - rect.top) / Math.max(rect.height, 1);
        pivot.set(relY > 0.62 ? -0.78 : 1);
      }}
      onDragEnd={active && isPresent ? onDragEnd : undefined}
      aria-hidden={!active || !isPresent}
      data-pizza={active && isPresent ? pizza.id : undefined}
    >
      <div
        className="card-photo-wrap"
        onPointerDown={(e) => {
          if (!active || !isPresent) return;
          pointerDownAt.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!active || !isPresent || !onInspect || !pointerDownAt.current) return;
          const dx = Math.abs(e.clientX - pointerDownAt.current.x);
          const dy = Math.abs(e.clientY - pointerDownAt.current.y);
          pointerDownAt.current = null;
          if (dx < 8 && dy < 8) onInspect();
        }}
      >
        <img
          ref={(el) => {
            if (el?.complete && !imgLoaded) setImgLoaded(true);
          }}
          className={"card-photo" + (imgLoaded ? " is-loaded" : "")}
          src={pizza.photo}
          alt={blind ? "A mystery Margherita" : "Margherita at " + pizza.pizzeria}
          draggable={false}
          loading="eager"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
        {active && isPresent && (
          <motion.div
            className="card-sheen"
            aria-hidden="true"
            style={{ opacity: sheenOpacity, x: sheenX }}
          />
        )}
        {active && isPresent && onInspect && (
          <button
            type="button"
            className="inspect-trigger"
            aria-label="Inspect crust and full bio"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onInspect();
            }}
          >
            Zoom + Bio
          </button>
        )}
        {(active || !isPresent) && (
          <>
            <motion.div className="stamp stamp-right" style={{ opacity: rightOpacity, scale: rightScale }}>
              {stamps.right}
            </motion.div>
            <motion.div className="stamp stamp-left" style={{ opacity: leftOpacity, scale: leftScale }}>
              {stamps.left}
            </motion.div>
            <motion.div className="stamp stamp-up" style={{ opacity: upFade, scale: upScale }}>
              {stamps.up}
            </motion.div>
          </>
        )}
      </div>
      <div className="card-info">
        <div className="card-title-row">
          <div className="card-title">Margherita</div>
          {active && isPresent && !blind && GUIDE_AWARDS[pizza.id]?.avpn && (
            <VerifiedBadge avpn={GUIDE_AWARDS[pizza.id].avpn!} />
          )}
        </div>
        <div className="card-status">
          <span className="dot" />
          <span className="card-status-text">
            {pizza.style} · {pizza.crustHeight}
            {!blind && (
              <span className="card-revealed">
                {" "}· {pizza.pizzeria}, {pizza.neighbourhood}
              </span>
            )}
          </span>
        </div>
        {(active || !isPresent) && (
          <div className="chip-row" aria-label="Pizza essentials">
            {pizza.essentials.map((e) => (
              <span className="essential" key={e}>
                {e}
              </span>
            ))}
          </div>
        )}
        {(active || !isPresent) && (
          <div className="card-prompt">
            <span className="prompt-label">{pizza.promptLabel}</span>
            <span className="prompt-text">{pizza.prompt}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
});
