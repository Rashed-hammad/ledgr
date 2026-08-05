import { useState } from "react";
import { ACCOUNT_TYPES } from "../../constants/accountTypes";
import { formatCurrency } from "../../utils/currency";

export default function AccountForm({ initialValues, onSubmit, onCancel, submitLabel }) {
  const [name, setName] = useState(initialValues?.name || "");
  const [type, setType] = useState(initialValues?.type || "cash");
  const [startingBalance, setStartingBalance] = useState(
    initialValues?.startingBalance !== undefined ? String(initialValues.startingBalance) : "0",
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        type,
        startingBalance: Number(startingBalance) || 0,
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

      <label htmlFor="account-name" className="mb-1.5 block text-sm font-medium text-rich-black">
        Name
      </label>
      <input
        id="account-name"
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Personal Credit Card"
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label htmlFor="account-type" className="mb-1.5 block text-sm font-medium text-rich-black">
        Type
      </label>
      <select
        id="account-type"
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      >
        {ACCOUNT_TYPES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <label htmlFor="account-balance" className="mb-1.5 block text-sm font-medium text-rich-black">
        Starting balance
      </label>
      <input
        id="account-balance"
        type="number"
        step="0.01"
        value={startingBalance}
        onChange={(e) => setStartingBalance(e.target.value)}
        placeholder="0.00"
        className="w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />
      <p className="mb-6 mt-1.5 text-xs text-stone">
        The balance before any transactions were logged here. Current balance updates
        automatically as you add transactions.
        {initialValues?.balance !== undefined && (
          <>
            {" "}
            Current balance: <span className="font-semibold">{formatCurrency(initialValues.balance)}</span>.
          </>
        )}
      </p>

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
