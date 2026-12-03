
const LoanApplication = require("../models/LoanApplication");
const LoanDecision = require("../models/LoanDecision");
const Loan = require("../models/Loan");
const RepaymentSchedule = require("../models/RepaymentSchedule");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Payment = require("../models/Payment");

// VIEW ALL LOAN APPLICATIONS
exports.getAllApplications = async (req, res) => {
  try {
    const applications = await LoanApplication.find()
      .populate({
        path: "customer",
        populate: {
          path: "user",
          select: "fullName email"
        }
      })
      .populate("loanType", "name code")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Admin application list error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve loan applications."
    });
  }
};


// VIEW ONE APPLICATION
exports.getApplicationDetails = async (req, res) => {
  try {
    const application = await LoanApplication.findById(
      req.params.id
    )
      .populate({
        path: "customer",
        populate: {
          path: "user",
          select: "fullName email"
        }
      })
      .populate("loanType", "name code");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Loan application not found."
      });
    }

    const decisions = await LoanDecision.find({
      application: application._id
    })
      .populate("administrator", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      application,
      decisions
    });

  } catch (error) {
    console.error("Application details error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve application details."
    });
  }
};


// MAKE A LOAN DECISION
exports.makeDecision = async (req, res) => {
  try {
    const { decision, reason } = req.body;

    const allowedDecisions = [
      "Approved",
      "Rejected",
      "Needs Information"
    ];

    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan decision."
      });
    }

    if (
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason for this decision."
      });
    }

    const application = await LoanApplication.findById(
      req.params.id
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Loan application not found."
      });
    }

    if (
      application.status === "Approved" ||
      application.status === "Rejected"
    ) {
      return res.status(400).json({
        success: false,
        message: "A final decision has already been made."
      });
    }

    // Record the administrator's decision
    await LoanDecision.create({
      application: application._id,
      administrator: req.session.user.id,
      decision,
      reason: reason.trim()
    });

    // Update the application status
    application.status = decision;
    await application.save();

    res.status(200).json({
      success: true,
      message: `Application marked as ${decision}.`,
      application
    });

  } catch (error) {
    console.error("Loan decision error:", error);

    res.status(500).json({
      success: false,
      message: "Could not process loan decision."
    });
  }
};

// Disburse an approved loan
exports.disburseLoan = async (req, res) => {
  try {
    const application = await LoanApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Loan application not found"
      });
    }

    if (application.status !== "Approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved applications can be disbursed"
      });
    }

    const existingLoan = await Loan.findOne({
      application: application._id
    });

    if (existingLoan) {
      return res.status(400).json({
        success: false,
        message: "This loan has already been disbursed"
      });
    }

    const loan = await Loan.create({
      application: application._id,
      customer: application.customer,
      principalAmount: application.requestedAmount,
      interestAmount: application.interestAmount,
      totalRepayable: application.totalRepayable,
      monthlyInstalment: application.monthlyInstalment,
      termMonths: application.termMonths,
      amountPaid: 0,
      outstandingBalance: application.totalRepayable,
      status: "Active"
    });

    const schedules = [];

    for (let month = 1; month <= application.termMonths; month++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + month);

      const amountDue =
        month === application.termMonths
          ? Number(
              (application.totalRepayable -
                application.monthlyInstalment * (month - 1)).toFixed(2)
            )
          : application.monthlyInstalment;

      schedules.push({
        loan: loan._id,
        instalmentNumber: month,
        dueDate,
        amountDue
      });
    }

    await RepaymentSchedule.insertMany(schedules);

    return res.status(201).json({
      success: true,
      message: "Loan successfully disbursed and repayment schedule generated",
      loan,
      repaymentSchedule: schedules
    });

  } catch (error) {
    console.error("Disbursement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to disburse loan",
      error: error.message
    });
  }
};


exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalCustomers,
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      totalLoans,
      activeLoans,
      paymentTotals,
      loanTotals
    ] = await Promise.all([
      Customer.countDocuments(),

      LoanApplication.countDocuments(),

      LoanApplication.countDocuments({
        status: "Pending Review"
      }),

      LoanApplication.countDocuments({
        status: "Approved"
      }),

      LoanApplication.countDocuments({
        status: "Rejected"
      }),

      Loan.countDocuments(),

      Loan.countDocuments({
        status: "Active"
      }),

      Payment.aggregate([
        { $match: { status: "Successful" } },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),

      Loan.aggregate([
        {
          $group: {
            _id: null,
            totalDisbursed: { $sum: "$principalAmount" },
            outstandingBalance: { $sum: "$outstandingBalance" }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalCustomers,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalLoans,
        activeLoans,
        totalRepaymentsReceived: paymentTotals[0]?.total || 0,
        totalDisbursed: loanTotals[0]?.totalDisbursed || 0,
        totalOutstandingBalance: loanTotals[0]?.outstandingBalance || 0
      }
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard statistics",
      error: error.message
    });
  }
};


exports.getAllLoans = async (req, res) => {
  try {
    const loans = await Loan.find()
      .populate({
        path: "customer",
        populate: {
          path: "user",
          select: "fullName email"
        }
      })
      .populate("application", "loanTypeName requestedAmount purpose")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: loans.length,
      loans
    });

  } catch (error) {
    console.error("Get all loans error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve loans",
      error: error.message
    });
  }
};

