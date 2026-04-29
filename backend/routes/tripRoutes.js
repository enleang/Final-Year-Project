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
} = require("../controllers/tripController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMyTrips);
router.post("/", protect, createTrip);

router.get("/:tripId", protect, getTripById);
router.put("/:tripId", protect, updateTrip);
router.delete("/:tripId", protect, deleteTrip);

router.post("/:tripId/add-place", protect, addExistingPlaceToTrip);
router.post("/:tripId/custom-place", protect, addCustomPlaceToTrip);
router.delete("/:tripId/remove-place", protect, removePlaceFromTrip);
router.put("/:tripId/reorder", protect, reorderTripPlaces);
router.put("/:tripId/optimize-day", protect, optimizeTripDayRoute);
router.put("/:tripId/place-note", protect, updateTripPlaceNote);

router.post("/:tripId/invite", protect, inviteCollaborator);
router.delete("/:tripId/collaborators/:userId", protect, removeCollaborator);

module.exports = router;