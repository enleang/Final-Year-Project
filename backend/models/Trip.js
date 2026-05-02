const mongoose = require("mongoose");

const tripDaySchema = new mongoose.Schema(
  {
    label: {
      type: String,
      default: "Day",
    },

    date: {
      type: Date,
      default: null,
    },

    color: {
      type: String,
      default: "#0f766e",
    },

    places: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Place",
      },
    ],
  },
  {
    _id: true,
  }
);

const tripSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    destination: {
      type: String,
      default: "Malaysia",
      trim: true,
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },

    days: [tripDaySchema],

    unscheduledPlaces: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Place",
      },
    ],

    // The order inside this array is the invite/join order:
    // owner first from owner field, then collaborator[0], collaborator[1], etc.
    collaborators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Trip", tripSchema);