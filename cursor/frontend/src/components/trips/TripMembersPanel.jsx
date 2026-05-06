import { useMemo, useState } from "react";

const getDisplayName = (user) => {
  if (!user) return "Unknown User";

  return (
    user.name ||
    user.fullName ||
    user.username ||
    user.email?.split("@")[0] ||
    "Unknown User"
  );
};

const getAvatarText = (user) => {
  const name = getDisplayName(user).trim();

  if (!name) return "?";

  const words = name.split(" ").filter(Boolean);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
};

const getAvatarUrl = (user) => {
  return user?.profileImage || user?.avatar || "";
};

const getMemberLabel = (index) => {
  if (index === 0) return "Owner";

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const teammateIndex = index - 1;

  if (teammateIndex < alphabet.length) {
    return `Team Mate ${alphabet[teammateIndex]}`;
  }

  return `Team Mate ${teammateIndex + 1}`;
};

const formatJoinedDate = (value) => {
  if (!value) return "Join date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Join date not available";
  }

  return `Joined ${date.toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })}`;
};

const normalizeTripMembers = (trip) => {
  const results = [];
  const seen = new Set();

  const pushMember = ({ user, role = "member", joinedAt = null, order = 0 }) => {
    if (!user) return;

    const id = String(user._id || user.id || user.email || Math.random());

    if (seen.has(id)) return;
    seen.add(id);

    results.push({
      id,
      user,
      role,
      joinedAt,
      order,
    });
  };

  // Owner first
  if (trip?.owner) {
    pushMember({
      user: trip.owner,
      role: "owner",
      joinedAt: trip.createdAt || trip.ownerJoinedAt || null,
      order: -1,
    });
  }

  // Preferred structure: members: [{ user, role, joinedAt }]
  if (Array.isArray(trip?.members) && trip.members.length > 0) {
    trip.members.forEach((member, index) => {
      const user = member?.user || member;
      const role = member?.role || "member";

      if (
        trip?.owner?._id &&
        user?._id &&
        String(trip.owner._id) === String(user._id)
      ) {
        return;
      }

      pushMember({
        user,
        role,
        joinedAt: member?.joinedAt || null,
        order: index,
      });
    });
  }

  // Legacy / fallback structure: collaborators: [user]
  if (Array.isArray(trip?.collaborators) && trip.collaborators.length > 0) {
    trip.collaborators.forEach((user, index) => {
      if (
        trip?.owner?._id &&
        user?._id &&
        String(trip.owner._id) === String(user._id)
      ) {
        return;
      }

      pushMember({
        user,
        role: "member",
        joinedAt: null,
        order: 1000 + index,
      });
    });
  }

  return results.sort((a, b) => {
    if (a.role === "owner" && b.role !== "owner") return -1;
    if (b.role === "owner" && a.role !== "owner") return 1;

    if (a.joinedAt && b.joinedAt) {
      return new Date(a.joinedAt) - new Date(b.joinedAt);
    }

    if (a.joinedAt && !b.joinedAt) return -1;
    if (!a.joinedAt && b.joinedAt) return 1;

    return a.order - b.order;
  });
};

function TripMembersPanel({ trip }) {
  const [open, setOpen] = useState(false);

  const orderedMembers = useMemo(() => {
    return normalizeTripMembers(trip);
  }, [trip]);

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex -space-x-3">
          {orderedMembers.slice(0, 4).map((member, index) => {
            const avatarUrl = getAvatarUrl(member.user);

            return (
              <div
                key={member.id}
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-teal-600 text-sm font-black text-white shadow-sm"
                title={`${getMemberLabel(index)} · ${getDisplayName(member.user)}`}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={getDisplayName(member.user)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{getAvatarText(member.user)}</span>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm hover:bg-slate-50"
        >
          {open ? "Hide Trip Mates" : `Trip Mates (${orderedMembers.length})`}
        </button>
      </div>

      {open && (
        <div className="mt-4 rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-teal-700">
                Trip Members
              </p>
              <h3 className="mt-1 text-xl font-black text-slate-900">
                Member order
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Owner first, then teammates by join order.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase text-slate-600">
              {orderedMembers.length} member(s)
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {orderedMembers.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-500">
                No trip members found yet.
              </div>
            ) : (
              orderedMembers.map((member, index) => {
                const avatarUrl = getAvatarUrl(member.user);

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-teal-600 text-sm font-black text-white shadow-sm">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={getDisplayName(member.user)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>{getAvatarText(member.user)}</span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-900">
                          {getDisplayName(member.user)}
                        </p>

                        <p className="truncate text-xs font-semibold text-slate-500">
                          {member.user?.email || "No email"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-xs font-black uppercase ${
                          index === 0 ? "text-teal-700" : "text-slate-700"
                        }`}
                      >
                        {getMemberLabel(index)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {index === 0
                          ? "Trip creator"
                          : formatJoinedDate(member.joinedAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TripMembersPanel;