import express from "express";

import {
  getAdminStats,
  getAdminPlaces,
  getAllUsers,
  getUserRecord,
  updateUserRole,
  deleteUser,
  getAllBookings,
  getBookingByIdForAdmin,
  getAdminTripTemplates,
  createAdminTripTemplate,
  updateAdminTripTemplate,
  deleteAdminTripTemplate,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/stats", protect, adminOnly, getAdminStats);

router.get("/places", protect, adminOnly, getAdminPlaces);

router.get("/users", protect, adminOnly, getAllUsers);
router.get("/users/:userId", protect, adminOnly, getUserRecord);
router.put("/users/:userId/role", protect, adminOnly, updateUserRole);
router.delete("/users/:userId", protect, adminOnly, deleteUser);

router.get("/bookings", protect, adminOnly, getAllBookings);
router.get("/bookings/:bookingId", protect, adminOnly, getBookingByIdForAdmin);

router.get("/trip-templates", protect, adminOnly, getAdminTripTemplates);
router.post("/trip-templates", protect, adminOnly, createAdminTripTemplate);
router.put(
  "/trip-templates/:templateId",
  protect,
  adminOnly,
  updateAdminTripTemplate
);
router.delete(
  "/trip-templates/:templateId",
  protect,
  adminOnly,
  deleteAdminTripTemplate
);

export default router;
