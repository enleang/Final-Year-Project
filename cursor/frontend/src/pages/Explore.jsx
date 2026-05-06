import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, MapPin, Search, Sparkles, Star } from "lucide-react";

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

const states = [
  "All",
  "Kuala Lumpur",
  "Selangor",
  "Penang",
  "Melaka",
  "Johor",
  "Kedah",
  "Pahang",
  "Perak",
  "Sabah",
  "Sarawak",
];

const categories = [
  "All",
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

function Explore() {
  const navigate = useNavigate();

  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        setMessage("");

        const res = await api.get("/places");
        setPlaces(res.data || []);
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load places.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, []);

  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      if (place.isCustom) return false;
      if (place.isPrivate) return false;

      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        !keyword ||
        place.name?.toLowerCase().includes(keyword) ||
        place.state?.toLowerCase().includes(keyword) ||
        place.category?.toLowerCase().includes(keyword) ||
        place.description?.toLowerCase().includes(keyword) ||
        place.locationName?.toLowerCase().includes(keyword) ||
        place.tags?.some((tag) => tag.toLowerCase().includes(keyword));

      const matchesState =
        selectedState === "All" || place.state === selectedState;

      const matchesCategory =
        selectedCategory === "All" || place.category === selectedCategory;

      return matchesSearch && matchesState && matchesCategory;
    });
  }, [places, search, selectedState, selectedCategory]);

  const featuredPlaces = useMemo(() => {
    return filteredPlaces.filter((place) => place.featured).slice(0, 6);
  }, [filteredPlaces]);

  const otherPlaces = useMemo(() => {
    return filteredPlaces.filter((place) => !place.featured);
  }, [filteredPlaces]);

  const displayedPlaces = [...featuredPlaces, ...otherPlaces];

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-teal-800 via-emerald-700 to-cyan-700 px-6 py-10 text-white shadow-sm md:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-black uppercase tracking-wide text-teal-50 backdrop-blur">
              <Compass size={18} />
              Explore Malaysia
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
              Discover places for your next trip.
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-teal-50 md:text-base">
              Browse attractions, food streets, theme parks, nature spots, and
              cultural places across Malaysia.
            </p>
          </div>

          <div className="rounded-[2rem] bg-white/15 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-700">
                <Sparkles size={24} />
              </div>

              <div>
                <p className="text-sm font-black">Save places to trips</p>
                <p className="mt-1 text-xs leading-5 text-teal-50">
                  Click the + button to save a place into an existing trip or create a new plan.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-[2rem] bg-white p-4 text-slate-900 shadow-xl">
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px]">
            <div className="relative">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search place, state, category..."
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 pl-12 text-sm font-semibold outline-none focus:border-teal-500"
              />
            </div>

            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state === "All" ? "All States" : state}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      {loading ? (
        <div className="rounded-[2rem] bg-white p-10 text-center text-sm font-semibold text-slate-500 shadow-sm">
          Loading Malaysia places...
        </div>
      ) : displayedPlaces.length === 0 ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-black text-slate-900">No place found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try another search keyword, state, or category.
          </p>
        </div>
      ) : (
        <section>
          <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-teal-700">
                Malaysia Places
              </p>
              <h2 className="mt-1 text-3xl font-black text-slate-900">
                Explore attractions
              </h2>
            </div>

            <p className="text-sm font-bold text-slate-400">
              {displayedPlaces.length} result(s)
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {displayedPlaces.map((place) => (
              <PlaceCard
                key={place._id}
                place={place}
                onClick={() => navigate(`/places/${place._id}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlaceCard({ place, onClick }) {
  return (
    <article className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left"
      >
        <div className="relative h-56 overflow-hidden rounded-t-[2rem] bg-slate-100">
          <img
            src={getPlaceImage(place)}
            alt={place.name}
            onError={(e) => handlePlaceImageError(e, place)}
            className="h-full w-full object-cover"
          />

          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            {place.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-xs font-black text-yellow-950 shadow-sm">
                <Star size={13} fill="currentColor" />
                Featured
              </span>
            )}

            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-black text-slate-700 shadow-sm">
              {place.category}
            </span>
          </div>
        </div>

        <div className="p-5 pr-20">
          <h3 className="line-clamp-1 text-xl font-black text-slate-900">
            {place.name}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-500">
            <MapPin size={16} className="text-teal-700" />
            {place.state}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {place.estimatedCost > 0 && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-black text-emerald-800">
                From RM {place.estimatedCost}
              </span>
            )}
            {place.openingHours &&
              place.openingHours !==
                "Please check official opening hours before visiting." && (
              <span className="line-clamp-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                {place.openingHours}
              </span>
            )}
            {place.duration && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                {place.duration}
              </span>
            )}
          </div>
        </div>
      </button>

      <div className="absolute bottom-5 right-5">
        <SaveToTripDropdown placeId={place._id} />
      </div>
    </article>
  );
}

export default Explore;