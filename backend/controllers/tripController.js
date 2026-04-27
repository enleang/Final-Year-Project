const axios = require("axios");
const Trip = require("../models/Trip");
const Place = require("../models/Place");
const { nearestNeighborRoute } = require("../utils/routeOptimizer");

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
  if (!startDate && !endDate) return [];

  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date(startDate);

  const days = [];
  let current = new Date(start);
  let index = 0;

  while (current <= end) {
    days.push({
      label: `Day ${index + 1}`,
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
  return Trip.findById(tripId)
    .populate("unscheduledPlaces")
    .populate({
      path: "days.places",
      model: "Place",
    })
    .populate("collaborators", "name email");
};

const userCanAccessTrip = (trip, userId) => {
  if (!trip) return false;

  const isOwner = trip.owner.toString() === userId.toString();

  const isCollaborator = trip.collaborators.some(
    (id) => id.toString() === userId.toString()
  );

  return isOwner || isCollaborator;
};

const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      $or: [{ owner: req.user._id }, { collaborators: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .populate("unscheduledPlaces")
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
    const trip = await Trip.findById(req.params.tripId)
      .populate("unscheduledPlaces")
      .populate({
        path: "days.places",
        model: "Place",
      })
      .populate("collaborators", "name email");

    if (!userCanAccessTrip(trip, req.user._id)) {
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

    if (!title) {
      return res.status(400).json({
        message: "Trip name is required",
      });
    }

    let finalStartDate = startDate || null;
    let finalEndDate = endDate || null;

    if (finalStartDate && !finalEndDate) {
      finalEndDate = finalStartDate;
    }

    if (!finalStartDate && finalEndDate) {
      finalStartDate = finalEndDate;
    }

    if (finalStartDate && finalEndDate) {
      const start = new Date(finalStartDate);
      const end = new Date(finalEndDate);

      if (start > end) {
        return res.status(400).json({
          message: "End date cannot be earlier than start date",
        });
      }
    }

    const days = buildTripDays(finalStartDate, finalEndDate);

    const trip = await Trip.create({
      owner: req.user._id,
      title,
      destination: destination || "Malaysia",
      startDate: finalStartDate,
      endDate: finalEndDate,
      days,
      unscheduledPlaces: [],
      collaborators: [],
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

    const trip = await Trip.findById(req.params.tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (title) trip.title = title;
    if (destination !== undefined) trip.destination = destination;

    let finalStartDate = startDate || null;
    let finalEndDate = endDate || null;

    if (finalStartDate && !finalEndDate) {
      finalEndDate = finalStartDate;
    }

    if (!finalStartDate && finalEndDate) {
      finalStartDate = finalEndDate;
    }

    if (startDate !== undefined || endDate !== undefined) {
      if (finalStartDate && finalEndDate) {
        const start = new Date(finalStartDate);
        const end = new Date(finalEndDate);

        if (start > end) {
          return res.status(400).json({
            message: "End date cannot be earlier than start date",
          });
        }

        const oldDays = trip.days || [];
        const newDays = buildTripDays(finalStartDate, finalEndDate);

        newDays.forEach((newDay) => {
          const matchingOldDay = oldDays.find((oldDay) => {
            if (!oldDay.date || !newDay.date) return false;

            return (
              new Date(oldDay.date).toDateString() ===
              new Date(newDay.date).toDateString()
            );
          });

          if (matchingOldDay) {
            newDay.places = matchingOldDay.places;
            newDay.color = matchingOldDay.color;
          }
        });

        trip.days = newDays;
      } else {
        const allDayPlaces = trip.days.flatMap((day) => day.places || []);

        trip.unscheduledPlaces = [
          ...trip.unscheduledPlaces,
          ...allDayPlaces,
        ];

        trip.days = [];
      }

      trip.startDate = finalStartDate;
      trip.endDate = finalEndDate;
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
    const trip = await Trip.findById(req.params.tripId);

    if (!trip || trip.owner.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    await trip.deleteOne();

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

const addExistingPlaceToTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { placeId, dayId } = req.body;

    if (!placeId) {
      return res.status(400).json({
        message: "placeId is required",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const place = await Place.findById(placeId);

    if (!place) {
      return res.status(404).json({
        message: "Place not found",
      });
    }

    const lat = Number(place.coordinates?.lat);
    const lng = Number(place.coordinates?.lng);

    if (!isValidCoordinate(lat, lng)) {
      return res.status(400).json({
        message: "This place has invalid coordinates and cannot be added.",
      });
    }

    if (dayId) {
      const day = trip.days.id(dayId);

      if (!day) {
        return res.status(404).json({
          message: "Trip day not found",
        });
      }

      const alreadyExists = day.places.some(
        (id) => id.toString() === placeId
      );

      if (!alreadyExists) {
        day.places.push(placeId);
      }
    } else {
      const alreadyExists = trip.unscheduledPlaces.some(
        (id) => id.toString() === placeId
      );

      if (!alreadyExists) {
        trip.unscheduledPlaces.push(placeId);
      }
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Place added to trip",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add place to trip",
      error: error.message,
    });
  }
};

const addCustomPlaceToTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId, name, address, notes, lat, lng, displayName } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: "Place name and address are required",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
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

      console.log("Manual geocoding address:", address);

    if (missingCoordinates) {
      const geoRes = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: address,
          format: "json",
          limit: 1,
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

      console.log("Nominatim result:", geoRes.data?.[0]);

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
      description: notes?.trim() || "Custom place",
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

    if (dayId) {
      const day = trip.days.id(dayId);

      if (!day) {
        return res.status(404).json({
          message: "Trip day not found",
        });
      }

      day.places.push(customPlace._id);
    } else {
      trip.unscheduledPlaces.push(customPlace._id);
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(201).json({
      message: "Custom place added to trip",
      trip: updatedTrip,
      place: customPlace,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add custom place to trip",
      error: error.message,
    });
  }
};

const removePlaceFromTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { placeId, dayId } = req.body;

    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (dayId) {
      const day = trip.days.id(dayId);

      if (!day) {
        return res.status(404).json({
          message: "Trip day not found",
        });
      }

      day.places = day.places.filter((id) => id.toString() !== placeId);
    } else {
      trip.unscheduledPlaces = trip.unscheduledPlaces.filter(
        (id) => id.toString() !== placeId
      );
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Place removed from trip",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove place from trip",
      error: error.message,
    });
  }
};

const reorderTripPlaces = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId, placeIds } = req.body;

    if (!Array.isArray(placeIds)) {
      return res.status(400).json({
        message: "placeIds must be an array",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (dayId) {
      const day = trip.days.id(dayId);

      if (!day) {
        return res.status(404).json({
          message: "Trip day not found",
        });
      }

      day.places = placeIds;
    } else {
      trip.unscheduledPlaces = placeIds;
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Trip order updated",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to reorder trip places",
      error: error.message,
    });
  }
};

const optimizeTripDayRoute = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId } = req.body;

    const trip = await Trip.findById(tripId).populate({
      path: "days.places",
      model: "Place",
    });

    if (!userCanAccessTrip(trip, req.user._id)) {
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

    if (!day.places || day.places.length < 2) {
      return res.status(400).json({
        message: "At least 2 places are required to optimize this day.",
      });
    }

    const optimizedPlaces = nearestNeighborRoute(day.places);

    day.places = optimizedPlaces.map((place) => place._id);

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    res.status(200).json({
      message: "Day route optimized successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to optimize day route",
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
  addExistingPlaceToTrip,
  addCustomPlaceToTrip,
  removePlaceFromTrip,
  reorderTripPlaces,
  optimizeTripDayRoute,
};