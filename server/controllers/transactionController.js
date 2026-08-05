import Transaction from "../models/Transaction.js";

export async function listTransactions(req, res) {
  const { account, category, type, from, to } = req.query;

  const filter = { user: req.userId };
  if (account) filter.$or = [{ account }, { toAccount: account }];
  if (category) filter.category = category;
  if (type) filter.type = type;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const transactions = await Transaction.find(filter).sort({ date: -1 });
  res.json(transactions);
}

export async function createTransaction(req, res) {
  const {
    account,
    toAccount,
    amount,
    type,
    description,
    category,
    date,
    isRecurring,
    notes,
    source,
    receiptImageUrl,
  } = req.body;

  if (!account || amount === undefined || !type || !description || !date) {
    return res
      .status(400)
      .json({ error: "account, amount, type, description, and date are required" });
  }

  if (type === "transfer") {
    if (!toAccount || toAccount === account) {
      return res.status(400).json({ error: "toAccount is required and must differ from account" });
    }
  } else if (!category) {
    return res.status(400).json({ error: "category is required" });
  }

  const transaction = await Transaction.create({
    user: req.userId,
    account,
    toAccount: type === "transfer" ? toAccount : undefined,
    amount,
    type,
    description,
    category: type === "transfer" ? undefined : category,
    date,
    isRecurring,
    notes,
    source,
    receiptImageUrl,
  });
  res.status(201).json(transaction);
}

export async function updateTransaction(req, res) {
  const transaction = await Transaction.findOne({ _id: req.params.id, user: req.userId });
  if (!transaction) {
    return res.status(404).json({ error: "Transaction not found" });
  }

  const fields = [
    "account",
    "toAccount",
    "amount",
    "type",
    "description",
    "category",
    "date",
    "isRecurring",
    "notes",
    "source",
    "receiptImageUrl",
  ];
  for (const field of fields) {
    if (req.body[field] !== undefined) transaction[field] = req.body[field];
  }

  await transaction.save();
  res.json(transaction);
}

export async function deleteTransaction(req, res) {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!transaction) {
    return res.status(404).json({ error: "Transaction not found" });
  }
  res.status(204).send();
}
