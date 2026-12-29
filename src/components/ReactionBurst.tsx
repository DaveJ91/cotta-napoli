import { AnimatePresence, motion } from "framer-motion";

export interface BurstEvent {
  id: number;
  kind: "yes" | "must" | "pass" | "match";
}

interface Particle {
  glyph: string;
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  delay: number;
}

const PARTICLES: Record<BurstEvent["kind"], readonly Particle[]> = {
  yes: [
    { glyph: "🤌", dx: -46, dy: -96, rot: -18, scale: 1.15, delay: 0 },
    { glyph: "♥", dx: 10, dy: -120, rot: 18, scale: 1.05, delay: 0.03 },
    { glyph: "👌", dx: 54, dy: -90, rot: 16, scale: 1.05, delay: 0.05 },
    { glyph: "🍅", dx: -18, dy: -128, rot: -12, scale: 0.9, delay: 0.07 },
    { glyph: "🌿", dx: 36, dy: -112, rot: 35, scale: 0.95, delay: 0.09 },
  ],
  must: [
    { glyph: "🤌", dx: -76, dy: -124, rot: -22, scale: 1.28, delay: 0 },
    { glyph: "🔥", dx: -28, dy: -160, rot: -14, scale: 1.25, delay: 0.02 },
    { glyph: "★", dx: 24, dy: -166, rot: 18, scale: 1.25, delay: 0.04 },
    { glyph: "👌", dx: 76, dy: -122, rot: 26, scale: 1.2, delay: 0.05 },
    { glyph: "⚡", dx: -52, dy: -84, rot: -28, scale: 1.0, delay: 0.07 },
    { glyph: "✨", dx: 54, dy: -86, rot: 28, scale: 1.0, delay: 0.08 },
    { glyph: "🍕", dx: 0, dy: -142, rot: 12, scale: 1.12, delay: 0.03 },
  ],
  pass: [
    { glyph: "🤚", dx: -68, dy: -52, rot: -24, scale: 1.08, delay: 0 },
    { glyph: "💨", dx: -96, dy: -18, rot: -12, scale: 0.92, delay: 0.04 },
    { glyph: "❄️", dx: -44, dy: -78, rot: 22, scale: 0.88, delay: 0.06 },
  ],
  match: [
    { glyph: "🤌", dx: -122, dy: 88, rot: -28, scale: 1.25, delay: 0 },
    { glyph: "🔥", dx: -68, dy: 112, rot: -22, scale: 1.15, delay: 0.04 },
    { glyph: "✨", dx: -18, dy: 126, rot: 15, scale: 1.05, delay: 0.07 },
    { glyph: "♥", dx: 28, dy: 122, rot: -18, scale: 1.15, delay: 0.03 },
    { glyph: "👌", dx: 82, dy: 108, rot: 30, scale: 1.2, delay: 0.06 },
    { glyph: "🍕", dx: 126, dy: 88, rot: 26, scale: 1.1, delay: 0.09 },
  ],
};

const ANIME_SFX: Record<BurstEvent["kind"], readonly string[]> = {
  yes: ["BONA! 🤌", "CHE CROSTA!", "MAGNIFICA! 👌", "SÌ! 🤌"],
  must: ["485°C!! 🔥", "BELLISSIMA!! 🤌", "CAPOLAVORO!! ⚡"],
  pass: ["BASTA! 🤚", "MA CHE FAI?!", "NO GRAZIE! 🤚"],
  match: ["È COTTA!! 🤌🔥", "AMORE VERO!! 🍕"],
};

/** Non-blocking kinetic Italian-gesture particle burst + manga SFX popup on every swipe. */
export function ReactionBurst({ burst }: { burst: BurstEvent | null }) {
  const sfxPool = burst ? ANIME_SFX[burst.kind] : [];
  const sfx = burst ? sfxPool[burst.id % sfxPool.length] : "";
  const dramatic = burst?.kind === "must" || burst?.kind === "match";

  return (
    <AnimatePresence>
      {burst && (
        <div key={burst.id} className={"reaction-burst reaction-burst-" + burst.kind} aria-hidden="true">
          {dramatic && (
            <motion.div
              className={"anime-impact-ring anime-impact-" + burst.kind}
              initial={{ opacity: 0, scale: 0.35, rotate: -18 }}
              animate={{ opacity: [0, 0.72, 0], scale: [0.35, 1.55, 1.9], rotate: 14 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
          <motion.span
            className={"anime-sfx anime-sfx-" + burst.kind}
            style={{ x: "-50%" }}
            initial={{ opacity: 0, scale: 0.45, y: 10, rotate: burst.kind === "pass" ? -12 : -7 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.45, 1.14, 1.0, 0.92],
              y: burst.kind === "match" ? [10, 56, 72] : [10, -54, -84],
              rotate: burst.kind === "pass" ? [-12, -5, -10] : [-7, 4, 2],
            }}
            transition={{ duration: dramatic ? 0.85 : 0.68, ease: [0.18, 0.89, 0.32, 1] }}
          >
            {sfx}
          </motion.span>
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
                duration: dramatic ? 0.74 : 0.62,
                delay: p.delay,
                ease: [0.18, 0.89, 0.32, 1],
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
