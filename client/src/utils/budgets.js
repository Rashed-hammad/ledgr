export function getAtRiskBudgets(budgets, threshold = 0.9) {
  return budgets
    .filter((b) => b.monthlyLimit > 0 && b.spent / b.monthlyLimit >= threshold)
    .sort((a, b) => b.spent / b.monthlyLimit - a.spent / a.monthlyLimit);
}
