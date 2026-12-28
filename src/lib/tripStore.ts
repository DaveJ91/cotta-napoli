import { useCallback, useEffect, useRef, useState } from "react";
import { LS_EATEN, type EatenEntry, type EatenMap } from "./eaten";
import { SESSION_ID, isSupabaseConfigured, supabase } from "./supabase";

interface TripLogRow {
  session_id: string;
  pizza_id: string;
  eaten: boolean;
  reality_rating: number | null;
  note: string | null;
  visited_at: number;
  updated_at: number;
}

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

function rowToEntry(row: TripLogRow): EatenEntry {
  return {
    eaten: !!row.eaten,
    rating: row.reality_rating ?? undefined,
    note: row.note ?? undefined,
    visitedAt: Number(row.visited_at) || Date.now(),
  };
}

export function useTripLogStore(syncRemote = true, storageKey = LS_EATEN) {
  const [eaten, setEaten] = useState<EatenMap>(() => readLocalEaten(storageKey));
  const eatenRef = useRef(eaten);

  const commitLocal = useCallback(
    (next: EatenMap) => {
      eatenRef.current = next;
      setEaten(next);
      writeLocalEaten(storageKey, next);
    },
    [storageKey],
  );

  useEffect(() => {
    if (!syncRemote || !isSupabaseConfigured || !supabase) return;
    let active = true;
    const sb = supabase;

    const load = async () => {
      const { data, error } = await sb.from("trip_logs").select("*").eq("session_id", SESSION_ID);
      if (!active || error || !Array.isArray(data)) return;
      const merged: EatenMap = {};
      for (const row of data as TripLogRow[]) {
        if (row.eaten) merged[row.pizza_id] = rowToEntry(row);
      }
      commitLocal(merged);
    };
    void load();

    const channel = sb
      .channel("cotta-trip-logs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trip_logs", filter: "session_id=eq." + SESSION_ID },
        (payload) => {
          const next = { ...eatenRef.current };
          if (payload.eventType === "DELETE") {
            const oldRow = payload.old as Partial<TripLogRow>;
            if (oldRow.pizza_id) delete next[oldRow.pizza_id];
          } else {
            const newRow = payload.new as TripLogRow;
            if (newRow.eaten) next[newRow.pizza_id] = rowToEntry(newRow);
            else delete next[newRow.pizza_id];
          }
          commitLocal(next);
        },
      )
      .subscribe();

    return () => {
      active = false;
      void sb.removeChannel(channel);
    };
  }, [syncRemote, commitLocal]);

  const toggleEaten = useCallback(
    (pizzaId: string) => {
      const cur = eatenRef.current[pizzaId];
      const next = { ...eatenRef.current };
      if (cur?.eaten) {
        delete next[pizzaId];
        commitLocal(next);
        if (syncRemote && isSupabaseConfigured && supabase) {
          void supabase
            .from("trip_logs")
            .delete()
            .eq("session_id", SESSION_ID)
            .eq("pizza_id", pizzaId);
        }
        return;
      }
      const now = Date.now();
      const entry: EatenEntry = { eaten: true, visitedAt: now };
      next[pizzaId] = entry;
      commitLocal(next);
      if (syncRemote && isSupabaseConfigured && supabase) {
        void supabase.from("trip_logs").upsert({
          session_id: SESSION_ID,
          pizza_id: pizzaId,
          eaten: true,
          reality_rating: null,
          note: null,
          visited_at: now,
          updated_at: now,
        });
      }
    },
    [syncRemote, commitLocal],
  );

  const updateEaten = useCallback(
    (pizzaId: string, patch: { rating?: number; note?: string }) => {
      const now = Date.now();
      const cur = eatenRef.current[pizzaId] ?? { eaten: true, visitedAt: now };
      const updated: EatenEntry = { ...cur, ...patch, eaten: true };
      commitLocal({ ...eatenRef.current, [pizzaId]: updated });
      if (syncRemote && isSupabaseConfigured && supabase) {
        void supabase.from("trip_logs").upsert({
          session_id: SESSION_ID,
          pizza_id: pizzaId,
          eaten: true,
          reality_rating: updated.rating ?? null,
          note: updated.note ?? null,
          visited_at: updated.visitedAt,
          updated_at: now,
        });
      }
    },
    [syncRemote, commitLocal],
  );

  const resetTripLogs = useCallback(async () => {
    commitLocal({});
    if (syncRemote && isSupabaseConfigured && supabase) {
      await supabase.from("trip_logs").delete().eq("session_id", SESSION_ID);
    }
  }, [syncRemote, commitLocal]);

  return { eaten, toggleEaten, updateEaten, resetTripLogs };
}
