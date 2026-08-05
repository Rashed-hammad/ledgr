import { useState } from "react";
import { toDateInputValue } from "../../utils/date";

const TYPES = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
];

export default function TransactionForm({
  initialValues,
  accounts,
  categories,
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const [type, setType] = useState(initialValues?.type || "expense");
  const [account, setAccount] = useState(
    initialValues?.account || accounts[0]?._id || "",
  );
  const [category, setCategory] = useState(
    initialValues?.category || categories.find((c) => c.type === type)?._id || "",
  );
  const [toAccount, setToAccount] = useState(
    initialValues?.toAccount || accounts.find((a) => a._id !== account)?._id || "",
  );
  const [amount, setAmount] = useState(
    initialValues?.amount !== undefined ? String(initialValues.amount) : "",
  );
  const [description, setDescription] = useState(initialValues?.description || "");
  const [date, setDate] = useState(
    initialValues?.date ? toDateInputValue(initialValues.date) : toDateInputValue(new Date()),
  );
  const [notes, setNotes] = useState(initialValues?.notes || "");
  const [isRecurring, setIsRecurring] = useState(initialValues?.isRecurring || false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = categories.filter((c) => c.type === type);

  function handleTypeChange(nextType) {
    setType(nextType);
    const stillValid = categories.some((c) => c._id === category && c.type === nextType);
    if (!stillValid) {
      setCategory(categories.find((c) => c.type === nextType)?._id || "");
    }
    if (nextType === "transfer" && (!toAccount || toAccount === account)) {
      setToAccount(accounts.find((a) => a._id !== account)?._id || "");
    }
  }

  function handleAccountChange(nextAccount) {
    setAccount(nextAccount);
    if (nextAccount === toAccount) {
      setToAccount(accounts.find((a) => a._id !== nextAccount)?._id || "");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (type === "transfer") {
      if (!account || !toAccount || account === toAccount) {
        setError("From and to accounts are required and must differ");
        return;
      }
    } else if (!account || !category) {
      setError("Account and category are required");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        account,
        toAccount: type === "transfer" ? toAccount : undefined,
        category: type === "transfer" ? undefined : category,
        type,
        amount: Number(amount) || 0,
        description: description.trim(),
        date,
        notes: notes.trim() || undefined,
        isRecurring,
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

      <div className="mb-4 grid grid-cols-3 gap-2">
        {TYPES.map(({ value, label }) => {
          const disabled = value === "transfer" && accounts.length < 2;
          return (
            <button
              key={value}
              type="button"
              disabled={disabled}
              onClick={() => handleTypeChange(value)}
              title={disabled ? "Add a second account to enable transfers" : undefined}
              className={`rounded-lg py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                type === value
                  ? "bg-caribbean-green text-rich-black"
                  : "border border-pistachio/70 text-stone hover:bg-anti-flash-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <label htmlFor="tx-description" className="mb-1.5 block text-sm font-medium text-rich-black">
        Description
      </label>
      <input
        id="tx-description"
        type="text"
        required
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g. Whole Foods"
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label htmlFor="tx-amount" className="mb-1.5 block text-sm font-medium text-rich-black">
        Amount
      </label>
      <input
        id="tx-amount"
        type="number"
        step="0.01"
        required
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="0.00"
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label htmlFor="tx-account" className="mb-1.5 block text-sm font-medium text-rich-black">
        {type === "transfer" ? "From account" : "Account"}
      </label>
      <select
        id="tx-account"
        value={account}
        onChange={(e) => handleAccountChange(e.target.value)}
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      >
        {accounts.map((a) => (
          <option key={a._id} value={a._id}>
            {a.name}
          </option>
        ))}
      </select>

      {type === "transfer" ? (
        <>
          <label htmlFor="tx-to-account" className="mb-1.5 block text-sm font-medium text-rich-black">
            To account
          </label>
          <select
            id="tx-to-account"
            value={toAccount}
            onChange={(e) => setToAccount(e.target.value)}
            className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
          >
            {accounts
              .filter((a) => a._id !== account)
              .map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
          </select>
        </>
      ) : (
        <>
          <label htmlFor="tx-category" className="mb-1.5 block text-sm font-medium text-rich-black">
            Category
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
          >
            {categoryOptions.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </>
      )}

      <label htmlFor="tx-date" className="mb-1.5 block text-sm font-medium text-rich-black">
        Date
      </label>
      <input
        id="tx-date"
        type="date"
        required
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label htmlFor="tx-notes" className="mb-1.5 block text-sm font-medium text-rich-black">
        Notes <span className="font-normal text-stone">(optional)</span>
      </label>
      <textarea
        id="tx-notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label className="mb-6 flex items-center gap-2 text-sm font-medium text-rich-black">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
          className="h-4 w-4 rounded border-pistachio/70 text-caribbean-green focus:ring-caribbean-green/40"
        />
        Recurring transaction
      </label>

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
