const User = require("../models/User");
const Place = require("../models/Place");
const Trip = require("../models/Trip");
const Booking = require("../models/Booking");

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

module.exports = {
  getAdminStats,
  getAllUsers,
  getUserRecord,
  updateUserRole,
  deleteUser,
  getAllBookings,
  getBookingByIdForAdmin,
};