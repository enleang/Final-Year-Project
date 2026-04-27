import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import ItineraryMap from "../components/ItineraryMap";

const emptyCustomPlace = {
  name: "",
  address: "",
  notes: "",
};

const formatFullDate = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function TripDetail() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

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
  const [searchingDayId, setSearchingDayId] = useState("");
  const [addingDayId, setAddingDayId] = useState("");

  const token = localStorage.getItem("token");

  const allPlaces = useMemo(() => {
    if (!trip?.days) return [];

    return trip.days.flatMap((day) =>
      (day.places || []).map((place) => ({
        ...place,
        dayColor: day.color,
      }))
    );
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

  const updateCustomForm = (dayId, field, value) => {
    setCustomForms((prev) => ({
      ...prev,
      [dayId]: {
        ...(prev[dayId] || emptyCustomPlace),
        [field]: value,
      },
    }));
  };

  const handleAddressSearch = async (dayId, value) => {
    updateCustomForm(dayId, "address", value);

    setSelectedAddresses((prev) => ({
      ...prev,
      [dayId]: null,
    }));

    if (value.trim().length < 3) {
      setAddressResults((prev) => ({
        ...prev,
        [dayId]: [],
      }));
      return;
    }

    try {
      setSearchingDayId(dayId);

      const res = await api.get(
        `/geocode/search?address=${encodeURIComponent(value)}`
      );

      setAddressResults((prev) => ({
        ...prev,
        [dayId]: res.data.results || [],
      }));
    } catch {
      setAddressResults((prev) => ({
        ...prev,
        [dayId]: [],
      }));
    } finally {
      setSearchingDayId("");
    }
  };

  const handleSelectAddress = (dayId, result) => {
    setSelectedAddresses((prev) => ({
      ...prev,
      [dayId]: result,
    }));

    setCustomForms((prev) => ({
      ...prev,
      [dayId]: {
        ...(prev[dayId] || emptyCustomPlace),
        name:
          prev[dayId]?.name ||
          result.name ||
          result.displayName?.split(",")[0] ||
          "",
        address: result.displayName,
      },
    }));

    setAddressResults((prev) => ({
      ...prev,
      [dayId]: [],
    }));
  };

  const handleAddCustomPlace = async (e, dayId) => {
    e.preventDefault();

    const form = customForms[dayId] || emptyCustomPlace;
    const selectedAddress = selectedAddresses[dayId];

    if (!form.name || !form.address) {
      setMessage("Please enter place name and address.");
      return;
    }

    if (!selectedAddress) {
      setMessage("Please select an address from the search results.");
      return;
    }

    try {
      setAddingDayId(dayId);

      const payload = {
        name: form.name,
        address: form.address,
        notes: form.notes,
        lat: selectedAddress.lat,
        lng: selectedAddress.lng,
        displayName: selectedAddress.displayName,
      };

      const res = await api.post(
        `/trips/${tripId}/days/${dayId}/custom-place`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(res.data.trip);

      setCustomForms((prev) => ({
        ...prev,
        [dayId]: emptyCustomPlace,
      }));

      setSelectedAddresses((prev) => ({
        ...prev,
        [dayId]: null,
      }));

      setAddressResults((prev) => ({
        ...prev,
        [dayId]: [],
      }));

      setMessage("Place added.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to add place.");
    } finally {
      setAddingDayId("");
    }
  };

  const handleRemovePlace = async (dayId, placeId) => {
    try {
      const res = await api.delete(
        `/trips/${tripId}/days/${dayId}/places/${placeId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(res.data.trip);
      setMessage("Place removed.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to remove place.");
    }
  };

  const handleUpdateTrip = async (e) => {
    e.preventDefault();

    if (!editForm.title || !editForm.startDate || !editForm.endDate) {
      setMessage("Trip title, start date and end date are required.");
      return;
    }

    const start = new Date(editForm.startDate);
    const end = new Date(editForm.endDate);

    if (start > end) {
      setMessage("End date cannot be earlier than start date.");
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
              {trip.destination} • {formatFullDate(trip.startDate)} -{" "}
              {formatFullDate(trip.endDate)}
            </p>
          </div>

          <button
            onClick={() => setEditingTrip((prev) => !prev)}
            className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            {editingTrip ? "Cancel" : "Edit Trip"}
          </button>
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
                setEditForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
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

      {message && (
        <div className="mb-5 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
          {message}
        </div>
      )}

      <div className="mb-6 rounded-3xl bg-white p-4 shadow-sm">
  {allPlaces.length > 0 ? (
    <ItineraryMap places={allPlaces} />
  ) : (
    <div className="rounded-3xl bg-slate-50 p-10 text-center">
      <p className="font-semibold text-slate-700">
        No places added to this trip yet.
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Add a place under one of the trip days below to show it on the map.
      </p>
    </div>
  )}
</div>

      <div className="space-y-8">
        {trip.days.map((day, dayIndex) => {
          const form = customForms[day._id] || emptyCustomPlace;
          const results = addressResults[day._id] || [];
          const selectedAddress = selectedAddresses[day._id];

          return (
            <section
              key={day._id}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div
                className="flex flex-col justify-between gap-3 px-5 py-4 text-white md:flex-row md:items-center"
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

                <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                  {day.places?.length || 0} place(s)
                </span>
              </div>

              <div className="p-5">
                {day.places?.length === 0 ? (
                  <div className="mb-5 rounded-3xl bg-slate-50 p-8 text-center">
                    <p className="font-semibold text-slate-700">
                      No places added for this date yet.
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Search an address below and add your first stop.
                    </p>
                  </div>
                ) : (
                  <div className="mb-6 space-y-4">
                    {day.places.map((place, placeIndex) => (
                      <div
                        key={place._id}
                        className="grid gap-4 rounded-3xl bg-slate-50 p-4 md:grid-cols-[auto,1fr,150px]"
                      >
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white"
                          style={{ backgroundColor: day.color }}
                        >
                          {placeIndex + 1}
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            {place.name}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {place.locationName || "No address provided"}
                          </p>

                          <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                            {place.description}
                          </p>
                        </div>

                        <div className="flex items-start justify-end">
                          <button
                            onClick={() =>
                              handleRemovePlace(day._id, place._id)
                            }
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAddCustomPlace(e, day._id)}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-center">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        Add Place for Day {dayIndex + 1}
                      </h3>

                      <p className="text-sm text-slate-500">
                        Search address, select result, then add it into this
                        date.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        addingDayId === day._id || !form.name || !selectedAddress
                      }
                      className="rounded-2xl px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                      style={{ backgroundColor: day.color }}
                    >
                      {addingDayId === day._id ? "Adding..." : "Add Place"}
                    </button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        updateCustomForm(day._id, "name", e.target.value)
                      }
                      placeholder="Place name"
                      className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                    />

                    <div className="relative md:col-span-2">
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) =>
                          handleAddressSearch(day._id, e.target.value)
                        }
                        placeholder="Search address, e.g. Penang Hill"
                        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                      />

                      <span className="absolute left-4 top-3.5 text-slate-400">
                        📍
                      </span>

                      {(results.length > 0 || searchingDayId === day._id) && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
                          {searchingDayId === day._id && (
                            <div className="px-4 py-3 text-sm text-slate-500">
                              Searching address...
                            </div>
                          )}

                          {searchingDayId !== day._id &&
                            results.map((result) => (
                              <button
                                type="button"
                                key={result.placeId || result.displayName}
                                onClick={() =>
                                  handleSelectAddress(day._id, result)
                                }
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
                    onChange={(e) =>
                      updateCustomForm(day._id, "notes", e.target.value)
                    }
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
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default TripDetail;