
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },

    employmentStatus: {
      type: String,
      enum: [
        "employed",
        "self-employed",
        "unemployed",
        "student"
      ],
      required: true
    },

    monthlyIncome: {
      type: Number,
      required: true,
      min: 0
    },

    existingMonthlyDebt: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Customer", customerSchema);
