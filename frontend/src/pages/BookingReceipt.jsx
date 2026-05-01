import { useEffect, useMemo, useState } from "react";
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
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [message, setMessage] = useState("");

  const paymentSuccess = searchParams.get("payment") === "success";

  const fetchBooking = async () => {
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
  };

  useEffect(() => {
    fetchBooking();
  }, [tripId, bookingId]);

  useEffect(() => {
    const confirmPaymentAfterRedirect = async () => {
      if (!paymentSuccess || !booking) return;

      if (booking.paymentStatus === "paid_simulated") return;
      if (booking.status === "cancelled") return;

      try {
        setConfirmingPayment(true);

        await api.patch(`/bookings/${bookingId}/pay-sandbox`);

        setMessage("Payment confirmed after Billplz sandbox redirect.");

        await fetchBooking();
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "Payment completed on Billplz, but failed to update local booking status."
        );
      } finally {
        setConfirmingPayment(false);
      }
    };

    confirmPaymentAfterRedirect();
  }, [paymentSuccess, booking, bookingId]);

  const nights = useMemo(() => {
    if (!booking) return 1;
    return getNights(booking.startDate, booking.endDate);
  }, [booking]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-10 text-center text-slate-500">
        Loading receipt...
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

  const guestName = `${booking.guestInfo?.givenName || ""} ${
    booking.guestInfo?.surname || ""
  }`.trim();

  const isPaid = booking.paymentStatus === "paid_simulated";
  const isPending = booking.paymentStatus === "pending";
  const isUnpaid = booking.paymentStatus === "simulation_only";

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
            isPaid
              ? "bg-gradient-to-br from-emerald-600 to-teal-700"
              : isPending
              ? "bg-gradient-to-br from-amber-500 to-orange-600"
              : "bg-gradient-to-br from-slate-700 to-slate-900"
          }`}
        >
          <p className="text-sm font-black uppercase tracking-wide opacity-90">
            Hotel Booking
          </p>

          <h1 className="mt-2 text-3xl font-black">
            {isPaid
              ? "Payment Receipt"
              : isPending
              ? "Payment Pending"
              : "Booking Details"}
          </h1>

          <p className="mt-2 text-sm opacity-90">
            {isPaid
              ? "Your sandbox payment has been completed."
              : isPending
              ? "Your payment is waiting for confirmation."
              : "This booking is saved but has not been paid yet."}
          </p>

          <p className="text-sm font-black uppercase tracking-wide opacity-90">
            {isPaid ? "Hotel Booking Receipt" : "Hotel Room Review"}
          </p>

        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_320px]">
          <main className="space-y-5">
            {confirmingPayment && (
              <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
                Confirming payment after Billplz redirect...
              </div>
            )}

            {message && (
              <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                {message}
              </div>
            )}

            <div className="rounded-3xl bg-slate-50 p-5">
              <h2 className="text-xl font-black text-slate-900">
                {booking.itemName}
              </h2>

              <p className="mt-1 text-sm font-semibold text-slate-500">
                {booking.location || "No location provided"}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-black uppercase text-teal-700">
                  {booking.type === "hotel" ? "Hotel" : "Theme Park"}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                    isPaid
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {booking.paymentStatus}
                </span>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-black uppercase text-blue-700">
                  {booking.paymentProvider}
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard label="Reference No." value={booking.referenceNo} />
              <InfoCard label="Status" value={booking.status} />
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
                <InfoCard label="Email" value={booking.guestInfo?.email || "-"} />
                <InfoCard label="Phone" value={booking.guestInfo?.phone || "-"} />
              </div>
            </div>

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
          </main>

          <aside className="h-fit rounded-3xl bg-slate-50 p-5">
            <h3 className="text-lg font-black text-slate-900">
              Payment summary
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
                <p className="mt-1 font-bold text-slate-800">
                  {booking.paymentProvider}
                </p>
              </div>

              <div>
                <p className="text-xs font-black uppercase text-slate-400">
                  Payment Status
                </p>
                <p
                  className={`mt-1 font-black ${
                    isPaid
                      ? "text-emerald-700"
                      : isPending
                      ? "text-amber-700"
                      : "text-slate-700"
                  }`}
                >
                  {isPaid
                    ? "Paid"
                    : isPending
                    ? "Pending Payment"
                    : "Unpaid"}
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

            <button
              type="button"
              onClick={() => navigate(`/trips/${tripId}`)}
              className="mt-6 w-full rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
            >
              Done
            </button>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              This receipt is generated by the app for sandbox booking
              simulation. No real hotel reservation is made.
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