import express from "express";
import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";

const router = express.Router();

router.get("/transactions", async (req, res) => {
  const txns = await Transaction.find();
  res.json(txns);
});

router.post("/transfer", async (req, res) => {
  const { fromAccount, toAccount, amount } = req.body;

  const from = await Account.findOne({ accountNumber: fromAccount });
  const to = await Account.findOne({ accountNumber: toAccount });

  if (!from || !to) {
    return res.status(404).json({ message: "Account not found" });
  }

  if (from.balance < amount) {
    return res.status(400).json({ message: "Insufficient funds" });
  }

  from.balance -= amount;
  to.balance += amount;

  await from.save();
  await to.save();

  const txn = await Transaction.create({
    fromAccount,
    toAccount,
    amount,
    type: "transfer",
  });

  const successMessage = `₹${amount} transferred successfully to ${to.name || "user"} (A/C ${toAccount}).`;

  res.json({
    message: successMessage,
    txn,
  });
});

export default router;
