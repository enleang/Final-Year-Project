import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  name: "",
  state: "",
  category: "",
  description: "",
  image: "",
  locationName: "",
  lat: "",
  lng: "",
  estimatedCost: 0,
  featured: false,
};

const stateOptions = [
  "Kuala Lumpur",
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Penang",
  "Perak",
  "Perlis",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
];

const categoryOptions = [
  "City Landmark",
  "Nature",
  "Restaurant",
  "Culture",
  "History",
  "Beach",
  "Theme Park",
  "Shopping",
];

function AdminPlaces() {
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const fetchPlaces = async () => {
    try {
      const res = await api.get("/places");
      setPlaces(res.data);
        } catch (error) {
        console.error("Failed to load places:", error.response?.data || error.message);
        setMessage(error.response?.data?.message || "Failed to load places.");
    }  
};

  useEffect(() => {
  const loadPlaces = async () => {
    await fetchPlaces();
  };

  loadPlaces();
}, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const buildPayload = () => ({
    name: form.name,
    state: form.state,
    category: form.category,
    description: form.description,
    image: form.image,
    locationName: form.locationName,
    coordinates: {
      lat: Number(form.lat),
      lng: Number(form.lng),
    },
    estimatedCost: Number(form.estimatedCost),
    featured: form.featured,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = buildPayload();

      if (editingId) {
        await api.put(`/places/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage("Place updated successfully.");
      } else {
        await api.post("/places", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage("Place added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      fetchPlaces();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save place.");
    }
  };

  const handleEdit = (place) => {
    setEditingId(place._id);
    setForm({
      name: place.name || "",
      state: place.state || "",
      category: place.category || "",
      description: place.description || "",
      image: place.image || "",
      locationName: place.locationName || "",
      lat: place.coordinates?.lat || "",
      lng: place.coordinates?.lng || "",
      estimatedCost: place.estimatedCost || 0,
      featured: place.featured || false,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this place?");
    if (!confirmDelete) return;

    try {
      await api.delete(`/places/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Place deleted successfully.");
      fetchPlaces();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete place.");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Admin Places</h1>
        <p className="text-slate-600 mt-2">
          Add, edit, and delete tourism places.
        </p>
      </div>

      {message && (
        <div className="rounded-xl bg-amber-100 px-4 py-3 text-amber-800">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow p-5 grid gap-3"
      >
        <h2 className="text-xl font-bold text-slate-800">
          {editingId ? "Edit Place" : "Add New Place"}
        </h2>

        <div className="grid md:grid-cols-3 gap-3">
            <Input name="name" label="Name" value={form.name} onChange={handleChange} />
            <Select
            name="state"
            label="State"
            value={form.state}
            onChange={handleChange}
            options={stateOptions}/> 
            <Select
            name="category"
            label="Category"
            value={form.category}
            onChange={handleChange}
            options={categoryOptions}/>
            <Input name="locationName" label="Address / Location" value={form.locationName} onChange={handleChange} />
            <Input name="image" label="Image URL" value={form.image} onChange={handleChange} />
            <Input name="estimatedCost" label="Cost" type="number" value={form.estimatedCost} onChange={handleChange} />
            <Input name="lat" label="Latitude" type="number" value={form.lat} onChange={handleChange} />
            <Input name="lng" label="Longitude" type="number" value={form.lng} onChange={handleChange} />
        </div>

        <div>
          <label className="block mb-2 text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows="3"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <label className="flex items-center gap-2 text-slate-700">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={handleChange}
          />
          Featured / Hot Place
        </label>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-6 py-3 text-white font-semibold hover:bg-teal-800"
          >
            {editingId ? "Update Place" : "Add Place"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
              }}
              className="rounded-xl bg-slate-200 px-6 py-3 text-slate-700 font-semibold hover:bg-slate-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-xl font-bold text-slate-800">Place List</h2>
        </div>

        <div className="divide-y">
          {places.map((place) => (
            <div
              key={place._id}
              className="p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between"
            >
              <div className="flex gap-4">
                <img
                  src={place.image || "https://via.placeholder.com/120x90?text=No+Image"}
                  alt={place.name}
                  className="h-24 w-32 rounded-xl object-cover"
                />

                <div>
                  <h3 className="font-bold text-slate-800">{place.name}</h3>
                  <p className="text-sm text-slate-500">
                    {place.state} • {place.category}
                  </p>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {place.description}
                  </p>
                  {place.featured && (
                    <span className="inline-block mt-2 rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-700">
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(place)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(place._id)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {places.length === 0 && (
            <p className="p-5 text-slate-600">No places found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div>
      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        required
        {...props}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
      />
    </div>
  );
}

function Select({ label, options, ...props }) {
  return (
    <div>
      <label className="block mb-2 text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        required
        {...props}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
      >
        <option value="">Select {label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default AdminPlaces;