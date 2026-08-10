import { AlertTriangle } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
import { getAtRiskBudgets } from "../../utils/budgets";

export default function OverspendAlerts({ budgets }) {
  const atRiskBudgets = getAtRiskBudgets(budgets);
  if (atRiskBudgets.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-600" strokeWidth={1.8} />
        <p className="text-sm font-semibold text-rich-black">
          {atRiskBudgets.length === 1
            ? "1 budget is near or over its limit"
            : `${atRiskBudgets.length} budgets are near or over their limit`}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {atRiskBudgets.map((budget) => {
          const overBudget = budget.spent > budget.monthlyLimit;
          const percent = Math.round((budget.spent / budget.monthlyLimit) * 100);
          return (
            <p key={budget._id} className="text-xs text-stone">
              <span className="font-semibold text-rich-black">{budget.category.name}</span>{" "}
              <span className={overBudget ? "font-semibold text-red-600" : "font-semibold text-amber-600"}>
                {percent}%
              </span>{" "}
              ({formatCurrency(budget.spent)} of {formatCurrency(budget.monthlyLimit)})
            </p>
          );
        })}
      </div>
    </div>
  );
}
