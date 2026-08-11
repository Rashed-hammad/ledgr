import { Pencil, Trash2 } from "lucide-react";

export default function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-pistachio/50 bg-white p-4">
      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-rich-black">{category.name}</p>

      {category.isDefault ? (
        <span className="rounded-full bg-anti-flash-white px-2.5 py-1 text-xs font-medium text-stone">
          Default
        </span>
      ) : (
        (onEdit || onDelete) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(category)}
                title="Edit"
                className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-rich-black"
              >
                <Pencil className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(category)}
                title="Delete"
                className="rounded-lg p-2 text-stone transition hover:bg-anti-flash-white hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}
