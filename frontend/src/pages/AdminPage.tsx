import { useEffect, useState } from "react";
import { ChartBarIcon, UsersIcon } from "@heroicons/react/24/outline";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const AdminPage = () => {
  const [analytics, setAnalytics] = useState({ usersCount: 0, incomeCount: 0, expenseCount: 0, totalIncome: 0, totalExpense: 0 });

  useEffect(() => {
    const loadAdmin = async () => {
      try {
        const { data } = await api.get("/admin/analytics");
        setAnalytics(data);
      } catch {
        // ignore
      }
    };
    loadAdmin();
  }, []);

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          <section className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Admin console</p>
                <h2 className="text-3xl font-semibold">Platform analytics</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-3xl bg-slate-900/80 px-4 py-3 text-slate-200">
                <UsersIcon className="h-6 w-6 text-primary" /> Admin access
              </div>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[
                { label: "Total Users", value: analytics.usersCount },
                { label: "Income Records", value: analytics.incomeCount },
                { label: "Expense Records", value: analytics.expenseCount },
                { label: "Total Income", value: analytics.totalIncome },
                { label: "Total Expense", value: analytics.totalExpense }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{item.label}</p>
                  <p className="mt-4 text-3xl font-semibold">{item.value.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-slate-300">
                <ChartBarIcon className="h-6 w-6 text-primary" />
                <span>Monitoring system usage, user growth and revenue analytics in one admin dashboard.</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
