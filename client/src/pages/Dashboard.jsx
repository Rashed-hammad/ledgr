import { useAuth } from "../context/AuthContext";
import AppShell from "../components/AppShell";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <AppShell>
      <div className="rounded-2xl border border-pistachio/50 bg-white p-8">
        <p className="text-sm font-semibold text-bangladesh-green">{today}</p>
        <h1 className="mt-1 text-2xl font-bold text-rich-black tracking-tight">
          {greeting()}, {user?.name?.split(" ")[0]}
        </h1>
        <p className="mt-2 text-sm text-stone">
          Your accounts, transactions, and budgets will show up here next.
        </p>
      </div>
    </AppShell>
  );
}
