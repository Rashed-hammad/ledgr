import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";

export async function computeBalance(userId, accountId, startingBalance) {
  const uid = new mongoose.Types.ObjectId(userId);
  const aid = new mongoose.Types.ObjectId(accountId);

  const outgoing = await Transaction.aggregate([
    { $match: { user: uid, account: aid } },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);
  const [incomingTransfer] = await Transaction.aggregate([
    { $match: { user: uid, type: "transfer", toAccount: aid } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  const income = outgoing.find((r) => r._id === "income")?.total ?? 0;
  const expense = outgoing.find((r) => r._id === "expense")?.total ?? 0;
  const transferOut = outgoing.find((r) => r._id === "transfer")?.total ?? 0;
  const transferIn = incomingTransfer?.total ?? 0;

  return startingBalance + income - expense - transferOut + transferIn;
}

export async function listAccounts(req, res) {
  const includeArchived = req.query.includeArchived === "true";
  const filter = { user: req.userId };
  if (!includeArchived) filter.archived = false;

  const accounts = await Account.find(filter).sort({ createdAt: 1 });
  const withBalance = await Promise.all(
    accounts.map(async (account) => {
      const balance = await computeBalance(req.userId, account._id, account.startingBalance);
      return { ...account.toObject(), balance };
    }),
  );
  res.json(withBalance);
}

export async function createAccount(req, res) {
  const { name, type, startingBalance } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: "name and type are required" });
  }

  const account = await Account.create({
    user: req.userId,
    name,
    type,
    startingBalance: startingBalance ?? 0,
  });
  res.status(201).json({ ...account.toObject(), balance: account.startingBalance });
}

export async function updateAccount(req, res) {
  const account = await Account.findOne({ _id: req.params.id, user: req.userId });
  if (!account) {
    return res.status(404).json({ error: "Account not found" });
  }

  const { name, type, startingBalance } = req.body;
  if (name !== undefined) account.name = name;
  if (type !== undefined) account.type = type;
  if (startingBalance !== undefined) account.startingBalance = startingBalance;

  await account.save();
  const balance = await computeBalance(req.userId, account._id, account.startingBalance);
  res.json({ ...account.toObject(), balance });
}

async function setAccountArchived(req, res, archived) {
  const account = await Account.findOne({ _id: req.params.id, user: req.userId });
  if (!account) {
    return res.status(404).json({ error: "Account not found" });
  }

  account.archived = archived;
  await account.save();
  const balance = await computeBalance(req.userId, account._id, account.startingBalance);
  res.json({ ...account.toObject(), balance });
}

export function archiveAccount(req, res) {
  return setAccountArchived(req, res, true);
}

export function unarchiveAccount(req, res) {
  return setAccountArchived(req, res, false);
}
