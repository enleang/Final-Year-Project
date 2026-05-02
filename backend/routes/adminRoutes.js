const express = require("express");
const router = express.Router();

const {
  getAdminStats,
  getAllUsers,
  getUserRecord,
  updateUserRole,
  deleteUser,
  getAllBookings,
  getBookingByIdForAdmin,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Dashboard summary
router.get("/stats", protect, adminOnly, getAdminStats);

// User management
router.get("/users", protect, adminOnly, getAllUsers);
router.get("/users/:userId", protect, adminOnly, getUserRecord);
router.put("/users/:userId/role", protect, adminOnly, updateUserRole);
router.delete("/users/:userId", protect, adminOnly, deleteUser);

// Booking / receipt management
router.get("/bookings", protect, adminOnly, getAllBookings);
router.get("/bookings/:bookingId", protect, adminOnly, getBookingByIdForAdmin);

module.exports = router;