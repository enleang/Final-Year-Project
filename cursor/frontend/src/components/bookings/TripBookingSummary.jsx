import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
  bookingReceiptPath,
  hotelSearchPath,
} from "../../utils/bookingPaths";

const formatDate = (dateValue) => {
  if (!dateValue) return "-";

  return new Date(dateValue).toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatPaymentStatus = (status) => {
  if (status === "paid_simulated") return "Paid";
  if (status === "simulation_only") return "Added to Cart";
  if (status === "pending") return "Payment pending";

  return String(status || "Added to Cart");
};

function TripBookingSummary({ tripId }) {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get(`/bookings/trip/${tripId}`);
      setBookings(res.data || []);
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

  const handleRemoveHotel = async (bookingId) => {
    const confirmRemove = window.confirm(
      "Remove this hotel from your trip cart?"
    );

    if (!confirmRemove) return;

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setMessage("Hotel removed from cart.");
      await fetchBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to remove hotel.");
    }
  };

  const handleSandboxPayment = async (bookingId) => {
    const confirmPay = window.confirm(
      "Confirm sandbox payment? No real money will be charged."
    );

    if (!confirmPay) return;

    try {
      await api.patch(`/bookings/${bookingId}/pay-sandbox`);

      window.alert("Sandbox payment successful. Receipt is ready.");

      await fetchBookings();

      navigate(bookingReceiptPath(bookingId, tripId, "view=receipt"));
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
            Hotel rooms added to cart and confirmed sandbox bookings for this
            trip.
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
          Loading hotel bookings...
        </div>
      ) : activeBookings.length === 0 ? (
        <div className="mt-5 rounded-3xl bg-slate-50 p-8 text-center">
          <p className="text-3xl">🏨</p>

          <h3 className="mt-3 text-lg font-black text-slate-900">
            No hotel added yet
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Add a hotel room to cart or confirm a sandbox booking from the hotel
            page.
          </p>

          <button
            type="button"
            onClick={() => navigate(hotelSearchPath(tripId))}
            className="mt-5 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
          >
            Find Hotels
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {activeBookings.map((booking) => {
            const isPaid = booking.paymentStatus === "paid_simulated";
            const isHotel = booking.type === "hotel";

            return (
              <article
                key={booking._id}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-black uppercase text-teal-700">
                        {isHotel ? "Hotel" : "Theme Park"}
                      </span>

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black uppercase text-emerald-700">
                        {booking.status === "confirmed"
                          ? "Active"
                          : booking.status}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                          isPaid
                            ? "bg-blue-100 text-blue-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {formatPaymentStatus(booking.paymentStatus)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-black text-slate-900">
                      {booking.itemName}
                    </h3>

                    <p className="mt-1 text-sm font-semibold text-slate-500">
                      {booking.location || "No location provided"}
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
                          {isHotel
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
                          {isHotel
                            ? `${booking.rooms || 1} room(s) · ${
                                booking.guests || 1
                              } guest(s)`
                            : `${booking.quantity || 1} ticket(s)`}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs font-black uppercase text-slate-400">
                          Provider
                        </p>
                        <p className="mt-1 font-bold capitalize text-slate-800">
                          {String(booking.paymentProvider || "-").replaceAll(
                            "_",
                            " "
                          )}
                        </p>
                      </div>
                    </div>

                    {(booking.guestInfo?.givenName ||
                      booking.guestInfo?.surname) && (
                      <div className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm">
                        <p className="text-xs font-black uppercase text-slate-400">
                          Guest
                        </p>
                        <p className="mt-1 font-bold text-slate-800">
                          {booking.guestInfo?.givenName}{" "}
                          {booking.guestInfo?.surname}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="rounded-3xl bg-white p-5 lg:min-w-[230px] lg:text-right">
                    <p className="text-sm font-semibold text-slate-400">
                      Total Amount
                    </p>

                    <p className="mt-1 text-3xl font-black text-slate-900">
                      RM {Number(booking.totalPrice || 0).toFixed(2)}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-400">
                      Sandbox simulation
                    </p>

                    {!isPaid && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              bookingReceiptPath(
                                booking._id,
                                tripId,
                                "view=room"
                              )
                            )
                          }
                          className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-700"
                        >
                          View Room Details
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSandboxPayment(booking._id)}
                          className="mt-3 w-full rounded-2xl bg-teal-600 px-4 py-3 text-sm font-black text-white hover:bg-teal-700"
                        >
                          Confirm Sandbox Payment
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveHotel(booking._id)}
                          className="mt-3 w-full rounded-2xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-600 hover:bg-rose-100"
                        >
                          Remove Hotel
                        </button>
                      </>
                    )}

                    {isPaid && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              bookingReceiptPath(
                                booking._id,
                                tripId,
                                "view=room"
                              )
                            )
                          }
                          className="mt-4 w-full rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
                        >
                          View Room Details
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              bookingReceiptPath(
                                booking._id,
                                tripId,
                                "view=receipt"
                              )
                            )
                          }
                          className="mt-3 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-700"
                        >
                          View Receipt
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TripBookingSummary;