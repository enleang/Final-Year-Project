{/*
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

const sandboxHotels = [
  {
    id: "hotel_kl_1",
    name: "KL City Comfort Hotel",
    state: "Kuala Lumpur",
    location: "Bukit Bintang, Kuala Lumpur",
    pricePerNight: 180,
    rating: 4.3,
  },
  {
    id: "hotel_kl_2",
    name: "Metro Stay Kuala Lumpur",
    state: "Kuala Lumpur",
    location: "KL Sentral, Kuala Lumpur",
    pricePerNight: 220,
    rating: 4.5,
  },
  {
    id: "hotel_penang_1",
    name: "Penang Heritage Stay",
    state: "Penang",
    location: "George Town, Penang",
    pricePerNight: 210,
    rating: 4.4,
  },
  {
    id: "hotel_selangor_1",
    name: "Sunway Resort Sandbox Hotel",
    state: "Selangor",
    location: "Bandar Sunway, Selangor",
    pricePerNight: 280,
    rating: 4.6,
  },
  {
    id: "hotel_johor_1",
    name: "Johor Family Inn",
    state: "Johor",
    location: "Iskandar Puteri, Johor",
    pricePerNight: 190,
    rating: 4.2,
  },
];

const sandboxThemeParks = [
  {
    id: "theme_selangor_1",
    name: "Sunway Lagoon",
    state: "Selangor",
    location: "Bandar Sunway, Selangor",
    ticketPrice: 160,
    rating: 4.6,
  },
  {
    id: "theme_johor_1",
    name: "Legoland Malaysia",
    state: "Johor",
    location: "Iskandar Puteri, Johor",
    ticketPrice: 199,
    rating: 4.5,
  },
  {
    id: "theme_perak_1",
    name: "Lost World of Tambun",
    state: "Perak",
    location: "Ipoh, Perak",
    ticketPrice: 125,
    rating: 4.4,
  },
  {
    id: "theme_pahang_1",
    name: "Genting SkyWorlds",
    state: "Pahang",
    location: "Genting Highlands, Pahang",
    ticketPrice: 151,
    rating: 4.5,
  },
];

const formatDate = (dateValue) => {
  if (!dateValue) return "-";
  return new Date(dateValue).toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getNights = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;

  const start = new Date(startDate);
  const end = new Date(endDate);

  const diffMs = end - start;
  const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return nights > 0 ? nights : 0;
};

function BookingPanel({ tripId }) {
  const [activeType, setActiveType] = useState("hotel");
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [selectedHotelId, setSelectedHotelId] = useState(sandboxHotels[0].id);
  const [selectedThemeParkId, setSelectedThemeParkId] = useState(
    sandboxThemeParks[0].id
  );

  const [hotelForm, setHotelForm] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1,
  });

  const [themeParkForm, setThemeParkForm] = useState({
    visitDate: "",
    quantity: 1,
  });

  const selectedHotel = useMemo(() => {
    return sandboxHotels.find((hotel) => hotel.id === selectedHotelId);
  }, [selectedHotelId]);

  const selectedThemePark = useMemo(() => {
    return sandboxThemeParks.find((park) => park.id === selectedThemeParkId);
  }, [selectedThemeParkId]);

  const hotelNights = getNights(hotelForm.checkIn, hotelForm.checkOut);

  const hotelTotal = selectedHotel
    ? hotelNights * selectedHotel.pricePerNight * Number(hotelForm.guests || 1)
    : 0;

  const themeParkTotal = selectedThemePark
    ? selectedThemePark.ticketPrice * Number(themeParkForm.quantity || 1)
    : 0;

  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await api.get(`/bookings/trip/${tripId}`);
      setBookings(res.data);
    } catch (error) {
      console.error("Fetch bookings error:", error);
      setMessage(error.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (tripId) {
      fetchBookings();
    }
  }, [tripId]);

  const handleCreateHotelBooking = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedHotel) {
      setMessage("Please select a hotel.");
      return;
    }

    if (!hotelForm.checkIn || !hotelForm.checkOut) {
      setMessage("Please select check-in and check-out dates.");
      return;
    }

    if (hotelNights <= 0) {
      setMessage("Check-out date must be after check-in date.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/bookings", {
        tripId,
        type: "hotel",
        itemName: selectedHotel.name,
        location: selectedHotel.location,
        startDate: hotelForm.checkIn,
        endDate: hotelForm.checkOut,
        guests: Number(hotelForm.guests || 1),
        pricePerUnit: selectedHotel.pricePerNight,
      });

      setMessage("Hotel sandbox booking created successfully.");
      setHotelForm({
        checkIn: "",
        checkOut: "",
        guests: 1,
      });

      fetchBookings();
    } catch (error) {
      console.error("Create hotel booking error:", error);
      setMessage(error.response?.data?.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateThemeParkBooking = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedThemePark) {
      setMessage("Please select a theme park.");
      return;
    }

    if (!themeParkForm.visitDate) {
      setMessage("Please select visit date.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/bookings", {
        tripId,
        type: "themePark",
        itemName: selectedThemePark.name,
        location: selectedThemePark.location,
        startDate: themeParkForm.visitDate,
        quantity: Number(themeParkForm.quantity || 1),
        pricePerUnit: selectedThemePark.ticketPrice,
      });

      setMessage("Theme park sandbox ticket created successfully.");
      setThemeParkForm({
        visitDate: "",
        quantity: 1,
      });

      fetchBookings();
    } catch (error) {
      console.error("Create theme park booking error:", error);
      setMessage(error.response?.data?.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm("Cancel this sandbox booking?");
    if (!confirmCancel) return;

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setMessage("Booking cancelled.");
      fetchBookings();
    } catch (error) {
      console.error("Cancel booking error:", error);
      setMessage(error.response?.data?.message || "Failed to cancel booking");
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-700">
              Sandbox Booking
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              Hotel & Theme Park Booking
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This is a simulation only. No real reservation or payment will be
              made.
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            Simulation Only
          </span>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveType("hotel")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeType === "hotel"
                ? "bg-teal-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Book Hotel
          </button>

          <button
            type="button"
            onClick={() => setActiveType("themePark")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeType === "themePark"
                ? "bg-teal-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Theme Park Ticket
          </button>
        </div>

        {message && (
          <div className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
            {message}
          </div>
        )}

        {activeType === "hotel" && (
          <form onSubmit={handleCreateHotelBooking} className="mt-5 space-y-5">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Select Sandbox Hotel
              </label>

              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {sandboxHotels.map((hotel) => (
                  <button
                    type="button"
                    key={hotel.id}
                    onClick={() => setSelectedHotelId(hotel.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selectedHotelId === hotel.id
                        ? "border-teal-500 bg-teal-50"
                        : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {hotel.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {hotel.location}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          ⭐ {hotel.rating} · {hotel.state}
                        </p>
                      </div>

                      <p className="text-right text-sm font-bold text-teal-700">
                        RM {hotel.pricePerNight}
                        <span className="block text-xs font-medium text-slate-400">
                          / night
                        </span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Check-in
                </label>
                <input
                  type="date"
                  value={hotelForm.checkIn}
                  onChange={(e) =>
                    setHotelForm((prev) => ({
                      ...prev,
                      checkIn: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Check-out
                </label>
                <input
                  type="date"
                  value={hotelForm.checkOut}
                  onChange={(e) =>
                    setHotelForm((prev) => ({
                      ...prev,
                      checkOut: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Guests
                </label>
                <input
                  type="number"
                  min="1"
                  value={hotelForm.guests}
                  onChange={(e) =>
                    setHotelForm((prev) => ({
                      ...prev,
                      guests: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Estimated Total</p>
              <p className="text-2xl font-bold text-slate-900">
                RM {hotelTotal}
              </p>
              <p className="text-xs text-slate-400">
                {hotelNights} night(s) × RM {selectedHotel?.pricePerNight || 0} ×{" "}
                {hotelForm.guests || 1} guest(s)
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Confirm Sandbox Hotel Booking"}
            </button>
          </form>
        )}

        {activeType === "themePark" && (
          <form
            onSubmit={handleCreateThemeParkBooking}
            className="mt-5 space-y-5"
          >
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Select Sandbox Theme Park
              </label>

              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {sandboxThemeParks.map((park) => (
                  <button
                    type="button"
                    key={park.id}
                    onClick={() => setSelectedThemeParkId(park.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selectedThemeParkId === park.id
                        ? "border-teal-500 bg-teal-50"
                        : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {park.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {park.location}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          ⭐ {park.rating} · {park.state}
                        </p>
                      </div>

                      <p className="text-right text-sm font-bold text-teal-700">
                        RM {park.ticketPrice}
                        <span className="block text-xs font-medium text-slate-400">
                          / ticket
                        </span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Visit Date
                </label>
                <input
                  type="date"
                  value={themeParkForm.visitDate}
                  onChange={(e) =>
                    setThemeParkForm((prev) => ({
                      ...prev,
                      visitDate: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Tickets
                </label>
                <input
                  type="number"
                  min="1"
                  value={themeParkForm.quantity}
                  onChange={(e) =>
                    setThemeParkForm((prev) => ({
                      ...prev,
                      quantity: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Estimated Total</p>
              <p className="text-2xl font-bold text-slate-900">
                RM {themeParkTotal}
              </p>
              <p className="text-xs text-slate-400">
                {themeParkForm.quantity || 1} ticket(s) × RM{" "}
                {selectedThemePark?.ticketPrice || 0}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Confirm Sandbox Ticket Booking"}
            </button>
          </form>
        )}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Booking Summary
            </h2>
            <p className="text-sm text-slate-500">
              View your simulated bookings for this trip.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchBookings}
            className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
          >
            Refresh
          </button>
        </div>

        {loadingBookings ? (
          <p className="mt-4 text-sm text-slate-500">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-slate-50 p-5 text-center">
            <p className="font-semibold text-slate-700">No bookings yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Create a sandbox hotel or theme park booking above.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {booking.itemName}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {booking.status}
                      </span>

                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        {booking.paymentStatus}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {booking.location}
                    </p>

                    <p className="mt-2 text-sm text-slate-600">
                      Ref:{" "}
                      <span className="font-semibold">
                        {booking.referenceNo}
                      </span>
                    </p>

                    <p className="text-sm text-slate-600">
                      {booking.type === "hotel" ? (
                        <>
                          {formatDate(booking.startDate)} →{" "}
                          {formatDate(booking.endDate)} · {booking.guests}{" "}
                          guest(s)
                        </>
                      ) : (
                        <>
                          {formatDate(booking.startDate)} · {booking.quantity}{" "}
                          ticket(s)
                        </>
                      )}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xl font-bold text-slate-900">
                      RM {booking.totalPrice}
                    </p>
                    <p className="text-xs text-slate-400">
                      {booking.paymentProvider}
                    </p>

                    {booking.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(booking._id)}
                        className="mt-3 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default BookingPanel;
*/}