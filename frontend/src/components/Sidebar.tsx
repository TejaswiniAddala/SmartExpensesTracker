import { BoltIcon, ChartBarIcon, Cog6ToothIcon, CurrencyDollarIcon, HomeIcon, InboxIcon, SparklesIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const links = [
  { name: "Dashboard", to: "/dashboard", icon: <HomeIcon className="h-5 w-5" /> },
  { name: "Income", to: "/income", icon: <CurrencyDollarIcon className="h-5 w-5" /> },
  { name: "Expenses", to: "/expenses", icon: <InboxIcon className="h-5 w-5" /> },
  { name: "Budget", to: "/budget", icon: <SparklesIcon className="h-5 w-5" /> },
  { name: "Reports", to: "/reports", icon: <ChartBarIcon className="h-5 w-5" /> },
  { name: "AI Assistant", to: "/ai", icon: <BoltIcon className="h-5 w-5" /> },
  { name: "Profile", to: "/profile", icon: <UserCircleIcon className="h-5 w-5" /> }
];

const Sidebar: React.FC = () => {
  const { user } = useAuth();

  return (
    <aside className="hidden xl:block w-80 p-6 bg-slate-950/70 border-r border-white/10 backdrop-blur-xl">
      <div className="mb-8">
        <div className="mb-4 text-sm uppercase tracking-[0.3em] text-slate-500">Smart Expense</div>
        <h2 className="text-2xl font-semibold text-white">Finance HQ</h2>
        <p className="mt-2 text-slate-400">Track smarter, spend better, save more.</p>
      </div>
      <nav className="space-y-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${isActive ? "bg-primary text-white" : "text-slate-300 hover:bg-white/5"}`
            }
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
        {user?.role === "admin" && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${isActive ? "bg-primary text-white" : "text-slate-300 hover:bg-white/5"}`
            }
          >
            <Cog6ToothIcon className="h-5 w-5" /> Admin
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
