import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { FlameIcon } from "./components/FlameIcon";
import { SwipeCard, type SwipeCardHandle } from "./components/SwipeCard";
import { PIZZAS, PIZZA_BY_ID, STYLE_LABEL, mapsUrl, type Pizza } from "./data/pizzas";
import {
  BLIND_OFF_QUIPS,
  BLIND_ON_QUIPS,
  FAST_SWIPE_QUIPS,
  GOLD_COPY,
  HESITATION_QUIPS,
  LEFT_STREAK_QUIPS,
  LOOP_QUIPS,
  REPORT_DONE,
  REPORT_REASONS,
  RIGHT_STREAK_QUIPS,
  OVEN_QUIPS,
  SUPER_QUIPS,
  UNMATCH_LINES,
  chatFor,
  compatFor,
} from "./data/quips";
import { clearCottaStorage, useLocalState, useSwipeStore, swipeKey, type Decision, type Swipe, type SwipeMap, type UserId } from "./lib/store";
import {
  TIER_LABEL,
  TIER_NOTE,
  USER_LABEL,
  USER_SWITCH_LABEL,
  awards,
  blindVerdict,
  compareUsers,
  fmtDuration,
  fmtSeconds,
  pickinessVerdict,
  soloAnalytics,
  speedVerdict,
  telemetryFor,
  type Telemetry,
  type TelemetryMap,
  decisionLabel,
  download,
  get,
  isYes,
  mustEatCount,
  other,
  profileRoasts,
  rankMatches,
  userSwipes,
  toCsv,
  toJson,
  type Tier,
} from "./lib/analysis";

type Tab = "deck" | "matches" | "taste";
type Profile = UserId | "guest";
const GUEST_LINK = "https://davej91.github.io/cotta-napoli/?mode=guest";
const MUST_EAT_LIMIT = 3;
const LIKE_LIMIT = 10;
const LIKE_WINDOW_MS = 12 * 60 * 60 * 1000;

/**
 * Daily like pacing, derived from the swipe records themselves.
 * A like is a current right swipe or Super Like. Likes from the last 12 hours count.
 * With 10 or more in that window, likes lock until enough of them age past 12 hours
 * for the count to drop below 10 (the oldest of the 10 most recent likes, plus 12 hours).
 * Because it reads synced swipes, it follows the user across devices, and Reset all data lifts it.
 */
function likePacing(list: Swipe[], now: number) {
  const times = list
    .filter((s) => s.decision === "right" || s.decision === "up")
    .map((s) => s.updatedAt || s.createdAt)
    .filter((t) => now - t < LIKE_WINDOW_MS)
    .sort((a, b) => a - b);
  const locked = times.length >= LIKE_LIMIT;
  const unlockAt = locked ? times[times.length - LIKE_LIMIT] + LIKE_WINDOW_MS : null;
  return { used: times.length, remaining: Math.max(0, LIKE_LIMIT - times.length), locked, unlockAt };
}

function fmtCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hh = String(Math.floor(total / 3600)).padStart(2, "0");
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return hh + ":" + mm + ":" + ss;
}
const NAPOLI_MAP = "https://davej91.github.io/napoli-map/";
const OUT_OF_SUPERS = "Out of 485°C Super Likes. Settle down, you only have one stomach.";
const OPENING_LINES = [
  "Hey, are you cash only?",
  "How do you feel about being folded in half in a crowded alley?",
  "Do you come here often, or only for 90 seconds at 485°C?",
  "I noticed you from across the queue. You were the one with basil.",
  "Is that a cornicione in your pocket, or are you just happy to see me?",
];

interface HistoryEntry {
  pizzaId: string;
  previous?: Swipe;
}

const REVEAL_LINES: Record<Decision, string[]> = {
  left: [
    "Cold slice. It will be fine. It has other plans.",
    "Rejected in under a minute. Very efficient.",
    "It worked a full 90 seconds for this?",
  ],
  right: [
    "Would fold. It would also fold for you.",
    "A yes. Somewhere a cornicione feels seen.",
    "Noted. It is already telling the marinara.",
  ],
  up: [
    "485°C. That is not a crush, that is a commitment.",
    "Must Eat. Clear your evening and your conscience.",
    "Straight to the top of the list. No notes.",
  ],
};

function swipeGuestKey(pizzaId: string) {
  return swipeKey("david", pizzaId);
}

function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* no haptics */
  }
}

export default function App() {
  const urlGuest = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "guest";
  const [guestSession, setGuestSession] = useState(urlGuest);
  const [storedProfile, setStoredProfile] = useLocalState<Profile>("cotta.user", "david");
  const profile: Profile = guestSession ? "guest" : storedProfile === "guest" ? "david" : storedProfile;
  const guest = profile === "guest";
  const user: UserId = profile === "ale" ? "ale" : "david";
  const { swipes, putSwipe, removeSwipe, resetAll, sync, pendingCount } = useSwipeStore(!guest);
  const [guestSwipes, setGuestSwipes] = useState<SwipeMap>({});
  const [guestLap, setGuestLap] = useState<{ seen: string[]; loops: number }>({ seen: [], loops: 0 });
  const [lap, setLap] = useLocalState<Record<string, { seen: string[]; loops: number }>>("cotta.lap", {});
  const [savedBlind, setBlind] = useLocalState<boolean>("cotta.blind", true);
  const [guestBlind, setGuestBlind] = useState(true);
  const blind = guest ? guestBlind : savedBlind;
  const [tab, setTab] = useState<Tab>("deck");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toast, setToast] = useState<{ id: number; title: string; line: string; decision: Decision } | null>(null);
  const [matchPizza, setMatchPizza] = useState<Pizza | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seenMatches, setSeenMatches] = useLocalState<string[]>("cotta.seenMatches", []);
  const cardRef = useRef<SwipeCardHandle>(null);
  const shownAt = useRef<number>(Date.now());
  const busy = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const streak = useRef<{ left: number; yes: number }>({ left: 0, yes: 0 });
  const quipCursor = useRef(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [goldOpen, setGoldOpen] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [savedUnmatched, setSavedUnmatched] = useLocalState<string[]>("cotta.unmatched", []);
  const [guestUnmatched, setGuestUnmatched] = useState<string[]>([]);
  const unmatched = guest ? guestUnmatched : savedUnmatched;
  const [breakup, setBreakup] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [savedTelemetry, setSavedTelemetry] = useLocalState<TelemetryMap>("cotta.telemetry", {});
  const [guestTelemetry, setGuestTelemetry] = useState<TelemetryMap>({});
  const telemetryMap = guest ? guestTelemetry : savedTelemetry;
  const bumpTelemetry = (who: string, fn: (t: Telemetry) => Telemetry) => {
    if (guest) setGuestTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
    else setSavedTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
  };

  const actor = guest ? "guest" : user;
  const lapState = guest ? guestLap : (lap[actor] ?? { seen: [], loops: 0 });
  const deck = useMemo(() => {
    const seen = new Set(lapState.seen);
    const remaining = PIZZAS.filter((p) => !seen.has(p.id));
    if (remaining.length) return remaining;
    return PIZZAS;
  }, [lapState.seen]);
  const current = deck[0];
  // 0..1 progress of the top card's drag, shared with the cards behind it (no React state).
  const dragProgress = useMotionValue(0);
  const upcomingPhotos = deck.slice(1, 4).map((p) => p.photo).join("|");
  useEffect(() => {
    if (!upcomingPhotos) return;
    for (const src of upcomingPhotos.split("|")) {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    }
  }, [upcomingPhotos]);
  const doneCount = lapState.seen.length >= PIZZAS.length ? 0 : lapState.seen.length;
  const mustEats = guest
    ? Object.values(guestSwipes).filter((s) => s.decision === "up").length
    : mustEatCount(swipes, user);
  const partner = other(user);

  const mySwipes = useMemo(
    () => (guest ? Object.values(guestSwipes) : Object.values(swipes).filter((s) => s.user === user)),
    [guest, guestSwipes, swipes, user],
  );
  const pacing = useMemo(() => likePacing(mySwipes, now), [mySwipes, now]);
  const likesLocked = pacing.locked;

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!likesLocked) setLockOpen(false);
  }, [likesLocked]);

  useEffect(() => {
    shownAt.current = Date.now();
    busy.current = false;
  }, [current?.id, user]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [notice]);

  // Partner matches that happened while this person was away: show once.
  useEffect(() => {
    const mutual = PIZZAS.filter((p) => isYes(get(swipes, user, p.id)) && isYes(get(swipes, partner, p.id))).map((p) => p.id);
    const fresh = mutual.filter((id) => !seenMatches.includes(id));
    if (!guest && fresh.length && !matchPizza && tab !== "deck") {
      setMatchPizza(PIZZA_BY_ID[fresh[0]]);
      setSeenMatches((prev) => [...new Set([...prev, ...fresh])]);
    }
  }, [swipes, user, partner, seenMatches, matchPizza, tab, setSeenMatches, guest]);

  const decide = useCallback(
    (decision: Decision) => {
      if (!current) return;
      const pizza = current;
      const elapsed = Date.now() - shownAt.current;
      const dwellMs = Math.max(200, elapsed);
      const previous = guest ? guestSwipes[swipeGuestKey(pizza.id)] : get(swipes, user, pizza.id);
      if (guest) {
        const now = Date.now();
        const key = swipeGuestKey(pizza.id);
        setGuestSwipes((prev) => ({
          ...prev,
          [key]: {
            user: "david",
            pizzaId: pizza.id,
            decision,
            dwellMs,
            blindMode: blind,
            createdAt: prev[key]?.createdAt ?? now,
            updatedAt: now,
          },
        }));
      } else {
        putSwipe({ user, pizzaId: pizza.id, decision, dwellMs, blindMode: blind });
      }
      const advanceLap = (cur: { seen: string[]; loops: number }) => {
        const seen = cur.seen.includes(pizza.id) ? cur.seen : [...cur.seen, pizza.id];
        if (seen.length >= PIZZAS.length) return { seen: [], loops: cur.loops + 1 };
        return { seen, loops: cur.loops };
      };
      if (guest) setGuestLap((cur) => advanceLap(cur));
      else {
        setLap((prev) => {
          const cur = prev[actor] ?? { seen: [], loops: 0 };
          return { ...prev, [actor]: advanceLap(cur) };
        });
      }
      setHistory((h) => [...h, { pizzaId: pizza.id, previous }]);
      buzz(decision === "up" ? [18, 40, 18] : 14);

      const lines = REVEAL_LINES[decision];
      let line = lines[(PIZZAS.indexOf(pizza) + decision.length) % lines.length];
      if (decision === "left") {
        streak.current.left += 1;
        streak.current.yes = 0;
      } else {
        streak.current.yes += 1;
        streak.current.left = 0;
      }
      bumpTelemetry(actor, (t) => {
        if (decision === "left") {
          const curPassStreak = t.curPassStreak + 1;
          return { ...t, curPassStreak, curYesStreak: 0, longestPassStreak: Math.max(t.longestPassStreak, curPassStreak) };
        }
        const curYesStreak = t.curYesStreak + 1;
        return { ...t, curYesStreak, curPassStreak: 0, longestYesStreak: Math.max(t.longestYesStreak, curYesStreak) };
      });
      const pick = (pool: string[]) => {
        const linePick = pool[quipCursor.current % pool.length];
        quipCursor.current += 1;
        return linePick;
      };
      if (decision === "up") {
        line = pick(SUPER_QUIPS);
        setBurst((n) => n + 1);
      } else if (decision === "right" && elapsed < 1000) {
        line = pick(FAST_SWIPE_QUIPS);
      } else if (elapsed >= 8000) {
        line = pick(HESITATION_QUIPS);
      } else if (streak.current.left >= 3) {
        line = pick(LEFT_STREAK_QUIPS);
      } else if (streak.current.yes >= 3) {
        line = pick(RIGHT_STREAK_QUIPS);
      } else if (quipCursor.current % 2 === 1) {
        line = pick(OVEN_QUIPS);
      }
      const seenAfter = lapState.seen.includes(pizza.id) ? lapState.seen.length : lapState.seen.length + 1;
      if (seenAfter >= PIZZAS.length) {
        line = pick(LOOP_QUIPS);
      }
      window.clearTimeout(toastTimer.current);
      setToast({
        id: Date.now(),
        title: "That was " + pizza.pizzeria + " (" + pizza.neighbourhood + ")",
        line,
        decision,
      });
      toastTimer.current = window.setTimeout(() => setToast(null), 2600);

      const mine = decision === "right" || decision === "up";
      if (guest && mine) {
        window.setTimeout(() => setMatchPizza(pizza), 420);
      } else if (!guest && mine && isYes(get(swipes, partner, pizza.id))) {
        window.setTimeout(() => setMatchPizza(pizza), 420);
        setSeenMatches((prev) => (prev.includes(pizza.id) ? prev : [...prev, pizza.id]));
        buzz([30, 50, 30, 50, 60]);
      }
    },
    [current, swipes, user, blind, putSwipe, partner, setSeenMatches, guest, guestSwipes, setGuestSwipes, actor, setLap],
  );

  const press = (decision: Decision) => {
    if (!current || busy.current) return;
    if (decision !== "left" && likesLocked) {
      setMatchPizza(null); setLockOpen(true);
      buzz(8);
      return;
    }
    if (decision === "up" && mustEats >= MUST_EAT_LIMIT) {
      setNotice(OUT_OF_SUPERS);
      return;
    }
    busy.current = true;
    cardRef.current?.fly(decision);
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    if (guest) {
      const key = swipeGuestKey(last.pizzaId);
      setGuestSwipes((prev) => {
        const next = { ...prev };
        if (last.previous) next[key] = last.previous;
        else delete next[key];
        return next;
      });
    } else if (last.previous) {
      const { createdAt: _c, updatedAt: _u, ...rest } = last.previous;
      void _c;
      void _u;
      putSwipe(rest);
    } else {
      removeSwipe(user, last.pizzaId);
    }
    if (guest) {
      setGuestLap((cur) => ({ ...cur, seen: cur.seen.filter((id) => id !== last.pizzaId) }));
    } else {
      setLap((prev) => {
        const cur = prev[actor] ?? { seen: [], loops: 0 };
        return { ...prev, [actor]: { ...cur, seen: cur.seen.filter((id) => id !== last.pizzaId) } };
      });
    }
    setHistory((h) => h.slice(0, -1));
    streak.current = { left: 0, yes: 0 };
    bumpTelemetry(actor, (t) => ({ ...t, undos: t.undos + 1, curYesStreak: 0, curPassStreak: 0 }));
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), title: "Undo", line: "Crawling back to your ex, are we?", decision: "left" });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
    buzz(8);
  };

  const resetEverything = async () => {
    if (guest) return;
    // Wipe this phone first so a slow or blocked Firestore call can never leave stale analytics behind.
    clearCottaStorage();
    void Promise.race([resetAll(), new Promise((res) => window.setTimeout(res, 8000))]).catch(() => undefined);
    setGuestSwipes({});
    setLap({});
    setHistory([]);
    setSeenMatches([]);
    setSavedUnmatched([]);
    setSavedTelemetry({});
    setGuestTelemetry({});
    setToast(null);
    setMatchPizza(null);
    setNotice("All data cleared. Fresh deck.");
    streak.current = { left: 0, yes: 0 };
    busy.current = false;
    shownAt.current = Date.now();
    setTab("deck");
  };

  const shareGuestLink = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Cotta", url: GUEST_LINK });
        return;
      }
    } catch {
      /* fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(GUEST_LINK);
      setNotice("Guest link copied.");
    } catch {
      setNotice(GUEST_LINK);
    }
  };

  const syncLabel =
    sync === "live" ? "Synced" : sync === "offline" ? "Offline, saved" : sync === "local" ? "Saved on this phone" : "Connecting";

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <FlameIcon size={30} />
          <div>
            <h1>Cotta</h1>
            <p className="tagline">Certified Neapolitan Forno Porno</p>
          </div>
        </div>
        <div className="top-controls">
          {!urlGuest && <div className="who" role="group" aria-label="Who is swiping">
            {(["david", "ale"] as Profile[]).map((u) => (
              <button
                key={u}
                className={"who-btn" + (profile === u ? " on" : "")}
                onClick={() => {
                  if (u === "guest") {
                    setGuestSession(true);
                  } else {
                    setGuestSession(false);
                    setStoredProfile(u);
                    if (urlGuest) {
                      const url = new URL(window.location.href);
                      url.searchParams.delete("mode");
                      window.history.replaceState({}, "", url.pathname + url.search);
                    }
                  }
                  setHistory([]);
                  streak.current = { left: 0, yes: 0 };
                }}
                aria-pressed={profile === u}
              >
                {u === "guest" ? "Guest" : USER_SWITCH_LABEL[u]}
              </button>
            ))}
          </div>}
          {guest && (
            <div className="guest-controls">
              <button
            className="gold-pill"
            onClick={() => {
              setGoldOpen(true);
              bumpTelemetry(actor, (t) => ({ ...t, goldClicks: t.goldClicks + 1 }));
            }}
            type="button"
          >
            <span className="gold-long">Cotta Gold</span><span className="gold-short">Gold</span>
          </button>
              <button
            className={"blind" + (blind ? " on" : "")}
            onClick={() => {
              const next = !blind;
              if (guest) setGuestBlind(next);
              else setBlind(next);
              const pool = next ? BLIND_ON_QUIPS : BLIND_OFF_QUIPS;
              setNotice(pool[quipCursor.current % pool.length]);
              quipCursor.current += 1;
              window.setTimeout(() => setNotice(null), 2400);
            }}
            aria-pressed={blind}
            title="Blind Mode hides the pizzeria until you swipe"
          >
            <span className="blind-dot" /> Blind {blind ? "on" : "off"}
          </button>
            </div>
          )}
        </div>
      </header>

      <nav className="tabs" aria-label="Sections">
        {(
          [
            ["deck", "Swipe"],
            ["matches", "Matches"],
            ["taste", "Taste Profile"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} className={"tab" + (tab === id ? " on" : "")} onClick={() => { setMatchPizza(null); setTab(id); }} aria-current={tab === id}>
            {label}
          </button>
        ))}
      </nav>

      <main className="main">
        {tab === "deck" && (
          <section className={"deck-tab" + (blind ? " is-blind" : " is-revealed")} aria-label="Swipe deck">
            <div className="deck-meta">
              <span className="deck-count">
                {Math.min(doneCount + 1, PIZZAS.length)} / {PIZZAS.length}
              </span>
              <span className="deck-progress" aria-hidden="true">
                <span style={{ width: (doneCount / PIZZAS.length) * 100 + "%" }} />
              </span>
              <span className="must-left">★ {MUST_EAT_LIMIT - mustEats} left</span>
              <button
                type="button"
                className={"likes-left" + (likesLocked ? " locked" : pacing.remaining <= 3 ? " low" : "")}
                onClick={() => {
                  if (likesLocked) setLockOpen(true);
                }}
                aria-label={
                  likesLocked
                    ? "No likes left, locked for " + fmtCountdown((pacing.unlockAt ?? now) - now)
                    : pacing.remaining + (pacing.remaining === 1 ? " like left" : " likes left") + " in this 12 hour window"
                }
                title={likesLocked ? "Likes are cold-fermenting" : "Likes left in this 12 hour window"}
              >
                <span aria-hidden="true">♥</span>
                <span className="likes-num">{likesLocked ? 0 : pacing.remaining}</span>
                <span className="likes-word">{likesLocked ? " likes left" : pacing.remaining === 1 ? " like left" : " likes left"}</span>
              </button>
              {!guest && (
                <>
                  <button
            className="gold-pill"
            onClick={() => {
              setGoldOpen(true);
              bumpTelemetry(actor, (t) => ({ ...t, goldClicks: t.goldClicks + 1 }));
            }}
            type="button"
          >
            <span className="gold-long">Cotta Gold</span><span className="gold-short">Gold</span>
          </button>
                  <button
            className={"blind" + (blind ? " on" : "")}
            onClick={() => {
              const next = !blind;
              if (guest) setGuestBlind(next);
              else setBlind(next);
              const pool = next ? BLIND_ON_QUIPS : BLIND_OFF_QUIPS;
              setNotice(pool[quipCursor.current % pool.length]);
              quipCursor.current += 1;
              window.setTimeout(() => setNotice(null), 2400);
            }}
            aria-pressed={blind}
            title="Blind Mode hides the pizzeria until you swipe"
          >
            <span className="blind-dot" /> Blind {blind ? "on" : "off"}
          </button>
                </>
              )}

            </div>

            {burst > 0 && (
              <div key={burst} className="ember-burst" aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} style={{ ["--i" as string]: i }} />
                ))}
              </div>
            )}
            <div className="deck">
              {deck
                  .slice(0, 3)
                  .map((p, i) => ({ p, i }))
                  .reverse()
                  .map(({ p, i }) => (
                    <SwipeCard
                      key={actor + "_" + lapState.loops + "_" + p.id}
                      ref={i === 0 ? cardRef : undefined}
                      pizza={p}
                      blind={blind}
                      depth={i}
                      active={i === 0}
                      onDecide={decide}
                      canMustEat={mustEats < MUST_EAT_LIMIT}
                      onMustEatBlocked={() => setNotice(OUT_OF_SUPERS)}
                      likesLocked={likesLocked}
                      dragProgress={dragProgress}
                      onLikeBlocked={() => {
                        setLockOpen(true);
                        buzz(8);
                      }}
                    />
                  ))}
            </div>

            {deck.length > 0 && (
              <div className="actions">
                <div className="act-slot">
                  <button className="act act-undo" onClick={undo} disabled={!history.length} aria-label="Undo last swipe">
                    <UndoIcon />
                  </button>
                  <span className="act-label">Undo</span>
                </div>
                <div className="act-slot">
                  <button className="act act-pass" onClick={() => press("left")} aria-label="Cold Slice, pass">
                    <XIcon />
                  </button>
                  <span className="act-label">Pass</span>
                </div>
                <div className="act-slot">
                  <button
                    className="act act-must"
                    onClick={() => press("up")}
                    aria-disabled={mustEats >= MUST_EAT_LIMIT}
                    aria-label="Must Eat, 485 degrees"
                  >
                    <StarIcon />
                  </button>
                  <span className="act-label act-label-must">Must eat</span>
                </div>
                <div className="act-slot">
                  <button className="act act-eat" onClick={() => press("right")} aria-label="Would Fold, eat it">
                    <HeartIcon />
                  </button>
                  <span className="act-label">Eat it</span>
                </div>
                <div className="act-slot">
                  <button className="act act-report" type="button" onClick={() => setReportOpen(true)} aria-label="Report this pizza">
                    <FlagIcon />
                  </button>
                  <span className="act-label">Report</span>
                </div>
              </div>
            )}
          </section>
        )}

        {tab === "matches" && (
          <Matches
            swipes={guest ? guestSwipes : swipes}
            guest={guest}
            unmatched={unmatched}
            onUnmatch={(id) => {
              const line = UNMATCH_LINES[quipCursor.current % UNMATCH_LINES.length];
              quipCursor.current += 1;
              setBreakup(line);
              window.setTimeout(() => setBreakup(null), 2800);
              if (guest) setGuestUnmatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
              else setSavedUnmatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
              bumpTelemetry(actor, (t) => ({ ...t, unmatches: t.unmatches + 1 }));
            }}
          />
        )}
        {tab === "taste" && (
          <Taste
            swipes={guest ? guestSwipes : swipes}
            guest={guest}
            syncLabel={guest ? "Guest view, not saved" : syncLabel}
            pendingCount={guest ? 0 : pendingCount}
            viewer={user}
            telemetry={telemetryMap}
            laps={guest ? { guest: guestLap } : lap}
            onReset={resetEverything}
            onShare={shareGuestLink}
          />
        )}
      </main>


      {reportOpen && (
        <div className="sheet-back" onClick={() => setReportOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Report this pizza" onClick={(e) => e.stopPropagation()}>
            <h2>Report this pizza</h2>
            <p className="sheet-sub">Choose a reason. Be petty, but be specific.</p>
            <div className="sheet-list">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  className="sheet-item"
                  onClick={() => {
                    setReportOpen(false);
                    bumpTelemetry(actor, (t) => ({ ...t, reports: t.reports + 1 }));
                    setNotice(REPORT_DONE);
                    window.setTimeout(() => setNotice(null), 2600);
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>
            <button className="btn" type="button" onClick={() => setReportOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {lockOpen && likesLocked && (
        <div className="sheet-back" onClick={() => setLockOpen(false)}>
          <div className="sheet lock-sheet" role="dialog" aria-modal="true" aria-label="Out of likes" onClick={(e) => e.stopPropagation()}>
            <p className="gold-kicker">Daily like limit</p>
            <h2>Out of likes for now.</h2>
            <p>Your dough needs 12 hours to cold-ferment.</p>
            <div className="lock-timer" role="timer" aria-live="off">
              <span className="lock-timer-label">Next like in</span>
              <span className="lock-timer-value">{fmtCountdown((pacing.unlockAt ?? now) - now)}</span>
            </div>
            <p className="lock-gold">Nice try. Even €0.00/mo can't rush a 12-hour cold ferment.</p>
            <p className="lock-note">You can still pass, or check Matches and Taste Profile.</p>
            <button className="btn primary" type="button" onClick={() => setLockOpen(false)}>Back to passing</button>
          </div>
        </div>
      )}

      {goldOpen && (
        <div className="sheet-back" onClick={() => setGoldOpen(false)}>
          <div className="sheet gold-sheet" role="dialog" aria-label="Cotta Gold" onClick={(e) => e.stopPropagation()}>
            <p className="gold-kicker">Cotta Gold</p>
            <h2>See who is looking at your crust</h2>
            <p>{GOLD_COPY}</p>
            <button className="btn primary" type="button" onClick={() => setGoldOpen(false)}>Keep swiping</button>
          </div>
        </div>
      )}

      {breakup && (
        <div className="notice breakup" role="status">{breakup}</div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={"toast toast-" + toast.decision}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            role="status"
          >
            <strong>{toast.title}</strong>
            <span>{toast.line}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <motion.div className="notice" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {matchPizza && <MatchOverlay pizza={matchPizza} blind={blind} onClose={() => setMatchPizza(null)} onSee={() => { setMatchPizza(null); setTab("matches"); }} />}
      </AnimatePresence>
    </div>
  );
}

function OpeningLine() {
  const [i, setI] = useState(-1);
  return (
    <div className="opening">
      <button
        className="btn opening-btn"
        onClick={() => setI((n) => (n + 1) % OPENING_LINES.length)}
      >
        Send Opening Line
      </button>
      {i >= 0 && <p className="opening-line">"{OPENING_LINES[i]}"</p>}
    </div>
  );
}

function MatchOverlay({ pizza, blind, onClose, onSee }: { pizza: Pizza; blind: boolean; onClose: () => void; onSee: () => void }) {
  void blind;
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="match"
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="It's a Cotta"
      >
        <div className="match-photo">
          <img src={pizza.photo} alt={"Margherita at " + pizza.pizzeria} />
        </div>
        <FlameIcon size={34} />
        <h2>It's a Cotta!</h2>
        <p className="match-sub">You both fell for the crust before knowing the name.</p>
        <p className="compat-readout">
          {compatFor(pizza.id, pizza.pizzeria).pct}% compatible: {compatFor(pizza.id, pizza.pizzeria).line}
        </p>
        <p className="match-place">
          {pizza.pizzeria} <span>· {pizza.neighbourhood}</span>
        </p>
        <OpeningLine />
        <div className="match-links">
          <a className="btn primary" href={mapsUrl(pizza)} target="_blank" rel="noreferrer">
            Open in Google Maps
          </a>
          <a className="btn" href={NAPOLI_MAP} target="_blank" rel="noreferrer">
            Open on Napoli Map
          </a>
        </div>
        <div className="match-actions">
          <button className="btn" onClick={onClose}>
            Keep swiping
          </button>
          <button className="btn" onClick={onSee}>
            See matches
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

type SwipeMapLike = Record<string, Swipe>;


function guestRank(swipes: SwipeMapLike) {
  const out: Record<Tier, { pizza: Pizza; tier: Tier; david?: Swipe; ale?: Swipe; score: number }[]> = {
    double: [],
    super: [],
    both: [],
    onesided: [],
  };
  for (const swipe of Object.values(swipes)) {
    if (!isYes(swipe)) continue;
    const pizza = PIZZA_BY_ID[swipe.pizzaId];
    if (!pizza) continue;
    const tier: Tier = swipe.decision === "up" ? "super" : "onesided";
    out[tier].push({ pizza, tier, david: swipe, score: swipe.decision === "up" ? 3 : 2 });
  }
  return out;
}

function Matches({
  swipes,
  guest,
  unmatched,
  onUnmatch,
}: {
  swipes: SwipeMapLike;
  guest: boolean;
  unmatched: string[];
  onUnmatch: (id: string) => void;
}) {
  const ranked = guest ? guestRank(swipes) : rankMatches(swipes);
  const tiers: Tier[] = ["double", "super", "both", "onesided"];
  const total = tiers.reduce((n, t) => n + ranked[t].length, 0);
  return (
    <section className="page" aria-label="Matches">
      <h2 className="page-title">The Shortlist</h2>
      <p className="page-sub">{guest ? "Your guest shortlist. Nothing here is saved." : "Ranked by how much you both wanted it. Names revealed."}</p>
      {total === 0 && <p className="empty">No yeses yet. Go swipe some Margheritas.</p>}
      {tiers.map((t) =>
        ranked[t].length ? (
          <div key={t} className="tier">
            <div className="tier-head">
              <h3>{TIER_LABEL[t]}</h3>
              <span>{TIER_NOTE[t]}</span>
            </div>
            <ul className="rows">
              {ranked[t].filter((row) => !unmatched.includes(row.pizza.id)).map((row) => (
                <li key={row.pizza.id} className="row">
                  <img className="thumb" src={row.pizza.photo} alt="" loading="lazy" />
                  <div className="row-body">
                    <div className="row-name">{row.pizza.pizzeria}</div>
                    <div className="row-meta">
                      {row.pizza.neighbourhood} · {STYLE_LABEL[row.pizza.style]}
                    </div>
                    <div className="badges">
                      {guest ? (
                        <span className="badge badge-yes">Your pick</span>
                      ) : (
                        <>
                          <Badge user="david" s={row.david} />
                          <Badge user="ale" s={row.ale} />
                        </>
                      )}
                    </div>
                    <p className="chat-preview">{chatFor(row.pizza.id)}</p>
                    <div className="row-foot">
                      <button className="unmatch-btn" type="button" onClick={() => onUnmatch(row.pizza.id)}>
                        Unmatch
                      </button>
                    </div>
                  </div>
                  <a className="maps" href={mapsUrl(row.pizza)} target="_blank" rel="noreferrer">
                    Google Maps
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null,
      )}
    </section>
  );
}

function Badge({ user, s }: { user: UserId; s?: Swipe }) {
  const cls = !s ? "none" : s.decision === "up" ? "up" : s.decision === "right" ? "yes" : "no";
  return (
    <span className={"badge badge-" + cls}>
      {USER_LABEL[user]}: {s ? (s.decision === "up" ? "★ Must Eat" : s.decision === "right" ? "♥ Yes" : "✕ Pass") : "not yet"}
    </span>
  );
}

function Meter({ label, sub, pct, value, tone, wide }: { label: string; sub?: string; pct: number | null; value: string; tone?: "basil" | "gold" | "pass"; wide?: boolean }) {
  return (
    <div className={"meter-row" + (wide ? " wide-label" : "")}>
      <span className="meter-label">
        {label}
        {sub && <small>{sub}</small>}
      </span>
      <span className="meter" aria-hidden="true">
        <span className={"meter-fill" + (tone ? " " + tone : "")} style={{ width: Math.max(0, Math.min(100, pct ?? 0)) + "%" }} />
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

function Taste({
  swipes,
  syncLabel,
  pendingCount,
  guest = false,
  viewer,
  telemetry,
  laps,
  onReset,
  onShare,
}: {
  swipes: SwipeMapLike;
  syncLabel: string;
  pendingCount: number;
  guest?: boolean;
  viewer: UserId;
  telemetry: TelemetryMap;
  laps: Record<string, { seen: string[]; loops: number }>;
  onReset: () => Promise<void>;
  onShare: () => Promise<void>;
}) {
  const mineList = guest ? Object.values(swipes) : userSwipes(swipes, viewer);
  const a = soloAnalytics(mineList);
  const cmp = compareUsers(swipes);
  const cups = awards(swipes);
  const roasts = profileRoasts(swipes);
  const log = Object.values(swipes).sort((x, y) => y.updatedAt - x.updatedAt);
  const stamp = new Date().toISOString().slice(0, 10);
  const tele = telemetryFor(telemetry, guest ? "guest" : viewer);
  const lapsDone = guest ? (laps.guest?.loops ?? 0) : (laps[viewer]?.loops ?? 0);
  const mustUsed = mineList.filter((x) => x.decision === "up").length;
  const dwellMax = Math.max(a.dwellYes ?? 0, a.dwellNo ?? 0, a.dwellSuper ?? 0, 1);
  const [confirm, setConfirm] = useState(false);
  const [busyReset, setBusyReset] = useState(false);
  const who = guest ? "Your" : USER_SWITCH_LABEL[viewer] + "'s";
  const bucket = (n: number) => (a.count ? Math.round((n / a.count) * 100) : 0);
  const decisionWord = (x: Swipe) => (x.decision === "up" ? "Must eat" : x.decision === "right" ? "Yes" : "Pass");

  return (
    <section className="page" aria-label="Taste Profile">
      <h2 className="page-title">Taste Profile</h2>
      <p className="page-sub">
        {guest ? "Your guest session analytics. Nothing here is saved." : "Swipe analytics for " + USER_SWITCH_LABEL[viewer] + ". Blind Margherita edition."}
      </p>

      <div className="analytics-stack">
        <div className="stat-grid" aria-label="Summary">
          <div className="stat-tile">
            <span className="stat-num">{a.avgDwell === null ? "-" : (a.avgDwell / 1000).toFixed(1)}<small>s</small></span>
            <span className="stat-label">Average look</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">{a.count}</span>
            <span className="stat-label">Swiped</span>
            <span className="stat-sub">{fmtDuration(a.totalDwell)} looking in total</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">{a.yesRate === null ? "-" : a.yesRate}<small>{a.yesRate === null ? "" : "%"}</small></span>
            <span className="stat-label">Yes rate</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num">{mustUsed}<small> / 3</small></span>
            <span className="stat-label">Must eats used</span>
          </div>
        </div>

        <div className="analytics-card">
          <h3 className="section-title">Time spent looking</h3>
          <p className="card-note">{who} average dwell per decision.</p>
          {a.count === 0 ? (
            <p className="empty">Swipe a few cards and your looking time shows up here.</p>
          ) : (
            <>
              <Meter label="Yes" sub="Eat it" pct={a.dwellYes === null ? 0 : (a.dwellYes / dwellMax) * 100} value={fmtSeconds(a.dwellYes)} tone="basil" />
              <Meter label="No" sub="Pass" pct={a.dwellNo === null ? 0 : (a.dwellNo / dwellMax) * 100} value={fmtSeconds(a.dwellNo)} tone="pass" />
              <Meter label="Super like" sub="Must eat" pct={a.dwellSuper === null ? 0 : (a.dwellSuper / dwellMax) * 100} value={fmtSeconds(a.dwellSuper)} tone="gold" />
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
          <Meter label="Impulse" sub="under 1.5s" pct={bucket(a.impulse)} value={a.count ? bucket(a.impulse) + "%" : "-"} tone="gold" wide />
          <Meter label="Considered" sub="1.5s to 5s" pct={bucket(a.considered)} value={a.count ? bucket(a.considered) + "%" : "-"} wide />
          <Meter label="Overthinking" sub="over 5s" pct={bucket(a.overthinking)} value={a.count ? bucket(a.overthinking) + "%" : "-"} tone="pass" wide />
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
            <p className="meter-empty">Not enough swipes yet. Try both Blind on and Blind off.</p>
          ) : (
            <>
              <Meter label="Blind on" sub={a.blindSeen + " swipes"} pct={a.blindYesRate} value={pctText(a.blindYesRate)} wide />
              <Meter label="Blind off" sub={a.revealedSeen + " swipes"} pct={a.revealedYesRate} value={pctText(a.revealedYesRate)} tone="basil" wide />
            </>
          )}
          <p className="verdict">{blindVerdict(a)}</p>

          <div className="sub-head">Crust style</div>
          {a.styles.map((r) => (
            <Meter key={r.label} label={r.label} sub={r.seen + " seen"} pct={r.rate} value={r.seen ? pctText(r.rate) : "-"} tone="basil" wide />
          ))}

          <div className="sub-head">Fermentation</div>
          {a.fermentation.map((r) => (
            <Meter key={r.label} label={r.label} sub={r.seen + " seen"} pct={r.rate} value={r.seen ? pctText(r.rate) : "-"} tone="gold" wide />
          ))}

          <div className="sub-head">Top neighbourhoods</div>
          {a.neighbourhoods.length === 0 ? (
            <p className="meter-empty">Needs at least two swipes in the same neighbourhood.</p>
          ) : (
            a.neighbourhoods.map((r) => (
              <Meter key={r.label} label={r.label} sub={r.yes + "/" + r.seen + " yes"} pct={r.rate} value={pctText(r.rate)} wide />
            ))
          )}
        </div>

        <div className="analytics-card">
          <h3 className="section-title">Session and interactions</h3>
          <div className="telemetry-grid">
            <div className="tele-tile"><span className="tele-num">{Math.max(tele.longestYesStreak, a.longestYesRun)}</span><span className="tele-label">Longest yes streak</span></div>
            <div className="tele-tile"><span className="tele-num">{Math.max(tele.longestPassStreak, a.longestPassRun)}</span><span className="tele-label">Longest pass streak</span></div>
            <div className="tele-tile"><span className="tele-num">{lapsDone}</span><span className="tele-label">Laps completed</span></div>
            <div className="tele-tile"><span className="tele-num">{tele.undos}</span><span className="tele-label">Undos</span></div>
            <div className="tele-tile"><span className="tele-num">{tele.reports}</span><span className="tele-label">Reports to AVPN</span></div>
            <div className="tele-tile"><span className="tele-num">{tele.goldClicks}</span><span className="tele-label">Cotta Gold clicks</span></div>
          </div>
          <p className="verdict">
            {tele.unmatches ? tele.unmatches + " unmatches. Cold, but the breakup lines were worth it." : "No unmatches yet. Everyone is still pretending this is serious."}
          </p>
        </div>

        {!guest && (
          <div className="analytics-card" aria-label="David vs Ale comparison">
            <h3 className="section-title">David vs Ale, 27</h3>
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
              {(["david", "ale"] as UserId[]).map((u) => {
                const x = u === "david" ? cmp.david : cmp.ale;
                const top = x.styles.filter((r) => r.seen > 0).sort((p, q) => (q.rate ?? 0) - (p.rate ?? 0))[0];
                return (
                  <div className="compare-col" key={u}>
                    <div className="compare-name">{USER_SWITCH_LABEL[u]}</div>
                    <div className="compare-line"><span>Swiped</span><span>{x.count}</span></div>
                    <div className="compare-line"><span>Yes rate</span><span>{pctText(x.yesRate)}</span></div>
                    <div className="compare-line"><span>Average look</span><span>{fmtSeconds(x.avgDwell)}</span></div>
                    <div className="compare-line"><span>Super likes</span><span>{x.mustCount}</span></div>
                    <div className="compare-line"><span>Top style</span><span>{top ? top.label : "-"}</span></div>
                  </div>
                );
              })}
            </div>
            <div className="compare-line compare-summary"><span>Pickier</span><span>{cmp.pickier}</span></div>
            <div className="compare-line"><span>Hesitates longer</span><span>{cmp.hesitator}</span></div>
            <div className="sub-head">Biggest disagreements</div>
            {cmp.disagreements.length === 0 ? (
              <p className="meter-empty">No disagreements yet. Suspiciously harmonious.</p>
            ) : (
              <ul className="disagree-list">
                {cmp.disagreements.map((d) => (
                  <li key={d.pizza.id}>
                    <span>{d.pizza.pizzeria}</span>
                    <span>David: {decisionWord(d.david)} · Ale: {decisionWord(d.ale)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {!guest && (
          <div className="analytics-card">
            <h3 className="section-title">Couple awards</h3>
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
        )}

        {!guest && (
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
        )}

        <details className="analytics-card details-card">
          <summary>Details: export and swipe log</summary>
          <div className="export">
            <button className="btn primary" onClick={() => download("cotta-swipes-" + stamp + ".json", toJson(swipes), "application/json")}>
              Export swipes (JSON)
            </button>
            <button className="btn" onClick={() => download("cotta-swipes-" + stamp + ".csv", toCsv(swipes), "text/csv")}>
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
                    <th>Margherita</th>
                    <th>Swipe</th>
                    <th>Look time</th>
                    <th>Blind</th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((x) => (
                    <tr key={swipeKey(x.user, x.pizzaId)}>
                      <td>{guest ? "You" : USER_LABEL[x.user]}</td>
                      <td>{PIZZA_BY_ID[x.pizzaId]?.pizzeria ?? x.pizzaId}</td>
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
          Photos: real Margheritas from each pizzeria, via Scatti di Gusto, TasteAtlas, Flickr and our Napoli map gallery.
        </p>

        {!guest && (
          <div className="taste-footer">
            <button className="share-guest" onClick={() => void onShare()}>
              Share guest link
            </button>
            <div className="reset-box">
              {!confirm ? (
                <button className="btn reset-btn" onClick={() => setConfirm(true)}>
                  Reset all data
                </button>
              ) : (
                <div className="reset-confirm" role="group" aria-label="Confirm reset">
                  <p>Reset all swipes and analytics for David and Ale? This cannot be undone.</p>
                  <div className="reset-actions">
                    <button
                      className="btn primary"
                      disabled={busyReset}
                      onClick={async () => {
                        setBusyReset(true);
                        await onReset();
                        setBusyReset(false);
                        setConfirm(false);
                      }}
                    >
                      Yes, reset everything
                    </button>
                    <button className="btn" onClick={() => setConfirm(false)} disabled={busyReset}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function UndoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1 5 2.8 1.4-1.8 3-2.8 5-2.8 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z" />
    </svg>
  );
}
function FlagIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 21V4" />
      <path d="M5 4h11l-1.5 4L16 12H5" />
    </svg>
  );
}
