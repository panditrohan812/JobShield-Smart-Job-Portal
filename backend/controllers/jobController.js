const mongoose = require("mongoose");
const Job = require("../models/Job");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const ALLOWED_WORK_MODES = ["remote", "onsite", "hybrid"];
const ALLOWED_JOB_TYPES = ["full-time", "part-time", "internship", "contract"];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function normalizeRequiredSkills(rawSkills) {
  if (!Array.isArray(rawSkills)) return null;
  const seen = new Set();
  const result = [];
  for (const item of rawSkills) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

const createJob = async (req, res) => {
  try {
    const title =
      typeof req.body.title === "string" ? req.body.title.trim() : "";
    const companyName =
      typeof req.body.companyName === "string"
        ? req.body.companyName.trim()
        : "";
    const description =
      typeof req.body.description === "string"
        ? req.body.description.trim()
        : "";
    const location =
      typeof req.body.location === "string" ? req.body.location.trim() : "";
    const experience =
      typeof req.body.experience === "string" && req.body.experience.trim()
        ? req.body.experience.trim()
        : "Not specified";
    const salary =
      typeof req.body.salary === "string" && req.body.salary.trim()
        ? req.body.salary.trim()
        : "Not disclosed";

    if (!title || !companyName || !description || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const workMode =
      req.body.workMode !== undefined
        ? String(req.body.workMode).trim().toLowerCase()
        : "onsite";
    if (!ALLOWED_WORK_MODES.includes(workMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workMode. Must be remote, onsite, or hybrid",
      });
    }

    const jobType =
      req.body.jobType !== undefined
        ? String(req.body.jobType).trim().toLowerCase()
        : "full-time";
    if (!ALLOWED_JOB_TYPES.includes(jobType)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid jobType. Must be full-time, part-time, internship, or contract",
      });
    }

    let requiredSkills = [];
    if (req.body.requiredSkills !== undefined) {
      const normalized = normalizeRequiredSkills(req.body.requiredSkills);
      if (normalized === null) {
        return res.status(400).json({
          success: false,
          message: "requiredSkills must be an array of strings",
        });
      }
      requiredSkills = normalized;
    }

    const job = await Job.create({
      title,
      companyName,
      description,
      requiredSkills,
      experience,
      salary,
      location,
      workMode,
      jobType,
      postedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalJobs: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get all jobs error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getSingleJob = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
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

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get single job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateJob = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const {
      title,
      companyName,
      description,
      requiredSkills,
      experience,
      salary,
      location,
      workMode,
      jobType,
      isActive,
    } = req.body;

    const updates = {};

    const requiredTextFields = { title, companyName, description, location };
    for (const [field, value] of Object.entries(requiredTextFields)) {
      if (value !== undefined) {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a non-empty string`,
          });
        }
        updates[field] = value.trim();
      }
    }

    if (experience !== undefined) {
      if (typeof experience !== "string") {
        return res.status(400).json({
          success: false,
          message: "experience must be a string",
        });
      }
      updates.experience = experience.trim() || "Not specified";
    }

    if (salary !== undefined) {
      if (typeof salary !== "string") {
        return res.status(400).json({
          success: false,
          message: "salary must be a string",
        });
      }
      updates.salary = salary.trim() || "Not disclosed";
    }

    if (workMode !== undefined) {
      if (typeof workMode !== "string") {
        return res.status(400).json({
          success: false,
          message: "workMode must be a string",
        });
      }
      const normalizedMode = workMode.trim().toLowerCase();
      if (!ALLOWED_WORK_MODES.includes(normalizedMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid workMode. Must be remote, onsite, or hybrid",
        });
      }
      updates.workMode = normalizedMode;
    }

    if (jobType !== undefined) {
      if (typeof jobType !== "string") {
        return res.status(400).json({
          success: false,
          message: "jobType must be a string",
        });
      }
      const normalizedType = jobType.trim().toLowerCase();
      if (!ALLOWED_JOB_TYPES.includes(normalizedType)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid jobType. Must be full-time, part-time, internship, or contract",
        });
      }
      updates.jobType = normalizedType;
    }

    if (requiredSkills !== undefined) {
      const normalized = normalizeRequiredSkills(requiredSkills);
      if (normalized === null) {
        return res.status(400).json({
          success: false,
          message: "requiredSkills must be an array of strings",
        });
      }
      updates.requiredSkills = normalized;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
      }
      updates.isActive = isActive;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid job fields to update",
      });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    console.error("Update job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteJob = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deactivated successfully",
      job,
    });
  } catch (error) {
    console.error("Delete job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const searchJobs = async (req, res) => {
  try {
    const { keyword, location, workMode, experience, skill } = req.query;

    const filter = {
      isActive: true,
    };

    // Search by Job Title or Company Name
    if (typeof keyword === "string" && keyword.trim()) {
      const safeKeyword = escapeRegex(keyword.trim());
      filter.$or = [
        { title: { $regex: safeKeyword, $options: "i" } },
        { companyName: { $regex: safeKeyword, $options: "i" } },
      ];
    }

    // Filter by Location
    if (typeof location === "string" && location.trim()) {
      filter.location = {
        $regex: escapeRegex(location.trim()),
        $options: "i",
      };
    }

    // Filter by Work Mode
    if (typeof workMode === "string" && workMode.trim()) {
      filter.workMode = workMode.trim().toLowerCase();
    }

    // Filter by Experience
    if (typeof experience === "string" && experience.trim()) {
      filter.experience = {
        $regex: escapeRegex(experience.trim()),
        $options: "i",
      };
    }

    // Filter by Required Skills
    if (typeof skill === "string" && skill.trim()) {
      filter.requiredSkills = {
        $regex: escapeRegex(skill.trim()),
        $options: "i",
      };
    }

    const jobs = await Job.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      totalJobs: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Search jobs error:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { createJob, getAllJobs, getSingleJob, updateJob, deleteJob, searchJobs };
