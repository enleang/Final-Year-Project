const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const address = req.query.address?.trim();

    if (!address || address.length < 3) {
      return res.status(200).json({
        results: [],
      });
    }

    const geoRes = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: `${address}, Malaysia`,
          format: "json",
          addressdetails: 1,
          limit: 5,
        },
        headers: {
          "User-Agent": "MalaysiaTourismFYP/1.0 (student-project)",
          "Accept-Language": "en",
        },
        timeout: 10000,
      }
    );

    const results = (geoRes.data || []).map((item) => ({
      placeId: item.place_id,
      name:
        item.name ||
        item.address?.tourism ||
        item.address?.attraction ||
        item.address?.amenity ||
        item.address?.road ||
        item.display_name?.split(",")[0],
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
      type: item.type,
      category: item.category,
    }));

    res.status(200).json({ results });
  } catch (error) {
    console.error(
      "Geocode search error:",
      error.response?.status,
      error.response?.data || error.message
    );

    if (error.response?.status === 429) {
      return res.status(200).json({
        results: [],
        message:
          "Address search is temporarily limited. Please wait a few seconds and try again.",
      });
    }

    res.status(200).json({
      results: [],
      message: "Address search is temporarily unavailable.",
    });
  }
});

module.exports = router;