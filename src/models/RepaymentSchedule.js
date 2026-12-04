const mongoose = require("mongoose");

const repaymentScheduleSchema = new mongoose.Schema(
  {
    loan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Loan",
      required: true
    },

    instalmentNumber: {
      type: Number,
      required: true
    },

    dueDate: {
      type: Date,
      required: true
    },

    amountDue: {
      type: Number,
      required: true
    },

    amountPaid: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ["Pending", "Partially Paid", "Paid", "Overdue"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

repaymentScheduleSchema.index(
  { loan: 1, instalmentNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "RepaymentSchedule",
  repaymentScheduleSchema
);