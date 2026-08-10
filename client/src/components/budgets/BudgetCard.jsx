import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/currency";

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const { monthlyLimit, spent } = budget;
  const ratio = monthlyLimit > 0 ? spent / monthlyLimit : 0;
  const percent = Math.min(ratio, 1) * 100;
  const overBudget = spent > monthlyLimit;

  const barColor = overBudget
    ? "bg-red-600"
    : ratio >= 0.8
      ? "bg-amber-500"
      : "bg-caribbean-green";

  return (
    <div className="rounded-2xl border border-pistachio/50 bg-white p-4">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-rich-black">{budget.category.name}</p>
          <p className={`text-xs ${overBudget ? "text-red-600 font-medium" : "text-stone"}`}>
            {formatCurrency(spent)} of {formatCurrency(monthlyLimit)}
            {overBudget && " · over budget"}
          </p>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(budget)}
                title="Edit"
                className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
              >
                <Pencil className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(budget)}
                title="Delete"
                className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-anti-flash-white">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
