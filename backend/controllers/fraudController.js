const mongoose = require("mongoose");
const Job = require("../models/Job");
const Company = require("../models/Company");

const SUSPICIOUS_PHRASES = [
  "registration fee",
  "pay money",
  "upfront payment",
  "processing fee",
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const checkJobFraud = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    let riskScore = 0;
    const warnings = [];

    // Rule-based keyword scan for warning signals in job description
    const description = (job.description || "").toLowerCase();

    SUSPICIOUS_PHRASES.forEach((phrase) => {
      if (description.includes(phrase)) {
        riskScore += 25;
        warnings.push(`Warning signal found in description: "${phrase}"`);
      }
    });

    // Check company verification (unverified/missing companies stay "Unable to Verify" without inflating risk)
    const companyNameTrimmed = (job.companyName || "").trim();
    const company = companyNameTrimmed
      ? await Company.findOne({
          companyName: new RegExp(`^${escapeRegex(companyNameTrimmed)}$`, "i"),
        })
      : null;

    let companyStatus = "Unable to Verify";

    if (company) {
      companyStatus = company.verificationStatus;

      if (company.verificationStatus === "rejected") {
        riskScore += 40;
        warnings.push("Company verification was rejected");
      }
    }

    // Determine rule-based risk level from warning signals
    let riskLevel = "Low";

    if (riskScore >= 50) {
      riskLevel = "High";
    } else if (riskScore >= 25) {
      riskLevel = "Medium";
    }

    res.status(200).json({
      success: true,
      jobTitle: job.title,
      companyName: job.companyName,
      companyStatus,
      riskScore,
      riskLevel,
      warnings,
      analysisMethod: "rule-based",
      disclaimer:
        "Keyword and verification checks surface warning signals only and are not proof of fraud.",
    });
  } catch (error) {
    console.error("Fraud check error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { checkJobFraud };
