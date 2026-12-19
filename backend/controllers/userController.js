const User = require("../models/user");

const ALLOWED_WORK_MODES = ["", "remote", "onsite", "hybrid"];

const formatUserProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  skills: user.skills || [],
  preferences: user.preferences || {},
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update Authenticated User Profile (name and skills only; never role/email/password)
const updateMyProfile = async (req, res) => {
  try {
    const { name, skills } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name must be a non-empty string",
        });
      }
      updates.name = name.trim();
    }

    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({
          success: false,
          message: "Skills must be an array of strings",
        });
      }

      const seen = new Set();
      const cleanedSkills = [];
      for (const item of skills) {
        if (typeof item !== "string") continue;
        const trimmed = item.trim();
        if (!trimmed) continue;
        const key = trimmed.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          cleanedSkills.push(trimmed);
        }
        if (cleanedSkills.length >= 50) break;
      }
      updates.skills = cleanedSkills;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide name or skills to update",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update Jobseeker Preferences
const updatePreferences = async (req, res) => {
  try {
    const { experience, expectedSalary, preferredLocation, preferredWorkMode } =
      req.body;

    const prefUpdates = {};

    if (experience !== undefined) {
      if (typeof experience !== "string") {
        return res.status(400).json({
          success: false,
          message: "Experience preference must be a string",
        });
      }
      prefUpdates["preferences.experience"] = experience.trim();
    }

    if (expectedSalary !== undefined) {
      if (typeof expectedSalary !== "string") {
        return res.status(400).json({
          success: false,
          message: "Expected salary must be a string",
        });
      }
      prefUpdates["preferences.expectedSalary"] = expectedSalary.trim();
    }

    if (preferredLocation !== undefined) {
      if (typeof preferredLocation !== "string") {
        return res.status(400).json({
          success: false,
          message: "Preferred location must be a string",
        });
      }
      prefUpdates["preferences.preferredLocation"] = preferredLocation.trim();
    }

    if (preferredWorkMode !== undefined) {
      if (typeof preferredWorkMode !== "string") {
        return res.status(400).json({
          success: false,
          message: "Preferred work mode must be a string",
        });
      }
      const normalizedMode = preferredWorkMode.trim().toLowerCase();
      if (!ALLOWED_WORK_MODES.includes(normalizedMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid preferredWorkMode value",
        });
      }
      prefUpdates["preferences.preferredWorkMode"] = normalizedMode;
    }

    if (Object.keys(prefUpdates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide preference fields to update",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: prefUpdates },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully",
      preferences: user.preferences,
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Update preferences error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  updatePreferences,
};
