
const LoanType = require("../models/LoanType");
const LoanApplication = require("../models/LoanApplication");
const Customer = require("../models/Customer");

// GET ALL AVAILABLE LOAN TYPES
exports.getLoanTypes = async (req, res) => {
  try {
    const loanTypes = await LoanType.find({
      isActive: true
    }).select("-__v");

    res.status(200).json({
      success: true,
      count: loanTypes.length,
      loanTypes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not retrieve loan products."
    });
  }
};


// APPLY FOR A LOAN
exports.applyForLoan = async (req, res) => {
  try {
    const { loanTypeId, requestedAmount, termMonths, purpose } = req.body;

    if (!loanTypeId || !purpose || !purpose.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the loan type and purpose."
      });
    }

    const amount = Number(requestedAmount);
    const term = Number(termMonths);

    if (
      !Number.isFinite(amount) ||
      !Number.isInteger(term) ||
      amount <= 0 ||
      term <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid loan amount and repayment period."
      });
    }

    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found."
      });
    }

    const loanType = await LoanType.findOne({
      _id: loanTypeId,
      isActive: true
    });

    if (!loanType) {
      return res.status(404).json({
        success: false,
        message: "Loan product not found or unavailable."
      });
    }

    if (
      amount < loanType.minAmount ||
      amount > loanType.maxAmount ||
      term < loanType.minTermMonths ||
      term > loanType.maxTermMonths
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount or repayment period is outside the permitted limits."
      });
    }

    if (
      !Number.isFinite(customer.monthlyIncome) ||
      customer.monthlyIncome <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid monthly income is required."
      });
    }

    // FLAT INTEREST CALCULATION
    const interest =
      amount * (loanType.annualFlatRate / 100) * (term / 12);

    const totalRepayable = amount + interest;
    const monthlyInstalment = totalRepayable / term;

    // AFFORDABILITY CALCULATION
    const monthlyIncome = customer.monthlyIncome;
    const existingDebt = customer.existingMonthlyDebt || 0;

    const affordabilityRatio =
      ((existingDebt + monthlyInstalment) / monthlyIncome) * 100;

    const application = await LoanApplication.create({
      customer: customer._id,
      loanType: loanType._id,
      loanTypeName: loanType.name,
      requestedAmount: amount,
      termMonths: term,
      purpose: purpose.trim(),
      annualFlatRate: loanType.annualFlatRate,
      monthlyIncome,
      existingMonthlyDebt: existingDebt,
      interestAmount: Number(interest.toFixed(2)),
      totalRepayable: Number(totalRepayable.toFixed(2)),
      monthlyInstalment: Number(monthlyInstalment.toFixed(2)),
      affordabilityRatio: Number(affordabilityRatio.toFixed(2))
    });

    res.status(201).json({
      success: true,
      message: "Loan application submitted successfully.",
      application
    });

  } catch (error) {
    console.error("Loan application error:", error);

    res.status(500).json({
      success: false,
      message: "Could not submit loan application."
    });
  }
};


// CUSTOMER VIEW OWN APPLICATIONS
exports.getMyApplications = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      user: req.session.user.id
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found."
      });
    }

    const applications = await LoanApplication.find({
      customer: customer._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not retrieve your applications."
    });
  }
};
