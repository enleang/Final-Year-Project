const express = require("express");
const router = express.Router();

const {
  testHotelbedsStatus,
  searchHotelbedsAvailability,
} = require("../controllers/hotelbedsController");

const { protect } = require("../middleware/authMiddleware");

router.get("/status", protect, testHotelbedsStatus);
router.get("/availability", protect, searchHotelbedsAvailability);

module.exports = router;