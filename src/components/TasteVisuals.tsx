import { useState } from "react";
import { motion } from "framer-motion";
import type { Pizza } from "../data/pizzas";
import { formatReviewCount } from "../data/reviews";
import { fmtSeconds, type RateRow } from "../lib/analysis";
import type {
  ColdSlicedLegend,
  DistrictStat,
  HypeLabData,
  RadarAxis,
  RealityCheckData,
  SleeperCrush,
  SwipePsychology,
} from "../lib/deepAnalytics";

/* ---------- 1. 6-Axis Crust DNA Radar Chart ---------- */

function polarPoint(cx: number, cy: number, radius: number, index: number, total: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

function polygonPoints(cx: number, cy: number, maxR: number, axes: readonly RadarAxis[]): string {
  return axes
    .map((a, i) => {
      const r = (Math.max(8, a.score) / 100) * maxR;
      const pt = polarPoint(cx, cy, r, i, axes.length);
      return pt.x.toFixed(1) + "," + pt.y.toFixed(1);
    })
    .join(" ");
}

export function CrustRadarChart({
  axes,
  partnerAxes,
  meLabel,
  partnerLabel,
  hasData,
}: {
  axes: RadarAxis[];
  partnerAxes?: RadarAxis[] | null;
  meLabel: string;
  partnerLabel?: string | null;
  hasData: boolean;
}) {
  const cx = 160;
  const cy = 138;
  const maxR = 88;
  const rings = [0.33, 0.66, 1];

  return (
    <div className="analytics-card radar-card">
      <div className="radar-head">
        <div>
          <h3 className="section-title">Crust DNA Radar</h3>
          <p className="card-note">Six-axis taste geometry from your real swipes.</p>
        </div>
        {partnerAxes && partnerLabel && (
          <div className="radar-legend" aria-label="Radar chart legend">
            <span className="radar-leg-item">
              <i className="radar-dot me" />
              {meLabel}
            </span>
            <span className="radar-leg-item">
              <i className="radar-dot partner" />
              {partnerLabel}
            </span>
          </div>
        )}
      </div>

      {!hasData ? (
        <p className="empty">Swipe a few Margheritas to map your 6-axis Crust DNA.</p>
      ) : (
        <div className="radar-wrap">
          <svg viewBox="0 0 320 276" className="radar-svg" role="img" aria-label="Six-axis Crust DNA radar chart">
            {/* Concentric hexagon grid */}
            {rings.map((ratio) => {
              const pts = axes
                .map((_, i) => {
                  const pt = polarPoint(cx, cy, maxR * ratio, i, axes.length);
                  return pt.x.toFixed(1) + "," + pt.y.toFixed(1);
                })
                .join(" ");
              return <polygon key={ratio} points={pts} className="radar-grid-ring" />;
            })}

            {/* Axis spokes */}
            {axes.map((a, i) => {
              const end = polarPoint(cx, cy, maxR, i, axes.length);
              return <line key={a.id} x1={cx} y1={cy} x2={end.x} y2={end.y} className="radar-spoke" />;
            })}

            {/* Partner overlay polygon */}
            {partnerAxes && (
              <motion.polygon
                points={polygonPoints(cx, cy, maxR, partnerAxes)}
                className="radar-poly-partner"
                initial={{ opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: "some" }}
                style={{ transformOrigin: cx + "px " + cy + "px" }}
                transition={{ type: "spring", stiffness: 200, damping: 24 }}
              />
            )}

            {/* User polygon */}
            <motion.polygon
              points={polygonPoints(cx, cy, maxR, axes)}
              className="radar-poly-me"
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              style={{ transformOrigin: cx + "px " + cy + "px" }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            />

            {/* Data vertices */}
            {axes.map((a, i) => {
              const pt = polarPoint(cx, cy, (Math.max(8, a.score) / 100) * maxR, i, axes.length);
              return <circle key={a.id} cx={pt.x} cy={pt.y} r="4.2" className="radar-vertex" />;
            })}

            {/* Axis labels */}
            {axes.map((a, i) => {
              const lp = polarPoint(cx, cy, maxR + 24, i, axes.length);
              const anchor = lp.x < cx - 12 ? "end" : lp.x > cx + 12 ? "start" : "middle";
              const dy = i === 0 ? -4 : i === 3 ? 11 : 4;
              return (
                <g key={a.id + "-lbl"}>
                  <text x={lp.x} y={lp.y + dy} textAnchor={anchor} className="radar-axis-label">
                    {a.label}
                  </text>
                  <text x={lp.x} y={lp.y + dy + 13} textAnchor={anchor} className="radar-axis-score">
                    {a.score}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

/* ---------- 2. Hype vs. Taste Lab (Radial Gauge + Tabbed Breakdown) ---------- */

type HypeTab = "fame" | "guides" | "stars" | "era";

function HypeMiniMeters({ rows }: { rows: RateRow[] }) {
  return (
    <div className="hype-meters">
      {rows.map((r) => (
        <div key={r.label} className="meter-row wide-label">
          <span className="meter-label">
            {r.label}
            <small>{r.seen ? r.yes + "/" + r.seen + " yes" : "0 seen"}</small>
          </span>
          <span className="meter" aria-hidden="true">
            <motion.span
              className={"meter-fill" + ((r.rate ?? 0) >= 60 ? " basil" : (r.rate ?? 0) >= 35 ? " gold" : "")}
              style={{ width: Math.max(0, Math.min(100, r.rate ?? 0)) + "%", transformOrigin: "left center" }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ type: "spring", stiffness: 250, damping: 28 }}
            />
          </span>
          <span className="meter-val">{r.rate === null ? "-" : r.rate + "%"}</span>
        </div>
      ))}
    </div>
  );
}

export function HypeVsTasteCard({ data }: { data: HypeLabData }) {
  const [tab, setTab] = useState<HypeTab>("fame");
  const score = data.hypeProofScore;
  const r = 41;
  const circ = 2 * Math.PI * r;
  const dashOffset = score !== null ? circ * (1 - score / 100) : circ;

  const activeRows =
    tab === "fame"
      ? data.fameTiers
      : tab === "guides"
        ? data.guideTiers
        : tab === "stars"
          ? data.ratingTiers
          : data.eraTiers;

  return (
    <div className="analytics-card hype-card">
      <h3 className="section-title">Hype vs. Crust Lab</h3>
      <div className="hype-hero">
        <div className="hype-gauge" aria-label={score !== null ? score + "% Hype-Proof" : "Not enough swipes yet"}>
          <svg viewBox="0 0 100 100" className="hype-ring-svg">
            <circle cx="50" cy="50" r={r} className="hype-ring-track" />
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              className="hype-ring-fill"
              strokeDasharray={circ}
              initial={{ strokeDashoffset: circ }}
              whileInView={{ strokeDashoffset: dashOffset }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="hype-gauge-val">
            <strong>{score === null ? "-" : score + "%"}</strong>
            <span>Hype-proof</span>
          </div>
        </div>
        <p className="hype-verdict">{data.hypeVerdict}</p>
      </div>

      <div className="hype-tabs" role="tablist" aria-label="Hype lab breakdown">
        {(
          [
            ["fame", "Fame"],
            ["guides", "Guides"],
            ["stars", "Stars"],
            ["era", "Oven era"],
          ] as [HypeTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={"filter-pill" + (tab === id ? " on" : "")}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <HypeMiniMeters rows={activeRows} />
    </div>
  );
}

/* ---------- 3. Dwell Histogram & Hangry Drift Sparkline ---------- */

export function PsychologyChartsCard({ psy }: { psy: SwipePsychology }) {
  const maxCount = Math.max(...psy.dwellBuckets.map((b) => b.count), 1);
  const w = 300;
  const h = 76;
  const padX = 8;
  const padY = 10;

  const sparkPath =
    psy.timeline.length >= 2
      ? psy.timeline
          .map((pt, i) => {
            const x = padX + (i / (psy.timeline.length - 1)) * (w - padX * 2);
            const y = padY + ((100 - pt.yesRate) / 100) * (h - padY * 2);
            return (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
          })
          .join(" ")
      : "";

  const sparkArea =
    sparkPath && psy.timeline.length >= 2
      ? sparkPath +
        " L" +
        (w - padX).toFixed(1) +
        "," +
        (h - padY).toFixed(1) +
        " L" +
        padX.toFixed(1) +
        "," +
        (h - padY).toFixed(1) +
        " Z"
      : "";

  return (
    <div className="analytics-card psy-card">
      <h3 className="section-title">Swipe Psychology &amp; Hangry Drift</h3>
      <p className="card-note">Decision speed distribution and how your standards shift mid-session.</p>

      <div className="sub-head">Look-time distribution</div>
      <div className="histo-chart" role="img" aria-label="Dwell time histogram">
        {psy.dwellBuckets.map((b, idx) => {
          const hPct = b.count ? Math.max(12, Math.round((b.count / maxCount) * 100)) : 4;
          const isPeak = b.count > 0 && idx === psy.peakBucketIndex;
          return (
            <div key={b.label} className={"histo-col" + (isPeak ? " peak" : "")}>
              <span className="histo-count">{b.count || ""}</span>
              <div className="histo-track">
                <motion.div
                  className="histo-bar"
                  style={{ height: hPct + "%", transformOrigin: "bottom center" }}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ type: "spring", stiffness: 240, damping: 24, delay: idx * 0.04 }}
                />
              </div>
              <span className="histo-label">{b.label}</span>
            </div>
          );
        })}
      </div>

      <div className="sub-head">Yes-rate drift over time</div>
      {psy.timeline.length >= 2 ? (
        <div className="spark-box">
          <svg viewBox={"0 0 " + w + " " + h} className="spark-svg" role="img" aria-label="Rolling yes-rate sparkline">
            <line x1={padX} y1={h / 2} x2={w - padX} y2={h / 2} className="spark-midline" />
            <path d={sparkArea} className="spark-area" />
            <motion.path
              d={sparkPath}
              className="spark-line"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.75, ease: "easeOut" }}
            />
          </svg>
          {psy.firstHalfYes !== null && psy.secondHalfYes !== null && (
            <div className="drift-pills">
              <span className="drift-pill">First half: {psy.firstHalfYes}% yes</span>
              <span className="drift-pill">Second half: {psy.secondHalfYes}% yes</span>
            </div>
          )}
        </div>
      ) : null}
      <p className="verdict">{psy.driftVerdict}</p>
    </div>
  );
}

/* ---------- 4. Legends Cold-Sliced Blind + Sleeper Crushes ---------- */

export function HallOfShameCard({
  legends,
  sleepers,
  onRescue,
}: {
  legends: ColdSlicedLegend[];
  sleepers: SleeperCrush[];
  onRescue: (pizza: Pizza) => void;
}) {
  if (legends.length === 0 && sleepers.length === 0) return null;

  return (
    <div className="analytics-card shame-card">
      <h3 className="section-title">Crime Scene &amp; Sleeper Crushes</h3>

      {legends.length > 0 && (
        <>
          <p className="card-note">Acclaimed Naples icons you ruthlessly swiped left on.</p>
          <ul className="shame-list">
            {legends.map(({ pizza, swipe, accolade }) => (
              <li key={pizza.id} className="shame-row">
                <img className="shame-thumb" src={pizza.photo} alt="" loading="lazy" />
                <div className="shame-body">
                  <div className="shame-top">
                    <strong>{pizza.pizzeria}</strong>
                    <span className="shame-stamp">
                      {swipe.blindMode ? "BLIND " : ""}
                      {fmtSeconds(swipe.dwellMs)} 🤚
                    </span>
                  </div>
                  <div className="shame-meta">{accolade}</div>
                  <button
                    type="button"
                    className="rescue-btn"
                    onClick={() => onRescue(pizza)}
                  >
                    Forgive &amp; rescue to Shortlist 🤌
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {sleepers.length > 0 && (
        <div className="sleeper-section">
          <div className="sub-head">Biggest sleeper crushes (pure crust, zero hype)</div>
          <div className="sleeper-grid">
            {sleepers.map(({ pizza, reviewCount, googleRating }) => (
              <div key={pizza.id} className="sleeper-tile">
                <img src={pizza.photo} alt="" loading="lazy" />
                <div className="sleeper-info">
                  <strong>{pizza.pizzeria}</strong>
                  <span>
                    {pizza.neighbourhood}
                    {googleRating ? " · ★ " + googleRating.toFixed(1) : ""} ({formatReviewCount(reviewCount)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 5. Naples District Affinity ---------- */

export function DistrictAffinityCard({
  districts,
  soulDistrict,
}: {
  districts: DistrictStat[];
  soulDistrict: DistrictStat | null;
}) {
  if (districts.length === 0) return null;

  return (
    <div className="analytics-card district-card">
      <h3 className="section-title">Naples District Affinity</h3>
      {soulDistrict && (
        <div className="soul-banner">
          <span className="soul-kicker">WHERE YOUR SOUL SHOULD STAY 🍕</span>
          <strong>{soulDistrict.name}</strong>
          <p>
            {soulDistrict.rate}% yes rate ({soulDistrict.yes}/{soulDistrict.seen} swiped
            {soulDistrict.must ? ", " + soulDistrict.must + " Must Eat" : ""}). Book your Airbnb within stumbling
            distance.
          </p>
        </div>
      )}
      <div className="district-bars">
        {districts.map((d) => (
          <div key={d.id} className="meter-row wide-label">
            <span className="meter-label">
              {d.name}
              <small>
                {d.yes}/{d.seen} yes
              </small>
            </span>
            <span className="meter" aria-hidden="true">
              <motion.span
                className={"meter-fill" + (d.id === soulDistrict?.id ? " basil" : "")}
                style={{ width: Math.max(4, d.rate) + "%", transformOrigin: "left center" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
              />
            </span>
            <span className="meter-val">{d.rate}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 6. Napoli Pizza Passport & Reality Check ---------- */

export function PizzaPassportCard({ data }: { data: RealityCheckData }) {
  if (data.stamps.length === 0) return null;

  return (
    <div className="analytics-card passport-card">
      <div className="passport-head">
        <div>
          <h3 className="section-title">Napoli Pizza Passport</h3>
          <p className="card-note">
            {data.stamps.length} {data.stamps.length === 1 ? "oven" : "ovens"} visited in real life
            {data.avgRating !== null ? " · " + data.avgRating.toFixed(1) + "/10 avg reality score" : ""}.
          </p>
        </div>
        <span className="passport-seal-count" aria-hidden="true">
          🇮🇹 {data.stamps.length}
        </span>
      </div>

      <div className="passport-grid">
        {data.stamps.map((s, idx) => (
          <div
            key={s.pizza.id}
            className={"passport-stamp" + (idx % 2 === 0 ? " tilt-l" : " tilt-r")}
          >
            <span className="passport-stamp-top">NAPOLI · VERIFIED</span>
            <strong className="passport-stamp-name">{s.pizza.pizzeria}</strong>
            <span className="passport-stamp-meta">
              {s.rating ? s.rating + "/10" : "Visited"} · {new Date(s.visitedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </span>
          </div>
        ))}
      </div>

      {(data.trueLove || data.biggestCatfish) && (
        <div className="reality-verdicts">
          {data.trueLove && (
            <div className="reality-pill love">
              <span>❤️‍🔥 True Love</span>
              <strong>
                {data.trueLove.pizza.pizzeria} ({data.trueLove.rating}/10)
              </strong>
            </div>
          )}
          {data.biggestCatfish && data.biggestCatfish.pizza.id !== data.trueLove?.pizza.id && (
            <div className="reality-pill catfish">
              <span>🎣 Biggest Catfish</span>
              <strong>
                {data.biggestCatfish.pizza.pizzeria} ({data.biggestCatfish.rating}/10)
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
