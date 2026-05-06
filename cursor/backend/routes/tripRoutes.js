import express from "express";

import {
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
} from "../controllers/tripController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/templates", getTripTemplates);
router.post("/from-template/:templateId", protect, createTripFromTemplate);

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

export default router;
