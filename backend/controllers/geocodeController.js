const axios = require("axios");

const geocodeAddress = async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const response = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: address,
        format: "json",
        limit: 1,
        countrycodes: "my",
      },
      headers: {
        "User-Agent": "MalaysiaTourismFYP/1.0",
      },
    });

    if (!response.data || response.data.length === 0) {
      return res.status(404).json({ message: "Address not found" });
    }

    const result = response.data[0];

    res.status(200).json({
      displayName: result.display_name,
      lat: Number(result.lat),
      lng: Number(result.lon),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to geocode address",
      error: error.message,
    });
  }
};

const searchAddresses = async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({ message: "Address is required" });
    }

    const response = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: address,
        format: "json",
        limit: 5,
        countrycodes: "my",
      },
      headers: {
        "User-Agent": "MalaysiaTourismFYP/1.0",
      },
    });

    const results = response.data.map((item) => ({
      placeId: item.place_id,
      name: item.name,
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));

    res.status(200).json({ results });
  } catch (error) {
    res.status(500).json({
      message: "Failed to search address",
      error: error.message,
    });
  }
};

module.exports = {
  geocodeAddress,
  searchAddresses,
};