import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { AccountRoomSheet } from "./components/AccountRoomSheet";
import { ControlPills } from "./components/ControlPills";
import { FlameIcon } from "./components/FlameIcon";
import { FlagIcon, HeartIcon, MoonIcon, StarIcon, SunIcon, UndoIcon, XIcon } from "./components/Icons";
import { PizzaInspectSheet } from "./components/PizzaInspectSheet";
import { ReactionBurst, type BurstEvent } from "./components/ReactionBurst";
import { GoldSheet, LikeLockSheet, ReportSheet } from "./components/Sheets";
import { SwipeCard, type ExitIntent, type SwipeCardHandle } from "./components/SwipeCard";
import {
  get,
  isYes,
  mustEatCount,
  telemetryFor,
  type Participant,
  type Telemetry,
  type TelemetryMap,
} from "./lib/analysis";
import { useAuth } from "./lib/auth";
import { useCottaCatalog } from "./lib/catalog";
import { DECK_FILTERS, buildDeck, randomShuffleSeed, type DeckFilter } from "./lib/deck";
import { MUST_EAT_LIMIT, fmtCountdown, likePacing } from "./lib/pacing";
import {
  crustZoomReaction,
  evaluateSwipeReaction,
  peekBlindReaction,
  triggerHaptic,
  undoReaction,
} from "./lib/reactions";
import {
  generateRoomCode,
  readRoomFromUrl,
  roomShareUrl,
  useTripRoom,
  writeRoomToUrl,
} from "./lib/rooms";
import {
  useLocalState,
  useSwipeStore,
  type Decision,
  type Swipe,
} from "./lib/store";
import { useTripLogStore } from "./lib/tripStore";

const MatchesView = lazy(() => import("./components/MatchesView").then((m) => ({ default: m.MatchesView })));
const TasteView = lazy(() => import("./components/TasteView").then((m) => ({ default: m.TasteView })));

type Tab = "deck" | "matches" | "taste";
const MAX_TIMEOUT_MS = 2_147_483_647;

interface HistoryEntry {
  pizzaId: string;
  previous?: Swipe;
}

function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* no haptics */
  }
}

function GoogleMarkSmall() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

export default function App() {
  const { user, busy: authBusy, error: authError, clearError, signInWithGoogle, signOut } = useAuth();
  const [storedRoomId, setStoredRoomId] = useLocalState<string | null>("cotta.room.v1", null);
  const [urlRoomOnMount, setUrlRoomOnMount] = useState<string | null>(() => readRoomFromUrl());
  const roomId = urlRoomOnMount ?? storedRoomId;
  const activeRoomId = user ? roomId : null;

  useEffect(() => {
    if (urlRoomOnMount && urlRoomOnMount !== storedRoomId) {
      setStoredRoomId(urlRoomOnMount);
    }
  }, [urlRoomOnMount, storedRoomId, setStoredRoomId]);

  const { members, roomName, leaveMember } = useTripRoom(activeRoomId, user);

  const actorId = user ? user.uid : "local";
  const scopeId = user ? (activeRoomId ? "room:" + activeRoomId + ":" + user.uid : "user:" + user.uid) : "local";

  const me = useMemo<Participant>(
    () => ({ id: actorId, label: user ? user.firstName : "You" }),
    [actorId, user],
  );

  const partner = useMemo<Participant | null>(() => {
    if (!activeRoomId || !user) return null;
    const otherMember = members.find((m) => m.uid !== user.uid);
    if (!otherMember) return null;
    return { id: otherMember.uid, label: otherMember.displayName };
  }, [activeRoomId, user, members]);

  const { pizzas, pizzaById, quips } = useCottaCatalog();
  const { swipes, putSwipe, removeSwipe, resetMySwipes, sync, pendingCount } = useSwipeStore({
    uid: user?.uid ?? null,
    roomId: activeRoomId,
  });
  const { eaten, toggleEaten, updateEaten, resetTripLogs } = useTripLogStore(user?.uid ?? null);

  const [lapsByScope, setLapsByScope] = useLocalState<Record<string, { seen: string[]; loops: number }>>(
    "cotta.laps.v2",
    {},
  );
  const [unmatchedByScope, setUnmatchedByScope] = useLocalState<Record<string, string[]>>("cotta.unmatched.v2", {});
  const [telemetryMap, setTelemetryMap] = useLocalState<TelemetryMap>("cotta.telemetry.v2", {});
  const [blind, setBlind] = useLocalState<boolean>("cotta.blind", true);
  const [theme, setTheme] = useLocalState<"light" | "dark">("cotta.theme", "light");
  const dark = theme === "dark";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#1B1715" : "#EFEAE1");
  }, [theme, dark]);

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, [setTheme]);

  const [deckFilter, setDeckFilter] = useState<DeckFilter>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [shuffleSeeds, setShuffleSeeds] = useState<Record<string, string>>(() => ({
    local: randomShuffleSeed(),
  }));

  const [tab, setTab] = useState<Tab>("deck");
  const [historyState, setHistoryState] = useState<{ scope: string; entries: HistoryEntry[] }>({
    scope: scopeId,
    entries: [],
  });
  const history = useMemo(
    () => (historyState.scope === scopeId ? historyState.entries : []),
    [historyState, scopeId],
  );
  const setHistory = useCallback(
    (updater: HistoryEntry[] | ((prev: HistoryEntry[]) => HistoryEntry[])) => {
      setHistoryState((prev) => {
        const cur = prev.scope === scopeId ? prev.entries : [];
        const next = typeof updater === "function" ? updater(cur) : updater;
        return { scope: scopeId, entries: next };
      });
    },
    [scopeId],
  );
  const [toast, setToast] = useState<{ id: number; title: string; line: string; decision: Decision } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [goldOpen, setGoldOpen] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [breakup, setBreakup] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [reactionBurst, setReactionBurst] = useState<BurstEvent | null>(null);
  const [ovenThump, setOvenThump] = useState(false);
  const [exitIntents, setExitIntents] = useState<Record<string, ExitIntent>>({});
  const [restoredId, setRestoredId] = useState<string | null>(null);

  const cardRef = useRef<SwipeCardHandle>(null);
  const shownAt = useRef<number>(0);
  const committedCardKey = useRef<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);
  const breakupTimer = useRef<number | undefined>(undefined);
  const thumpTimer = useRef<number | undefined>(undefined);
  const streak = useRef<{ left: number; yes: number }>({ left: 0, yes: 0 });
  const quipCursor = useRef(0);
  const undoCount = useRef(0);
  const zoomCount = useRef(0);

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
      window.clearTimeout(thumpTimer.current);
    };
  }, []);

  // Reset commit lock and streak counters when switching account or room scope.
  useEffect(() => {
    committedCardKey.current = null;
    streak.current = { left: 0, yes: 0 };
  }, [scopeId]);

  const bumpTelemetry = useCallback(
    (who: string, fn: (t: Telemetry) => Telemetry) => {
      setTelemetryMap((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
    },
    [setTelemetryMap],
  );

  const lapState = useMemo(() => lapsByScope[scopeId] ?? { seen: [], loops: 0 }, [lapsByScope, scopeId]);
  const unmatched = useMemo(() => unmatchedByScope[scopeId] ?? [], [unmatchedByScope, scopeId]);

  const shuffleSeed = useMemo(() => {
    if (shuffleSeeds[scopeId]) return shuffleSeeds[scopeId];
    return shuffleSeeds.local;
  }, [shuffleSeeds, scopeId]);

  const activeFilter: DeckFilter = !partner && deckFilter === "partner" ? "all" : deckFilter;

  const partnerYesIds = useMemo(() => {
    if (!partner) return new Set<string>();
    const ids = new Set<string>();
    for (const p of pizzas) {
      if (isYes(get(swipes, partner.id, p.id))) ids.add(p.id);
    }
    return ids;
  }, [partner, pizzas, swipes]);

  const mySwipes = useMemo(
    () => Object.values(swipes).filter((s) => s.user === actorId),
    [swipes, actorId],
  );
  const mySwipesRef = useRef<Swipe[]>(mySwipes);
  useEffect(() => {
    mySwipesRef.current = mySwipes;
  }, [mySwipes]);

  const effectiveSeenIds = useMemo(() => {
    if (lapState.loops > 0) return lapState.seen;
    const merged = new Set(lapState.seen);
    for (const s of mySwipes) merged.add(s.pizzaId);
    return [...merged];
  }, [lapState.loops, lapState.seen, mySwipes]);

  const partnerCatchupCount = useMemo(() => {
    if (!partner) return 0;
    const seen = new Set(effectiveSeenIds);
    let n = 0;
    for (const id of partnerYesIds) {
      if (!seen.has(id)) n += 1;
    }
    return n;
  }, [partner, effectiveSeenIds, partnerYesIds]);

  const deck = useMemo(
    () =>
      buildDeck({
        pizzas,
        seenIds: effectiveSeenIds,
        filter: activeFilter,
        seedKey: scopeId + ":" + lapState.loops + ":" + shuffleSeed,
        partnerYesIds,
      }),
    [pizzas, effectiveSeenIds, lapState.loops, activeFilter, scopeId, shuffleSeed, partnerYesIds],
  );
  const current = deck[0];

  const dragProgress = useMotionValue(0);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const passScale = useTransform(dragX, [-130, -24, 0], [1.18, 1.04, 1]);
  const eatScale = useTransform(dragX, [0, 24, 130], [1, 1.04, 1.2]);
  const mustScale = useTransform(dragY, [-120, -24, 0], [1.22, 1.05, 1]);
  const passGestureScale = useTransform(dragX, [-130, -18, 0], [1.35, 1.08, 0.92]);
  const eatGestureScale = useTransform(dragX, [0, 18, 130], [0.95, 1.12, 1.4]);
  const mustGestureScale = useTransform(dragY, [-120, -18, 0], [1.4, 1.12, 0.94]);
  const eatGestureRotate = useTransform(dragX, [0, 130], [0, -16]);
  const passGestureRotate = useTransform(dragX, [-130, 0], [14, 0]);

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

  const doneCount = Math.min(effectiveSeenIds.length, pizzas.length);
  const mustEats = mustEatCount(swipes, actorId, pizzas);

  const pacing = useMemo(() => likePacing(mySwipes, now), [mySwipes, now]);
  const likesLocked = pacing.locked;
  const showLockSheet = lockOpen && likesLocked;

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
  }, [current?.id, scopeId]);

  const commitSwipe = useCallback(
    (decision: Decision, velocity?: { x: number; y: number }) => {
      if (!current) return;
      const pizza = current;
      const cardKey = scopeId + "_" + lapState.loops + "_" + shuffleSeed + "_" + pizza.id;
      if (committedCardKey.current === cardKey) return;
      const ts = Date.now();
      const liveList = mySwipesRef.current;
      const livePacing = likePacing(liveList, ts);
      if (decision !== "left" && livePacing.locked) {
        setNow(ts);
        setToast(null);
        setLockOpen(true);
        cardRef.current?.nudge(decision);
        buzz(8);
        return;
      }
      const liveMustEats = liveList.filter((s) => s.decision === "up").length;
      if (decision === "up" && liveMustEats >= MUST_EAT_LIMIT) {
        showNotice(quips.outOfSupers);
        cardRef.current?.nudge(decision);
        return;
      }
      committedCardKey.current = cardKey;
      setExitIntents((prev) => ({
        ...prev,
        [cardKey]: { decision, vx: velocity?.x, vy: velocity?.y },
      }));
      setRestoredId(null);
      const elapsed = shownAt.current ? ts - shownAt.current : 200;
      const dwellMs = Math.max(200, elapsed);
      const previous = get(swipes, actorId, pizza.id);
      const nextRecord: Swipe = {
        user: actorId,
        pizzaId: pizza.id,
        decision,
        dwellMs,
        blindMode: blind,
        createdAt: previous?.createdAt ?? ts,
        updatedAt: ts,
      };
      mySwipesRef.current = [...liveList.filter((s) => s.pizzaId !== pizza.id), nextRecord];
      putSwipe({ user: actorId, pizzaId: pizza.id, decision, dwellMs, blindMode: blind });

      if (decision === "right" || decision === "up") {
        setUnmatchedByScope((prev) => {
          const cur = prev[scopeId] ?? [];
          if (!cur.includes(pizza.id)) return prev;
          return { ...prev, [scopeId]: cur.filter((id) => id !== pizza.id) };
        });
      }

      setNow(ts);
      setLapsByScope((prev) => {
        const cur = prev[scopeId] ?? { seen: [], loops: 0 };
        const seen = cur.seen.includes(pizza.id) ? cur.seen : [...cur.seen, pizza.id];
        return { ...prev, [scopeId]: { seen, loops: cur.loops } };
      });
      setHistory((h) => [...h, { pizzaId: pizza.id, previous }]);

      const revealLines =
        decision === "left" ? quips.revealLeft : decision === "right" ? quips.revealRight : quips.revealUp;
      let line = revealLines[(pizzas.indexOf(pizza) + decision.length) % revealLines.length];
      if (decision === "left") {
        streak.current.left += 1;
        streak.current.yes = 0;
      } else {
        streak.current.yes += 1;
        streak.current.left = 0;
      }
      bumpTelemetry(actorId, (t) => {
        if (decision === "left") {
          const curPassStreak = t.curPassStreak + 1;
          return {
            ...t,
            curPassStreak,
            curYesStreak: 0,
            longestPassStreak: Math.max(t.longestPassStreak, curPassStreak),
          };
        }
        const curYesStreak = t.curYesStreak + 1;
        return {
          ...t,
          curYesStreak,
          curPassStreak: 0,
          longestYesStreak: Math.max(t.longestYesStreak, curYesStreak),
        };
      });
      const pick = (pool: string[]) => {
        const linePick = pool[quipCursor.current % pool.length];
        quipCursor.current += 1;
        return linePick;
      };
      const partnerSwipe = partner ? get(swipes, partner.id, pizza.id) : undefined;
      const mine = decision === "right" || decision === "up";
      const mutualMatch = Boolean(partner && mine && isYes(partnerSwipe));
      const reaction = evaluateSwipeReaction({
        pizza,
        decision,
        blind,
        partnerName: partner?.label,
        partnerSwipe,
        passStreak: streak.current.left,
        yesStreak: streak.current.yes,
        swipeCount: lapState.seen.length + 1,
      });

      if (decision === "up") {
        setBurst((n) => n + 1);
        setOvenThump(true);
        window.clearTimeout(thumpTimer.current);
        thumpTimer.current = window.setTimeout(() => setOvenThump(false), 210);
      }
      setReactionBurst({
        id: ts,
        kind: mutualMatch ? "match" : decision === "up" ? "must" : decision === "right" ? "yes" : "pass",
      });
      triggerHaptic(mutualMatch ? "match" : decision === "up" ? "must" : "light");

      if (reaction) {
        line = reaction.line;
      } else if (decision === "up") {
        line = pick(quips.superLike);
      } else if (decision === "right" && elapsed < 1000) {
        line = pick(quips.fastSwipe);
      } else if (elapsed >= 8000) {
        line = pick(quips.hesitation);
      } else if (streak.current.left >= 3) {
        line = pick(quips.leftStreak);
      } else if (streak.current.yes >= 3) {
        line = pick(quips.rightStreak);
      } else if (quipCursor.current % 2 === 1) {
        line = pick(quips.oven);
      }
      const seenAfter = effectiveSeenIds.includes(pizza.id) ? effectiveSeenIds.length : effectiveSeenIds.length + 1;
      if (seenAfter >= pizzas.length) {
        line = pick(quips.loop);
      }
      const toastTitle = mutualMatch
        ? "It's a Cotta! " + pizza.pizzeria + " (" + pizza.neighbourhood + ")"
        : reaction?.title
          ? reaction.title + " · " + pizza.pizzeria
          : "That was " + pizza.pizzeria + " (" + pizza.neighbourhood + ")";
      showToast(toastTitle, line, decision, reaction ? 3200 : 2600);
    },
    [
      current,
      pizzas,
      quips,
      swipes,
      actorId,
      scopeId,
      blind,
      putSwipe,
      partner,
      setUnmatchedByScope,
      setLapsByScope,
      setHistory,
      effectiveSeenIds,
      lapState.seen,
      lapState.loops,
      shuffleSeed,
      bumpTelemetry,
      showNotice,
      showToast,
    ],
  );

  const press = useCallback(
    (decision: Decision) => {
      if (!current) return;
      if (decision !== "left" && likesLocked) {
        setNow(Date.now());
        setToast(null);
        setLockOpen(true);
        cardRef.current?.nudge(decision);
        buzz(8);
        return;
      }
      if (decision === "up" && mustEats >= MUST_EAT_LIMIT) {
        showNotice(quips.outOfSupers);
        cardRef.current?.nudge(decision);
        return;
      }
      commitSwipe(decision);
    },
    [current, likesLocked, mustEats, quips.outOfSupers, showNotice, commitSwipe],
  );

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    if (last.previous) {
      const { createdAt: _c, updatedAt: _u, ...rest } = last.previous;
      void _c;
      void _u;
      putSwipe(rest);
    } else {
      removeSwipe(actorId, last.pizzaId);
    }
    setLapsByScope((prev) => {
      const cur = prev[scopeId] ?? { seen: [], loops: 0 };
      return { ...prev, [scopeId]: { ...cur, seen: cur.seen.filter((id) => id !== last.pizzaId) } };
    });
    setHistory((h) => h.slice(0, -1));
    committedCardKey.current = null;
    setRestoredId(last.pizzaId);
    streak.current = { left: 0, yes: 0 };
    undoCount.current += 1;
    bumpTelemetry(actorId, (t) => ({ ...t, undos: t.undos + 1, curYesStreak: 0, curPassStreak: 0 }));
    showToast("Undo #" + undoCount.current, undoReaction(undoCount.current), "left", 2800);
    buzz(8);
  }, [history, putSwipe, removeSwipe, actorId, scopeId, setLapsByScope, setHistory, bumpTelemetry, showToast]);

  const handleToggleBlind = useCallback(() => {
    const next = !blind;
    setBlind(next);
    if (!next && inspectOpen && current) {
      showNotice(peekBlindReaction(current.id), 2800);
      return;
    }
    const pool = next ? quips.blindOn : quips.blindOff;
    showNotice(pool[quipCursor.current % pool.length], 2400);
    quipCursor.current += 1;
  }, [blind, inspectOpen, current, quips.blindOn, quips.blindOff, setBlind, showNotice]);

  const handleCrustZoom = useCallback(() => {
    const msg = crustZoomReaction(zoomCount.current);
    zoomCount.current += 1;
    showNotice(msg, 2300);
  }, [showNotice]);

  useEffect(() => {
    if (tab !== "deck" || reportOpen || goldOpen || showLockSheet || inspectOpen || accountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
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
  }, [tab, reportOpen, goldOpen, showLockSheet, inspectOpen, accountOpen, press, undo, handleToggleBlind, current]);

  const handleReshuffle = () => {
    setShuffleSeeds((prev) => ({ ...prev, [scopeId]: randomShuffleSeed() }));
    showNotice("Deck reshuffled. Fresh dough, new order.");
  };

  const startNewLap = () => {
    committedCardKey.current = null;
    setShuffleSeeds((prev) => ({ ...prev, [scopeId]: randomShuffleSeed() }));
    setLapsByScope((prev) => {
      const cur = prev[scopeId] ?? { seen: [], loops: 0 };
      return { ...prev, [scopeId]: { seen: [], loops: cur.loops + 1 } };
    });
    showNotice(quips.loop[quipCursor.current % quips.loop.length], 2600);
    quipCursor.current += 1;
  };

  const resetMine = async () => {
    committedCardKey.current = null;
    mySwipesRef.current = [];
    await Promise.race([
      Promise.allSettled([resetMySwipes(actorId), resetTripLogs()]),
      new Promise((res) => window.setTimeout(res, 6000)),
    ]).catch(() => undefined);
    setLapsByScope((prev) => ({ ...prev, [scopeId]: { seen: [], loops: 0 } }));
    setUnmatchedByScope((prev) => ({ ...prev, [scopeId]: [] }));
    setTelemetryMap((prev) => {
      const next = { ...prev };
      delete next[actorId];
      return next;
    });
    setHistory([]);
    setShuffleSeeds((prev) => ({ ...prev, [scopeId]: randomShuffleSeed() }));
    setDeckFilter("all");
    setToast(null);
    setLockOpen(false);
    setInspectOpen(false);
    showNotice("Your swipes cleared. Fresh deck.");
    streak.current = { left: 0, yes: 0 };
    shownAt.current = Date.now();
    setExitIntents({});
    setRestoredId(null);
    setTab("deck");
  };

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    setStoredRoomId(code);
    writeRoomToUrl(code);
    showNotice("Trip Room " + code + " created.");
  };

  const handleJoinRoom = (code: string) => {
    setStoredRoomId(code);
    writeRoomToUrl(code);
    showNotice("Joined Trip Room " + code + ".");
  };

  const handleLeaveRoom = async () => {
    await leaveMember();
    setUrlRoomOnMount(null);
    setStoredRoomId(null);
    writeRoomToUrl(null);
    showNotice("Back in Solo mode.");
  };

  const handleDismissInvite = () => {
    setUrlRoomOnMount(null);
    setStoredRoomId(null);
    writeRoomToUrl(null);
    showNotice("Room invite dismissed.");
  };

  const handleCopyInvite = async () => {
    if (!roomId) return;
    const url = roomShareUrl(roomId);
    try {
      if (navigator.share) {
        await navigator.share({ title: "Join my Cotta Trip Room (" + roomId + ")", url });
        return;
      }
    } catch {
      /* fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(url);
      showNotice("Trip Room invite link copied.");
    } catch {
      showNotice(url);
    }
  };

  const handleGoldClick = () => {
    setGoldOpen(true);
    bumpTelemetry(actorId, (t) => ({ ...t, goldClicks: t.goldClicks + 1 }));
  };

  const syncLabel = !user
    ? "Saved locally in this browser"
    : sync === "live"
      ? activeRoomId
        ? "Synced · Room " + activeRoomId
        : "Synced to Google account"
      : sync === "offline"
        ? "Offline, saved locally"
        : sync === "local"
          ? "Saved on this device"
          : "Connecting";

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <FlameIcon size={28} tiled />
          <div>
            <h1>cotta.</h1>
            <p className="tagline">Certified Neapolitan Forno Porno</p>
          </div>
        </div>
        <div className="top-controls">
          <button
            className={"theme-toggle" + (dark ? " on" : "")}
            onClick={handleToggleTheme}
            aria-pressed={dark}
            aria-label={dark ? "Switch to Farina light theme" : "Switch to Basalto dark theme"}
            title={dark ? "Farina light mode" : "Basalto dark mode"}
            type="button"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            className={"account-pill" + (user ? " signed-in" : "") + (activeRoomId ? " in-room" : "")}
            onClick={() => setAccountOpen(true)}
            aria-label={user ? "Account and Trip Room for " + user.displayName : "Sign in with Google"}
          >
            {user ? (
              <>
                {user.photoURL ? (
                  <img className="account-avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span className="account-avatar account-initial" aria-hidden="true">
                    {user.firstName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="account-name">{user.firstName}</span>
                {activeRoomId && <span className="room-pill-tag">{activeRoomId}</span>}
              </>
            ) : (
              <>
                <GoogleMarkSmall />
                <span>{roomId ? "Join " + roomId : "Sign in"}</span>
              </>
            )}
          </button>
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
              setInspectOpen(false);
              setToast(null);
              setTab(id);
            }}
            aria-current={tab === id}
          >
            {tab === id && (
              <motion.span
                layoutId="main-tab-pill"
                className="tab-pill-bg"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                aria-hidden="true"
              />
            )}
            <span className="pill-label">{label}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {tab === "deck" && (
          <section className={"deck-tab" + (blind ? " is-blind" : " is-revealed")} aria-label="Swipe deck">
            <div className="deck-meta">
              <span className="deck-count">
                {Math.min(doneCount + 1, pizzas.length)} / {pizzas.length}
              </span>
              <span className="deck-progress" aria-hidden="true">
                <span style={{ width: (pizzas.length ? (doneCount / pizzas.length) * 100 : 0) + "%" }} />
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
                    : pacing.remaining +
                      (pacing.remaining === 1 ? " like left" : " likes left") +
                      " in this 12 hour window"
                }
                title={likesLocked ? "Likes are cold-fermenting" : "Likes left in this 12 hour window"}
              >
                <span aria-hidden="true">♥</span>
                <span className="likes-num">{likesLocked ? 0 : pacing.remaining}</span>
                <span className="likes-word">
                  {likesLocked ? " likes left" : pacing.remaining === 1 ? " like left" : " likes left"}
                </span>
              </button>
              <button
                type="button"
                className={"filter-toggle" + (filtersOpen || activeFilter !== "all" ? " on" : "")}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  setFiltersOpen((o) => !o);
                }}
                aria-expanded={filtersOpen}
                aria-label="Filter and shuffle deck"
                title="Filter and shuffle deck"
              >
                {activeFilter === "all" ? "Filter" : activeFilter === "partner" ? "Partner" : activeFilter}
              </button>
              <ControlPills
                blind={blind}
                onGoldClick={handleGoldClick}
                onToggleBlind={handleToggleBlind}
              />
            </div>

            {filtersOpen && (
              <div className="deck-filters" role="group" aria-label="Deck filter and shuffle">
                <button type="button" className="filter-pill shuffle-pill" onClick={handleReshuffle}>
                  Shuffle
                </button>
                {DECK_FILTERS.filter((f) => Boolean(partner) || f.id !== "partner").map((f) => {
                  const extra = f.id === "partner" && partnerCatchupCount > 0 ? " (" + partnerCatchupCount + ")" : "";
                  const label = f.id === "partner" && partner ? partner.label + "'s picks" : f.label;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={"filter-pill" + (activeFilter === f.id ? " on" : "")}
                      onClick={() => setDeckFilter(f.id)}
                      aria-pressed={activeFilter === f.id}
                    >
                      {label}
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
            <ReactionBurst burst={reactionBurst} />
            <div className={"deck" + (ovenThump ? " oven-thump" : "")}>
              {deck.length === 0 ? (
                <div className="deck-empty">
                  <FlameIcon size={34} />
                  <h3>
                    {activeFilter === "all"
                      ? "All " + pizzas.length + " Margheritas judged!"
                      : activeFilter === "partner" && partner
                        ? "Caught up with " + partner.label
                        : "No unseen " + activeFilter + " pizzas left"}
                  </h3>
                  <p>
                    {activeFilter === "all"
                      ? "You have swiped every Naples Margherita in this round. Check your shortlist or start a new round."
                      : activeFilter === "partner"
                        ? "No unseen pizzas that your partner swiped yes on right now."
                        : "You have swiped every Margherita in this style on this round."}
                  </p>
                  {activeFilter === "all" ? (
                    <div className="deck-empty-actions">
                      <button type="button" className="btn primary" onClick={() => setTab("matches")}>
                        View The Shortlist
                      </button>
                      <button type="button" className="btn" onClick={startNewLap}>
                        Start Round {lapState.loops + 2}
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="btn primary" onClick={() => setDeckFilter("all")}>
                      Show all pizzas
                    </button>
                  )}
                </div>
              ) : (
                <AnimatePresence initial={false} custom={exitIntents}>
                  {deck
                    .slice(0, 3)
                    .map((p, i) => ({ p, i }))
                    .reverse()
                    .map(({ p, i }) => {
                      const cardKey = scopeId + "_" + lapState.loops + "_" + shuffleSeed + "_" + p.id;
                      return (
                        <SwipeCard
                          key={cardKey}
                          cardKey={cardKey}
                          ref={i === 0 ? cardRef : undefined}
                          pizza={p}
                          blind={blind}
                          depth={i}
                          active={i === 0}
                          restored={i === 0 && restoredId === p.id}
                          onCommitSwipe={commitSwipe}
                          canMustEat={mustEats < MUST_EAT_LIMIT}
                          onMustEatBlocked={() => showNotice(quips.outOfSupers)}
                          likesLocked={likesLocked}
                          dragProgress={dragProgress}
                          dragX={dragX}
                          dragY={dragY}
                          onInspect={i === 0 ? () => setInspectOpen(true) : undefined}
                          onLikeBlocked={() => {
                            setNow(Date.now());
                            setToast(null);
                            setLockOpen(true);
                            buzz(8);
                          }}
                        />
                      );
                    })}
                </AnimatePresence>
              )}
            </div>

            {deck.length > 0 && (
              <div className="actions">
                <div className="act-slot">
                  <motion.button
                    className="act act-undo"
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={undo}
                    disabled={!history.length}
                    aria-label="Undo last swipe"
                  >
                    <UndoIcon />
                  </motion.button>
                  <span className="act-label">Undo</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-pass"
                    type="button"
                    style={{ scale: passScale }}
                    whileHover={{ scale: 1.06, rotate: -6 }}
                    whileTap={{ scale: 0.88, rotate: -12 }}
                    onClick={() => press("left")}
                    aria-label="Cold Slice, pass"
                  >
                    <XIcon />
                    <motion.span
                      className="act-gesture-chip act-gesture-pass"
                      style={{ scale: passGestureScale, rotate: passGestureRotate }}
                      aria-hidden="true"
                    >
                      🤚
                    </motion.span>
                  </motion.button>
                  <span className="act-label">Pass</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-must"
                    type="button"
                    style={{ scale: mustScale }}
                    whileHover={{ scale: 1.08, y: -2 }}
                    whileTap={{ scale: 0.88, rotate: 10 }}
                    onClick={() => press("up")}
                    aria-disabled={mustEats >= MUST_EAT_LIMIT}
                    aria-label="Must Eat, 485 degrees"
                  >
                    <StarIcon />
                    <motion.span
                      className="act-gesture-chip act-gesture-must"
                      style={{ scale: mustGestureScale }}
                      aria-hidden="true"
                    >
                      🔥
                    </motion.span>
                  </motion.button>
                  <span className="act-label act-label-must">Must eat</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-eat"
                    type="button"
                    style={{ scale: eatScale }}
                    whileHover={{ scale: 1.08, rotate: 6 }}
                    whileTap={{ scale: 0.88, rotate: -10 }}
                    onClick={() => press("right")}
                    aria-label="Would Fold, eat it"
                  >
                    <HeartIcon />
                    <motion.span
                      className="act-gesture-chip act-gesture-eat"
                      style={{ scale: eatGestureScale, rotate: eatGestureRotate }}
                      aria-hidden="true"
                    >
                      🤌
                    </motion.span>
                  </motion.button>
                  <span className="act-label">Eat it</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-report"
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setReportOpen(true)}
                    aria-label="Report this pizza"
                  >
                    <FlagIcon />
                  </motion.button>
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
              pizzas={pizzas}
              chatPreviews={quips.chatPreviews}
              swipes={swipes}
              me={me}
              partner={partner}
              roomId={activeRoomId}
              signedIn={Boolean(user)}
              blind={blind}
              dark={dark}
              unmatched={unmatched}
              eaten={eaten}
              onGoSwipe={() => setTab("deck")}
              onOpenRoom={() => setAccountOpen(true)}
              onToggleEaten={toggleEaten}
              onUpdateEaten={updateEaten}
              onUnmatch={(id) => {
                const line = quips.unmatch[quipCursor.current % quips.unmatch.length];
                quipCursor.current += 1;
                showBreakup(line);
                setUnmatchedByScope((prev) => {
                  const cur = prev[scopeId] ?? [];
                  if (cur.includes(id)) return prev;
                  return { ...prev, [scopeId]: [...cur, id] };
                });
                bumpTelemetry(actorId, (t) => ({ ...t, unmatches: t.unmatches + 1 }));
              }}
            />
          </Suspense>
        )}

        {tab === "taste" && (
          <Suspense fallback={<div className="page-loading">Reading the crust...</div>}>
            <TasteView
              pizzas={pizzas}
              pizzaById={pizzaById}
              swipes={swipes}
              eaten={eaten}
              signedIn={Boolean(user)}
              roomId={activeRoomId}
              dark={dark}
              syncLabel={syncLabel}
              pendingCount={user ? pendingCount : 0}
              me={me}
              partner={partner}
              telemetry={telemetryMap}
              lapsDone={lapState.loops}
              onReset={resetMine}
              onGoSwipe={() => setTab("deck")}
              onOpenRoom={() => setAccountOpen(true)}
              onRescueLegend={(pizza) => {
                const prev = get(swipes, actorId, pizza.id);
                putSwipe({
                  user: actorId,
                  pizzaId: pizza.id,
                  decision: "right",
                  dwellMs: prev?.dwellMs ?? 2000,
                  blindMode: false,
                });
                setUnmatchedByScope((curMap) => {
                  const cur = curMap[scopeId] ?? [];
                  if (!cur.includes(pizza.id)) return curMap;
                  return { ...curMap, [scopeId]: cur.filter((id) => id !== pizza.id) };
                });
                showNotice("Forgiven! " + pizza.pizzeria + " rescued to your Shortlist 🤌", 2800);
              }}
              onNotify={(msg) => showNotice(msg)}
            />
          </Suspense>
        )}
      </main>

      <AnimatePresence>
        {accountOpen && (
          <AccountRoomSheet
            key="account-room-sheet"
            user={user}
            authBusy={authBusy}
            authError={authError}
            roomId={roomId}
            roomName={roomName}
            members={members}
            syncLabel={syncLabel}
            onSignIn={signInWithGoogle}
            onSignOut={async () => {
              await signOut();
              showNotice("Signed out. Swiping in local browser mode.");
            }}
            onClearError={clearError}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onLeaveRoom={handleLeaveRoom}
            onDismissInvite={handleDismissInvite}
            onCopyInvite={handleCopyInvite}
            onClose={() => setAccountOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {inspectOpen && current && (
          <PizzaInspectSheet
            key={"inspect-" + current.id}
            pizza={current}
            blind={blind}
            canMustEat={mustEats < MUST_EAT_LIMIT}
            likesLocked={likesLocked}
            onToggleBlind={handleToggleBlind}
            onCrustZoom={handleCrustZoom}
            onClose={() => setInspectOpen(false)}
            onDecideButton={press}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reportOpen && (
          <ReportSheet
            key="report-sheet"
            reasons={quips.reportReasons}
            onClose={() => setReportOpen(false)}
            onSelect={() => {
              setReportOpen(false);
              bumpTelemetry(actorId, (t) => ({ ...t, reports: t.reports + 1 }));
              showNotice(quips.reportDone, 2600);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLockSheet && (
          <LikeLockSheet key="lock-sheet" remainingMs={(pacing.unlockAt ?? now) - now} onClose={() => setLockOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {goldOpen && <GoldSheet key="gold-sheet" copy={quips.goldCopy} onClose={() => setGoldOpen(false)} />}
      </AnimatePresence>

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
    </div>
  );
}
