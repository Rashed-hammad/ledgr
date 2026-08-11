import { useEffect, useState } from "react";
import { X } from "lucide-react";

const TYPE_FILTERS = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
  { value: "transfer", label: "Transfer" },
];

const selectClass =
  "w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15";

export default function FilterSheet({
  accounts,
  categories,
  filterType,
  setFilterType,
  filterAccount,
  setFilterAccount,
  filterCategory,
  setFilterCategory,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  onClear,
  onClose,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="md:hidden">
      <div
        className={`fixed inset-0 z-30 bg-rich-black/40 backdrop-blur-sm transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed inset-x-0 bottom-0 z-30 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-pistachio/50 bg-white p-4 pb-6 shadow-[0_-12px_32px_-12px_rgba(2,27,26,0.2)] transition-transform duration-200 ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-pistachio/60" />

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-rich-black">Filters</h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClear}
              className="text-sm font-semibold text-stone transition hover:text-rich-black"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
            >
              <X className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <p className="mb-1.5 text-sm font-medium text-rich-black">Type</p>
        <div className="mb-4 grid grid-cols-4 overflow-hidden rounded-lg border border-pistachio/70">
          {TYPE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilterType(value)}
              className={`py-2.5 text-sm font-medium transition ${
                filterType === value
                  ? "bg-caribbean-green text-rich-black"
                  : "bg-white text-stone hover:bg-anti-flash-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="mb-1.5 text-sm font-medium text-rich-black">Account</p>
        <select
          value={filterAccount}
          onChange={(e) => setFilterAccount(e.target.value)}
          className={`mb-4 ${selectClass}`}
        >
          <option value="all">All accounts</option>
          {accounts.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name}
            </option>
          ))}
        </select>

        <p className="mb-1.5 text-sm font-medium text-rich-black">Category</p>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className={`mb-4 ${selectClass}`}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <p className="mb-1.5 text-sm font-medium text-rich-black">Date range</p>
        <div className="mb-6 grid grid-cols-2 gap-3">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            className={selectClass}
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            className={selectClass}
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-lg bg-caribbean-green py-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow"
        >
          Done
        </button>
      </div>
    </div>
  );
}
