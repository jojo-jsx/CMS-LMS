
const express = require("express");
const router = express.Router();

const {
  getLoanTypes,
  applyForLoan,
  getMyApplications
} = require("../controllers/loanController");

const {
  getMyLoans,
  getRepaymentSchedule,
  makePayment,
  getMyPaymentHistory
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");

router.get("/types", getLoanTypes);
router.post("/apply", protect, applyForLoan);
router.get("/my-applications", protect, getMyApplications);
router.get("/my-loans", protect, getMyLoans);

router.get(
  "/my-loans/:loanId/repayments",
  protect,
  getRepaymentSchedule
);

router.post("/repay", protect, makePayment);
router.get("/payment-history", protect, getMyPaymentHistory);

module.exports = router;
