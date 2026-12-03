
const mongoose = require("mongoose");

const loanApplicationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },

    loanType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanType",
      required: true
    },

    loanTypeName: {
      type: String,
      required: true
    },

    requestedAmount: {
      type: Number,
      required: true
    },

    termMonths: {
      type: Number,
      required: true
    },

    purpose: {
      type: String,
      required: true,
      trim: true
    },

    annualFlatRate: {
      type: Number,
      required: true
    },

    monthlyIncome: {
      type: Number,
      required: true
    },

    existingMonthlyDebt: {
      type: Number,
      required: true
    },

    interestAmount: {
      type: Number,
      required: true
    },

    totalRepayable: {
      type: Number,
      required: true
    },

    monthlyInstalment: {
      type: Number,
      required: true
    },

    affordabilityRatio: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: [
        "Pending Review",
        "Needs Information",
        "Approved",
        "Rejected"
      ],
      default: "Pending Review"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "LoanApplication",
  loanApplicationSchema
);
