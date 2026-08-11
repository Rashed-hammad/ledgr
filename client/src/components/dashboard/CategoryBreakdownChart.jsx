import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "../../utils/currency";

const CATEGORY_COLORS = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300"];
const OTHER_COLOR = "#707d7d";
const MAX_SLOTS = 6;

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-pistachio/50 bg-white px-3 py-2 shadow-[0_12px_32px_-12px_rgba(2,27,26,0.2)]">
      <p className="text-sm font-bold text-rich-black">{formatCurrency(point.total)}</p>
      <p className="text-xs text-stone">{point.name}</p>
    </div>
  );
}

export default function CategoryBreakdownChart({ categories }) {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-pistachio/50 bg-white p-5">
        <p className="text-sm font-semibold text-rich-black">Spending by category</p>
        <p className="text-xs text-stone">Month to date</p>
        <div className="mt-6 rounded-xl border border-dashed border-pistachio py-8 text-center">
          <p className="text-sm text-stone">No expenses logged yet this month.</p>
        </div>
      </div>
    );
  }

  const top = categories.slice(0, MAX_SLOTS);
  const rest = categories.slice(MAX_SLOTS);
  const data = [...top];
  if (rest.length > 0) {
    data.push({ name: "Other", total: rest.reduce((sum, c) => sum + c.total, 0) });
  }

  const chartHeight = data.length * 44 + 16;

  return (
    <div className="rounded-2xl border border-pistachio/50 bg-white p-5">
      <p className="text-sm font-semibold text-rich-black">Spending by category</p>
      <p className="text-xs text-stone">Month to date</p>
      <div className="mt-4" style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 48, bottom: 0, left: 0 }}
            barCategoryGap={12}
          >
            <CartesianGrid horizontal={false} stroke="#e1e9e7" strokeWidth={1} />
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: "#021b1a", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f1f7f6" }} />
            <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={24}>
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={entry.name === "Other" ? OTHER_COLOR : CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                />
              ))}
              <LabelList
                dataKey="total"
                position="right"
                formatter={(value) => formatCurrency(value)}
                style={{ fill: "#021b1a", fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
