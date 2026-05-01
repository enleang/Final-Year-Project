const express = require("express");
const router = express.Router();

const {
  getTripBookings,
  createBooking,
  cancelBooking,
  paySandboxBooking,
  createBillplzBill,
  handleBillplzCallback,
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

/*
  Billplz callback route
  No protect middleware here because Billplz server calls this endpoint.
*/
router.post("/billplz/callback", handleBillplzCallback);

/*
  Booking routes
*/
router.get("/trip/:tripId", protect, getTripBookings);
router.post("/", protect, createBooking);
router.patch("/:bookingId/cancel", protect, cancelBooking);
router.patch("/:bookingId/pay-sandbox", protect, paySandboxBooking);
router.post("/:bookingId/pay-billplz", protect, createBillplzBill);

module.exports = router;