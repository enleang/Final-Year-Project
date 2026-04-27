import { Link } from "react-router-dom";

function PlaceCard({ place, onAddToItinerary }) {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-slate-100">
      <img
        src={place.image || "https://via.placeholder.com/400x250?text=No+Image"}
        alt={place.name}
        className="w-full h-52 object-cover"
      />

      <div className="p-5">
        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          {place.name}
        </h3>

        <p className="text-sm text-slate-600 mb-1">
          <span className="font-medium">State:</span> {place.state}
        </p>

        <p className="text-sm text-slate-600 mb-1">
          <span className="font-medium">Category:</span> {place.category}
        </p>

        <p className="text-sm text-slate-600 mb-4 line-clamp-3">
          {place.description}
        </p>

        <div className="flex gap-3">
          <Link
            to={`/places/${place._id}`}
            className="flex-1 text-center bg-slate-200 hover:bg-slate-300 text-slate-800 py-2.5 rounded-lg font-medium transition"
          >
            View Details
          </Link>

          <button
            onClick={() => onAddToItinerary(place._id)}
            className="flex-1 bg-teal-700 hover:bg-teal-800 text-white py-2.5 rounded-lg font-medium transition"
          >
            Add to Itinerary
          </button>
        </div>
      </div>
    </div>
  );
}

export default PlaceCard;