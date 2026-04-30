import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const sandboxHotels = [
  {
    id: "hotel_kl_1",
    name: "KL City Comfort Hotel",
    state: "Kuala Lumpur",
    area: "Bukit Bintang",
    location: "Bukit Bintang, Kuala Lumpur",
    rating: 4.3,
    hotelClass: 4,
    type: "City Hotel",
    image: "🏙️",
    facilities: ["Free Wi-Fi", "Air conditioning", "Near MRT"],
    description:
      "A comfortable city stay near shopping malls, food streets, and public transport.",
    rooms: [
      {
        id: "kl1_deluxe",
        name: "Deluxe Queen Room",
        bedType: "1 Queen Bed",
        pricePerNight: 180,
        maxGuests: 2,
        availableRooms: 6,
        breakfastIncluded: false,
        refundable: true,
      },
      {
        id: "kl1_twin",
        name: "Superior Twin Room",
        bedType: "2 Single Beds",
        pricePerNight: 210,
        maxGuests: 2,
        availableRooms: 4,
        breakfastIncluded: true,
        refundable: true,
      },
      {
        id: "kl1_family",
        name: "Family Room",
        bedType: "2 Queen Beds",
        pricePerNight: 320,
        maxGuests: 4,
        availableRooms: 2,
        breakfastIncluded: true,
        refundable: false,
      },
    ],
  },
  {
    id: "hotel_kl_2",
    name: "Metro Stay Kuala Lumpur",
    state: "Kuala Lumpur",
    area: "KL Sentral",
    location: "KL Sentral, Kuala Lumpur",
    rating: 4.5,
    hotelClass: 4,
    type: "Business Hotel",
    image: "🏢",
    facilities: ["Breakfast", "Free Wi-Fi", "Luggage storage"],
    description:
      "Suitable for travelers who want fast access to trains, city attractions, and airport transit.",
    rooms: [
      {
        id: "kl2_standard",
        name: "Standard Business Room",
        bedType: "1 Queen Bed",
        pricePerNight: 220,
        maxGuests: 2,
        availableRooms: 5,
        breakfastIncluded: true,
        refundable: true,
      },
      {
        id: "kl2_executive",
        name: "Executive City Room",
        bedType: "1 King Bed",
        pricePerNight: 310,
        maxGuests: 2,
        availableRooms: 3,
        breakfastIncluded: true,
        refundable: true,
      },
    ],
  },
  {
    id: "hotel_penang_1",
    name: "Penang Heritage Stay",
    state: "Penang",
    area: "George Town",
    location: "George Town, Penang",
    rating: 4.4,
    hotelClass: 3,
    type: "Boutique Stay",
    image: "🏛️",
    facilities: ["Heritage area", "Family room", "Free Wi-Fi"],
    description:
      "A heritage-inspired stay close to street art, local food, cafes, and cultural attractions.",
    rooms: [
      {
        id: "pg_heritage",
        name: "Heritage Queen Room",
        bedType: "1 Queen Bed",
        pricePerNight: 210,
        maxGuests: 2,
        availableRooms: 4,
        breakfastIncluded: false,
        refundable: true,
      },
      {
        id: "pg_family",
        name: "Heritage Family Suite",
        bedType: "2 Queen Beds",
        pricePerNight: 360,
        maxGuests: 4,
        availableRooms: 2,
        breakfastIncluded: true,
        refundable: true,
      },
    ],
  },
  {
    id: "hotel_selangor_1",
    name: "Sunway Resort Sandbox Hotel",
    state: "Selangor",
    area: "Bandar Sunway",
    location: "Bandar Sunway, Selangor",
    rating: 4.6,
    hotelClass: 5,
    type: "Resort",
    image: "🌴",
    facilities: ["Pool", "Theme park nearby", "Free parking"],
    description:
      "A resort-style sandbox hotel near mall facilities and family attractions.",
    rooms: [
      {
        id: "sunway_deluxe",
        name: "Deluxe Resort Room",
        bedType: "1 King Bed",
        pricePerNight: 280,
        maxGuests: 2,
        availableRooms: 5,
        breakfastIncluded: false,
        refundable: true,
      },
      {
        id: "sunway_family",
        name: "Family Resort Suite",
        bedType: "2 Queen Beds",
        pricePerNight: 480,
        maxGuests: 4,
        availableRooms: 2,
        breakfastIncluded: true,
        refundable: true,
      },
      {
        id: "sunway_premium",
        name: "Premium Theme Park View Room",
        bedType: "1 King Bed",
        pricePerNight: 390,
        maxGuests: 2,
        availableRooms: 3,
        breakfastIncluded: true,
        refundable: false,
      },
    ],
  },
  {
    id: "hotel_johor_1",
    name: "Johor Family Inn",
    state: "Johor",
    area: "Iskandar Puteri",
    location: "Iskandar Puteri, Johor",
    rating: 4.2,
    hotelClass: 3,
    type: "Family Hotel",
    image: "🏡",
    facilities: ["Family room", "Free parking", "Near attractions"],
    description:
      "A family-friendly hotel option for visitors exploring Johor attractions.",
    rooms: [
      {
        id: "johor_standard",
        name: "Standard Family Room",
        bedType: "1 Queen Bed + 1 Single Bed",
        pricePerNight: 190,
        maxGuests: 3,
        availableRooms: 5,
        breakfastIncluded: false,
        refundable: true,
      },
      {
        id: "johor_suite",
        name: "Family Suite",
        bedType: "2 Queen Beds",
        pricePerNight: 330,
        maxGuests: 4,
        availableRooms: 2,
        breakfastIncluded: true,
        refundable: true,
      },
    ],
  },
];

const getNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 1;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end - start;
  const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return nights > 0 ? nights : 1;
};

const getLowestRoomPrice = (hotel) => {
  if (!hotel.rooms || hotel.rooms.length === 0) return 0;

  return Math.min(...hotel.rooms.map((room) => room.pricePerNight));
};

const getAvailableRoomsForGuests = (hotel, travelers) => {
  if (!hotel.rooms) return [];

  return hotel.rooms.filter((room) => {
    return room.maxGuests >= Number(travelers || 1) && room.availableRooms > 0;
  });
};

function HotelSearchBooking() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const [where, setWhere] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [message, setMessage] = useState("");
  const [modalMessage, setModalMessage] =useState("");
  const [bookingHotelId, setBookingHotelId] = useState("");

  const nights = getNights(checkIn, checkOut);

  const states = useMemo(() => {
    return ["All", ...new Set(sandboxHotels.map((hotel) => hotel.state))];
  }, []);

  const filteredHotels = useMemo(() => {
    let result = sandboxHotels.filter((hotel) => {
      const keyword = where.trim().toLowerCase();

      const matchesKeyword =
        !keyword ||
        hotel.name.toLowerCase().includes(keyword) ||
        hotel.state.toLowerCase().includes(keyword) ||
        hotel.area.toLowerCase().includes(keyword) ||
        hotel.location.toLowerCase().includes(keyword);

      const matchesState =
        selectedState === "All" || hotel.state === selectedState;

      return matchesKeyword && matchesState;
    });

    if (sortBy === "priceLow") {
        result = [...result].sort(
            (a, b) => getLowestRoomPrice(a) - getLowestRoomPrice(b)
        );
        }

        if (sortBy === "priceHigh") {
        result = [...result].sort(
            (a, b) => getLowestRoomPrice(b) - getLowestRoomPrice(a)
        );
        }

        if (sortBy === "rating") {
        result = [...result].sort((a, b) => b.rating - a.rating);
        }

        if (sortBy === "recommended") {
        result = [...result].sort(
            (a, b) =>
            b.rating * 20 -
            getLowestRoomPrice(b) / 10 -
            (a.rating * 20 - getLowestRoomPrice(a) / 10)
        );
        }

    return result;
  }, [where, selectedState, sortBy]);

  const handleBookRoom = async (hotel, room) => {
    setMessage("");
    setModalMessage("");

    if (!token) {
    setModalMessage("Please login first before creating a booking.");
    return;
    }

    if (!checkIn || !checkOut) {
            setModalMessage(
            "Please select check-in and check-out dates before choosing a room."
            );
            return;
        }

        if (new Date(checkOut) <= new Date(checkIn)) {
            setModalMessage("Check-out date must be after check-in date.");
            return;
        }

        if (Number(travelers || 1) > room.maxGuests) {
            setModalMessage(`This room only supports up to ${room.maxGuests} guest(s).`);
            return;
        }

        if (Number(rooms || 1) > room.availableRooms) {
            setModalMessage(
            `Only ${room.availableRooms} room(s) available for this room type.`
            );
            return;
        }

        try {
            setBookingHotelId(room.id);

            await api.post(
                "/bookings",
                {
                    tripId,
                    type: "hotel",
                    itemName: `${hotel.name} - ${room.name}`,
                    location: hotel.location,
                    startDate: checkIn,
                    endDate: checkOut,

                    // temporary until backend supports real rooms field
                    guests: Number(rooms || 1),

                    pricePerUnit: room.pricePerNight,
                },
                {
                    headers: {
                    Authorization: `Bearer ${token}`,
                    },
                }
                );

            setSelectedHotel(null);
            setMessage(`${room.name} at ${hotel.name} has been added to your trip bookings.`);
        } catch (error) {
            setModalMessage(
            error.response?.data?.message || "Failed to create room booking."
            );
        } finally {
            setBookingHotelId("");
        }
    };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* =========================
          PAGE TITLE + SEARCH AREA
      ========================== */}
      <section className="rounded-[2rem] bg-gradient-to-br from-teal-700 via-emerald-600 to-cyan-600 px-6 py-8 text-white shadow-sm">
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}`)}
          className="mb-6 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur hover:bg-white/25"
        >
          ← Back to Trip
        </button>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-100">
              Sandbox Hotel Booking
            </p>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Find a stay for your trip
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50">
              Search simulated hotel stays by destination, travel dates, and
              number of guests. The booking will be saved into this trip only as
              a sandbox record.
            </p>
          </div>

          <div className="rounded-3xl bg-white/15 p-5 backdrop-blur">
            <p className="text-sm font-bold">Simulation Notice</p>
            <p className="mt-1 text-xs leading-5 text-teal-50">
              No real hotel reservation or payment transaction will be made.
            </p>
          </div>
        </div>

        {/* Search Box */}
        <div className="mt-7 rounded-[1.7rem] bg-white p-4 text-slate-900 shadow-lg">
          <div className="grid gap-3 md:grid-cols-5">
            <div className="md:col-span-2">
              <label className="text-xs font-black uppercase text-slate-400">
                Where to stay
              </label>
              <input
                type="text"
                value={where}
                onChange={(e) => setWhere(e.target.value)}
                placeholder="Search state, area, or hotel name"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-black uppercase text-slate-400">
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-black uppercase text-slate-400">
                Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-black uppercase text-slate-400">
                Guests
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="1"
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-3 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                  title="Rooms"
                />
                <input
                  type="number"
                  min="1"
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-3 py-3 text-sm font-semibold outline-none focus:border-teal-500"
                  title="Travelers"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {rooms} room(s), {travelers} guest(s)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          FILTERS + RESULTS
      ========================== */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Sidebar Filters */}
        <aside className="h-fit rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Filter stays</h2>

          <div className="mt-5">
            <label className="text-xs font-black uppercase text-slate-400">
              State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <label className="text-xs font-black uppercase text-slate-400">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Highest rating</option>
              <option value="priceLow">Lowest price</option>
              <option value="priceHigh">Highest price</option>
            </select>
          </div>

          <div className="mt-5 rounded-2xl bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-800">Sandbox only</p>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              Prices and availability are sample data for demonstration.
            </p>
          </div>
        </aside>

        {/* Results */}
        <main>
          {message && (
            <div className="mb-5 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
              {message}
            </div>
          )}

          <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Available sandbox stays
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredHotels.length} result(s) · {nights} night(s) · MYR
              </p>
            </div>
          </div>

          {filteredHotels.length === 0 ? (
            <div className="rounded-[1.7rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-4xl">🔍</p>
              <h3 className="mt-3 text-xl font-black text-slate-900">
                No hotel found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another destination or reset your filter.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredHotels.map((hotel) => {

                return (
                  <article
                    key={hotel.id}
                    className="overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="grid gap-0 md:grid-cols-[210px_1fr_210px]">
                      {/* Image */}
                      <div className="flex min-h-[190px] items-center justify-center bg-gradient-to-br from-teal-50 to-cyan-50 text-7xl">
                        {hotel.image}
                      </div>

                      {/* Details */}
                      <div className="p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl font-black text-slate-900">
                            {hotel.name}
                          </h3>

                          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700">
                            {hotel.type}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-semibold text-slate-500">
                          {hotel.hotelClass}-star · {hotel.area},{" "}
                          {hotel.state}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                          {hotel.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {hotel.facilities.map((facility) => (
                            <span
                              key={facility}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                            >
                              {facility}
                            </span>
                          ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setModalMessage("");
                                setSelectedHotel(hotel);
                            }}
                            className="mt-4 w-full rounded-2xl bg-teal-600 px-5 py-3 text-sm font-black text-white transition hover:bg-teal-700"
                            >
                            View Rooms
                        </button>
                      </div>

                      {/* Price box */}
                    <div className="border-t border-slate-100 p-5 md:border-l md:border-t-0">
                        <div className="flex items-center gap-2 md:justify-end">
                            <span className="rounded-xl bg-teal-700 px-3 py-2 text-sm font-black text-white">
                            {hotel.rating.toFixed(1)}
                            </span>
                            <div>
                                <p className="text-xs font-black text-slate-900">
                                    Excellent
                                </p>
                                <p className="text-xs text-slate-400">
                                    Sandbox rating
                                </p>
                                </div>
                            </div>

                            <div className="mt-8 md:text-right">
                                <p className="text-sm text-slate-400">
                                Starting from
                                </p>

                                <p className="text-3xl font-black text-slate-900">
                                RM {getLowestRoomPrice(hotel)}
                                </p>

                                <p className="mt-1 text-xs font-semibold text-slate-400">
                                per night · room options available
                                </p>

                                <button
                                type="button"
                                onClick={() => setSelectedHotel(hotel)}
                                className="mt-4 w-full rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600"
                                >
                                View Available Rooms
                                </button>
                            </div>
                        </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </section>

      {/* =========================
          HOTEL DETAILS MODAL
      ========================== */}
      {selectedHotel && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
                <div>
                <p className="text-sm font-black text-teal-700">
                    Choose Room
                </p>
                <h2 className="mt-1 text-2xl font-black text-slate-900">
                    {selectedHotel.name}
                </h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                    {selectedHotel.location}
                </p>
                </div>

                <button
                type="button"
                onClick={() => setSelectedHotel(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xl font-bold text-slate-500 hover:bg-slate-200"
                >
                ×
                </button>
            </div>

            <div className="mt-5 rounded-3xl bg-gradient-to-br from-teal-50 to-cyan-50 p-5">
                <div className="grid gap-4 md:grid-cols-[120px_1fr] md:items-center">
                <div className="flex h-28 items-center justify-center rounded-3xl bg-white text-6xl">
                    {selectedHotel.image}
                </div>

                <div>
                    <h3 className="text-xl font-black text-slate-900">
                    {selectedHotel.type}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                    {selectedHotel.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                    {selectedHotel.facilities.map((facility) => (
                        <span
                        key={facility}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600"
                        >
                        {facility}
                        </span>
                    ))}
                    </div>
                </div>
                </div>
            </div>

            <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-black text-slate-900">
                    Your search
                </p>
                <p className="mt-1 text-sm text-slate-600">
                    {checkIn || "No check-in"} → {checkOut || "No check-out"} ·{" "}
                    {nights} night(s) · {rooms} room(s) · {travelers} guest(s)
                </p>
            </div>

            {modalMessage && (
                <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                    {modalMessage}
                </div>
            )}

            <div className="mt-6">
                <h3 className="text-lg font-black text-slate-900">
                    Available room types
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Room availability is simulated based on your selected guest count.
                </p>

                <div className="mt-4 space-y-4">
                    {getAvailableRoomsForGuests(selectedHotel, travelers).length === 0 ? (
                    <div className="rounded-3xl bg-rose-50 p-5 text-sm font-semibold text-rose-700">
                        No room type can fit {travelers} guest(s). Try reducing guests or choosing another hotel.
                    </div>
                    ) : (
                    getAvailableRoomsForGuests(selectedHotel, travelers).map((room) => {
                        const total = room.pricePerNight * nights * Number(rooms || 1);

                        return (
                        <div
                            key={room.id}
                            className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px]"
                        >
                            <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-lg font-black text-slate-900">
                                {room.name}
                                </h4>

                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {room.availableRooms} room(s) available
                                </span>
                            </div>

                            <p className="mt-2 text-sm text-slate-600">
                                {room.bedType} · Max {room.maxGuests} guest(s)
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {room.breakfastIncluded ? "Breakfast included" : "No breakfast"}
                                </span>

                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {room.refundable ? "Refundable" : "Non-refundable"}
                                </span>

                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                Sandbox availability
                                </span>
                            </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-4 md:text-right">
                            <p className="text-sm text-slate-400">Room total</p>

                            <p className="text-2xl font-black text-slate-900">
                                RM {total}
                            </p>

                            <p className="mt-1 text-xs font-semibold text-slate-400">
                                RM {room.pricePerNight}/night × {nights} night(s) × {rooms} room(s)
                            </p>

                            <button
                                type="button"
                                onClick={() => handleBookRoom(selectedHotel, room)}
                                disabled={bookingHotelId === room.id}
                                className="mt-4 w-full rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {bookingHotelId === room.id ? "Booking..." : "Select Room"}
                            </button>
                            </div>
                        </div>
                        );
                    })
                    )}
                </div>
                </div>
            </div>
        </div>
        )}
    </div>
  );
}

export default HotelSearchBooking;