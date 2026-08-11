import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

export default function MoreSheet({ items, onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="md:hidden">
      <div
        className={`fixed inset-0 z-30 bg-rich-black/40 backdrop-blur-sm transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed inset-x-0 bottom-0 z-30 rounded-t-2xl border-t border-pistachio/50 bg-white p-4 pb-6 shadow-[0_-12px_32px_-12px_rgba(2,27,26,0.2)] transition-transform duration-200 ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-pistachio/60" />
        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-stone">More</p>
        <div className="space-y-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-caribbean-green/15 text-bangladesh-green"
                    : "text-stone hover:bg-anti-flash-white hover:text-rich-black"
                }`
              }
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}
