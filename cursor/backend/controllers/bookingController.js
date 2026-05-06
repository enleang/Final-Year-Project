import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Trip from "../models/Trip.js";
import axios from "axios";

const generateReferenceNo = (type) => {
  const prefix = type === "hotel" ? "HTL" : "TPK";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(1000 + Math.random() * 9000);

  return `${prefix}-${date}-${random}`;
};

const isTripMember = (trip, userId) => {
  const currentUserId = userId.toString();

  const ownerId = trip.owner?.toString();
  const isOwner = ownerId === currentUserId;

  const isCollaborator = trip.collaborators?.some((collaboratorId) => {
    return collaboratorId.toString() === currentUserId;
  });

  return isOwner || isCollaborator;
};

const userOwnsBooking = (booking, userId) => {
  const uid = String(userId);
  const owner = booking.user;
  return String(owner?._id || owner) === uid;
};

const canAccessBooking = async (booking, userId) => {
  if (userOwnsBooking(booking, userId)) {
    return true;
  }

  const tripRef = booking.trip;
  if (!tripRef) {
    return false;
  }

  const trip =
    typeof tripRef === "object" && tripRef.owner !== undefined
      ? tripRef
      : await Trip.findById(tripRef);

  if (!trip) {
    return false;
  }

  return isTripMember(trip, userId);
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("trip", "title destination startDate endDate")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error("Get my bookings error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    const booking = await Booking.findById(bookingId).populate(
      "trip",
      "title destination startDate endDate days"
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const allowed = await canAccessBooking(booking, req.user._id);

    if (!allowed) {
      return res.status(403).json({
        message: "Not allowed to view this booking",
      });
    }

    res.json(booking);
  } catch (error) {
    console.error("Get booking by id error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getTripBookings = async (req, res) => {
  try {
    const { tripId } = req.params;

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (!isTripMember(trip, req.user._id)) {
      return res.status(403).json({
        message: "Not allowed to view bookings for this trip",
      });
    }

    const bookings = await Booking.find({ trip: tripId }).sort({
      createdAt: -1,
    });

    res.json(bookings);
  } catch (error) {
    console.error("Get trip bookings error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const createBooking = async (req, res) => {
  try {
    const {
      tripId,
      type,
      itemName,
      location,
      startDate,
      endDate,
      guests,
      rooms,
      quantity,
      pricePerUnit,
      guestInfo,
      specialRequest,
    } = req.body;

    if (!type || !itemName || !startDate || !pricePerUnit) {
      return res.status(400).json({
        message: "Missing required booking fields",
      });
    }

    if (!["hotel", "themePark"].includes(type)) {
      return res.status(400).json({
        message: "Invalid booking type",
      });
    }

    let trip = null;

    if (tripId) {
      trip = await Trip.findById(tripId);

      if (!trip) {
        return res.status(404).json({ message: "Trip not found" });
      }

      if (!isTripMember(trip, req.user._id)) {
        return res.status(403).json({
          message: "Not allowed to create booking for this trip",
        });
      }
    }

    const unitPrice = Number(pricePerUnit);

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({
        message: "Invalid price per unit",
      });
    }

    let totalPrice = 0;

    if (type === "hotel") {
      if (!endDate) {
        return res.status(400).json({
          message: "Hotel booking requires check-out date",
        });
      }

      const checkIn = new Date(startDate);
      const checkOut = new Date(endDate);

      if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
        return res.status(400).json({
          message: "Invalid hotel booking dates",
        });
      }

      const diffMs = checkOut - checkIn;
      const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      if (nights <= 0) {
        return res.status(400).json({
          message: "Check-out date must be after check-in date",
        });
      }

        const guestCount = Number(guests || 1);
        const roomCount = Number(rooms || 1);

        if (!Number.isFinite(guestCount) || guestCount <= 0) {
        return res.status(400).json({
            message: "Invalid guest count",
        });
        }

        if (!Number.isFinite(roomCount) || roomCount <= 0) {
        return res.status(400).json({
            message: "Invalid room count",
        });
        }

        totalPrice = nights * unitPrice * roomCount;
    }

    if (type === "themePark") {
      const ticketQuantity = Number(quantity || 1);

      if (!Number.isFinite(ticketQuantity) || ticketQuantity <= 0) {
        return res.status(400).json({
          message: "Invalid ticket quantity",
        });
      }

      totalPrice = unitPrice * ticketQuantity;
    }

    const booking = await Booking.create({
      trip: tripId || null,
      user: req.user._id,
      type,
      itemName,
      location: location || "",
      startDate,
      endDate: type === "hotel" ? endDate : undefined,

      guests: type === "hotel" ? Number(guests || 1) : undefined,
      rooms: type === "hotel" ? Number(rooms || 1) : undefined,
      quantity: type === "themePark" ? Number(quantity || 1) : undefined,

      guestInfo:
        type === "hotel"
          ? {
              givenName: guestInfo?.givenName || "",
              surname: guestInfo?.surname || "",
              nationality: guestInfo?.nationality || "",
              email: guestInfo?.email || "",
              phone: guestInfo?.phone || "",
            }
          : undefined,

      specialRequest:
        type === "hotel"
          ? {
              liftPreference: specialRequest?.liftPreference || "",
              note: specialRequest?.note || "",
            }
          : undefined,

      pricePerUnit: unitPrice,
      totalPrice,
      referenceNo: generateReferenceNo(type),
      status: "confirmed",
      paymentStatus: "simulation_only",
      paymentProvider: "internal_sandbox",
    });

    res.status(201).json(booking);
    } catch (error) {
      console.error("Create booking error:", error);

      if (error.code === 11000) {
        return res.status(400).json({
          message: "Booking reference number already exists. Please try again.",
        });
      }

      res.status(500).json({
        message: "Server error",
        error: error.message,
        details: error.errors,
      });
    }
};

const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("trip");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const allowed = await canAccessBooking(booking, req.user._id);

    if (!allowed) {
      return res.status(403).json({
        message: "Not allowed to cancel this booking",
      });
    }

    if (booking.paymentStatus === "paid_simulated") {
      return res.status(400).json({
        message: "Paid bookings cannot be removed.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json(booking);
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const paySandboxBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("trip");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const allowedPay = await canAccessBooking(booking, req.user._id);

    if (!allowedPay) {
      return res.status(403).json({
        message: "Not allowed to pay for this booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        message: "Cannot pay for a cancelled booking",
      });
    }

    booking.paymentStatus = "paid_simulated";
    booking.paymentProvider = "internal_sandbox";

    await booking.save();

    res.json({
      message: "Sandbox payment completed successfully",
      booking,
    });
  } catch (error) {
    console.error("Sandbox payment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const createBillplzBill = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("trip");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const allowedBillplz = await canAccessBooking(booking, req.user._id);

    if (!allowedBillplz) {
      return res.status(403).json({
        message: "Not allowed to pay for this booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        message: "Cannot pay for a cancelled booking",
      });
    }

    if (booking.paymentStatus === "paid_simulated") {
      return res.status(400).json({
        message: "This booking is already paid",
      });
    }

    const apiKey = process.env.BILLPLZ_API_KEY;
    const collectionId = process.env.BILLPLZ_COLLECTION_ID;
    const billplzBaseUrl =
      process.env.BILLPLZ_BASE_URL || "https://www.billplz-sandbox.com/api/v3";

    if (!apiKey || !collectionId) {
      return res.status(500).json({
        message: "Billplz sandbox is not configured",
      });
    }

    const amountInSen = Math.round(Number(booking.totalPrice) * 100);

    const callbackUrl = `${process.env.BACKEND_URL}/api/bookings/billplz/callback`;
    const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
    const redirectUrl = booking.trip
      ? `${frontendBase}/trips/${booking.trip._id}/bookings/${booking._id}?payment=success`
      : `${frontendBase}/bookings/${booking._id}?payment=success`;
    const formData = new URLSearchParams();
    formData.append("collection_id", collectionId);
    formData.append("email", req.user.email || "sandbox@example.com");
    formData.append("name", req.user.name || req.user.email || "Sandbox User");
    formData.append("amount", amountInSen.toString());
    formData.append(
      "description",
      `Sandbox booking payment: ${booking.itemName}`
    );
    formData.append("callback_url", callbackUrl);
    formData.append("redirect_url", redirectUrl);

    console.log("Creating Billplz bill with:", {
      billplzBaseUrl,
      collectionId,
      amountInSen,
      callbackUrl,
      redirectUrl,
      hasApiKey: Boolean(apiKey),
    });

    const billplzRes = await axios.post(`${billplzBaseUrl}/bills`, formData, {
      auth: {
        username: apiKey,
        password: "",
      },
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    booking.paymentStatus = "pending";
    booking.paymentProvider = "billplz_sandbox";
    booking.billplzBillId = billplzRes.data.id;
    booking.billplzUrl = billplzRes.data.url;

    await booking.save();

    res.json({
      message: "Billplz sandbox bill created",
      billUrl: billplzRes.data.url,
      booking,
    });
  } catch (error) {
    console.error(
      "Create Billplz bill error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message: "Failed to create Billplz sandbox bill",
      error: error.response?.data || error.message,
    });
  }
};

const handleBillplzCallback = async (req, res) => {
  try {
    const billId = req.body.id || req.body.billplz_id;
    const paid = req.body.paid === "true" || req.body.paid === true;

    if (!billId) {
      return res.status(400).json({ message: "Missing Billplz bill id" });
    }

    const booking = await Booking.findOne({ billplzBillId: billId });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found for bill" });
    }

    if (paid) {
      booking.paymentStatus = "paid_simulated";
    } else {
      booking.paymentStatus = "pending";
    }

    booking.paymentProvider = "billplz_sandbox";
    await booking.save();

    res.status(200).send("OK");
  } catch (error) {
    console.error("Billplz callback error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export {
  getTripBookings,
  getMyBookings,
  getBookingById,
  createBooking,
  cancelBooking,
  paySandboxBooking,
  createBillplzBill,
  handleBillplzCallback,
};