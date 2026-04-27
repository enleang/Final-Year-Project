const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const { address } = req.query;

    if (!address || address.trim().length < 3) {
      return res.status(400).json({
        message: "Address must be at least 3 characters long",
      });
    }

    const geoRes = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: address,
          format: "json",
          addressdetails: 1,
          limit: 5,
          countrycodes: "my",
        },
        headers: {
          "User-Agent": "MalaysiaTourismFYP/1.0",
        },
      }
    );

    const results = geoRes.data.map((item) => ({
      placeId: item.place_id,
      name:
        item.name ||
        item.address?.tourism ||
        item.address?.attraction ||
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
    res.status(500).json({
      message: "Failed to search address",
      error: error.message,
    });
  }
});

module.exports = router;