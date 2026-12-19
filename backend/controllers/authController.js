const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  };
};

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  skills: user.skills || [],
  preferences: user.preferences || {},
});

const ALLOWED_PUBLIC_REGISTRATION_ROLES = new Set(["jobseeker", "employer"]);

async function registerAccountWithRole(req, res, forcedRole, successMessage) {
  try {
    if (!ALLOWED_PUBLIC_REGISTRATION_ROLES.has(forcedRole)) {
      return res.status(403).json({
        success: false,
        message: "Registration for this role is not permitted",
      });
    }

    const rawName = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const normalizedEmail =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    // Check required fields
    if (!rawName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password",
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with server-enforced role; ignore any client-supplied role
    const user = await User.create({
      name: rawName,
      email: normalizedEmail,
      password: hashedPassword,
      role: forcedRole,
    });

    res.status(201).json({
      success: true,
      message: successMessage,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// Register Jobseeker User
const registerUser = (req, res) =>
  registerAccountWithRole(req, res, "jobseeker", "User registered successfully");

// Register Employer User
const registerEmployer = (req, res) =>
  registerAccountWithRole(
    req,
    res,
    "employer",
    "Employer account registered successfully",
  );

// Login User
const loginUser = async (req, res) => {
  try {
    const normalizedEmail =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    // Check required fields
    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Set token in HTTP-only cookie
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Logout User
const logoutUser = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

module.exports = { registerUser, registerEmployer, loginUser, logoutUser };
