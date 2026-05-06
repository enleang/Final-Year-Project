import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  MapPinned,
  Plus,
  X,
} from "lucide-react";

import api from "../services/api";
import ItineraryMap from "../components/ItineraryMap";
import TripHeroCard from "../components/TripHeroCard";
import InviteTripmatesModal from "../components/InviteTripmatesModal";
import BookingEntryCard from "../components/bookings/BookingEntryCard";
import TripBookingSummary from "../components/bookings/TripBookingSummary";

const emptyCustomPlace = {
  name: "",
  address: "",
  notes: "",
};

const formatFullDate = (value) => {
  if (!value) return "No date set";

  return new Date(value).toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDateTime = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDisplayName = (user) => {
  if (!user) return "Unknown";

  if (typeof user === "string") {
    return "Unknown";
  }

  return user.name || user.username || user.email?.split("@")[0] || "Unknown";
};

const getStopMeta = (trip, placeId, dayId) => {
  return (trip?.placeMeta || []).find((meta) => {
    return (
      String(meta.place?._id || meta.place) === String(placeId) &&
      String(meta.dayId) === String(dayId)
    );
  });
};

const getStopNotes = (trip, placeId, dayId) => {
  return (trip?.placeNotes || [])
    .filter((item) => {
      return (
        String(item.place?._id || item.place) === String(placeId) &&
        String(item.dayId) === String(dayId)
      );
    })
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
};

function SortableTripPlaceCard({
  place,
  index,
  dayId,
  dayColor,
  stopMeta,
  stopNotes,
  onRemove,
  onSaveNote,
  onDeleteNote,
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: place._id });

  const [showNoteInput, setShowNoteInput] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [editingNoteId, setEditingNoteId] = useState("");
  const [editingNoteText, setEditingNoteText] = useState("");

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      setSavingNote(true);
      await onSaveNote(place._id, dayId, newNote);
      setNewNote("");
      setShowNoteInput(false);
    } finally {
      setSavingNote(false);
    }
  };

  const handleEditNote = async (noteId) => {
    if (!editingNoteText.trim()) return;

    try {
      setSavingNote(true);
      await onSaveNote(place._id, dayId, editingNoteText, noteId);
      setEditingNoteId("");
      setEditingNoteText("");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-3xl bg-slate-50 px-4 py-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="mt-2 cursor-grab text-slate-400 hover:text-slate-700 active:cursor-grabbing"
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

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {place.name}
                </h3>

                {place.locationName?.trim() && (
                  <p className="mt-1 text-sm text-slate-500">
                    {place.locationName}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowNoteInput((prev) => !prev)}
                className="w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700 hover:bg-teal-100"
              >
                + Note
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-slate-400">
              {stopMeta?.addedBy && (
                <span>Added by {getDisplayName(stopMeta.addedBy)}</span>
              )}

              {stopMeta?.addedAt && (
                <span>Added {formatShortDateTime(stopMeta.addedAt)}</span>
              )}
            </div>

            {showNoteInput && (
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Write a short note..."
                  className="min-w-0 flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                />

                <button
                  type="button"
                  onClick={handleAddNote}
                  disabled={savingNote || !newNote.trim()}
                  className="rounded-2xl bg-teal-700 px-4 py-2 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {savingNote ? "Saving" : "Add"}
                </button>
              </div>
            )}

            {stopNotes?.length > 0 ? (
              <div className="mt-3 space-y-2">
                {stopNotes.map((item) => {
                  const isEditing = editingNoteId === item._id;

                  return (
                    <div
                      key={item._id}
                      className="grid gap-2 text-sm md:grid-cols-[1fr_auto]"
                    >
                      {isEditing ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editingNoteText}
                            onChange={(e) =>
                              setEditingNoteText(e.target.value)
                            }
                            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                          />

                          <button
                            type="button"
                            onClick={() => handleEditNote(item._id)}
                            disabled={savingNote || !editingNoteText.trim()}
                            className="rounded-xl bg-teal-700 px-3 py-2 text-xs font-black text-white hover:bg-teal-800 disabled:opacity-50"
                          >
                            Save
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId("");
                              setEditingNoteText("");
                            }}
                            className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-black text-slate-600 hover:bg-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <p className="min-w-0 break-words text-slate-700">
                          {item.note}
                        </p>
                      )}

                      <div className="flex shrink-0 items-center justify-end gap-2 text-xs">
                        {!isEditing && (
                          <>
                            <span className="font-bold text-slate-400">
                              noted by{" "}
                              {getDisplayName(item.updatedBy || item.createdBy)}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteId(item._id);
                                setEditingNoteText(item.note);
                              }}
                              className="font-black text-teal-700 hover:text-teal-900"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteNote(item._id)}
                              className="font-black text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              !showNoteInput && (
                <p className="mt-3 text-sm italic text-slate-400">
                  No note yet.
                </p>
              )
            )}

            {!place.isCustom && place.description && (
              <details className="mt-3 text-sm text-slate-600">
                <summary className="cursor-pointer font-bold text-teal-700">
                  View place details
                </summary>

                <p className="mt-2 leading-6">{place.description}</p>

                <div className="mt-3 grid gap-2 text-xs font-semibold text-slate-500 md:grid-cols-2">
                  {place.openingHours && <p>Hours: {place.openingHours}</p>}
                  {place.phone && <p>Phone: {place.phone}</p>}
                  {place.estimatedCost !== undefined && (
                    <p>Estimated cost: RM {place.estimatedCost}</p>
                  )}
                  {place.category && <p>Category: {place.category}</p>}
                </div>
              </details>
            )}
          </div>
        </div>

        <button
          type="button"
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
  const [showInviteModal, setShowInviteModal] = useState(false);

  const [customForms, setCustomForms] = useState({});
  const [addressResults, setAddressResults] = useState({});
  const [selectedAddresses, setSelectedAddresses] = useState({});
  const [searchingSectionId, setSearchingSectionId] = useState("");
  const [addingSectionId, setAddingSectionId] = useState("");
  const [openAddPlaceSectionId, setOpenAddPlaceSectionId] = useState("");
  const [nearbySuggestions, setNearbySuggestions] = useState({
    dayId: "",
    places: [],
  });

  const [routeSummaries, setRouteSummaries] = useState({});

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const searchTimersRef = useRef({});

  const sensors = useSensors(useSensor(PointerSensor));
  const tripDays = trip?.days || [];

  const currentUserId = String(currentUser?._id || currentUser?.id || "");
  const ownerId = String(
    trip?.owner?._id || trip?.owner?.id || trip?.owner || ""
  );

  const isOwner = Boolean(currentUserId && ownerId && currentUserId === ownerId);

  const fetchTrip = useCallback(async () => {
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

      setTrip(res.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load trip.");
    } finally {
      setLoading(false);
    }
  }, [tripId, token]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  useEffect(() => {
    if (!openAddPlaceSectionId || !trip?.destination?.trim()) {
      setNearbySuggestions({ dayId: "", places: [] });
      return;
    }

    let cancelled = false;
    const state = trip.destination.trim();

    const load = async () => {
      try {
        const res = await api.get(
          `/places?state=${encodeURIComponent(state)}`
        );
        if (cancelled) return;

        const day = (trip.days || []).find(
          (d) => String(d._id) === String(openAddPlaceSectionId)
        );
        const existing = new Set(
          (day?.places || []).map((p) => String(p._id || p))
        );

        const places = (res.data || [])
          .filter((p) => p._id && !existing.has(String(p._id)))
          .slice(0, 10);

        setNearbySuggestions({
          dayId: openAddPlaceSectionId,
          places,
        });
      } catch {
        if (!cancelled) {
          setNearbySuggestions({ dayId: openAddPlaceSectionId, places: [] });
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [openAddPlaceSectionId, trip?.destination, trip?.days, tripId]);

  const allPlaces = useMemo(() => {
    if (!trip) return [];

    return (trip.days || []).flatMap((day, dayIndex) =>
      (day.places || []).map((place, placeIndex) => ({
        ...place,
        dayColor: day.color,
        stopNumber: placeIndex + 1,
        dayLabel: `Day ${dayIndex + 1}`,
      }))
    );
  }, [trip]);

  const routeDashPatterns = ["", "12 8", "4 6", "16 8 2 8", "10 5 2 5"];

  const routeGroups = useMemo(() => {
    if (!trip) return [];

    return (trip.days || [])
      .filter((day) => (day.places || []).length >= 2)
      .map((day, dayIndex) => ({
        id: day._id,
        label: `Day ${dayIndex + 1}`,
        color: day.color,
        dashPattern: routeDashPatterns[dayIndex % routeDashPatterns.length],
        places: day.places.map((place, placeIndex) => ({
          ...place,
          dayColor: day.color,
          stopNumber: placeIndex + 1,
          dayLabel: `Day ${dayIndex + 1}`,
        })),
      }));
  }, [trip]);

  const updateCustomForm = (sectionId, field, value) => {
    setCustomForms((prev) => ({
      ...prev,
      [sectionId]: {
        ...(prev[sectionId] || emptyCustomPlace),
        [field]: value,
      },
    }));
  };

  const handleAddressSearch = (sectionId, value) => {
    updateCustomForm(sectionId, "address", value);

    setSelectedAddresses((prev) => ({
      ...prev,
      [sectionId]: null,
    }));

    if (searchTimersRef.current[sectionId]) {
      clearTimeout(searchTimersRef.current[sectionId]);
    }

    if (value.trim().length < 3) {
      setAddressResults((prev) => ({
        ...prev,
        [sectionId]: [],
      }));
      return;
    }

    searchTimersRef.current[sectionId] = setTimeout(async () => {
      try {
        setSearchingSectionId(sectionId);

        const res = await api.get(
          `/geocode/search?address=${encodeURIComponent(value.trim())}`
        );

        setAddressResults((prev) => ({
          ...prev,
          [sectionId]: res.data.results || [],
        }));

        if (res.data.message) {
          setMessage(res.data.message);
        }
      } catch (error) {
        setAddressResults((prev) => ({
          ...prev,
          [sectionId]: [],
        }));

        setMessage(
          error.response?.data?.message ||
            "Address search is temporarily unavailable."
        );
      } finally {
        setSearchingSectionId("");
      }
    }, 700);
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

  const handleAddCustomPlace = async (e, dayId) => {
    e.preventDefault();

    if (!dayId) {
      setMessage("Please add the place to a trip day.");
      return;
    }

    const sectionId = dayId;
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
      setOpenAddPlaceSectionId("");
    } catch (error) {
      console.error("Add place error:", error.response?.data || error.message);
      setMessage(error.response?.data?.message || "Failed to add place.");
    } finally {
      setAddingSectionId("");
    }
  };

  const handleAddCatalogPlace = async (placeId, dayId) => {
    try {
      setAddingSectionId(dayId);

      const res = await api.post(
        `/trips/${tripId}/places`,
        { placeId, dayId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(res.data.trip);
      setMessage("Place added from catalog.");
      setOpenAddPlaceSectionId("");
      setNearbySuggestions({ dayId: "", places: [] });
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to add suggested place."
      );
    } finally {
      setAddingSectionId("");
    }
  };

  const handleSavePlaceNote = async (placeId, dayId, note, noteId = null) => {
    try {
      const res = await api.put(
        `/trips/${tripId}/place-note`,
        {
          placeId,
          dayId,
          note,
          noteId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(res.data.trip);
      setMessage(noteId ? "Note updated." : "Note added.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save note.");
    }
  };

  const handleDeletePlaceNote = async (noteId) => {
    const confirmed = window.confirm("Delete this note?");

    if (!confirmed) return;

    try {
      const res = await api.delete(`/trips/${tripId}/place-note`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: {
          noteId,
        },
      });

      setTrip(res.data.trip);
      setMessage("Note deleted.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete note.");
    }
  };

  const handleRemovePlace = async (placeId, dayId) => {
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

    const currentDay = trip.days.find(
      (day) => String(day._id) === String(dayId)
    );
    if (!currentDay) return;

    const oldIndex = currentDay.places.findIndex(
      (place) => String(place._id) === String(active.id)
    );
    const newIndex = currentDay.places.findIndex(
      (place) => String(place._id) === String(over.id)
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

  const handleSaveTripDetails = async (payload) => {
    try {
      const res = await api.put(`/trips/${tripId}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrip(res.data.trip);
      setMessage("Trip updated.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update trip.");
    }
  };

  const handleInviteTripmate = async (email) => {
    try {
      const res = await api.post(
        `/trips/${tripId}/invite`,
        { email },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.trip) {
        setTrip(res.data.trip);
      } else {
        await fetchTrip();
      }

      setMessage(res.data?.message || "Friend invited successfully.");
    } catch (error) {
      const finalMessage =
        error.response?.data?.message || "Failed to invite friend.";

      setMessage(finalMessage);
      throw new Error(finalMessage);
    }
  };

  const handleRemoveTripmate = async (userId) => {
    try {
      const res = await api.delete(
        `/trips/${tripId}/collaborators/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.trip) {
        setTrip(res.data.trip);
      } else {
        await fetchTrip();
      }

      setMessage(res.data?.message || "Tripmate removed.");
    } catch (error) {
      const finalMessage =
        error.response?.data?.message || "Failed to remove tripmate.";

      setMessage(finalMessage);
      throw new Error(finalMessage);
    }
  };

  const renderAddPlaceForm = (sectionId, dayId, color, label) => {
    const form = customForms[sectionId] || emptyCustomPlace;
    const results = addressResults[sectionId] || [];
    const selectedAddress = selectedAddresses[sectionId];
    const isOpen = openAddPlaceSectionId === sectionId;

    if (!isOpen) {
      return (
        <button
          type="button"
          onClick={() => setOpenAddPlaceSectionId(sectionId)}
          className="flex w-full items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-5 py-5 text-sm font-black text-slate-600 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
            <Plus size={18} strokeWidth={3} />
          </span>
          Add Place
        </button>
      );
    }

    return (
      <form
        onSubmit={(e) => handleAddCustomPlace(e, dayId)}
        className="relative overflow-visible rounded-3xl border border-slate-200 bg-slate-50 p-4"
      >
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Add Place for {label}
            </h3>

            <p className="text-sm text-slate-500">
              Search address or manually type an address. Selecting a result is
              optional.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpenAddPlaceSectionId("")}
            className="flex w-fit items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
          >
            <X size={16} />
            Hide
          </button>
        </div>

        {nearbySuggestions.dayId === sectionId &&
          nearbySuggestions.places.length > 0 && (
            <div className="mb-4 rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
              <p className="text-xs font-black uppercase text-teal-800">
                Suggested places ({trip?.destination || "same state"})
              </p>
              <p className="mt-1 text-[11px] font-semibold text-teal-700/90">
                From the public catalog — tap to add to this day. You can still
                add a custom address below.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {nearbySuggestions.places.map((p) => (
                  <button
                    key={p._id}
                    type="button"
                    disabled={addingSectionId === dayId}
                    onClick={() => handleAddCatalogPlace(p._id, dayId)}
                    className="max-w-[200px] truncate rounded-xl bg-white px-3 py-2 text-left text-xs font-bold text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-teal-50 disabled:opacity-50"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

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

            <MapPin
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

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
                      <MapPin
                        size={18}
                        className="mt-1 shrink-0 text-slate-500"
                      />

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

        <div className="mt-4 flex flex-col-reverse gap-3 md:flex-row md:justify-end">
          <button
            type="button"
            onClick={() => setOpenAddPlaceSectionId("")}
            className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={addingSectionId === sectionId || !form.address?.trim()}
            className="rounded-2xl px-8 py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ backgroundColor: color }}
          >
            {addingSectionId === sectionId ? "Adding..." : "Add Place"}
          </button>
        </div>
      </form>
    );
  };

  if (loading) {
    return <p className="py-10 text-center">Loading trip...</p>;
  }

  if (!trip) {
    return <p className="py-10 text-center text-red-600">Trip not found.</p>;
  }

  return (
    <div className="mx-auto max-w-7xl py-8">
      <TripHeroCard
        trip={trip}
        currentUser={currentUser}
        isOwner={isOwner}
        onSaveTrip={handleSaveTripDetails}
        onOpenInvite={() => setShowInviteModal(true)}
      />

      <InviteTripmatesModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        collaborators={trip.collaborators || []}
        isOwner={isOwner}
        onInvite={handleInviteTripmate}
        onRemove={handleRemoveTripmate}
      />

      {message && (
        <div className="mb-5 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
          {message}
        </div>
      )}

      {tripDays.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="px-1 text-xs font-black uppercase tracking-wide text-slate-400">
            Jump to day
          </span>
          {tripDays.map((day, i) => (
            <button
              key={day._id}
              type="button"
              onClick={() =>
                document
                  .getElementById(`day-section-${day._id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-black text-teal-800 transition hover:bg-teal-100"
            >
              Day {i + 1}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
        <aside
          className={`fixed left-0 top-0 z-[12000] h-screen w-full max-w-[min(100vw,760px)] transform border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
            showMap ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Trip map</h2>
                <p className="text-xs text-slate-500">
                  Wider panel — per-day routes use distinct colours and dash
                  patterns
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMap(false)}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-100"
                title="Hide map"
              >
                <ChevronLeft size={18} />
                Hide
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden p-3">
              {allPlaces.length > 0 ? (
                <div className="h-full min-h-[min(88vh,900px)] w-full">
                  <ItineraryMap
                    places={allPlaces}
                    routeGroups={routeGroups}
                    onRouteSummariesChange={setRouteSummaries}
                  />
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

        {!showMap && (
          <button
            type="button"
            onClick={() => setShowMap(true)}
            className="fixed left-4 top-1/2 z-[12000] flex -translate-y-1/2 items-center gap-2 rounded-2xl border border-teal-200 bg-white px-4 py-3 text-sm font-black text-teal-800 shadow-xl shadow-teal-900/10 transition hover:bg-teal-50"
            title="Open trip map"
          >
            <MapPinned size={22} strokeWidth={2.25} />
            <span className="hidden sm:inline">Trip map</span>
            <ChevronRight
              size={18}
              className="text-teal-600 sm:hidden"
              strokeWidth={2.5}
            />
          </button>
        )}

        <div
          className={`transition-all duration-300 ease-in-out ${
            showMap ? "lg:ml-[min(770px,50vw)]" : "lg:ml-0"
          }`}
        >
          <div className="space-y-8">
            {tripDays.length === 0 && (
              <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <p className="text-lg font-bold text-slate-800">
                  No trip days yet.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Edit your trip dates above to create day-by-day itinerary
                  sections.
                </p>
              </section>
            )}

            {tripDays.map((day, dayIndex) => {
              const dayPlaces = day.places || [];

              return (
                <section
                  id={`day-section-${day._id}`}
                  key={day._id}
                  className="scroll-mt-24 overflow-visible rounded-3xl border border-slate-200 bg-white shadow-sm"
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

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={dayPlaces.length < 2}
                        onClick={() => handleOptimizeDay(day._id)}
                        className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Optimize route
                      </button>

                      {routeSummaries[day._id] && (
                        <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                          {routeSummaries[day._id].durationText} ·{" "}
                          {routeSummaries[day._id].distanceText}
                        </span>
                      )}

                      <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                        {dayPlaces.length} stop(s)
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
                                dayId={day._id}
                                dayColor={day.color}
                                stopMeta={getStopMeta(
                                  trip,
                                  place._id,
                                  day._id
                                )}
                                stopNotes={getStopNotes(
                                  trip,
                                  place._id,
                                  day._id
                                )}
                                onRemove={(placeId) =>
                                  handleRemovePlace(placeId, day._id)
                                }
                                onSaveNote={handleSavePlaceNote}
                                onDeleteNote={handleDeletePlaceNote}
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

            <BookingEntryCard tripId={tripId} />

            <TripBookingSummary tripId={tripId} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripDetail;