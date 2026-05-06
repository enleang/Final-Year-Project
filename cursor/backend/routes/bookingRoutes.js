import express from "express";

import {
  getTripBookings,
  getMyBookings,
  getBookingById,
  createBooking,
  cancelBooking,
  paySandboxBooking,
  createBillplzBill,
  handleBillplzCallback,
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/billplz/callback", handleBillplzCallback);

router.get("/my", protect, getMyBookings);
router.get("/trip/:tripId", protect, getTripBookings);
router.post("/", protect, createBooking);
router.patch("/:bookingId/cancel", protect, cancelBooking);
router.patch("/:bookingId/pay-sandbox", protect, paySandboxBooking);
router.post("/:bookingId/pay-billplz", protect, createBillplzBill);
router.get("/:bookingId", protect, getBookingById);

export default router;
