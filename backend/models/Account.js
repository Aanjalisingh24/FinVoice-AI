import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  accountNumber: String,
  balance: Number,
  type: { type: String, enum: ["savings", "checking"], default: "savings" },
  loanInterestRate: { type: Number, default: 7.5 },
  creditLimit: { type: Number, default: 50000 } 
});

export default mongoose.model("Account", accountSchema);
