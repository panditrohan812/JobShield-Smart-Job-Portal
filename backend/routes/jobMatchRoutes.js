const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const { getSmartJobMatches } = require("../controllers/jobMatchController");

router.get("/", protect, authorizeRoles("jobseeker"), getSmartJobMatches);

module.exports = router;
