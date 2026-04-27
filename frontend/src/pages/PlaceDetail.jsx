import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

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

  const handleAddToItinerary = async () => {
    const token = localStorage.getItem("token");
    const isGuest = localStorage.getItem("guest") === "true";

    if (isGuest || !token) {
      showToast("Please login to save places into your itinerary.", "error");
      return;
    }

    try {
      const res = await api.post(
        "/itinerary/add",
        { placeId: place._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showToast(res.data.message || "Place added to itinerary.", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to add place.", "error");
    }
  };

  if (loading) {
    return <p className="text-center py-10">Loading place details...</p>;
  }

  if (!place) {
    return <p className="text-center py-10 text-red-600">Place not found.</p>;
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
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


      <Link
        to="/"
        className="inline-block mb-4 text-teal-700 font-medium hover:underline"
      >
        ← Back to Home
      </Link>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <img
          src={place.image || "https://via.placeholder.com/1000x500?text=No+Image"}
          alt={place.name}
          className="w-full h-[380px] object-cover"
        />

        <div className="p-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">
            {place.name}
          </h1>

          <div className="grid sm:grid-cols-2 gap-4 mb-6 text-slate-700">
            <p>
              <span className="font-semibold">State:</span> {place.state}
            </p>
            <p>
              <span className="font-semibold">Category:</span> {place.category}
            </p>
            <p>
              <span className="font-semibold">Location:</span>{" "}
              {place.locationName || "-"}
            </p>
            <p>
              <span className="font-semibold">Estimated Cost:</span> RM{" "}
              {place.estimatedCost ?? 0}
            </p>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Description
            </h2>
            <p className="text-slate-600 leading-7">{place.description}</p>
          </div>

          <button
            onClick={handleAddToItinerary}
            className="rounded-xl bg-teal-700 px-6 py-3 text-white font-semibold hover:bg-teal-800 transition"
          >
            Add to Itinerary
          </button>
        </div>
      </div>
    </div>
  );
}

export default PlaceDetail;