import { Pencil, Archive, ArchiveRestore } from "lucide-react";
import { getAccountType } from "../../constants/accountTypes";
import { formatCurrency } from "../../utils/currency";

export default function AccountCard({
  account,
  onEdit,
  onArchive,
  onUnarchive,
}) {
  const { label, icon: Icon } = getAccountType(account.type);
  const negative = account.balance < 0;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-pistachio/50 bg-white p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-anti-flash-white text-bangladesh-green">
        {typeof Icon === "string" ? (
          <img src={Icon} alt="" className="h-10 w-10 rounded-sm" />
        ) : (
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-rich-black">
          {account.name}
        </p>
        <p className="text-xs text-stone">{label}</p>
      </div>

      <p
        className={`text-sm font-bold ${negative ? "text-red-600" : "text-rich-black"}`}
      >
        {formatCurrency(account.balance)}
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(account)}
          title="Edit"
          className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          <Pencil className="h-4 w-4" strokeWidth={1.8} />
        </button>
        {account.archived ? (
          <button
            type="button"
            onClick={() => onUnarchive(account)}
            title="Unarchive"
            className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
          >
            <ArchiveRestore className="h-4 w-4" strokeWidth={1.8} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onArchive(account)}
            title="Archive"
            className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
          >
            <Archive className="h-4 w-4" strokeWidth={1.8} />
          </button>
        )}
      </div>
    </div>
  );
}
