const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    loan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Loan",
      required: true
    },

    repaymentSchedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RepaymentSchedule",
      required: true
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    paymentDate: {
      type: Date,
      default: Date.now
    },

    reference: {
      type: String,
      unique: true,
      required: true
    },

    status: {
      type: String,
      enum: ["Successful", "Failed"],
      default: "Successful"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);