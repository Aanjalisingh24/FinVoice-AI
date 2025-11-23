import express from "express";
import Account from "../models/Account.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/accounts", verifyToken, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).populate("user", "name email");
    res.json(accounts);
  } catch (err) {
    console.error("Error fetching accounts:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});


router.get("/accounts/search", verifyToken, async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) return res.status(400).json({ message: "Name query is required" });

    const users = await User.find({ name: { $regex: name, $options: "i" } });

    if (!users.length) {
      return res.status(404).json({ message: "Account not found" });
    }

    const userIds = users.map((user) => user._id);
    const accounts = await Account.find({ user: { $in: userIds } }).populate("user", "name email");

    res.json(accounts);
  } catch (err) {
    console.error("Error searching account:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});


export default router;
