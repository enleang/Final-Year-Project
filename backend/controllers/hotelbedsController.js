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

    const hotels = rawHotels.slice(0, 20).map((hotel) => {
      const hotelRooms = hotel.rooms || [];

      const rooms = hotelRooms.flatMap((room, roomIndex) => {
        const rates = room.rates || [];

        return rates.map((rate, rateIndex) => ({
          id: `${hotel.code}-${room.code}-${rate.rateKey || rateIndex}`,
          rateKey: rate.rateKey,
          name: room.name || `Room Option ${roomIndex + 1}`,
          bedType: room.name || "Room details from Hotelbeds",
          pricePerNight: Number(rate.net || 0),
          maxGuests: Number(adults || 2),
          availableRooms: rate.rooms || 1,
          breakfastIncluded:
            String(rate.boardName || "").toLowerCase().includes("breakfast") ||
            String(rate.boardCode || "").toLowerCase().includes("bb"),
          refundable: !rate.rateClass || rate.rateClass !== "NRF",
          source: "hotelbeds_test",
        }));
      });

      const lowestPrice =
        rooms.length > 0
          ? Math.min(...rooms.map((room) => room.pricePerNight))
          : Number(hotel.minRate || 0);

      return {
        id: String(hotel.code),
        name: hotel.name?.content || hotel.name || "Hotelbeds Hotel",
        state: destinationCode,
        area: hotel.destinationName || destinationCode,
        location:
          hotel.zoneName ||
          hotel.destinationName ||
          `Destination ${destinationCode}`,
        rating: Number(hotel.categoryCode?.replace(/\D/g, "") || 4),
        hotelClass: Number(hotel.categoryCode?.replace(/\D/g, "") || 4),
        type: "Hotelbeds Test Hotel",
        image: "🏨",
        facilities: ["Hotelbeds test data", "Sandbox booking only"],
        description:
          "Hotel availability retrieved from Hotelbeds test API. Booking is still saved as a sandbox booking in this application.",
        rooms,
        lowestPrice,
        source: "hotelbeds_test",
      };
    });

    res.json({
      source: "hotelbeds_test",
      destinationCode,
      hotels,
      message:
        hotels.length > 0
          ? "Hotelbeds test availability loaded."
          : "No Hotelbeds test availability found for this search.",
      rawCount: rawHotels.length,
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