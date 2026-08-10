import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "../../utils/currency";
import { formatMonthLabel } from "../../utils/dates";

const INCOME_COLOR = "#2cc295";
const EXPENSE_COLOR = "#dc2626";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-pistachio/50 bg-white px-3 py-2 shadow-[0_12px_32px_-12px_rgba(2,27,26,0.2)]">
      <p className="text-xs font-semibold text-stone">{formatMonthLabel(point.year, point.month)}</p>
      <p className="text-sm font-bold" style={{ color: INCOME_COLOR }}>
        {formatCurrency(point.income)} <span className="font-normal text-stone">income</span>
      </p>
      <p className="text-sm font-bold" style={{ color: EXPENSE_COLOR }}>
        {formatCurrency(point.expense)} <span className="font-normal text-stone">expense</span>
      </p>
    </div>
  );
}

function renderLegend() {
  return (
    <div className="mt-1 flex items-center justify-center gap-4 text-xs font-medium text-stone">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
        Income
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EXPENSE_COLOR }} />
        Expense
      </span>
    </div>
  );
}

export default function CashFlowChart({ months }) {
  const data = months.map((m) => ({ ...m, label: formatMonthLabel(m.year, m.month) }));

  return (
    <div className="rounded-2xl border border-pistachio/50 bg-white p-5">
      <p className="text-sm font-semibold text-rich-black">Cash flow</p>
      <p className="text-xs text-stone">Income vs. expense per month</p>
      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={4}>
            <CartesianGrid vertical={false} stroke="#e1e9e7" strokeWidth={1} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#707d7d", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "#e1e9e7" }}
            />
            <YAxis
              tick={{ fill: "#707d7d", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(v) => formatCompactCurrency(v)}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f1f7f6" }} />
            <Legend content={renderLegend} />
            <Bar dataKey="income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={24} />
            <Bar dataKey="expense" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
