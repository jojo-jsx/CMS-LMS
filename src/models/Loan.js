const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanApplication",
      required: true,
      unique: true
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },

    principalAmount: {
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

    termMonths: {
      type: Number,
      required: true
    },

    amountPaid: {
      type: Number,
      default: 0
    },

    outstandingBalance: {
      type: Number,
      required: true
    },

    disbursementDate: {
      type: Date,
      default: Date.now
    },

    status: {
      type: String,
      enum: ["Active", "Overdue", "Closed"],
      default: "Active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Loan", loanSchema);