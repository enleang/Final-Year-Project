import { useState } from "react";
import {
  CalendarDays,
  UsersRound,
  Check,
  X,
  Pencil,
  MapPin,
  Sparkles,
  Clock3,
} from "lucide-react";

function formatDateRange(startDate, endDate) {
  if (!startDate && !endDate) return "Select trip dates";

  const format = (value) =>
    new Date(value).toLocaleDateString("en-MY", {
      day: "numeric",
      month: "short",
      year: "numeric",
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

  const totalPlaces =
    (trip.unscheduledPlaces?.length || 0) +
    (trip.days || []).reduce(
      (sum, day) => sum + (day.places?.length || 0),
      0
    );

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
        keepItinerary: true,
      });
    }

    setEditingTitle(false);
  };

  const cancelTitleEdit = () => {
    setTitle(trip.title || "");
    setEditingTitle(false);
  };

  const saveDates = async () => {
    const oldStart = trip.startDate?.slice(0, 10) || "";
    const oldEnd = trip.endDate?.slice(0, 10) || "";

    const dateChanged = oldStart !== startDate || oldEnd !== endDate;

    if (!dateChanged) {
      setShowDateEditor(false);
      return;
    }

    const keepItinerary = window.confirm(
      "Do you want to keep your current itinerary?\n\nOK = Keep itinerary and move Day 1 to Day 1, Day 2 to Day 2, etc.\nCancel = Start fresh with empty days."
    );

    await onSaveTrip({
      title: trip.title,
      destination: trip.destination || "Malaysia",
      startDate,
      endDate,
      keepItinerary,
    });

    setShowDateEditor(false);
  };

  const clearDates = async () => {
    const keepItinerary = window.confirm(
      "You are removing the trip dates. Do you want to keep all places as unscheduled places?\n\nOK = Keep places\nCancel = Clear itinerary"
    );

    setStartDate("");
    setEndDate("");

    await onSaveTrip({
      title: trip.title,
      destination: trip.destination || "Malaysia",
      startDate: "",
      endDate: "",
      keepItinerary,
    });

    setShowDateEditor(false);
  };

  return (
    <div className="relative z-[20] mb-6 overflow-visible rounded-[2rem] bg-gradient-to-br from-slate-950 via-teal-900 to-sky-900 p-1 shadow-xl">
      <div className="rounded-[1.85rem] bg-white/95 p-6 backdrop-blur">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-teal-700">
            <Sparkles size={14} />
            Trip planner
          </span>

          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <MapPin size={14} />
            Malaysia
          </span>

          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <Clock3 size={14} />
            {totalPlaces} stop{totalPlaces === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr,auto] lg:items-start">
          <div className="min-w-0">
            {editingTitle ? (
              <div className="flex flex-col gap-3 md:flex-row md:items-start">
                <textarea
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      saveTitle();
                    }

                    if (e.key === "Escape") {
                      cancelTitleEdit();
                    }
                  }}
                  autoFocus
                  rows={2}
                  className="min-h-[110px] w-full resize-none rounded-3xl border border-slate-300 px-5 py-4 text-4xl font-black leading-tight text-slate-950 outline-none focus:ring-2 focus:ring-teal-500 md:text-5xl"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveTitle}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white hover:bg-teal-800"
                    title="Save title"
                  >
                    <Check size={22} />
                  </button>

                  <button
                    type="button"
                    onClick={cancelTitleEdit}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                    title="Cancel"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                    if (!isOwner) return;
                    setTitle(trip.title || "");
                    setEditingTitle(true);
                    }}
                className="group block max-w-full text-left"
                title={isOwner ? "Click to edit trip name" : ""}
              >
                <div className="flex items-start gap-3">
                  <h1 className="break-words text-5xl font-black leading-tight text-slate-950 group-hover:text-teal-700 md:text-6xl">
                    {trip.title}
                  </h1>

                  {isOwner && (
                    <Pencil
                      size={26}
                      className="mt-3 shrink-0 text-slate-400 group-hover:text-teal-700"
                    />
                  )}
                </div>
              </button>
            )}

            <div className="relative mt-6 inline-block">
              <button
                type="button"
                onClick={() => {
                if (!isOwner) return;
                setStartDate(trip.startDate?.slice(0, 10) || "");
                setEndDate(trip.endDate?.slice(0, 10) || "");
                setShowDateEditor((prev) => !prev);
                }}
                className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <CalendarDays size={20} />
                <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
              </button>

              {showDateEditor && (
                <div className="absolute left-0 top-full z-[9999] mt-3 w-80 rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl">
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

                    <p className="text-xs leading-relaxed text-slate-500">
                      Changing dates will ask whether you want to keep your
                      itinerary or start fresh.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-700 text-xl font-black text-white ring-4 ring-teal-100"
              title={currentUser?.email}
            >
              {getInitial(currentUser?.name || currentUser?.email)}
            </div>

            <button
              type="button"
              onClick={onOpenInvite}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              title="Invite tripmates"
            >
              <UsersRound size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripHeroCard;