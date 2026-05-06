import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const getUserId = (user) => {
  if (!user) return "";
  return String(user._id || user.id || user);
};

const getDisplayName = (user) => {
  if (!user) return "Trip Mate";

  if (typeof user === "string") {
    return "Trip Mate";
  }

  return (
    user.name ||
    user.fullName ||
    user.username ||
    user.email?.split("@")[0] ||
    "Trip Mate"
  );
};

const getEmail = (user) => {
  if (!user || typeof user === "string") return "";
  return user.email || "";
};

const getAvatarText = (user) => {
  const name = getDisplayName(user).trim();

  if (!name) return "?";

  const words = name.split(" ").filter(Boolean);

  if (words.length === 1) {
    return words[0].slice(0, 1).toUpperCase();
  }

  return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
};

const getAvatarUrl = (user) => {
  if (!user || typeof user === "string") return "";
  return user.profileImage || user.avatar || user.photoUrl || "";
};

function InviteTripmatesModal({
  isOpen,
  onClose,
  collaborators = [],
  isOwner,
  onInvite,
  onRemove,
}) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localMessage, setLocalMessage] = useState("");
  const [localError, setLocalError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLocalMessage("");
    setLocalError("");

    const finalEmail = email.trim().toLowerCase();

    if (!finalEmail) {
      setLocalError("Please enter your friend's email.");
      return;
    }

    if (!finalEmail.includes("@")) {
      setLocalError("Please enter a valid email address.");
      return;
    }

    if (!isOwner) {
      setLocalError("Only the trip owner can invite trip mates.");
      return;
    }

    try {
      setSubmitting(true);

      await onInvite(finalEmail);

      setEmail("");
      setLocalMessage("Trip mate invited successfully.");
    } catch {
      setLocalError("Failed to invite trip mate.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (userId) => {
    setLocalMessage("");
    setLocalError("");

    if (!isOwner) {
      setLocalError("Only the trip owner can remove trip mates.");
      return;
    }

    const confirmRemove = window.confirm("Remove this trip mate?");

    if (!confirmRemove) return;

    try {
      await onRemove(userId);
      setLocalMessage("Trip mate removed.");
    } catch {
      setLocalError("Failed to remove trip mate.");
    }
  };

  return (
    <div className="fixed inset-0 z-[20000] flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-teal-700">
              <Users size={18} />
              Trip Mates
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Invite or manage trip mates
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Invite a registered user by email. Trip mates can view and edit
              this trip together.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
            title="Close"
          >
            <X size={22} />
          </button>
        </div>

        {!isOwner && (
          <div className="mt-5 flex gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>Only the trip owner can invite or remove trip mates.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5">
          <label className="text-xs font-black uppercase text-slate-400">
            Friend email
          </label>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="email"
                value={email}
                disabled={!isOwner || submitting}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="friend@example.com"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pl-11 text-sm font-semibold outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={!isOwner || submitting}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus size={18} />
              {submitting ? "Inviting..." : "Invite"}
            </button>
          </div>
        </form>

        {localMessage && (
          <div className="mt-4 flex gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <p>{localMessage}</p>
          </div>
        )}

        {localError && (
          <div className="mt-4 flex gap-3 rounded-2xl bg-rose-100 px-4 py-3 text-sm font-bold text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{localError}</p>
          </div>
        )}

        <div className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-black text-slate-900">
              Current trip mates
            </h3>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
              {collaborators.length} invited
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {collaborators.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 px-4 py-5 text-center text-sm font-semibold text-slate-500">
                No trip mates invited yet.
              </div>
            ) : (
              collaborators.map((user, index) => {
                const userId = getUserId(user);
                const avatarUrl = getAvatarUrl(user);

                return (
                  <div
                    key={userId || index}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-700 text-sm font-black text-white">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={getDisplayName(user)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>{getAvatarText(user)}</span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-900">
                          {getDisplayName(user)}
                        </p>

                        <p className="truncate text-xs font-semibold text-slate-500">
                          {getEmail(user) || "No email shown"}
                        </p>
                      </div>
                    </div>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => handleRemove(userId)}
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
        >
          Done
        </button>
      </div>
    </div>
  );
}

export default InviteTripmatesModal;