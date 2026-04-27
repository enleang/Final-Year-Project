import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import api from "../services/api";
import ItineraryMap from "../components/ItineraryMap";

const emptyCustomPlace = {
  name: "",
  address: "",
  notes: "",
};

const formatFullDate = (value) => {
  if (!value) return "Unscheduled";

  return new Date(value).toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const shouldShowDescription = (description) => {
  return (
    description &&
    description !== "User added custom place" &&
    description !== "Custom place"
  );
};

function SortableTripPlaceCard({ place, index, dayColor, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: place._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-3xl bg-slate-50 p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <button
            {...attributes}
            {...listeners}
            className="mt-2 cursor-grab text-slate-400 active:cursor-grabbing hover:text-slate-700"
            title="Drag to reorder"
          >
            ⋮⋮
          </button>

          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
            style={{ backgroundColor: dayColor }}
          >
            {index + 1}
          </div>

          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900">{place.name}</h3>

            <p className="mt-1 text-sm text-slate-500">
              {place.locationName || "No address provided"}
            </p>

            {shouldShowDescription(place.description) && (
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                {place.description}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => onRemove(place._id)}
          className="shrink-0 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

function TripDetail() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(true);

  const [editingTrip, setEditingTrip] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    destination: "",
    startDate: "",
    endDate: "",
  });

  const [customForms, setCustomForms] = useState({});
  const [addressResults, setAddressResults] = useState({});
  const [selectedAddresses, setSelectedAddresses] = useState({});
  const [searchingSectionId, setSearchingSectionId] = useState("");
  const [addingSectionId, setAddingSectionId] = useState("");

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const token = localStorage.getItem("token");
  const sensors = useSensors(useSensor(PointerSensor));

  const tripDays = trip?.days || [];

  const allPlaces = useMemo(() => {
    if (!trip) return [];

    const unscheduled =
      trip.unscheduledPlaces?.map((place, index) => ({
        ...place,
        dayColor: "#64748b",
        stopNumber: index + 1,
        dayLabel: "Unscheduled",
      })) || [];

    const dayPlaces = (trip.days || []).flatMap((day, dayIndex) =>
      (day.places || []).map((place, placeIndex) => ({
        ...place,
        dayColor: day.color,
        stopNumber: placeIndex + 1,
        dayLabel: `Day ${dayIndex + 1}`,
      }))
    );

    return [...unscheduled, ...dayPlaces];
  }, [trip]);

  useEffect(() => {
    const fetchTrip = async () => {
      if (!token) {
        setMessage("Please login first.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await api.get(`/trips/${tripId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const fetchedTrip = res.data;

        setTrip(fetchedTrip);

        setEditForm({
          title: fetchedTrip.title || "",
          destination: fetchedTrip.destination || "",
          startDate: fetchedTrip.startDate?.slice(0, 10) || "",
          endDate: fetchedTrip.endDate?.slice(0, 10) || "",
        });
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load trip.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId, token]);

  const updateCustomForm = (sectionId, field, value) => {
    setCustomForms((prev) => ({
      ...prev,
      [sectionId]: {
        ...(prev[sectionId] || emptyCustomPlace),
        [field]: value,
      },
    }));
  };

  const handleAddressSearch = async (sectionId, value) => {
    updateCustomForm(sectionId, "address", value);

    setSelectedAddresses((prev) => ({
      ...prev,
      [sectionId]: null,
    }));

    if (value.trim().length < 3) {
      setAddressResults((prev) => ({
        ...prev,
        [sectionId]: [],
      }));
      return;
    }

    try {
      setSearchingSectionId(sectionId);

      const res = await api.get(
        `/geocode/search?address=${encodeURIComponent(value)}`
      );

      setAddressResults((prev) => ({
        ...prev,
        [sectionId]: res.data.results || [],
      }));
    } catch {
      setAddressResults((prev) => ({
        ...prev,
        [sectionId]: [],
      }));
    } finally {
      setSearchingSectionId("");
    }
  };

  const handleSelectAddress = (sectionId, result) => {
    setSelectedAddresses((prev) => ({
      ...prev,
      [sectionId]: result,
    }));

    setCustomForms((prev) => ({
      ...prev,
      [sectionId]: {
        ...(prev[sectionId] || emptyCustomPlace),
        name:
          prev[sectionId]?.name ||
          result.name ||
          result.displayName?.split(",")[0] ||
          "",
        address: result.displayName,
      },
    }));

    setAddressResults((prev) => ({
      ...prev,
      [sectionId]: [],
    }));
  };

  const handleAddCustomPlace = async (e, dayId = null) => {
    e.preventDefault();

    const sectionId = dayId || "unscheduled";
    const form = customForms[sectionId] || emptyCustomPlace;
    const selectedAddress = selectedAddresses[sectionId];

    const finalAddress = form.address?.trim();
    const finalName =
      form.name?.trim() ||
      selectedAddress?.name ||
      selectedAddress?.displayName?.split(",")[0] ||
      finalAddress?.split(",")[0];

    if (!finalAddress) {
      setMessage("Please enter an address.");
      return;
    }

    if (!finalName) {
      setMessage("Please enter a place name.");
      return;
    }

    try {
      setAddingSectionId(sectionId);

      const payload = {
        dayId,
        name: finalName,
        address: finalAddress,
        notes: form.notes,
        lat: selectedAddress?.lat,
        lng: selectedAddress?.lng,
        displayName: selectedAddress?.displayName,
      };

      const res = await api.post(`/trips/${tripId}/custom-place`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrip(res.data.trip);

      setCustomForms((prev) => ({
        ...prev,
        [sectionId]: emptyCustomPlace,
      }));

      setSelectedAddresses((prev) => ({
        ...prev,
        [sectionId]: null,
      }));

      setAddressResults((prev) => ({
        ...prev,
        [sectionId]: [],
      }));

      setMessage("Place added.");
    } catch (error) {
      console.error("Add place error:", error.response?.data || error.message);
      setMessage(error.response?.data?.message || "Failed to add place.");
    } finally {
      setAddingSectionId("");
    }
  };

  const handleRemovePlace = async (placeId, dayId = null) => {
    try {
      const res = await api.delete(`/trips/${tripId}/remove-place`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: {
          placeId,
          dayId,
        },
      });

      setTrip(res.data.trip);
      setMessage("Place removed.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to remove place.");
    }
  };

  const handleDragEnd = async (event, dayId) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const currentDay = trip.days.find((day) => day._id === dayId);
    if (!currentDay) return;

    const oldIndex = currentDay.places.findIndex(
      (place) => place._id === active.id
    );
    const newIndex = currentDay.places.findIndex(
      (place) => place._id === over.id
    );

    const reorderedPlaces = arrayMove(currentDay.places, oldIndex, newIndex);

    const updatedTrip = {
      ...trip,
      days: trip.days.map((day) =>
        day._id === dayId ? { ...day, places: reorderedPlaces } : day
      ),
    };

    setTrip(updatedTrip);

    try {
      const res = await api.put(
        `/trips/${tripId}/reorder`,
        {
          dayId,
          placeIds: reorderedPlaces.map((place) => place._id),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(res.data.trip);
      setMessage("Trip order updated.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to reorder places.");
    }
  };

  const handleUpdateTrip = async (e) => {
    e.preventDefault();

    if (!editForm.title) {
      setMessage("Trip title is required.");
      return;
    }

    try {
      const res = await api.put(`/trips/${tripId}`, editForm, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrip(res.data.trip);
      setEditingTrip(false);
      setMessage("Trip updated.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update trip.");
    }
  };

  const handleInviteCollaborator = async (e) => {
  e.preventDefault();

  if (!inviteEmail.trim()) {
    setMessage("Please enter your friend's email.");
    return;
  }

  try {
    setInviting(true);

    const res = await api.post(
      `/trips/${tripId}/invite`,
      {
        email: inviteEmail.trim(),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setTrip(res.data.trip);
    setInviteEmail("");
    setMessage("Friend invited successfully.");
  } catch (error) {
    setMessage(error.response?.data?.message || "Failed to invite friend.");
  } finally {
    setInviting(false);
  }
};

const handleRemoveCollaborator = async (userId) => {
  try {
    const res = await api.delete(`/trips/${tripId}/collaborators/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setTrip(res.data.trip);
    setMessage("Collaborator removed.");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to remove collaborator."
    );
  }
};

  const renderAddPlaceForm = (sectionId, dayId, color, label) => {
    const form = customForms[sectionId] || emptyCustomPlace;
    const results = addressResults[sectionId] || [];
    const selectedAddress = selectedAddresses[sectionId];

    return (
      <form
        onSubmit={(e) => handleAddCustomPlace(e, dayId)}
        className="relative overflow-visible rounded-3xl border border-slate-200 bg-slate-50 p-4"
      >
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-800">
            Add Place for {label}
          </h3>

          <p className="text-sm text-slate-500">
            Search address or manually type an address. Selecting a result is
            optional.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="text"
            value={form.name}
            onChange={(e) => updateCustomForm(sectionId, "name", e.target.value)}
            placeholder="Place name, optional"
            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          />

          <div className="relative overflow-visible md:col-span-2">
            <input
              type="text"
              value={form.address}
              onChange={(e) => handleAddressSearch(sectionId, e.target.value)}
              placeholder="Search or type address, e.g. Penang Hill"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />

            <span className="absolute left-4 top-3.5 text-slate-400">📍</span>

            {(results.length > 0 || searchingSectionId === sectionId) && (
              <div className="absolute left-0 right-0 top-full z-[9999] mt-2 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
                {searchingSectionId === sectionId && (
                  <div className="px-4 py-3 text-sm text-slate-500">
                    Searching address...
                  </div>
                )}

                {searchingSectionId !== sectionId &&
                  results.map((result) => (
                    <button
                      type="button"
                      key={result.placeId || result.displayName}
                      onClick={() => handleSelectAddress(sectionId, result)}
                      className="flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50"
                    >
                      <span className="mt-1 text-slate-500">📍</span>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {result.name || result.displayName}
                        </p>

                        <p className="text-xs text-slate-500">
                          {result.displayName}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        <textarea
          value={form.notes}
          onChange={(e) => updateCustomForm(sectionId, "notes", e.target.value)}
          placeholder="Notes, opening hours, ticket info..."
          rows="2"
          className="mt-3 w-full resize-none rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
        />

        {selectedAddress && (
          <div className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm text-slate-700">
            Selected:{" "}
            <span className="font-semibold">
              {selectedAddress.displayName}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={addingSectionId === sectionId || !form.address?.trim()}
          className="mt-4 w-full rounded-2xl px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          style={{ backgroundColor: color }}
        >
          {addingSectionId === sectionId ? "Adding..." : "Add Place"}
        </button>
      </form>
    );
  };

  const handleOptimizeDay = async (dayId) => {
  try {
    const res = await api.put(
      `/trips/${tripId}/optimize-day`,
      { dayId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setTrip(res.data.trip);
    setMessage("Route optimized for this day.");
  } catch (error) {
    setMessage(error.response?.data?.message || "Failed to optimize route.");
  }
};

const routeGroups = useMemo(() => {
  if (!trip) return [];

  return (trip.days || [])
    .filter((day) => (day.places || []).length >= 2)
    .map((day, dayIndex) => ({
      label: `Day ${dayIndex + 1}`,
      color: day.color,
      places: day.places.map((place, placeIndex) => ({
        ...place,
        dayColor: day.color,
        stopNumber: placeIndex + 1,
        dayLabel: `Day ${dayIndex + 1}`,
      })),
    }));
}, [trip]);

  if (loading) {
    return <p className="py-10 text-center">Loading trip...</p>;
  }

  if (!trip) {
    return <p className="py-10 text-center text-red-600">Trip not found.</p>;
  }

  return (
    <div className="mx-auto max-w-7xl py-8">
      <div className="mb-6 rounded-3xl bg-gradient-to-r from-slate-900 via-teal-900 to-sky-900 p-6 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-200">
              Multi-Day Trip
            </p>

            <h1 className="text-4xl font-bold">{trip.title}</h1>

            <p className="mt-2 text-slate-200">
              {trip.destination}
              {trip.startDate && trip.endDate
                ? ` • ${formatFullDate(trip.startDate)} - ${formatFullDate(
                    trip.endDate
                  )}`
                : " • Dates not set"}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowMap((prev) => !prev)}
              className="rounded-2xl bg-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/30"
            >
              {showMap ? "Hide Map" : "Show Map"}
            </button>

            <button
              onClick={() => setEditingTrip((prev) => !prev)}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              {editingTrip ? "Cancel" : "Edit Trip"}
            </button>
          </div>
        </div>

        {editingTrip && (
          <form
            onSubmit={handleUpdateTrip}
            className="mt-5 grid gap-3 rounded-3xl bg-white/10 p-4 backdrop-blur md:grid-cols-5"
          >
            <input
              type="text"
              value={editForm.title}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Trip title"
              className="rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-900 outline-none md:col-span-2"
            />

            <input
              type="text"
              value={editForm.destination}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  destination: e.target.value,
                }))
              }
              placeholder="Destination"
              className="rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
            />

            <input
              type="date"
              value={editForm.startDate}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  startDate: e.target.value,
                }))
              }
              className="rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
            />

            <input
              type="date"
              value={editForm.endDate}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  endDate: e.target.value,
                }))
              }
              className="rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
            />

            <button
              type="submit"
              className="rounded-2xl bg-teal-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-300 md:col-span-5"
            >
              Save Trip Details
            </button>
          </form>
        )}
      </div>

        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Collaborators</h2>
              <p className="text-sm text-slate-500">
                Invite registered users to plan this trip together.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleInviteCollaborator}
            className="mb-4 grid gap-3 md:grid-cols-[1fr,auto]"
          >
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Friend's registered email"
              className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />

            <button
              type="submit"
              disabled={inviting || !inviteEmail.trim()}
              className="rounded-2xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              {inviting ? "Inviting..." : "Invite Friend"}
            </button>
          </form>

          {trip.collaborators?.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {trip.collaborators.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 rounded-full bg-slate-100 px-4 py-2 text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-800">
                      {user.name || user.email}
                    </span>
                    <span className="ml-2 text-slate-500">{user.email}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCollaborator(user._id)}
                    className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No collaborators invited yet.
            </p>
          )}
        </div>

      {message && (
        <div className="mb-5 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
          {message}
        </div>
      )}

      <div className="relative">
        {/* Left Map Drawer */}
        <aside
          className={`fixed left-0 top-0 z-[9999] h-screen w-[360px] transform bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
            showMap ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="relative flex h-full flex-col">
            {/* Drawer Header */}
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-800">Trip Map</h2>
              <p className="text-xs text-slate-500">
                View your stops while editing
              </p>
            </div>

            {/* Middle-right close button */}
            <button
              onClick={() => setShowMap(false)}
              className="absolute -right-4 top-1/2 z-[10000] flex h-16 w-8 -translate-y-1/2 items-center justify-center rounded-r-full bg-white text-lg font-bold text-teal-700 shadow-md ring-1 ring-slate-200 hover:bg-teal-50"
              title="Close map"
            >
              {"<"}
            </button>

            {/* Map Body */}
            <div className="flex-1 overflow-hidden p-3">
              {allPlaces.length > 0 ? (
                <div className="h-full w-full">
                  <ItineraryMap places={allPlaces} routeGroups={routeGroups} />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-3xl bg-slate-50 p-10 text-center">
                  <div>
                    <p className="font-semibold text-slate-700">
                      No places added yet.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Add places to show them on the map.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Middle-left open button when drawer is closed */}
        {!showMap && (
          <button
            onClick={() => setShowMap(true)}
            className="fixed left-0 top-1/2 z-[9999] flex h-16 w-8 -translate-y-1/2 items-center justify-center rounded-r-full bg-white text-lg font-bold text-teal-700 shadow-md ring-1 ring-slate-200 hover:bg-teal-50"
            title="Open map"
          >
            {">"}
          </button>
        )}

        {/* Itinerary content moves right when map opens */}
        <div
          className={`transition-all duration-300 ease-in-out ${
            showMap ? "lg:ml-[370px]" : "lg:ml-0"
          }`}
        >
          <div className="space-y-8">
            {trip.unscheduledPlaces?.length > 0 && (
              <section className="overflow-visible rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 rounded-t-3xl bg-slate-600 px-5 py-4 text-white md:flex-row md:items-center">
                  <div>
                    <p className="text-sm font-semibold opacity-90">
                      Unscheduled
                    </p>

                    <h2 className="text-2xl font-bold">Unscheduled Places</h2>
                  </div>

                  <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                    {trip.unscheduledPlaces.length} place(s)
                  </span>
                </div>
              </section>
            )}

            {tripDays.length === 0 && (
              <section className="overflow-visible rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                {renderAddPlaceForm(
                  "unscheduled",
                  null,
                  "#64748b",
                  "Unscheduled Places"
                )}
              </section>
            )}

            {tripDays.map((day, dayIndex) => {
              const dayPlaces = day.places || [];

              return (
                <section
                  key={day._id}
                  className="overflow-visible rounded-3xl border border-slate-200 bg-white shadow-sm"
                >
                  <div
                    className="flex flex-col justify-between gap-3 rounded-t-3xl px-5 py-4 text-white md:flex-row md:items-center"
                    style={{ backgroundColor: day.color }}
                  >
                    <div>
                      <p className="text-sm font-semibold opacity-90">
                        Day {dayIndex + 1}
                      </p>

                      <h2 className="text-2xl font-bold">
                        {formatFullDate(day.date)}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={dayPlaces.length < 2}
                        onClick={() => handleOptimizeDay(day._id)}
                        className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Optimize route
                      </button>

                      <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                        {dayPlaces.length} place(s)
                      </span>
                    </div>
                  </div>

                  <div className="overflow-visible p-5">
                    {dayPlaces.length === 0 ? (
                      <div className="mb-5 rounded-3xl bg-slate-50 p-8 text-center">
                        <p className="font-semibold text-slate-700">
                          No places added for this date yet.
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Search an address below and add your first stop.
                        </p>
                      </div>
                    ) : (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={(event) => handleDragEnd(event, day._id)}
                      >
                        <SortableContext
                          items={dayPlaces.map((place) => place._id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="mb-6 space-y-4">
                            {dayPlaces.map((place, placeIndex) => (
                              <SortableTripPlaceCard
                                key={place._id}
                                place={place}
                                index={placeIndex}
                                dayColor={day.color}
                                onRemove={(placeId) =>
                                  handleRemovePlace(placeId, day._id)
                                }
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    )}

                    {renderAddPlaceForm(
                      day._id,
                      day._id,
                      day.color,
                      `Day ${dayIndex + 1}`
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripDetail;