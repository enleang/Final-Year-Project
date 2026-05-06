import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPinned, Sparkles } from "lucide-react";
import api from "../services/api";

const formatDate = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function Trips() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [creatingTemplateId, setCreatingTemplateId] = useState("");

  const [form, setForm] = useState({
    title: "",
    destination: "Malaysia",
    startDate: "",
    endDate: "",
  });

  const [templateStartDate, setTemplateStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchTrips = async () => {
      if (!token) {
        setMessage("Please login first to view your trips.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await api.get("/trips", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setTrips(res.data || []);
        setMessage("");
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load trips.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [token]);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setTemplatesLoading(true);
        const res = await api.get("/trips/templates");
        setTemplates(res.data || []);
      } catch {
        setTemplates([]);
      } finally {
        setTemplatesLoading(false);
      }
    };

    loadTemplates();
  }, []);

  const handleCreateFromTemplate = async (templateId) => {
    if (!token) {
      setMessage("Please login to start from a preset template.");
      return;
    }

    try {
      setCreatingTemplateId(templateId);
      setMessage("");

      const res = await api.post(
        `/trips/from-template/${templateId}`,
        { startDate: templateStartDate || undefined },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.trip) {
        setTrips((prev) => [res.data.trip, ...prev]);
        navigate(`/trips/${res.data.trip._id}`);
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not create trip from template."
      );
    } finally {
      setCreatingTemplateId("");
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();

    if (!token) {
      setMessage("Please login first to create a trip.");
      return;
    }

    if (!form.title) {
    setMessage("Please enter trip name.");
    return;
    }

    if (form.startDate && form.endDate) {
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);

    if (start > end) {
        setMessage("End date cannot be earlier than start date.");
        return;
    }
    }

    try {
      const res = await api.post("/trips", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips((prev) => [...prev, res.data.trip]);

      setForm({
        title: "",
        destination: "Malaysia",
        startDate: "",
        endDate: "",
      });

      setMessage("Trip created successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create trip.");
    }
  };

  const handleDeleteTrip = async (tripId) => {
    const confirmed = window.confirm("Delete this trip?");
    if (!confirmed) return;

    try {
      await api.delete(`/trips/${tripId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips((prev) => prev.filter((trip) => trip._id !== tripId));
      setMessage("Trip deleted.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete trip.");
    }
  };

  if (loading) {
    return <p className="py-10 text-center">Loading trips...</p>;
  }

  return (
    <div className="mx-auto max-w-7xl py-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-700">
          Multi-Trip Planner
        </p>

        <h1 className="text-4xl font-bold text-slate-900">My Trips</h1>

        <p className="mt-2 text-slate-600">
          Create different trips, choose travel dates, and plan each day
          separately.
        </p>
      </div>

      {message && (
        <div className="mb-5 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-800">
          {message}
        </div>
      )}

      <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-900 p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wide text-indigo-200">
              <Sparkles size={16} />
              Preset trip templates
            </p>
            <h2 className="mt-3 text-2xl font-black md:text-3xl">
              Start faster with a suggested route structure
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
              Pick a template to generate dated days and optional starter places.
              You can edit everything afterwards in Trip Detail.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
            <label className="text-[10px] font-black uppercase text-indigo-200">
              First day date
            </label>
            <input
              type="date"
              value={templateStartDate}
              onChange={(e) => setTemplateStartDate(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/20 bg-white/95 px-3 py-2 text-sm font-bold text-slate-900"
            />
          </div>
        </div>

        {templatesLoading ? (
          <p className="mt-6 text-sm font-semibold text-indigo-200">
            Loading templates...
          </p>
        ) : templates.length === 0 ? (
          <p className="mt-6 text-sm text-indigo-200">No templates available.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((tpl) => (
              <article
                key={tpl._id}
                className="flex flex-col rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black">{tpl.title}</h3>
                    <p className="mt-1 flex items-center gap-2 text-xs font-bold text-indigo-200">
                      <MapPinned size={14} />
                      {tpl.state} · {tpl.duration}
                    </p>
                  </div>
                  {tpl.featured && (
                    <span className="shrink-0 rounded-full bg-amber-400/90 px-2 py-1 text-[10px] font-black text-amber-950">
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-indigo-50">
                  {tpl.description}
                </p>

                <p className="mt-3 text-xs font-bold text-indigo-200">
                  {(tpl.days || []).length} suggested day(s)
                  {(tpl.days || []).some((d) => (d.places || []).length)
                    ? " · includes starter places when available"
                    : ""}
                </p>

                <button
                  type="button"
                  disabled={!token || creatingTemplateId === tpl._id}
                  onClick={() => handleCreateFromTemplate(tpl._id)}
                  className="mt-4 w-full rounded-2xl bg-white px-4 py-3 text-sm font-black text-indigo-950 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {!token
                    ? "Login to use template"
                    : creatingTemplateId === tpl._id
                      ? "Creating..."
                      : "Create trip from template"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <form
        onSubmit={handleCreateTrip}
        className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 text-xl font-bold text-slate-800">
          Create New Trip
        </h2>

        <div className="grid gap-4 md:grid-cols-5">
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Penang Trip 30/5 - 5/6"
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 md:col-span-2"
          />

          <input
            type="text"
            name="destination"
            value={form.destination}
            onChange={handleChange}
            placeholder="Destination"
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          />

          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          />

          <input
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          className="mt-4 rounded-2xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Create Trip
        </button>
      </form>

      {trips.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <p className="font-semibold text-slate-700">No trips yet.</p>
          <p className="mt-1 text-sm text-slate-500">
            Create your first trip above.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {trips.map((trip) => {
            const totalPlaces = trip.days?.reduce(
              (sum, day) => sum + (day.places?.length || 0),
              0
            );

            return (
              <div
                key={trip._id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-2 bg-gradient-to-r from-teal-500 via-sky-500 to-indigo-500" />

                <div className="p-5">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        {trip.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {trip.destination}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteTrip(trip._id)}
                      className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="mb-5 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Start</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {formatDate(trip.startDate)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">End</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {formatDate(trip.endDate)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Places</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {totalPlaces || 0}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 flex flex-wrap gap-2">
                    {trip.days?.map((day, index) => (
                      <span
                        key={day._id}
                        className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                        style={{ backgroundColor: day.color }}
                      >
                        Day {index + 1}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/trips/${trip._id}`}
                    className="block rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Open Trip
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Trips;