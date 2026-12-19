const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { coverLetter, resume } = req.body;

    if (!isValidObjectId(jobId)) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer active",
      });
    }

    // Check whether job exists and is active
    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer active",
      });
    }

    // Create application
    const application = await Application.create({
      job: job._id,
      applicant: req.user.id,
      coverLetter,
      resume,
    });

    res.status(201).json({
      success: true,
      message: "Job application submitted successfully",
      application,
    });
  } catch (error) {
    // Prevent duplicate applications
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    console.error("Apply for job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all applications for the logged-in jobseeker

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user.id, // Receive Jobseeker ID
    })
      .populate("job", "title companyName location salary workMode")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Cancel application for the logged-in jobseeker

const cancelMyApplication = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      applicant: req.user.id, // Check Receive Jobseeker ID
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be cancelled",
      });
    }

    application.status = "cancelled";
    await application.save();

    res.status(200).json({
      success: true,
      message: "Application cancelled successfully",
      application,
    });
  } catch (error) {
    console.error("Cancel application error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all applications (Admin-only API)

const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("job", "title companyName")
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get all applications error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update application status (Admin-only API)

const updateApplicationStatus = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const status =
      typeof req.body.status === "string"
        ? req.body.status.trim().toLowerCase()
        : "";

    const allowedStatuses = [
      "pending",
      "reviewed",
      "shortlisted",
      "rejected",
      "accepted",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    )
      .populate("job", "title companyName")
      .populate("applicant", "name email");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete application (Admin-only API)

const deleteApplication = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const application = await Application.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
  deleteApplication,
  cancelMyApplication,
};
