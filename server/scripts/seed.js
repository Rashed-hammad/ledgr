import bcrypt from "bcrypt";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Account from "../models/Account.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";

dotenv.config();

const TEST_USER = {
  name: "Test User",
  email: "test@ledgr.dev",
  password: "password123",
};

const DEFAULT_CATEGORIES = [
  { name: "Salary", type: "income" },
  { name: "Freelance", type: "income" },
  { name: "Investments", type: "income" },
  { name: "Gifts", type: "income" },
  { name: "Other Income", type: "income" },
  { name: "Groceries", type: "expense" },
  { name: "Dining Out", type: "expense" },
  { name: "Transportation", type: "expense" },
  { name: "Entertainment", type: "expense" },
  { name: "Bills & Utilities", type: "expense" },
  { name: "Shopping", type: "expense" },
  { name: "Health", type: "expense" },
];

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Account.deleteMany({}),
    Category.deleteMany({}),
    Transaction.deleteMany({}),
    Budget.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash(TEST_USER.password, 10);
  const user = await User.create({
    name: TEST_USER.name,
    email: TEST_USER.email,
    passwordHash,
  });

  const categories = await Category.insertMany(
    DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true }))
  );
  const categoryByName = Object.fromEntries(categories.map((c) => [c.name, c]));

  const [cash, creditCard, savings] = await Account.insertMany([
    { user: user._id, name: "Cash", type: "cash", startingBalance: 250 },
    { user: user._id, name: "Personal Credit Card", type: "credit", startingBalance: -430.5 },
    { user: user._id, name: "Savings", type: "savings", startingBalance: 5000 },
  ]);

  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const transactions = await Transaction.insertMany([
    {
      user: user._id,
      account: cash._id,
      amount: 3200,
      type: "income",
      description: "Monthly salary",
      category: categoryByName["Salary"]._id,
      date: daysAgo(25),
    },
    {
      user: user._id,
      account: creditCard._id,
      amount: 87.42,
      type: "expense",
      description: "Whole Foods",
      category: categoryByName["Groceries"]._id,
      date: daysAgo(20),
    },
    {
      user: user._id,
      account: creditCard._id,
      amount: 34.5,
      type: "expense",
      description: "Chipotle",
      category: categoryByName["Dining Out"]._id,
      date: daysAgo(14),
    },
    {
      user: user._id,
      account: cash._id,
      amount: 45,
      type: "expense",
      description: "Uber rides",
      category: categoryByName["Transportation"]._id,
      date: daysAgo(10),
    },
    {
      user: user._id,
      account: creditCard._id,
      amount: 15.99,
      type: "expense",
      description: "Netflix",
      category: categoryByName["Entertainment"]._id,
      date: daysAgo(8),
      isRecurring: true,
    },
    {
      user: user._id,
      account: creditCard._id,
      amount: 120,
      type: "expense",
      description: "Electric bill",
      category: categoryByName["Bills & Utilities"]._id,
      date: daysAgo(5),
      isRecurring: true,
    },
    {
      user: user._id,
      account: creditCard._id,
      amount: 62.3,
      type: "expense",
      description: "Target",
      category: categoryByName["Shopping"]._id,
      date: daysAgo(2),
    },
  ]);

  const budgets = await Budget.insertMany([
    {
      user: user._id,
      category: categoryByName["Groceries"]._id,
      monthlyLimit: 400,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
    {
      user: user._id,
      category: categoryByName["Dining Out"]._id,
      monthlyLimit: 150,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
  ]);

  console.log("Seed complete:");
  console.log(`  Test user: ${TEST_USER.email} / ${TEST_USER.password}`);
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Accounts: 3`);
  console.log(`  Transactions: ${transactions.length}`);
  console.log(`  Budgets: ${budgets.length}`);

  await mongoose.disconnect();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
