import mongoose from "mongoose";
import User from "../models/User.js";
import Place from "../models/Place.js";
import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";
import TripTemplate from "../models/TripTemplate.js";

const normalizeTemplateDays = (rawDays) => {
  if (!Array.isArray(rawDays)) {
    return [];
  }

  return rawDays.map((d, index) => {
    const rawPlaces = Array.isArray(d.places) ? d.places : [];
    const places = rawPlaces
      .map((id) => (mongoose.Types.ObjectId.isValid(id) ? id : null))
      .filter(Boolean);

    return {
      dayNumber: Number(d.dayNumber) || index + 1,
      title: d.title ? String(d.title) : `Day ${index + 1}`,
      places,
      foods: Array.isArray(d.foods) ? d.foods.map(String) : [],
      notes: d.notes != null ? String(d.notes) : "",
    };
  });
};

const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalPlaces,
      totalTrips,
      totalBookings,
      paidBookings,
      cartBookings,
      cancelledBookings,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      Place.countDocuments({ isCustom: { $ne: true } }),
      Trip.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ paymentStatus: "paid_simulated" }),
      Booking.countDocuments({ paymentStatus: "simulation_only" }),
      Booking.countDocuments({ status: "cancelled" }),
    ]);

    res.status(200).json({
      totalUsers,
      totalAdmins,
      totalNormalUsers: totalUsers - totalAdmins,
      totalPlaces,
      totalTrips,
      totalBookings,
      paidBookings,
      cartBookings,
      cancelledBookings,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load admin statistics",
      error: error.message,
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;

    const filter = {};

    if (role && role !== "all") {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    const userIds = users.map((user) => user._id);

    const [tripCounts, bookingCounts, paidBookingCounts] = await Promise.all([
      Trip.aggregate([
        {
          $match: {
            owner: { $in: userIds },
          },
        },
        {
          $group: {
            _id: "$owner",
            count: { $sum: 1 },
          },
        },
      ]),

      Booking.aggregate([
        {
          $match: {
            user: { $in: userIds },
          },
        },
        {
          $group: {
            _id: "$user",
            count: { $sum: 1 },
          },
        },
      ]),

      Booking.aggregate([
        {
          $match: {
            user: { $in: userIds },
            paymentStatus: "paid_simulated",
          },
        },
        {
          $group: {
            _id: "$user",
            count: { $sum: 1 },
            totalPaid: { $sum: "$totalPrice" },
          },
        },
      ]),
    ]);

    const tripCountMap = {};
    const bookingCountMap = {};
    const paidBookingMap = {};

    tripCounts.forEach((item) => {
      tripCountMap[String(item._id)] = item.count;
    });

    bookingCounts.forEach((item) => {
      bookingCountMap[String(item._id)] = item.count;
    });

    paidBookingCounts.forEach((item) => {
      paidBookingMap[String(item._id)] = {
        count: item.count,
        totalPaid: item.totalPaid,
      };
    });

    const finalUsers = users.map((user) => {
      const userId = String(user._id);

      return {
        ...user.toObject(),
        tripCount: tripCountMap[userId] || 0,
        bookingCount: bookingCountMap[userId] || 0,
        paidBookingCount: paidBookingMap[userId]?.count || 0,
        totalPaidSimulated: paidBookingMap[userId]?.totalPaid || 0,
      };
    });

    res.status(200).json(finalUsers);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load users",
      error: error.message,
    });
  }
};

const getUserRecord = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const trips = await Trip.find({
      $or: [{ owner: userId }, { collaborators: userId }],
    })
      .populate("owner", "name email role")
      .populate("collaborators", "name email role")
      .populate("days.places")
      .populate("unscheduledPlaces")
      .sort({ createdAt: -1 });

    const bookings = await Booking.find({ user: userId })
      .populate("trip", "title destination startDate endDate")
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      user,
      trips,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load user record",
      error: error.message,
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Role must be user or admin.",
      });
    }

    if (String(req.user._id) === String(userId) && role !== "admin") {
      return res.status(400).json({
        message: "You cannot remove your own admin role.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.role = role;
    await user.save();

    const updatedUser = await User.findById(userId).select("-password");

    res.status(200).json({
      message: "User role updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update user role",
      error: error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (String(req.user._id) === String(userId)) {
      return res.status(400).json({
        message: "You cannot delete your own account from admin panel.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    await user.deleteOne();

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const { search, paymentStatus, status, type } = req.query;

    const filter = {};

    if (paymentStatus && paymentStatus !== "all") {
      filter.paymentStatus = paymentStatus;
    }

    if (status && status !== "all") {
      filter.status = status;
    }

    if (type && type !== "all") {
      filter.type = type;
    }

    if (search) {
      filter.$or = [
        { itemName: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { referenceNo: { $regex: search, $options: "i" } },
        { "guestInfo.givenName": { $regex: search, $options: "i" } },
        { "guestInfo.surname": { $regex: search, $options: "i" } },
        { "guestInfo.email": { $regex: search, $options: "i" } },
        { "guestInfo.phone": { $regex: search, $options: "i" } },
      ];
    }

    const bookings = await Booking.find(filter)
      .populate("user", "name email role")
      .populate("trip", "title destination startDate endDate")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load bookings",
      error: error.message,
    });
  }
};

const getAdminPlaces = async (req, res) => {
  try {
    const places = await Place.find({})
      .sort({ featured: -1, state: 1, name: 1 })
      .lean();

    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load places",
      error: error.message,
    });
  }
};

const getBookingByIdForAdmin = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate("user", "name email role")
      .populate("trip", "title destination startDate endDate days");

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load booking",
      error: error.message,
    });
  }
};

const getAdminTripTemplates = async (req, res) => {
  try {
    const list = await TripTemplate.find({}).sort({
      featured: -1,
      state: 1,
      title: 1,
    });
    res.status(200).json(list);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load trip templates",
      error: error.message,
    });
  }
};

const createAdminTripTemplate = async (req, res) => {
  try {
    const { title, state, duration, description, featured, image, days } =
      req.body;
    if (!title || !state || !description) {
      return res.status(400).json({
        message: "title, state, and description are required",
      });
    }
    const tpl = await TripTemplate.create({
      title: String(title).trim(),
      state: String(state).trim(),
      duration: duration ? String(duration).trim() : "3D2N",
      description: String(description).trim(),
      image: image ? String(image) : "",
      featured: Boolean(featured),
      days: normalizeTemplateDays(days),
    });
    res.status(201).json(tpl);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create trip template",
      error: error.message,
    });
  }
};

const updateAdminTripTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({ message: "Invalid template id" });
    }
    const tpl = await TripTemplate.findById(templateId);
    if (!tpl) {
      return res.status(404).json({ message: "Template not found" });
    }
    const { title, state, duration, description, featured, image, days } =
      req.body;
    if (title !== undefined) tpl.title = String(title).trim();
    if (state !== undefined) tpl.state = String(state).trim();
    if (duration !== undefined) tpl.duration = String(duration).trim();
    if (description !== undefined) tpl.description = String(description).trim();
    if (image !== undefined) tpl.image = String(image);
    if (featured !== undefined) tpl.featured = Boolean(featured);
    if (days !== undefined) tpl.days = normalizeTemplateDays(days);
    await tpl.save();
    res.status(200).json(tpl);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update trip template",
      error: error.message,
    });
  }
};

const deleteAdminTripTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({ message: "Invalid template id" });
    }
    const tpl = await TripTemplate.findById(templateId);
    if (!tpl) {
      return res.status(404).json({ message: "Template not found" });
    }
    await tpl.deleteOne();
    res.status(200).json({ message: "Template deleted" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete trip template",
      error: error.message,
    });
  }
};

export {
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
};