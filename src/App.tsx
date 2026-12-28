import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { ControlPills } from "./components/ControlPills";
import { FlameIcon } from "./components/FlameIcon";
import { FlagIcon, HeartIcon, StarIcon, UndoIcon, XIcon } from "./components/Icons";
import { PizzaInspectSheet } from "./components/PizzaInspectSheet";
import { ReactionBurst, type BurstEvent } from "./components/ReactionBurst";
import { GoldSheet, LikeLockSheet, ReportSheet } from "./components/Sheets";
import { SwipeCard, type ExitIntent, type SwipeCardHandle } from "./components/SwipeCard";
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
  DATA_BACKEND,
  clearCottaStorage,
  swipeKey,
  useLocalState,
  useSwipeStore,
  type Decision,
  type Swipe,
  type SwipeMap,
  type UserId,
} from "./lib/store";
import { useTripLogStore } from "./lib/tripStore";

const MatchesView = lazy(() => import("./components/MatchesView").then((m) => ({ default: m.MatchesView })));
const TasteView = lazy(() => import("./components/TasteView").then((m) => ({ default: m.TasteView })));

type Tab = "deck" | "matches" | "taste";
type Profile = UserId | "guest";

const GUEST_LINK = "https://davej91.github.io/cotta-napoli/?mode=guest";
const MAX_TIMEOUT_MS = 2_147_483_647;

interface HistoryEntry {
  pizzaId: string;
  previous?: Swipe;
}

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

  const { pizzas, pizzaById, quips, source: catalogSource } = useCottaCatalog();
  const { swipes, putSwipe, removeSwipe, resetAll, sync, pendingCount } = useSwipeStore(!guest);
  const { eaten, toggleEaten, updateEaten, resetTripLogs } = useTripLogStore(
    !guest,
    guest ? "cotta.guest.eaten.v1" : undefined,
  );
  const [guestSwipes, setGuestSwipes] = useLocalState<SwipeMap>("cotta.guest.swipes", {});
  const [guestLap, setGuestLap] = useLocalState<{ seen: string[]; loops: number }>("cotta.guest.lap", {
    seen: [],
    loops: 0,
  });
  const [lap, setLap] = useLocalState<Record<string, { seen: string[]; loops: number }>>("cotta.lap", {});
  const [savedBlind, setBlind] = useLocalState<boolean>("cotta.blind", true);
  const [guestBlind, setGuestBlind] = useLocalState<boolean>("cotta.guest.blind", true);
  const blind = guest ? guestBlind : savedBlind;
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
    david: randomShuffleSeed(),
    ale: randomShuffleSeed(),
    guest: randomShuffleSeed(),
  }));

  const [tab, setTab] = useState<Tab>("deck");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toast, setToast] = useState<{ id: number; title: string; line: string; decision: Decision } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [goldOpen, setGoldOpen] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [savedUnmatched, setSavedUnmatched] = useLocalState<string[]>("cotta.unmatched", []);
  const [guestUnmatched, setGuestUnmatched] = useLocalState<string[]>("cotta.guest.unmatched", []);
  const unmatched = guest ? guestUnmatched : savedUnmatched;
  const [breakup, setBreakup] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [reactionBurst, setReactionBurst] = useState<BurstEvent | null>(null);
  const [ovenThump, setOvenThump] = useState(false);
  const [savedTelemetry, setSavedTelemetry] = useLocalState<TelemetryMap>("cotta.telemetry", {});
  const [guestTelemetry, setGuestTelemetry] = useLocalState<TelemetryMap>("cotta.guest.telemetry", {});
  const telemetryMap = guest ? guestTelemetry : savedTelemetry;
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

  const bumpTelemetry = useCallback(
    (who: string, fn: (t: Telemetry) => Telemetry) => {
      if (guest) setGuestTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
      else setSavedTelemetry((prev) => ({ ...prev, [who]: fn(telemetryFor(prev, who)) }));
    },
    [guest, setGuestTelemetry, setSavedTelemetry],
  );

  const actor = guest ? "guest" : user;
  const partner = other(user);
  const lapState = useMemo(
    () => (guest ? guestLap : (lap[actor] ?? { seen: [], loops: 0 })),
    [guest, guestLap, lap, actor],
  );
  const shuffleSeed = shuffleSeeds[actor] ?? shuffleSeeds.guest;
  const activeFilter: DeckFilter = guest && deckFilter === "partner" ? "all" : deckFilter;

  const partnerYesIds = useMemo(() => {
    if (guest) return new Set<string>();
    const ids = new Set<string>();
    for (const p of pizzas) {
      if (isYes(get(swipes, partner, p.id))) ids.add(p.id);
    }
    return ids;
  }, [guest, pizzas, swipes, partner]);

  const mySwipes = useMemo(
    () => (guest ? Object.values(guestSwipes) : Object.values(swipes).filter((s) => s.user === user)),
    [guest, guestSwipes, swipes, user],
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
    if (guest) return 0;
    const seen = new Set(effectiveSeenIds);
    let n = 0;
    for (const id of partnerYesIds) {
      if (!seen.has(id)) n += 1;
    }
    return n;
  }, [guest, effectiveSeenIds, partnerYesIds]);

  const deck = useMemo(
    () =>
      buildDeck({
        pizzas,
        seenIds: effectiveSeenIds,
        filter: activeFilter,
        seedKey: actor + ":" + lapState.loops + ":" + shuffleSeed,
        partnerYesIds,
      }),
    [pizzas, effectiveSeenIds, lapState.loops, activeFilter, actor, shuffleSeed, partnerYesIds],
  );
  const current = deck[0];

  // Live drag MotionValues shared with cards behind and bottom action buttons (zero React state).
  const dragProgress = useMotionValue(0);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const passScale = useTransform(dragX, [-130, -24, 0], [1.16, 1.03, 1]);
  const eatScale = useTransform(dragX, [0, 24, 130], [1, 1.03, 1.18]);
  const mustScale = useTransform(dragY, [-120, -24, 0], [1.2, 1.04, 1]);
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
  const mustEats = guest
    ? Object.values(guestSwipes).filter((s) => s.decision === "up").length
    : mustEatCount(swipes, user, pizzas);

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
  }, [current?.id, user]);

  const commitSwipe = useCallback(
    (decision: Decision, velocity?: { x: number; y: number }) => {
      if (!current) return;
      const pizza = current;
      const cardKey = actor + "_" + lapState.loops + "_" + shuffleSeed + "_" + pizza.id;
      if (committedCardKey.current === cardKey) return;
      const ts = Date.now();
      const liveList = mySwipesRef.current;
      const livePacing = likePacing(liveList, ts);
      if (decision !== "left" && livePacing.locked) {
        setNow(ts);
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
      const previous = guest ? guestSwipes[swipeGuestKey(pizza.id)] : get(swipes, user, pizza.id);
      const nextRecord: Swipe = {
        user: guest ? "david" : user,
        pizzaId: pizza.id,
        decision,
        dwellMs,
        blindMode: blind,
        createdAt: previous?.createdAt ?? ts,
        updatedAt: ts,
      };
      // Synchronously update ref so rapid keyboard/button presses cannot sneak past 10-like or 3-Must-Eat caps.
      mySwipesRef.current = [...liveList.filter((s) => s.pizzaId !== pizza.id), nextRecord];
      if (guest) {
        const key = swipeGuestKey(pizza.id);
        setGuestSwipes((prev) => ({
          ...prev,
          [key]: nextRecord,
        }));
      } else {
        putSwipe({ user, pizzaId: pizza.id, decision, dwellMs, blindMode: blind });
      }
      if (decision === "right" || decision === "up") {
        if (guest) setGuestUnmatched((prev) => (prev.includes(pizza.id) ? prev.filter((id) => id !== pizza.id) : prev));
        else setSavedUnmatched((prev) => (prev.includes(pizza.id) ? prev.filter((id) => id !== pizza.id) : prev));
      }
      setNow(ts);
      const advanceLap = (cur: { seen: string[]; loops: number }) => {
        const seen = cur.seen.includes(pizza.id) ? cur.seen : [...cur.seen, pizza.id];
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
      const partnerSwipe = guest ? undefined : get(swipes, partner, pizza.id);
      const mine = decision === "right" || decision === "up";
      const mutualMatch = !guest && mine && isYes(partnerSwipe);
      const reaction = evaluateSwipeReaction({
        pizza,
        decision,
        blind,
        guest,
        partner,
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
      user,
      blind,
      putSwipe,
      partner,
      guest,
      guestSwipes,
      setGuestSwipes,
      setGuestLap,
      setGuestUnmatched,
      setSavedUnmatched,
      actor,
      setLap,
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
    committedCardKey.current = null;
    setRestoredId(last.pizzaId);
    streak.current = { left: 0, yes: 0 };
    undoCount.current += 1;
    bumpTelemetry(actor, (t) => ({ ...t, undos: t.undos + 1, curYesStreak: 0, curPassStreak: 0 }));
    showToast("Undo #" + undoCount.current, undoReaction(undoCount.current), "left", 2800);
    buzz(8);
  }, [history, guest, putSwipe, removeSwipe, user, actor, setLap, setGuestLap, setGuestSwipes, bumpTelemetry, showToast]);

  const handleToggleBlind = useCallback(() => {
    const next = !blind;
    if (guest) setGuestBlind(next);
    else setBlind(next);
    if (!next && inspectOpen && current) {
      showNotice(peekBlindReaction(current.id), 2800);
      return;
    }
    const pool = next ? quips.blindOn : quips.blindOff;
    showNotice(pool[quipCursor.current % pool.length], 2400);
    quipCursor.current += 1;
  }, [blind, guest, inspectOpen, current, quips.blindOn, quips.blindOff, setBlind, setGuestBlind, showNotice]);

  const handleCrustZoom = useCallback(() => {
    const msg = crustZoomReaction(zoomCount.current);
    zoomCount.current += 1;
    showNotice(msg, 2300);
  }, [showNotice]);

  // Desktop keyboard shortcuts on the Swipe deck (disabled when any modal/sheet or input is active).
  useEffect(() => {
    if (tab !== "deck" || reportOpen || goldOpen || showLockSheet || inspectOpen) return;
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
  }, [tab, reportOpen, goldOpen, showLockSheet, inspectOpen, press, undo, handleToggleBlind, current]);

  const handleReshuffle = () => {
    setShuffleSeeds((prev) => ({ ...prev, [actor]: randomShuffleSeed() }));
    showNotice("Deck reshuffled. Fresh dough, new order.");
  };

  const startNewLap = () => {
    committedCardKey.current = null;
    setShuffleSeeds((prev) => ({ ...prev, [actor]: randomShuffleSeed() }));
    if (guest) {
      setGuestLap((cur) => ({ seen: [], loops: cur.loops + 1 }));
    } else {
      setLap((prev) => {
        const cur = prev[actor] ?? { seen: [], loops: 0 };
        return { ...prev, [actor]: { seen: [], loops: cur.loops + 1 } };
      });
    }
    showNotice(quips.loop[quipCursor.current % quips.loop.length], 2600);
    quipCursor.current += 1;
  };

  const resetEverything = async () => {
    committedCardKey.current = null;
    if (guest) {
      await resetTripLogs();
      setGuestSwipes({});
      setGuestLap({ seen: [], loops: 0 });
      setGuestUnmatched([]);
      setGuestTelemetry({});
      mySwipesRef.current = [];
      setHistory([]);
      setShuffleSeeds((prev) => ({ ...prev, guest: randomShuffleSeed() }));
      setDeckFilter("all");
      setToast(null);
      setLockOpen(false);
      setInspectOpen(false);
      showNotice("Guest session cleared. Fresh deck.");
      streak.current = { left: 0, yes: 0 };
      shownAt.current = Date.now();
      setExitIntents({});
      setRestoredId(null);
      setTab("deck");
      return;
    }
    clearCottaStorage();
    void Promise.race([
      Promise.allSettled([resetAll(), resetTripLogs()]),
      new Promise((res) => window.setTimeout(res, 8000)),
    ]).catch(() => undefined);
    setGuestSwipes({});
    setGuestLap({ seen: [], loops: 0 });
    setLap({});
    setHistory([]);
    setSavedUnmatched([]);
    setGuestUnmatched([]);
    setShuffleSeeds({
      david: randomShuffleSeed(),
      ale: randomShuffleSeed(),
      guest: randomShuffleSeed(),
    });
    setDeckFilter("all");
    setSavedTelemetry({});
    setGuestTelemetry({});
    setToast(null);
    setLockOpen(false);
    setInspectOpen(false);
    showNotice("All data cleared. Fresh deck.");
    streak.current = { left: 0, yes: 0 };
    shownAt.current = Date.now();
    setExitIntents({});
    setRestoredId(null);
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

  const backendTag = DATA_BACKEND === "supabase" ? (catalogSource === "supabase" ? " (Postgres)" : " (Postgres cache)") : "";
  const syncLabel =
    sync === "live"
      ? "Synced" + backendTag
      : sync === "offline"
        ? "Offline, saved"
        : sync === "local"
          ? "Saved on this phone"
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
                  {profile === u && (
                    <motion.span
                      layoutId="who-pill-bg"
                      className="who-pill-bg"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="pill-label">{USER_SWITCH_LABEL[u]}</span>
                </button>
              ))}
            </div>
          )}
          {guest && (
            <div className="guest-controls">
              <ControlPills
                blind={blind}
                dark={dark}
                onGoldClick={handleGoldClick}
                onToggleBlind={handleToggleBlind}
                onToggleTheme={handleToggleTheme}
              />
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
              setInspectOpen(false);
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
              {!guest && (
                <ControlPills
                  blind={blind}
                  dark={dark}
                  onGoldClick={handleGoldClick}
                  onToggleBlind={handleToggleBlind}
                  onToggleTheme={handleToggleTheme}
                />
              )}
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
            <ReactionBurst burst={reactionBurst} />
            <div className={"deck" + (ovenThump ? " oven-thump" : "")}>
              {deck.length === 0 ? (
                <div className="deck-empty">
                  <FlameIcon size={34} />
                  <h3>
                    {activeFilter === "all"
                      ? "All " + pizzas.length + " Margheritas judged!"
                      : activeFilter === "partner"
                        ? "Caught up with " + USER_SWITCH_LABEL[partner]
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
                      const cardKey = actor + "_" + lapState.loops + "_" + shuffleSeed + "_" + p.id;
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
                    whileTap={{ scale: 0.9 }}
                    onClick={() => press("left")}
                    aria-label="Cold Slice, pass"
                  >
                    <XIcon />
                  </motion.button>
                  <span className="act-label">Pass</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-must"
                    type="button"
                    style={{ scale: mustScale }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => press("up")}
                    aria-disabled={mustEats >= MUST_EAT_LIMIT}
                    aria-label="Must Eat, 485 degrees"
                  >
                    <StarIcon />
                  </motion.button>
                  <span className="act-label act-label-must">Must eat</span>
                </div>
                <div className="act-slot">
                  <motion.button
                    className="act act-eat"
                    type="button"
                    style={{ scale: eatScale }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => press("right")}
                    aria-label="Would Fold, eat it"
                  >
                    <HeartIcon />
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
              pizzaById={pizzaById}
              chatPreviews={quips.chatPreviews}
              swipes={guest ? guestSwipes : swipes}
              guest={guest}
              blind={blind}
              dark={dark}
              unmatched={unmatched}
              eaten={eaten}
              onToggleEaten={toggleEaten}
              onUpdateEaten={updateEaten}
              onUnmatch={(id) => {
                const line = quips.unmatch[quipCursor.current % quips.unmatch.length];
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
              pizzas={pizzas}
              pizzaById={pizzaById}
              swipes={guest ? guestSwipes : swipes}
              eaten={eaten}
              guest={guest}
              dark={dark}
              syncLabel={guest ? "Saved locally in this browser" : syncLabel}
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
              bumpTelemetry(actor, (t) => ({ ...t, reports: t.reports + 1 }));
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
