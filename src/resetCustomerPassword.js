const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const newPassword = "Customer@12345";

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const user = await User.findOneAndUpdate(
      { email: "testcustomer@gmail.com" },
      { password: hashedPassword },
      { new: true }
    );

    if (!user) {
      console.log("Customer account not found.");
      return;
    }

    console.log("Customer password reset successfully!");
    console.log("Email: testcustomer@gmail.com");
    console.log("New password: Customer@12345");

  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetPassword();