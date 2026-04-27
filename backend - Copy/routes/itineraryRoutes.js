const express = require("express");
const router = express.Router();
const {
  getMyItinerary,
  addPlaceToItinerary,
  addCustomPlaceToItinerary,
  removePlaceFromItinerary,
  reorderItinerary,
  optimizeItineraryRoute,
} = require("../controllers/itineraryController");
const { protect } = require("../middleware/authMiddleware");

router.get("/my", protect, getMyItinerary);
router.post("/add", protect, addPlaceToItinerary);
router.post("/custom-place",protect,addCustomPlaceToItinerary);
router.delete("/remove/:placeId", protect, removePlaceFromItinerary);
router.put("/reorder", protect, reorderItinerary);
router.put("/optimize", protect, optimizeItineraryRoute);

module.exports = router;