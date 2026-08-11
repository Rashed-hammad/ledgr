import { useEffect, useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import AppShell from "../components/AppShell";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import BudgetForm from "../components/budgets/BudgetForm";
import BudgetCard from "../components/budgets/BudgetCard";
import * as budgetsApi from "../api/budgets";
import * as categoriesApi from "../api/categories";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const now = new Date();

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingBudget, setEditingBudget] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [viewYear, setViewYear] = useState(now.getFullYear());

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadBudgets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMonth, viewYear]);

  async function loadCategories() {
    try {
      setCategories(await categoriesApi.listCategories());
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load categories");
    }
  }

  async function loadBudgets() {
    setLoading(true);
    setError("");
    try {
      const data = await budgetsApi.listBudgets({ month: viewMonth, year: viewYear });
      setBudgets(data);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load budgets");
    } finally {
      setLoading(false);
    }
  }

  function goToPreviousMonth() {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function openAddModal() {
    setEditingBudget(null);
    setModalMode("add");
  }

  function openEditModal(budget) {
    setEditingBudget(budget);
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setEditingBudget(null);
  }

  async function handleCreate(values) {
    await budgetsApi.createBudget(values);
    closeModal();
    await loadBudgets();
  }

  async function handleUpdate(values) {
    await budgetsApi.updateBudget(editingBudget._id, values);
    closeModal();
    await loadBudgets();
  }

  async function confirmDelete() {
    await budgetsApi.deleteBudget(pendingDelete._id);
    setPendingDelete(null);
    await loadBudgets();
  }

  const expenseCategoriesExist = categories.some((c) => c.type === "expense");

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rich-black">Budgets</h1>
          <p className="mt-1 text-sm text-stone">Set limits, watch what you actually spend.</p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          disabled={!expenseCategoriesExist}
          aria-label="Add budget"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-caribbean-green p-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow disabled:cursor-not-allowed disabled:opacity-50 md:px-4 md:py-2.5"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span className="hidden md:inline">Add budget</span>
        </button>
      </div>

      <div className="mb-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={goToPreviousMonth}
          className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
        </button>
        <p className="w-40 text-center text-sm font-semibold text-rich-black">
          {MONTH_NAMES[viewMonth - 1]} {viewYear}
        </p>
        <button
          type="button"
          onClick={goToNextMonth}
          className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-stone">Loading budgets…</p>
      ) : budgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
          <p className="text-sm text-stone">No budgets set for this month yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget._id}
              budget={budget}
              onEdit={openEditModal}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      {modalMode && (
        <Modal title={modalMode === "add" ? "Add budget" : "Edit budget"} onClose={closeModal}>
          <BudgetForm
            initialValues={editingBudget}
            categories={categories}
            defaultMonth={viewMonth}
            defaultYear={viewYear}
            onSubmit={modalMode === "add" ? handleCreate : handleUpdate}
            onCancel={closeModal}
            submitLabel={modalMode === "add" ? "Add budget" : "Save changes"}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete budget"
          message={`Delete the ${pendingDelete.category.name} budget for ${MONTH_NAMES[pendingDelete.month - 1]} ${pendingDelete.year}?`}
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </AppShell>
  );
}
