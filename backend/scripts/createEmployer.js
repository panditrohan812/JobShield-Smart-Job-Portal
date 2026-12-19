const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const User = require("../models/user");

const createEmployer = async () => {
  const seedPassword = process.env.EMPLOYER_SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 6) {
    console.error(
      "Error: EMPLOYER_SEED_PASSWORD environment variable is required (minimum 6 characters). Aborting without changes.",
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

    const existingEmployer = await User.findOne({
      email: "employer@jobshield.com",
    });

    if (existingEmployer) {
      console.log("Employer already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash(seedPassword, 10);

    await User.create({
      name: "JobShield Employer",
      email: "employer@jobshield.com",
      password: hashedPassword,
      role: "employer",
    });

    console.log("Employer created successfully!");
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createEmployer();
