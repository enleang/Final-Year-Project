import { useEffect, useState } from "react";
import { CalendarDays, UsersRound, Check, X, Pencil } from "lucide-react";

function formatDateRange(startDate, endDate) {
  if (!startDate && !endDate) return "Select dates";

  const format = (value) =>
    new Date(value).toLocaleDateString("en-MY", {
      day: "numeric",
      month: "short",
    });

  if (startDate && endDate) return `${format(startDate)} - ${format(endDate)}`;
  if (startDate) return format(startDate);
  return format(endDate);
}

function getInitial(nameOrEmail = "") {
  return nameOrEmail.trim().charAt(0).toUpperCase() || "?";
}

function TripHeroCard({
  trip,
  currentUser,
  isOwner,
  onSaveTrip,
  onOpenInvite,
}) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(trip.title || "");

  const [showDateEditor, setShowDateEditor] = useState(false);
  const [startDate, setStartDate] = useState(trip.startDate?.slice(0, 10) || "");
  const [endDate, setEndDate] = useState(trip.endDate?.slice(0, 10) || "");

  useEffect(() => {
    setTitle(trip.title || "");
    setStartDate(trip.startDate?.slice(0, 10) || "");
    setEndDate(trip.endDate?.slice(0, 10) || "");
  }, [trip]);

  const saveTitle = async () => {
    const cleanedTitle = title.trim();

    if (!cleanedTitle) {
      setTitle(trip.title || "");
      setEditingTitle(false);
      return;
    }

    if (cleanedTitle !== trip.title) {
      await onSaveTrip({
        title: cleanedTitle,
        destination: trip.destination || "Malaysia",
        startDate: trip.startDate?.slice(0, 10) || "",
        endDate: trip.endDate?.slice(0, 10) || "",
      });
    }

    setEditingTitle(false);
  };

  const cancelTitleEdit = () => {
    setTitle(trip.title || "");
    setEditingTitle(false);
  };

  const saveDates = async () => {
    await onSaveTrip({
      title: trip.title,
      destination: trip.destination || "Malaysia",
      startDate,
      endDate,
    });

    setShowDateEditor(false);
  };

  const clearDates = async () => {
    setStartDate("");
    setEndDate("");

    await onSaveTrip({
      title: trip.title,
      destination: trip.destination || "Malaysia",
      startDate: "",
      endDate: "",
    });

    setShowDateEditor(false);
  };

  return (
    <div className="relative mb-6 rounded-[2rem] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {editingTitle ? (
              <div className="flex items-center gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveTitle();
                    if (e.key === "Escape") cancelTitleEdit();
                  }}
                  autoFocus
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-4xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-teal-500"
                />

                <button
                  type="button"
                  onClick={saveTitle}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white hover:bg-teal-800"
                  title="Save title"
                >
                  <Check size={20} />
                </button>

                <button
                  type="button"
                  onClick={cancelTitleEdit}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                  title="Cancel"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => isOwner && setEditingTitle(true)}
                className="group flex max-w-full items-center gap-3 text-left"
                title={isOwner ? "Click to edit trip name" : ""}
              >
                <h1 className="truncate text-4xl font-bold text-slate-900 group-hover:text-teal-700">
                  {trip.title}
                </h1>

                {isOwner && (
                  <Pencil
                    size={22}
                    className="shrink-0 text-slate-400 group-hover:text-teal-700"
                  />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="relative">
            <button
              type="button"
              onClick={() => isOwner && setShowDateEditor((prev) => !prev)}
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              <CalendarDays size={20} />
              <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
            </button>

            {showDateEditor && (
              <div className="absolute left-0 top-full z-[80] mt-3 w-80 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="mb-3 text-sm font-bold text-slate-800">
                  Select trip dates
                </p>

                <div className="grid gap-3">
                  <label className="text-xs font-semibold text-slate-500">
                    Start date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                  />

                  <label className="text-xs font-semibold text-slate-500">
                    End date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                  />

                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={saveDates}
                      className="flex-1 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800"
                    >
                      Save dates
                    </button>

                    <button
                      type="button"
                      onClick={clearDates}
                      className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-700 text-lg font-bold text-white ring-4 ring-teal-100"
              title={currentUser?.email}
            >
              {getInitial(currentUser?.name || currentUser?.email)}
            </div>

            <button
              type="button"
              onClick={onOpenInvite}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              title="Invite tripmates"
            >
              <UsersRound size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripHeroCard;