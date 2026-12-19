const mongoose = require("mongoose");
const Job = require("../models/Job");
const User = require("../models/user");

const normalizeSkillList = (skills = []) => {
  const seen = new Set();
  const result = [];
  for (const item of skills) {
    if (typeof item !== "string") continue;
    const normalized = item.toLowerCase().trim();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
};

const analyzeSkillGap = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const [job, user] = await Promise.all([
      Job.findOne({ _id: req.params.jobId, isActive: true }),
      User.findById(req.user.id).select("skills"),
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

    const requiredSkills = normalizeSkillList(job.requiredSkills);
    const candidateSkills = new Set(normalizeSkillList(user.skills));

    const matchedSkills = requiredSkills.filter((skill) =>
      candidateSkills.has(skill),
    );

    const missingSkills = requiredSkills.filter(
      (skill) => !candidateSkills.has(skill),
    );

    const matchPercentage =
      requiredSkills.length === 0
        ? 0
        : Math.round((matchedSkills.length / requiredSkills.length) * 100);

    res.status(200).json({
      success: true,
      jobTitle: job.title,
      requiredSkills,
      matchedSkills,
      missingSkills,
      matchPercentage,
      analysisMethod: "rule-based",
    });
  } catch (error) {
    console.error("Skill gap analysis error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { analyzeSkillGap };
