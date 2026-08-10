import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "../../utils/currency";
import { formatMonthLabel } from "../../utils/dates";

const LINE_COLOR = "#2cc295";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-pistachio/50 bg-white px-3 py-2 shadow-[0_12px_32px_-12px_rgba(2,27,26,0.2)]">
      <p className="text-sm font-bold text-rich-black">{formatCurrency(point.netWorth)}</p>
      <p className="text-xs text-stone">{formatMonthLabel(point.year, point.month)}</p>
    </div>
  );
}

export default function NetWorthChart({ months }) {
  const data = months.map((m) => ({ ...m, label: formatMonthLabel(m.year, m.month) }));

  return (
    <div className="rounded-2xl border border-pistachio/50 bg-white p-5">
      <p className="text-sm font-semibold text-rich-black">Net worth</p>
      <p className="text-xs text-stone">Last {months.length} months</p>
      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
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
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#aacbc4", strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="netWorth"
              stroke={LINE_COLOR}
              strokeWidth={2}
              fill={LINE_COLOR}
              fillOpacity={0.1}
              dot={{ r: 4, fill: LINE_COLOR, stroke: "#ffffff", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: LINE_COLOR, stroke: "#ffffff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
