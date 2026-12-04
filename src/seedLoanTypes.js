
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const mongoose = require("mongoose");
const LoanType = require("./models/LoanType");

const loanTypes = [
  {
    name: "Personal Loan",
    code: "PERSONAL",
    description: "Financing for personal and household needs."
  },
  {
    name: "Business Loan",
    code: "BUSINESS",
    description: "Financing to establish or expand a business."
  },
  {
    name: "Salary Advance",
    code: "SALARY",
    description: "Short-term financing for salaried workers."
  },
  {
    name: "Student Loan",
    code: "STUDENT",
    description: "Financial support for educational expenses."
  },
  {
    name: "Mortgage Loan",
    code: "MORTGAGE",
    description: "Financing for property purchase or housing."
  },
  {
    name: "Agricultural Loan",
    code: "AGRICULTURAL",
    description: "Financing for farming and agricultural activities."
  },
  {
    name: "Asset Financing",
    code: "ASSET",
    description: "Financing for equipment and other business assets."
  }
];

async function seedLoanTypes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const item of loanTypes) {
      await LoanType.updateOne(
        { code: item.code },
        {
          $setOnInsert: {
            ...item,
            annualFlatRate: 0,
            minAmount: 1,
            maxAmount: 100000000,
            minTermMonths: 1,
            maxTermMonths: 60,
            isActive: true
          }
        },
        { upsert: true }
      );
    }

    console.log("Seven loan products added successfully.");
  } catch (error) {
    console.error("Loan product seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedLoanTypes();
