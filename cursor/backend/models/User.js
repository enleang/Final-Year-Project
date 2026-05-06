import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["user","admin"],
      default: "user"
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true
  },
  /*{
    isAdmin: {
      type: Boolean,
      default: false,
    }
  }*/
);

export default mongoose.model("User", userSchema);