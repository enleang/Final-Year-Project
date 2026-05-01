const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["hotel", "themePark"],
      required: true,
    },

    itemName: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
    },

    guests: {
      type: Number,
      default: 1,
    },

    rooms: {
        type: Number,
        default: 1,
    },

    quantity: {
      type: Number,
      default: 1,
    },

    guestInfo: {
      givenName: {
        type: String,
        default: "",
      },
      surname: {
        type: String,
        default: "",
      },
      nationality: {
        type: String,
        default: "",
      },
      email: {
        type: String,
        default: "",
      },
      phone: {
        type: String,
        default: "",
      },
    },

    specialRequest: {
      liftPreference: {
        type: String,
        enum: ["", "near_lift", "away_from_lift"],
        default: "",
      },
      note: {
        type: String,
        default: "",
      },
    },

    pricePerUnit: {
      type: Number,
      required: true,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    referenceNo: {
      type: String,
      unique: true,
      required: true,
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },

    paymentStatus: {
      type: String,
      enum: ["simulation_only", "pending", "paid_simulated", "failed"],
      default: "simulation_only",
    },

    paymentProvider: {
      type: String,
      enum: ["internal_sandbox", "billplz_sandbox"],
      default: "internal_sandbox",
    },

    billplzBillId: {
        type: String,
        default: "",
        },

        billplzUrl: {
        type: String,
        default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);