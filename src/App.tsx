import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { ControlPills } from "./components/ControlPills";
import { FlameIcon } from "./components/FlameIcon";
import { FlagIcon, HeartIcon, StarIcon, UndoIcon, XIcon } from "./components/Icons";
import { MatchOverlay } from "./components/MatchOverlay";
import { PizzaInspectSheet } from "./components/PizzaInspectSheet";
import { GoldSheet, LikeLockSheet, ReportSheet } from "./components/Sheets";
import { SwipeCard, type SwipeCardHandle } from "./components/SwipeCard";
import { PIZZAS, PIZZA_BY_ID, type Pizza } from "./data/pizzas";
import {
  BLIND_OFF_QUIPS,
  BLIND_ON_QUIPS,
  FAST_SWIPE_QUIPS,
  HESITATION_QUIPS,
  LEFT_STREAK_QUIPS,
  LOOP_QUIPS,
  OVEN_QUIPS,
  REPORT_DONE,
  RIGHT_STREAK_QUIPS,
  SUPER_QUIPS,
  UNMATCH_LINES,
} from "./data/quips";
import {
  USER_SWITCH_LABEL,
  get,
  isYes,
  mustEatCount,
  other,
  telemetryFor,
  type Telemetry,
  type TelemetryMap,
} from "./lib/analysis";
import { DECK_FILTERS, buildDeck, type DeckFilter } from "./lib/deck";
import { LS_EATEN, type EatenMap } from "./lib/eaten";
import { MUST_EAT_LIMIT, fmtCountdown, likePacing } from "./lib/pacing";
import {
  clearCottaStorage,
  swipeKey,
  useLocalState,
  useSwipeStore,
  type Decision,
  type Swipe,
  type SwipeMap,
  type UserId,
} from "./lib/store";

const MatchesView = lazy(() => import("./components/MatchesView").then((m) => ({ default: m.MatchesView })));
const TasteView = lazy(() => import("./components/TasteView").then((m) => ({ default: m.TasteView })));

type Tab = "deck" | "matches" | "taste";
type Profile = UserId | "guest";

const GUEST_LINK = "https://davej91.github.io/cotta-napoli/?mode=guest";
const OUT_OF_SUPERS = "Out of 485°C Super Likes. Settle down, you only have one stomach.";
const MAX_TIMEOUT_MS = 2_147_483_647;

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
  const [storedProfile, setStoredProfile] = useLocalState<Profile>("cotta.user", "david");
  const profile: Profile = urlGuest ? "guest" : storedProfile === "guest" ? "david" : storedProfile;
  const guest = profile === "guest";
  const user: UserId = profile === "ale" ? "ale" : "david";

  const { swipes, putSwipe, removeSwipe, resetAll, sync, pendingCount } = useSwipeStore(!guest);
  const [guestSwipes, setGuestSwipes] = useState<SwipeMap>({});
  const [guestLap, setGuestLap] = useState<{ seen: string[]; loops: number }>({ seen: [], loops: 0 });
  const [lap, setLap] = useLocalState<Record<string, { seen: string[]; loops: number }>>("cotta.lap", {});
  const [savedBlind, setBlind] = useLocalState<boolean>("cotta.blind", true);
  const [guestBlind, setGuestBlind] = useState(true);
  const blind = guest ? guestBlind : savedBlind;

  const [deckFilter, setDeckFilter] = useState<DeckFilter>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedShuffle, setSavedShuffle] = useLocalState<Record<string, number>>("cotta.shuffle", {});
  const [guestShuffle, setGuestShuffle] = useState(0);

  const [tab, setTab] = useState<Tab>("deck");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toast, setToast] = useState<{ id: number; title: string; line: string; decision: Decision } | null>(null);
  const [matchPizza, setMatchPizza] = useState<Pizza | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seenMatches, setSeenMatches] = useLocalState<string[]>("cotta.seenMatches", []);
  const [reportOpen, setReportOpen] = useState(false);
  const [goldOpen, setGoldOpen] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [savedUnmatched, setSavedUnmatched] = useLocalState<string[]>("cotta.unmatched", []);
  const [guestUnmatched, setGuestUnmatched] = useState<string[]>([]);
  const unmatched = guest ? guestUnmatched : savedUnmatched;
  const [savedEaten, setSavedEaten] = useLocalState<EatenMap>(LS_EATEN, {});
  const [guestEaten, setGuestEaten] = useState<EatenMap>({});
  const eaten = guest ? guestEaten : savedEaten;
  const [breakup, setBreakup] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [savedTelemetry, setSavedTelemetry] = useLocalState<TelemetryMap>("cotta.telemetry", {});
  const [guestTelemetry, setGuestTelemetry] = useState<TelemetryMap>({});
  const telemetryMap = guest ? guestTelemetry : savedTelemetry;

  const cardRef = useRef<SwipeCardHandle>(null);
  const shownAt = useRef<number>(0);
  const busy = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);
  const breakupTimer = useRef<number | undefined>(undefined);
  const streak = useRef<{ left: number; yes: number }>({ left: 0, yes: 0 });
  const quipCursor = useRef(0);

  const showToast = useCallback((title: string, line: string, decision: Decision, durationMs = 2600) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), title, line, decision });
    toastTimer.current = window.setTimeout(() => setToast(null), durationMs);
  }, []);

  const showNotice = useCallback((text: string, durationMs = 2200) => {
    window.clearTimeout(noticeTimer.current);
    setNotice(text);
    noticeTimer.current = window.setTimeout(() => setNotice(null), durationMs);
  }, []);

  const showBreakup = useCallback((text: string, durationMs = 2800) => {
    window.clearTimeout(breakupTimer.current);
    setBreakup(text);
    breakupTimer.current = window.setTimeout(() => setBreakup(null), durationMs);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimer.current);
      window.clearTimeout(noticeTimer.current);
      window.clearTimeout(breakupTimer.current);
    };
  }, []);

  const bumpTelemetry = useCallback(
    (who: string, fn: (t: Telemetry) => Telemetry) => {
      if (guest) setGuestTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
      else setSavedTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
    },
    [guest, setSavedTelemetry],
  );

  const actor = guest ? "guest" : user;
  const partner = other(user);
  const lapState = useMemo(
    () => (guest ? guestLap : (lap[actor] ?? { seen: [], loops: 0 })),
    [guest, guestLap, lap, actor],
  );
  const shuffleSeed = guest ? guestShuffle : (savedShuffle[actor] ?? 0);
  const activeFilter: DeckFilter = guest && deckFilter === "partner" ? "all" : deckFilter;

  const partnerYesIds = useMemo(() => {
    if (guest) return new Set<string>();
    const ids = new Set<string>();
    for (const p of PIZZAS) {
      if (isYes(get(swipes, partner, p.id))) ids.add(p.id);
    }
    return ids;
  }, [guest, swipes, partner]);

  const partnerCatchupCount = useMemo(() => {
    if (guest) return 0;
    const seen = new Set(lapState.seen);
    let n = 0;
    for (const id of partnerYesIds) {
      if (!seen.has(id)) n += 1;
    }
    return n;
  }, [guest, lapState.seen, partnerYesIds]);

  const deck = useMemo(
    () =>
      buildDeck({
        pizzas: PIZZAS,
        seenIds: lapState.seen,
        filter: activeFilter,
        seedKey: actor + ":" + lapState.loops + ":" + shuffleSeed,
        partnerYesIds,
      }),
    [lapState.seen, lapState.loops, activeFilter, actor, shuffleSeed, partnerYesIds],
  );
  const current = deck[0];

  // 0..1 progress of the top card's drag, shared with the cards behind it (no React state).
  const dragProgress = useMotionValue(0);
  const upcomingPhotos = deck
    .slice(1, 4)
    .map((p) => p.photo)
    .join("|");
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

  const mySwipes = useMemo(
    () => (guest ? Object.values(guestSwipes) : Object.values(swipes).filter((s) => s.user === user)),
    [guest, guestSwipes, swipes, user],
  );
  const pacing = useMemo(() => likePacing(mySwipes, now), [mySwipes, now]);
  const likesLocked = pacing.locked;
  const showLockSheet = lockOpen && likesLocked;

  // Only tick every second while the lock countdown sheet is visible.
  // Otherwise schedule a single timeout for when the oldest active like rolls off the 12-hour window.
  useEffect(() => {
    if (showLockSheet) {
      const id = window.setInterval(() => setNow(Date.now()), 1000);
      return () => window.clearInterval(id);
    }
    const target = pacing.unlockAt ?? pacing.nextExpiryAt;
    if (!target) return;
    const waitMs = Math.min(MAX_TIMEOUT_MS, Math.max(250, target - Date.now() + 250));
    const id = window.setTimeout(() => setNow(Date.now()), waitMs);
    return () => window.clearTimeout(id);
  }, [showLockSheet, pacing.unlockAt, pacing.nextExpiryAt]);

  useEffect(() => {
    shownAt.current = Date.now();
    busy.current = false;
  }, [current?.id, user]);

  // Partner matches that happened while this person was away: show once when visiting another tab.
  const freshPartnerMatches = useMemo(() => {
    if (guest || tab === "deck") return [];
    return PIZZAS.filter(
      (p) => isYes(get(swipes, user, p.id)) && isYes(get(swipes, partner, p.id)) && !seenMatches.includes(p.id),
    ).map((p) => p.id);
  }, [guest, tab, swipes, user, partner, seenMatches]);

  const activeMatchPizza = matchPizza ?? (freshPartnerMatches.length ? PIZZA_BY_ID[freshPartnerMatches[0]] : null);

  const closeMatchOverlay = useCallback(() => {
    setMatchPizza(null);
    if (freshPartnerMatches.length) {
      setSeenMatches((prev) => [...new Set([...prev, ...freshPartnerMatches])]);
    }
  }, [freshPartnerMatches, setSeenMatches]);

  const decide = useCallback(
    (decision: Decision) => {
      if (!current) return;
      const pizza = current;
      const ts = Date.now();
      const elapsed = shownAt.current ? ts - shownAt.current : 200;
      const dwellMs = Math.max(200, elapsed);
      const previous = guest ? guestSwipes[swipeGuestKey(pizza.id)] : get(swipes, user, pizza.id);
      if (guest) {
        const key = swipeGuestKey(pizza.id);
        setGuestSwipes((prev) => ({
          ...prev,
          [key]: {
            user: "david",
            pizzaId: pizza.id,
            decision,
            dwellMs,
            blindMode: blind,
            createdAt: prev[key]?.createdAt ?? ts,
            updatedAt: ts,
          },
        }));
      } else {
        putSwipe({ user, pizzaId: pizza.id, decision, dwellMs, blindMode: blind });
      }
      setNow(ts);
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
      showToast("That was " + pizza.pizzeria + " (" + pizza.neighbourhood + ")", line, decision);

      const mine = decision === "right" || decision === "up";
      if (guest && mine) {
        window.setTimeout(() => setMatchPizza(pizza), 420);
      } else if (!guest && mine && isYes(get(swipes, partner, pizza.id))) {
        window.setTimeout(() => setMatchPizza(pizza), 420);
        setSeenMatches((prev) => (prev.includes(pizza.id) ? prev : [...prev, pizza.id]));
        buzz([30, 50, 30, 50, 60]);
      }
    },
    [
      current,
      swipes,
      user,
      blind,
      putSwipe,
      partner,
      setSeenMatches,
      guest,
      guestSwipes,
      actor,
      setLap,
      lapState.seen,
      bumpTelemetry,
      showToast,
    ],
  );

  const press = useCallback(
    (decision: Decision) => {
      if (!current || busy.current) return;
      if (decision !== "left" && likesLocked) {
        setMatchPizza(null);
        setNow(Date.now());
        setLockOpen(true);
        buzz(8);
        return;
      }
      if (decision === "up" && mustEats >= MUST_EAT_LIMIT) {
        showNotice(OUT_OF_SUPERS);
        return;
      }
      busy.current = true;
      cardRef.current?.fly(decision);
    },
    [current, likesLocked, mustEats, showNotice],
  );

  const undo = useCallback(() => {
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
    showToast("Undo", "Crawling back to your ex, are we?", "left");
    buzz(8);
  }, [history, guest, putSwipe, removeSwipe, user, actor, setLap, bumpTelemetry, showToast]);

  const handleToggleBlind = useCallback(() => {
    const next = !blind;
    if (guest) setGuestBlind(next);
    else setBlind(next);
    const pool = next ? BLIND_ON_QUIPS : BLIND_OFF_QUIPS;
    showNotice(pool[quipCursor.current % pool.length], 2400);
    quipCursor.current += 1;
  }, [blind, guest, setBlind, showNotice]);

  // Desktop keyboard shortcuts on the Swipe deck (disabled when any modal/sheet or input is active).
  useEffect(() => {
    if (tab !== "deck" || reportOpen || goldOpen || showLockSheet || inspectOpen || activeMatchPizza) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        press("left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        press("right");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        press("up");
      } else if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        undo();
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        handleToggleBlind();
      } else if ((e.key === " " || e.key === "Enter") && tag !== "BUTTON" && tag !== "A" && current) {
        e.preventDefault();
        setInspectOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, reportOpen, goldOpen, showLockSheet, inspectOpen, activeMatchPizza, press, undo, handleToggleBlind, current]);

  const handleReshuffle = () => {
    if (guest) setGuestShuffle((n) => n + 1);
    else setSavedShuffle((prev) => ({ ...prev, [actor]: (prev[actor] ?? 0) + 1 }));
    showNotice("Deck reshuffled. Fresh dough, new order.");
  };

  const toggleEaten = useCallback(
    (pizzaId: string) => {
      const updater = (prev: EatenMap): EatenMap => {
        const cur = prev[pizzaId];
        if (cur?.eaten) {
          const next = { ...prev };
          delete next[pizzaId];
          return next;
        }
        return { ...prev, [pizzaId]: { eaten: true, visitedAt: Date.now() } };
      };
      if (guest) setGuestEaten(updater);
      else setSavedEaten(updater);
    },
    [guest, setSavedEaten],
  );

  const updateEaten = useCallback(
    (pizzaId: string, patch: { rating?: number; note?: string }) => {
      const updater = (prev: EatenMap): EatenMap => {
        const cur = prev[pizzaId] ?? { eaten: true, visitedAt: Date.now() };
        return { ...prev, [pizzaId]: { ...cur, ...patch, eaten: true } };
      };
      if (guest) setGuestEaten(updater);
      else setSavedEaten(updater);
    },
    [guest, setSavedEaten],
  );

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
    setSavedEaten({});
    setGuestEaten({});
    setSavedShuffle({});
    setDeckFilter("all");
    setSavedTelemetry({});
    setGuestTelemetry({});
    setToast(null);
    setMatchPizza(null);
    setLockOpen(false);
    setInspectOpen(false);
    showNotice("All data cleared. Fresh deck.");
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
      showNotice("Guest link copied.");
    } catch {
      showNotice(GUEST_LINK);
    }
  };

  const handleGoldClick = () => {
    setGoldOpen(true);
    bumpTelemetry(actor, (t) => ({ ...t, goldClicks: t.goldClicks + 1 }));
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
          {!urlGuest && (
            <div className="who" role="group" aria-label="Who is swiping">
              {(["david", "ale"] as UserId[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  className={"who-btn" + (profile === u ? " on" : "")}
                  onClick={() => {
                    setStoredProfile(u);
                    setHistory([]);
                    streak.current = { left: 0, yes: 0 };
                  }}
                  aria-pressed={profile === u}
                >
                  {USER_SWITCH_LABEL[u]}
                </button>
              ))}
            </div>
          )}
          {guest && (
            <div className="guest-controls">
              <ControlPills blind={blind} onGoldClick={handleGoldClick} onToggleBlind={handleToggleBlind} />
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
          <button
            key={id}
            type="button"
            className={"tab" + (tab === id ? " on" : "")}
            onClick={() => {
              closeMatchOverlay();
              setInspectOpen(false);
              setTab(id);
            }}
            aria-current={tab === id}
          >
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
                  if (likesLocked) {
                    setNow(Date.now());
                    setLockOpen(true);
                  }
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
              <button
                type="button"
                className={"filter-toggle" + (filtersOpen || activeFilter !== "all" ? " on" : "")}
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                aria-label="Filter and shuffle deck"
                title="Filter and shuffle deck"
              >
                {activeFilter === "all" ? "Filter" : activeFilter === "partner" ? "Partner" : activeFilter}
              </button>
              {!guest && <ControlPills blind={blind} onGoldClick={handleGoldClick} onToggleBlind={handleToggleBlind} />}
            </div>

            {filtersOpen && (
              <div className="deck-filters" role="group" aria-label="Deck filter and shuffle">
                <button type="button" className="filter-pill shuffle-pill" onClick={handleReshuffle}>
                  Shuffle
                </button>
                {DECK_FILTERS.filter((f) => !(guest && f.id === "partner")).map((f) => {
                  const extra = f.id === "partner" && partnerCatchupCount > 0 ? " (" + partnerCatchupCount + ")" : "";
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={"filter-pill" + (activeFilter === f.id ? " on" : "")}
                      onClick={() => setDeckFilter(f.id)}
                      aria-pressed={activeFilter === f.id}
                    >
                      {f.label}
                      {extra}
                    </button>
                  );
                })}
              </div>
            )}

            {burst > 0 && (
              <div key={burst} className="ember-burst" aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} style={{ ["--i" as string]: i }} />
                ))}
              </div>
            )}
            <div className="deck">
              {deck.length === 0 ? (
                <div className="deck-empty">
                  <FlameIcon size={34} />
                  <h3>
                    {activeFilter === "partner"
                      ? "Caught up with " + USER_SWITCH_LABEL[partner]
                      : "No unseen " + activeFilter + " pizzas left"}
                  </h3>
                  <p>
                    {activeFilter === "partner"
                      ? "No unseen pizzas that your partner swiped yes on right now."
                      : "You have swiped every Margherita in this style on this lap."}
                  </p>
                  <button type="button" className="btn primary" onClick={() => setDeckFilter("all")}>
                    Show all pizzas
                  </button>
                </div>
              ) : (
                deck
                  .slice(0, 3)
                  .map((p, i) => ({ p, i }))
                  .reverse()
                  .map(({ p, i }) => (
                    <SwipeCard
                      key={actor + "_" + lapState.loops + "_" + shuffleSeed + "_" + p.id}
                      ref={i === 0 ? cardRef : undefined}
                      pizza={p}
                      blind={blind}
                      depth={i}
                      active={i === 0}
                      onDecide={decide}
                      canMustEat={mustEats < MUST_EAT_LIMIT}
                      onMustEatBlocked={() => showNotice(OUT_OF_SUPERS)}
                      likesLocked={likesLocked}
                      dragProgress={dragProgress}
                      onInspect={i === 0 ? () => setInspectOpen(true) : undefined}
                      onLikeBlocked={() => {
                        setNow(Date.now());
                        setLockOpen(true);
                        buzz(8);
                      }}
                    />
                  ))
              )}
            </div>

            {deck.length > 0 && (
              <div className="actions">
                <div className="act-slot">
                  <button className="act act-undo" type="button" onClick={undo} disabled={!history.length} aria-label="Undo last swipe">
                    <UndoIcon />
                  </button>
                  <span className="act-label">Undo</span>
                </div>
                <div className="act-slot">
                  <button className="act act-pass" type="button" onClick={() => press("left")} aria-label="Cold Slice, pass">
                    <XIcon />
                  </button>
                  <span className="act-label">Pass</span>
                </div>
                <div className="act-slot">
                  <button
                    className="act act-must"
                    type="button"
                    onClick={() => press("up")}
                    aria-disabled={mustEats >= MUST_EAT_LIMIT}
                    aria-label="Must Eat, 485 degrees"
                  >
                    <StarIcon />
                  </button>
                  <span className="act-label act-label-must">Must eat</span>
                </div>
                <div className="act-slot">
                  <button className="act act-eat" type="button" onClick={() => press("right")} aria-label="Would Fold, eat it">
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

            <p className="kbd-hint" aria-hidden="true">
              Keys: ← Pass · ↑ Must eat · → Eat it · Space Zoom · Z Undo · B Blind
            </p>
          </section>
        )}

        {tab === "matches" && (
          <Suspense fallback={<div className="page-loading">Heating the oven...</div>}>
            <MatchesView
              swipes={guest ? guestSwipes : swipes}
              guest={guest}
              blind={blind}
              unmatched={unmatched}
              eaten={eaten}
              onToggleEaten={toggleEaten}
              onUpdateEaten={updateEaten}
              onUnmatch={(id) => {
                const line = UNMATCH_LINES[quipCursor.current % UNMATCH_LINES.length];
                quipCursor.current += 1;
                showBreakup(line);
                if (guest) setGuestUnmatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
                else setSavedUnmatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
                bumpTelemetry(actor, (t) => ({ ...t, unmatches: t.unmatches + 1 }));
              }}
            />
          </Suspense>
        )}
        {tab === "taste" && (
          <Suspense fallback={<div className="page-loading">Reading the crust...</div>}>
            <TasteView
              swipes={guest ? guestSwipes : swipes}
              eaten={eaten}
              guest={guest}
              syncLabel={guest ? "Guest view, not saved" : syncLabel}
              pendingCount={guest ? 0 : pendingCount}
              viewer={user}
              telemetry={telemetryMap}
              laps={guest ? { guest: guestLap } : lap}
              onReset={resetEverything}
              onShare={shareGuestLink}
              onNotify={(msg) => showNotice(msg)}
            />
          </Suspense>
        )}
      </main>

      {inspectOpen && current && (
        <PizzaInspectSheet
          pizza={current}
          blind={blind}
          canMustEat={mustEats < MUST_EAT_LIMIT}
          likesLocked={likesLocked}
          onClose={() => setInspectOpen(false)}
          onDecideButton={press}
        />
      )}

      {reportOpen && (
        <ReportSheet
          onClose={() => setReportOpen(false)}
          onSelect={() => {
            setReportOpen(false);
            bumpTelemetry(actor, (t) => ({ ...t, reports: t.reports + 1 }));
            showNotice(REPORT_DONE, 2600);
          }}
        />
      )}

      {showLockSheet && (
        <LikeLockSheet remainingMs={(pacing.unlockAt ?? now) - now} onClose={() => setLockOpen(false)} />
      )}

      {goldOpen && <GoldSheet onClose={() => setGoldOpen(false)} />}

      {breakup && (
        <div className="notice breakup" role="status">
          {breakup}
        </div>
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
          <motion.div
            className="notice"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeMatchPizza && (
          <MatchOverlay
            pizza={activeMatchPizza}
            onClose={closeMatchOverlay}
            onSee={() => {
              closeMatchOverlay();
              setTab("matches");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
