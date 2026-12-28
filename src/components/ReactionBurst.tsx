import { AnimatePresence, motion } from "framer-motion";

export type BurstKind = "yes" | "must" | "pass" | "match";

export interface BurstEvent {
  id: number;
  kind: BurstKind;
}

interface ParticleSpec {
  glyph: string;
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  delay: number;
}

const PARTICLES: Record<BurstKind, readonly ParticleSpec[]> = {
  yes: [
    { glyph: "♥", dx: -44, dy: -92, rot: -18, scale: 1.0, delay: 0 },
    { glyph: "🌿", dx: 12, dy: -116, rot: 22, scale: 1.05, delay: 0.03 },
    { glyph: "♥", dx: 52, dy: -88, rot: 16, scale: 0.9, delay: 0.05 },
    { glyph: "🍅", dx: -16, dy: -124, rot: -12, scale: 0.85, delay: 0.07 },
    { glyph: "🌿", dx: 34, dy: -108, rot: 35, scale: 0.9, delay: 0.09 },
  ],
  must: [
    { glyph: "🔥", dx: -72, dy: -120, rot: -25, scale: 1.15, delay: 0 },
    { glyph: "★", dx: -26, dy: -154, rot: -14, scale: 1.25, delay: 0.02 },
    { glyph: "🔥", dx: 24, dy: -160, rot: 18, scale: 1.2, delay: 0.04 },
    { glyph: "★", dx: 74, dy: -118, rot: 28, scale: 1.1, delay: 0.05 },
    { glyph: "✨", dx: -48, dy: -82, rot: -30, scale: 0.95, delay: 0.07 },
    { glyph: "✨", dx: 50, dy: -84, rot: 30, scale: 0.95, delay: 0.08 },
    { glyph: "🍕", dx: 0, dy: -136, rot: 12, scale: 1.05, delay: 0.03 },
  ],
  pass: [
    { glyph: "❄️", dx: -64, dy: -46, rot: -32, scale: 0.95, delay: 0 },
    { glyph: "💨", dx: -92, dy: -18, rot: -12, scale: 0.9, delay: 0.04 },
    { glyph: "❄️", dx: -42, dy: -74, rot: 22, scale: 0.85, delay: 0.06 },
  ],
  match: [
    { glyph: "🌿", dx: -120, dy: 90, rot: -45, scale: 1.05, delay: 0 },
    { glyph: "🔥", dx: -68, dy: 112, rot: -22, scale: 1.1, delay: 0.04 },
    { glyph: "✨", dx: -18, dy: 126, rot: 15, scale: 1.0, delay: 0.07 },
    { glyph: "♥", dx: 28, dy: 122, rot: -18, scale: 1.1, delay: 0.03 },
    { glyph: "🌿", dx: 82, dy: 108, rot: 40, scale: 1.05, delay: 0.06 },
    { glyph: "🍕", dx: 126, dy: 88, rot: 32, scale: 1.0, delay: 0.09 },
  ],
};

export function ReactionBurst({ burst }: { burst: BurstEvent | null }) {
  return (
    <AnimatePresence>
      {burst && (
        <div
          key={burst.id}
          className={"reaction-burst reaction-burst-" + burst.kind}
          aria-hidden="true"
        >
          {PARTICLES[burst.kind].map((p, idx) => (
            <motion.span
              key={idx}
              className={"burst-glyph burst-glyph-" + burst.kind}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: p.dx,
                y: p.dy,
                scale: [0.4, p.scale, p.scale * 0.85],
                rotate: p.rot,
              }}
              transition={{
                duration: burst.kind === "match" ? 0.95 : 0.72,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {p.glyph}
            </motion.span>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
