const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["jobseeker", "employer", "admin"],
      default: "jobseeker",
    },

    skills: {
      type: [String],
      default: [],
    },

    preferences: {
      experience: { type: String, default: "" },
      expectedSalary: { type: String, default: "" },
      preferredLocation: { type: String, default: "" },
      preferredWorkMode: {
        type: String,
        enum: ["", "remote", "onsite", "hybrid"],
        default: "",
      },
    },
  },

  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
