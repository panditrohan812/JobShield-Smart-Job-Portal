const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const {
  getMyProfile,
  updateMyProfile,
  updatePreferences,
} = require("../controllers/userController");

// Protected Profile API
router.get("/profile", protect, getMyProfile);

// Update Authenticated User Profile (name & skills)
router.put("/profile", protect, updateMyProfile);

// Update Jobseeker Preferences
router.put(
  "/preferences",
  protect,
  authorizeRoles("jobseeker"),
  updatePreferences,
);

// Admin Only API
router.get("/admin-dashboard", protect, authorizeRoles("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JobShield Admin Dashboard!",
    user: req.user,
  });
});

module.exports = router;
