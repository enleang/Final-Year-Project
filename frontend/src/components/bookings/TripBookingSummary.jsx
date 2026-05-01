import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const formatDate = (dateValue) => {
  if (!dateValue) return "-";

  return new Date(dateValue).toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function TripBookingSummary({ tripId }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            setMessage("");

            const res = await api.get(`/bookings/trip/${tripId}`);
            setBookings(res.data);
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to load bookings.");
        } finally {
            setLoading(false);
        }
    }, [tripId]);

  useEffect(() => {
  if (tripId) {
    fetchBookings();
  }
}, [tripId, fetchBookings]);

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm("Cancel this sandbox booking?");

    if (!confirmCancel) return;

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setMessage("Booking cancelled.");
      fetchBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to cancel booking.");
    }
  };

  const handleBillplzPayment = async (bookingId) => {
  const confirmPay = window.confirm(
    "Proceed to Billplz sandbox payment? No real money will be charged."
  );

  if (!confirmPay) return;

  try {
    const res = await api.post(`/bookings/${bookingId}/pay-billplz`);

    if (res.data.billUrl) {
      window.location.href = res.data.billUrl;
    } else {
      setMessage("Billplz bill created, but payment URL was not returned.");
    }
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to create Billplz payment."
    );
  }
};

  const handleSandboxPayment = async (bookingId) => {
  const confirmPay = window.confirm(
    "Proceed with sandbox payment? No real money will be charged."
  );

  if (!confirmPay) return;

  try {
    await api.patch(`/bookings/${bookingId}/pay-sandbox`);
    setMessage("Sandbox payment completed.");
    fetchBookings();
  } catch (error) {
    setMessage(error.response?.data?.message || "Failed to complete payment.");
  }
};

const activeBookings = bookings.filter((booking) => {
  const status = String(booking.status || "").toLowerCase();

  return status !== "cancelled" && status !== "canceled";
});

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
            Trip Hotel
          </p>

          <h2 className="mt-1 text-2xl font-black text-slate-900">
            Trip Hotel Booking
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Active hotel bookings saved for this trip.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchBookings}
          className="w-fit rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200"
        >
          Refresh
        </button>
      </div>

      {message && (
        <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      {loading ? (
        <div className="mt-5 rounded-3xl bg-slate-50 p-8 text-center text-sm font-semibold text-slate-500">
          Loading bookings...
        </div>
      ) : activeBookings.length === 0 ? (
        <div className="mt-5 rounded-3xl bg-slate-50 p-8 text-center">
          <p className="text-3xl">🧾</p>
          <h3 className="mt-3 text-lg font-black text-slate-900">
            No bookings yet
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Search hotels or theme park tickets and your selected booking will
            appear here.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {activeBookings.map((booking) => (
            <article
              key={booking._id}
              className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-black uppercase text-teal-700">
                      {booking.type === "hotel" ? "Hotel" : "Theme Park"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                        booking.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {booking.status}
                    </span>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black uppercase text-amber-700">
                      {booking.paymentStatus}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-black text-slate-900">
                    {booking.itemName}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    {booking.location}
                  </p>

                  <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white px-4 py-3">
                      <p className="text-xs font-black uppercase text-slate-400">
                        Reference No.
                      </p>
                      <p className="mt-1 font-bold text-slate-800">
                        {booking.referenceNo}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white px-4 py-3">
                      <p className="text-xs font-black uppercase text-slate-400">
                        Date
                      </p>
                      <p className="mt-1 font-bold text-slate-800">
                        {booking.type === "hotel"
                          ? `${formatDate(booking.startDate)} → ${formatDate(
                              booking.endDate
                            )}`
                          : formatDate(booking.startDate)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white px-4 py-3">
                      <p className="text-xs font-black uppercase text-slate-400">
                        Details
                      </p>
                      <p className="mt-1 font-bold text-slate-800">
                        {booking.type === "hotel"
                          ? `${booking.guests || 1} room(s)`
                          : `${booking.quantity || 1} ticket(s)`}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white px-4 py-3">
                      <p className="text-xs font-black uppercase text-slate-400">
                        Provider
                      </p>
                      <p className="mt-1 font-bold text-slate-800">
                        {booking.paymentProvider}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-5 lg:min-w-[220px] lg:text-right">
                  <p className="text-sm font-semibold text-slate-400">
                    Total Amount
                  </p>

                  <p className="mt-1 text-3xl font-black text-slate-900">
                    RM {booking.totalPrice}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-400">
                    Simulation only
                  </p>

                  {booking.status !== "cancelled" &&
                    booking.paymentStatus !== "paid_simulated" && (
                        <button
                        type="button"
                        onClick={() => handleSandboxPayment(booking._id)}
                        className="mt-4 w-full rounded-2xl bg-teal-600 px-4 py-3 text-sm font-black text-white hover:bg-teal-700"
                        >
                        Pay Sandbox
                        </button>
                    )}

                    {booking.status !== "cancelled" &&
                        booking.paymentStatus !== "paid_simulated" && (
                            <button
                            type="button"
                            onClick={() => handleBillplzPayment(booking._id)}
                            className="mt-4 w-full rounded-2xl bg-teal-600 px-4 py-3 text-sm font-black text-white hover:bg-teal-700"
                            >
                            Pay with Billplz Sandbox
                            </button>
                        )}

                  {booking.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(booking._id)}
                      className="mt-4 w-full rounded-2xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-600 hover:bg-rose-100"
                    >
                      Cancel Booking
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate(`/trips/${tripId}/bookings/${booking._id}`)}
                    className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-700"
                  >
                    View Receipt
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default TripBookingSummary;