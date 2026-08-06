import mongoose from "mongoose";
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";

export async function computeSpent(userId, categoryId, month, year) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const result = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        category: new mongoose.Types.ObjectId(categoryId),
        type: "expense",
        date: { $gte: start, $lt: end },
      },
    },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return result[0]?.total ?? 0;
}

export async function listBudgets(req, res) {
  const { month, year } = req.query;

  const filter = { user: req.userId };
  if (month) filter.month = Number(month);
  if (year) filter.year = Number(year);

  const budgets = await Budget.find(filter).populate("category").sort({ createdAt: 1 });

  const withSpent = await Promise.all(
    budgets.map(async (budget) => {
      const spent = await computeSpent(req.userId, budget.category._id, budget.month, budget.year);
      return { ...budget.toObject(), spent };
    })
  );

  res.json(withSpent);
}

export async function createBudget(req, res) {
  const { category, monthlyLimit, month, year } = req.body;

  if (!category || monthlyLimit === undefined || !month || !year) {
    return res.status(400).json({ error: "category, monthlyLimit, month, and year are required" });
  }

  const budget = await Budget.create({
    user: req.userId,
    category,
    monthlyLimit,
    month,
    year,
  });
  res.status(201).json(budget);
}

export async function updateBudget(req, res) {
  const budget = await Budget.findOne({ _id: req.params.id, user: req.userId });
  if (!budget) {
    return res.status(404).json({ error: "Budget not found" });
  }

  const { category, monthlyLimit, month, year } = req.body;
  if (category !== undefined) budget.category = category;
  if (monthlyLimit !== undefined) budget.monthlyLimit = monthlyLimit;
  if (month !== undefined) budget.month = month;
  if (year !== undefined) budget.year = year;

  await budget.save();
  res.json(budget);
}

export async function deleteBudget(req, res) {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!budget) {
    return res.status(404).json({ error: "Budget not found" });
  }
  res.status(204).send();
}
