const axios = require("axios");
const crypto = require("crypto");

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

const getMainHotelImage = (hotelContent) => {
  const images = hotelContent.images || [];

  if (images.length === 0) {
    return "";
  }

  const mainImage =
    images.find((image) => image.type?.code === "GEN") || images[0];

  if (!mainImage?.path) {
    return "";
  }

  return `https://photos.hotelbeds.com/giata/original/${mainImage.path}`;
};

const getHotelDescription = (hotelContent) => {
  const descriptions = hotelContent.description
    ? [hotelContent.description]
    : hotelContent.descriptions || [];

  if (Array.isArray(descriptions)) {
    return (
      descriptions.find((item) => item.content)?.content ||
      "Hotel details are provided by Hotelbeds Content API."
    );
  }

  if (typeof descriptions === "object" && descriptions.content) {
    return descriptions.content;
  }

  return "Hotel details are provided by Hotelbeds Content API.";
};

const getHotelFacilities = (hotelContent) => {
  const facilities = hotelContent.facilities || [];

  return facilities
    .slice(0, 6)
    .map((facility) => {
      return (
        facility.description?.content ||
        facility.facilityGroupCode ||
        facility.facilityCode
      );
    })
    .filter(Boolean);
};

const getFullAddress = (hotelContent) => {
  const address = hotelContent.address;

  if (!address) {
    return "";
  }

  if (typeof address === "string") {
    return address;
  }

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

      const hotelRooms = hotel.rooms || [];

      const normalizedRooms = hotelRooms.flatMap((room, roomIndex) => {
        const rates = room.rates || [];

        return rates.map((rate, rateIndex) => ({
          id: `${hotel.code}-${room.code}-${rate.rateKey || rateIndex}`,
          rateKey: rate.rateKey,
          name: room.name || `Room Option ${roomIndex + 1}`,
          image: "",
          size: "",
          bedType: room.name || "Room details from Hotelbeds",
          pricePerNight: Number(rate.net || 0),
          taxAndFees: 0,
          maxGuests: Number(adults || 2),
          availableRooms: Number(rate.rooms || 1),
          breakfastIncluded:
            String(rate.boardName || "").toLowerCase().includes("breakfast") ||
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
        }));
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
          area: hotel.zoneName || content?.zone?.name || destinationCode,
          city:
            content?.city?.content ||
            hotel.destinationName ||
            destinationCode,
          state: hotel.destinationName || destinationCode,
          country: content?.countryCode || "Malaysia",
        },

        coordinates: {
          lat: Number(content?.coordinates?.latitude || 0),
          lng: Number(content?.coordinates?.longitude || 0),
        },

        location: fullAddress,
        state: hotel.destinationName || destinationCode,
        area: hotel.zoneName || destinationCode,

        hotelClass:
          Number(String(content?.categoryCode || hotel.categoryCode || "4").replace(/\D/g, "")) ||
          4,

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
          hotel.rateClass === "NRF" ? "Non-refundable rates may apply" : "",
        ].filter(Boolean),

        highlights: [
          hotel.zoneName ? `Located in ${hotel.zoneName}` : "",
          hotel.destinationName ? `Destination: ${hotel.destinationName}` : "",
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