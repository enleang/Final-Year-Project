import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../services/api";

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getNights = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;
  const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return nights > 0 ? nights : 1;
};

function BookingReceipt() {
  const { tripId, bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const viewMode = searchParams.get("view");

  const fetchBooking = useCallback(async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get(`/bookings/trip/${tripId}`);

      const foundBooking = (res.data || []).find(
        (item) => item._id === bookingId
      );

      if (!foundBooking) {
        setMessage("Booking record not found.");
        return;
      }

      setBooking(foundBooking);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load booking.");
    } finally {
      setLoading(false);
    }
  }, [tripId, bookingId]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  const nights = useMemo(() => {
    if (!booking) return 1;
    return getNights(booking.startDate, booking.endDate);
  }, [booking]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-10 text-center text-slate-500">
        Loading booking...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-4xl py-10">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black text-slate-900">
            Booking not found
          </h1>

          {message && (
            <p className="mt-2 text-sm font-semibold text-amber-700">
              {message}
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="mt-5 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white"
          >
            Back to Trip
          </button>
        </div>
      </div>
    );
  }

  const isPaid = booking.paymentStatus === "paid_simulated";
  const showReceipt = isPaid && viewMode !== "room";
  const guestName = `${booking.guestInfo?.givenName || ""} ${
    booking.guestInfo?.surname || ""
  }`.trim();

  const handleConfirmPayment = async () => {
    const confirmPay = window.confirm(
      "Confirm sandbox payment? No real money will be charged."
    );

    if (!confirmPay) return;

    try {
      await api.patch(`/bookings/${booking._id}/pay-sandbox`);
      window.alert("Sandbox payment successful.");
      navigate(`/trips/${tripId}/bookings/${booking._id}?view=receipt`);
      await fetchBooking();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to confirm sandbox payment."
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-8">
      <button
        type="button"
        onClick={() => navigate(`/trips/${tripId}`)}
        className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
      >
        ← Back to Trip
      </button>

      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div
          className={`px-6 py-6 text-white ${
            showReceipt
              ? "bg-gradient-to-br from-emerald-600 to-teal-700"
              : "bg-gradient-to-br from-slate-700 to-slate-900"
          }`}
        >
          <p className="text-sm font-black uppercase tracking-wide opacity-90">
            {showReceipt ? "Hotel Booking Receipt" : "Hotel Room Details"}
          </p>

          <h1 className="mt-2 text-3xl font-black">
            {showReceipt ? "Payment Receipt" : "Room Details"}
          </h1>

          <p className="mt-2 text-sm opacity-90">
            {showReceipt
              ? "Your sandbox payment has been completed. This receipt is generated for FYP demonstration only."
              : "Review the saved hotel room details before confirming sandbox payment."}
          </p>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_320px]">
          <main className="space-y-5">
            {message && (
              <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                {message}
              </div>
            )}

            <div className="rounded-3xl bg-slate-50 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    {booking.itemName}
                  </h2>

                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    {booking.location || "No location provided"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-black uppercase text-teal-700">
                    {booking.type === "hotel" ? "Hotel" : "Theme Park"}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                      isPaid
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {isPaid ? "Paid" : "Added to Cart"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard label="Reference No." value={booking.referenceNo} />
              <InfoCard
                label="Booking Status"
                value={isPaid ? "Confirmed" : "Added to Cart"}
              />
              <InfoCard label="Check-in" value={formatDate(booking.startDate)} />
              <InfoCard label="Check-out" value={formatDate(booking.endDate)} />
              <InfoCard label="Nights" value={`${nights} night(s)`} />
              <InfoCard
                label="Rooms / Guests"
                value={`${booking.rooms || 1} room(s) · ${
                  booking.guests || 1
                } guest(s)`}
              />
            </div>

            {isPaid && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-black text-slate-900">
                  Guest information
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <InfoCard label="Guest Name" value={guestName || "-"} />
                  <InfoCard
                    label="Nationality"
                    value={booking.guestInfo?.nationality || "-"}
                  />
                  <InfoCard
                    label="Email"
                    value={booking.guestInfo?.email || "-"}
                  />
                  <InfoCard
                    label="Phone"
                    value={booking.guestInfo?.phone || "-"}
                  />
                </div>
              </div>
            )}

            {isPaid && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-black text-slate-900">
                  Special request
                </h3>

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  Lift preference:{" "}
                  {booking.specialRequest?.liftPreference || "No preference"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {booking.specialRequest?.note || "No extra request provided."}
                </p>
              </div>
            )}
          </main>

          <aside className="h-fit rounded-3xl bg-slate-50 p-5">
            <h3 className="text-lg font-black text-slate-900">
              {showReceipt ? "Payment summary" : "Room price summary"}
            </h3>

            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Price per unit</span>
                <span>RM {Number(booking.pricePerUnit || 0).toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Total amount</span>
                <span className="font-black text-slate-900">
                  RM {Number(booking.totalPrice || 0).toFixed(2)}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs font-black uppercase text-slate-400">
                  Payment Provider
                </p>
                <p className="mt-1 font-bold capitalize text-slate-800">
                  {String(booking.paymentProvider || "-").replaceAll("_", " ")}
                </p>
              </div>

              <div>
                <p className="text-xs font-black uppercase text-slate-400">
                  Payment Status
                </p>
                <p
                  className={`mt-1 font-black ${
                    isPaid ? "text-emerald-700" : "text-orange-700"
                  }`}
                >
                  {isPaid ? "Paid" : "Added to Cart"}
                </p>
              </div>

              {booking.billplzBillId && (
                <div>
                  <p className="text-xs font-black uppercase text-slate-400">
                    Billplz Bill ID
                  </p>
                  <p className="mt-1 break-all text-xs font-bold text-slate-700">
                    {booking.billplzBillId}
                  </p>
                </div>
              )}
            </div>

            {!isPaid && (
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="mt-6 w-full rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
              >
                Confirm Sandbox Payment
              </button>
            )}

            {isPaid && !showReceipt && (
              <button
                type="button"
                onClick={() =>
                  navigate(`/trips/${tripId}/bookings/${booking._id}?view=receipt`)
                }
                className="mt-6 w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-700"
              >
                View Receipt
              </button>
            )}

            {isPaid && showReceipt && (
              <button
                type="button"
                onClick={() =>
                  navigate(`/trips/${tripId}/bookings/${booking._id}?view=room`)
                }
                className="mt-6 w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-700"
              >
                View Room Details
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate(`/trips/${tripId}`)}
              className="mt-3 w-full rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
            >
              Back to Trip
            </button>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              This page is generated by the app for sandbox booking simulation.
              No real hotel reservation is made.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100">
      <p className="text-xs font-black uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-slate-800">{value || "-"}</p>
    </div>
  );
}

export default BookingReceipt;