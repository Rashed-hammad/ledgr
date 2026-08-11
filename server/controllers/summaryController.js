import MonthlySummary from "../models/MonthlySummary.js";
import { gatherSummaryData, generateSummaryText } from "../services/monthlySummary.js";

function resolveMonthYear(req) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();
  return { month, year };
}

async function buildSummaryText(userId, month, year) {
  const data = await gatherSummaryData(userId, month, year);
  return generateSummaryText(data);
}

export async function getMonthlySummary(req, res) {
  const { month, year } = resolveMonthYear(req);

  const existing = await MonthlySummary.findOne({ user: req.userId, month, year });
  if (existing) {
    return res.json({ summaryText: existing.summaryText, month, year, updatedAt: existing.updatedAt });
  }

  const summaryText = await buildSummaryText(req.userId, month, year);
  const created = await MonthlySummary.create({ user: req.userId, month, year, summaryText });
  res.json({ summaryText: created.summaryText, month, year, updatedAt: created.updatedAt });
}

export async function regenerateMonthlySummary(req, res) {
  const { month, year } = resolveMonthYear(req);

  const summaryText = await buildSummaryText(req.userId, month, year);
  const updated = await MonthlySummary.findOneAndUpdate(
    { user: req.userId, month, year },
    { summaryText },
    { upsert: true, new: true }
  );
  res.json({ summaryText: updated.summaryText, month, year, updatedAt: updated.updatedAt });
}
