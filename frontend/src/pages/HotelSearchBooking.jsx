import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import HotelMapPanel from "../components/bookings/HotelMapPanel";

/* =========================================================
   INTERNAL SANDBOX HOTEL DATA
   Used as fallback when Hotelbeds API has no result/error.
========================================================= */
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
    source: "internal_sandbox",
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
    source: "internal_sandbox",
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
    source: "internal_sandbox",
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
    source: "internal_sandbox",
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
    source: "internal_sandbox",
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

/* =========================================================
   HELPER FUNCTIONS
========================================================= */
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

  return Math.min(
    ...hotel.rooms.map((room) => Number(room.pricePerNight || 0))
  );
};

const getAvailableRoomsForGuests = (hotel, travelers) => {
  if (!hotel.rooms) return [];

  return hotel.rooms.filter((room) => {
    return (
      Number(room.maxGuests || 1) >= Number(travelers || 1) &&
      Number(room.availableRooms || 0) > 0
    );
  });
};

const isImageUrl = (value) => {
  if (!value || typeof value !== "string") return false;

  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/") ||
    value.startsWith("data:image")
  );
};

const getHotelImage = (hotel) => {
  const possibleImage =
    hotel.imageUrl ||
    hotel.images?.[0]?.url ||
    hotel.images?.[0]?.path ||
    hotel.image;

  return isImageUrl(possibleImage) ? possibleImage : "";
};

const getHotelEmoji = (hotel) => {
  if (hotel.image && !isImageUrl(hotel.image)) {
    return hotel.image;
  }

  return "🏨";
};

const getDestinationInfo = (where) => {
  const keyword = where.trim().toLowerCase();

  const destinations = [
    {
      code: "KUL",
      label: "Kuala Lumpur",
      keywords: [
        "",
        "kl",
        "kuala",
        "kuala lumpur",
        "bukit",
        "bukit bintang",
        "kl sentral",
        "ampang",
        "cheras",
        "selangor",
        "sunway",
        "bandar sunway",
        "petaling jaya",
        "pj",
        "subang",
        "shah alam",
      ],
    },
    {
      code: "PEN",
      label: "Penang",
      keywords: [
        "penang",
        "george town",
        "georgetown",
        "batu ferringhi",
        "butterworth",
      ],
    },
    {
      code: "JHB",
      label: "Johor Bahru",
      keywords: [
        "johor",
        "johor bahru",
        "jb",
        "iskandar",
        "iskandar puteri",
        "legoland",
      ],
    },
    {
      code: "LGK",
      label: "Langkawi",
      keywords: ["langkawi", "kedah"],
    },
    {
      code: "MKZ",
      label: "Melaka",
      keywords: ["melaka", "malacca", "ayer keroh", "jonker"],
    },
    {
      code: "BKI",
      label: "Kota Kinabalu",
      keywords: ["sabah", "kota kinabalu", "kk"],
    },
    {
      code: "KCH",
      label: "Kuching",
      keywords: ["sarawak", "kuching"],
    },
  ];

  if (!keyword) {
    return {
      code: "KUL",
      label: "Kuala Lumpur",
      matched: true,
      reason: "Default destination",
    };
  }

  const exactMatch = destinations.find((destination) =>
    destination.keywords.includes(keyword)
  );

  if (exactMatch) {
    return {
      code: exactMatch.code,
      label: exactMatch.label,
      matched: true,
      reason: "Matched destination keyword",
    };
  }

  const partialMatch = destinations.find((destination) =>
    destination.keywords.some(
      (word) => word.includes(keyword) || keyword.includes(word)
    )
  );

  if (partialMatch) {
    return {
      code: partialMatch.code,
      label: partialMatch.label,
      matched: true,
      reason: "Matched similar destination keyword",
    };
  }

  return {
    code: keyword.toUpperCase(),
    label: where.trim(),
    matched: false,
    reason: "No local mapping found",
  };
};

function HotelSearchBooking() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  /* =========================================================
     SEARCH FORM STATE
  ========================================================= */
  const [where, setWhere] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [rooms, setRooms] = useState(1);

  /* =========================================================
     FILTER + DATA SOURCE STATE
  ========================================================= */
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedState, setSelectedState] = useState("All");
  const [hotelbedsHotels, setHotelbedsHotels] = useState([]);
  const [useHotelbedsData, setUseHotelbedsData] = useState(false);
  const [searchingHotelbeds, setSearchingHotelbeds] = useState(false);

  /* =========================================================
     UI + BOOKING STATE
  ========================================================= */
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [message, setMessage] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const nights = getNights(checkIn, checkOut);

  const hotelDataSource = useMemo(() => {
    return useHotelbedsData ? hotelbedsHotels : sandboxHotels;
  }, [useHotelbedsData, hotelbedsHotels]);

  const states = useMemo(() => {
    const stateList = hotelDataSource.map((hotel) => hotel.state).filter(Boolean);
    return ["All", ...new Set(stateList)];
  }, [hotelDataSource]);

  const filteredHotels = useMemo(() => {
    let result = hotelDataSource.filter((hotel) => {
      const keyword = where.trim().toLowerCase();

      const matchesKeyword =
        !keyword ||
        hotel.name?.toLowerCase().includes(keyword) ||
        hotel.state?.toLowerCase().includes(keyword) ||
        hotel.area?.toLowerCase().includes(keyword) ||
        hotel.location?.toLowerCase().includes(keyword) ||
        hotel.address?.full?.toLowerCase().includes(keyword);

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
      result = [...result].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }

    if (sortBy === "recommended") {
      result = [...result].sort(
        (a, b) =>
          Number(b.rating || 0) * 20 -
          getLowestRoomPrice(b) / 10 -
          (Number(a.rating || 0) * 20 - getLowestRoomPrice(a) / 10)
      );
    }

    return result;
  }, [where, selectedState, sortBy, hotelDataSource]);

  /* =========================================================
     HOTELBEDS SEARCH
     Calls backend /api/hotelbeds/availability
  ========================================================= */
  const handleSearchHotelbeds = async () => {
    setMessage("");
    setModalMessage("");

    if (!checkIn || !checkOut) {
        setMessage(
        `Please select check-in and check-out dates before searching hotels.`
        );
        return;
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
        setMessage("Check-out date must be after check-in date.");
        return;
    }

    const destinationInfo = getDestinationInfo(where);
    const destinationCode = destinationInfo.code;

    if (!destinationInfo.matched) {
        setMessage(
        `We could not clearly match "${where}" to a known Malaysia destination. Trying "${destinationCode}" on Hotelbeds. If no results appear, try Kuala Lumpur, Penang, Johor Bahru, Langkawi, or Melaka.`
        );
    } else {
        setMessage(
        `Searching hotels in ${destinationInfo.label} for ${checkIn} to ${checkOut}...`
        );
    }

    try {
        setSearchingHotelbeds(true);

        const res = await api.get("/hotelbeds/availability", {
        params: {
            destinationCode,
            checkIn,
            checkOut,
            adults: travelers,
            rooms,
        },
        });

        const hotels = res.data?.hotels || [];

        if (hotels.length > 0) {
        setHotelbedsHotels(hotels);
        setUseHotelbedsData(true);
        setSelectedState("All");

        setMessage(
            `Showing Hotelbeds test availability for ${destinationInfo.label}. ${hotels.length} hotel(s) found.`
        );
        } else {
        setHotelbedsHotels([]);
        setUseHotelbedsData(false);
        setSelectedState("All");

        setMessage(
            `No Hotelbeds test availability found for "${
            where || destinationInfo.label
            }". Showing internal sandbox hotel options instead.`
        );
        }
    } catch (error) {
        console.error("Hotelbeds search error:", error);

        setHotelbedsHotels([]);
        setUseHotelbedsData(false);
        setSelectedState("All");

        setMessage(
        error.response?.data?.message ||
            `Hotelbeds search failed. Showing internal sandbox hotel options instead.`
        );
    } finally {
        setSearchingHotelbeds(false);
    }
    };

  const handleUseInternalSandbox = () => {
    setUseHotelbedsData(false);
    setHotelbedsHotels([]);
    setSelectedState("All");
    setMessage("Showing internal sandbox hotel data.");
  };

  /* =========================================================
     SAVE SELECTED ROOM AS SANDBOX BOOKING
  ========================================================= */

  const saveHotelToTrip = async (room) => {
  setModalMessage("");

  if (!checkIn || !checkOut) {
    setModalMessage("Please select check-in and check-out dates first.");
    return;
  }

  if (new Date(checkOut) <= new Date(checkIn)) {
    setModalMessage("Check-out date must be after check-in date.");
    return;
  }

  if (Number(travelers || 1) > Number(room.maxGuests || 1)) {
    setModalMessage(`This room only supports up to ${room.maxGuests} guest(s).`);
    return;
  }

  if (Number(rooms || 1) > Number(room.availableRooms || 1)) {
    setModalMessage(
      `Only ${room.availableRooms} room(s) available for this room type.`
    );
    return;
  }

  try {
    await api.post("/bookings", {
      tripId,
      type: "hotel",
      itemName: `${selectedHotel.name} - ${room.name}`,
      location:
        selectedHotel.address?.full ||
        selectedHotel.location ||
        selectedHotel.area ||
        "",
      startDate: checkIn,
      endDate: checkOut,
      guests: Number(travelers || 1),
      rooms: Number(rooms || 1),
      pricePerUnit: Number(room.pricePerNight || 0),

      guestInfo: {
        givenName: "",
        surname: "",
        nationality: "",
        email: "",
        phone: "",
      },

      specialRequest: {
        liftPreference: "",
        note: "",
      },
    });

    window.alert("Hotel saved to your trip.");

    setSelectedHotel(null);

    navigate(`/trips/${tripId}`, {
      state: {
        bookingMessage: "Hotel saved to your trip.",
      },
    });
  } catch (error) {
    setModalMessage(
      error.response?.data?.message || "Failed to save hotel to trip."
    );
  }
};

  const openCheckout = (room, mode) => {
  setModalMessage("");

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

  if (Number(travelers || 1) > Number(room.maxGuests || 1)) {
    setModalMessage(`This room only supports up to ${room.maxGuests} guest(s).`);
    return;
  }

  if (Number(rooms || 1) > Number(room.availableRooms || 1)) {
    setModalMessage(
      `Only ${room.availableRooms} room(s) available for this room type.`
    );
    return;
  }

  navigate(`/trips/${tripId}/bookings/hotels/checkout`, {
    state: {
      hotel: selectedHotel,
      room,
      checkIn,
      checkOut,
      rooms,
      travelers,
      mode,
    },
  });
};

  return (
    <div className="min-h-screen bg-slate-100">
      {/* =====================================================
          PAGE HEADER + SEARCH BOX
      ====================================================== */}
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
              Hotel Booking Simulation
            </p>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Find a stay for your trip
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50">
              Search internal sandbox hotels or load Hotelbeds test API data.
              Final booking is still saved as a sandbox record in your app.
            </p>
          </div>

          <div className="rounded-3xl bg-white/15 p-5 backdrop-blur">
            <p className="text-sm font-bold">External API + Sandbox Booking</p>
            <p className="mt-1 text-xs leading-5 text-teal-50">
              Hotelbeds data is optional. No real hotel reservation or real
              payment is made.
            </p>
          </div>
        </div>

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
                placeholder="Kuala Lumpur, Penang, Johor..."
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />
              <p className="mt-1 text-xs text-slate-400">
                Hotelbeds uses destination codes. Example: Kuala Lumpur = KUL.
              </p>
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
                Rooms / Guests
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
                  title="Guests"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {rooms} room(s), {travelers} guest(s)
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
                type="button"
                onClick={handleSearchHotelbeds}
                disabled={searchingHotelbeds}
                className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {searchingHotelbeds
                ? "Searching Hotelbeds..."
                : "Search Hotelbeds Test API"}
            </button>

            <button
                type="button"
                onClick={handleUseInternalSandbox}
                className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
            >
                Use Internal Sandbox Data
            </button>

            <span
                className={`rounded-2xl px-5 py-3 text-sm font-black ${
                useHotelbedsData
                    ? "bg-blue-50 text-blue-700"
                    : "bg-amber-50 text-amber-700"
                }`}
            >
                Source: {useHotelbedsData ? "Hotelbeds Test API" : "Internal Sandbox"}
            </span>
            </div>
        </div>
      </section>

      {/* =====================================================
          FILTERS + RESULTS
      ====================================================== */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[260px_1fr]">   

        <aside className="h-fit rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Filter stays</h2>

          <div className="mt-5">
            <label className="text-xs font-black uppercase text-slate-400">
              State / Destination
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
            <p className="text-sm font-bold text-amber-800">Sandbox booking</p>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              Even if Hotelbeds data is used, the saved booking is still
              simulated in your own database.
            </p>
          </div>
        </aside>

        <main>
            {message && (
                <div
                    className={`mb-5 rounded-2xl px-4 py-3 text-sm font-bold ${
                    message.toLowerCase().includes("no hotelbeds") ||
                    message.toLowerCase().includes("failed") ||
                    message.toLowerCase().includes("could not") ||
                    message.toLowerCase().includes("please select") ||
                    message.toLowerCase().includes("check-out")
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                >
                    {message}
                </div>
            )}

          <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Available stays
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
                Try another destination or use internal sandbox data.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredHotels.map((hotel) => (
                <article
                    key={hotel.id}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                >
                    <div className="grid gap-0 md:grid-cols-[280px_1fr_240px]">
                    {/* Hotel image */}
                    <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden bg-slate-100">
                      {getHotelImage(hotel) ? (
                        <img
                          src={getHotelImage(hotel)}
                          alt={hotel.name}
                          className="h-full min-h-[240px] w-full object-cover transition duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 px-6 text-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-sm">
                            {getHotelEmoji(hotel)}
                          </div>

                          <p className="mt-4 text-sm font-black text-slate-700">
                            Picture unavailable
                          </p>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            No hotel image is available for this listing.
                          </p>
                        </div>
                      )}

                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-black text-slate-700 shadow-sm">
                        {hotel.source === "hotelbeds_test" ? "Hotelbeds Test" : "Sandbox"}
                      </span>
                    </div>

                    {/* Hotel information */}
                    <div className="p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-2xl font-black text-slate-900">
                          {hotel.name}
                        </h3>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                          {hotel.hotelClass || 4}-star
                        </span>

                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700">
                          {hotel.type || "Hotel"}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        📍 {hotel.address?.full || hotel.location || `${hotel.area}, ${hotel.state}`}
                      </p>

                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                        {hotel.description || "Hotel description is currently unavailable."}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {(hotel.facilities || []).slice(0, 5).map((facility) => (
                          <span
                            key={facility}
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                          >
                            {facility}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 grid gap-2 text-xs font-bold text-emerald-700">
                        <p>✓ Sandbox booking only — no real reservation made</p>
                        <p>✓ Free cancellation simulation available</p>
                      </div>
                    </div>

                    {/* Price / action box */}
                    <div className="flex flex-col justify-between border-t border-slate-100 p-5 md:border-l md:border-t-0">
                      <div className="md:text-right">
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-blue-50 px-3 py-2">
                          <span className="rounded-lg bg-blue-700 px-2 py-1 text-sm font-black text-white">
                            {Number(hotel.rating || 4.3).toFixed(1)}★
                          </span>
                          <div className="text-left">
                            <p className="text-xs font-black text-blue-800">Very good</p>
                            <p className="text-[11px] text-blue-500">Sandbox rating</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 md:text-right">
                        <p className="text-xs font-bold text-slate-400">Starting from</p>

                        <p className="mt-1 text-3xl font-black text-slate-900">
                          RM {getLowestRoomPrice(hotel)}
                        </p>

                        <p className="mt-1 text-xs font-semibold text-slate-400">
                          per night, before sandbox taxes/fees
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setModalMessage("");
                            setSelectedHotel(hotel);
                          }}
                          className="mt-5 w-full rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-orange-600"
                        >
                          View Rooms
                        </button>
                      </div>
                    </div>
                    </div>
                </article>
                ))}
            </div>
          )}
        </main>
      </section>

        <HotelMapPanel
            hotels={filteredHotels}
            onSelectHotel={(hotel) => {
                setModalMessage("");
                setSelectedHotel(hotel);
            }}
        />

      {/* =====================================================
          ROOM SELECTION MODAL
      ====================================================== */}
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
                <div className="flex h-28 items-center justify-center overflow-hidden rounded-3xl bg-white">
                {selectedHotel.image && String(selectedHotel.image).startsWith("http") ? (
                    <img
                    src={selectedHotel.image}
                    alt={selectedHotel.name}
                    className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="text-6xl">{selectedHotel.image || "🏨"}</span>
                )}
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    {selectedHotel.type}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {selectedHotel.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(selectedHotel.facilities || []).map((facility) => (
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
              <p className="text-sm font-black text-slate-900">Your search</p>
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
                Room availability is simulated for the booking flow.
              </p>

              <div className="mt-4 space-y-4">
                {getAvailableRoomsForGuests(selectedHotel, travelers).length === 0 ? (
                  <div className="rounded-3xl bg-rose-50 p-5 text-sm font-semibold text-rose-700">
                    No room type can fit {travelers} guest(s). Try reducing
                    guests or choosing another hotel.
                  </div>
                ) : (
                  getAvailableRoomsForGuests(selectedHotel, travelers).map(
                    (room) => {
                      const total =
                        Number(room.pricePerNight || 0) *
                        nights *
                        Number(rooms || 1);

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
                                {room.breakfastIncluded
                                  ? "Breakfast included"
                                  : "No breakfast"}
                              </span>

                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {room.refundable ? "Refundable" : "Non-refundable"}
                              </span>

                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {room.source === "hotelbeds_test"
                                  ? "Hotelbeds test rate"
                                  : "Sandbox availability"}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-slate-50 p-4 md:text-right">
                            <p className="text-sm text-slate-400">Room total</p>

                            <p className="text-2xl font-black text-slate-900">
                              RM {total}
                            </p>

                            <p className="mt-1 text-xs font-semibold text-slate-400">
                              RM {room.pricePerNight}/night × {nights} night(s)
                              × {rooms} room(s)
                            </p>

                            <div className="mt-4 grid gap-2">
                              <button
                                type="button"
                                onClick={() => openCheckout(room, "reserve")}
                                className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700"
                              >
                                Continue to Checkout
                              </button>

                              <button
                                type="button"
                                onClick={() => saveHotelToTrip(room)}
                                className="w-full rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600"
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )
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