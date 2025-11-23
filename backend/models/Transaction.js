import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  fromAccount: String,
  toAccount: String,
  amount: Number,
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ["credit", "debit", "transfer"] },
});

export default mongoose.model("Transaction", transactionSchema);
