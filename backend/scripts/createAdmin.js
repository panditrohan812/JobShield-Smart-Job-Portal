const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const User = require("../models/user");

const createAdmin = async () => {
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 6) {
    console.error(
      "Error: ADMIN_SEED_PASSWORD environment variable is required (minimum 6 characters). Aborting without changes.",
    );
    process.exitCode = 1;
    return;
  }

  if (!process.env.MONGO_URI) {
    console.error(
      "Error: MONGO_URI environment variable is required. Aborting without changes.",
    );
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Check whether admin already exists
    const existingAdmin = await User.findOne({
      email: "admin@jobshield.com",
    });

    if (existingAdmin) {
      console.log("Admin already exists!");
      return;
    }

    // Hash admin password
    const hashedPassword = await bcrypt.hash(seedPassword, 10);

    // Create admin
    await User.create({
      name: "JobShield Admin",
      email: "admin@jobshield.com",
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully!");
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin();
