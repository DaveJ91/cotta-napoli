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

function readLocalEaten(): EatenMap {
  try {
    const raw = localStorage.getItem(LS_EATEN);
    return raw ? (JSON.parse(raw) as EatenMap) : {};
  } catch {
    return {};
  }
}

function writeLocalEaten(map: EatenMap) {
  try {
    localStorage.setItem(LS_EATEN, JSON.stringify(map));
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

export function useTripLogStore(persist = true) {
  const [eaten, setEaten] = useState<EatenMap>(() => (persist ? readLocalEaten() : {}));
  const eatenRef = useRef(eaten);

  const commitLocal = useCallback(
    (next: EatenMap) => {
      eatenRef.current = next;
      setEaten(next);
      if (persist) writeLocalEaten(next);
    },
    [persist],
  );

  useEffect(() => {
    if (!persist || !isSupabaseConfigured || !supabase) return;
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
  }, [persist, commitLocal]);

  const toggleEaten = useCallback(
    (pizzaId: string) => {
      const cur = eatenRef.current[pizzaId];
      const next = { ...eatenRef.current };
      if (cur?.eaten) {
        delete next[pizzaId];
        commitLocal(next);
        if (persist && isSupabaseConfigured && supabase) {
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
      if (persist && isSupabaseConfigured && supabase) {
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
    [persist, commitLocal],
  );

  const updateEaten = useCallback(
    (pizzaId: string, patch: { rating?: number; note?: string }) => {
      const now = Date.now();
      const cur = eatenRef.current[pizzaId] ?? { eaten: true, visitedAt: now };
      const updated: EatenEntry = { ...cur, ...patch, eaten: true };
      commitLocal({ ...eatenRef.current, [pizzaId]: updated });
      if (persist && isSupabaseConfigured && supabase) {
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
    [persist, commitLocal],
  );

  const resetTripLogs = useCallback(async () => {
    commitLocal({});
    if (persist && isSupabaseConfigured && supabase) {
      await supabase.from("trip_logs").delete().eq("session_id", SESSION_ID);
    }
  }, [persist, commitLocal]);

  return { eaten, toggleEaten, updateEaten, resetTripLogs };
}
