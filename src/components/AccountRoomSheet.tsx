import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { CottaUser } from "../lib/auth";
import { isValidRoomCode, normalizeRoomCode, type RoomMember } from "../lib/rooms";

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.85 };

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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

export function AccountRoomSheet({
  user,
  authBusy,
  authError,
  roomId,
  roomName,
  members,
  syncLabel,
  onSignIn,
  onSignOut,
  onClearError,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onDismissInvite,
  onCopyInvite,
  onClose,
}: {
  user: CottaUser | null;
  authBusy: boolean;
  authError: string | null;
  roomId: string | null;
  roomName: string | null;
  members: RoomMember[];
  syncLabel: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onClearError: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => Promise<void>;
  onDismissInvite: () => void;
  onCopyInvite: () => Promise<void>;
  onClose: () => void;
}) {
  const [joinInput, setJoinInput] = useState("");
  const [joinErr, setJoinErr] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeRoomCode(joinInput);
    if (!isValidRoomCode(norm)) {
      setJoinErr("Enter a 6-character room code (letters and numbers).");
      return;
    }
    setJoinErr(null);
    onJoinRoom(norm);
    setJoinInput("");
  };

  return (
    <motion.div
      className="sheet-back"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="sheet account-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Account and Trip Room"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="gold-kicker">Account &amp; Sync</p>
        <h2>{user ? "Signed in as " + user.firstName : "Save your Naples shortlist"}</h2>

        {!user ? (
          <div className="account-card">
            <p className="account-note">
              Right now your swipes are saved locally in this browser. Sign in with Google to sync across devices and
              match pizzas live with a partner or travel crew.
            </p>
            {roomId && (
              <div className="room-invite-banner">
                <p>
                  You opened invite link for room <strong>{roomId}</strong>. Sign in with Google to join and start
                  matching.
                </p>
                <button type="button" className="dismiss-invite-btn" onClick={onDismissInvite}>
                  Dismiss invite
                </button>
              </div>
            )}
            <button
              type="button"
              className="google-btn"
              disabled={authBusy}
              onClick={() => {
                onClearError();
                void onSignIn();
              }}
            >
              <GoogleIcon />
              <span>{authBusy ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>
            {authError && (
              <p className="auth-error-banner" role="alert">
                {authError}
              </p>
            )}
          </div>
        ) : (
          <div className="account-card account-signed-in">
            <div className="account-identity">
              {user.photoURL ? (
                <img className="account-avatar-lg" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span className="account-avatar-lg account-initial" aria-hidden="true">
                  {user.firstName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="account-id-text">
                <strong>{user.displayName}</strong>
                <span>{user.email ?? syncLabel}</span>
              </div>
            </div>
            <button type="button" className="btn account-signout" disabled={authBusy} onClick={() => void onSignOut()}>
              Sign out
            </button>
          </div>
        )}

        <div className="room-section">
          <p className="gold-kicker">Trip Room</p>
          {roomId && user ? (
            <div className="room-card">
              <div className="room-code-row">
                <div>
                  <span className="room-name">{roomName ?? "Shared Pizza Room"}</span>
                  <div className="room-code-badge" aria-label={"Room code " + roomId}>
                    {roomId}
                  </div>
                </div>
                <button type="button" className="btn primary" onClick={() => void onCopyInvite()}>
                  Copy invite link
                </button>
              </div>
              <div className="room-members">
                {members.length > 0 ? (
                  members.map((m) => (
                    <span key={m.uid} className={"room-member-pill" + (m.uid === user.uid ? " is-me" : "")}>
                      {m.photoURL ? (
                        <img src={m.photoURL} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="room-member-dot">{m.displayName.slice(0, 1).toUpperCase()}</span>
                      )}
                      {m.displayName}
                      {m.uid === user.uid ? " (you)" : ""}
                    </span>
                  ))
                ) : (
                  <span className="room-waiting">Syncing room members...</span>
                )}
              </div>
              {members.length <= 1 && (
                <p className="room-hint">
                  Send the invite link to a partner or friend. Once they sign in and swipe, mutual matches and Taste DNA
                  comparisons appear automatically.
                </p>
              )}
              <button type="button" className="btn room-leave-btn" onClick={() => void onLeaveRoom()}>
                Leave room (back to Solo)
              </button>
            </div>
          ) : (
            <div className="room-card">
              <p className="account-note">
                Swiping solo by default. Create a private Trip Room to share a link and rank mutual pizza matches with
                someone else.
              </p>
              {user ? (
                <>
                  <button type="button" className="btn primary room-create-btn" onClick={onCreateRoom}>
                    Create a Trip Room
                  </button>
                  <form className="room-join-row" onSubmit={handleJoinSubmit}>
                    <input
                      type="text"
                      className="room-code-input"
                      value={joinInput}
                      maxLength={12}
                      placeholder="Have a code? e.g. FORNO7"
                      aria-label="Trip Room code"
                      onChange={(e) => {
                        setJoinInput(e.target.value.toUpperCase());
                        if (joinErr) setJoinErr(null);
                      }}
                    />
                    <button type="submit" className="btn">
                      Join
                    </button>
                  </form>
                  {joinErr && (
                    <p className="auth-error-banner" role="alert">
                      {joinErr}
                    </p>
                  )}
                </>
              ) : (
                <p className="room-hint">Sign in with Google above to create or join a shared Trip Room.</p>
              )}
            </div>
          )}
        </div>

        <button className="btn" type="button" onClick={onClose}>
          Done
        </button>
      </motion.div>
    </motion.div>
  );
}
