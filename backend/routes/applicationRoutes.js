const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const {
  applyForJob,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
  deleteApplication,
  cancelMyApplication,
} = require("../controllers/applicationController");

// Only logged-in Jobseekers can apply
router.post("/:jobId", protect, authorizeRoles("jobseeker"), applyForJob);

router.get(
  "/my-applications",
  protect,
  authorizeRoles("jobseeker"),
  getMyApplications,
);

// Jobseekers can cancel their applications
router.put(
  "/cancel/:id",
  protect,
  authorizeRoles("jobseeker"),
  cancelMyApplication,
);

// Admins can view all applications
router.get("/admin/all", protect, authorizeRoles("admin"), getAllApplications);

// Admins can update application status
router.put("/:id", protect, authorizeRoles("admin"), updateApplicationStatus);

// Admins can delete applications
router.delete("/:id", protect, authorizeRoles("admin"), deleteApplication);

module.exports = router;
