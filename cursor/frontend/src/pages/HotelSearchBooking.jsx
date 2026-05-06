import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Link2 } from "lucide-react";

import api from "../services/api";
import HotelMapPanel from "../components/bookings/HotelMapPanel";
import HotelFilterPanel from "../components/bookings/HotelFilterPanel";
import { hotelCheckoutPath } from "../utils/bookingPaths";
import {
  normalizeCategoryStarCount,
  normalizeGuestScore,
} from "../utils/hotelStars";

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
   COMMON MALAYSIA HOTELBEDS DESTINATIONS
   Used when user searches "Malaysia" or leaves search empty.
========================================================= */
const malaysiaDestinationTargets = [
  { code: "KUL", label: "Kuala Lumpur" },
  { code: "PEN", label: "Penang" },
  { code: "JHB", label: "Johor Bahru" },
  { code: "LGK", label: "Langkawi" },
  { code: "MKZ", label: "Melaka" },
  { code: "BKI", label: "Kota Kinabalu" },
  { code: "KCH", label: "Kuching" },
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

const getDestinationTargets = (where) => {
  const keyword = where.trim().toLowerCase();

  if (
    !keyword ||
    keyword === "malaysia" ||
    keyword === "all malaysia" ||
    keyword === "whole malaysia"
  ) {
    return {
      isMalaysiaWide: true,
      targets: malaysiaDestinationTargets,
    };
  }

  const destinationInfo = getDestinationInfo(where);

  return {
    isMalaysiaWide: false,
    targets: [
      {
        code: destinationInfo.code,
        label: destinationInfo.label,
        matched: destinationInfo.matched,
      },
    ],
  };
};

const normalizeDateOnly = (value) => {
  if (!value) return "";

  return String(value).slice(0, 10);
};

const getHotelUniqueKey = (hotel) => {
  return (
    hotel.id ||
    hotel.code ||
    hotel.hotelCode ||
    `${hotel.name || "hotel"}-${hotel.location || hotel.address?.full || ""}`
  );
};

const removeDuplicateHotels = (hotels) => {
  const seen = new Set();

  return hotels.filter((hotel) => {
    const key = getHotelUniqueKey(hotel);

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
};

function HotelSearchBooking() {
  const { tripId: routeTripId } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const [selectedTripId, setSelectedTripId] = useState("");
  const [userTrips, setUserTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const activeTripId = routeTripId || selectedTripId || "";
  const hasTripContext = Boolean(activeTripId);

  /* =========================================================
     SEARCH FORM STATE
  ========================================================= */
  const [where, setWhere] = useState("Malaysia");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [rooms, setRooms] = useState(1);

  /* =========================================================
     FILTER + DATA SOURCE STATE
  ========================================================= */
  const [sortBy, setSortBy] = useState("recommended");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [hotelbedsHotels, setHotelbedsHotels] = useState([]);
  const [useHotelbedsData, setUseHotelbedsData] = useState(false);
  const [searchingHotelbeds, setSearchingHotelbeds] = useState(false);

  /* =========================================================
     UI + BOOKING STATE
  ========================================================= */
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [pendingAction, setPendingAction] = useState("");
  const [showDateConfirmModal, setShowDateConfirmModal] = useState(false);
  const [message, setMessage] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [dateConfirmMessage, setDateConfirmMessage] = useState("");

  const nights = getNights(checkIn, checkOut);

  useEffect(() => {
    if (routeTripId || !token) {
      return;
    }

    const loadTrips = async () => {
      try {
        const res = await api.get("/trips");
        setUserTrips(res.data || []);
      } catch {
        setUserTrips([]);
      }
    };

    loadTrips();
  }, [routeTripId, token]);

  /* =========================================================
     LOAD TRIP DATE INTO HOTEL SEARCH
  ========================================================= */
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await api.get(`/trips/${activeTripId}`);
        const tripData = res.data;

        setSelectedTrip(tripData);

        const tripStart =
          normalizeDateOnly(tripData?.startDate) ||
          normalizeDateOnly(tripData?.dates?.startDate);

        const tripEnd =
          normalizeDateOnly(tripData?.endDate) ||
          normalizeDateOnly(tripData?.dates?.endDate);

        if (tripStart) {
          setCheckIn(tripStart);
        }

        if (tripEnd) {
          setCheckOut(tripEnd);
        }
      } catch (error) {
        console.error("Failed to fetch trip date:", error);
        setSelectedTrip(null);
      }
    };

    if (activeTripId) {
      fetchTrip();
    } else {
      setSelectedTrip(null);
    }
  }, [activeTripId]);

  const hotelDataSource = useMemo(() => {
    return useHotelbedsData ? hotelbedsHotels : sandboxHotels;
  }, [useHotelbedsData, hotelbedsHotels]);

  const itineraryStops = useMemo(() => {
    if (!selectedTrip?.days) {
      return [];
    }

    const stops = [];

    selectedTrip.days.forEach((day, dayIndex) => {
      (day.places || []).forEach((place, placeIndex) => {
        const lat = Number(place?.coordinates?.lat);
        const lng = Number(place?.coordinates?.lng);

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          lat === 0 ||
          lng === 0
        ) {
          return;
        }

        stops.push({
          _id: place._id,
          name: place.name,
          lat,
          lng,
          dayLabel: `Day ${dayIndex + 1}`,
          stopIndex: placeIndex + 1,
        });
      });
    });

    return stops;
  }, [selectedTrip]);

  const filteredHotels = useMemo(() => {
    let result = hotelDataSource.filter((hotel) => {
      const keyword = where.trim().toLowerCase();

      const matchesKeyword =
        !keyword ||
        keyword === "malaysia" ||
        keyword === "all malaysia" ||
        hotel.name?.toLowerCase().includes(keyword) ||
        hotel.state?.toLowerCase().includes(keyword) ||
        hotel.area?.toLowerCase().includes(keyword) ||
        hotel.location?.toLowerCase().includes(keyword) ||
        hotel.address?.full?.toLowerCase().includes(keyword) ||
        hotel.destinationLabel?.toLowerCase().includes(keyword);

      const lowestPrice = getLowestRoomPrice(hotel);
      const matchesPrice =
        lowestPrice >= Number(minPrice) && lowestPrice <= Number(maxPrice);

      return matchesKeyword && matchesPrice;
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

    if (sortBy === "nameAZ") {
      result = [...result].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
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
  }, [where, minPrice, maxPrice, sortBy, hotelDataSource]);

  /* =========================================================
     HOTELBEDS SEARCH
     Default: Malaysia-wide Hotelbeds test search.
  ========================================================= */
  const handleSearchHotelbeds = async () => {
    setMessage("");
    setModalMessage("");

    if (!checkIn || !checkOut) {
      setMessage(
        "Please select check-in and check-out dates before searching hotels."
      );
      return;
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
      setMessage("Check-out date must be after check-in date.");
      return;
    }

    const { isMalaysiaWide, targets } = getDestinationTargets(where);

    if (!isMalaysiaWide && targets[0] && targets[0].matched === false) {
      setMessage(
        `We could not clearly match "${where}" to a known Malaysia destination. Trying "${targets[0].code}" on Hotelbeds.`
      );
    } else if (isMalaysiaWide) {
      setMessage(
        `Searching Hotelbeds test availability across Malaysia for ${checkIn} to ${checkOut}...`
      );
    } else {
      setMessage(
        `Searching hotels in ${targets[0].label} for ${checkIn} to ${checkOut}...`
      );
    }

    try {
      setSearchingHotelbeds(true);

      const requests = targets.map((target) =>
        api
          .get("/hotelbeds/availability", {
            params: {
              destinationCode: target.code,
              checkIn,
              checkOut,
              adults: travelers,
              rooms,
            },
            validateStatus: (status) => status < 600,
          })
          .then((res) => {
            if (res.status >= 400) {
              const availabilityError =
                typeof res.data?.message === "string"
                  ? res.data.message.trim()
                  : "";

              return { hotels: [], availabilityError };
            }

            const hotels = res.data?.hotels || [];

            return {
              hotels: hotels.map((hotel) => ({
                ...hotel,
                destinationCode: target.code,
                destinationLabel: target.label,
                source: hotel.source || "hotelbeds_test",
              })),
              availabilityError: "",
            };
          })
      );

      const results = await Promise.allSettled(requests);

      const bundles = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);

      const hotels = removeDuplicateHotels(
        bundles.flatMap((bundle) => bundle.hotels || [])
      );

      const availabilityError =
        bundles.find((bundle) => bundle.availabilityError)?.availabilityError ||
        "";

      if (hotels.length > 0) {
        setHotelbedsHotels(hotels);
        setUseHotelbedsData(true);

        setMessage(
          isMalaysiaWide
            ? `Showing Hotelbeds test availability across Malaysia. ${hotels.length} hotel(s) found.`
            : `Showing Hotelbeds test availability for ${targets[0].label}. ${hotels.length} hotel(s) found.`
        );
      } else {
        setHotelbedsHotels([]);
        setUseHotelbedsData(false);

        if (availabilityError) {
          setMessage(`${availabilityError} Showing internal sandbox hotel options instead.`);
        } else {
          setMessage(
            isMalaysiaWide
              ? "No Hotelbeds test availability found across the selected Malaysia destinations. Showing internal sandbox hotel options instead."
              : `No Hotelbeds test availability found for "${where}". Showing internal sandbox hotel options instead.`
          );
        }
      }
    } catch (error) {
      console.error("Hotelbeds search error:", error);

      setHotelbedsHotels([]);
      setUseHotelbedsData(false);

      setMessage(
        error.response?.data?.message ||
          "Hotelbeds search failed. Showing internal sandbox hotel options instead."
      );
    } finally {
      setSearchingHotelbeds(false);
    }
  };

  const handleUseInternalSandbox = () => {
    setUseHotelbedsData(false);
    setHotelbedsHotels([]);
    setMessage("Showing internal sandbox hotel data.");
  };

  const handleCreateQuickTrip = async () => {
    if (!token) {
      setMessage("Please log in first to create a trip.");
      navigate("/login");
      return;
    }

    try {
      const payload = {
        title: where?.trim() ? `${where.trim()} Hotel Plan` : "Hotel Plan",
        destination: where?.trim() || "Malaysia",
        startDate: checkIn || undefined,
        endDate: checkOut || checkIn || undefined,
      };

      const res = await api.post("/trips", payload);
      const created = res.data?.trip || res.data;
      const createdId = created?._id;

      if (!createdId) {
        setMessage("Trip created, but the trip id was not returned.");
        return;
      }

      setSelectedTripId(createdId);
      setMessage("Trip created. You can now save hotel booking to this trip.");

      if (!routeTripId) {
        const listRes = await api.get("/trips");
        setUserTrips(listRes.data || []);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create trip.");
    }
  };

  /* =========================================================
     DATE CONFIRMATION BEFORE RESERVE / ADD TO CART
  ========================================================= */
  const openDateConfirmation = (room, action) => {
    setModalMessage("");
    setDateConfirmMessage("");
    setSelectedRoom(room);
    setPendingAction(action);
    setShowDateConfirmModal(true);
  };

  const validateRoomChoice = (room) => {
    if (!checkIn || !checkOut) {
      return "Please select check-in and check-out dates first.";
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
      return "Check-out date must be after check-in date.";
    }

    if (Number(travelers || 1) > Number(room.maxGuests || 1)) {
      return `This room only supports up to ${room.maxGuests} guest(s).`;
    }

    if (Number(rooms || 1) > Number(room.availableRooms || 1)) {
      return `Only ${room.availableRooms} room(s) available for this room type.`;
    }

    return "";
  };

  const handleConfirmDates = async () => {
    setDateConfirmMessage("");

    if (!selectedRoom) {
      setDateConfirmMessage("Please choose a room first.");
      return;
    }

    const validationError = validateRoomChoice(selectedRoom);

    if (validationError) {
      setDateConfirmMessage(validationError);
      return;
    }

    setShowDateConfirmModal(false);

    if (pendingAction === "cart") {
      await saveHotelToTrip(selectedRoom);
      return;
    }

    if (pendingAction === "reserve") {
      openReservePage(selectedRoom);
    }
  };

  /* =========================================================
     SAVE SELECTED ROOM AS SANDBOX CART BOOKING
  ========================================================= */
  const saveHotelToTrip = async (room) => {
    setModalMessage("");

    const validationError = validateRoomChoice(room);

    if (validationError) {
      setModalMessage(validationError);
      return;
    }

    try {
      await api.post("/bookings", {
        tripId: activeTripId || undefined,
        type: "hotel",
        itemName: `${selectedHotel.name} - ${room.name}`,
        location:
          selectedHotel.address?.full ||
          selectedHotel.location ||
          selectedHotel.area ||
          selectedHotel.destinationLabel ||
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

      window.alert("Hotel added to cart.");

      setSelectedHotel(null);
      setSelectedRoom(null);
      setPendingAction("");

      if (activeTripId) {
        navigate(`/trips/${activeTripId}`, {
          state: {
            bookingMessage: "Hotel added to cart.",
          },
        });
      } else {
        navigate("/bookings", {
          state: {
            bookingMessage: "Standalone hotel booking added to cart.",
          },
        });
      }
    } catch (error) {
      setModalMessage(
        error.response?.data?.message || "Failed to add hotel to cart."
      );
    }
  };

  const openReservePage = (room) => {
    setModalMessage("");

    const validationError = validateRoomChoice(room);

    if (validationError) {
      setModalMessage(validationError);
      return;
    }

    navigate(hotelCheckoutPath(activeTripId || undefined), {
      state: {
        hotel: selectedHotel,
        room,
        checkIn,
        checkOut,
        rooms,
        travelers,
        mode: "reserve",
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
          onClick={() =>
            hasTripContext
              ? navigate(`/trips/${activeTripId}`)
              : navigate("/")
          }
          className="mb-6 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur hover:bg-white/25"
        >
          ← {hasTripContext ? "Back to Trip" : "Back to Explore"}
        </button>

        {!routeTripId && token && (
          <div className="mb-6 rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-black">
              <Link2 size={18} />
              Link a trip (optional)
            </p>
            <p className="mt-2 text-xs font-semibold text-teal-50/95">
              Attach dates and show your itinerary on the hotel map, or continue
              without a trip for a standalone booking.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="w-full rounded-xl border border-white/30 bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-900 outline-none sm:max-w-md"
              >
                <option value="">Continue without trip</option>
                {userTrips.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title} — {t.destination || "Malaysia"}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSelectedTripId("")}
                className="rounded-xl bg-white/20 px-4 py-2.5 text-xs font-black text-white hover:bg-white/30"
              >
                Clear trip
              </button>
              <button
                type="button"
                onClick={handleCreateQuickTrip}
                className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black text-white hover:bg-emerald-600"
              >
                Create quick trip
              </button>
            </div>
            {!hasTripContext && (
              <div className="mt-3 rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">
                You can book without a trip, or link a trip to show this hotel
                inside your itinerary.
              </div>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-100">
              Hotelbeds Search + Sandbox Reservation
            </p>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Search and reserve your stay
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50">
              Search Hotelbeds test hotel data by default. The final
              reservation and payment are still simulated safely inside your FYP
              system.
            </p>

            {selectedTrip && (
              <p className="mt-3 text-xs font-bold text-teal-50">
                Trip date is used as default hotel stay date. You can still
                confirm or edit the date before reserving.
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-white/15 p-5 backdrop-blur">
            <p className="text-sm font-bold">Default source: Hotelbeds</p>
            <p className="mt-1 text-xs leading-5 text-teal-50">
              Internal sandbox hotels are only used as fallback when Hotelbeds
              has no result or fails.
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
                placeholder="Malaysia, Kuala Lumpur, Penang, Johor..."
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
              />

              <p className="mt-1 text-xs text-slate-400">
                Type Malaysia for Malaysia-wide search, or search by state/city.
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
                : "Search Hotelbeds"}
            </button>

            <button
              type="button"
              onClick={handleUseInternalSandbox}
              className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
            >
              Use Sandbox Fallback
            </button>

            <span
              className={`rounded-2xl px-5 py-3 text-sm font-black ${
                useHotelbedsData
                  ? "bg-blue-50 text-blue-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              Source: {useHotelbedsData ? "Hotelbeds Test API" : "Sandbox Fallback"}
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================
          FILTERS + RESULTS
      ====================================================== */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[280px_1fr]">
        <HotelFilterPanel
          sortBy={sortBy}
          setSortBy={setSortBy}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          useHotelbedsData={useHotelbedsData}
          searchingHotelbeds={searchingHotelbeds}
        />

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
                {filteredHotels.length} result(s) · {nights} night(s) · Price
                range RM {minPrice} - RM {maxPrice}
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
                Try another destination, reset price range, or use sandbox
                fallback data.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredHotels.map((hotel) => {
                const categoryStars = normalizeCategoryStarCount(
                  hotel.hotelClass ?? hotel.categoryCode ?? hotel.class
                );
                const guestScore = normalizeGuestScore(
                  hotel.rating ?? hotel.reviewScore ?? hotel.satisfactionScore
                );

                return (
                <article
                  key={getHotelUniqueKey(hotel)}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                >
                  <div className="grid gap-0 md:grid-cols-[280px_1fr_240px]">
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
                        {hotel.source === "hotelbeds_test"
                          ? "Hotelbeds Test"
                          : "Sandbox"}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-2xl font-black text-slate-900">
                          {hotel.name}
                        </h3>

                        {categoryStars != null && (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                            {categoryStars}-star property
                          </span>
                        )}

                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700">
                          {hotel.type || "Hotel"}
                        </span>
                      </div>

                      <p className="mt-2 flex items-start gap-2 text-sm font-semibold text-slate-600">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />
                        <span>
                          {hotel.address?.full ||
                            hotel.location ||
                            hotel.destinationLabel ||
                            `${hotel.area}, ${hotel.state}`}
                        </span>
                      </p>

                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                        {hotel.description ||
                          "Hotel description is currently unavailable."}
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
                        <p>✓ Reservation is simulated for FYP demo</p>
                        <p>✓ Payment is sandbox only — no real money charged</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between border-t border-slate-100 p-5 md:border-l md:border-t-0">
                      <div className="md:text-right">
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-blue-50 px-3 py-2">
                          <span className="rounded-lg bg-blue-700 px-2 py-1 text-sm font-black text-white">
                            {guestScore
                              ? `${guestScore.value}/${guestScore.outOf}`
                              : "—"}
                          </span>

                          <div className="text-left">
                            <p className="text-xs font-black text-blue-800">
                              Guest score
                            </p>
                            <p className="text-[11px] text-blue-500">
                              {guestScore ? "Normalized for display" : "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 md:text-right">
                        <p className="text-xs font-bold text-slate-400">
                          Starting from
                        </p>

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
              );
              })}
            </div>
          )}
        </main>
      </section>

      <HotelMapPanel
        hotels={filteredHotels}
        itineraryStops={itineraryStops}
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
                  {selectedHotel.address?.full ||
                    selectedHotel.location ||
                    selectedHotel.destinationLabel}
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
                  {getHotelImage(selectedHotel) ? (
                    <img
                      src={getHotelImage(selectedHotel)}
                      alt={selectedHotel.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">
                      {getHotelEmoji(selectedHotel)}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    {selectedHotel.type || "Hotel"}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {selectedHotel.description ||
                      "Hotel description is currently unavailable."}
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
              <p className="text-sm font-black text-slate-900">Your stay</p>

              <p className="mt-1 text-sm text-slate-600">
                {checkIn || "No check-in"} → {checkOut || "No check-out"} ·{" "}
                {nights} night(s) · {rooms} room(s) · {travelers} guest(s)
              </p>

              <p className="mt-2 text-xs font-semibold text-slate-400">
                You will confirm these dates again before adding to cart or
                reserving.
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
                {getAvailableRoomsForGuests(selectedHotel, travelers).length ===
                0 ? (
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
                                {room.refundable
                                  ? "Refundable"
                                  : "Non-refundable"}
                              </span>

                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {room.source === "hotelbeds_test"
                                  ? "Hotelbeds test rate"
                                  : "Sandbox availability"}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-slate-50 p-4 md:text-right">
                            <p className="text-sm text-slate-400">
                              Room total
                            </p>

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
                                onClick={() =>
                                  openDateConfirmation(room, "reserve")
                                }
                                className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700"
                              >
                                Reserve
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  openDateConfirmation(room, "cart")
                                }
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

      {/* =====================================================
          CONFIRM DATE MODAL BEFORE RESERVE / CART
      ====================================================== */}
      {showDateConfirmModal && selectedRoom && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase text-teal-700">
                  Confirm stay dates
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-900">
                  {pendingAction === "reserve"
                    ? "Reserve this room"
                    : "Add this room to cart"}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Please confirm your hotel stay date before continuing. You can
                  edit the date here if it is different from your trip date.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowDateConfirmModal(false);
                  setSelectedRoom(null);
                  setPendingAction("");
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xl font-bold text-slate-500 hover:bg-slate-200"
              >
                ×
              </button>
            </div>

            <div className="mt-5 rounded-3xl bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-900">
                {selectedHotel?.name}
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-600">
                {selectedRoom.name}
              </p>

              <p className="mt-2 text-xs font-bold text-slate-400">
                {rooms} room(s) · {travelers} guest(s)
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
            </div>

            <div className="mt-4 rounded-2xl bg-blue-50 px-4 py-3">
              <p className="text-sm font-bold text-blue-800">
                {nights} night(s) selected
              </p>

              <p className="mt-1 text-xs font-semibold text-blue-600">
                Total estimate: RM{" "}
                {Number(selectedRoom.pricePerNight || 0) *
                  nights *
                  Number(rooms || 1)}
              </p>
            </div>

            {dateConfirmMessage && (
              <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
                {dateConfirmMessage}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowDateConfirmModal(false);
                  setSelectedRoom(null);
                  setPendingAction("");
                }}
                className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDates}
                className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
              >
                Confirm Dates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HotelSearchBooking;