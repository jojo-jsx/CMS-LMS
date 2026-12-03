
const User = require("../models/User");
const Customer = require("../models/Customer");
const bcrypt = require("bcryptjs");

// REGISTER CUSTOMER
exports.register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      address,
      employmentStatus,
      monthlyIncome,
      existingMonthlyDebt
    } = req.body;

    if (
      !fullName || !email || !password ||
      !phone || !address || !employmentStatus ||
      monthlyIncome === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required registration details."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer"
    });

    try {
      await Customer.create({
        user: user._id,
        phone,
        address,
        employmentStatus,
        monthlyIncome: Number(monthlyIncome),
        existingMonthlyDebt: Number(existingMonthlyDebt || 0)
      });
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    res.status(201).json({
      success: true,
      message: "Registration successful. You can now log in."
    });

  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });
  }
};


// LOGIN USER
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    req.session.user = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    };

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: req.session.user
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};


// LOGOUT USER
exports.logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Could not log out."
      });
    }

    res.clearCookie("cmslms.sid");

    res.status(200).json({
      success: true,
      message: "Logout successful."
    });
  });
};


// GET LOGGED-IN USER
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const customer = await Customer.findOne({
      user: user._id
    });

    res.status(200).json({
      success: true,
      user,
      customer
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not retrieve user details."
    });
  }
};
