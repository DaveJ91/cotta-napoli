import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc } from "firebase/firestore";
import type { EatenEntry, EatenMap } from "./eaten";
import { db } from "./firebase";

function readLocalEaten(storageKey: string): EatenMap {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as EatenMap) : {};
  } catch {
    return {};
  }
}

function writeLocalEaten(storageKey: string, map: EatenMap) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

interface FirestoreTripLog {
  eaten: boolean;
  rating: number | null;
  note: string | null;
  visitedAt: number;
  updatedAt: number;
}

export function useTripLogStore(uid: string | null) {
  const storageKey = uid ? "cotta.user." + uid + ".eaten.v1" : "cotta.local.eaten.v1";
  const [byKey, setByKey] = useState<Record<string, EatenMap>>({});
  const eaten = useMemo(() => byKey[storageKey] ?? readLocalEaten(storageKey), [byKey, storageKey]);
  const eatenRef = useRef<EatenMap>(eaten);

  useEffect(() => {
    eatenRef.current = eaten;
  }, [eaten]);

  const commitLocal = useCallback(
    (next: EatenMap) => {
      eatenRef.current = next;
      setByKey((prev) => ({ ...prev, [storageKey]: next }));
      writeLocalEaten(storageKey, next);
    },
    [storageKey],
  );

  const col = useMemo(() => (uid ? collection(db, "cotta_users", uid, "tripLogs") : null), [uid]);

  useEffect(() => {
    if (!col) return;
    const unsub = onSnapshot(
      col,
      (snap) => {
        const merged: EatenMap = {};
        snap.forEach((d) => {
          const data = d.data() as Partial<FirestoreTripLog>;
          if (data.eaten) {
            merged[d.id] = {
              eaten: true,
              rating: typeof data.rating === "number" ? data.rating : undefined,
              note: typeof data.note === "string" ? data.note : undefined,
              visitedAt: Number(data.visitedAt) || Date.now(),
            };
          }
        });
        commitLocal(merged);
      },
      () => {
        /* stay on local cache if offline */
      },
    );
    return () => unsub();
  }, [col, commitLocal]);

  const toggleEaten = useCallback(
    (pizzaId: string) => {
      const cur = eatenRef.current[pizzaId];
      const next = { ...eatenRef.current };
      if (cur?.eaten) {
        delete next[pizzaId];
        commitLocal(next);
        if (col) void deleteDoc(doc(col, pizzaId)).catch(() => undefined);
        return;
      }
      const now = Date.now();
      const entry: EatenEntry = { eaten: true, visitedAt: now };
      next[pizzaId] = entry;
      commitLocal(next);
      if (col) {
        const payload: FirestoreTripLog = {
          eaten: true,
          rating: null,
          note: null,
          visitedAt: now,
          updatedAt: now,
        };
        void setDoc(doc(col, pizzaId), payload).catch(() => undefined);
      }
    },
    [col, commitLocal],
  );

  const updateEaten = useCallback(
    (pizzaId: string, patch: { rating?: number; note?: string }) => {
      const now = Date.now();
      const cur = eatenRef.current[pizzaId] ?? { eaten: true, visitedAt: now };
      const updated: EatenEntry = { ...cur, ...patch, eaten: true };
      commitLocal({ ...eatenRef.current, [pizzaId]: updated });
      if (col) {
        const payload: FirestoreTripLog = {
          eaten: true,
          rating: updated.rating ?? null,
          note: updated.note ?? null,
          visitedAt: updated.visitedAt,
          updatedAt: now,
        };
        void setDoc(doc(col, pizzaId), payload).catch(() => undefined);
      }
    },
    [col, commitLocal],
  );

  const resetTripLogs = useCallback(async () => {
    commitLocal({});
    if (!col) return;
    try {
      const snap = await getDocs(col);
      await Promise.allSettled(snap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      /* offline */
    }
  }, [col, commitLocal]);

  return { eaten, toggleEaten, updateEaten, resetTripLogs };
}
