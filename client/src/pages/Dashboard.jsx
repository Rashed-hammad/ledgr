import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function initials(name) {
  return (name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-anti-flash-white">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-pistachio/50">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
          <Logo size="sm" />

          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-rich-black text-white text-xs font-bold flex items-center justify-center ring-2 ring-caribbean-green ring-offset-2 ring-offset-white">
              {initials(user?.name) || "?"}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-stone hover:text-rich-black transition"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="rounded-2xl border border-pistachio/50 bg-white p-8">
          <p className="text-sm font-semibold text-bangladesh-green">{today}</p>
          <h1 className="mt-1 text-2xl font-bold text-rich-black tracking-tight">
            {greeting()}, {user?.name?.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-stone">
            Your accounts, transactions, and budgets will show up here next.
          </p>
        </div>
      </main>
    </div>
  );
}
