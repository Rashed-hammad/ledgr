import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import AppShell from "../components/AppShell";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import CategoryForm from "../components/categories/CategoryForm";
import CategoryCard from "../components/categories/CategoryCard";
import * as categoriesApi from "../api/categories";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [modalDefaultType, setModalDefaultType] = useState("expense");
  const [editingCategory, setEditingCategory] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    setError("");
    try {
      setCategories(await categoriesApi.listCategories());
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load categories");
    } finally {
      setLoading(false);
    }
  }

  function openAddModal(type) {
    setEditingCategory(null);
    setModalDefaultType(type);
    setModalMode("add");
  }

  function openEditModal(category) {
    setEditingCategory(category);
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setEditingCategory(null);
  }

  async function handleCreate(values) {
    await categoriesApi.createCategory(values);
    closeModal();
    await loadCategories();
  }

  async function handleUpdate(values) {
    await categoriesApi.updateCategory(editingCategory._id, values);
    closeModal();
    await loadCategories();
  }

  async function confirmDelete() {
    setError("");
    try {
      await categoriesApi.deleteCategory(pendingDelete._id);
      setPendingDelete(null);
      await loadCategories();
    } catch (err) {
      setPendingDelete(null);
      setError(err.response?.data?.error || "Couldn't delete category");
    }
  }

  const incomeCategories = categories.filter((c) => c.type === "income");
  const expenseCategories = categories.filter((c) => c.type === "expense");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-rich-black">Categories</h1>
        <p className="mt-1 text-sm text-stone">Organize how income and expenses are grouped.</p>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-stone">Loading categories…</p>
      ) : (
        <>
          <section className="mb-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight text-rich-black">Expense categories</h2>
              <button
                type="button"
                onClick={() => openAddModal("expense")}
                aria-label="Add expense category"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-caribbean-green p-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow md:px-3.5 md:py-2"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                <span className="hidden md:inline">Add</span>
              </button>
            </div>
            {expenseCategories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
                <p className="text-sm text-stone">No expense categories yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {expenseCategories.map((category) => (
                  <CategoryCard
                    key={category._id}
                    category={category}
                    onEdit={openEditModal}
                    onDelete={setPendingDelete}
                  />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight text-rich-black">Income categories</h2>
              <button
                type="button"
                onClick={() => openAddModal("income")}
                aria-label="Add income category"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-caribbean-green p-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow md:px-3.5 md:py-2"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                <span className="hidden md:inline">Add</span>
              </button>
            </div>
            {incomeCategories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
                <p className="text-sm text-stone">No income categories yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {incomeCategories.map((category) => (
                  <CategoryCard
                    key={category._id}
                    category={category}
                    onEdit={openEditModal}
                    onDelete={setPendingDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {modalMode && (
        <Modal title={modalMode === "add" ? "Add category" : "Edit category"} onClose={closeModal}>
          <CategoryForm
            initialValues={editingCategory}
            defaultType={modalDefaultType}
            onSubmit={modalMode === "add" ? handleCreate : handleUpdate}
            onCancel={closeModal}
            submitLabel={modalMode === "add" ? "Add category" : "Save changes"}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete "${pendingDelete.name}"? This can't be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </AppShell>
  );
}
