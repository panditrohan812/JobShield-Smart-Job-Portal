const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { createJob,getAllJobs,getSingleJob,updateJob,deleteJob,searchJobs } = require("../controllers/jobController");

router.get("/", getAllJobs);
router.get("/search", searchJobs);
router.get("/:id", getSingleJob);
router.put("/:id", protect, authorizeRoles("admin"), updateJob);
router.delete("/:id", protect, authorizeRoles("admin"), deleteJob);


// Only Admin can create jobs
router.post("/", protect, authorizeRoles("admin"), createJob);


module.exports = router;
