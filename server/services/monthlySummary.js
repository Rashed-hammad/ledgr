import Anthropic from "@anthropic-ai/sdk";
import { computeCategoryBreakdown, computeNetWorthHistory } from "../controllers/dashboardController.js";
import { TOOL_HANDLERS } from "./financeTools.js";

const MODEL = "claude-opus-5";
const MAX_TOKENS = 600;

const SYSTEM_PROMPT = `You are Ledgr's financial assistant. Write a short monthly "check-in" summarizing the user's spending for the current month so far, based only on the JSON data provided in the user's message.

Write 3-5 sentences in plain language, as if explaining to a friend. Reference specific numbers from the data (amounts, category names, comparisons to last month) — never invent figures that aren't in the data. Do not give financial advice, disclaimers, or recommendations, just report what happened. Do not use markdown formatting.`;

// Constructed lazily so process.env.ANTHROPIC_API_KEY is populated by dotenv
// (imports run before dotenv.config() in index.js) before the SDK reads it.
let client;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

export async function gatherSummaryData(userId, month, year) {
  const priorDate = new Date(year, month - 2, 1);
  const priorMonth = priorDate.getMonth() + 1;
  const priorYear = priorDate.getFullYear();

  const [currentCategories, priorCategories, history, budgets] = await Promise.all([
    computeCategoryBreakdown(userId, month, year),
    computeCategoryBreakdown(userId, priorMonth, priorYear),
    computeNetWorthHistory(userId, 2),
    TOOL_HANDLERS.get_budgets(userId, { month, year }),
  ]);

  const [priorTotals, currentTotals] = history;

  return {
    month,
    year,
    income: currentTotals?.income ?? 0,
    expense: currentTotals?.expense ?? 0,
    priorMonthIncome: priorTotals?.income ?? 0,
    priorMonthExpense: priorTotals?.expense ?? 0,
    topCategories: currentCategories.slice(0, 5).map((c) => ({ name: c.name, total: c.total })),
    priorMonthTopCategories: priorCategories.slice(0, 5).map((c) => ({ name: c.name, total: c.total })),
    budgetsNearOrOverLimit: budgets
      .filter((b) => b.monthlyLimit > 0 && b.spent / b.monthlyLimit >= 0.8)
      .map((b) => ({ category: b.category, spent: b.spent, monthlyLimit: b.monthlyLimit })),
  };
}

export async function generateSummaryText(data) {
  if (data.income === 0 && data.expense === 0) {
    return "No transactions logged yet this month — add a few and check back for a check-in.";
  }

  const anthropic = getClient();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: JSON.stringify(data) }],
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  return text || "Couldn't generate a check-in for this month — try regenerating.";
}
