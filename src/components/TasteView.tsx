import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { type Pizza } from "../data/pizzas";
import {
  awards,
  blindVerdict,
  compareUsers,
  decisionLabel,
  download,
  fmtDuration,
  fmtSeconds,
  pickinessVerdict,
  profileRoasts,
  soloAnalytics,
  speedVerdict,
  telemetryFor,
  toCsv,
  toJson,
  userSwipes,
  type Participant,
  type TelemetryMap,
} from "../lib/analysis";
import type { EatenMap } from "../lib/eaten";
import { classifyArchetype } from "../lib/archetype";
import {
  computeDistrictAffinity,
  computeHypeLab,
  computeRadarAxes,
  computeRealityCheck,
  computeShameAndSleepers,
  computeSwipePsychology,
} from "../lib/deepAnalytics";
import { MUST_EAT_LIMIT } from "../lib/pacing";
import { shareMatchCard } from "../lib/shareCard";
import { swipeKey, type Swipe, type SwipeMap } from "../lib/store";
import { ArchetypeCard } from "./ArchetypeCard";
import {
  CrustRadarChart,
  DistrictAffinityCard,
  HallOfShameCard,
  HypeVsTasteCard,
  PizzaPassportCard,
  PsychologyChartsCard,
} from "./TasteVisuals";

function Meter({
  label,
  sub,
  pct,
  value,
  tone,
  wide,
}: {
  label: string;
  sub?: string;
  pct: number | null;
  value: string;
  tone?: "basil" | "gold" | "pass";
  wide?: boolean;
}) {
  return (
    <div className={"meter-row" + (wide ? " wide-label" : "")}>
      <span className="meter-label">
        {label}
        {sub && <small>{sub}</small>}
      </span>
      <span className="meter" aria-hidden="true">
        <motion.span
          className={"meter-fill" + (tone ? " " + tone : "")}
          style={{ width: Math.max(0, Math.min(100, pct ?? 0)) + "%", transformOrigin: "left center" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
      </span>
      <span className="meter-val">{value}</span>
    </div>
  );
}

function pctText(v: number | null) {
  return v === null ? "-" : v + "%";
}

function ExtremeRow({ kind, item }: { kind: string; item?: { swipe: Swipe; pizza?: Pizza } }) {
  return (
    <div className="extreme-row">
      {item?.pizza ? <img src={item.pizza.photo} alt="" loading="lazy" /> : <span className="extreme-thumb-empty" />}
      <div className="extreme-body">
        <div className="extreme-kind">{kind}</div>
        <div className="extreme-name">{item ? (item.pizza?.pizzeria ?? item.swipe.pizzaId) : "Not yet"}</div>
      </div>
      <div className="extreme-time">{item ? fmtSeconds(item.swipe.dwellMs) : "-"}</div>
    </div>
  );
}

function shortDecision(x: Swipe) {
  return x.decision === "up" ? "Must eat" : x.decision === "right" ? "Yes" : "Pass";
}

export function TasteView({
  pizzas,
  pizzaById,
  swipes,
  eaten,
  syncLabel,
  pendingCount,
  signedIn,
  roomId,
  dark = false,
  me,
  partner,
  telemetry,
  lapsDone,
  onReset,
  onGoSwipe,
  onOpenRoom,
  onRescueLegend,
  onNotify,
}: {
  pizzas: Pizza[];
  pizzaById: Record<string, Pizza>;
  swipes: SwipeMap;
  eaten: EatenMap;
  syncLabel: string;
  pendingCount: number;
  signedIn: boolean;
  roomId: string | null;
  dark?: boolean;
  me: Participant;
  partner: Participant | null;
  telemetry: TelemetryMap;
  lapsDone: number;
  onReset: () => Promise<void>;
  onGoSwipe: () => void;
  onOpenRoom: () => void;
  onRescueLegend: (pizza: Pizza) => void;
  onNotify: (text: string) => void;
}) {
  const mineList = useMemo(() => userSwipes(swipes, me.id, pizzas), [swipes, me.id, pizzas]);
  const partnerList = useMemo(
    () => (partner ? userSwipes(swipes, partner.id, pizzas) : []),
    [swipes, partner, pizzas],
  );
  const a = useMemo(() => soloAnalytics(mineList, pizzaById), [mineList, pizzaById]);
  const archetype = useMemo(() => classifyArchetype(mineList, pizzaById, a), [mineList, pizzaById, a]);
  const radar = useMemo(() => computeRadarAxes(mineList, pizzaById), [mineList, pizzaById]);
  const partnerRadar = useMemo(
    () => (partner && partnerList.length > 0 ? computeRadarAxes(partnerList, pizzaById) : null),
    [partner, partnerList, pizzaById],
  );
  const hypeLab = useMemo(() => computeHypeLab(mineList, pizzaById), [mineList, pizzaById]);
  const psy = useMemo(() => computeSwipePsychology(mineList), [mineList]);
  const shame = useMemo(() => computeShameAndSleepers(mineList, pizzaById), [mineList, pizzaById]);
  const districtData = useMemo(() => computeDistrictAffinity(mineList, pizzaById), [mineList, pizzaById]);
  const reality = useMemo(() => computeRealityCheck(mineList, eaten, pizzaById), [mineList, eaten, pizzaById]);
  const cmp = useMemo(
    () => (partner ? compareUsers(swipes, me, partner, pizzas, pizzaById) : null),
    [swipes, me, partner, pizzas, pizzaById],
  );
  const cups = useMemo(
    () => (partner ? awards(swipes, me, partner, pizzas, pizzaById) : []),
    [swipes, me, partner, pizzas, pizzaById],
  );
  const roasts = useMemo(
    () => (partner ? profileRoasts(swipes, me, partner, pizzas, pizzaById) : []),
    [swipes, me, partner, pizzas, pizzaById],
  );
  const log = useMemo(() => Object.values(swipes).sort((x, y) => y.updatedAt - x.updatedAt), [swipes]);

  const participantLabels = useMemo(() => {
    const m: Record<string, string> = { [me.id]: me.label };
    if (partner) m[partner.id] = partner.label;
    return m;
  }, [me, partner]);

  const tele = telemetryFor(telemetry, me.id);
  const mustUsed = a.mustCount;
  const dwellMax = Math.max(a.dwellYes ?? 0, a.dwellNo ?? 0, a.dwellSuper ?? 0, 1);
  const [confirm, setConfirm] = useState(false);
  const [busyReset, setBusyReset] = useState(false);
  const [busyCard, setBusyCard] = useState(false);
  const who = me.label === "You" ? "Your" : me.label + "'s";
  const bucket = (n: number) => (a.count ? Math.round((n / a.count) * 100) : 0);

  const handleShareCard = async () => {
    setBusyCard(true);
    try {
      const outcome = await shareMatchCard({ swipes, me, partner, dark });
      onNotify(outcome === "shared" ? "Taste DNA story card ready." : "Taste DNA story PNG saved.");
    } catch {
      onNotify("Could not generate Taste DNA card.");
    } finally {
      setBusyCard(false);
    }
  };

  return (
    <section className="page" aria-label="Taste Profile">
      <div className="taste-head">
        <div>
          <h2 className="page-title">Taste Profile</h2>
          <p className="page-sub">
            {signedIn
              ? "Swipe analytics for " + me.label + ". Blind Margherita edition."
              : "Your local session analytics, saved in this browser."}
          </p>
        </div>
        <button
          type="button"
          className="btn share-card-btn"
          disabled={busyCard || a.count === 0}
          onClick={() => void handleShareCard()}
        >
          {busyCard ? "Baking..." : "Share card"}
        </button>
      </div>

      <div className="analytics-stack">
        <ArchetypeCard archetype={archetype} swipeCount={a.count} />

        {a.count === 0 ? (
          <>
            <div className="analytics-card empty-cta">
              <h3 className="section-title">Your Taste Lab is warming up</h3>
              <p className="card-note">
                Swipe a few Naples Margheritas to unlock your 6-axis Crust DNA radar, Hype-Proof score, Hangry Drift
                curve, Crime Scene legends, and neighbourhood soul match.
              </p>
              <button type="button" className="btn primary" onClick={onGoSwipe}>
                Start swiping →
              </button>
            </div>
            <div className="analytics-card room-cta-card">
              <h3 className="section-title">Compare taste with a partner</h3>
              <p className="card-note">
                {roomId && signedIn
                  ? "Your Trip Room " + roomId + " is ready. Share the invite link to compare radar charts, compatibility scores, and crust betrayal roasts."
                  : "Start a private Trip Room to swipe the same Naples deck with a partner or friend and see your pizza compatibility."}
              </p>
              <button type="button" className="btn primary" onClick={onOpenRoom}>
                {roomId && signedIn ? "Share Room " + roomId : signedIn ? "Create a Trip Room" : "Sign in & create a Trip Room"}
              </button>
            </div>
          </>
        ) : (
          <>
        <div className="stat-grid" aria-label="Summary">
          <div className="stat-tile">
            <span className="stat-num">
              {a.avgDwell === null ? "-" : (a.avgDwell / 1000).toFixed(1)}
              {a.avgDwell !== null && <small>s</small>}
            </span>
            <span className="stat-label">Average look</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">{a.count}</span>
            <span className="stat-label">Swiped</span>
            <span className="stat-sub">{fmtDuration(a.totalDwell)} looking in total</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">
              {a.yesRate === null ? "-" : a.yesRate}
              <small>{a.yesRate === null ? "" : "%"}</small>
            </span>
            <span className="stat-label">Yes rate</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">
              {mustUsed}
              <small> / {MUST_EAT_LIMIT}</small>
            </span>
            <span className="stat-label">Must eats used</span>
          </div>
        </div>

        <CrustRadarChart
          axes={radar}
          partnerAxes={partnerRadar}
          meLabel={me.label}
          partnerLabel={partner?.label}
          hasData={a.count > 0}
        />

        <HypeVsTasteCard data={hypeLab} />

        {a.count > 0 && <PsychologyChartsCard psy={psy} />}

        <HallOfShameCard
          legends={shame.coldSlicedLegends}
          sleepers={shame.sleeperCrushes}
          onRescue={onRescueLegend}
        />

        <DistrictAffinityCard
          districts={districtData.districts}
          soulDistrict={districtData.soulDistrict}
        />

        <PizzaPassportCard data={reality} />

        <div className="analytics-card">
          <h3 className="section-title">Time spent looking</h3>
          <p className="card-note">{who} average dwell per decision.</p>
          {a.count === 0 ? (
            <p className="empty">Swipe a few cards and your looking time shows up here.</p>
          ) : (
            <>
              <Meter
                label="Yes"
                sub="Eat it"
                pct={a.dwellYes === null ? 0 : (a.dwellYes / dwellMax) * 100}
                value={fmtSeconds(a.dwellYes)}
                tone="basil"
              />
              <Meter
                label="No"
                sub="Pass"
                pct={a.dwellNo === null ? 0 : (a.dwellNo / dwellMax) * 100}
                value={fmtSeconds(a.dwellNo)}
                tone="pass"
              />
              <Meter
                label="Super like"
                sub="Must eat"
                pct={a.dwellSuper === null ? 0 : (a.dwellSuper / dwellMax) * 100}
                value={fmtSeconds(a.dwellSuper)}
                tone="gold"
              />
              <div className="extremes">
                <ExtremeRow kind="Fastest instinct" item={a.fastest} />
                <ExtremeRow kind="Longest hesitation" item={a.slowest} />
              </div>
            </>
          )}
        </div>

        <div className="analytics-card">
          <h3 className="section-title">Speed and pickiness</h3>
          <div className="speed-block">
            <div className="speed-head">
              <span>Swipe speed</span>
              <span>{fmtSeconds(a.avgDwell)}</span>
            </div>
            <span className="meter" aria-hidden="true">
              <span className="meter-fill" style={{ width: (a.speed ?? 0) * 100 + "%" }} />
            </span>
            <p className="verdict">{speedVerdict(a)}</p>
          </div>
          <div className="sub-head">Impulse vs overthinking</div>
          <Meter
            label="Impulse"
            sub="under 1.5s"
            pct={bucket(a.impulse)}
            value={a.count ? bucket(a.impulse) + "%" : "-"}
            tone="gold"
            wide
          />
          <Meter
            label="Considered"
            sub="1.5s to 5s"
            pct={bucket(a.considered)}
            value={a.count ? bucket(a.considered) + "%" : "-"}
            wide
          />
          <Meter
            label="Overthinking"
            sub="over 5s"
            pct={bucket(a.overthinking)}
            value={a.count ? bucket(a.overthinking) + "%" : "-"}
            tone="pass"
            wide
          />
          <div className="speed-block picky-block">
            <div className="speed-head">
              <span>Pickiness</span>
              <span>{pctText(a.passRate)} passed</span>
            </div>
            <span className="meter" aria-hidden="true">
              <span className="meter-fill pass" style={{ width: (a.passRate ?? 0) + "%" }} />
            </span>
            <p className="verdict">{pickinessVerdict(a)}</p>
          </div>
          <Meter label="Yes" pct={a.yesRate} value={pctText(a.yesRate)} tone="basil" />
          <Meter label="Must eat" pct={a.mustRate} value={pctText(a.mustRate)} tone="gold" />
          <Meter label="Pass" pct={a.passRate} value={pctText(a.passRate)} tone="pass" />
        </div>

        <div className="analytics-card">
          <h3 className="section-title">Preference insights</h3>
          <div className="sub-head">Blind vs revealed</div>
          {a.blindSeen === 0 || a.revealedSeen === 0 ? (
            <p className="meter-empty">Swipe in both Blind on and Blind off modes to see how much names sway you.</p>
          ) : (
            <>
              <Meter label="Blind on" sub={a.blindSeen + " swipes"} pct={a.blindYesRate} value={pctText(a.blindYesRate)} wide />
              <Meter
                label="Blind off"
                sub={a.revealedSeen + " swipes"}
                pct={a.revealedYesRate}
                value={pctText(a.revealedYesRate)}
                tone="basil"
                wide
              />
              <p className="verdict">{blindVerdict(a)}</p>
            </>
          )}

          <div className="sub-head">Crust style</div>
          {a.styles.map((r) => (
            <Meter
              key={r.label}
              label={r.label}
              sub={r.seen + " seen"}
              pct={r.rate}
              value={r.seen ? pctText(r.rate) : "-"}
              tone="basil"
              wide
            />
          ))}

          <div className="sub-head">Cornicione height</div>
          {a.crustHeights.map((r) => (
            <Meter
              key={r.label}
              label={r.label}
              sub={r.seen + " seen"}
              pct={r.rate}
              value={r.seen ? pctText(r.rate) : "-"}
              tone="gold"
              wide
            />
          ))}

          <div className="sub-head">Char &amp; leopard spotting</div>
          {a.charLevels.map((r) => (
            <Meter
              key={r.label}
              label={r.label}
              sub={r.seen + " seen"}
              pct={r.rate}
              value={r.seen ? pctText(r.rate) : "-"}
              wide
            />
          ))}

          <div className="sub-head">Centre balance</div>
          {a.balances.map((r) => (
            <Meter
              key={r.label}
              label={r.label}
              sub={r.seen + " seen"}
              pct={r.rate}
              value={r.seen ? pctText(r.rate) : "-"}
              tone="basil"
              wide
            />
          ))}

          <div className="sub-head">Top neighbourhoods</div>
          {a.neighbourhoods.length === 0 ? (
            <p className="meter-empty">Needs at least two swipes in the same neighbourhood.</p>
          ) : (
            a.neighbourhoods.map((r) => (
              <Meter
                key={r.label}
                label={r.label}
                sub={r.yes + "/" + r.seen + " yes"}
                pct={r.rate}
                value={pctText(r.rate)}
                wide
              />
            ))
          )}
        </div>

        <div className="analytics-card">
          <h3 className="section-title">Session and interactions</h3>
          <div className="telemetry-grid">
            <div className="tele-tile">
              <span className="tele-num">{Math.max(tele.longestYesStreak, a.longestYesRun)}</span>
              <span className="tele-label">Yes streak</span>
            </div>
            <div className="tele-tile">
              <span className="tele-num">{Math.max(tele.longestPassStreak, a.longestPassRun)}</span>
              <span className="tele-label">Pass streak</span>
            </div>
            <div className="tele-tile">
              <span className="tele-num">{lapsDone}</span>
              <span className="tele-label">Laps done</span>
            </div>
            <div className="tele-tile">
              <span className="tele-num">{tele.undos}</span>
              <span className="tele-label">Undos</span>
            </div>
            <div className="tele-tile">
              <span className="tele-num">{tele.reports}</span>
              <span className="tele-label">AVPN reports</span>
            </div>
            <div className="tele-tile">
              <span className="tele-num">{tele.goldClicks}</span>
              <span className="tele-label">Gold clicks</span>
            </div>
          </div>
          <p className="verdict">
            {tele.unmatches
              ? tele.unmatches + " unmatches. Cold, but the breakup lines were worth it."
              : "No unmatches yet. Everyone is still pretending this is serious."}
          </p>
        </div>

        {partner && cmp ? (
          <>
            <div className="analytics-card" aria-label="Head-to-head comparison">
              <h3 className="section-title">
                {me.label} vs {partner.label}
              </h3>
              <div className="compare-top">
                <div className="compare-pct">{cmp.pct === null ? "-" : cmp.pct + "%"}</div>
                <div>
                  <div className="compat-label">Agreement rate</div>
                  <div className="compat-note">
                    {cmp.bothSeen
                      ? "Agreed on " + cmp.agree + " of " + cmp.bothSeen + " Margheritas you have both swiped."
                      : "Appears once you have both swiped the same card."}
                  </div>
                </div>
              </div>
              <div className="compare-cols">
                {[
                  { who: me, stats: cmp.meStats },
                  { who: partner, stats: cmp.partnerStats },
                ].map(({ who: p, stats: x }) => {
                  const top = x.styles.filter((r) => r.seen > 0).sort((u, v) => (v.rate ?? 0) - (u.rate ?? 0))[0];
                  return (
                    <div className="compare-col" key={p.id}>
                      <div className="compare-name">{p.label}</div>
                      <div className="compare-line">
                        <span>Swiped</span>
                        <span>{x.count}</span>
                      </div>
                      <div className="compare-line">
                        <span>Yes rate</span>
                        <span>{pctText(x.yesRate)}</span>
                      </div>
                      <div className="compare-line">
                        <span>Average look</span>
                        <span>{fmtSeconds(x.avgDwell)}</span>
                      </div>
                      <div className="compare-line">
                        <span>Super likes</span>
                        <span>{x.mustCount}</span>
                      </div>
                      <div className="compare-line">
                        <span>Top style</span>
                        <span>{top ? top.label : "-"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="compare-line compare-summary">
                <span>Pickier</span>
                <span>{cmp.pickier}</span>
              </div>
              <div className="compare-line">
                <span>Hesitates longer</span>
                <span>{cmp.hesitator}</span>
              </div>
              <div className="sub-head">Biggest disagreements</div>
              {cmp.disagreements.length === 0 ? (
                <p className="meter-empty">No disagreements yet. Suspiciously harmonious.</p>
              ) : (
                <ul className="disagree-list">
                  {cmp.disagreements.map((d) => (
                    <li key={d.pizza.id}>
                      <span>{d.pizza.pizzeria}</span>
                      <span>
                        {me.label}: {shortDecision(d.mine)} · {partner.label}: {shortDecision(d.theirs)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="analytics-card">
              <h3 className="section-title">Duo awards</h3>
              <div className="awards">
                {cups.map((c) => (
                  <div key={c.title} className="award">
                    {c.pizza && <img src={c.pizza.photo} alt="" loading="lazy" />}
                    <div>
                      <div className="award-title">{c.title}</div>
                      <div className="award-head">{c.headline}</div>
                      <div className="award-detail">{c.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="analytics-card">
              <h3 className="section-title">Honest assessments</h3>
              <div className="awards">
                {roasts.map((r) => (
                  <div key={r.title} className="award roast">
                    <div>
                      <div className="award-title">{r.title}</div>
                      <div className="award-head">{r.headline}</div>
                      <div className="award-detail">{r.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="forno-line">Uncensored 485°C forno porno</p>
            </div>
          </>
        ) : (
          <div className="analytics-card room-cta-card">
            <h3 className="section-title">Compare taste with a partner</h3>
            <p className="card-note">
              {roomId && signedIn
                ? "Your Trip Room " + roomId + " is ready. Share the invite link to unlock compatibility scores, duo awards, and crust betrayal roasts."
                : "Start a private Trip Room to swipe the same Naples deck with a partner or friend and see your pizza compatibility."}
            </p>
            <button type="button" className="btn primary" onClick={onOpenRoom}>
              {roomId && signedIn ? "Share Room " + roomId : signedIn ? "Create a Trip Room" : "Sign in & create a Trip Room"}
            </button>
          </div>
        )}

        <details className="analytics-card details-card">
          <summary>Details: export and swipe log</summary>
          <div className="export">
            <button
              className="btn primary"
              type="button"
              onClick={() =>
                download(
                  "cotta-swipes-" + new Date().toISOString().slice(0, 10) + ".json",
                  toJson(swipes, eaten, participantLabels, roomId),
                  "application/json",
                )
              }
            >
              Export swipes (JSON)
            </button>
            <button
              className="btn"
              type="button"
              onClick={() =>
                download(
                  "cotta-swipes-" + new Date().toISOString().slice(0, 10) + ".csv",
                  toCsv(swipes, eaten, participantLabels),
                  "text/csv",
                )
              }
            >
              Export CSV
            </button>
          </div>
          <p className="sync-line">
            {syncLabel}
            {pendingCount ? " · " + pendingCount + " waiting to sync" : ""} · {log.length} swipes logged
          </p>
          {log.length === 0 ? (
            <p className="empty">Nothing logged yet.</p>
          ) : (
            <div className="log-wrap">
              <table className="log">
                <thead>
                  <tr>
                    <th>Who</th>
                    <th>Pizza</th>
                    <th>Swipe</th>
                    <th>Look</th>
                    <th>Blind</th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((x) => (
                    <tr key={swipeKey(x.user, x.pizzaId)}>
                      <td>{participantLabels[x.user] ?? "Member"}</td>
                      <td>{pizzaById[x.pizzaId]?.pizzeria ?? x.pizzaId}</td>
                      <td>{decisionLabel(x)}</td>
                      <td>{(x.dwellMs / 1000).toFixed(1)}s</td>
                      <td>{x.blindMode ? "On" : "Off"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>

        <p className="credits">
          Photos: real Margheritas from each pizzeria, via Scatti di Gusto, TasteAtlas, Flickr and local photography.
        </p>

        <div className="taste-footer">
          <div className="reset-box">
            {!confirm ? (
              <button className="btn reset-btn" type="button" onClick={() => setConfirm(true)}>
                Reset my swipes
              </button>
            ) : (
              <div className="reset-confirm" role="group" aria-label="Confirm reset">
                <p>
                  {partner
                    ? "Reset only your swipes and trip log? " + partner.label + "'s swipes will not be touched."
                    : "Reset your swipes, likes, and trip log? This cannot be undone."}
                </p>
                <div className="reset-actions">
                  <button
                    className="btn primary"
                    type="button"
                    disabled={busyReset}
                    onClick={async () => {
                      setBusyReset(true);
                      await onReset();
                      setBusyReset(false);
                      setConfirm(false);
                    }}
                  >
                    Yes, reset my swipes
                  </button>
                  <button className="btn" type="button" onClick={() => setConfirm(false)} disabled={busyReset}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
}
