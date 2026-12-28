import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";

export type UserId = string;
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

const PRESERVED_PREF_KEYS = new Set(["cotta.theme"]);

export function clearCottaStorage(prefix = "cotta.") {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix) && !PRESERVED_PREF_KEYS.has(k)) {
        keys.push(k);
      }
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
    /* storage full or blocked */
  }
}

function isSwipe(x: unknown): x is Swipe {
  if (!x || typeof x !== "object") return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.user === "string" &&
    s.user.length > 0 &&
    typeof s.pizzaId === "string" &&
    (s.decision === "left" || s.decision === "right" || s.decision === "up")
  );
}

type Pending = Record<string, "set" | "delete">;

export interface SwipeStoreOptions {
  /** Firebase Auth UID when signed in, or null for local-only browser mode. */
  uid: string | null;
  /** Optional shared Trip Room code (e.g. "FORNO7") when matching with a partner/group. */
  roomId: string | null;
}

export function useSwipeStore({ uid, roomId }: SwipeStoreOptions) {
  const scopeKey = uid ? (roomId ? "room." + roomId : "user." + uid) : "local";
  const lsSwipesKey = "cotta." + scopeKey + ".swipes.v1";
  const lsPendingKey = "cotta." + scopeKey + ".pending.v1";
  const isCloud = Boolean(uid);

  const [remote, setRemote] = useState<SwipeMap>({});
  const [local, setLocal] = useState<SwipeMap>(() => readJson<SwipeMap>(lsSwipesKey, {}));
  const [pending, setPending] = useState<Pending>(() => readJson<Pending>(lsPendingKey, {}));
  const [sync, setSync] = useState<SyncState>(isCloud ? "connecting" : "local");
  const [fromCache, setFromCache] = useState(true);

  const pendingRef = useRef(pending);
  const localRef = useRef(local);
  const epochRef = useRef(0);
  const resettingRef = useRef(false);
  const inflightSets = useRef(new Set<Promise<unknown>>());

  // Reload local cache when switching between signed-out, solo signed-in, or a trip room.
  useEffect(() => {
    const nextLocal = readJson<SwipeMap>(lsSwipesKey, {});
    const nextPending = readJson<Pending>(lsPendingKey, {});
    localRef.current = nextLocal;
    pendingRef.current = nextPending;
    setLocal(nextLocal);
    setPending(nextPending);
    setRemote({});
    setSync(isCloud ? "connecting" : "local");
  }, [lsSwipesKey, lsPendingKey, isCloud]);

  const col = useMemo(() => {
    if (!uid) return null;
    if (roomId) return collection(db, "cotta_rooms", roomId, "swipes");
    return collection(db, "cotta_users", uid, "swipes");
  }, [uid, roomId]);

  const docIdFor = useCallback(
    (s: Pick<Swipe, "user" | "pizzaId">) => (roomId ? swipeKey(s.user, s.pizzaId) : s.pizzaId),
    [roomId],
  );

  const savePending = useCallback(
    (p: Pending) => {
      pendingRef.current = p;
      setPending(p);
      writeJson(lsPendingKey, p);
    },
    [lsPendingKey],
  );

  const saveLocal = useCallback(
    (m: SwipeMap) => {
      localRef.current = m;
      setLocal(m);
      writeJson(lsSwipesKey, m);
    },
    [lsSwipesKey],
  );

  const writeRemoteSwipe = useCallback(
    async (s: Swipe) => {
      if (!col) return;
      await setDoc(doc(col, docIdFor(s)), s);
    },
    [col, docIdFor],
  );

  const deleteRemoteSwipe = useCallback(
    async (userId: UserId, pizzaId: string) => {
      if (!col) return;
      await deleteDoc(doc(col, docIdFor({ user: userId, pizzaId })));
    },
    [col, docIdFor],
  );

  const flush = useCallback(async () => {
    if (!col || !uid || resettingRef.current) return;
    const epoch = epochRef.current;
    const entries = Object.entries(pendingRef.current);
    for (const [key, op] of entries) {
      if (epoch !== epochRef.current) return;
      try {
        if (op === "delete") {
          const idx = key.indexOf("_");
          const pizzaId = idx > 0 ? key.slice(idx + 1) : key;
          await deleteRemoteSwipe(uid, pizzaId);
        } else {
          const s = localRef.current[key];
          if (s && s.user === uid) await writeRemoteSwipe(s);
        }
        const next = { ...pendingRef.current };
        if (next[key] === op) delete next[key];
        savePending(next);
      } catch {
        /* stays pending, retried later */
      }
    }
  }, [col, uid, deleteRemoteSwipe, writeRemoteSwipe, savePending]);

  useEffect(() => {
    if (!col) return;
    let unsub: Unsubscribe | undefined;
    try {
      unsub = onSnapshot(
        col,
        { includeMetadataChanges: true },
        (snap) => {
          const m: SwipeMap = {};
          snap.forEach((d) => {
            const data = d.data();
            if (isSwipe(data)) m[swipeKey(data.user, data.pizzaId)] = data;
          });
          if (resettingRef.current) {
            for (const [k, op] of Object.entries(pendingRef.current)) if (op === "delete") delete m[k];
            if (!snap.metadata.hasPendingWrites && Object.keys(m).length === 0) resettingRef.current = false;
            setRemote(m);
            return;
          }
          setRemote(m);
          setFromCache(snap.metadata.fromCache);
          setSync(snap.metadata.fromCache && !navigator.onLine ? "offline" : "live");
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
      setSync("local");
    }
    const onOnline = () => void flush();
    window.addEventListener("online", onOnline);
    return () => {
      unsub?.();
      window.removeEventListener("online", onOnline);
    };
  }, [col, flush, saveLocal]);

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
      if (!col) return;
      savePending({ ...pendingRef.current, [key]: "set" });
      const epoch = epochRef.current;
      const write = writeRemoteSwipe(full)
        .then(async () => {
          if (epoch !== epochRef.current) {
            await deleteRemoteSwipe(full.user, full.pizzaId).catch(() => undefined);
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
    [col, remote, saveLocal, savePending, writeRemoteSwipe, deleteRemoteSwipe],
  );

  const removeSwipe = useCallback(
    (user: UserId, pizzaId: string) => {
      const key = swipeKey(user, pizzaId);
      const nextLocal = { ...localRef.current };
      delete nextLocal[key];
      saveLocal(nextLocal);
      if (!col) return;
      savePending({ ...pendingRef.current, [key]: "delete" });
      deleteRemoteSwipe(user, pizzaId)
        .then(() => {
          const next = { ...pendingRef.current };
          if (next[key] === "delete") delete next[key];
          savePending(next);
        })
        .catch(() => setSync("local"));
    },
    [col, saveLocal, savePending, deleteRemoteSwipe],
  );

  /** Deletes only the current user's swipes (never overwrites other room members' swipes). */
  const resetMySwipes = useCallback(
    async (actorId: UserId) => {
      epochRef.current += 1;
      resettingRef.current = true;
      await Promise.race([
        Promise.allSettled([...inflightSets.current]),
        new Promise((res) => setTimeout(res, 4000)),
      ]);

      const myKeys = new Set<string>();
      for (const [k, s] of Object.entries(localRef.current)) {
        if (s.user === actorId) myKeys.add(k);
      }
      for (const [k, s] of Object.entries(remote)) {
        if (s.user === actorId) myKeys.add(k);
      }

      const remainingLocal: SwipeMap = {};
      for (const [k, s] of Object.entries(localRef.current)) {
        if (s.user !== actorId) remainingLocal[k] = s;
      }
      saveLocal(remainingLocal);
      setRemote((prev) => {
        const next: SwipeMap = {};
        for (const [k, s] of Object.entries(prev)) {
          if (s.user !== actorId) next[k] = s;
        }
        return next;
      });

      if (!col) {
        savePending({});
        resettingRef.current = false;
        return;
      }

      try {
        const snap = await getDocs(col);
        snap.forEach((d) => {
          const data = d.data();
          if (isSwipe(data) && data.user === actorId) myKeys.add(swipeKey(data.user, data.pizzaId));
        });
      } catch {
        /* offline */
      }

      const pendingDeletes: Pending = {};
      for (const key of myKeys) pendingDeletes[key] = "delete";
      savePending(pendingDeletes);

      for (const key of myKeys) {
        const idx = key.indexOf("_");
        const pizzaId = idx > 0 ? key.slice(idx + 1) : key;
        try {
          await deleteRemoteSwipe(actorId, pizzaId);
          const next = { ...pendingRef.current };
          if (next[key] === "delete") delete next[key];
          savePending(next);
        } catch {
          /* stays pending */
        }
      }

      window.setTimeout(() => {
        resettingRef.current = false;
      }, 1200);
    },
    [col, remote, saveLocal, savePending, deleteRemoteSwipe],
  );

  const pendingCount = Object.keys(pending).length;
  const effectiveSync: SyncState = !isCloud
    ? "local"
    : sync === "live" && fromCache && pendingCount > 0
      ? "offline"
      : sync;

  return { swipes, putSwipe, removeSwipe, resetMySwipes, sync: effectiveSync, pendingCount };
}

export function useLocalState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key, initial));
  const prevKey = useRef(key);
  useEffect(() => {
    if (prevKey.current !== key) {
      prevKey.current = key;
      setV(readJson<T>(key, initial));
    }
  }, [key, initial]);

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
