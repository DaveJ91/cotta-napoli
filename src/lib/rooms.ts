import { useCallback, useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import type { CottaUser } from "./auth";
import { db } from "./firebase";

export interface RoomMember {
  uid: string;
  displayName: string;
  photoURL: string | null;
  joinedAt: number;
}

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9]{6,12}$/.test(code);
}

export function generateRoomCode(len = 6): string {
  const bytes = new Uint8Array(len);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = "";
  for (let i = 0; i < len; i++) {
    out += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return out;
}

export function readRoomFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("room");
  if (!raw) return null;
  const norm = normalizeRoomCode(raw);
  return isValidRoomCode(norm) ? norm : null;
}

export function writeRoomToUrl(roomId: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (roomId) url.searchParams.set("room", roomId);
  else url.searchParams.delete("room");
  url.searchParams.delete("mode");
  window.history.replaceState({}, "", url.toString());
}

export function roomShareUrl(roomId: string): string {
  if (typeof window === "undefined") return "https://davej91.github.io/cotta-napoli/?room=" + roomId;
  const url = new URL(window.location.href);
  url.search = "?room=" + encodeURIComponent(roomId);
  url.hash = "";
  return url.toString();
}

const EMPTY_MEMBERS: RoomMember[] = [];

export function useTripRoom(roomId: string | null, user: CottaUser | null) {
  const roomKey = roomId && user ? roomId + ":" + user.uid : null;
  const [state, setState] = useState<{
    key: string | null;
    members: RoomMember[];
    roomName: string | null;
  }>({ key: null, members: EMPTY_MEMBERS, roomName: null });

  useEffect(() => {
    if (!roomId || !user || !roomKey) return;

    let active = true;
    const roomRef = doc(db, "cotta_rooms", roomId);
    const memberRef = doc(db, "cotta_rooms", roomId, "members", user.uid);
    const membersCol = collection(db, "cotta_rooms", roomId, "members");

    const ensureJoined = async () => {
      try {
        const snap = await getDoc(roomRef);
        if (!active) return;
        let resolvedName: string;
        if (snap.exists()) {
          const data = snap.data() as { name?: string };
          resolvedName = typeof data.name === "string" ? data.name : "Naples Trip";
        } else {
          resolvedName = user.firstName + "'s Pizza Room";
          await setDoc(roomRef, {
            id: roomId,
            name: resolvedName,
            createdBy: user.uid,
            createdAt: Date.now(),
          });
        }
        if (active) {
          setState((prev) => ({
            key: roomKey,
            members: prev.key === roomKey ? prev.members : EMPTY_MEMBERS,
            roomName: resolvedName,
          }));
        }
        await setDoc(memberRef, {
          uid: user.uid,
          displayName: user.firstName,
          photoURL: user.photoURL,
          joinedAt: Date.now(),
        });
      } catch {
        /* offline or rules unavailable: local swipes still work */
      }
    };

    void ensureJoined();

    const unsub = onSnapshot(
      membersCol,
      (snap) => {
        if (!active) return;
        const list: RoomMember[] = [];
        snap.forEach((d) => {
          const data = d.data() as Partial<RoomMember>;
          if (typeof data.uid === "string" && typeof data.displayName === "string") {
            list.push({
              uid: data.uid,
              displayName: data.displayName,
              photoURL: data.photoURL ?? null,
              joinedAt: Number(data.joinedAt) || 0,
            });
          }
        });
        list.sort((a, b) => a.joinedAt - b.joinedAt);
        setState((prev) => ({
          key: roomKey,
          members: list,
          roomName: prev.key === roomKey ? prev.roomName : null,
        }));
      },
      () => {
        /* ignore offline snapshot error */
      },
    );

    return () => {
      active = false;
      unsub();
    };
  }, [roomId, user, roomKey]);

  const leaveMember = useCallback(async () => {
    if (!roomId || !user) return;
    try {
      await deleteDoc(doc(db, "cotta_rooms", roomId, "members", user.uid));
    } catch {
      /* ignore */
    }
  }, [roomId, user]);

  const members = state.key === roomKey ? state.members : EMPTY_MEMBERS;
  const roomName = state.key === roomKey ? state.roomName : null;

  return { members, roomName, leaveMember };
}
