import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, TrendingUp, TrendingDown, ArrowRightLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AppShell from "../components/AppShell";
import StatCard from "../components/dashboard/StatCard";
import NetWorthChart from "../components/dashboard/NetWorthChart";
import CashFlowChart from "../components/dashboard/CashFlowChart";
import CategoryBreakdownChart from "../components/dashboard/CategoryBreakdownChart";
import MonthlyCheckIn from "../components/dashboard/MonthlyCheckIn";
import OverspendAlerts from "../components/dashboard/OverspendAlerts";
import BudgetCard from "../components/budgets/BudgetCard";
import * as dashboardApi from "../api/dashboard";
import * as budgetsApi from "../api/budgets";
import { formatCurrency } from "../utils/currency";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const now = new Date();

export default function Dashboard() {
  const { user } = useAuth();
  const [months, setMonths] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [history, breakdown, budgetsData] = await Promise.all([
          dashboardApi.getNetWorthHistory({ months: 6 }),
          dashboardApi.getCategoryBreakdown(),
          budgetsApi.listBudgets({ month: now.getMonth() + 1, year: now.getFullYear() }),
        ]);
        setMonths(history.months);
        setCategoryBreakdown(breakdown.categories);
        setBudgets(budgetsData);
      } catch (err) {
        setError(err.response?.data?.error || "Couldn't load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const latest = months[months.length - 1];
  const topBudgets = [...budgets]
    .sort((a, b) => {
      const ratioA = a.monthlyLimit > 0 ? a.spent / a.monthlyLimit : 0;
      const ratioB = b.monthlyLimit > 0 ? b.spent / b.monthlyLimit : 0;
      return ratioB - ratioA;
    })
    .slice(0, 5);

  return (
    <AppShell>
      <div className="rounded-2xl border border-pistachio/50 bg-white p-8">
        <p className="text-sm font-semibold text-bangladesh-green">{today}</p>
        <h1 className="mt-1 text-2xl font-bold text-rich-black tracking-tight">
          {greeting()}, {user?.name?.split(" ")[0]}
        </h1>
      </div>

      <MonthlyCheckIn />

      {error && (
        <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-stone">Loading dashboard…</p>
      ) : (
        <>
          <div className="mt-6">
            <OverspendAlerts budgets={budgets} />
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard
              label="Net worth"
              value={formatCurrency(latest?.netWorth ?? 0)}
              icon={Wallet}
              tone="neutral"
            />
            <StatCard
              label="This month's income"
              value={formatCurrency(latest?.income ?? 0)}
              icon={TrendingUp}
              tone="good"
            />
            <StatCard
              label="This month's expense"
              value={formatCurrency(latest?.expense ?? 0)}
              icon={TrendingDown}
              tone="bad"
            />
            <StatCard
              label="Net cash flow"
              value={formatCurrency(latest?.netCashFlow ?? 0)}
              icon={ArrowRightLeft}
              tone={latest?.netCashFlow >= 0 ? "good" : "bad"}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <NetWorthChart months={months} />
            <CashFlowChart months={months} />
          </div>

          <div className="mt-6">
            <CategoryBreakdownChart categories={categoryBreakdown} />
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight text-rich-black">Budget vs. actual</h2>
              <Link
                to="/budgets"
                className="text-sm font-medium text-bangladesh-green hover:underline"
              >
                View all budgets →
              </Link>
            </div>

            {topBudgets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-pistachio bg-white p-8 text-center">
                <p className="text-sm text-stone">No budgets set for this month yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topBudgets.map((budget) => (
                  <BudgetCard key={budget._id} budget={budget} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}
