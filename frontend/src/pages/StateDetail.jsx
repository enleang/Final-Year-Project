import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import PlaceCard from "../components/PlaceCard";

const stateInfo = {
  "Kuala Lumpur": {
    title: "Kuala Lumpur Travel Guide",
    image:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80",
    description:
      "Kuala Lumpur is Malaysia’s capital city, known for modern skyscrapers, shopping malls, cultural landmarks, food streets, and nightlife. It is a great starting point for travellers who want city attractions and easy transportation.",
  },
  Penang: {
    title: "Penang Travel Guide",
    image:
      "https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&w=1400&q=80",
    description:
      "Penang is famous for George Town heritage streets, colourful street art, temples, beaches, and world-famous local food. It is perfect for travellers who enjoy culture, history, photography, and food hunting.",
  },
  Melaka: {
    title: "Melaka Travel Guide",
    image:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80",
    description:
      "Melaka is a historical state filled with colonial buildings, museums, riverside views, night markets, and unique cultural heritage. It is ideal for travellers who love history and relaxing city walks.",
  },
  Johor: {
    title: "Johor Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    description:
      "Johor offers theme parks, islands, shopping destinations, local food, and family-friendly attractions. It is also a popular gateway between Malaysia and Singapore.",
  },
  Kedah: {
    title: "Kedah Travel Guide",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    description:
      "Kedah is known for peaceful rice fields, traditional villages, and Langkawi’s beautiful beaches. It is suitable for nature lovers and travellers looking for a slower travel experience.",
  },
  Kelantan: {
    title: "Kelantan Travel Guide",
    image:
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1400&q=80",
    description:
      "Kelantan is rich in Malay traditions, handicrafts, local markets, traditional performances, and authentic food. It is a great destination to experience cultural heritage.",
  },
  "Negeri Sembilan": {
    title: "Negeri Sembilan Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    description:
      "Negeri Sembilan is known for Minangkabau culture, traditional architecture, beaches, and relaxing nature spots. It is suitable for short getaways and cultural exploration.",
  },
  Pahang: {
    title: "Pahang Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    description:
      "Pahang is home to highlands, rainforests, beaches, and national parks. Travellers can enjoy cool weather, outdoor adventures, and natural landscapes.",
  },
  Perak: {
    title: "Perak Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    description:
      "Perak offers limestone caves, heritage towns, temples, local food, and nature attractions. It is a good choice for travellers who enjoy history and scenic places.",
  },
  Perlis: {
    title: "Perlis Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    description:
      "Perlis is Malaysia’s smallest state, offering peaceful countryside, limestone hills, farms, and local charm. It is suitable for calm and simple travel experiences.",
  },
  Sabah: {
    title: "Sabah Travel Guide",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    description:
      "Sabah is famous for Mount Kinabalu, islands, wildlife, diving spots, and adventure tourism. It is perfect for travellers who love nature and outdoor activities.",
  },
  Sarawak: {
    title: "Sarawak Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    description:
      "Sarawak is known for rainforests, caves, longhouses, indigenous culture, and riverfront cities. It is a unique destination for culture and nature exploration.",
  },
  Selangor: {
    title: "Selangor Travel Guide",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    description:
      "Selangor offers city attractions, nature parks, shopping malls, theme parks, and food destinations. It is suitable for both short trips and family travel.",
  },
  Terengganu: {
    title: "Terengganu Travel Guide",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    description:
      "Terengganu is famous for islands, beaches, traditional crafts, Islamic heritage, and seafood. It is ideal for beach holidays and cultural experiences.",
  },
};

function StateDetail() {
    const { state } = useParams();
    const decodedState = decodeURIComponent(state);

    const info = stateInfo[decodedState] || {
        title: `${decodedState} Travel Guide`,
        image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
        description:
        "Explore popular attractions, restaurants, culture, history, and travel experiences in this destination.",
    };

    const [places, setPlaces] = useState([]);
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
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/places?state=${decodedState}`);
        setPlaces(res.data);
      } catch {
        showToast("Failed to load places.","error");
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, [decodedState]);

const handleAddToItinerary = async (placeId) => {
  const token = localStorage.getItem("token");
  const isGuest = localStorage.getItem("guest") === "true";

  if (isGuest || !token) {
    showToast("Please login to save places into your itinerary.", "error");
    return;
  }

  try {
    const res = await api.post(
      "/itinerary/add",
      { placeId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    showToast(res.data.message || "Place added to itinerary.", "success");
  } catch (error) {
    console.error("Add itinerary error:", error.response?.data || error.message);
    showToast(error.response?.data?.message || "Failed to add place.", "error");
  }
};
  const restaurants = places.filter(
    (place) => place.category?.toLowerCase() === "restaurant"
  );

  const culture = places.filter((place) => {
    const category = place.category?.toLowerCase();
    return (
      category === "culture" ||
      category === "history" ||
      category === "tradition"
    );
  });

  const popularPlaces = places.filter((place) => {
    const category = place.category?.toLowerCase();
    return (
      category !== "restaurant" &&
      category !== "culture" &&
      category !== "history" &&
      category !== "tradition"
    );
  });

  return (
    <div className="space-y-12">
      <section className="relative -mx-4 -mt-6 mb-24 overflow-hidden">
        <div className="h-[360px] md:h-[430px]">
          <img
            src={info.image}
            alt={decodedState}
            className="h-full w-full object-cover scale-105 transition-transform duration-[3000ms] hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/50" />
        </div>

        <div className="absolute left-1/2 -bottom-16 w-[90%] max-w-5xl -translate-x-1/2">
          <div className="rounded-3xl bg-white p-8 md:p-10 shadow-2xl border border-slate-100">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
              Malaysia Guide
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              {info.title}
            </h1>

            <p className="text-slate-600 leading-7 max-w-3xl">
              {info.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700">
                Popular Places
              </span>
              <span className="rounded-full bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700">
                Local Food
              </span>
              <span className="rounded-full bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700">
                Culture & History
              </span>
            </div>
          </div>
        </div>
      </section>

    {toast.text && (
        <div
            className={`fixed right-6 top-24 z-50 rounded-xl px-5 py-4 shadow-lg border ${
            toast.type === "success"
                ? "bg-green-100 text-green-800 border-green-200"
                : "bg-red-100 text-red-800 border-red-200"
            }`}
        >
            {toast.text}
        </div>
    )}


      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : places.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            No places found for {decodedState} yet.
          </h2>
          <p className="text-slate-600">
            Add places in MongoDB with state value exactly as "{decodedState}".
          </p>
        </div>
      ) : (
        <>
          <Section
            title="Popular Places"
            subtitle="Explore attractions and landmarks recommended for your trip."
            items={popularPlaces}
            onAddToItinerary={handleAddToItinerary}
          />

          <Section
            title="Restaurants to Eat"
            subtitle="Discover food spots and local restaurants for your travel plan."
            items={restaurants}
            onAddToItinerary={handleAddToItinerary}
          />

          <Section
            title="Tradition and History"
            subtitle="Learn about cultural attractions, heritage spots, and historical experiences."
            items={culture}
            onAddToItinerary={handleAddToItinerary}
          />
        </>
      )}
    </div>
  );
}

function Section({ title, subtitle, items, onAddToItinerary }) {
  if (items.length === 0) return null;

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="mt-1 text-slate-500">{subtitle}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((place) => (
          <PlaceCard
            key={place._id}
            place={place}
            onAddToItinerary={onAddToItinerary}
          />
        ))}
      </div>
    </section>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow">
      <div className="h-52 animate-pulse bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default StateDetail;