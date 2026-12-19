const mongoose = require("mongoose");
const Job = require("../models/Job");
const User = require("../models/user");

const norm = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const checkJobConsistency = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const [job, user] = await Promise.all([
      Job.findOne({ _id: req.params.jobId, isActive: true }),
      User.findById(req.user.id).select("preferences"),
    ]);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const preferences = user.preferences || {};
    const mismatches = [];

    if (
      norm(preferences.experience) &&
      norm(job.experience) !== norm(preferences.experience)
    ) {
      mismatches.push("Experience mismatch");
    }

    if (
      norm(preferences.expectedSalary) &&
      norm(job.salary) !== norm(preferences.expectedSalary)
    ) {
      mismatches.push("Salary mismatch");
    }

    if (
      norm(preferences.preferredLocation) &&
      !norm(job.location).includes(norm(preferences.preferredLocation))
    ) {
      mismatches.push("Location mismatch");
    }

    if (
      norm(preferences.preferredWorkMode) &&
      norm(job.workMode) !== norm(preferences.preferredWorkMode)
    ) {
      mismatches.push("Work mode mismatch");
    }

    res.status(200).json({
      success: true,
      jobTitle: job.title,
      mismatches,
      isConsistent: mismatches.length === 0,
      analysisMethod: "rule-based",
    });
  } catch (error) {
    console.error("Consistency check error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { checkJobConsistency };
