import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";

export async function listCategories(req, res) {
  const categories = await Category.find({
    $or: [{ isDefault: true }, { user: req.userId }],
  }).sort({ name: 1 });
  res.json(categories);
}

export async function createCategory(req, res) {
  const { name, type, icon, color } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: "name and type are required" });
  }

  const category = await Category.create({
    name,
    type,
    icon,
    color,
    user: req.userId,
    isDefault: false,
  });
  res.status(201).json(category);
}

export async function updateCategory(req, res) {
  const category = await Category.findOne({ _id: req.params.id, user: req.userId });
  if (!category) {
    return res.status(404).json({ error: "Category not found" });
  }

  const { name, type, icon, color } = req.body;
  if (name !== undefined) category.name = name;
  if (type !== undefined) category.type = type;
  if (icon !== undefined) category.icon = icon;
  if (color !== undefined) category.color = color;

  await category.save();
  res.json(category);
}

export async function deleteCategory(req, res) {
  const category = await Category.findOne({ _id: req.params.id, user: req.userId });
  if (!category) {
    return res.status(404).json({ error: "Category not found" });
  }

  const [transactionInUse, budgetInUse] = await Promise.all([
    Transaction.exists({ category: category._id }),
    Budget.exists({ category: category._id }),
  ]);
  if (transactionInUse || budgetInUse) {
    return res.status(409).json({ error: "Category is in use and can't be deleted" });
  }

  await category.deleteOne();
  res.status(204).send();
}
