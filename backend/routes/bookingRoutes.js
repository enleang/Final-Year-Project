const express = require("express");
const router = express.Router();

const {
  getTripBookings,
  createBooking,
  cancelBooking,
  paySandboxBooking,
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

router.get("/trip/:tripId", protect, getTripBookings);
router.post("/", protect, createBooking);
router.patch("/:bookingId/cancel", protect, cancelBooking);
route.patch("/:bookingId/pay-sandbox", protect, paySandboxBooking);
module.exports = router;