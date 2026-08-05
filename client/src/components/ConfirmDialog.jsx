import Modal from "./Modal";

export default function ConfirmDialog({
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="mb-6 text-sm text-stone">{message}</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-pistachio/70 py-2.5 text-sm font-semibold text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
            danger
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-caribbean-green text-rich-black hover:bg-mountain-meadow"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
