import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Plus,
  Save,
  X,
} from "lucide-react";
import api from "../../services/api";

const getDateInputValue = (value) => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

const formatDate = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function SaveToTripDropdown({ placeId, buttonLabel = "Save" }) {
  const [open, setOpen] = useState(false);
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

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

  const fetchTrips = async () => {
    if (!token || isGuest) {
      setMessage("Please login to save this place.");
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
      setMessage(error.response?.data?.message || "Failed to load your trips.");
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchTrips();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const closeDropdown = () => {
    setOpen(false);
    setSelectedTrip(null);
    setShowCreateForm(false);
    setMessage("");
  };

  const addPlaceToTrip = async (tripId, dayId = null) => {
    if (!token || isGuest) {
      setMessage("Please login to save this place.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await api.post(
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

      setMessage("Saved to trip.");
      setTimeout(() => {
        closeDropdown();
      }, 800);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save place.");
    } finally {
      setSaving(false);
    }
  };

  const createTripAndSave = async (e) => {
    e.preventDefault();

    if (!newTripTitle.trim()) {
      setMessage("Trip name is required.");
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
          destination: "Malaysia",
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
        setMessage("Trip created, but could not save place.");
        return;
      }

      await api.post(
        `/trips/${createdTrip._id}/places`,
        {
          placeId,
          dayId: createdTrip.days?.[0]?._id || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("New trip created and place saved.");
      setNewTripTitle("");
      setNewTripStartDate("");
      setNewTripEndDate("");

      setTimeout(() => {
        closeDropdown();
      }, 900);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create trip.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white shadow-sm hover:bg-slate-800"
      >
        <Save size={17} />
        {buttonLabel}
        <ChevronDown size={16} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-full z-[9999] mt-3 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-black text-slate-900">Save to trip</p>
              <p className="text-xs font-semibold text-slate-400">
                Choose a plan or create a new one
              </p>
            </div>

            <button
              type="button"
              onClick={closeDropdown}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={17} />
            </button>
          </div>

          <div className="max-h-[430px] overflow-y-auto p-3">
            {message && (
              <div
                className={`mb-3 flex gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                  message.toLowerCase().includes("saved") ||
                  message.toLowerCase().includes("created")
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {message.toLowerCase().includes("saved") ||
                message.toLowerCase().includes("created") ? (
                  <CheckCircle2 size={15} />
                ) : null}
                <span>{message}</span>
              </div>
            )}

            {!showCreateForm && !selectedTrip && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(true);
                    setSelectedTrip(null);
                    setMessage("");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-black text-slate-800 hover:bg-slate-50"
                >
                  <Plus size={20} />
                  Create a new plan
                </button>

                <div className="my-2 border-t border-slate-100" />

                {loadingTrips ? (
                  <div className="flex items-center gap-2 px-3 py-4 text-sm font-semibold text-slate-500">
                    <Loader2 size={17} className="animate-spin" />
                    Loading trips...
                  </div>
                ) : sortedTrips.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-3 py-4 text-sm font-semibold text-slate-500">
                    No trips yet. Create a new plan first.
                  </div>
                ) : (
                  sortedTrips.map((trip) => (
                    <button
                      type="button"
                      key={trip._id}
                      onClick={() => {
                        setSelectedTrip(trip);
                        setShowCreateForm(false);
                        setMessage("");
                      }}
                      className="w-full rounded-xl px-3 py-3 text-left hover:bg-slate-50"
                    >
                      <p className="text-sm font-bold text-slate-800">
                        {trip.title}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {trip.startDate
                          ? `${formatDate(trip.startDate)} - ${formatDate(
                              trip.endDate
                            )}`
                          : "No date set"}
                      </p>
                    </button>
                  ))
                )}
              </>
            )}

            {selectedTrip && (
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedTrip(null)}
                  className="mb-3 text-xs font-black text-teal-700 hover:text-teal-900"
                >
                  ← Back to trips
                </button>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-sm font-black text-slate-900">
                    {selectedTrip.title}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-400">
                    Select where to add this stop.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => addPlaceToTrip(selectedTrip._id, null)}
                  className="mt-3 flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  Unscheduled
                  {saving && <Loader2 size={16} className="animate-spin" />}
                </button>

                {(selectedTrip.days || []).map((day, index) => (
                  <button
                    type="button"
                    key={day._id}
                    disabled={saving}
                    onClick={() => addPlaceToTrip(selectedTrip._id, day._id)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <span>
                      Day {index + 1}
                      <span className="ml-2 text-xs font-semibold text-slate-400">
                        {day.date ? formatDate(day.date) : ""}
                      </span>
                    </span>
                    {saving && <Loader2 size={16} className="animate-spin" />}
                  </button>
                ))}
              </div>
            )}

            {showCreateForm && (
              <form onSubmit={createTripAndSave}>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="mb-3 text-xs font-black text-teal-700 hover:text-teal-900"
                >
                  ← Back to trips
                </button>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-black uppercase text-slate-400">
                      Trip name
                    </label>
                    <input
                      type="text"
                      value={newTripTitle}
                      onChange={(e) => setNewTripTitle(e.target.value)}
                      placeholder="e.g. Trip to Penang"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        Start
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
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold outline-none focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        End
                      </label>
                      <input
                        type="date"
                        value={newTripEndDate}
                        min={newTripStartDate || undefined}
                        onChange={(e) => setNewTripEndDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <CalendarDays size={17} />
                    )}
                    Create and Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SaveToTripDropdown;