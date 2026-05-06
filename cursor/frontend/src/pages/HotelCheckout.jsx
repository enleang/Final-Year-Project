import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { bookingReceiptPath, hotelSearchPath } from "../utils/bookingPaths";

const getNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end - start;
  const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 1;
};

function HotelCheckout() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const effectiveTripId = tripId || undefined;

  const bookingData = location.state;

  const [guestForm, setGuestForm] = useState({
    givenName: "",
    surname: "",
    nationality: "Malaysia",
    email: "",
    phone: "",
    specialRequest: "",
    liftPreference: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentProvider, setPaymentProvider] = useState("internal_sandbox");

  const nights = useMemo(() => {
    if (!bookingData) return 1;
    return getNights(bookingData.checkIn, bookingData.checkOut);
  }, [bookingData]);

  if (!bookingData) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-black text-slate-900">
          No room selected
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Please select a hotel room before checkout.
        </p>

        <button
          type="button"
          onClick={() => navigate(hotelSearchPath(effectiveTripId))}
          className="mt-5 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-black text-white"
        >
          Back to hotel search
        </button>
      </div>
    );
  }

  const { hotel, room, checkIn, checkOut, rooms, travelers } = bookingData;

  const roomTotal =
    Number(room.pricePerNight || 0) * nights * Number(rooms || 1);
  const taxes = Number(room.taxAndFees || 0) * Number(rooms || 1);
  const finalTotal = roomTotal + taxes;

  const handleChange = (field, value) => {
    setGuestForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateGuestForm = () => {
    if (!guestForm.givenName.trim()) return "Please enter given name.";
    if (!guestForm.surname.trim()) return "Please enter surname.";
    if (!guestForm.nationality.trim()) return "Please enter nationality.";
    if (!guestForm.email.trim()) return "Please enter email.";
    if (!guestForm.phone.trim()) return "Please enter mobile number.";

    return "";
  };

  const handleConfirmBooking = async () => {
    setMessage("");

    const validationMessage = validateGuestForm();

    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    try {
      setSubmitting(true);

      const createRes = await api.post("/bookings", {
        tripId: effectiveTripId,
        type: "hotel",
        itemName: `${hotel.name} - ${room.name}`,
        location: hotel.address?.full || hotel.location || hotel.area || "",
        startDate: checkIn,
        endDate: checkOut,
        guests: Number(travelers || 1),
        rooms: Number(rooms || 1),
        pricePerUnit: Number(room.pricePerNight || 0),

        guestInfo: {
          givenName: guestForm.givenName.trim(),
          surname: guestForm.surname.trim(),
          nationality: guestForm.nationality.trim(),
          email: guestForm.email.trim(),
          phone: guestForm.phone.trim(),
        },

        specialRequest: {
          liftPreference: guestForm.liftPreference || "",
          note: guestForm.specialRequest || "",
        },
      });

      const booking = createRes.data?.booking || createRes.data;

      if (!booking?._id) {
        setMessage("Booking was created, but booking ID was not returned.");
        return;
      }

      if (paymentProvider === "billplz_sandbox") {
        try {
          const billRes = await api.post(
            `/bookings/${booking._id}/pay-billplz`
          );
          const billUrl = billRes.data?.billUrl;

          if (billUrl) {
            window.location.href = billUrl;
            return;
          }

          setMessage(
            "Billplz did not return a checkout URL. Try internal sandbox or check server configuration."
          );
          return;
        } catch (billErr) {
          console.error("Billplz checkout error:", billErr.response?.data);

          const useInternal = window.confirm(
            `${billErr.response?.data?.message || "Billplz sandbox could not start."}\n\nPay with internal sandbox instead? (No real money.)`
          );

          if (useInternal) {
            await api.patch(`/bookings/${booking._id}/pay-sandbox`);
            window.alert(
              "Internal sandbox payment successful. Your booking is confirmed."
            );
            navigate(
              bookingReceiptPath(booking._id, effectiveTripId),
              {
                state: {
                  bookingMessage: "Paid via internal sandbox (Billplz fallback).",
                },
              }
            );
          } else {
            setMessage(
              billErr.response?.data?.message ||
                "Billplz payment could not be started."
            );
          }

          return;
        }
      }

      await api.patch(`/bookings/${booking._id}/pay-sandbox`);

      window.alert(
        "Internal sandbox payment successful. Your hotel booking is confirmed."
      );

      navigate(bookingReceiptPath(booking._id, effectiveTripId), {
        state: {
          bookingMessage: "Sandbox payment successful (internal_sandbox).",
        },
      });
    } catch (error) {
      console.error("Checkout error:", error.response?.data || error.message);

      setMessage(
        error.response?.data?.message || "Failed to confirm sandbox booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(hotelSearchPath(effectiveTripId))}
        className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
      >
        ← Back to rooms
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <main className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-black text-slate-900">
              Complete your hotel booking
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Fill in guest information and confirm this sandbox hotel booking.
            </p>

            <div className="mt-6 rounded-3xl border border-teal-100 bg-teal-50 p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-500">Check-in</p>
                  <p className="text-xl font-black text-slate-900">{checkIn}</p>
                  <p className="text-xs text-slate-500">15:00 - 21:00</p>
                </div>

                <div className="rounded-full bg-white px-4 py-2 text-sm font-black text-teal-700">
                  {nights} night(s)
                </div>

                <div className="md:text-right">
                  <p className="text-sm font-bold text-slate-500">Check-out</p>
                  <p className="text-xl font-black text-slate-900">{checkOut}</p>
                  <p className="text-xs text-slate-500">09:00 - 11:00</p>
                </div>
              </div>

              <div className="mt-5 border-t border-teal-100 pt-5">
                <h2 className="text-xl font-black text-slate-900">
                  {room.name} · {rooms} room(s)
                </h2>

                <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <p>👤 Price for {travelers} adult(s)</p>
                  <p>🛏️ {room.bedType}</p>
                  <p>🚭 Non-smoking</p>
                  <p>
                    🍽️{" "}
                    {room.breakfastIncluded
                      ? "Breakfast included"
                      : "Meals not included"}
                  </p>
                  <p className="text-teal-700">
                    ✅{" "}
                    {room.refundable
                      ? "Free cancellation available"
                      : "Non-refundable"}
                  </p>
                </div>

                <div className="mt-4 rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-bold text-teal-700">
                  This is an internal sandbox booking. No real payment or real
                  reservation will be made.
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">Guest info</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input
                id="givenName"
                name="givenName"
                required
                value={guestForm.givenName}
                onChange={(e) => handleChange("givenName", e.target.value)}
                placeholder="Given names*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              <input
                id="surname"
                name="surname"
                required
                value={guestForm.surname}
                onChange={(e) => handleChange("surname", e.target.value)}
                placeholder="Surname*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              <input
                id="nationality"
                name="nationality"
                required
                value={guestForm.nationality}
                onChange={(e) => handleChange("nationality", e.target.value)}
                placeholder="Nationality*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              <input
                id="email"
                name="email"
                required
                autoComplete="email"
                type="email"
                value={guestForm.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Email*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              <input
                id="phone"
                name="phone"
                required
                autoComplete="tel"
                value={guestForm.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+60 Mobile*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
              Guest information is saved only for this FYP sandbox booking
              simulation.
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">Payment method</h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose Billplz sandbox when configured, or stay on the built-in
              sandbox flow.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`cursor-pointer rounded-2xl border-2 p-4 text-sm font-black ${
                  paymentProvider === "internal_sandbox"
                    ? "border-teal-600 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <input
                  type="radio"
                  name="paymentProvider"
                  className="sr-only"
                  checked={paymentProvider === "internal_sandbox"}
                  onChange={() => setPaymentProvider("internal_sandbox")}
                />
                Internal sandbox
                <p className="mt-2 text-xs font-semibold opacity-80">
                  Instant simulated payment inside this app (provider:
                  internal_sandbox).
                </p>
              </label>

              <label
                className={`cursor-pointer rounded-2xl border-2 p-4 text-sm font-black ${
                  paymentProvider === "billplz_sandbox"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <input
                  type="radio"
                  name="paymentProvider"
                  className="sr-only"
                  checked={paymentProvider === "billplz_sandbox"}
                  onChange={() => setPaymentProvider("billplz_sandbox")}
                />
                Billplz sandbox
                <p className="mt-2 text-xs font-semibold opacity-80">
                  Opens Billplz test checkout (provider: billplz_sandbox). Falls
                  back to internal if unavailable.
                </p>
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">
              Special requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              The property will do its best, but requests cannot be guaranteed.
            </p>

            <div className="mt-5 space-y-3">
              <p className="text-sm font-bold text-slate-700">Lift proximity</p>

              <label className="flex items-center gap-3 text-sm text-slate-600">
                <input
                  type="radio"
                  name="liftPreference"
                  value="near_lift"
                  checked={guestForm.liftPreference === "near_lift"}
                  onChange={(e) => handleChange("liftPreference", e.target.value)}
                />
                Near lift
              </label>

              <label className="flex items-center gap-3 text-sm text-slate-600">
                <input
                  type="radio"
                  name="liftPreference"
                  value="away_from_lift"
                  checked={guestForm.liftPreference === "away_from_lift"}
                  onChange={(e) => handleChange("liftPreference", e.target.value)}
                />
                Away from lift
              </label>

              <textarea
                id="specialRequest"
                name="specialRequest"
                value={guestForm.specialRequest}
                onChange={(e) => handleChange("specialRequest", e.target.value)}
                placeholder="Other requests..."
                rows="4"
                className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              {message && (
                <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                  {message}
                </div>
              )}
            </div>
          </section>
        </main>

        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-black text-slate-900">Price summary</h2>

          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Room price</span>
              <span>RM {roomTotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Taxes & fees</span>
              <span>RM {taxes.toFixed(2)}</span>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="flex justify-between text-lg font-black text-slate-900">
                <span>Total</span>
                <span>RM {finalTotal.toFixed(2)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Sandbox total price
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmBooking}
            disabled={submitting}
            className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-4 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting
              ? "Processing..."
              : paymentProvider === "billplz_sandbox"
                ? "Create booking & pay with Billplz"
                : "Confirm internal sandbox booking"}
          </button>

          <p className="mt-4 text-xs leading-5 text-slate-400">
            By submitting this booking, you acknowledge this is a sandbox
            reservation for FYP demonstration only.
          </p>

          <div className="mt-5 rounded-2xl bg-cyan-50 px-4 py-3 text-xs font-bold text-teal-700">
            This flow simulates hotel booking and payment without charging real
            money.
          </div>
        </aside>
      </div>
    </div>
  );
}

export default HotelCheckout;