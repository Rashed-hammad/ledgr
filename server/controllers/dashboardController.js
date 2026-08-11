import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

function sumByType(rows) {
  return {
    income: rows.find((r) => r._id === "income")?.total ?? 0,
    expense: rows.find((r) => r._id === "expense")?.total ?? 0,
  };
}

export async function computeNetWorthHistory(userId, months = 6) {
  const uid = new mongoose.Types.ObjectId(userId);

  const accounts = await Account.find({ user: uid, archived: false });
  const accountIds = accounts.map((a) => a._id);
  const startingBalanceSum = accounts.reduce((sum, a) => sum + a.startingBalance, 0);

  const now = new Date();
  const windowStart = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const match = {
    user: uid,
    account: { $in: accountIds },
    type: { $in: ["income", "expense"] },
  };

  const [preRows, inWindowRows] = await Promise.all([
    Transaction.aggregate([
      { $match: { ...match, date: { $lt: windowStart } } },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]),
    Transaction.aggregate([
      { $match: { ...match, date: { $gte: windowStart } } },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" },
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const { income: preIncome, expense: preExpense } = sumByType(preRows);
  let runningNetWorth = startingBalanceSum + preIncome - preExpense;

  const buckets = new Map();
  for (const row of inWindowRows) {
    const key = `${row._id.year}-${row._id.month}`;
    const bucket = buckets.get(key) ?? { income: 0, expense: 0 };
    bucket[row._id.type] = row.total;
    buckets.set(key, bucket);
  }

  const result = [];
  for (let i = 0; i < months; i += 1) {
    const d = new Date(windowStart.getFullYear(), windowStart.getMonth() + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const { income = 0, expense = 0 } = buckets.get(`${year}-${month}`) ?? {};
    const netCashFlow = income - expense;
    runningNetWorth += netCashFlow;
    result.push({ year, month, income, expense, netCashFlow, netWorth: runningNetWorth });
  }

  return result;
}

export async function getNetWorthHistory(req, res) {
  const months = Math.min(Math.max(Number(req.query.months) || 6, 1), 24);
  const history = await computeNetWorthHistory(req.userId, months);
  res.json({ months: history });
}

export async function computeCategoryBreakdown(userId, month, year) {
  const uid = new mongoose.Types.ObjectId(userId);
  const start = new Date(year, month - 1, 1);
  const startOfNextMonth = new Date(year, month, 1);
  const now = new Date();
  const end = startOfNextMonth < now ? startOfNextMonth : now;

  const rows = await Transaction.aggregate([
    { $match: { user: uid, type: "expense", date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  const categoryDocs = await Category.find({ _id: { $in: rows.map((r) => r._id) } });
  const nameById = Object.fromEntries(categoryDocs.map((c) => [String(c._id), c.name]));

  return rows.map((r) => ({
    categoryId: r._id,
    name: nameById[String(r._id)] || "Uncategorized",
    total: r.total,
  }));
}

export async function getCategoryBreakdown(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();
  const categories = await computeCategoryBreakdown(req.userId, month, year);
  res.json({ categories });
}
