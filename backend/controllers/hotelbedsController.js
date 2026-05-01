const axios = require("axios");
const crypto = require("crypto");

/* =========================================================
   HOTELBEDS AUTH HEADERS
   Hotelbeds needs:
   - Api-key
   - X-Signature = SHA256(API_KEY + SECRET + timestamp)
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

    res.json({
      message: "Hotelbeds connection successful.",
      hotelbeds: hbRes.data,
    });
  } catch (error) {
    console.error(
      "Hotelbeds status error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message: "Failed to connect to Hotelbeds.",
      error: error.response?.data || error.message,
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
   Hotelbeds test net rate can look very low for demo.
   This keeps the UI price more realistic for FYP sandbox.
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

  /*
    If test price is too low, scale it for a more believable FYP display.
    Example: RM 13.37 becomes RM 134.
  */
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
      });
    }

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        message: "checkIn and checkOut are required.",
      });
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
      return res.status(400).json({
        message: "checkOut must be after checkIn.",
      });
    }

    const baseUrl =
      process.env.HOTELBEDS_BASE_URL || "https://api.test.hotelbeds.com";

    const requestBody = {
      stay: {
        checkIn,
        checkOut,
      },
      occupancies: [
        {
          rooms: Number(rooms),
          adults: Number(adults),
          children: 0,
        },
      ],
      destination: {
        code: destinationCode,
      },
    };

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
            id: `${hotel.code}-${room.code}-${rate.rateKey || rateIndex}`,
            rateKey: rate.rateKey,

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
        `Destination ${destinationCode}`;

      const imageUrl = content ? getMainHotelImage(content) : "";
      const facilities = content ? getHotelFacilities(content) : [];

      const cityName =
        content?.city?.content ||
        content?.destination?.name?.content ||
        hotel.destinationName ||
        destinationCode;

      const areaName =
        hotel.zoneName ||
        content?.zone?.name ||
        content?.zone?.name?.content ||
        destinationCode;

      const hotelClass = getHotelClass(content, hotel);

      return {
        id: hotelCode,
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
          state: hotel.destinationName || destinationCode,
          country: content?.countryCode || "Malaysia",
        },

        coordinates: {
          lat: Number(content?.coordinates?.latitude || 0),
          lng: Number(content?.coordinates?.longitude || 0),
        },

        location: fullAddress,
        state: hotel.destinationName || destinationCode,
        area: areaName,

        hotelClass,

        review: {
          score: null,
          label: "Hotel class only",
          count: null,
        },

        image: imageUrl || "🏨",
        images: imageUrl ? [imageUrl] : [],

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
      };
    });

    res.json({
      source: "hotelbeds_test",
      destinationCode,
      hotels,
      message:
        hotels.length > 0
          ? "Hotelbeds test availability and content loaded."
          : "No Hotelbeds test availability found for this search.",
      rawCount: rawHotels.length,
      contentMatchedCount: Object.keys(contentMap).length,
    });
  } catch (error) {
    console.error(
      "Hotelbeds availability error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message: "Failed to search Hotelbeds availability.",
      error: error.response?.data || error.message,
    });
  }
};

module.exports = {
  testHotelbedsStatus,
  searchHotelbedsAvailability,
};