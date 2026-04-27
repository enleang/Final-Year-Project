import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  const [trips, setTrips] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    destination: "Malaysia",
    startDate: "",
    endDate: "",
  });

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

    if (!form.title || !form.startDate || !form.endDate) {
      setMessage("Please enter trip name, start date and end date.");
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);

    if (start > end) {
      setMessage("End date cannot be earlier than start date.");
      return;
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