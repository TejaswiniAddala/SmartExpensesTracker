import { ArrowRightOnRectangleIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import NotificationBell from "./NotificationBell";

const Topbar: React.FC = () => {
  const [dark, setDark] = useState(true);
  const { user, logout } = useAuth();

  const toggleTheme = () => {
    setDark((prev) => !prev);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm text-slate-400">Welcome back,</p>
        <h1 className="text-2xl font-semibold text-white">{user?.name || "Finance Manager"}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <NotificationBell />
        <button onClick={toggleTheme} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
          {dark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          {dark ? "Light" : "Dark"}
        </button>
        <button onClick={logout} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm text-white transition hover:bg-blue-500">
          <ArrowRightOnRectangleIcon className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );
};

export default Topbar;
