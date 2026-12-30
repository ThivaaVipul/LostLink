const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { isMailConfigured, sendResetLink } = require("../mailer");
const {
  loginLimits,
  signupLimits,
  forgotPasswordLimits,
  resetPasswordLimits,
} = require("../middleware/rateLimit");
const router = express.Router();

const RESET_MINUTES = 30;
const RESET_WAIT_MS = 2 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

router.post("/signup", signupLimits, async (req, res) => {
  const { userName, email, password, confirmPassword } = req.body;

  if (!userName || !email || !password || !confirmPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }


  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      userName,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("Error during signup:", err.message);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
});

router.post("/login", loginLimits, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, userName: user.userName, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token });

  } catch (err) {
    console.error("Error during login:", err.message);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
});


router.post("/forgot-password", forgotPasswordLimits, async (req, res) => {
  const { email } = req.body || {};

  if (typeof email !== "string" || !email) {
    return res.status(400).json({ message: "Email is required" });
  }

  if (!isMailConfigured()) {
    return res.status(503).json({ message: "Password reset is not available right now." });
  }

  // The same answer whether or not the account exists.
  const answer = { message: "If an account uses that email, a reset link is on its way." };

  try {
    const token = crypto.randomBytes(32).toString("hex");
    const now = Date.now();

    // One email per account every two minutes.
    const user = await User.findOneAndUpdate(
      {
        email,
        $or: [
          { resetRequestedAt: null },
          { resetRequestedAt: { $lt: new Date(now - RESET_WAIT_MS) } },
        ],
      },
      {
        resetTokenHash: hashToken(token),
        resetTokenExpires: new Date(now + RESET_MINUTES * 60 * 1000),
        resetRequestedAt: new Date(now),
      }
    );

    if (!user) {
      return res.status(200).json(answer);
    }

    try {
      // After the #, so the token never reaches a server log.
      const site = process.env.FRONTEND_URL || "https://lostlink.vercel.app";
      await sendResetLink(user.email, `${site}/reset-password#${token}`, RESET_MINUTES);
    } catch (err) {
      console.error("Reset email failed:", err.code || err.name);
      await User.updateOne(
        { _id: user._id },
        { $unset: { resetTokenHash: 1, resetTokenExpires: 1, resetRequestedAt: 1 } }
      );
      return res.status(502).json({ message: "The email could not be sent. Please try again later." });
    }

    res.status(200).json(answer);
  } catch (err) {
    console.error("Error during forgot password:", err.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/reset-password", resetPasswordLimits, async (req, res) => {
  const { token, password } = req.body || {};

  if (typeof token !== "string" || !token || typeof password !== "string") {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ message: `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.` });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Finding the token and using it up is one step, so a link works only once.
    const user = await User.findOneAndUpdate(
      { resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } },
      {
        password: hashedPassword,
        $unset: { resetTokenHash: 1, resetTokenExpires: 1, resetRequestedAt: 1 },
      }
    );

    if (!user) {
      return res
        .status(400)
        .json({ message: "This link has expired or was already used. Please ask for a new one." });
    }

    res.status(200).json({ message: "Password changed. Please log in." });
  } catch (err) {
    console.error("Error during password reset:", err.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
