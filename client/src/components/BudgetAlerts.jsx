import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { formatCurrency } from "../utils/currency";

export default function BudgetAlerts({ budgets }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const atRiskBudgets = budgets
    .filter((b) => b.monthlyLimit > 0 && b.spent / b.monthlyLimit >= 0.9)
    .sort((a, b) => b.spent / b.monthlyLimit - a.spent / a.monthlyLimit);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Budget alerts"
        className="relative rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
      >
        <Bell className="h-5 w-5" strokeWidth={1.8} />
        {atRiskBudgets.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
            {atRiskBudgets.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 left-auto md:right-auto md:left-0 z-20 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-pistachio/50 bg-white p-3 shadow-[0_1px_2px_rgba(2,27,26,0.04),0_12px_32px_-12px_rgba(2,27,26,0.12)]">
          <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-stone">
            Budget alerts
          </p>
          {atRiskBudgets.length === 0 ? (
            <p className="px-1 py-2 text-sm text-stone">No budgets near their limit.</p>
          ) : (
            <div className="space-y-1">
              {atRiskBudgets.map((budget) => {
                const overBudget = budget.spent > budget.monthlyLimit;
                const percent = Math.round((budget.spent / budget.monthlyLimit) * 100);
                return (
                  <div key={budget._id} className="rounded-lg px-1 py-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-rich-black">
                        {budget.category.name}
                      </p>
                      <p
                        className={`text-xs font-bold ${
                          overBudget ? "text-red-600" : "text-amber-600"
                        }`}
                      >
                        {percent}%
                      </p>
                    </div>
                    <p className="text-xs text-stone">
                      {formatCurrency(budget.spent)} of {formatCurrency(budget.monthlyLimit)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
