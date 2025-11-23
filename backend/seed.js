import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Account from "./models/Account.js";
import Transaction from "./models/Transaction.js";

dotenv.config();
await connectDB();

try {
  console.log("Clearing old data...");
  await User.deleteMany();
  await Account.deleteMany();
  await Transaction.deleteMany();

  console.log("Creating users...");
  const user1 = await User.create({
    name: "Aanjali",
    email: "aanjali23@navgurukul.org",
    password: "aanjali@2536",
  });

  const user2 = await User.create({
    name: "Rahul",
    email: "rahul@example.com",
    password: "password123",
  });

  console.log("Creating accounts...");
  const acc1 = await Account.create({
    user: user1._id,
    accountNumber: "947203681542",
    balance: 10000,
  });

  const acc2 = await Account.create({
    user: user2._id,
    accountNumber: "563914208776",
    balance: 5000,
  });

  console.log("Creating transactions...");
  await Transaction.create([
    { fromAccount: "1001", toAccount: "1002", amount: 500, type: "transfer" },
    { fromAccount: "1002", toAccount: "1001", amount: 300, type: "transfer" },
  ]);

  console.log("Mock data seeded successfully!");
} catch (error) {
  console.error("Error seeding data:", error);
} finally {
  await mongoose.connection.close();
  console.log("Database connection closed");
}
