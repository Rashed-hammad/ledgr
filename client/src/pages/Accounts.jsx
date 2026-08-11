import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import AppShell from "../components/AppShell";
import Modal from "../components/Modal";
import AccountForm from "../components/accounts/AccountForm";
import AccountCard from "../components/accounts/AccountCard";
import * as accountsApi from "../api/accounts";
import { formatCurrency } from "../utils/currency";

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingAccount, setEditingAccount] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  async function loadAccounts() {
    setLoading(true);
    setError("");
    try {
      const data = await accountsApi.listAccounts({ includeArchived: true });
      setAccounts(data);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load accounts");
    } finally {
      setLoading(false);
    }
  }

  const activeAccounts = accounts.filter((a) => !a.archived);
  const archivedAccounts = accounts.filter((a) => a.archived);
  const totalBalance = activeAccounts.reduce((sum, a) => sum + a.balance, 0);

  function openAddModal() {
    setEditingAccount(null);
    setModalMode("add");
  }

  function openEditModal(account) {
    setEditingAccount(account);
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setEditingAccount(null);
  }

  async function handleCreate(values) {
    const account = await accountsApi.createAccount(values);
    setAccounts((prev) => [...prev, account]);
    closeModal();
  }

  async function handleUpdate(values) {
    const account = await accountsApi.updateAccount(editingAccount._id, values);
    setAccounts((prev) => prev.map((a) => (a._id === account._id ? account : a)));
    closeModal();
  }

  async function handleArchive(account) {
    const updated = await accountsApi.archiveAccount(account._id);
    setAccounts((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
  }

  async function handleUnarchive(account) {
    const updated = await accountsApi.unarchiveAccount(account._id);
    setAccounts((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rich-black">Accounts</h1>
          <p className="mt-1 text-sm text-stone">Where your money sits, all in one place.</p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          aria-label="Add account"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-caribbean-green p-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow md:px-4 md:py-2.5"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span className="hidden md:inline">Add account</span>
        </button>
      </div>

      {!loading && !error && (
        <div className="mb-6 rounded-2xl border border-pistachio/50 bg-white p-6">
          <p className="text-sm font-medium text-stone">Total balance</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-rich-black">
            {formatCurrency(totalBalance)}
          </p>
        </div>
      )}

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-stone">Loading accounts…</p>
      ) : activeAccounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
          <p className="text-sm text-stone">No accounts yet. Add your first one to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeAccounts.map((account) => (
            <AccountCard
              key={account._id}
              account={account}
              onEdit={openEditModal}
              onArchive={handleArchive}
              onUnarchive={handleUnarchive}
            />
          ))}
        </div>
      )}

      {archivedAccounts.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="text-sm font-semibold text-stone transition hover:text-rich-black"
          >
            {showArchived ? "Hide" : "Show"} archived ({archivedAccounts.length})
          </button>

          {showArchived && (
            <div className="mt-3 space-y-3">
              {archivedAccounts.map((account) => (
                <AccountCard
                  key={account._id}
                  account={account}
                  onEdit={openEditModal}
                  onArchive={handleArchive}
                  onUnarchive={handleUnarchive}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {modalMode && (
        <Modal title={modalMode === "add" ? "Add account" : "Edit account"} onClose={closeModal}>
          <AccountForm
            initialValues={editingAccount}
            onSubmit={modalMode === "add" ? handleCreate : handleUpdate}
            onCancel={closeModal}
            submitLabel={modalMode === "add" ? "Add account" : "Save changes"}
          />
        </Modal>
      )}
    </AppShell>
  );
}
