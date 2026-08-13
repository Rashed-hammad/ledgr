import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-rich-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex max-h-[90vh] w-full max-w-sm flex-col rounded-2xl border border-pistachio/50 bg-white shadow-[0_1px_2px_rgba(2,27,26,0.04),0_12px_32px_-12px_rgba(2,27,26,0.12)]">
        <div className="flex shrink-0 items-center justify-between border-b border-pistachio/30 px-6 py-5">
          <h2 className="text-lg font-bold tracking-tight text-rich-black">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}
