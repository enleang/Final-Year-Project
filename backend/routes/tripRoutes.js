const express = require("express");
const router = express.Router();

const {
  getMyTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  addCustomPlaceToDay,
  removePlaceFromDay,
} = require("../controllers/tripController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMyTrips);
router.post("/", protect, createTrip);

router.get("/:tripId", protect, getTripById);
router.put("/:tripId", protect, updateTrip);
router.delete("/:tripId", protect, deleteTrip);

router.post("/:tripId/days/:dayId/custom-place", protect, addCustomPlaceToDay);

router.delete(
  "/:tripId/days/:dayId/places/:placeId",
  protect,
  removePlaceFromDay
);

module.exports = router;