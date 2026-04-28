import { useState } from "react";
import { Mail, X, UserRoundPlus, Trash2 } from "lucide-react";

function getInitial(nameOrEmail = "") {
  return nameOrEmail.trim().charAt(0).toUpperCase() || "?";
}

function InviteTripmatesModal({
  isOpen,
  onClose,
  collaborators = [],
  isOwner,
  onInvite,
  onRemove,
}) {
  const [email, setEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setInviting(true);
    await onInvite(email.trim());
    setInviting(false);
    setEmail("");
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
              <UserRoundPlus size={24} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">
              Invite tripmates
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Invite registered users by email to plan this trip together.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        {isOwner && (
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-1 items-center gap-3">
                <Mail size={20} className="text-slate-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Friend's registered email"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={inviting || !email.trim()}
                className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {inviting ? "Inviting..." : "Invite"}
              </button>
            </div>
          </form>
        )}

        <div className="border-t border-slate-200 pt-5">
          <h3 className="mb-3 text-sm font-bold text-slate-600">
            Tripmates
          </h3>

          {collaborators.length === 0 ? (
            <p className="text-sm text-slate-500">
              No tripmates invited yet.
            </p>
          ) : (
            <div className="space-y-3">
              {collaborators.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 font-bold text-white">
                      {getInitial(user.name || user.email)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">
                        {user.name || user.email}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => onRemove(user._id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                      title="Remove tripmate"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default InviteTripmatesModal;