const Job = require("../models/Job");
const User = require("../models/user");
const { computeTfIdfCosineScores } = require("../utils/textSimilarity");

const norm = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const normalizeSkillList = (skills = []) => {
  if (!Array.isArray(skills)) return [];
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

function evaluatePreferenceAlignment(preferences = {}, job) {
  const checks = [];

  if (norm(preferences.preferredWorkMode)) {
    checks.push({
      label: `work mode (${job.workMode})`,
      matched: norm(job.workMode) === norm(preferences.preferredWorkMode),
    });
  }

  if (norm(preferences.preferredLocation)) {
    checks.push({
      label: `location (${job.location})`,
      matched: norm(job.location).includes(norm(preferences.preferredLocation)),
    });
  }

  if (norm(preferences.experience)) {
    checks.push({
      label: `experience (${job.experience})`,
      matched: norm(job.experience) === norm(preferences.experience),
    });
  }

  if (norm(preferences.expectedSalary)) {
    checks.push({
      label: `salary (${job.salary})`,
      matched: norm(job.salary) === norm(preferences.expectedSalary),
    });
  }

  if (checks.length === 0) {
    return { score: null, matchedLabels: [] };
  }

  const matchedLabels = checks.filter((c) => c.matched).map((c) => c.label);
  return {
    score: Math.round((matchedLabels.length / checks.length) * 100),
    matchedLabels,
  };
}

const getSmartJobMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("skills preferences");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });
    const candidateSkills = normalizeSkillList(user.skills);
    const candidateSkillSet = new Set(candidateSkills);
    const preferences = user.preferences || {};

    // Build candidate profile text & job corpus for Classical NLP (TF-IDF + Cosine Similarity)
    const candidateProfileText = [
      candidateSkills.join(" "),
      preferences.experience || "",
      preferences.preferredLocation || "",
      preferences.preferredWorkMode || "",
    ]
      .filter(Boolean)
      .join(" ");

    const jobDocuments = jobs.map((job) =>
      [
        job.title || "",
        Array.isArray(job.requiredSkills) ? job.requiredSkills.join(" ") : "",
        job.description || "",
        job.location || "",
        job.workMode || "",
      ].join(" "),
    );

    const nlpScores = computeTfIdfCosineScores(candidateProfileText, jobDocuments);

    const matchedJobs = jobs.map((job, idx) => {
      const requiredSkills = normalizeSkillList(job.requiredSkills);
      const matchedSkills = requiredSkills.filter((skill) =>
        candidateSkillSet.has(skill),
      );
      const missingSkills = requiredSkills.filter(
        (skill) => !candidateSkillSet.has(skill),
      );

      const skillMatchPercentage =
        requiredSkills.length === 0
          ? 0
          : Math.round((matchedSkills.length / requiredSkills.length) * 100);

      const nlpSimilarityScore = nlpScores[idx] ?? 0;

      const { score: preferenceAlignmentScore, matchedLabels } =
        evaluatePreferenceAlignment(preferences, job);

      // Transparent weighted indicator (not a guarantee of suitability)
      const overallMatchScore =
        preferenceAlignmentScore !== null
          ? Math.round(
              skillMatchPercentage * 0.55 +
                nlpSimilarityScore * 0.3 +
                preferenceAlignmentScore * 0.15,
            )
          : Math.round(skillMatchPercentage * 0.65 + nlpSimilarityScore * 0.35);

      const matchReasons = [];
      if (requiredSkills.length > 0) {
        matchReasons.push(
          `${matchedSkills.length} of ${requiredSkills.length} required skills matched`,
        );
      }
      matchReasons.push(`TF-IDF text similarity: ${nlpSimilarityScore}%`);
      if (matchedLabels.length > 0) {
        matchReasons.push(`Matches preferred ${matchedLabels.join(", ")}`);
      }

      return {
        jobId: job._id,
        title: job.title,
        companyName: job.companyName,
        location: job.location,
        workMode: job.workMode,
        jobType: job.jobType,
        salary: job.salary,
        experience: job.experience,
        matchedSkills,
        missingSkills,
        matchPercentage: skillMatchPercentage,
        skillMatchPercentage,
        nlpSimilarityScore,
        preferenceAlignmentScore,
        overallMatchScore,
        matchReasons,
      };
    });

    matchedJobs.sort(
      (a, b) =>
        b.overallMatchScore - a.overallMatchScore ||
        b.skillMatchPercentage - a.skillMatchPercentage ||
        b.nlpSimilarityScore - a.nlpSimilarityScore,
    );

    res.status(200).json({
      success: true,
      totalJobs: matchedJobs.length,
      methodology:
        "Combines rule-based skill and preference alignment with Classical NLP (TF-IDF + Cosine Similarity). Scores are informational indicators, not guarantees of job suitability.",
      matches: matchedJobs,
    });
  } catch (error) {
    console.error("Smart job matching error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getSmartJobMatches };
