import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import nodemailer from "nodemailer";
import { verifyToken } from "../middleware/authMiddleware.js";
import Account from "../models/Account.js";

const router = express.Router();
dotenv.config();


router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const newUser = new User({ name, email, password });
    await newUser.save();

    const accountNumber = "AC" + Date.now();

    const newAccount = new Account({
      user: newUser._id,
      accountNumber: accountNumber,
      balance: 1500,
      type: "savings",
      loanInterestRate: 7.5,  
      creditLimit: 50000   
    });

    await newAccount.save();

    res.status(201).json({
      message: "User and account created successfully",
      user: newUser,
      account: newAccount,
    });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log("Incoming login request");
    console.log("Email:", email);
    console.log("Password entered:", password);

    const user = await User.findOne({ email });
    if (!user) {
      console.log("No user found for email:", email);
      return res.status(400).json({ message: "User not found" });
    }

    console.log("User found:", user.email);
    console.log("Hashed password in DB:", user.password);

    const valid = await bcrypt.compare(password, user.password);
    console.log("bcrypt.compare result:", valid);

    if (!valid) {
      console.log("Password did not match");
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("Login successful for user:", user.email);

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
      Account,
    });
  } catch (err) {
    console.error("Error during login:", err.message);
    res.status(500).json({ error: err.message });
  }
});


const otpStore = {};

console.log("EMAIL_USER =", JSON.stringify(process.env.EMAIL_USER));
console.log("EMAIL_PASS =", process.env.EMAIL_PASS ? "Loaded" : "Missing!");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,

  },
});


transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP connection failed:", error);
  } else {
    console.log("SMTP server is ready to send emails!");
  }
});

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}


function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Missing token" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}


router.post("/send-otp", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = generateOtp();
    const expires = Date.now() + 5 * 60 * 1000;
    otpStore[user._id] = { otp, expires };

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Your OTP for Transaction Verification",
      text: `Dear ${user.name},\n\nYour OTP is ${otp}. It will expire in 5 minutes.\n\nIf you did not request this, please ignore this email.\n\nThank you.`,
    });

    console.log(`OTP sent to ${user.email}: ${otp}`);
    res.json({ success: true, message: "OTP sent to your registered email." });
  } catch (err) {
    console.error("Error sending OTP:", err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});


router.post("/verify-otp", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { otp } = req.body;
    const record = otpStore[user._id];

    if (!record) return res.status(400).json({ valid: false, message: "No OTP generated" });

    if (Date.now() > record.expires) {
      delete otpStore[user._id];
      return res.status(400).json({ valid: false, message: "OTP expired" });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ valid: false, message: "Invalid OTP" });
    }

    delete otpStore[user._id];

    res.json({ valid: true, message: "OTP verified successfully" });
  } catch (err) {
    console.error("Error verifying OTP:", err);
    res.status(500).json({ valid: false, message: "Verification failed" });
  }
});


router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/loan-info", verifyToken, async (req, res) => {
  const account = await Account.findOne({ user: req.userId });
  res.json({ interestRate: account.loanInterestRate });
});

router.get("/credit-limit", verifyToken, async (req, res) => {
  const account = await Account.findOne({ user: req.userId });
  res.json({ creditLimit: account.creditLimit });
});


export default router;
