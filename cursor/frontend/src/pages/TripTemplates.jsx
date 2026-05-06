import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  MapPin,
  Sparkles,
  ArrowRight,
  CalendarRange,
} from "lucide-react";

import api from "../services/api";

function TripTemplates() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [creatingId, setCreatingId] = useState("");
  const [startDates, setStartDates] = useState({});

  const token = localStorage.getItem("token");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/trips/templates");
        setTemplates(res.data || []);
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Failed to load trip templates."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const startFromTemplate = async (templateId) => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setCreatingId(templateId);
      setMessage("");
      const startDate = startDates[templateId];
      const payload = startDate ? { startDate } : {};
      const res = await api.post(`/trips/from-template/${templateId}`, payload);
      const trip = res.data?.trip || res.data;
      const id = trip?._id || trip?.id;
      if (!id) {
        setMessage("Trip was created but no id was returned.");
        return;
      }
      navigate(`/trips/${id}`);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not create trip from template."
      );
    } finally {
      setCreatingId("");
    }
  };

  return (
    <div className="space-y-8 py-6">
      <header className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 p-8 text-white shadow-md">
        <p className="text-xs font-black uppercase tracking-wide text-teal-100">
          Curated ideas
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">Trip templates</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-teal-50">
          Pick a starter itinerary for a Malaysian destination. We create a real
          trip in your account — you can edit every day and stop in Trip Detail
          like any other plan.
        </p>
      </header>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-900">
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20 text-slate-500">
          <Loader2 className="animate-spin" size={28} />
        </div>
      ) : templates.length === 0 ? (
        <p className="py-12 text-center text-slate-500">
          No templates available yet.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {templates.map((tpl) => (
            <article
              key={tpl._id}
              className="flex flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative h-40 bg-slate-100">
                {tpl.image?.startsWith("http") ? (
                  <img
                    src={tpl.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl">
                    {tpl.image || "🗺️"}
                  </div>
                )}
                {tpl.featured && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-amber-950">
                    <Sparkles size={14} />
                    Featured
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-black text-slate-900">
                  {tpl.title}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                    <MapPin size={12} />
                    {tpl.state}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                    <CalendarRange size={12} />
                    {tpl.duration}
                  </span>
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {tpl.description}
                </p>
                <button
                  type="button"
                  disabled={creatingId === tpl._id}
                  onClick={() => startFromTemplate(tpl._id)}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {creatingId === tpl._id ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Creating…
                    </>
                  ) : (
                    <>
                      Use this template
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
                <label className="mt-3 block text-xs font-black uppercase text-slate-400">
                  First day date (optional)
                </label>
                <input
                  type="date"
                  value={startDates[tpl._id] || ""}
                  onChange={(e) =>
                    setStartDates((prev) => ({
                      ...prev,
                      [tpl._id]: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-teal-500"
                />
                {!token && (
                  <p className="mt-2 text-center text-xs text-slate-400">
                    Log in to create a trip from a template.
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default TripTemplates;
