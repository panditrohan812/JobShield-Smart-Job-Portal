const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const { checkJobConsistency } = require("../controllers/consistencyController");

router.get(
  "/:jobId",
  protect,
  authorizeRoles("jobseeker"),
  checkJobConsistency,
);

module.exports = router;
