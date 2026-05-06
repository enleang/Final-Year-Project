import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronRight,
  CreditCard,
  Loader2,
  Receipt,
} from "lucide-react";

import api from "../services/api";
import { bookingReceiptPath } from "../utils/bookingPaths";

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const paymentLabel = (status) => {
  if (status === "paid_simulated") return "Paid";
  if (status === "simulation_only") return "In cart";
  return String(status || "—");
};

function BookingHistory() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");
      const res = await api.get("/bookings/my");
      setBookings(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setMessage("Please log in to view booking history.");
      setLoading(false);
      return;
    }
    fetchBookings();
  }, [token, fetchBookings]);

  const sorted = useMemo(() => {
    return [...bookings].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [bookings]);

  if (!token) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="text-slate-600">{message}</p>
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="mt-6 rounded-2xl bg-teal-700 px-6 py-3 text-sm font-black text-white"
        >
          Log in
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-8">
      <header className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-black uppercase tracking-wide text-teal-700">
          Payments & bookings
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-900">
          Booking history
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Open any row for the full receipt or room details. Trip-linked and
          standalone hotel bookings appear together.
        </p>
      </header>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-slate-500">
            <Loader2 className="animate-spin" size={20} />
            Loading…
          </div>
        ) : sorted.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No bookings yet.{" "}
            <button
              type="button"
              onClick={() => navigate("/hotels")}
              className="font-black text-teal-700 hover:underline"
            >
              Browse hotels
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sorted.map((b) => {
              const tripRef = b.trip;
              const tripId = tripRef?._id || tripRef || null;
              const paid = b.paymentStatus === "paid_simulated";

              return (
                <li key={b._id}>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        bookingReceiptPath(
                          b._id,
                          tripId,
                          paid ? "view=receipt" : "view=room"
                        )
                      )
                    }
                    className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-slate-900">{b.itemName}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {b.referenceNo} · {b.location || "—"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(b.startDate)} – {formatDate(b.endDate)}
                        </span>
                        {tripRef?.title && (
                          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-teal-800">
                            Trip: {tripRef.title}
                          </span>
                        )}
                        {!tripRef && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                            Standalone booking
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-black text-slate-900">
                          RM {Number(b.totalPrice || 0).toFixed(2)}
                        </p>
                        <p
                          className={`text-xs font-black ${
                            paid ? "text-emerald-600" : "text-amber-600"
                          }`}
                        >
                          {paymentLabel(b.paymentStatus)}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
                        {paid ? (
                          <Receipt size={20} />
                        ) : (
                          <CreditCard size={20} />
                        )}
                      </span>
                      <ChevronRight className="hidden text-slate-300 md:block" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default BookingHistory;
