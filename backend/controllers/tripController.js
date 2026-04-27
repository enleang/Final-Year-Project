const axios = require("axios");
const Trip = require("../models/Trip");
const Place = require("../models/Place");

const dayColors = [
  "#f97316",
  "#14b8a6",
  "#6366f1",
  "#ec4899",
  "#22c55e",
  "#8b5cf6",
  "#0ea5e9",
];

const isValidCoordinate = (lat, lng) => {
  const finalLat = Number(lat);
  const finalLng = Number(lng);

  return (
    Number.isFinite(finalLat) &&
    Number.isFinite(finalLng) &&
    finalLat >= -90 &&
    finalLat <= 90 &&
    finalLng >= -180 &&
    finalLng <= 180
  );
};

const buildTripDays = (startDate, endDate) => {
  const days = [];
  const start = new Date(startDate);
  const end = new Date(endDate);

  let current = new Date(start);
  let index = 0;

  while (current <= end) {
    days.push({
      date: new Date(current),
      color: dayColors[index % dayColors.length],
      places: [],
    });

    current.setDate(current.getDate() + 1);
    index++;
  }

  return days;
};

const populateTrip = async (tripId) => {
  return Trip.findById(tripId).populate({
    path: "days.places",
    model: "Place",
  });
};

const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id })
      .sort({ startDate: 1 })
      .populate({
        path: "days.places",
        model: "Place",
      });

    res.status(200).json(trips);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load trips",
      error: error.message,
    });
  }
};

const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.tripId,
      user: req.user._id,
    }).populate({
      path: "days.places",
      model: "Place",
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    res.status(200).json(trip);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load trip",
      error: error.message,
    });
  }
};

const createTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({
        message: "Trip title, start date and end date are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const days = buildTripDays(startDate, endDate);

    const trip = await Trip.create({
      user: req.user._id,
      title,
      destination: destination || "Malaysia",
      startDate,
      endDate,
      days,
    });

    const populatedTrip = await populateTrip(trip._id);

    res.status(201).json({
      message: "Trip created successfully",
      trip: populatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create trip",
      error: error.message,
    });
  }
};

const updateTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate } = req.body;

    const trip = await Trip.findOne({
      _id: req.params.tripId,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (title) trip.title = title;
    if (destination) trip.destination = destination;

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start > end) {
        return res.status(400).json({
          message: "End date cannot be earlier than start date",
        });
      }

      const oldDays = trip.days || [];
      const newDays = buildTripDays(startDate, endDate);

      newDays.forEach((newDay) => {
        const existingDay = oldDays.find(
          (oldDay) =>
            new Date(oldDay.date).toDateString() ===
            new Date(newDay.date).toDateString()
        );

        if (existingDay) {
          newDay.places = existingDay.places;
          newDay.color = existingDay.color;
        }
      });

      trip.startDate = startDate;
      trip.endDate = endDate;
      trip.days = newDays;
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Trip updated successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update trip",
      error: error.message,
    });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.tripId,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    res.status(200).json({
      message: "Trip deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete trip",
      error: error.message,
    });
  }
};

const addCustomPlaceToDay = async (req, res) => {
  try {
    const { tripId, dayId } = req.params;
    const { name, address, notes, lat, lng, displayName } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: "Place name and address are required",
      });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const day = trip.days.id(dayId);

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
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

    if (!isValidCoordinate(finalLat, finalLng)) {
      return res.status(400).json({
        message: "Invalid location. Please select a valid address.",
      });
    }

    const customPlace = await Place.create({
      name,
      state: trip.destination || "Custom",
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

    day.places.push(customPlace._id);

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(201).json({
      message: "Place added to trip day",
      trip: updatedTrip,
      place: customPlace,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add place to day",
      error: error.message,
    });
  }
};

const removePlaceFromDay = async (req, res) => {
  try {
    const { tripId, dayId, placeId } = req.params;

    const trip = await Trip.findOne({
      _id: tripId,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const day = trip.days.id(dayId);

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
      });
    }

    day.places = day.places.filter((id) => id.toString() !== placeId);

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Place removed from day",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove place",
      error: error.message,
    });
  }
};

module.exports = {
  getMyTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  addCustomPlaceToDay,
  removePlaceFromDay,
};