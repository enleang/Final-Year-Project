import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  RefreshCcw,
  Trash2,
  LayoutTemplate,
  X,
} from "lucide-react";

import api from "../../services/api";

const createDefaultDay = (dayNumber = 1) => ({
  dayNumber,
  title: `Day ${dayNumber}`,
  places: [],
  foods: [],
  notes: "",
});

const emptyForm = {
  title: "",
  state: "",
  duration: "3D2N",
  description: "",
  image: "",
  featured: false,
  days: [createDefaultDay(1)],
};

function AdminTripTemplates() {
  const [list, setList] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("token");

  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get("/admin/trip-templates", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setList(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load templates.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadPlaces = useCallback(async () => {
    try {
      const res = await api.get("/admin/places", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPlaces(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load places.");
    }
  }, [token]);

  useEffect(() => {
    loadTemplates();
    loadPlaces();
  }, [loadTemplates, loadPlaces]);

  const updateDay = (index, field, value) => {
    setForm((prev) => {
      const updatedDays = [...prev.days];

      updatedDays[index] = {
        ...updatedDays[index],
        [field]: value,
      };

      return {
        ...prev,
        days: updatedDays,
      };
    });
  };

  const addDay = () => {
    setForm((prev) => ({
      ...prev,
      days: [...prev.days, createDefaultDay(prev.days.length + 1)],
    }));
  };

  const removeDay = (index) => {
    setForm((prev) => {
      const updatedDays = prev.days
        .filter((_, i) => i !== index)
        .map((day, i) => ({
          ...day,
          dayNumber: i + 1,
          title: day.title || `Day ${i + 1}`,
        }));

      return {
        ...prev,
        days: updatedDays.length ? updatedDays : [createDefaultDay(1)],
      };
    });
  };

  const addPlaceToDay = (dayIndex, placeId) => {
    if (!placeId) return;

    setForm((prev) => {
      const updatedDays = [...prev.days];
      const currentPlaces = updatedDays[dayIndex].places || [];

      if (!currentPlaces.includes(placeId)) {
        updatedDays[dayIndex] = {
          ...updatedDays[dayIndex],
          places: [...currentPlaces, placeId],
        };
      }

      return {
        ...prev,
        days: updatedDays,
      };
    });
  };

  const removePlaceFromDay = (dayIndex, placeId) => {
    setForm((prev) => {
      const updatedDays = [...prev.days];

      updatedDays[dayIndex] = {
        ...updatedDays[dayIndex],
        places: (updatedDays[dayIndex].places || []).filter(
          (id) => id !== placeId
        ),
      };

      return {
        ...prev,
        days: updatedDays,
      };
    });
  };

  const buildPayload = () => ({
    title: form.title.trim(),
    state: form.state.trim(),
    duration: form.duration.trim(),
    description: form.description.trim(),
    image: form.image.trim(),
    featured: form.featured,
    days: form.days.map((day, index) => ({
      dayNumber: index + 1,
      title: day.title?.trim() || `Day ${index + 1}`,
      places: day.places || [],
      foods: day.foods || [],
      notes: day.notes?.trim() || "",
    })),
  });

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      await api.post("/admin/trip-templates", buildPayload(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      setForm(emptyForm);
      await loadTemplates();
      setMessage("Template created successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create template.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingId) return;

    try {
      setSaving(true);
      setMessage("");

      await api.put(`/admin/trip-templates/${editingId}`, buildPayload(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      setEditingId("");
      setForm(emptyForm);
      await loadTemplates();
      setMessage("Template updated successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update template.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (tpl) => {
    setEditingId(tpl._id);

    setForm({
      title: tpl.title || "",
      state: tpl.state || "",
      duration: tpl.duration || "3D2N",
      description: tpl.description || "",
      image: tpl.image || "",
      featured: Boolean(tpl.featured),
      days:
        tpl.days && tpl.days.length > 0
          ? tpl.days.map((day, index) => ({
              dayNumber: index + 1,
              title: day.title || `Day ${index + 1}`,
              places: (day.places || []).map((place) =>
                typeof place === "object" ? place._id : place
              ),
              foods: day.foods || [],
              notes: day.notes || "",
            }))
          : [createDefaultDay(1)],
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(emptyForm);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this trip template?")) return;

    try {
      setMessage("");

      await api.delete(`/admin/trip-templates/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (editingId === id) cancelEdit();

      await loadTemplates();
      setMessage("Template deleted successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete.");
    }
  };

  const getPlaceName = (placeId) => {
    const place = places.find((p) => p._id === placeId);
    return place ? `${place.name} (${place.state || place.location || ""})` : "Unknown place";
  };

  return (
    <div className="space-y-8">
      <header className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <LayoutTemplate size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-900">
                Trip templates
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Create starter itineraries using a simple form instead of JSON.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              loadTemplates();
              loadPlaces();
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-black text-slate-800 hover:bg-slate-100"
          >
            <RefreshCcw size={16} />
            Refresh
          </button>
        </div>
      </header>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-900">
          {message}
        </div>
      )}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-900">
          {editingId ? "Edit template" : "Create template"}
        </h2>

        <form
          onSubmit={editingId ? handleUpdate : handleCreate}
          className="mt-6 grid gap-4 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <label className="text-xs font-black uppercase text-slate-400">
              Title
            </label>
            <input
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-400">
              State / destination label
            </label>
            <input
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              value={form.state}
              onChange={(e) =>
                setForm((f) => ({ ...f, state: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-400">
              Duration label
            </label>
            <input
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              value={form.duration}
              onChange={(e) =>
                setForm((f) => ({ ...f, duration: e.target.value }))
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-black uppercase text-slate-400">
              Description
            </label>
            <textarea
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-black uppercase text-slate-400">
              Image URL
            </label>
            <input
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              value={form.image}
              onChange={(e) =>
                setForm((f) => ({ ...f, image: e.target.value }))
              }
              placeholder="Optional image URL"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            <input
              id="featured"
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, featured: e.target.checked }))
              }
            />
            <label htmlFor="featured" className="text-sm font-bold text-slate-700">
              Featured template
            </label>
          </div>

          <div className="md:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black uppercase text-slate-500">
                Itinerary days
              </h3>

              <button
                type="button"
                onClick={addDay}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-4 py-2 text-sm font-black text-teal-700 hover:bg-teal-100"
              >
                <Plus size={16} />
                Add day
              </button>
            </div>

            <div className="space-y-4">
              {form.days.map((day, index) => (
                <div
                  key={index}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="font-black text-slate-900">Day {index + 1}</p>

                    {form.days.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDay(index)}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-700 hover:bg-rose-100"
                      >
                        <X size={14} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        Day title
                      </label>
                      <input
                        className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                        value={day.title}
                        onChange={(e) =>
                          updateDay(index, "title", e.target.value)
                        }
                        placeholder={`Day ${index + 1}`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase text-slate-400">
                        Notes
                      </label>
                      <input
                        className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                        value={day.notes}
                        onChange={(e) =>
                          updateDay(index, "notes", e.target.value)
                        }
                        placeholder="Optional notes for this day"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-black uppercase text-slate-400">
                        Add place
                      </label>

                      <select
                        className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                        defaultValue=""
                        onChange={(e) => {
                          addPlaceToDay(index, e.target.value);
                          e.target.value = "";
                        }}
                      >
                        <option value="">Search Place</option>
                        {places.map((place) => (
                          <option key={place._id} value={place._id}>
                            {place.name} — {place.state || place.location || ""}
                          </option>
                        ))}
                      </select>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {(day.places || []).map((placeId) => (
                          <span
                            key={placeId}
                            className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800"
                          >
                            {getPlaceName(placeId)}

                            <button
                              type="button"
                              onClick={() => removePlaceFromDay(index, placeId)}
                              className="font-black text-rose-600 hover:text-rose-700"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : editingId ? (
                <Pencil size={18} />
              ) : (
                <Plus size={18} />
              )}
              {editingId ? "Save changes" : "Create template"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-50"
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center p-12 text-slate-500">
            <Loader2 className="animate-spin" size={24} />
          </div>
        ) : list.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No templates yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Template</th>
                  <th className="px-5 py-4">State</th>
                  <th className="px-5 py-4">Days</th>
                  <th className="px-5 py-4">Places</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {list.map((tpl) => (
                  <tr key={tpl._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-black text-slate-900">{tpl.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {tpl.description}
                      </p>

                      {tpl.featured && (
                        <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                          Featured
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {tpl.state}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {(tpl.days || []).length} day(s)
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {(tpl.days || []).reduce(
                        (total, day) => total + (day.places || []).length,
                        0
                      )}{" "}
                      place(s)
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(tpl)}
                        className="mr-2 inline-flex rounded-xl bg-teal-50 px-3 py-2 text-xs font-black text-teal-800 hover:bg-teal-100"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(tpl._id)}
                        className="inline-flex rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminTripTemplates;