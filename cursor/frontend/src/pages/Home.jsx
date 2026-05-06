import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Compass,
  Hotel,
  LayoutTemplate,
  MapPinned,
  Plane,
  Receipt,
  Sparkles,
  ArrowRight,
  Shield,
} from "lucide-react";

import api from "../services/api";

const formatShort = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
  });
};

function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  const [trips, setTrips] = useState([]);
  const [templatesPreview, setTemplatesPreview] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [loadingTpl, setLoadingTpl] = useState(false);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoadingTpl(true);
        const res = await api.get("/trips/templates");
        setTemplatesPreview((res.data || []).slice(0, 3));
      } catch {
        setTemplatesPreview([]);
      } finally {
        setLoadingTpl(false);
      }
    };
    loadTemplates();
  }, []);

  useEffect(() => {
    if (!token || isAdmin) {
      setTrips([]);
      return;
    }

    const loadTrips = async () => {
      try {
        setLoadingTrips(true);
        const res = await api.get("/trips");
        setTrips(res.data || []);
      } catch {
        setTrips([]);
      } finally {
        setLoadingTrips(false);
      }
    };
    loadTrips();
  }, [token, isAdmin]);

  const upcomingTrips = useMemo(() => {
    return [...trips]
      .filter((t) => t?.startDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, 4);
  }, [trips]);

  const categoryCards = [
    {
      title: "Explore",
      desc: "Browse places by state and category.",
      to: "/explore",
      icon: Compass,
      className: "from-teal-500 to-emerald-600",
    },
    {
      title: "Trip templates",
      desc: "Start from a curated day-by-day outline.",
      to: "/trip-templates",
      icon: LayoutTemplate,
      className: "from-cyan-600 to-teal-700",
    },
    {
      title: "My trips",
      desc: "Open your itineraries and maps.",
      to: "/trips",
      icon: MapPinned,
      className: "from-emerald-600 to-green-700",
    },
    {
      title: "Hotels",
      desc: "Sandbox hotel search — with or without a trip.",
      to: "/hotels",
      icon: Hotel,
      className: "from-slate-700 to-teal-800",
    },
  ];

  return (
    <div className="space-y-14 pb-16">
      <section className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6 bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-700 p-10 text-white lg:p-14">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-black uppercase tracking-wide text-teal-50">
              <Plane size={14} />
              Malaysia travel planner
            </p>
            <h1 className="text-4xl font-black leading-tight tracking-tight md:text-5xl lg:text-6xl">
              Plan routes, days, and stays in one calm workspace.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-teal-50 md:text-base">
              Build itineraries on a map, simulate hotel bookings, and keep
              receipts for your FYP demo — with a clear split between traveller
              tools and admin management.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-teal-800 shadow-md transition hover:bg-teal-50"
              >
                Start exploring
                <ArrowRight size={18} />
              </Link>
              {!token ? (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 bg-white/10 px-6 py-3.5 text-sm font-black text-white backdrop-blur hover:bg-white/20"
                >
                  Log in
                </Link>
              ) : (
                <Link
                  to="/trips"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 bg-white/10 px-6 py-3.5 text-sm font-black text-white backdrop-blur hover:bg-white/20"
                >
                  My trips
                </Link>
              )}
            </div>
          </div>
          <div className="flex flex-col justify-center gap-4 bg-slate-50 p-10 lg:p-12">
            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
              Quick paths
            </p>
            <div className="space-y-3">
              <Link
                to="/bookings"
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-black text-slate-800 shadow-sm transition hover:border-teal-200 hover:shadow-md"
              >
                <span className="flex items-center gap-3">
                  <Receipt className="text-teal-600" size={22} />
                  Booking & payment history
                </span>
                <ArrowRight size={18} className="text-slate-400" />
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50 px-5 py-4 text-sm font-black text-violet-900 shadow-sm transition hover:bg-violet-100"
                >
                  <span className="flex items-center gap-3">
                    <Shield size={22} />
                    Admin console
                  </span>
                  <ArrowRight size={18} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-black text-slate-900">Where to next?</h2>
        <p className="mt-2 text-sm text-slate-600">
          Jump into the main areas of the app — Explore stays separate from this
          home landing.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {categoryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div
                  className={`bg-gradient-to-br p-6 text-white ${card.className}`}
                >
                  <Icon size={28} strokeWidth={2} />
                  <h3 className="mt-4 text-xl font-black">{card.title}</h3>
                </div>
                <p className="p-5 text-sm leading-relaxed text-slate-600">
                  {card.desc}
                </p>
                <p className="px-5 pb-5 text-xs font-black uppercase text-teal-700">
                  Open →
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {!isAdmin && token && (
        <section className="rounded-[2rem] border border-teal-100 bg-gradient-to-br from-teal-50/80 to-white p-8 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">Your overview</h2>
          <p className="mt-2 text-sm text-slate-600">
            A light snapshot of your trips — admins use the management console
            instead.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <p className="text-xs font-black uppercase text-slate-400">
                Active trips
              </p>
              <p className="mt-2 text-3xl font-black text-teal-800">
                {loadingTrips ? "…" : trips.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:col-span-2">
              <p className="text-xs font-black uppercase text-slate-400">
                Next departure
              </p>
              {upcomingTrips.length === 0 ? (
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  No dated trips yet — create one from templates or My Trips.
                </p>
              ) : (
                <p className="mt-2 text-lg font-black text-slate-900">
                  {upcomingTrips[0].title}{" "}
                  <span className="text-sm font-bold text-slate-500">
                    · {formatShort(upcomingTrips[0].startDate)}
                  </span>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {isAdmin && (
        <section className="rounded-[2rem] border border-violet-200 bg-violet-50/60 p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-black text-violet-950">
                Administrator
              </h2>
              <p className="mt-2 text-sm text-violet-900/80">
                Consumer trip overview is hidden. Use the admin console for
                catalog, users, bookings, and templates.
              </p>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center rounded-2xl bg-violet-900 px-6 py-3.5 text-sm font-black text-white hover:bg-violet-950"
            >
              Open admin console
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Your trips</h2>
            <p className="mt-2 text-sm text-slate-600">
              Recently updated plans in your account.
            </p>
          </div>
          {token && !isAdmin && (
            <Link
              to="/trips"
              className="text-sm font-black text-teal-700 hover:underline"
            >
              View all
            </Link>
          )}
        </div>

        {!token ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
            <Sparkles className="mx-auto text-teal-600" size={36} />
            <h3 className="mt-4 text-xl font-black text-slate-900">
              Start your trip now
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Log in to save itineraries, invite friends, and attach hotel
              bookings.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-6 rounded-2xl bg-teal-700 px-6 py-3 text-sm font-black text-white hover:bg-teal-800"
            >
              Log in to continue
            </button>
          </div>
        ) : loadingTrips ? (
          <p className="mt-8 text-center text-slate-500">Loading trips…</p>
        ) : trips.length === 0 ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-teal-200 bg-teal-50/40 p-12 text-center">
            <h3 className="text-xl font-black text-teal-900">
              Start your trip now
            </h3>
            <p className="mt-2 text-sm text-teal-800/90">
              You have no trips yet. Try a template or open Explore to save
              places.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/trip-templates"
                className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white"
              >
                Browse templates
              </Link>
              <Link
                to="/explore"
                className="rounded-2xl border-2 border-teal-700 bg-white px-5 py-3 text-sm font-black text-teal-800"
              >
                Explore places
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {trips.slice(0, 4).map((trip) => (
              <Link
                key={trip._id}
                to={`/trips/${trip._id}`}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-200 hover:shadow-md"
              >
                <p className="text-xs font-black uppercase text-slate-400">
                  Trip
                </p>
                <h3 className="mt-1 text-lg font-black text-slate-900">
                  {trip.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {trip.destination || "Malaysia"} ·{" "}
                  {formatShort(trip.startDate) || "Dates open"} –{" "}
                  {formatShort(trip.endDate) || "—"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Featured templates
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {loadingTpl
                ? "Loading…"
                : "Starter outlines you can turn into editable trips."}
            </p>
          </div>
          <Link
            to="/trip-templates"
            className="text-sm font-black text-teal-700 hover:underline"
          >
            All templates
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {templatesPreview.map((tpl) => (
            <div
              key={tpl._id}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
            >
              <p className="text-sm font-black text-slate-900">{tpl.title}</p>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {tpl.state} · {tpl.duration}
              </p>
            </div>
          ))}
          {!loadingTpl && templatesPreview.length === 0 && (
            <p className="text-sm text-slate-500">No templates to preview.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
