const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const companyRoutes = require("./routes/companyRoutes");
const fraudRoutes = require("./routes/fraudRoutes");
const skillGapRoutes = require("./routes/skillGapRoutes");
const jobMatchRoutes = require("./routes/jobMatchRoutes");
const consistencyRoutes = require("./routes/consistencyRoutes");

const app = express();
app.set("trust proxy", 1);

const allowedOrigin = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .trim()
  .replace(/\/+$/, "");

// Middleware
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
);
app.use(express.json()); // frontend jab data pass karega tab middelware javascript object main convert kr ke req.body main available karega
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/fraud", fraudRoutes);
app.use("/api/skill-gap", skillGapRoutes);
app.use("/api/job-matches", jobMatchRoutes);
app.use("/api/consistency", consistencyRoutes);

// Test API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to JobShield Backend API!",
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    // Successful connection call After promises
    console.log("MongoDB Connected Successfully!");

    // Start Server only after database connection
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`JobShield Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
  });
