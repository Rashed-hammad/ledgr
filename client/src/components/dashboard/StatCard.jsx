const TONE_CLASSES = {
  neutral: "text-rich-black",
  good: "text-bangladesh-green",
  bad: "text-red-600",
};

export default function StatCard({ label, value, icon: Icon, tone = "neutral" }) {
  return (
    <div className="rounded-2xl border border-pistachio/50 bg-white p-5">
      <div className="flex items-center gap-2 text-stone">
        {Icon && <Icon className="h-4 w-4" strokeWidth={1.8} />}
        <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
      </div>
      <p className={`mt-2 text-2xl font-bold tracking-tight ${TONE_CLASSES[tone]}`}>{value}</p>
    </div>
  );
}
