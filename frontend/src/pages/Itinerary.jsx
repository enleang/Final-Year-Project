import { useEffect, useState } from "react";
import api from "../services/api";
import ItineraryMap from "../components/ItineraryMap";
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

function SortablePlaceCard({ place, index, onRemove }) {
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
      className={`rounded-xl border p-4 bg-white ${
        index === 0
          ? "border-blue-500 ring-2 ring-blue-200"
          : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            {...attributes}
            {...listeners}
            className="mt-1 cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-700"
            title="Drag to reorder"
          >
            ⋮⋮
          </button>

          <div>
            <p className="text-sm font-semibold text-teal-700 mb-1">
              Stop {index + 1}
            </p>

            <h3 className="font-semibold text-slate-800">{place.name}</h3>

            <p className="text-sm text-slate-600">
              {place.state} • {place.category}
            </p>

            <p className="text-sm text-slate-500 mt-1">
              📍 {place.locationName || "No address provided"}
            </p>

            {place.description && (
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                {place.description}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => onRemove(place._id)}
          className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

function Itinerary() {
  const [, setItinerary] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedStartPlace, setSelectedStartPlace] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingOrder, setSavingOrder] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [addingCustomPlace, setAddingCustomPlace] = useState(false);
  const [message, setMessage] = useState("");

  const [customPlace, setCustomPlace] = useState({
    name: "",
    address: "",
    notes: "",
  });
  
  const [searchingAddress, setSearchingAddress] = useState(false);
  const [addressResults, setAddressResults] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleCustomPlaceChange = (e) => {
    setCustomPlace((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddressSearch = async (value) => {
  setCustomPlace((prev) => ({
    ...prev,
    address: value,
  }));

  setSelectedAddress(null);

  if (value.length < 3) {
    setAddressResults([]);
    return;
  }

  try {
    setSearchingAddress(true);

    const res = await api.get(
      `/geocode/search?address=${encodeURIComponent(value)}`
    );

    setAddressResults(res.data.results || []);
  } catch {
    setAddressResults([]);
  } finally {
    setSearchingAddress(false);
  }
};

const handleSelectAddress = (result) => {
  setSelectedAddress(result);

  setCustomPlace((prev) => ({
    ...prev,
    name: prev.name || result.name || result.displayName,
    address: result.displayName,
  }));

  setAddressResults([]);
};


  const fetchItinerary = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first to view your itinerary.");
      setLoading(false);
      return;
    }

    try {
      const res = await api.get("/itinerary/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const fetchedItinerary = res.data;
      const fetchedPlaces = fetchedItinerary.places || [];

      setItinerary(fetchedItinerary);
      setPlaces(fetchedPlaces);

      if (fetchedPlaces.length > 0) {
        setSelectedStartPlace(fetchedPlaces[0]._id);
      }

      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load itinerary.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItinerary();
  }, []);

  const handleAddCustomPlace = async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("token");

  if (!token) {
    setMessage("Please login first to add custom places.");
    return;
  }

  if (!customPlace.name || !customPlace.address) {
    setMessage("Please enter place name and address.");
    return;
  }

  try {
    setAddingCustomPlace(true);

    const payload = {
      name: customPlace.name,
      address: customPlace.address,
      notes: customPlace.notes,
      lat: selectedAddress?.lat,
      lng: selectedAddress?.lng,
      displayName: selectedAddress?.displayName,
    };

    const res = await api.post("/itinerary/custom-place", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const updatedPlaces = res.data.itinerary.places || [];

    setItinerary(res.data.itinerary);
    setPlaces(updatedPlaces);

    setCustomPlace({
      name: "",
      address: "",
      notes: "",
    });
    setSelectedAddress(null);
    setAddressResults([]);

    if (updatedPlaces.length > 0) {
      setSelectedStartPlace(updatedPlaces[0]._id);
    }

    setMessage(res.data.message || "Custom place added.");
  } catch (error) {
    setMessage(error.response?.data?.message || "Failed to add custom place.");
  } finally {
    setAddingCustomPlace(false);
  }
};

  const saveOrderToBackend = async (updatedPlaces) => {
    const token = localStorage.getItem("token");

    try {
      setSavingOrder(true);

      const placeIds = updatedPlaces.map((place) => place._id);

      const res = await api.put(
        "/itinerary/reorder",
        { placeIds },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setItinerary(res.data.itinerary);
      setPlaces(res.data.itinerary.places || []);
      setMessage("Itinerary order saved.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save new order.");
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = places.findIndex((place) => place._id === active.id);
    const newIndex = places.findIndex((place) => place._id === over.id);

    const updatedPlaces = arrayMove(places, oldIndex, newIndex);

    setPlaces(updatedPlaces);
    await saveOrderToBackend(updatedPlaces);

    if (
      selectedStartPlace &&
      !updatedPlaces.some((p) => p._id === selectedStartPlace)
    ) {
      setSelectedStartPlace(updatedPlaces[0]?._id || "");
    }
  };

  const handleRemove = async (placeId) => {
    const token = localStorage.getItem("token");

    try {
      const res = await api.delete(`/itinerary/remove/${placeId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const updatedItinerary = res.data.itinerary;
      const updatedPlaces = updatedItinerary.places || [];

      setItinerary(updatedItinerary);
      setPlaces(updatedPlaces);

      if (updatedPlaces.length === 0) {
        setSelectedStartPlace("");
      } else if (!updatedPlaces.some((p) => p._id === selectedStartPlace)) {
        setSelectedStartPlace(updatedPlaces[0]._id);
      }

      setMessage(res.data.message || "Place removed from itinerary.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to remove place.");
    }
  };

  const handleOptimizeRoute = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first.");
      return;
    }

    if (places.length < 2) {
      setMessage("Please add at least 2 places before optimizing the route.");
      return;
    }

    try {
      setOptimizing(true);

      const res = await api.put(
        "/itinerary/optimize",
        {
          startPlaceId: selectedStartPlace || places[0]._id,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedItinerary = res.data.itinerary;
      const updatedPlaces = updatedItinerary.places || [];

      setItinerary(updatedItinerary);
      setPlaces(updatedPlaces);

      if (updatedPlaces.length > 0) {
        setSelectedStartPlace(updatedPlaces[0]._id);
      }

      setMessage(res.data.message || "Route optimized successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to optimize route.");
    } finally {
      setOptimizing(false);
    }
  };

  if (loading) {
    return <p className="text-center py-10">Loading itinerary...</p>;
  }

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">My Itinerary</h1>
        <p className="text-slate-600 mt-2">
          Add recommended places or custom addresses, then reorder and optimize your route.
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-lg bg-amber-100 px-4 py-3 text-amber-800">
          {message}
        </div>
      )}

      <form
  onSubmit={handleAddCustomPlace}
  className="mb-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
>
  <div className="mb-3 flex items-center justify-between">
    <div>
      <h2 className="text-lg font-bold text-slate-800">Add Custom Place</h2>
      <p className="text-sm text-slate-500">
        Search an address and add it into your trip.
      </p>
    </div>

    <button
      type="submit"
      disabled={addingCustomPlace || !customPlace.address}
      className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
    >
      {addingCustomPlace ? "Adding..." : "Add"}
    </button>
  </div>

  <div className="grid gap-3 md:grid-cols-3">
    <input
      type="text"
      name="name"
      value={customPlace.name}
      onChange={handleCustomPlaceChange}
      placeholder="Place name"
      className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
    />

    <div className="relative md:col-span-2">
      <input
        type="text"
        name="address"
        value={customPlace.address}
        onChange={(e) => handleAddressSearch(e.target.value)}
        placeholder="Search address, e.g. Georgetown Penang"
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-teal-500"
      />

      <span className="absolute left-4 top-3.5 text-slate-400">📍</span>

      {(addressResults.length > 0 || searchingAddress) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {searchingAddress && (
            <div className="px-4 py-3 text-sm text-slate-500">
              Searching address...
            </div>
          )}

          {addressResults.map((result) => (
            <button
              type="button"
              key={result.placeId || result.displayName}
              onClick={() => handleSelectAddress(result)}
              className="flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50"
            >
              <span className="mt-1 text-slate-500">📍</span>
              <div>
                <p className="font-semibold text-slate-800">
                  {result.name || result.displayName}
                </p>
                <p className="text-xs text-slate-500">{result.displayName}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  </div>

  <textarea
    name="notes"
    value={customPlace.notes}
    onChange={handleCustomPlaceChange}
    placeholder="Add notes, links, etc. here"
    rows="2"
    className="mt-3 w-full resize-none rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
  />

  {selectedAddress && (
    <div className="mt-3 rounded-2xl bg-teal-50 px-4 py-3 text-sm text-teal-800">
      Selected location: {selectedAddress.displayName}
    </div>
  )}
</form>

      {savingOrder && (
        <div className="mb-4 rounded-lg bg-sky-100 px-4 py-3 text-sky-800">
          Saving new route order...
        </div>
      )}

      {optimizing && (
        <div className="mb-4 rounded-lg bg-blue-100 px-4 py-3 text-blue-800">
          Optimizing route...
        </div>
      )}

      {places.length === 0 ? (
        <div className="bg-white rounded-2xl shadow p-8 text-center">
          <p className="text-slate-600">No places added yet.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow p-4">
            <ItineraryMap places={places} />
          </div>

          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Selected Places
            </h2>

            <p className="text-sm text-slate-500 mb-4">
              Drag the handle to reorder your trip or optimize the route automatically.
            </p>

            <div className="mb-4">
              <label className="block mb-2 text-sm font-medium text-slate-700">
                Choose starting place
              </label>

              <select
                value={selectedStartPlace}
                onChange={(e) => setSelectedStartPlace(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
              >
                {places.map((place) => (
                  <option key={place._id} value={place._id}>
                    {place.name} ({place.state})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleOptimizeRoute}
              disabled={places.length < 2 || optimizing}
              className="mb-5 w-full rounded-xl bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {optimizing ? "Optimizing..." : "Optimize Route"}
            </button>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={places.map((place) => place._id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {places.map((place, index) => (
                    <SortablePlaceCard
                      key={place._id}
                      place={place}
                      index={index}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        </div>
      )}
    </div>
  );
}

export default Itinerary;