import { useState } from "react";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function BudgetForm({
  initialValues,
  categories,
  defaultMonth,
  defaultYear,
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const expenseCategories = categories.filter((c) => c.type === "expense");
  const initialCategoryId = initialValues?.category?._id || initialValues?.category || "";

  const [category, setCategory] = useState(initialCategoryId || expenseCategories[0]?._id || "");
  const [monthlyLimit, setMonthlyLimit] = useState(
    initialValues?.monthlyLimit !== undefined ? String(initialValues.monthlyLimit) : "",
  );
  const [month, setMonth] = useState(initialValues?.month || defaultMonth);
  const [year, setYear] = useState(String(initialValues?.year || defaultYear));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!category) {
      setError("Category is required");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        category,
        monthlyLimit: Number(monthlyLimit) || 0,
        month: Number(month),
        year: Number(year) || defaultYear,
      });
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <label htmlFor="budget-category" className="mb-1.5 block text-sm font-medium text-rich-black">
        Category
      </label>
      <select
        id="budget-category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      >
        {expenseCategories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </select>

      <label htmlFor="budget-limit" className="mb-1.5 block text-sm font-medium text-rich-black">
        Monthly limit
      </label>
      <input
        id="budget-limit"
        type="number"
        step="0.01"
        required
        value={monthlyLimit}
        onChange={(e) => setMonthlyLimit(e.target.value)}
        placeholder="0.00"
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="budget-month" className="mb-1.5 block text-sm font-medium text-rich-black">
            Month
          </label>
          <select
            id="budget-month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="budget-year" className="mb-1.5 block text-sm font-medium text-rich-black">
            Year
          </label>
          <input
            id="budget-year"
            type="number"
            required
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-pistachio/70 py-2.5 text-sm font-semibold text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-caribbean-green py-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving" : submitLabel}
        </button>
      </div>
    </form>
  );
}
