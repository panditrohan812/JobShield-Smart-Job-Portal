const express = require("express");
const router = express.Router();

const { checkJobFraud } = require("../controllers/fraudController");

// Check job fraud
router.get("/check/:id", checkJobFraud);

module.exports = router;
