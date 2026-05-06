import axios from "axios";
import crypto from "crypto";

/* =========================================================
   HOTELBEDS AUTH HEADERS
========================================================= */
const getHotelbedsHeaders = () => {
  const apiKey = process.env.HOTELBEDS_API_KEY;
  const secret = process.env.HOTELBEDS_SECRET;
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signature = crypto
    .createHash("sha256")
    .update(apiKey + secret + timestamp)
    .digest("hex");

  return {
    "Api-key": apiKey,
    "X-Signature": signature,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
};

/* =========================================================
   DATE HELPERS
========================================================= */
/** Calendar timezone for hotel stays (avoid UTC vs local "today" mismatches). */
const HOTEL_STAY_CALENDAR_TZ =
  process.env.HOTELBEDS_VALIDATE_TZ || "Asia/Kuala_Lumpur";

const isValidDateOnly = (value) => {
  if (!value || typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return false;
  const s = value.trim();
  const year = Number(s.slice(0, 4));
  const month = Number(s.slice(5, 7));
  const day = Number(s.slice(8, 10));
  if (!month || month > 12 || !day || day > 31) return false;

  const probe = new Date(Date.UTC(year, month - 1, day));

  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
};

const getTodayHotelDateOnly = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: HOTEL_STAY_CALENDAR_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const isBeforeToday = (dateValue) => {
  const d = String(dateValue).trim();
  const today = getTodayHotelDateOnly();
  return Boolean(today) && d < today;
};

/** Check-out strictly after check-in (YYYY-MM-DD string compare). */
const isCheckOutAfterCheckIn = (checkIn, checkOut) =>
  String(checkOut).trim() > String(checkIn).trim();

/* =========================================================
   TEST CONNECTION
========================================================= */
const testHotelbedsStatus = async (req, res) => {
  try {
    if (!process.env.HOTELBEDS_API_KEY || !process.env.HOTELBEDS_SECRET) {
      return res.status(500).json({
        message:
          "Hotelbeds API is not configured. Please set HOTELBEDS_API_KEY and HOTELBEDS_SECRET.",
      });
    }

    const baseUrl =
      process.env.HOTELBEDS_BASE_URL || "https://api.test.hotelbeds.com";

    const hbRes = await axios.get(`${baseUrl}/hotel-api/1.0/status`, {
      headers: getHotelbedsHeaders(),
    });

    return res.json({
      message: "Hotelbeds connection successful.",
      hotelbeds: hbRes.data,
    });
  } catch (error) {
    const hbStatus = error.response?.status || 500;
    const hotelbedsError = error.response?.data || error.message;

    console.error("Hotelbeds status error:", hotelbedsError);

    const message =
      hbStatus === 401 || hbStatus === 403
        ? "Hotelbeds API rejected the credentials. Confirm HOTELBEDS_API_KEY and HOTELBEDS_SECRET in backend .env, and use test keys with HOTELBEDS_BASE_URL=https://api.test.hotelbeds.com (or live keys with the live URL)."
        : "Failed to connect to Hotelbeds.";

    return res.status(502).json({
      message,
      hotelbedsStatus: hbStatus,
      error: hotelbedsError,
    });
  }
};

/* =========================================================
   CONTENT API HELPERS
========================================================= */
const getMainHotelImage = (hotelContent) => {
  const images = hotelContent?.images || [];

  if (images.length === 0) return "";

  const mainImage =
    images.find((image) => image.type?.code === "GEN") || images[0];

  if (!mainImage?.path) return "";

  if (String(mainImage.path).startsWith("http")) {
    return mainImage.path;
  }

  return `https://photos.hotelbeds.com/giata/original/${mainImage.path}`;
};

const getHotelDescription = (hotelContent) => {
  if (!hotelContent) {
    return "Hotel availability retrieved from Hotelbeds test API.";
  }

  if (hotelContent.description?.content) {
    return hotelContent.description.content;
  }

  if (typeof hotelContent.description === "string") {
    return hotelContent.description;
  }

  if (Array.isArray(hotelContent.descriptions)) {
    return (
      hotelContent.descriptions.find((item) => item.content)?.content ||
      "Hotel details are provided by Hotelbeds Content API."
    );
  }

  return "Hotel details are provided by Hotelbeds Content API.";
};

const getHotelFacilities = (hotelContent) => {
  const facilities = hotelContent?.facilities || [];

  return facilities
    .map((facility) => facility.description?.content)
    .filter(Boolean)
    .slice(0, 6);
};

const getFullAddress = (hotelContent) => {
  const address = hotelContent?.address;

  if (!address) return "";

  if (typeof address === "string") return address;

  return (
    address.content ||
    [
      address.street,
      address.number,
      address.city,
      address.postalCode,
      address.countryCode,
    ]
      .filter(Boolean)
      .join(", ")
  );
};

const getHotelClass = (content, hotel) => {
  const rawCategory =
    content?.categoryCode ||
    content?.category?.code ||
    hotel?.categoryCode ||
    hotel?.categoryName ||
    "4";

  const number = Number(String(rawCategory).replace(/\D/g, ""));

  return Number.isFinite(number) && number > 0 ? number : 4;
};

const fetchHotelbedsContentByCodes = async (hotelCodes) => {
  if (!hotelCodes || hotelCodes.length === 0) {
    return {};
  }

  const baseUrl =
    process.env.HOTELBEDS_BASE_URL || "https://api.test.hotelbeds.com";

  const codes = hotelCodes.join(",");

  const contentRes = await axios.get(
    `${baseUrl}/hotel-content-api/1.0/hotels`,
    {
      headers: getHotelbedsHeaders(),
      params: {
        fields: "all",
        language: "ENG",
        from: 1,
        to: 100,
        codes,
        useSecondaryLanguage: true,
      },
    }
  );

  const contentHotels = contentRes.data?.hotels || [];
  const contentMap = {};

  contentHotels.forEach((hotel) => {
    contentMap[String(hotel.code)] = hotel;
  });

  return contentMap;
};

/* =========================================================
   PRICE NORMALIZATION
========================================================= */
const calculateStayNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);

  const diffMs = end - start;
  const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return nights > 0 ? nights : 1;
};

const normalizeHotelbedsPrice = (rate, checkIn, checkOut) => {
  const totalNet = Number(rate.net || 0);
  const stayNights = calculateStayNights(checkIn, checkOut);

  const rawPricePerNight =
    totalNet > 0 ? Math.round((totalNet / stayNights) * 100) / 100 : 0;

  const displayPricePerNight =
    rawPricePerNight > 60
      ? rawPricePerNight
      : Math.round(rawPricePerNight * 10);

  return {
    totalNet,
    rawPricePerNight,
    displayPricePerNight,
    priceNote:
      rawPricePerNight <= 60
        ? "Hotelbeds test price normalized for sandbox display"
        : "Hotelbeds test price",
  };
};

/* =========================================================
   HOTELBEDS AVAILABILITY + CONTENT MERGE
========================================================= */
const searchHotelbedsAvailability = async (req, res) => {
  try {
    const {
      destinationCode = "KUL",
      checkIn,
      checkOut,
      adults = 2,
      rooms = 1,
    } = req.query;

    if (!process.env.HOTELBEDS_API_KEY || !process.env.HOTELBEDS_SECRET) {
      return res.status(500).json({
        message:
          "Hotelbeds API is not configured. Please set HOTELBEDS_API_KEY and HOTELBEDS_SECRET.",
        hotels: [],
      });
    }

    if (!isValidDateOnly(checkIn) || !isValidDateOnly(checkOut)) {
      return res.status(400).json({
        message:
          "Invalid hotel stay dates. Please use YYYY-MM-DD format for check-in and check-out.",
        hotels: [],
      });
    }

    if (isBeforeToday(checkIn)) {
      return res.status(400).json({
        message: `Hotel check-in cannot be before today (${getTodayHotelDateOnly()}, calendar ${HOTEL_STAY_CALENDAR_TZ}). Use today or later for check-in, or shorten the trip.`,
        hotels: [],
      });
    }

    if (!isCheckOutAfterCheckIn(checkIn, checkOut)) {
      return res.status(400).json({
        message: "Check-out date must be after check-in date.",
        hotels: [],
      });
    }

    const cleanDestinationCode = String(destinationCode || "KUL")
      .trim()
      .toUpperCase();

    const baseUrl =
      process.env.HOTELBEDS_BASE_URL || "https://api.test.hotelbeds.com";

    const requestBody = {
      stay: {
        checkIn,
        checkOut,
      },
      occupancies: [
        {
          rooms: Number(rooms || 1),
          adults: Number(adults || 2),
          children: 0,
        },
      ],
      destination: {
        code: cleanDestinationCode,
      },
    };

    console.log("Hotelbeds availability request:", {
      destinationCode: cleanDestinationCode,
      checkIn,
      checkOut,
      adults,
      rooms,
    });

    const hbRes = await axios.post(
      `${baseUrl}/hotel-api/1.0/hotels`,
      requestBody,
      {
        headers: getHotelbedsHeaders(),
      }
    );

    const rawHotels = hbRes.data?.hotels?.hotels || [];

    const hotelCodes = rawHotels
      .slice(0, 20)
      .map((hotel) => String(hotel.code))
      .filter(Boolean);

    let contentMap = {};

    try {
      contentMap = await fetchHotelbedsContentByCodes(hotelCodes);
    } catch (contentError) {
      console.error(
        "Hotelbeds content enrichment error:",
        contentError.response?.data || contentError.message
      );
    }

    const hotels = rawHotels.slice(0, 20).map((hotel) => {
      const hotelCode = String(hotel.code);
      const content = contentMap[hotelCode];

      const normalizedRooms = (hotel.rooms || []).flatMap((room, roomIndex) => {
        const rates = room.rates || [];

        return rates.map((rate, rateIndex) => {
          const price = normalizeHotelbedsPrice(rate, checkIn, checkOut);

          return {
            id: `${hotel.code}-${room.code || roomIndex}-${
              rate.rateKey || rateIndex
            }`,
            rateKey: rate.rateKey || "",

            name: room.name || `Room Option ${roomIndex + 1}`,
            image: "",
            size: "",
            bedType: room.name || "Room details from Hotelbeds",

            pricePerNight: price.displayPricePerNight,
            originalNetRate: price.totalNet,
            rawPricePerNight: price.rawPricePerNight,
            priceNote: price.priceNote,

            taxAndFees: 0,
            maxGuests: Number(adults || 2),
            availableRooms: Number(rate.rooms || 1),

            breakfastIncluded:
              String(rate.boardName || "")
                .toLowerCase()
                .includes("breakfast") ||
              String(rate.boardCode || "").toLowerCase().includes("bb"),

            refundable: !rate.rateClass || rate.rateClass !== "NRF",

            cancellationText:
              rate.rateClass === "NRF"
                ? "Non-refundable rate"
                : "Cancellation policy available in Hotelbeds rate data",

            paymentOption: "Sandbox booking only",

            amenities: [
              rate.boardName || "Room board information",
              rate.rateType || "Rate information",
            ].filter(Boolean),

            source: "hotelbeds_test",
          };
        });
      });

      const lowestPrice =
        normalizedRooms.length > 0
          ? Math.min(...normalizedRooms.map((room) => room.pricePerNight))
          : Number(hotel.minRate || 0);

      const fullAddress =
        getFullAddress(content) ||
        hotel.zoneName ||
        hotel.destinationName ||
        `Destination ${cleanDestinationCode}`;

      const imageUrl = content ? getMainHotelImage(content) : "";
      const facilities = content ? getHotelFacilities(content) : [];

      const cityName =
        content?.city?.content ||
        content?.destination?.name?.content ||
        hotel.destinationName ||
        cleanDestinationCode;

      const areaName =
        hotel.zoneName ||
        content?.zone?.name?.content ||
        content?.zone?.name ||
        cleanDestinationCode;

      const hotelClass = getHotelClass(content, hotel);

      return {
        id: hotelCode,
        code: hotelCode,
        hotelCode,
        source: "hotelbeds_test",

        name:
          content?.name?.content ||
          hotel.name?.content ||
          hotel.name ||
          "Hotelbeds Hotel",

        brand: "Hotelbeds Test",
        type: "Hotelbeds Test Hotel",

        address: {
          full: fullAddress,
          area: areaName,
          city: cityName,
          state: hotel.destinationName || cleanDestinationCode,
          country: content?.countryCode || "Malaysia",
        },

        coordinates: {
          lat: Number(content?.coordinates?.latitude || 0),
          lng: Number(content?.coordinates?.longitude || 0),
        },

        location: fullAddress,
        state: hotel.destinationName || cleanDestinationCode,
        area: areaName,
        destinationCode: cleanDestinationCode,
        destinationLabel: hotel.destinationName || cleanDestinationCode,

        hotelClass,
        rating: hotelClass,

        review: {
          score: null,
          label: "Hotel class only",
          count: null,
        },

        image: imageUrl || "🏨",
        imageUrl,
        images: imageUrl ? [{ url: imageUrl }] : [],

        badges: [
          "Hotelbeds test data",
          "Sandbox booking only",
          normalizedRooms.some((room) => !room.refundable)
            ? "Non-refundable rates may apply"
            : "",
        ].filter(Boolean),

        highlights: [
          areaName ? `Located in ${areaName}` : "",
          cityName ? `Destination: ${cityName}` : "",
        ].filter(Boolean),

        facilities:
          facilities.length > 0
            ? facilities
            : ["Hotelbeds test data", "Sandbox booking only"],

        description: content
          ? getHotelDescription(content)
          : "Hotel availability retrieved from Hotelbeds test API. Full hotel content was not available for this result.",

        policies: {
          checkInTime: "15:00",
          checkOutTime: "12:00",
          cancellation: "Based on selected Hotelbeds test rate",
          payment: "Sandbox payment only",
        },

        rooms: normalizedRooms,
        lowestPrice,
        priceFrom: lowestPrice,
      };
    });

    return res.json({
      source: "hotelbeds_test",
      provider: "hotelbeds",
      destinationCode: cleanDestinationCode,
      checkIn,
      checkOut,
      hotels,
      message:
        hotels.length > 0
          ? "Hotelbeds test availability and content loaded."
          : "No Hotelbeds test availability found for this search.",
      rawCount: rawHotels.length,
      contentMatchedCount: Object.keys(contentMap).length,
    });
  } catch (error) {
    const hbStatus = error.response?.status || 500;
    const hotelbedsError = error.response?.data || error.message;

    console.error("Hotelbeds availability error:", {
      status: hbStatus,
      error: hotelbedsError,
    });

    const upstreamMsg =
      hotelbedsError?.error?.message ||
      hotelbedsError?.message ||
      "Failed to search Hotelbeds availability.";

    const message =
      hbStatus === 401 || hbStatus === 403
        ? "Hotelbeds API rejected the request (invalid key, secret, or environment). Set HOTELBEDS_API_KEY and HOTELBEDS_SECRET from the Hotelbeds developer portal; test credentials must use HOTELBEDS_BASE_URL=https://api.test.hotelbeds.com."
        : upstreamMsg;

    return res.status(502).json({
      message,
      hotelbedsStatus: hbStatus,
      error: hotelbedsError,
      hotels: [],
    });
  }
};

export { testHotelbedsStatus, searchHotelbedsAvailability };