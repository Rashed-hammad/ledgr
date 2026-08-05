import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/date";

export default function TransactionRow({
  transaction,
  accountsById,
  categoriesById,
  onEdit,
  onDelete,
}) {
  const isIncome = transaction.type === "income";
  const isTransfer = transaction.type === "transfer";
  const accountName = accountsById[transaction.account]?.name || "Unknown account";
  const toAccountName = accountsById[transaction.toAccount]?.name || "Unknown account";
  const categoryName = categoriesById[transaction.category]?.name || "Uncategorized";

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-pistachio/50 bg-white p-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-rich-black">
          {transaction.description}
        </p>
        <p className="text-xs text-stone">
          {isTransfer
            ? `${accountName} → ${toAccountName}`
            : `${categoryName} · ${accountName}`}{" "}
          · {formatDate(transaction.date)}
        </p>
      </div>

      <p
        className={`text-sm font-bold ${
          isTransfer ? "text-stone" : isIncome ? "text-bangladesh-green" : "text-red-600"
        }`}
      >
        {isTransfer ? "" : isIncome ? "+" : "-"}
        {formatCurrency(transaction.amount)}
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(transaction)}
          title="Edit"
          className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          <Pencil className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(transaction)}
          title="Delete"
          className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
