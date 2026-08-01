import Account from "../models/Account.js";

export async function listAccounts(req, res) {
  const includeArchived = req.query.includeArchived === "true";
  const filter = { user: req.userId };
  if (!includeArchived) filter.archived = false;

  const accounts = await Account.find(filter).sort({ createdAt: 1 });
  res.json(accounts);
}

export async function createAccount(req, res) {
  const { name, type, balance } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: "name and type are required" });
  }

  const account = await Account.create({
    user: req.userId,
    name,
    type,
    balance: balance ?? 0,
  });
  res.status(201).json(account);
}

export async function updateAccount(req, res) {
  const account = await Account.findOne({ _id: req.params.id, user: req.userId });
  if (!account) {
    return res.status(404).json({ error: "Account not found" });
  }

  const { name, type, balance } = req.body;
  if (name !== undefined) account.name = name;
  if (type !== undefined) account.type = type;
  if (balance !== undefined) account.balance = balance;

  await account.save();
  res.json(account);
}

async function setAccountArchived(req, res, archived) {
  const account = await Account.findOne({ _id: req.params.id, user: req.userId });
  if (!account) {
    return res.status(404).json({ error: "Account not found" });
  }

  account.archived = archived;
  await account.save();
  res.json(account);
}

export function archiveAccount(req, res) {
  return setAccountArchived(req, res, true);
}

export function unarchiveAccount(req, res) {
  return setAccountArchived(req, res, false);
}
