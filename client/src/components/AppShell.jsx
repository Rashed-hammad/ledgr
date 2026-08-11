import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  Target,
  Tags,
  Sparkles,
  LogOut,
  MoreHorizontal,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import BudgetAlerts from "./BudgetAlerts";
import MoreSheet from "./MoreSheet";
import * as budgetsApi from "../api/budgets";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/chat", label: "Ask Ledgr", icon: Sparkles },
];

const MOBILE_PRIMARY_PATHS = ["/dashboard", "/transactions", "/chat"];

const now = new Date();

function initials(name) {
  return (name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function navLinkClass({ isActive }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? "bg-caribbean-green/15 text-bangladesh-green"
      : "text-stone hover:bg-anti-flash-white hover:text-rich-black"
  }`;
}

function tabLinkClass({ isActive }) {
  return `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
    isActive ? "text-bangladesh-green" : "text-stone"
  }`;
}

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [budgets, setBudgets] = useState([]);
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryNavItems = NAV_ITEMS.filter((item) => MOBILE_PRIMARY_PATHS.includes(item.to));
  const secondaryNavItems = NAV_ITEMS.filter((item) => !MOBILE_PRIMARY_PATHS.includes(item.to));
  const isSecondaryActive = secondaryNavItems.some((item) => location.pathname.startsWith(item.to));

  useEffect(() => {
    let cancelled = false;
    budgetsApi
      .listBudgets({ month: now.getMonth() + 1, year: now.getFullYear() })
      .then((data) => {
        if (!cancelled) setBudgets(data);
      })
      .catch(() => {
        if (!cancelled) setBudgets([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-anti-flash-white">
      <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-60 md:flex-col md:border-r md:border-pistachio/50 md:bg-white">
        <div className="flex items-center justify-between px-6 py-6">
          <Logo />
          <BudgetAlerts budgets={budgets} />
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navLinkClass}>
              <Icon className="h-5 w-5" strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-pistachio/50 px-3 py-4">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rich-black text-xs font-bold text-white ring-2 ring-caribbean-green ring-offset-2 ring-offset-white">
              {initials(user?.name) || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-rich-black">{user?.name}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs font-medium text-stone transition hover:text-rich-black"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                Log out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-pistachio/50 bg-white/80 px-4 py-3 backdrop-blur md:hidden">
          <Logo size="sm" />
          <div className="flex items-center gap-1">
            <BudgetAlerts budgets={budgets} />
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-stone transition hover:text-rich-black"
            >
              Log out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6 pb-24 md:px-8 md:py-10 md:pb-10">
          {children}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-pistachio/50 bg-white/95 backdrop-blur md:hidden">
          {primaryNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={tabLinkClass}>
              <Icon className="h-5 w-5" strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={tabLinkClass({ isActive: isSecondaryActive })}
          >
            <MoreHorizontal className="h-5 w-5" strokeWidth={1.8} />
            More
          </button>
        </nav>
      </div>

      {moreOpen && <MoreSheet items={secondaryNavItems} onClose={() => setMoreOpen(false)} />}
    </div>
  );
}
