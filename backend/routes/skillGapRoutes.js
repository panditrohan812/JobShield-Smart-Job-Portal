const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const { analyzeSkillGap } = require("../controllers/skillGapController");

router.get("/:jobId", protect, authorizeRoles("jobseeker"), analyzeSkillGap);

module.exports = router;
