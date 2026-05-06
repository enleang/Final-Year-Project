import express from "express";

import {
  testHotelbedsStatus,
  searchHotelbedsAvailability,
} from "../controllers/hotelbedsController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/status", protect, testHotelbedsStatus);
router.get("/availability", protect, searchHotelbedsAvailability);

export default router;
