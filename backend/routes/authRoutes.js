const express = require("express");
const router = express.Router();

const {
  registerUser,
  registerEmployer,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

// Register API (Jobseeker)
router.post("/register", registerUser);

// Register Employer API (server-enforced employer role)
router.post("/register-employer", registerEmployer);

// Login API
router.post("/login", loginUser);

// Logout API
router.post("/logout", logoutUser);

module.exports = router;
