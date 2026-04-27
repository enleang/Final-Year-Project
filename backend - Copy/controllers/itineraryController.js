const axios = require("axios");
const Place = require("../models/Place");
const Itinerary = require("../models/Itinerary");
const { nearestNeighborRoute } = require("../utils/routeOptimizer");

const getMyItinerary = async (req, res) => {
  try {
    let itinerary = await Itinerary.findOne({ user: req.user._id }).populate("places");

    if (!itinerary) {
      itinerary = await Itinerary.create({
        user: req.user._id,
        title: "My Trip Plan",
        places: [],
      });

      itinerary = await Itinerary.findById(itinerary._id).populate("places");
    }

    res.status(200).json(itinerary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addPlaceToItinerary = async (req, res) => {
  try {
    const { placeId } = req.body;

    if (!placeId) {
      return res.status(400).json({ message: "placeId is required" });
    }

    const place = await Place.findById(placeId);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    const lat = Number(place.coordinates?.lat);
    const lng = Number(place.coordinates?.lng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        message:
          "This place has invalid coordinates and cannot be added to itinerary.",
      });
    }

    let itinerary = await Itinerary.findOne({ user: req.user._id });

    if (!itinerary) {
      itinerary = await Itinerary.create({
        user: req.user._id,
        title: "My Trip Plan",
        places: [],
      });
    }

    const alreadyExists = itinerary.places.some(
      (id) => id.toString() === placeId
    );

    if (alreadyExists) {
      return res.status(400).json({ message: "Place already in itinerary" });
    }

    itinerary.places.push(placeId);
    await itinerary.save();

    const updatedItinerary = await Itinerary.findById(itinerary._id).populate(
      "places"
    );

    res.status(200).json({
      message: "Place added to itinerary",
      itinerary: updatedItinerary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removePlaceFromItinerary = async (req, res) => {
  try {
    const { placeId } = req.params;

    const itinerary = await Itinerary.findOne({ user: req.user._id });

    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    itinerary.places = itinerary.places.filter(
      (id) => id.toString() !== placeId
    );

    await itinerary.save();

    const updatedItinerary = await Itinerary.findById(itinerary._id).populate("places");

    res.status(200).json({
      message: "Place removed from itinerary",
      itinerary: updatedItinerary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reorderItinerary = async (req, res) => {
  try {
    const { placeIds } = req.body;

    if (!placeIds || !Array.isArray(placeIds)) {
      return res.status(400).json({ message: "placeIds array is required" });
    }

    const itinerary = await Itinerary.findOne({ user: req.user._id });

    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    const currentIds = itinerary.places.map((id) => id.toString()).sort();
    const incomingIds = placeIds.map((id) => id.toString()).sort();

    if (JSON.stringify(currentIds) !== JSON.stringify(incomingIds)) {
      return res.status(400).json({
        message: "Reorder list must contain the same itinerary place IDs only",
      });
    }

    itinerary.places = placeIds;
    await itinerary.save();

    const updatedItinerary = await Itinerary.findById(itinerary._id).populate("places");

    res.status(200).json({
      message: "Itinerary order updated successfully",
      itinerary: updatedItinerary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const optimizeItineraryRoute = async (req, res) => {
  try {
    const { startPlaceId } = req.body;

    let itinerary = await Itinerary.findOne({ user: req.user._id }).populate("places");

    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    if (!itinerary.places || itinerary.places.length < 2) {
      return res.status(400).json({
        message: "At least 2 places are required to optimize the route",
      });
    }

    const optimizedPlaces = nearestNeighborRoute(itinerary.places, startPlaceId);

    itinerary.places = optimizedPlaces.map((place) => place._id);
    await itinerary.save();

    itinerary = await Itinerary.findById(itinerary._id).populate("places");

    res.status(200).json({
      message: "Route optimized successfully",
      itinerary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addCustomPlaceToItinerary = async (req, res) => {
  try {
    const { name, address, notes, lat, lng, displayName } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: "Place name and address are required",
      });
    }

    let finalAddress = displayName || address;
    let finalLat = lat;
    let finalLng = lng;

    const missingCoordinates =
      finalLat === undefined ||
      finalLat === null ||
      finalLng === undefined ||
      finalLng === null;

    if (missingCoordinates) {
      const geoRes = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            q: address,
            format: "json",
            limit: 1,
            countrycodes: "my",
          },
          headers: {
            "User-Agent": "MalaysiaTourismFYP/1.0",
          },
        }
      );

      if (!geoRes.data || geoRes.data.length === 0) {
        return res.status(404).json({
          message: "Address not found. Please try a more specific address.",
        });
      }

      const result = geoRes.data[0];

      finalAddress = result.display_name;
      finalLat = Number(result.lat);
      finalLng = Number(result.lon);
    }

    finalLat = Number(finalLat);
    finalLng = Number(finalLng);

    const isValidCoordinate =
      Number.isFinite(finalLat) &&
      Number.isFinite(finalLng) &&
      finalLat >= -90 &&
      finalLat <= 90 &&
      finalLng >= -180 &&
      finalLng <= 180;

    if (!isValidCoordinate) {
      return res.status(400).json({
        message: "Invalid location. Please select a valid address.",
      });
    }

    const customPlace = await Place.create({
      name,
      state: "Custom",
      category: "Custom",
      description: notes || "User added custom place",
      image: "",
      locationName: finalAddress,
      coordinates: {
        lat: finalLat,
        lng: finalLng,
      },
      estimatedCost: 0,
      featured: false,
      isCustom: true,
      createdBy: req.user._id,
    });

    let itinerary = await Itinerary.findOne({ user: req.user._id });

    if (!itinerary) {
      itinerary = await Itinerary.create({
        user: req.user._id,
        title: "My Trip Plan",
        places: [],
      });
    }

    itinerary.places.push(customPlace._id);
    await itinerary.save();

    const updatedItinerary = await Itinerary.findById(itinerary._id).populate(
      "places"
    );

    res.status(201).json({
      message: "Custom place added to itinerary",
      place: customPlace,
      itinerary: updatedItinerary,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add custom place",
      error: error.message,
    });
  }
};

module.exports = {
  getMyItinerary,
  addPlaceToItinerary,
  removePlaceFromItinerary,
  reorderItinerary,
  optimizeItineraryRoute,
  addCustomPlaceToItinerary,
};