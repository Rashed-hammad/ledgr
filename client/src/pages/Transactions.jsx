import { useEffect, useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import AppShell from "../components/AppShell";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import TransactionForm from "../components/transactions/TransactionForm";
import TransactionRow from "../components/transactions/TransactionRow";
import FilterSheet from "../components/transactions/FilterSheet";
import * as transactionsApi from "../api/transactions";
import * as accountsApi from "../api/accounts";
import * as categoriesApi from "../api/categories";
import { formatCurrency } from "../utils/currency";

const TYPE_FILTERS = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
  { value: "transfer", label: "Transfer" },
];

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [filterAccount, setFilterAccount] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!loading) loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType, filterAccount, filterCategory, dateFrom, dateTo]);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [accountsData, categoriesData] = await Promise.all([
        accountsApi.listAccounts({ includeArchived: true }),
        categoriesApi.listCategories(),
      ]);
      setAccounts(accountsData);
      setCategories(categoriesData);
      const transactionsData = await transactionsApi.listTransactions(buildFilters());
      setTransactions(transactionsData);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load transactions");
    } finally {
      setLoading(false);
    }
  }

  async function loadTransactions() {
    setError("");
    try {
      const data = await transactionsApi.listTransactions(buildFilters());
      setTransactions(data);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load transactions");
    }
  }

  function buildFilters() {
    return {
      type: filterType === "all" ? undefined : filterType,
      account: filterAccount === "all" ? undefined : filterAccount,
      category: filterCategory === "all" ? undefined : filterCategory,
      from: dateFrom || undefined,
      to: dateTo || undefined,
    };
  }

  const activeAccounts = accounts.filter((a) => !a.archived);
  const accountsById = useMemo(
    () => Object.fromEntries(accounts.map((a) => [a._id, a])),
    [accounts],
  );
  const categoriesById = useMemo(
    () => Object.fromEntries(categories.map((c) => [c._id, c])),
    [categories],
  );

  const visibleTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return transactions;
    return transactions.filter(
      (t) =>
        t.description?.toLowerCase().includes(query) ||
        t.notes?.toLowerCase().includes(query),
    );
  }, [transactions, searchQuery]);

  const activeFilterCount = [
    filterType !== "all",
    filterAccount !== "all",
    filterCategory !== "all",
    dateFrom !== "",
    dateTo !== "",
  ].filter(Boolean).length;

  function clearFilters() {
    setFilterType("all");
    setFilterAccount("all");
    setFilterCategory("all");
    setDateFrom("");
    setDateTo("");
  }

  const totalIncome = visibleTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = visibleTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  function openAddModal() {
    setEditingTransaction(null);
    setModalMode("add");
  }

  function openEditModal(transaction) {
    setEditingTransaction(transaction);
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setEditingTransaction(null);
  }

  async function handleCreate(values) {
    const transaction = await transactionsApi.createTransaction(values);
    setTransactions((prev) => [transaction, ...prev]);
    closeModal();
  }

  async function handleUpdate(values) {
    const transaction = await transactionsApi.updateTransaction(editingTransaction._id, values);
    setTransactions((prev) => prev.map((t) => (t._id === transaction._id ? transaction : t)));
    closeModal();
  }

  async function confirmDelete() {
    await transactionsApi.deleteTransaction(pendingDelete._id);
    setTransactions((prev) => prev.filter((t) => t._id !== pendingDelete._id));
    setPendingDelete(null);
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rich-black">Transactions</h1>
          <p className="mt-1 text-sm text-stone">Everything you've logged, in one place.</p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          disabled={activeAccounts.length === 0 || categories.length === 0}
          aria-label="Add transaction"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-caribbean-green p-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow disabled:cursor-not-allowed disabled:opacity-50 md:px-4 md:py-2.5"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span className="hidden md:inline">Add transaction</span>
        </button>
      </div>

      {!loading && !error && (
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-pistachio/50 bg-white p-6">
            <p className="text-sm font-medium text-stone">Income</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-bangladesh-green">
              {formatCurrency(totalIncome)}
            </p>
          </div>
          <div className="rounded-2xl border border-pistachio/50 bg-white p-6">
            <p className="text-sm font-medium text-stone">Expenses</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-red-600">
              {formatCurrency(totalExpense)}
            </p>
          </div>
        </div>
      )}

      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search description or notes…"
            className="w-full rounded-lg border border-pistachio/70 bg-white py-2.5 pl-10 pr-3.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterSheetOpen(true)}
          aria-label="Filters"
          className="relative inline-flex items-center justify-center rounded-lg border border-pistachio/70 bg-white p-2.5 text-stone transition hover:bg-anti-flash-white hover:text-rich-black md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
          {activeFilterCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-caribbean-green text-[10px] font-bold text-rich-black">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="mb-6 hidden flex-wrap gap-3 md:flex">
        <div className="flex overflow-hidden rounded-lg border border-pistachio/70">
          {TYPE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilterType(value)}
              className={`px-3.5 py-2 text-sm font-medium transition ${
                filterType === value
                  ? "bg-caribbean-green text-rich-black"
                  : "bg-white text-stone hover:bg-anti-flash-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={filterAccount}
          onChange={(e) => setFilterAccount(e.target.value)}
          className="rounded-lg border border-pistachio/70 bg-white px-3.5 py-2 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        >
          <option value="all">All accounts</option>
          {accounts.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-pistachio/70 bg-white px-3.5 py-2 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="From date"
          className="rounded-lg border border-pistachio/70 bg-white px-3.5 py-2 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="To date"
          className="rounded-lg border border-pistachio/70 bg-white px-3.5 py-2 text-sm text-rich-black outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        />
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-stone">Loading transactions…</p>
      ) : visibleTransactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
          <p className="text-sm text-stone">
            {activeAccounts.length === 0
              ? "Add an account first, then log your first transaction."
              : transactions.length > 0
                ? "No transactions match your search."
                : "No transactions yet. Add your first one to get started."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTransactions.map((transaction) => (
            <TransactionRow
              key={transaction._id}
              transaction={transaction}
              accountsById={accountsById}
              categoriesById={categoriesById}
              onEdit={openEditModal}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      {modalMode && (
        <Modal
          title={modalMode === "add" ? "Add transaction" : "Edit transaction"}
          onClose={closeModal}
        >
          <TransactionForm
            initialValues={editingTransaction}
            accounts={activeAccounts}
            categories={categories}
            onSubmit={modalMode === "add" ? handleCreate : handleUpdate}
            onCancel={closeModal}
            submitLabel={modalMode === "add" ? "Add transaction" : "Save changes"}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete transaction"
          message={`Delete "${pendingDelete.description}"? This can't be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {filterSheetOpen && (
        <FilterSheet
          accounts={accounts}
          categories={categories}
          filterType={filterType}
          setFilterType={setFilterType}
          filterAccount={filterAccount}
          setFilterAccount={setFilterAccount}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          onClear={clearFilters}
          onClose={() => setFilterSheetOpen(false)}
        />
      )}
    </AppShell>
  );
}
