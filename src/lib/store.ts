import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db, SWIPES_PATH } from "./firebase";

export type UserId = "david" | "ale";
export type Decision = "left" | "right" | "up";

export interface Swipe {
  user: UserId;
  pizzaId: string;
  decision: Decision;
  dwellMs: number;
  blindMode: boolean;
  createdAt: number;
  updatedAt: number;
}

export type SwipeMap = Record<string, Swipe>;
export type SyncState = "connecting" | "live" | "offline" | "local";

const LS_SWIPES = "cotta.swipes.v1";
const LS_PENDING = "cotta.pending.v1";

export function clearCottaStorage() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("cotta.")) keys.push(k);
    }
    for (const k of keys) localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
}

export const swipeKey = (user: UserId, pizzaId: string) => user + "_" + pizzaId;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: Firestore cache still holds the data */
  }
}

function isSwipe(x: unknown): x is Swipe {
  if (!x || typeof x !== "object") return false;
  const s = x as Record<string, unknown>;
  return (
    (s.user === "david" || s.user === "ale") &&
    typeof s.pizzaId === "string" &&
    (s.decision === "left" || s.decision === "right" || s.decision === "up")
  );
}

type Pending = Record<string, "set" | "delete">;

export function useSwipeStore(persistLocal = true) {
  const [remote, setRemote] = useState<SwipeMap>({});
  const [local, setLocal] = useState<SwipeMap>(() => readJson<SwipeMap>(LS_SWIPES, {}));
  const [pending, setPending] = useState<Pending>(() => readJson<Pending>(LS_PENDING, {}));
  const [sync, setSync] = useState<SyncState>("connecting");
  const [fromCache, setFromCache] = useState(true);
  const pendingRef = useRef(pending);
  // Bumped by Reset all data. Writes started before a reset must not land after it,
  // and a snapshot that arrives mid-reset must not bring deleted swipes back.
  const epochRef = useRef(0);
  const resettingRef = useRef(false);
  const inflightSets = useRef(new Set<Promise<unknown>>());
  const localRef = useRef(local);

  const col = useMemo(() => collection(db, ...SWIPES_PATH), []);

  const savePending = useCallback(
    (p: Pending) => {
      pendingRef.current = p;
      setPending(p);
      if (persistLocal) writeJson(LS_PENDING, p);
    },
    [persistLocal],
  );

  const saveLocal = useCallback(
    (m: SwipeMap) => {
      localRef.current = m;
      setLocal(m);
      if (persistLocal) writeJson(LS_SWIPES, m);
    },
    [persistLocal],
  );

  const flush = useCallback(async () => {
    if (resettingRef.current) return;
    const epoch = epochRef.current;
    const entries = Object.entries(pendingRef.current);
    for (const [key, op] of entries) {
      if (epoch !== epochRef.current) return;
      try {
        if (op === "delete") {
          await deleteDoc(doc(col, key));
        } else {
          const s = localRef.current[key];
          if (s) await setDoc(doc(col, key), s);
        }
        const next = { ...pendingRef.current };
        if (next[key] === op) delete next[key];
        savePending(next);
      } catch {
        /* stays pending, retried later */
      }
    }
  }, [col, savePending]);

  useEffect(() => {
    if (!persistLocal) return;
    let unsub: Unsubscribe | undefined;
    try {
      unsub = onSnapshot(
        col,
        { includeMetadataChanges: true },
        (snap) => {
          const m: SwipeMap = {};
          snap.forEach((d) => {
            const data = d.data();
            if (isSwipe(data)) m[d.id] = data;
          });
          if (resettingRef.current) {
            // Mid-reset snapshots still carry swipes that are about to be deleted. Keep the deck empty.
            for (const [k, op] of Object.entries(pendingRef.current)) if (op === "delete") delete m[k];
            if (!snap.metadata.hasPendingWrites && Object.keys(m).length === 0) resettingRef.current = false;
            setRemote(m);
            return;
          }
          setRemote(m);
          setFromCache(snap.metadata.fromCache);
          setSync(snap.metadata.fromCache && !navigator.onLine ? "offline" : "live");
          // Mirror remote into the localStorage fallback, keeping unsynced local edits.
          const merged: SwipeMap = { ...m };
          for (const [k, op] of Object.entries(pendingRef.current)) {
            if (op === "delete") delete merged[k];
            else if (localRef.current[k]) merged[k] = localRef.current[k];
          }
          saveLocal(merged);
          if (Object.keys(pendingRef.current).length) void flush();
        },
        () => setSync("local"),
      );
    } catch {
      /* offline or unavailable: effectiveSync falls back via catch below */
    }
    const onOnline = () => void flush();
    window.addEventListener("online", onOnline);
    return () => {
      unsub?.();
      window.removeEventListener("online", onOnline);
    };
  }, [col, flush, persistLocal, saveLocal]);

  const swipes = useMemo<SwipeMap>(() => {
    const merged: SwipeMap = { ...local, ...remote };
    for (const [k, op] of Object.entries(pending)) {
      if (op === "delete") delete merged[k];
      else if (local[k]) merged[k] = local[k];
    }
    return merged;
  }, [local, remote, pending]);

  const putSwipe = useCallback(
    (s: Omit<Swipe, "createdAt" | "updatedAt">) => {
      const key = swipeKey(s.user, s.pizzaId);
      const now = Date.now();
      const prev = localRef.current[key] ?? remote[key];
      const full: Swipe = { ...s, createdAt: prev?.createdAt ?? now, updatedAt: now };
      saveLocal({ ...localRef.current, [key]: full });
      savePending({ ...pendingRef.current, [key]: "set" });
      const epoch = epochRef.current;
      const write = setDoc(doc(col, key), full)
        .then(async () => {
          if (epoch !== epochRef.current) {
            // This swipe was written after a reset started. Remove it again.
            await deleteDoc(doc(col, key)).catch(() => undefined);
            return;
          }
          const next = { ...pendingRef.current };
          if (next[key] === "set") delete next[key];
          savePending(next);
        })
        .catch(() => setSync("local"))
        .finally(() => inflightSets.current.delete(write));
      inflightSets.current.add(write);
    },
    [col, remote, saveLocal, savePending],
  );

  const removeSwipe = useCallback(
    (user: UserId, pizzaId: string) => {
      const key = swipeKey(user, pizzaId);
      const nextLocal = { ...localRef.current };
      delete nextLocal[key];
      saveLocal(nextLocal);
      savePending({ ...pendingRef.current, [key]: "delete" });
      deleteDoc(doc(col, key))
        .then(() => {
          const next = { ...pendingRef.current };
          if (next[key] === "delete") delete next[key];
          savePending(next);
        })
        .catch(() => setSync("local"));
    },
    [col, saveLocal, savePending],
  );

  const resetAll = useCallback(async () => {
    epochRef.current += 1;
    resettingRef.current = true;
    // Let writes that were already on their way finish first, so they cannot land after the deletes.
    await Promise.race([
      Promise.allSettled([...inflightSets.current]),
      new Promise((res) => setTimeout(res, 4000)),
    ]);
    const keys = new Set<string>([
      ...Object.keys(localRef.current),
      ...Object.keys(remote),
      ...Object.keys(pendingRef.current),
    ]);
    try {
      const snap = await getDocs(col);
      snap.forEach((d) => keys.add(d.id));
    } catch {
      /* offline: delete whatever this phone already knows about, and queue the rest */
    }
    saveLocal({});
    const pendingDeletes: Pending = {};
    for (const key of keys) pendingDeletes[key] = "delete";
    savePending(pendingDeletes);
    setRemote({});
    try {
      const sessionRef = doc(db, "pizza_swipe_sessions", "napoli-2027");
      const sessionSnap = await getDoc(sessionRef);
      if (sessionSnap.exists()) await deleteDoc(sessionRef);
    } catch {
      /* session parent doc is optional */
    }
    for (const key of keys) {
      try {
        await deleteDoc(doc(col, key));
        const next = { ...pendingRef.current };
        if (next[key] === "delete") delete next[key];
        savePending(next);
      } catch {
        /* stays pending, retried later */
      }
    }
    // Sweep once more for anything that slipped in while the deletes were running.
    try {
      const again = await getDocs(col);
      for (const d of again.docs) await deleteDoc(doc(col, d.id)).catch(() => undefined);
    } catch {
      /* offline */
    }
    clearCottaStorage();
    window.setTimeout(() => {
      resettingRef.current = false;
    }, 1500);
  }, [col, remote, saveLocal, savePending]);

  const pendingCount = Object.keys(pending).length;
  const effectiveSync: SyncState = !persistLocal
    ? "local"
    : sync === "live" && fromCache && pendingCount > 0
      ? "offline"
      : sync;

  return { swipes, putSwipe, removeSwipe, resetAll, sync: effectiveSync, pendingCount };
}

export function useLocalState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key, initial));
  const set = useCallback(
    (nv: T | ((p: T) => T)) => {
      setV((prev) => {
        const next = typeof nv === "function" ? (nv as (p: T) => T)(prev) : nv;
        writeJson(key, next);
        return next;
      });
    },
    [key],
  );
  return [v, set];
}
