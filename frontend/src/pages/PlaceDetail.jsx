import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Star,
  Ticket,
} from "lucide-react";

import api from "../services/api";
import SaveToTripDropdown from "../components/trips/SaveToTripDropdown";

const DEFAULT_PLACE_IMAGE =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";

const CATEGORY_FALLBACK_IMAGES = {
  "City Landmark":
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
  "Theme Park":
    "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&w=1200&q=80",
  Nature:
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
  Culture:
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
  "Food Street":
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
  "Historical Site":
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
  "Religious Site":
    "https://images.unsplash.com/photo-1518002054494-3a6f94352e9d?auto=format&fit=crop&w=1200&q=80",
  "Family Activity":
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
  Beach:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  Island:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  Entertainment:
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
};

const getPlaceImage = (place) => {
  if (place.image && place.image.trim()) {
    return place.image;
  }

  return CATEGORY_FALLBACK_IMAGES[place.category] || DEFAULT_PLACE_IMAGE;
};

const handlePlaceImageError = (e, place) => {
  const fallback =
    CATEGORY_FALLBACK_IMAGES[place.category] || DEFAULT_PLACE_IMAGE;

  if (e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback;
  }
};

function PlaceDetail() {
  const { id } = useParams();

  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({
    text: "",
    type: "",
  });

  const showToast = (text, type = "success") => {
    setToast({ text, type });

    setTimeout(() => {
      setToast({ text: "", type: "" });
    }, 3000);
  };

  useEffect(() => {
    const fetchPlace = async () => {
      try {
        const res = await api.get(`/places/${id}`);
        setPlace(res.data);
      } catch {
        showToast("Failed to load place details.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchPlace();
  }, [id]);

  if (loading) {
    return <p className="py-10 text-center">Loading place details...</p>;
  }

  if (!place) {
    return <p className="py-10 text-center text-red-600">Place not found.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl py-8">
      {toast.text && (
        <div
          className={`fixed right-6 top-24 z-50 rounded-2xl border px-5 py-4 text-sm font-bold shadow-lg ${
            toast.type === "success"
              ? "border-green-200 bg-green-100 text-green-800"
              : "border-red-200 bg-red-100 text-red-800"
          }`}
        >
          {toast.text}
        </div>
      )}

      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-black text-teal-700 shadow-sm hover:bg-teal-50"
      >
        <ArrowLeft size={18} />
        Back to Explore
      </Link>

      <div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm">
        <div className="relative h-[420px] bg-slate-100">
          <img
            src={getPlaceImage(place)}
            alt={place.name}
            onError={(e) => handlePlaceImageError(e, place)}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />

          <div className="absolute bottom-8 left-8 right-8 text-white">
            <div className="mb-4 flex flex-wrap gap-2">
              {place.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-xs font-black text-yellow-950">
                  <Star size={14} fill="currentColor" />
                  Featured
                </span>
              )}

              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black backdrop-blur">
                {place.category}
              </span>

              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black backdrop-blur">
                {place.state}
              </span>
            </div>

            <h1 className="max-w-4xl text-4xl font-black md:text-6xl">
              {place.name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
              <MapPin size={18} />
              {place.locationName || place.state}
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_340px]">
          <main>
            <section className="rounded-[2rem] bg-slate-50 p-6">
              <h2 className="text-2xl font-black text-slate-900">
                About this place
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {place.description}
              </p>
            </section>

            <section className="mt-6 grid gap-4 md:grid-cols-2">
              <InfoCard
                icon={<Clock size={20} />}
                label="Opening Hours"
                value={place.openingHours}
              />

              <InfoCard
                icon={<Phone size={20} />}
                label="Phone"
                value={place.phone || "Not available"}
              />

              <InfoCard
                icon={<Ticket size={20} />}
                label="Estimated Cost"
                value={`RM ${place.estimatedCost ?? 0}`}
              />

              <InfoCard
                icon={<CalendarPlus size={20} />}
                label="Suggested Duration"
                value={place.duration || "Flexible"}
              />
            </section>

            {place.bestTimeToVisit && (
              <section className="mt-6 rounded-[2rem] bg-teal-50 p-6">
                <h2 className="text-lg font-black text-teal-900">
                  Best time to visit
                </h2>

                <p className="mt-2 text-sm font-semibold text-teal-800">
                  {place.bestTimeToVisit}
                </p>
              </section>
            )}

            {place.tags?.length > 0 && (
              <section className="mt-6">
                <h2 className="text-lg font-black text-slate-900">Tags</h2>

                <div className="mt-3 flex flex-wrap gap-2">
                  {place.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </main>

          <aside className="h-fit rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">
              Save this stop
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Save this place into an existing trip or create a new plan.
            </p>

            <div className="mt-5 flex justify-start">
              <SaveToTripDropdown placeId={place._id} />
            </div>

            {place.website && (
              <a
                href={place.website}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
              >
                <ExternalLink size={18} />
                Official Website
              </a>
            )}

            <div className="mt-5 rounded-2xl bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-800">Travel note</p>
              <p className="mt-1 text-xs leading-5 text-amber-700">
                Opening hours and phone numbers should be verified before actual
                travel because they may change.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          {icon}
        </div>

        <div>
          <p className="text-xs font-black uppercase text-slate-400">{label}</p>
          <p className="mt-1 text-sm font-bold text-slate-800">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default PlaceDetail;