import { useState } from "react";

export default function CategoryForm({ initialValues, defaultType, onSubmit, onCancel, submitLabel }) {
  const [name, setName] = useState(initialValues?.name || "");
  const [type, setType] = useState(initialValues?.type || defaultType || "expense");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), type });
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

      <label htmlFor="category-name" className="mb-1.5 block text-sm font-medium text-rich-black">
        Name
      </label>
      <input
        id="category-name"
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Groceries"
        className="mb-4 w-full rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
      />

      <label htmlFor="category-type" className="mb-1.5 block text-sm font-medium text-rich-black">
        Type
      </label>
      <div className="mb-6 grid grid-cols-2 gap-2">
        {["expense", "income"].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setType(value)}
            className={`rounded-lg py-2.5 text-sm font-semibold capitalize transition ${
              type === value
                ? "bg-caribbean-green text-rich-black"
                : "border border-pistachio/70 text-stone hover:bg-anti-flash-white"
            }`}
          >
            {value}
          </button>
        ))}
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
