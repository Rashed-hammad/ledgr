import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import { DEFAULT_CATEGORIES } from "../constants/defaultCategories.js";

dotenv.config();

async function ensureDefaultCategories() {
  await connectDB();

  for (const { name, type } of DEFAULT_CATEGORIES) {
    const result = await Category.updateOne(
      { name, isDefault: true },
      { $setOnInsert: { name, type, isDefault: true } },
      { upsert: true },
    );
    if (result.upsertedCount) {
      console.log(`Inserted default category: ${name}`);
    }
  }

  console.log("Default categories are up to date.");
  await mongoose.disconnect();
}

ensureDefaultCategories()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed to ensure default categories:", err);
    process.exit(1);
  });
