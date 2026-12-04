
const mongoose = require("mongoose");

const loanTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true
    },

    description: {
      type: String,
      required: true
    },

    annualFlatRate: {
      type: Number,
      required: true,
      min: 0
    },

    minAmount: {
      type: Number,
      default: 1
    },

    maxAmount: {
      type: Number,
      default: 100000000
    },

    minTermMonths: {
      type: Number,
      default: 1
    },

    maxTermMonths: {
      type: Number,
      default: 60
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LoanType", loanTypeSchema);
