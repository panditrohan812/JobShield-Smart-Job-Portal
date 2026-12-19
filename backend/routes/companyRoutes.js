const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const {
  registerCompany,
  getMyCompanies,
  getAllCompanies,
  updateCompanyVerification,
} = require("../controllers/companyController");

// Employer only: submit company and view own verification status
router.post("/", protect, authorizeRoles("employer"), registerCompany);
router.get("/my-companies", protect, authorizeRoles("employer"), getMyCompanies);

// Get all companies
router.get(
  '/admin/all',
  protect,
  authorizeRoles('admin'),
  getAllCompanies
);

// Admin can verify company

router.put(
  '/admin/verify/:id',
  protect,
  authorizeRoles('admin'),
  updateCompanyVerification
);

module.exports = router;
