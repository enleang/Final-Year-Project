import axios from "axios";
import mongoose from "mongoose";
import Trip from "../models/Trip.js";
import Place from "../models/Place.js";
import User from "../models/User.js";
import TripTemplate from "../models/TripTemplate.js";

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

const normalizeTripDates = (startDate, endDate) => {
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

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return {
        error: "Invalid trip date.",
      };
    }

    if (start > end) {
      return {
        error: "End date cannot be earlier than start date",
      };
    }
  }

  return {
    finalStartDate,
    finalEndDate,
  };
};

const buildTripDays = (startDate, endDate, existingDays = []) => {
  if (!startDate && !endDate) {
    return [];
  }

  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date(startDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return existingDays || [];
  }

  const days = [];
  const current = new Date(start);
  let index = 0;

  while (current <= end) {
    const existingDay = existingDays[index];

    days.push({
      label: `Day ${index + 1}`,
      date: new Date(current),
      color: existingDay?.color || dayColors[index % dayColors.length],
      places: existingDay?.places || [],
    });

    current.setDate(current.getDate() + 1);
    index += 1;
  }

  return days;
};

const countInclusiveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }

  let n = 0;
  const cursor = new Date(start);

  while (cursor <= end) {
    n += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  return n;
};

const syncTripDaysWithDateRange = async (trip) => {
  if (!trip || !trip.startDate || !trip.endDate) {
    return;
  }

  const normalizedDates = normalizeTripDates(trip.startDate, trip.endDate);

  if (normalizedDates.error) {
    return;
  }

  const { finalStartDate, finalEndDate } = normalizedDates;
  const expected = countInclusiveDays(finalStartDate, finalEndDate);

  if (expected <= 0) {
    return;
  }

  let modified = false;

  while (trip.days.length < expected) {
    const index = trip.days.length;

    trip.days.push({
      label: `Day ${index + 1}`,
      date: (() => {
        const d = new Date(finalStartDate);
        d.setDate(d.getDate() + index);
        d.setHours(12, 0, 0, 0);
        return d;
      })(),
      color: dayColors[index % dayColors.length],
      places: [],
    });

    modified = true;
  }

  for (let i = 0; i < Math.min(trip.days.length, expected); i += 1) {
    const targetDate = new Date(finalStartDate);
    targetDate.setDate(targetDate.getDate() + i);
    targetDate.setHours(12, 0, 0, 0);

    const current = trip.days[i];

    if (!current) {
      continue;
    }

    const currentTime = current.date ? new Date(current.date).getTime() : NaN;

    if (
      Number.isNaN(currentTime) ||
      new Date(current.date).toDateString() !== targetDate.toDateString()
    ) {
      current.date = targetDate;
      modified = true;
    }

    if (!String(current.label || "").trim()) {
      current.label = `Day ${i + 1}`;
      modified = true;
    }
  }

  if (modified) {
    trip.startDate = finalStartDate;
    trip.endDate = finalEndDate;
    await trip.save();
  }
};

const dayContainsPlace = (day, placeId) => {
  if (!day || !placeId) {
    return false;
  }

  const target = String(placeId);

  return (day.places || []).some((entry) => {
    const id = entry?._id ?? entry;

    return String(id) === target;
  });
};

const parseSuggestedDaysFromDuration = (duration) => {
  const match = String(duration || "").match(/(\d+)\s*D/i);

  if (match) {
    return Math.max(1, Number.parseInt(match[1], 10));
  }

  return 3;
};

const ensureDefaultTripTemplates = async () => {
  const existing = await TripTemplate.countDocuments();

  if (existing > 0) {
    return;
  }

  const pickPlace = async (query) => {
    const doc = await Place.findOne({
      ...query,
      isCustom: { $ne: true },
    }).select("_id");

    return doc?._id || null;
  };

  const penangA = await pickPlace({ state: /penang/i });
  const penangB = await pickPlace({
    state: /penang/i,
    _id: penangA ? { $ne: penangA } : undefined,
  });

  const klA = await pickPlace({ state: /kuala/i });
  const klB = await pickPlace({
    state: /kuala/i,
    _id: klA ? { $ne: klA } : undefined,
  });

  await TripTemplate.insertMany([
    {
      title: "Penang heritage & food",
      state: "Penang",
      duration: "3D2N",
      description:
        "Slow days around George Town, local food, and a flexible coastal or hill add-on.",
      featured: true,
      days: [
        {
          dayNumber: 1,
          title: "George Town core",
          places: [penangA].filter(Boolean),
          foods: ["Char kway teow", "Cendol"],
          notes: "Heritage streets, street art, clan jetties.",
        },
        {
          dayNumber: 2,
          title: "Island highlights",
          places: [penangB].filter(Boolean),
          foods: [],
          notes: "Choose a viewpoint or beach depending on weather.",
        },
        {
          dayNumber: 3,
          title: "Slow morning & depart",
          places: [],
          foods: [],
          notes: "Local breakfast, last-minute souvenirs, airport/bridge.",
        },
      ],
    },
    {
      title: "Kuala Lumpur city break",
      state: "Kuala Lumpur",
      duration: "2D1N",
      description:
        "City icons, shopping pockets, and a relaxed second day before departure.",
      featured: true,
      days: [
        {
          dayNumber: 1,
          title: "City icons",
          places: [klA].filter(Boolean),
          foods: [],
          notes: "Landmarks, central malls, evening food options.",
        },
        {
          dayNumber: 2,
          title: "Flexible half day",
          places: [klB].filter(Boolean),
          foods: [],
          notes: "Museum, café crawl, or airport-friendly pacing.",
        },
      ],
    },
  ]);
};

const populateTrip = async (tripId) => {
  return Trip.findById(tripId)
    .populate("owner", "name email username profileImage avatar")
    .populate("collaborators", "name email username profileImage avatar")
    .populate("unscheduledPlaces")
    .populate("placeMeta.addedBy", "name email username profileImage avatar")
    .populate("placeNotes.createdBy", "name email username profileImage avatar")
    .populate("placeNotes.updatedBy", "name email username profileImage avatar")
    .populate({
      path: "days.places",
      model: "Place",
    });
};

const getIdString = (value) => {
  if (!value) return "";

  if (value._id) {
    return value._id.toString();
  }

  return value.toString();
};

const userCanAccessTrip = (trip, userId) => {
  if (!trip) return false;

  const currentUserId = userId.toString();
  const ownerId = getIdString(trip.owner);

  const isOwner = ownerId === currentUserId;

  const isCollaborator = (trip.collaborators || []).some((collaborator) => {
    return getIdString(collaborator) === currentUserId;
  });

  return isOwner || isCollaborator;
};

const userIsTripOwner = (trip, userId) => {
  if (!trip) return false;

  const ownerId = getIdString(trip.owner);

  return ownerId === userId.toString();
};

const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      $or: [{ owner: req.user._id }, { collaborators: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .populate("owner", "name email username profileImage avatar")
      .populate("collaborators", "name email username profileImage avatar")
      .populate("unscheduledPlaces")
      .populate("placeMeta.addedBy", "name email username profileImage avatar")
      .populate("placeNotes.createdBy", "name email username profileImage avatar")
      .populate("placeNotes.updatedBy", "name email username profileImage avatar")
      .populate({
        path: "days.places",
        model: "Place",
      });

    return res.status(200).json(trips);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load trips",
      error: error.message,
    });
  }
};

const getTripById = async (req, res) => {
  try {
    const tripId = req.params.tripId || req.params.id;
    const tripDoc = await Trip.findById(tripId);

    if (!tripDoc) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (!userCanAccessTrip(tripDoc, req.user._id)) {
      return res.status(403).json({
        message: "Not authorized to view this trip",
      });
    }

    await syncTripDaysWithDateRange(tripDoc);

    const trip = await populateTrip(tripId);

    return res.status(200).json(trip);
  } catch (error) {
    console.error("Get trip by id error:", error);

    return res.status(500).json({
      message: "Failed to load trip",
      error: error.message,
    });
  }
};

const createTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Trip name is required",
      });
    }

    const normalizedDates = normalizeTripDates(startDate, endDate);

    if (normalizedDates.error) {
      return res.status(400).json({
        message: normalizedDates.error,
      });
    }

    const { finalStartDate, finalEndDate } = normalizedDates;
    let days = buildTripDays(finalStartDate, finalEndDate);

    if (!days.length) {
      days = [
        {
          label: "Day 1",
          date: null,
          color: dayColors[0],
          places: [],
        },
      ];
    }

    const trip = await Trip.create({
      owner: req.user._id,
      title: title.trim(),
      destination: destination || "Malaysia",
      startDate: finalStartDate,
      endDate: finalEndDate,
      days,
      unscheduledPlaces: [],
      collaborators: [],
    });

    const populatedTrip = await populateTrip(trip._id);

    return res.status(201).json({
      message: "Trip created successfully",
      trip: populatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create trip",
      error: error.message,
    });
  }
};

const updateTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate, keepItinerary = true } =
      req.body;

    const tripId = req.params.tripId || req.params.id;
    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (title !== undefined && title.trim()) {
      trip.title = title.trim();
    }

    if (destination !== undefined) {
      trip.destination = destination || "Malaysia";
    }

    const isChangingDates = startDate !== undefined || endDate !== undefined;

    if (isChangingDates) {
      const normalizedDates = normalizeTripDates(startDate, endDate);

      if (normalizedDates.error) {
        return res.status(400).json({
          message: normalizedDates.error,
        });
      }

      const { finalStartDate, finalEndDate } = normalizedDates;
      const oldDays = trip.days || [];

      if (finalStartDate && finalEndDate) {
        const newDays = buildTripDays(finalStartDate, finalEndDate, oldDays);

        if (keepItinerary) {
          if (oldDays.length > newDays.length && newDays.length > 0) {
            const extraPlaces = oldDays
              .slice(newDays.length)
              .flatMap((day) => day.places || []);

            newDays[newDays.length - 1].places = [
              ...(newDays[newDays.length - 1].places || []),
              ...extraPlaces,
            ];
          }
        } else {
          newDays.forEach((day) => {
            day.places = [];
          });
        }

        trip.days = newDays;
      } else {
        trip.days = [];
      }

      trip.startDate = finalStartDate;
      trip.endDate = finalEndDate;
      trip.unscheduledPlaces = [];
    }

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Trip updated successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update trip",
      error: error.message,
    });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const tripId = req.params.tripId || req.params.id;
    const trip = await Trip.findById(tripId);

    if (!trip || !userIsTripOwner(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    await trip.deleteOne();

    return res.status(200).json({
      message: "Trip deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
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

    if (!dayId) {
      return res.status(400).json({
        message: "Please select a trip day before saving this place.",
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

    const day = trip.days.id(dayId);

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
      });
    }

    const dayIdString = String(dayId);

    const alreadyExists = day.places.some((id) => id.toString() === placeId);

    if (!alreadyExists) {
      day.places.push(placeId);
    }

    const existingMeta = (trip.placeMeta || []).some((meta) => {
      return (
        meta.place.toString() === placeId &&
        String(meta.dayId) === dayIdString
      );
    });

    if (!existingMeta) {
      trip.placeMeta.push({
        place: placeId,
        dayId: dayIdString,
        addedBy: req.user._id,
        addedAt: new Date(),
      });
    }

    trip.unscheduledPlaces = [];

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Place added to trip day",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to add place to trip",
      error: error.message,
    });
  }
};

const addCustomPlaceToTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId, name, address, notes, lat, lng, displayName } = req.body;

    if (!dayId) {
      return res.status(400).json({
        message: "Please select a trip day before adding a custom place.",
      });
    }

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

    console.log("Manual geocoding address:", address);

    if (missingCoordinates) {
      let geoRes;

      try {
        geoRes = await axios.get("https://nominatim.openstreetmap.org/search", {
          params: {
            q: `${address}, ${trip.destination || "Malaysia"}`,
            format: "json",
            limit: 1,
          },
          headers: {
            "User-Agent": "MalaysiaTourismFYP/1.0 (student-project)",
            "Accept-Language": "en",
          },
          timeout: 10000,
        });
      } catch (error) {
        console.error(
          "Manual geocode error:",
          error.response?.status,
          error.response?.data || error.message
        );

        if (error.response?.status === 429) {
          return res.status(429).json({
            message:
              "Address lookup is temporarily limited. Please wait a few seconds or select an address from the search results.",
          });
        }

        return res.status(500).json({
          message: "Failed to search address. Please try again later.",
          error: error.message,
        });
      }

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

    day.places.push(customPlace._id);
    trip.unscheduledPlaces = [];
    trip.placeMeta.push({
      place: customPlace._id,
      dayId: String(dayId),
      addedBy: req.user._id,
      addedAt: new Date(),
    });

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(201).json({
      message: "Custom place added to trip day",
      trip: updatedTrip,
      place: customPlace,
    });
  } catch (error) {
    return res.status(500).json({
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

    if (!dayId) {
      return res.status(400).json({
        message: "dayId is required to remove a place from a trip day.",
      });
    }

    const day = trip.days.id(dayId);

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
      });
    }

    day.places = day.places.filter((id) => id.toString() !== placeId);

    const dayIdString = String(dayId);

    trip.placeMeta = (trip.placeMeta || []).filter((meta) => {
      return !(
        meta.place.toString() === placeId &&
        String(meta.dayId) === dayIdString
      );
    });

    trip.placeNotes = (trip.placeNotes || []).filter((item) => {
      return !(
        item.place.toString() === placeId &&
        String(item.dayId) === dayIdString
      );
    });

    trip.unscheduledPlaces = [];

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Place removed from trip",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to remove place from trip",
      error: error.message,
    });
  }
};

const reorderTripPlaces = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId, placeIds } = req.body;

    if (!dayId) {
      return res.status(400).json({
        message: "dayId is required to reorder trip places.",
      });
    }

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

    const day = trip.days.id(dayId);

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
      });
    }

    day.places = placeIds;
    trip.unscheduledPlaces = [];

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Trip order updated",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to reorder trip places",
      error: error.message,
    });
  }
};

const inviteCollaborator = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: "Friend email is required",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (!userIsTripOwner(trip, req.user._id)) {
      return res.status(403).json({
        message: "Only the trip owner can invite tripmates",
      });
    }

    const invitedUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!invitedUser) {
      return res.status(404).json({
        message: "This email is not registered on the website",
      });
    }

    if (invitedUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot invite yourself",
      });
    }

    const alreadyInvited = trip.collaborators.some(
      (userId) => userId.toString() === invitedUser._id.toString()
    );

    if (alreadyInvited) {
      return res.status(400).json({
        message: "This user is already a tripmate",
      });
    }

    trip.collaborators.push(invitedUser._id);

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Tripmate invited successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to invite tripmate",
      error: error.message,
    });
  }
};

const removeCollaborator = async (req, res) => {
  try {
    const { tripId, userId } = req.params;

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (!userIsTripOwner(trip, req.user._id)) {
      return res.status(403).json({
        message: "Only the trip owner can remove collaborators",
      });
    }

    trip.collaborators = trip.collaborators.filter(
      (collaboratorId) => collaboratorId.toString() !== userId
    );

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Collaborator removed successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to remove collaborator",
      error: error.message,
    });
  }
};

const getDistanceKm = (placeA, placeB) => {
  const lat1 = Number(placeA.coordinates?.lat);
  const lng1 = Number(placeA.coordinates?.lng);
  const lat2 = Number(placeB.coordinates?.lat);
  const lng2 = Number(placeB.coordinates?.lng);

  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const optimizePlacesNearestNeighbor = (places) => {
  if (!places || places.length <= 2) return places;

  const remaining = [...places];
  const optimized = [remaining.shift()];

  while (remaining.length > 0) {
    const current = optimized[optimized.length - 1];

    let nearestIndex = 0;
    let nearestDistance = Infinity;

    remaining.forEach((place, index) => {
      const distance = getDistanceKm(current, place);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    optimized.push(remaining.splice(nearestIndex, 1)[0]);
  }

  return optimized;
};

const optimizeTripDayRoute = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayId } = req.body;

    if (!dayId) {
      return res.status(400).json({
        message: "dayId is required",
      });
    }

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

    const validPlaces = day.places.filter((place) =>
      isValidCoordinate(place.coordinates?.lat, place.coordinates?.lng)
    );

    if (validPlaces.length < 2) {
      return res.status(400).json({
        message: "At least 2 places with valid coordinates are required.",
      });
    }

    const optimizedPlaces = optimizePlacesNearestNeighbor(validPlaces);

    day.places = optimizedPlaces.map((place) => place._id);

    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Day route optimized successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to optimize day route",
      error: error.message,
    });
  }
};

const updateTripPlaceNote = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { placeId, dayId, note, noteId } = req.body;

    if (!placeId || !mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({
        message: "A valid placeId is required",
      });
    }

    if (!dayId) {
      return res.status(400).json({
        message: "dayId is required",
      });
    }

    if (!note || !note.trim()) {
      return res.status(400).json({
        message: "Note cannot be empty.",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    let day = trip.days.id(dayId);

    if (!day) {
      day = trip.days.find((d) => String(d._id) === String(dayId));
    }

    if (!day) {
      return res.status(404).json({
        message: "Trip day not found",
      });
    }

    const dayIdString = String(day._id);

    if (!dayContainsPlace(day, placeId)) {
      return res.status(400).json({
        message: "This place is not inside the selected trip day.",
      });
    }

    // Edit existing note
    if (noteId) {
      const existingNote = trip.placeNotes.find((item) => {
        return String(item._id) === String(noteId);
      });

      if (!existingNote) {
        return res.status(404).json({
          message: "Note not found",
        });
      }

      if (
        String(existingNote.place) !== String(placeId) ||
        String(existingNote.dayId) !== dayIdString
      ) {
        return res.status(400).json({
          message: "This note does not belong to the selected stop.",
        });
      }

      existingNote.note = note.trim();
      existingNote.updatedBy = req.user._id;

      trip.markModified("placeNotes");
      await trip.save();

      const updatedTrip = await populateTrip(trip._id);

      return res.status(200).json({
        message: "Note updated successfully",
        trip: updatedTrip,
      });
    }

    // Add new note
    trip.placeNotes.push({
      place: placeId,
      dayId: dayIdString,
      note: note.trim(),
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    trip.markModified("placeNotes");
    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Note added successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    console.error("Save note error:", error);

    return res.status(500).json({
      message: "Failed to save note",
      error: error.message,
    });
  }
};

const deleteTripPlaceNote = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { noteId } = req.body;

    if (!noteId) {
      return res.status(400).json({
        message: "noteId is required",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!userCanAccessTrip(trip, req.user._id)) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const noteExists = trip.placeNotes.some((item) => {
      return item._id.toString() === noteId;
    });

    if (!noteExists) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    trip.placeNotes = trip.placeNotes.filter((item) => {
      return item._id.toString() !== noteId;
    });

    trip.markModified("placeNotes");
    await trip.save();

    const updatedTrip = await populateTrip(trip._id);

    return res.status(200).json({
      message: "Note deleted successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    console.error("Delete note error:", error);

    return res.status(500).json({
      message: "Failed to delete note",
      error: error.message,
    });
  }
};

const getTripTemplates = async (req, res) => {
  try {
    await ensureDefaultTripTemplates();

    const templates = await TripTemplate.find({}).sort({
      featured: -1,
      state: 1,
      title: 1,
    });

    return res.status(200).json(templates);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load trip templates",
      error: error.message,
    });
  }
};

const createTripFromTemplate = async (req, res) => {
  try {
    await ensureDefaultTripTemplates();

    const { templateId } = req.params;
    const { startDate } = req.body;

    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({ message: "Invalid template id" });
    }

    const template = await TripTemplate.findById(templateId);

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    const dayPlans = Array.isArray(template.days) ? template.days : [];
    const numDays = Math.max(
      1,
      dayPlans.length || parseSuggestedDaysFromDuration(template.duration)
    );

    const start = startDate ? new Date(startDate) : new Date();

    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ message: "Invalid start date" });
    }

    const end = new Date(start);
    end.setDate(end.getDate() + numDays - 1);

    const normalizedDates = normalizeTripDates(start, end);

    if (normalizedDates.error) {
      return res.status(400).json({
        message: normalizedDates.error,
      });
    }

    const { finalStartDate, finalEndDate } = normalizedDates;
    const builtDays = buildTripDays(finalStartDate, finalEndDate);

    const validPlaceIds = new Set(
      (
        await Place.find({
          _id: {
            $in: dayPlans
              .flatMap((plan) => (Array.isArray(plan?.places) ? plan.places : []))
              .filter((id) => mongoose.Types.ObjectId.isValid(id)),
          },
        }).select("_id")
      ).map((p) => String(p._id))
    );

    const days = builtDays.map((day, index) => {
      const plan = dayPlans[index] || {};
      const merged = { ...day };

      if (plan.title) {
        merged.label = plan.title;
      }

      if (plan.places && plan.places.length) {
        merged.places = plan.places.filter((id) => validPlaceIds.has(String(id)));
      }

      return merged;
    });

    const trip = await Trip.create({
      owner: req.user._id,
      title: template.title.trim(),
      destination: template.state || "Malaysia",
      startDate: finalStartDate,
      endDate: finalEndDate,
      days,
      unscheduledPlaces: [],
      collaborators: [],
    });

    const populatedTrip = await populateTrip(trip._id);

    return res.status(201).json({
      message: "Trip created from template",
      trip: populatedTrip,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create trip from template",
      error: error.message,
    });
  }
};

export {
  getMyTrips,
  getTripById,
  getTripTemplates,
  createTripFromTemplate,
  createTrip,
  updateTrip,
  deleteTrip,
  addExistingPlaceToTrip,
  addCustomPlaceToTrip,
  removePlaceFromTrip,
  reorderTripPlaces,
  optimizeTripDayRoute,
  inviteCollaborator,
  removeCollaborator,
  updateTripPlaceNote,
  deleteTripPlaceNote,
};