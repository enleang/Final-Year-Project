import { useMemo } from "react";

const getUserId = (user) => {
  if (!user) return "";

  return String(user._id || user.id || user);
};

const getDisplayName = (user) => {
  if (!user) return "Unknown User";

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
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
};

const getAvatarUrl = (user) => {
  if (!user || typeof user === "string") return "";

  return user.profileImage || user.avatar || user.photoUrl || "";
};

const getRoleLabel = (index) => {
  if (index === 0) return "Owner";

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const teammateIndex = index - 1;

  if (teammateIndex < alphabet.length) {
    return `Team Mate ${alphabet[teammateIndex]}`;
  }

  return `Team Mate ${teammateIndex + 1}`;
};

const normalizeTripMembers = (trip) => {
  const members = [];
  const seen = new Set();

  const pushUser = (user, role) => {
    if (!user) return;

    const id = getUserId(user);

    if (!id || seen.has(id)) return;

    seen.add(id);

    members.push({
      id,
      user,
      role,
    });
  };

  // Owner always first
  pushUser(trip?.owner, "owner");

  // Collaborators follow array order, meaning invite/join order
  if (Array.isArray(trip?.collaborators)) {
    trip.collaborators.forEach((user) => {
      pushUser(user, "member");
    });
  }

  return members;
};

function TripMembersPanel({ trip }) {
  const orderedMembers = useMemo(() => {
    return normalizeTripMembers(trip);
  }, [trip]);

  return (
    <section className="mb-6 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">
            Trip Mates
          </p>

          <h2 className="mt-1 text-xl font-black text-slate-900">
            Travel team
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Owner first, then teammates by invite order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex -space-x-3">
            {orderedMembers.slice(0, 5).map((member, index) => {
              const avatarUrl = getAvatarUrl(member.user);

              return (
                <div
                  key={member.id}
                  title={`${getRoleLabel(index)} · ${getDisplayName(
                    member.user
                  )}`}
                  className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-4 border-white text-sm font-black text-white shadow-sm ${
                    index === 0 ? "bg-teal-700" : "bg-slate-700"
                  }`}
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

          <span className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-black text-slate-700">
            {orderedMembers.length} member(s)
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {orderedMembers.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-500">
            No trip members found.
          </div>
        ) : (
          orderedMembers.map((member, index) => {
            const avatarUrl = getAvatarUrl(member.user);
            const isOwner = index === 0;

            return (
              <article
                key={member.id}
                className={`rounded-3xl border p-4 ${
                  isOwner
                    ? "border-teal-200 bg-teal-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-black text-white shadow-sm ${
                      isOwner ? "bg-teal-700" : "bg-slate-700"
                    }`}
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

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-black text-slate-900">
                        {getDisplayName(member.user)}
                      </p>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                          isOwner
                            ? "bg-teal-700 text-white"
                            : "bg-white text-slate-600"
                        }`}
                      >
                        {getRoleLabel(index)}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs font-semibold text-slate-500">
                      {getEmail(member.user) || "No email shown"}
                    </p>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default TripMembersPanel;