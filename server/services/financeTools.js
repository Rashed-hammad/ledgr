import Account from "../models/Account.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import { computeBalance } from "../controllers/accountController.js";
import { computeSpent } from "../controllers/budgetController.js";

export const FINANCE_TOOLS = [
  {
    name: "get_accounts",
    description:
      "List the user's active accounts (cash, credit cards, savings, etc.) with their current balances.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "get_transactions",
    description:
      "List the user's transactions, optionally filtered by type, category name, account name, or date range. Use this to answer questions about spending, income, or specific purchases.",
    input_schema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["income", "expense", "transfer"],
          description: "Filter by transaction type",
        },
        category: {
          type: "string",
          description: "Filter by category name, e.g. 'Dining Out'",
        },
        account: {
          type: "string",
          description: "Filter by account name, e.g. 'Cash'",
        },
        from: {
          type: "string",
          description: "Start date (YYYY-MM-DD), inclusive",
        },
        to: {
          type: "string",
          description: "End date (YYYY-MM-DD), inclusive",
        },
        limit: {
          type: "integer",
          description: "Max number of transactions to return (default 50)",
        },
      },
    },
  },
  {
    name: "get_budgets",
    description:
      "List the user's monthly budgets with their spending limit and actual amount spent so far, for a given month/year (defaults to the current month).",
    input_schema: {
      type: "object",
      properties: {
        month: { type: "integer", description: "1-12, defaults to the current month" },
        year: { type: "integer", description: "e.g. 2026, defaults to the current year" },
      },
    },
  },
];

async function getAccountsHandler(userId) {
  const accounts = await Account.find({ user: userId, archived: false }).sort({ createdAt: 1 });
  return Promise.all(
    accounts.map(async (account) => ({
      name: account.name,
      type: account.type,
      balance: await computeBalance(userId, account._id, account.startingBalance),
    })),
  );
}

async function resolveByName(Model, userId, name, extraFilter = {}) {
  if (!name) return undefined;
  return Model.findOne({
    ...extraFilter,
    name: new RegExp(`^${name.trim()}$`, "i"),
  });
}

async function getTransactionsHandler(userId, input = {}) {
  const filter = { user: userId };
  if (input.type) filter.type = input.type;

  if (input.category) {
    const category = await resolveByName(Category, userId, input.category, {
      $or: [{ isDefault: true }, { user: userId }],
    });
    if (!category) return { error: `No category named "${input.category}" found.` };
    filter.category = category._id;
  }

  if (input.account) {
    const account = await resolveByName(Account, userId, input.account, { user: userId });
    if (!account) return { error: `No account named "${input.account}" found.` };
    filter.$or = [{ account: account._id }, { toAccount: account._id }];
  }

  if (input.from || input.to) {
    filter.date = {};
    if (input.from) filter.date.$gte = new Date(input.from);
    if (input.to) filter.date.$lte = new Date(input.to);
  }

  const limit = Math.min(input.limit ?? 50, 200);
  const transactions = await Transaction.find(filter)
    .sort({ date: -1 })
    .limit(limit)
    .populate("category")
    .populate("account")
    .populate("toAccount");

  return transactions.map((t) => ({
    date: t.date.toISOString().slice(0, 10),
    description: t.description,
    amount: t.amount,
    type: t.type,
    category: t.category?.name ?? null,
    account: t.account?.name ?? null,
    toAccount: t.toAccount?.name ?? null,
  }));
}

async function getBudgetsHandler(userId, input = {}) {
  const now = new Date();
  const month = input.month ?? now.getMonth() + 1;
  const year = input.year ?? now.getFullYear();

  const budgets = await Budget.find({ user: userId, month, year }).populate("category");
  return Promise.all(
    budgets.map(async (budget) => ({
      category: budget.category.name,
      monthlyLimit: budget.monthlyLimit,
      spent: await computeSpent(userId, budget.category._id, month, year),
    })),
  );
}

export const TOOL_HANDLERS = {
  get_accounts: (userId) => getAccountsHandler(userId),
  get_transactions: (userId, input) => getTransactionsHandler(userId, input),
  get_budgets: (userId, input) => getBudgetsHandler(userId, input),
};
