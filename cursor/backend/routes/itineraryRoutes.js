import express from "express";
import {
  getMyItinerary,
  addPlaceToItinerary,
  addCustomPlaceToItinerary,
  removePlaceFromItinerary,
  reorderItinerary,
  optimizeItineraryRoute,
} from "../controllers/itineraryController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyItinerary);
router.post("/add", protect, addPlaceToItinerary);
router.post("/custom-place", protect, addCustomPlaceToItinerary);
router.delete("/remove/:placeId", protect, removePlaceFromItinerary);
router.put("/reorder", protect, reorderItinerary);
router.put("/optimize", protect, optimizeItineraryRoute);

export default router;
