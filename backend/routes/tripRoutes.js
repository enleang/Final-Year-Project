const express = require("express");
const router = express.Router();

const {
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
  inviteCollaborator,
  removeCollaborator,
  updateTripPlaceNote,
  deleteTripPlaceNote,
} = require("../controllers/tripController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMyTrips);
router.post("/", protect, createTrip);

router.get("/:tripId", protect, getTripById);
router.put("/:tripId", protect, updateTrip);
router.delete("/:tripId", protect, deleteTrip);

router.post("/:tripId/custom-place", protect, addCustomPlaceToTrip);
router.post("/:tripId/places", protect, addExistingPlaceToTrip);
router.delete("/:tripId/remove-place", protect, removePlaceFromTrip);
router.put("/:tripId/reorder", protect, reorderTripPlaces);
router.put("/:tripId/optimize-day", protect, optimizeTripDayRoute);
router.put("/:tripId/place-note", protect, updateTripPlaceNote);
router.delete("/:tripId/place-note", protect, deleteTripPlaceNote);

router.post("/:tripId/invite", protect, inviteCollaborator);
router.delete("/:tripId/collaborators/:userId", protect, removeCollaborator);

module.exports = router;