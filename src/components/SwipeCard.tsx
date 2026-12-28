import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { motion, useMotionValue, useTransform, useMotionValueEvent, animate, type MotionValue, type PanInfo } from "framer-motion";
import type { Pizza } from "../data/pizzas";
import type { Decision } from "../lib/store";

function VerifiedBadge() {
  const [open, setOpen] = useState(false);
  return (
    <span className="verified-wrap">
      <button
        type="button"
        className="verified"
        aria-expanded={open}
        aria-label="AVPN Verified"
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
        AVPN Verified
      </button>
      {open && (
        <span className="verified-tip" role="tooltip">
          Confirmed not bagged supermarket mozzarella.
        </span>
      )}
    </span>
  );
}

export interface SwipeCardHandle {
  fly: (decision: Decision) => void;
}

interface Props {
  pizza: Pizza;
  blind: boolean;
  depth: number;
  active: boolean;
  onDecide: (decision: Decision) => void;
  canMustEat: boolean;
  onMustEatBlocked: () => void;
  /** Daily like lock: right and up swipes snap back instead of flying off. */
  likesLocked?: boolean;
  onLikeBlocked?: () => void;
  /** Shared 0..1 drag progress so the cards behind can lift without React re-renders. */
  dragProgress?: MotionValue<number>;
  /** Open the detailed crust zoom & full bio sheet. */
  onInspect?: () => void;
}

const X_THRESHOLD = 100;
const Y_THRESHOLD = 90;

export const SwipeCard = forwardRef<SwipeCardHandle, Props>(function SwipeCard(
  { pizza, blind, depth, active, onDecide, canMustEat, onMustEatBlocked, likesLocked = false, onLikeBlocked, dragProgress, onInspect },
  ref,
) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-260, 0, 260], [-16, 0, 16]);
  const rightOpacity = useTransform(x, [20, 110], [0, 1]);
  const leftOpacity = useTransform(x, [-110, -20], [1, 0]);
  const rightScale = useTransform(x, [20, 110], [0.72, 1.08]);
  const leftScale = useTransform(x, [-110, -20], [1.08, 0.72]);
  const upScale = useTransform(y, [-140, -30], [1.1, 0.72]);
  const upFade = useTransform([x, y], ([lx, ly]: number[]) => {
    const vertical = Math.max(0, Math.min(1, (-ly - 30) / 90));
    const horizontal = Math.min(1, Math.abs(lx) / 90);
    return vertical * (1 - horizontal);
  });

  // Progress of the active card's drag, 0 at rest, 1 once it passes the commit distance.
  const ownProgress = useTransform([x, y], ([lx, ly]: number[]) =>
    Math.min(1, Math.max(Math.abs(lx) / 140, Math.max(0, -ly) / 140)),
  );
  useMotionValueEvent(ownProgress, "change", (v) => {
    if (active && dragProgress) dragProgress.set(v);
  });
  useEffect(() => {
    if (active && dragProgress) dragProgress.set(0);
  }, [active, dragProgress, pizza.id]);

  const snapSpring = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.8 };
  const cleanupFlyRef = useRef<(() => void) | null>(null);
  const pointerDownAt = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      cleanupFlyRef.current?.();
      cleanupFlyRef.current = null;
    };
  }, []);

  const snapBack = () => {
    animate(x, 0, snapSpring);
    animate(y, 0, snapSpring);
  };

  const fly = (decision: Decision, velocity?: { x: number; y: number }) => {
    if (likesLocked && decision !== "left") {
      onLikeBlocked?.();
      snapBack();
      return;
    }
    cleanupFlyRef.current?.();
    const target =
      decision === "left"
        ? { x: -560, y: 40 }
        : decision === "right"
          ? { x: 560, y: 40 }
          : { x: 0, y: -820 };
    // Velocity-aware spring exit: a flick carries its speed, a button tap starts from rest.
    const exit = { type: "spring" as const, stiffness: 170, damping: 26, mass: 0.9, restDelta: 4 };
    const ax = animate(x, target.x, { ...exit, velocity: velocity?.x ?? 0 });
    animate(y, target.y, { ...exit, velocity: velocity?.y ?? 0 });
    let done = false;
    let stopX = () => {};
    let stopY = () => {};
    let fallbackTimer = 0;
    const cleanup = () => {
      stopX();
      stopY();
      window.clearTimeout(fallbackTimer);
    };
    cleanupFlyRef.current = cleanup;
    const finish = () => {
      if (done) return;
      done = true;
      cleanup();
      cleanupFlyRef.current = null;
      onDecide(decision);
    };
    // Hand over once the card is essentially off screen, so the next card never pops in mid-flight.
    const offscreen = () =>
      decision === "up" ? y.get() < -560 : Math.abs(x.get()) > 400;
    stopX = x.on("change", () => {
      if (offscreen()) finish();
    });
    stopY = y.on("change", () => {
      if (offscreen()) finish();
    });
    ax.then(finish);
    fallbackTimer = window.setTimeout(finish, 520);
  };

  useImperativeHandle(ref, () => ({ fly }));

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const ox = info.offset.x;
    const oy = info.offset.y;
    const vx = info.velocity.x;
    const vy = info.velocity.y;
    const upByDistance = oy < -Y_THRESHOLD && Math.abs(oy) > Math.abs(ox) * 1.1;
    const upByFlick = vy < -700 && oy < -50 && Math.abs(oy) > Math.abs(ox);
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
      fly("up", { x: vx, y: vy });
      return;
    }
    if (ox > X_THRESHOLD || (vx > 650 && ox > 40)) {
      if (likesLocked) {
        onLikeBlocked?.();
        snapBack();
        return;
      }
      fly("right", { x: vx, y: vy });
      return;
    }
    if (ox < -X_THRESHOLD || (vx < -650 && ox < -40)) {
      fly("left", { x: vx, y: vy });
      return;
    }
    snapBack();
  };

  // Cards behind rest slightly smaller and lower, and lift toward the front as the top card is dragged away.
  const fallbackProgress = useMotionValue(0);
  const progress = dragProgress ?? fallbackProgress;
  const restScale = depth === 0 ? 1 : depth === 1 ? 0.96 : 0.92;
  const restY = depth === 0 ? 0 : depth === 1 ? 10 : 18;
  const nextScale = depth === 1 ? 1 : 0.96;
  const nextY = depth === 1 ? 0 : 10;
  const backScale = useTransform(progress, [0, 1], [restScale, nextScale]);
  const backY = useTransform(progress, [0, 1], [restY, nextY]);

  return (
    <motion.div
      className={"card" + (active ? " card-active" : "")}
      style={{
        x: active ? x : 0,
        y: active ? y : backY,
        rotate: active ? rotate : 0,
        scale: active ? 1 : backScale,
        zIndex: 10 - depth,
      }}
      drag={active}
      dragElastic={0.9}
      dragMomentum={false}
      onDragEnd={active ? onDragEnd : undefined}
      initial={false}
      aria-hidden={!active}
      data-pizza={active ? pizza.id : undefined}
    >
      <div
        className="card-photo-wrap"
        onPointerDown={(e) => {
          if (!active) return;
          pointerDownAt.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!active || !onInspect || !pointerDownAt.current) return;
          const dx = Math.abs(e.clientX - pointerDownAt.current.x);
          const dy = Math.abs(e.clientY - pointerDownAt.current.y);
          pointerDownAt.current = null;
          if (dx < 8 && dy < 8) onInspect();
        }}
      >
        <img
          className="card-photo"
          src={pizza.photo}
          alt={blind ? "A mystery Margherita" : "Margherita at " + pizza.pizzeria}
          draggable={false}
          loading="eager"
          decoding="async"
        />
        {active && onInspect && (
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
        {active && (
          <>
            <motion.div className="stamp stamp-right" style={{ opacity: rightOpacity, scale: rightScale }}>
              Would fold
            </motion.div>
            <motion.div className="stamp stamp-left" style={{ opacity: leftOpacity, scale: leftScale }}>
              Cold slice
            </motion.div>
            <motion.div className="stamp stamp-up" style={{ opacity: upFade, scale: upScale }}>
              485°C
            </motion.div>
          </>
        )}
      </div>
      <div className="card-info">
        <div className="card-title-row">
          <div className="card-title">
            Margherita<span className="card-age">, {pizza.age}</span>
          </div>
          {active && <VerifiedBadge />}
        </div>
        <div className="card-status">
          <span className="dot" />
          <span className="card-status-text">
            Active 90s ago · 485°C
            {!blind && (
              <span className="card-revealed">
                {" "}· {pizza.pizzeria}, {pizza.neighbourhood}
              </span>
            )}
          </span>
        </div>
        {active && (
          <div className="chip-row" aria-label="Pizza essentials">
            {pizza.essentials.map((e) => (
              <span className="essential" key={e}>
                {e}
              </span>
            ))}
          </div>
        )}
        {active && (
          <div className="card-prompt">
            <span className="prompt-label">{pizza.promptLabel}</span>
            <span className="prompt-text">{pizza.prompt}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
});
