import { useCallback, useEffect, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";

export interface CottaUser {
  uid: string;
  displayName: string;
  firstName: string;
  email: string | null;
  photoURL: string | null;
}

function toCottaUser(u: User): CottaUser {
  const raw = (u.displayName || u.email?.split("@")[0] || "Pizza Lover").trim();
  const firstName = raw.split(/\s+/)[0] || "You";
  return {
    uid: u.uid,
    displayName: raw,
    firstName,
    email: u.email,
    photoURL: u.photoURL,
  };
}

function friendlyAuthError(err: unknown): string {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code?: string }).code) : "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "";
  }
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase Auth yet. Add it under Authentication > Settings > Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Google Sign-In is not enabled in Firebase Console yet. Enable Google under Authentication > Sign-in method.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error while signing in. Check your connection and try again.";
  }
  return "Could not complete Google Sign-In. Please try again.";
}

export function useAuth() {
  const [user, setUser] = useState<CottaUser | null>(() => (auth.currentUser ? toCottaUser(auth.currentUser) : null));
  const [loading, setLoading] = useState(!auth.currentUser);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      const msg = friendlyAuthError(err);
      if (msg) setError(msg);
    });
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser ? toCottaUser(fbUser) : null);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = typeof err === "object" && err && "code" in err ? String((err as { code?: string }).code) : "";
      if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          const msg = friendlyAuthError(redirErr);
          if (msg) setError(msg);
        }
      } else {
        const msg = friendlyAuthError(err);
        if (msg) setError(msg);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await firebaseSignOut(auth);
    } catch {
      setError("Could not sign out right now.");
    } finally {
      setBusy(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { user, loading, busy, error, clearError, signInWithGoogle, signOut };
}
