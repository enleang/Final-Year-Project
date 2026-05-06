import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Edit3,
  MapPin,
  Plane,
  Route,
  Save,
  Users,
  X,
} from "lucide-react";

const formatDate = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const toDateInputValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
};

const getUserId = (user) => {
  if (!user) return "";
  return String(user._id || user.id || user);
};

const getDisplayName = (user) => {
  if (!user) return "User";

  if (typeof user === "string") {
    return "User";
  }

  return (
    user.name ||
    user.fullName ||
    user.username ||
    user.email?.split("@")[0] ||
    "User"
  );
};

const getAvatarUrl = (user) => {
  if (!user || typeof user === "string") return "";
  return user.profileImage || user.avatar || user.photoUrl || "";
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

const normalizeTripMates = (trip, currentUser) => {
  const members = [];
  const seen = new Set();

  const pushUser = (user) => {
    if (!user) return;

    const id = getUserId(user);

    if (!id || seen.has(id)) return;

    seen.add(id);
    members.push(user);
  };

  pushUser(trip?.owner || currentUser);

  if (Array.isArray(trip?.collaborators)) {
    trip.collaborators.forEach((user) => {
      pushUser(user);
    });
  }

  return members;
};

function TripHeroCard({
  trip,
  currentUser,
  isOwner,
  onSaveTrip,
  onOpenInvite,
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(trip?.title || "");
  const [startDate, setStartDate] = useState(toDateInputValue(trip?.startDate));
  const [endDate, setEndDate] = useState(toDateInputValue(trip?.endDate));
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  useEffect(() => {
    setTitle(trip?.title || "");
    setStartDate(toDateInputValue(trip?.startDate));
    setEndDate(toDateInputValue(trip?.endDate));
  }, [trip]);

  const tripMates = useMemo(() => {
    return normalizeTripMates(trip, currentUser);
  }, [trip, currentUser]);

  const totalStops = useMemo(() => {
    return (trip?.days || []).reduce((total, day) => {
      return total + Number(day?.places?.length || 0);
    }, 0);
  }, [trip]);

  const handleCancelEdit = () => {
    setTitle(trip?.title || "");
    setStartDate(toDateInputValue(trip?.startDate));
    setEndDate(toDateInputValue(trip?.endDate));
    setFormMessage("");
    setEditing(false);
  };

  const handleSave = async () => {
    setFormMessage("");

    if (!title.trim()) {
      setFormMessage("Trip name is required.");
      return;
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      setFormMessage("End date cannot be earlier than start date.");
      return;
    }

    if (!onSaveTrip) return;

    try {
      setSaving(true);

      await onSaveTrip({
        title: title.trim(),
        startDate: startDate || null,
        endDate: endDate || null,
        keepItinerary: true,
      });

      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-8 overflow-hidden rounded-[2.5rem] border-[5px] border-teal-900 bg-slate-50 p-8 shadow-sm">
      <div className="flex min-h-[330px] flex-col justify-between gap-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-500">
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-sm font-black uppercase tracking-wide text-teal-700">
                <Plane size={16} strokeWidth={2.5} />
                Trip Planner
              </span>

              {trip?.destination?.trim() && (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={18} />
                  {trip.destination}
                </span>
              )}

              {totalStops > 0 && (
                <span className="inline-flex items-center gap-2">
                  <Route size={18} />
                  {totalStops} stops
                </span>
              )}
            </div>

            {!editing ? (
              <>
                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <h1 className="min-h-[1.25em] break-words text-5xl font-black lowercase tracking-tight text-teal-700 md:text-7xl">
                    {trip?.title?.trim() || ""}
                  </h1>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="rounded-full p-2 text-teal-700 hover:bg-teal-50"
                      title="Edit trip"
                    >
                      <Edit3 size={34} strokeWidth={2.3} />
                    </button>
                  )}
                </div>

                {(trip?.startDate || trip?.endDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isOwner) setEditing(true);
                    }}
                    className="mt-7 inline-flex items-center gap-4 rounded-3xl bg-white px-6 py-4 text-left text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-slate-50"
                    title={isOwner ? "Click to edit trip dates" : "Trip dates"}
                  >
                    <CalendarDays size={24} />

                    <span className="text-lg font-black">
                      {[formatDate(trip?.startDate), formatDate(trip?.endDate)]
                        .filter(Boolean)
                        .join(" – ")}
                    </span>
                  </button>
                )}
              </>
            ) : (
              <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="text-xs font-black uppercase text-slate-400">
                      Trip name
                    </label>

                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Trip name"
                      className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-black uppercase text-slate-400">
                      <CalendarDays size={15} />
                      Start date
                    </label>

                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);

                        if (endDate && e.target.value > endDate) {
                          setEndDate(e.target.value);
                        }
                      }}
                      className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500"
                    />

                    <p className="mt-1 text-xs text-slate-400">
                      Choose from calendar or type YYYY-MM-DD.
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-black uppercase text-slate-400">
                      <CalendarDays size={15} />
                      End date
                    </label>

                    <input
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500"
                    />

                    <p className="mt-1 text-xs text-slate-400">
                      Choose from calendar or type YYYY-MM-DD.
                    </p>
                  </div>
                </div>

                {formMessage && (
                  <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                    {formMessage}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
                  >
                    <X size={18} />
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60"
                  >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save Trip"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <TripMateAvatars tripMates={tripMates} />

          <button
            type="button"
            onClick={() => {
              if (typeof onOpenInvite === "function") {
                onOpenInvite();
              }
            }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-teal-50 hover:text-teal-700"
            title="Invite or manage trip mates"
          >
            <Users size={30} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </section>
  );
}

function TripMateAvatars({ tripMates }) {
  const visibleMates = tripMates.slice(0, 4);
  const extraCount = tripMates.length - visibleMates.length;

  return (
    <div className="flex items-center -space-x-3">
      {visibleMates.map((user, index) => {
        const avatarUrl = getAvatarUrl(user);

        return (
          <div
            key={getUserId(user) || index}
            title={getDisplayName(user)}
            className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-4 border-slate-50 text-sm font-black shadow-sm ${
              index === 0
                ? "bg-teal-700 text-white"
                : "bg-slate-200 text-slate-400"
            }`}
          >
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
        );
      })}

      {extraCount > 0 && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-slate-50 bg-slate-200 text-xs font-black text-slate-500 shadow-sm">
          +{extraCount}
        </div>
      )}
    </div>
  );
}

export default TripHeroCard;