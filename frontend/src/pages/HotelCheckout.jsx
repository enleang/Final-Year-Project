import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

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

  const bookingData = location.state;

  const [guestForm, setGuestForm] = useState({
    givenName: "",
    surname: "",
    nationality: "Malaysia",
    email: "",
    phone: "",
    specialRequest: "",
    liftPreference: "",
    //paymentMethod: "billplz_sandbox",
    paymentMethod: "internal_sandbox",
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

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
          onClick={() => navigate(`/trips/${tripId}/bookings/hotels`)}
          className="mt-5 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-black text-white"
        >
          Back to hotel search
        </button>
      </div>
    );
  }

  const { hotel, room, checkIn, checkOut, rooms, travelers } = bookingData;

  const roomTotal = Number(room.pricePerNight || 0) * nights * Number(rooms || 1);
  const taxes = Number(room.taxAndFees || 0) * Number(rooms || 1);
  const finalTotal = roomTotal + taxes;

  const handleChange = (field, value) => {
    setGuestForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  
  const validateGuestForm = () => {
    if (!guestForm.givenName.trim()) {
      return "Please enter given name.";
    }

    if (!guestForm.surname.trim()) {
      return "Please enter surname.";
    }

    if (!guestForm.nationality.trim()) {
      return "Please enter nationality.";
    }

    if (!guestForm.email.trim()) {
      return "Please enter email.";
    }

    if (!guestForm.phone.trim()) {
      return "Please enter mobile number.";
    }

    return "";
  };

{/*const handleConfirmBooking = async () => {
    setMessage("");

    const validationMessage = validateGuestForm();

    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    try {
      setSubmitting(true);

      const createRes = await api.post("/bookings", {
        tripId,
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

      if (guestForm.paymentMethod === "billplz_sandbox") {
        const billRes = await api.post(`/bookings/${booking._id}/pay-billplz`);

        if (billRes.data?.billUrl) {
          window.location.href = billRes.data.billUrl;
          return;
        }

        setMessage("Billplz sandbox bill was created, but no payment URL was returned.");
        return;
      }

      if (guestForm.paymentMethod === "internal_sandbox") {
        await api.patch(`/bookings/${booking._id}/pay-sandbox`);

        navigate(`/trips/${tripId}`, {
          state: {
            bookingMessage: "Hotel booking paid using internal sandbox.",
          },
        });

        return;
      }

      navigate(`/trips/${tripId}`, {
        state: {
          bookingMessage: "Hotel booking saved. You can pay later from Trip Detail.",
        },
      });
            } catch (error) {
      console.error("Checkout error:", error.response?.data || error.message);

      const backendMessage = error.response?.data?.message;
      const billplzError = error.response?.data?.error;

      setMessage(
        billplzError
          ? `${backendMessage}: ${JSON.stringify(billplzError)}`
          : backendMessage || "Failed to continue booking."
      );
    } finally {
      setSubmitting(false);
    }
  };
  */}

  //internal sandbox temporary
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
      tripId,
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

    if (guestForm.paymentMethod === "internal_sandbox") {
      await api.patch(`/bookings/${booking._id}/pay-sandbox`);

      window.alert("Sandbox payment successful. Your hotel booking is confirmed.");

      navigate(`/trips/${tripId}/bookings/${booking._id}`, {
        state: {
          bookingMessage: "Sandbox payment successful.",
        },
      });

      return;
    }

    navigate(`/trips/${tripId}/bookings/${booking._id}`, {
      state: {
        bookingMessage: "Booking saved. You can pay later from Trip Details.",
      },
    });
  } catch (error) {
    console.error("Checkout error:", error.response?.data || error.message);

    setMessage(
      error.response?.data?.message || "Failed to continue booking."
    );
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(`/trips/${tripId}/bookings/hotels`)}
        className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
      >
        ← Back to rooms
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <main className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-black text-slate-900">
              Complete your booking
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Fill in guest information for this sandbox hotel reservation.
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
                  <p>🍽️ {room.breakfastIncluded ? "Breakfast included" : "Meals not included"}</p>
                  <p className="text-teal-700">
                    ✅ {room.refundable ? "Free cancellation available" : "Non-refundable"}
                  </p>
                </div>

                <div className="mt-4 rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-bold text-teal-700">
                  Special sandbox discount is already applied to this room.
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
                value={guestForm.email}
                autoComplete="email"
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Email*"
                type="email"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />

              <input
                id="phone"
                name="phone"
                required
                value={guestForm.phone}
                autoComplete="tel"
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+60 Mobile*"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
              Your email is used only for this sandbox booking simulation.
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
                value={guestForm.specialRequest}
                onChange={(e) => handleChange("specialRequest", e.target.value)}
                placeholder="Other requests..."
                rows="4"
                className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">
              Payment method
            </h2>

            <div className="mt-5 space-y-4">
              {/*<label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 hover:border-teal-400">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="billplz_sandbox"
                  checked={guestForm.paymentMethod === "billplz_sandbox"}
                  onChange={(e) => handleChange("paymentMethod", e.target.value)}
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    Pay with Billplz Sandbox
                  </span>
                  <span className="block text-sm text-slate-500">
                    Continue to Billplz sandbox payment page. No real money will be charged.
                  </span>
                </span>
              </label>
              */}

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 hover:border-teal-400">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="internal_sandbox"
                  checked={guestForm.paymentMethod === "internal_sandbox"}
                  onChange={(e) => handleChange("paymentMethod", e.target.value)}
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    Pay with Sandbox Payment
                  </span>
                  <span className="block text-sm text-slate-500">
                    Complete payment inside this FYP app.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 hover:border-teal-400">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="pay_later"
                  checked={guestForm.paymentMethod === "pay_later"}
                  onChange={(e) => handleChange("paymentMethod", e.target.value)}
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    Save Room for Later
                  </span>
                  <span className="block text-sm text-slate-500">
                    Save this booking first and pay from Trip Detail later.
                  </span>
                </span>
              </label>
            </div>

            {message && (
              <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                {message}
              </div>
            )}
          </section>
        </main>

        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-black text-slate-900">
            Price summary
          </h2>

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
            {/*
            {submitting
              ? "Processing..."
              : guestForm.paymentMethod === "billplz_sandbox"
              ? "Continue to Billplz Sandbox"
              : guestForm.paymentMethod === "internal_sandbox"
              ? "Pay with Internal Sandbox"
              : "Save Booking"}*/}
              {submitting
            ? "Processing..."
            : guestForm.paymentMethod === "internal_sandbox"
            ? "Confirm Sandbox Booking"
            : "Save Room for Later"}
          </button>

          <p className="mt-4 text-xs leading-5 text-slate-400">
            By submitting this booking, you acknowledge this is a sandbox
            reservation for FYP demonstration only.
          </p>

          <div className="mt-5 rounded-2xl bg-cyan-50 px-4 py-3 text-xs font-bold text-teal-700">
            Rest easy with free cancellation when available.
          </div>
        </aside>
      </div>
    </div>
  );
}

export default HotelCheckout;