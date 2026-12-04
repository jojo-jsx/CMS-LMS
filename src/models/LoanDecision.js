
const mongoose = require("mongoose");

const loanDecisionSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanApplication",
      required: true
    },

    administrator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    decision: {
      type: String,
      enum: ["Approved", "Rejected", "Needs Information"],
      required: true
    },

    reason: {
      type: String,
      required: true,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LoanDecision", loanDecisionSchema);
