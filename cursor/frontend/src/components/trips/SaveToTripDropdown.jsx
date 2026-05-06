import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  ChevronLeft,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import api from "../../services/api";

const MENU_WIDTH = 320;

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function SaveToTripDropdown({ placeId, onSaved }) {
  const buttonRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({
    top: 0,
    left: 0,
  });

  const [loadingTrips, setLoadingTrips] = useState(false);
  const [saving, setSaving] = useState(false);
  const [trips, setTrips] = useState([]);
  const [message, setMessage] = useState("");

  const [view, setView] = useState("list");
  const [selectedTrip, setSelectedTrip] = useState(null);

  const [newTripTitle, setNewTripTitle] = useState("");
  const [newTripStartDate, setNewTripStartDate] = useState("");
  const [newTripEndDate, setNewTripEndDate] = useState("");

  const token = localStorage.getItem("token");
  const isGuest = localStorage.getItem("guest") === "true";

  const sortedTrips = useMemo(() => {
    return [...trips].sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [trips]);

  const resetState = () => {
    setView("list");
    setSelectedTrip(null);
    setMessage("");
    setNewTripTitle("");
    setNewTripStartDate("");
    setNewTripEndDate("");
  };

  const closeDropdown = () => {
    setOpen(false);
    resetState();
  };

  const updatePosition = () => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();

    const approximateMenuHeight =
      view === "create" ? 360 : view === "days" ? 320 : 340;

    let left = rect.right - MENU_WIDTH;
    left = Math.max(12, Math.min(left, window.innerWidth - MENU_WIDTH - 12));

    let top = rect.bottom + 12;

    if (top + approximateMenuHeight > window.innerHeight - 12) {
      top = Math.max(12, rect.top - approximateMenuHeight - 12);
    }

    setMenuStyle({
      top,
      left,
    });
  };

  const fetchTrips = async () => {
    if (!token || isGuest) {
      setMessage("Please login first to save places into a trip.");
      return;
    }

    try {
      setLoadingTrips(true);
      setMessage("");

      const res = await api.get("/trips", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load trips.");
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchTrips();
      updatePosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleResize = () => updatePosition();
    const handleScroll = () => updatePosition();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeDropdown();
      }
    };

    const handleClickOutside = (e) => {
      if (!buttonRef.current) return;

      const menuElement = document.getElementById(`save-trip-menu-${placeId}`);
      const clickedButton = buttonRef.current.contains(e.target);
      const clickedMenu = menuElement?.contains(e.target);

      if (!clickedButton && !clickedMenu) {
        closeDropdown();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, view, selectedTrip]);

  const handleSaveToTrip = async (tripId, dayId) => {
    if (!token || isGuest) {
      setMessage("Please login first to save places into a trip.");
      return;
    }

    if (!dayId) {
      setMessage("Please select a day before saving this place.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const res = await api.post(
        `/trips/${tripId}/places`,
        {
          placeId,
          dayId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.trip) {
        setTrips((prev) =>
          prev.map((t) =>
            String(t._id) === String(tripId) ? res.data.trip : t
          )
        );

        if (selectedTrip && String(selectedTrip._id) === String(tripId)) {
          setSelectedTrip(res.data.trip);
        }
      }

      setMessage("Place saved to trip successfully.");

      if (typeof onSaved === "function") {
        onSaved();
      }

      setTimeout(() => {
        closeDropdown();
      }, 700);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save place.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTripAndSave = async (e) => {
    e.preventDefault();

    if (!newTripTitle.trim()) {
      setMessage("Trip title is required.");
      return;
    }

    if (
      newTripStartDate &&
      newTripEndDate &&
      new Date(newTripStartDate) > new Date(newTripEndDate)
    ) {
      setMessage("End date cannot be earlier than start date.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const createRes = await api.post(
        "/trips",
        {
          title: newTripTitle.trim(),
          startDate: newTripStartDate || null,
          endDate: newTripEndDate || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const createdTrip = createRes.data?.trip;

      if (!createdTrip?._id) {
        setMessage("Trip created, but failed to save place.");
        setSaving(false);
        return;
      }

      const firstDayId = createdTrip.days?.[0]?._id;

      if (!firstDayId) {
        setMessage("Trip created, but it has no day. Please add trip dates.");
        setSaving(false);
        return;
      }

      await api.post(
        `/trips/${createdTrip._id}/places`,
        {
          placeId,
          dayId: firstDayId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("New trip created and place saved.");

      if (typeof onSaved === "function") {
        onSaved();
      }

      setTimeout(() => {
        closeDropdown();
      }, 800);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create trip.");
    } finally {
      setSaving(false);
    }
  };

  const renderTitle = () => {
    if (view === "create") return "Create a new plan";
    if (view === "days") return selectedTrip?.title || "Select a day";
    return "Save to trip";
  };

  const renderTripDate = (trip) => {
    if (!trip.startDate && !trip.endDate) return "No date set";

    if (trip.startDate && trip.endDate) {
      return `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;
    }

    return formatDate(trip.startDate || trip.endDate);
  };

  const selectableTrips = sortedTrips.filter((trip) => {
    return Array.isArray(trip.days) && trip.days.length > 0;
  });

  const dropdown = open
    ? createPortal(
        <div
          id={`save-trip-menu-${placeId}`}
          className="fixed z-[99999] w-[320px] rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl"
          style={{
            top: `${menuStyle.top}px`,
            left: `${menuStyle.left}px`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div className="min-w-0">
              <p className="truncate text-base font-black text-slate-900">
                {renderTitle()}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Select a trip day to save this place
              </p>
            </div>

            <button
              type="button"
              onClick={closeDropdown}
              className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="max-h-[380px] overflow-y-auto p-3">
            {message && (
              <div
                className={`mb-3 rounded-2xl px-3 py-3 text-sm font-semibold ${
                  message.toLowerCase().includes("saved") ||
                  message.toLowerCase().includes("created")
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {message}
              </div>
            )}

            {view === "list" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setView("create");
                    setMessage("");
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  <Plus size={18} />
                  Create a new plan
                </button>

                <div className="my-2 border-t border-slate-100" />

                {loadingTrips ? (
                  <div className="flex items-center gap-2 px-3 py-4 text-sm font-semibold text-slate-500">
                    <Loader2 size={16} className="animate-spin" />
                    Loading trips...
                  </div>
                ) : sortedTrips.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 px-3 py-4 text-sm font-semibold text-slate-500">
                    No trips yet. Create one first.
                  </div>
                ) : selectableTrips.length === 0 ? (
                  <div className="rounded-2xl bg-amber-50 px-3 py-4 text-sm font-semibold text-amber-700">
                    Your existing trips have no dates/days. Create a new plan
                    with dates or edit your trip dates first.
                  </div>
                ) : (
                  selectableTrips.map((trip) => (
                    <button
                      key={trip._id}
                      type="button"
                      onClick={() => {
                        setSelectedTrip(trip);
                        setView("days");
                        setMessage("");
                      }}
                      className="w-full rounded-2xl px-3 py-3 text-left transition hover:bg-slate-50"
                    >
                      <p className="line-clamp-1 text-base font-bold text-slate-800">
                        {trip.title}
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-400">
                        {renderTripDate(trip)}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-teal-700">
                        {trip.days?.length || 0} day(s)
                      </p>
                    </button>
                  ))
                )}
              </>
            )}

            {view === "days" && selectedTrip && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setView("list");
                    setSelectedTrip(null);
                    setMessage("");
                  }}
                  className="mb-2 inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-black text-teal-700 hover:bg-teal-50"
                >
                  <ChevronLeft size={14} />
                  Back
                </button>

                <div className="space-y-1">
                  {(selectedTrip.days || []).map((day, index) => (
                    <button
                      key={day._id}
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveToTrip(selectedTrip._id, day._id)}
                      className="flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      <div>
                        <p>Day {index + 1}</p>
                        <p className="mt-1 text-xs font-medium text-slate-400">
                          {day.date ? formatDate(day.date) : "No date set"}
                        </p>
                      </div>

                      {saving && <Loader2 size={16} className="animate-spin" />}
                    </button>
                  ))}
                </div>
              </>
            )}

            {view === "create" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setView("list");
                    setMessage("");
                  }}
                  className="mb-2 inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-black text-teal-700 hover:bg-teal-50"
                >
                  <ChevronLeft size={14} />
                  Back
                </button>

                <form onSubmit={handleCreateTripAndSave} className="space-y-3">
                  <div>
                    <label className="text-xs font-black uppercase text-slate-400">
                      Trip name
                    </label>

                    <input
                      type="text"
                      value={newTripTitle}
                      onChange={(e) => setNewTripTitle(e.target.value)}
                      placeholder="e.g. Penang trip"
                      className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        Start date
                      </label>

                      <input
                        type="date"
                        value={newTripStartDate}
                        onChange={(e) => {
                          setNewTripStartDate(e.target.value);

                          if (
                            newTripEndDate &&
                            e.target.value > newTripEndDate
                          ) {
                            setNewTripEndDate(e.target.value);
                          }
                        }}
                        className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        End date
                      </label>

                      <input
                        type="date"
                        value={newTripEndDate}
                        min={newTripStartDate || undefined}
                        onChange={(e) => setNewTripEndDate(e.target.value)}
                        className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <p className="rounded-2xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">
                    The place will be saved to Day 1 after the trip is created.
                  </p>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-black text-white transition hover:bg-teal-700 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <CalendarDays size={17} />
                    )}
                    Create and Save
                  </button>
                </form>
              </>
            )}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-600 text-white shadow-lg ring-4 ring-teal-50 transition hover:bg-teal-700"
        title="Save to trip"
        aria-label="Save to trip"
      >
        <Plus size={22} strokeWidth={2.75} />
      </button>

      {dropdown}
    </>
  );
}

export default SaveToTripDropdown;