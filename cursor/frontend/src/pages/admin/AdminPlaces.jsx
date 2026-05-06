import { useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Loader2,
  MapPin,
  Plus,
  RefreshCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import api from "../../services/api";

const emptyForm = {
  name: "",
  state: "",
  category: "",
  description: "",
  image: "",
  locationName: "",
  estimatedCost: 0,
  openingHours: "",
  phone: "",
  website: "",
  duration: "",
  bestTimeToVisit: "",
  tags: "",
  featured: false,
  isPrivate: false,
  coordinates: {
    lat: "",
    lng: "",
  },
};

const categories = [
  "City Landmark",
  "Theme Park",
  "Nature",
  "Culture",
  "Food Street",
  "Historical Site",
  "Religious Site",
  "Family Activity",
  "Beach",
  "Island",
  "Entertainment",
];

const states = [
  "Kuala Lumpur",
  "Putrajaya",
  "Selangor",
  "Penang",
  "Melaka",
  "Johor",
  "Kedah",
  "Pahang",
  "Perak",
  "Sabah",
  "Sarawak",
  "Terengganu",
  "Kelantan",
  "Negeri Sembilan",
  "Perlis",
];

function AdminPlaces() {
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingPlaceId, setEditingPlaceId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("token");

  const filteredPlaces = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return places.filter((place) => {
      if (place.isCustom) return false;

      return (
        !keyword ||
        place.name?.toLowerCase().includes(keyword) ||
        place.state?.toLowerCase().includes(keyword) ||
        place.category?.toLowerCase().includes(keyword) ||
        place.description?.toLowerCase().includes(keyword)
      );
    });
  }, [places, search]);

  const fetchPlaces = async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get("/admin/places", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPlaces(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load places.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaces();
  }, []);

  const updateForm = (field, value) => {
    if (field === "lat" || field === "lng") {
      setForm((prev) => ({
        ...prev,
        coordinates: {
          ...prev.coordinates,
          [field]: value,
        },
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingPlaceId("");
    setShowForm(false);
  };

  const handleEdit = (place) => {
    setEditingPlaceId(place._id);
    setForm({
      name: place.name || "",
      state: place.state || "",
      category: place.category || "",
      description: place.description || "",
      image: place.image || "",
      locationName: place.locationName || "",
      estimatedCost: place.estimatedCost || 0,
      openingHours: place.openingHours || "",
      phone: place.phone || "",
      website: place.website || "",
      duration: place.duration || "",
      bestTimeToVisit: place.bestTimeToVisit || "",
      tags: Array.isArray(place.tags) ? place.tags.join(", ") : "",
      featured: Boolean(place.featured),
      isPrivate: Boolean(place.isPrivate),
      coordinates: {
        lat: place.coordinates?.lat ?? "",
        lng: place.coordinates?.lng ?? "",
      },
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = () => {
    return {
      ...form,
      estimatedCost: Number(form.estimatedCost || 0),
      coordinates: {
        lat: Number(form.coordinates.lat),
        lng: Number(form.coordinates.lng),
      },
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      featured: Boolean(form.featured),
      isPrivate: Boolean(form.isPrivate),
      isCustom: false,
    };
  };

  const validateForm = () => {
    if (!form.name.trim()) return "Place name is required.";
    if (!form.state.trim()) return "State is required.";
    if (!form.category.trim()) return "Category is required.";
    if (!form.description.trim()) return "Description is required.";

    const lat = Number(form.coordinates.lat);
    const lng = Number(form.coordinates.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return "Valid latitude and longitude are required.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validateForm();

    if (error) {
      setMessage(error);
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const payload = buildPayload();

      if (editingPlaceId) {
        const res = await api.put(`/places/${editingPlaceId}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPlaces((prev) =>
          prev.map((place) =>
            place._id === editingPlaceId ? res.data.place : place
          )
        );

        setMessage("Place updated successfully.");
      } else {
        const res = await api.post("/places", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPlaces((prev) => [res.data.place, ...prev]);
        setMessage("Place created successfully.");
      }

      resetForm();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save place.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (placeId) => {
    const confirmed = window.confirm("Delete this place from Explore?");

    if (!confirmed) return;

    try {
      setMessage("");

      await api.delete(`/places/${placeId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPlaces((prev) => prev.filter((place) => place._id !== placeId));
      setMessage("Place deleted.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete place.");
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-orange-50/30 p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-amber-800">
              Catalog curation
            </p>

            <h1 className="mt-1 text-3xl font-black text-slate-900">
              Explore place library
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Maintain public listings, featured highlights, and optional private
              entries that stay out of Explore.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchPlaces}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
            >
              <RefreshCcw size={17} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(true);
                setEditingPlaceId("");
                setForm(emptyForm);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
            >
              <Plus size={17} />
              Add Place
            </button>
          </div>
        </div>

        <div className="mt-6 relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search places..."
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 pl-11 text-sm font-semibold outline-none focus:border-teal-500"
          />
        </div>
      </section>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      {showForm && (
        <section className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-900">
              {editingPlaceId ? "Edit Place" : "Add New Place"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-2">
            <FormField
              label="Place Name"
              value={form.name}
              onChange={(value) => updateForm("name", value)}
            />

            <div>
              <label className="text-xs font-black uppercase text-slate-400">
                State
              </label>
              <select
                value={form.state}
                onChange={(e) => updateForm("state", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              >
                <option value="">Select state</option>
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-black uppercase text-slate-400">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => updateForm("category", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <FormField
              label="Image URL"
              value={form.image}
              onChange={(value) => updateForm("image", value)}
            />

            <FormField
              label="Location Name"
              value={form.locationName}
              onChange={(value) => updateForm("locationName", value)}
            />

            <FormField
              label="Estimated Cost"
              type="number"
              value={form.estimatedCost}
              onChange={(value) => updateForm("estimatedCost", value)}
            />

            <FormField
              label="Opening Hours"
              value={form.openingHours}
              onChange={(value) => updateForm("openingHours", value)}
            />

            <FormField
              label="Phone"
              value={form.phone}
              onChange={(value) => updateForm("phone", value)}
            />

            <FormField
              label="Website"
              value={form.website}
              onChange={(value) => updateForm("website", value)}
            />

            <FormField
              label="Duration"
              value={form.duration}
              onChange={(value) => updateForm("duration", value)}
            />

            <FormField
              label="Best Time To Visit"
              value={form.bestTimeToVisit}
              onChange={(value) => updateForm("bestTimeToVisit", value)}
            />

            <FormField
              label="Tags"
              value={form.tags}
              placeholder="nature, family, photo spot"
              onChange={(value) => updateForm("tags", value)}
            />

            <FormField
              label="Latitude"
              type="number"
              value={form.coordinates.lat}
              onChange={(value) => updateForm("lat", value)}
            />

            <FormField
              label="Longitude"
              type="number"
              value={form.coordinates.lng}
              onChange={(value) => updateForm("lng", value)}
            />

            <div className="lg:col-span-2">
              <label className="text-xs font-black uppercase text-slate-400">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
                rows="4"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />
            </div>

            <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-black text-slate-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateForm("featured", e.target.checked)}
              />
              Featured place
            </label>

            <label className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-black text-amber-900">
              <input
                type="checkbox"
                checked={form.isPrivate}
                onChange={(e) => updateForm("isPrivate", e.target.checked)}
              />
              Private (hidden from public Explore)
            </label>

            <div className="flex justify-end gap-3 lg:col-span-2">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {editingPlaceId ? "Update Place" : "Create Place"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-[2rem] bg-white p-5 shadow-sm">
        {loading ? (
          <div className="flex justify-center p-10">
            <Loader2 size={24} className="animate-spin text-slate-400" />
          </div>
        ) : filteredPlaces.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-slate-500">
            No places found.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlaces.map((place) => (
              <article
                key={place._id}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
              >
                <div className="h-44 bg-slate-100">
                  {place.image ? (
                    <img
                      src={place.image}
                      alt={place.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-bold text-slate-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap gap-2">
                    {place.featured && (
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-black text-yellow-700">
                        Featured
                      </span>
                    )}

                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700">
                      {place.category}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-black text-slate-900">
                    {place.name}
                  </h3>

                  <p className="mt-1 flex items-center gap-1 text-sm font-bold text-slate-500">
                    <MapPin size={15} />
                    {place.state}
                  </p>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {place.description}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(place)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
                    >
                      <Edit3 size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(place._id)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FormField({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div>
      <label className="text-xs font-black uppercase text-slate-400">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
      />
    </div>
  );
}

export default AdminPlaces;