const mongoose = require("mongoose");
const Company = require("../models/Company");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const registerCompany = async (req, res) => {
  try {
    const companyName =
      typeof req.body.companyName === "string" ? req.body.companyName.trim() : "";
    const website =
      typeof req.body.website === "string" ? req.body.website.trim() : "";
    const industry =
      typeof req.body.industry === "string" ? req.body.industry.trim() : "";
    const description =
      typeof req.body.description === "string" ? req.body.description.trim() : "";
    const location =
      typeof req.body.location === "string" ? req.body.location.trim() : "";

    // Required fields validation
    if (!companyName || !industry || !description || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required company details",
      });
    }

    const company = await Company.create({
      companyName,
      website,
      industry,
      description,
      location,
      owner: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Company submitted for verification successfully",
      company,
    });
  } catch (error) {
    console.error("Register company error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get companies owned by the authenticated employer
const getMyCompanies = async (req, res) => {
  try {
    const companies = await Company.find({ owner: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Get my companies error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all companies (Admin-only view)
const getAllCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Get all companies error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update company verification status (Admin-only API)
const updateCompanyVerification = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const verificationStatus =
      typeof req.body.verificationStatus === "string"
        ? req.body.verificationStatus.trim().toLowerCase()
        : "";

    if (!["verified", "rejected"].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification status",
      });
    }

    const updates = { verificationStatus };
    if (req.body.verificationNote !== undefined) {
      if (typeof req.body.verificationNote !== "string") {
        return res.status(400).json({
          success: false,
          message: "Verification note must be a string",
        });
      }
      updates.verificationNote = req.body.verificationNote.trim();
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    ).populate("owner", "name email");

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Company verification updated successfully",
      company,
    });
  } catch (error) {
    console.error("Update company verification error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  registerCompany,
  getMyCompanies,
  getAllCompanies,
  updateCompanyVerification,
};
