
const express = require("express");
const router = express.Router();

const {
  getAllApplications,
  getApplicationDetails,
  makeDecision,
  disburseLoan,
  getDashboardStats,
  getAllLoans
} = require("../controllers/adminController");


const { protect, adminOnly } = require("../middleware/authMiddleware");

// All routes below require administrator access
router.use(protect);
router.use(adminOnly);
router.get("/loans", getAllLoans);
router.get("/dashboard", getDashboardStats);


router.get("/applications", getAllApplications);

router.get("/applications/:id", getApplicationDetails);

router.patch("/applications/:id/decision", makeDecision);

router.post("/applications/:id/disburse", disburseLoan);


module.exports = router;
