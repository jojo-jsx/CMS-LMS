
const Customer = require("../models/Customer");
const Loan = require("../models/Loan");
const RepaymentSchedule = require("../models/RepaymentSchedule");
const Payment = require("../models/Payment");
const crypto = require("crypto");

// Get customer's active loans
exports.getMyLoans = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found"
      });
    }

    const loans = await Loan.find({
      customer: customer._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: loans.length,
      loans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve loans",
      error: error.message
    });
  }
};

// View repayment schedule for a particular loan
exports.getRepaymentSchedule = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found"
      });
    }

    const loan = await Loan.findOne({
      _id: req.params.loanId,
      customer: customer._id
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found"
      });
    }

    const schedules = await RepaymentSchedule.find({
      loan: loan._id
    }).sort({ instalmentNumber: 1 });

    res.status(200).json({
      success: true,
      loan,
      count: schedules.length,
      repaymentSchedule: schedules
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve repayment schedule",
      error: error.message
    });
  }
};

// Make a simulated loan repayment
exports.makePayment = async (req, res) => {
  try {
    const { repaymentScheduleId, amount } = req.body;

    const paymentAmount = Number(amount);

    if (
      !repaymentScheduleId ||
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid repayment schedule ID and payment amount are required"
      });
    }

    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found"
      });
    }

    const schedule = await RepaymentSchedule.findById(
      repaymentScheduleId
    );

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Repayment schedule not found"
      });
    }

    const loan = await Loan.findOne({
      _id: schedule.loan,
      customer: customer._id
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found or access denied"
      });
    }

    if (loan.status === "Closed") {
      return res.status(400).json({
        success: false,
        message: "This loan has already been fully repaid"
      });
    }

    const remainingDue = Number(
      (schedule.amountDue - schedule.amountPaid).toFixed(2)
    );

    if (remainingDue <= 0) {
      return res.status(400).json({
        success: false,
        message: "This instalment has already been paid"
      });
    }

    if (paymentAmount > remainingDue) {
      return res.status(400).json({
        success: false,
        message: `Payment cannot exceed the remaining instalment of ${remainingDue}`
      });
    }

    // Record the simulated payment
    const payment = await Payment.create({
      loan: loan._id,
      repaymentSchedule: schedule._id,
      customer: customer._id,
      amount: paymentAmount,
      reference: `PAY-${Date.now()}-${crypto.randomUUID()}`,
      status: "Successful"
    });

    // Update repayment schedule
    schedule.amountPaid = Number(
      (schedule.amountPaid + paymentAmount).toFixed(2)
    );

    schedule.status =
      schedule.amountPaid >= schedule.amountDue
        ? "Paid"
        : "Partially Paid";

    await schedule.save();

    // Update loan balance
    loan.amountPaid = Number(
      (loan.amountPaid + paymentAmount).toFixed(2)
    );

    loan.outstandingBalance = Number(
      (loan.totalRepayable - loan.amountPaid).toFixed(2)
    );

    if (loan.outstandingBalance <= 0) {
      loan.outstandingBalance = 0;
      loan.status = "Closed";
    }

    await loan.save();

    res.status(201).json({
      success: true,
      message: "Repayment recorded successfully",
      payment,
      loanBalance: loan.outstandingBalance,
      loanStatus: loan.status,
      instalmentStatus: schedule.status
    });

  } catch (error) {
    console.error("Payment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process repayment",
      error: error.message
    });
  }
};


// Get customer's payment history
exports.getMyPaymentHistory = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found"
      });
    }

    const payments = await Payment.find({
      customer: customer._id
    })
      .populate("loan", "principalAmount totalRepayable outstandingBalance status")
      .populate("repaymentSchedule", "instalmentNumber dueDate")
      .sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      totalPaid: Number(
        payments.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2)
      ),
      payments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve payment history",
      error: error.message
    });
  }
};

