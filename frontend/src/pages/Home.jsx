import { useEffect, useState } from "react";
import api from "../services/api";
import PlaceCard from "../components/PlaceCard";

function Home() {
  const [hotPlaces, setHotPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchHotPlaces = async () => {
      try {
        const res = await api.get("/places?featured=true");
        setHotPlaces(res.data);
      } catch  {
        setMessage("Failed to load hot places.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotPlaces();
  }, []);

  const handleAddToItinerary = async (placeId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first to add places.");
      return;
    }

    try {
      const res = await api.post(
        "/itineraries/add",
        { placeId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(res.data.message || "Place added to itinerary.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to add place.");
    }
  };

  return (
    <div className="space-y-12">
      <section className="text-center py-14">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
          Explore Malaysia Your Way
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Discover popular attractions and build your own travel itinerary.
        </p>
      </section>

      {message && (
        <div className="rounded-lg bg-amber-100 px-4 py-3 text-amber-800">
          {message}
        </div>
      )}

      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">
          Hot Places to Go
        </h2>

        {loading ? (
          <p className="text-slate-600">Loading hot places...</p>
        ) : hotPlaces.length === 0 ? (
          <p className="text-slate-600">No hot places found.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotPlaces.map((place) => (
              <PlaceCard
                key={place._id}
                place={place}
                onAddToItinerary={handleAddToItinerary}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;