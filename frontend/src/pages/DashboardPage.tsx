import { ArrowTrendingUpIcon, BanknotesIcon, ChartBarIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { Area, AreaChart, Bar, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useState } from "react";
import api from "../api/apiClient";
import PanelCard from "../components/PanelCard";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { IBudgetStatus, INotification } from "../types";

const sampleExpenses = [
  { name: "Food", value: 4200 },
  { name: "Travel", value: 1900 },
  { name: "Shopping", value: 2400 },
  { name: "Bills", value: 1600 },
  { name: "Entertainment", value: 1000 }
];

const trendData = [
  { month: "Jan", income: 5200, expense: 3100 },
  { month: "Feb", income: 6200, expense: 3600 },
  { month: "Mar", income: 7200, expense: 4100 },
  { month: "Apr", income: 7600, expense: 4400 },
  { month: "May", income: 8200, expense: 3900 },
  { month: "Jun", income: 9000, expense: 4600 }
];

const savingsData = [
  { month: "Jan", savings: 2100 },
  { month: "Feb", savings: 2600 },
  { month: "Mar", savings: 3100 },
  { month: "Apr", savings: 3200 },
  { month: "May", savings: 4300 },
  { month: "Jun", savings: 5200 }
];

const DashboardPage = () => {
  const [summary, setSummary] = useState({ balance: 0, income: 0, expense: 0, savings: 0 });
  const [budgetStatus, setBudgetStatus] = useState<IBudgetStatus | null>(null);
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const { data } = await api.get("/reports");
        setSummary({
          balance: data.income - data.expense,
          income: data.income,
          expense: data.expense,
          savings: data.savings
        });
      } catch {
        // silent fallback
      }
    };

    const loadBudgetStatus = async () => {
      try {
        const { data } = await api.get("/budget/status");
        setBudgetStatus(data);
        if (data.status === "WARNING") {
          setStatusMessage(`⚠️ Your spending is nearing the budget limit. You have spent ₹${data.expenses} out of ₹${data.budget}.`);
        } else if (data.status === "EXCEEDED") {
          setStatusMessage(`🚨 Budget exceeded by ₹${Math.max(0, data.expenses - data.budget)} this month.`);
        } else {
          setStatusMessage("");
        }
      } catch {
        // ignore
      }
    };

    const loadNotifications = async () => {
      try {
        const { data } = await api.get("/notifications");
        setNotifications(data.notifications || []);
      } catch {
        // ignore notification load errors
      }
    };

    loadSummary();
    loadBudgetStatus();
    loadNotifications();
  }, []);

  const progressColor = (usage: number) => {
    if (usage >= 100) return "bg-red-500";
    if (usage >= 90) return "bg-orange-500";
    if (usage >= 70) return "bg-yellow-400";
    return "bg-emerald-500";
  };

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          {statusMessage && (
            <div className={`rounded-[2rem] border border-white/10 p-6 text-white ${budgetStatus?.status === "EXCEEDED" ? "bg-rose-500/10" : "bg-yellow-500/10"}`}>
              <p className="text-lg font-semibold">{statusMessage}</p>
            </div>
          )}

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <PanelCard
              title="Total Balance"
              value={`₹${summary.balance.toLocaleString()}`}
              description="Net balance after all transactions."
              icon={<ShieldCheckIcon />}
            />
            <PanelCard
              title="Total Income"
              value={`₹${summary.income.toLocaleString()}`}
              description="Income recorded this month."
              icon={<BanknotesIcon />}
              accent="bg-slate-900"
            />
            <PanelCard
              title="Total Expense"
              value={`₹${summary.expense.toLocaleString()}`}
              description="Expense recorded this month."
              icon={<ArrowTrendingUpIcon />}
              accent="bg-slate-900"
            />
            <PanelCard
              title="Total Savings"
              value={`₹${summary.savings.toLocaleString()}`}
              description="Projected savings after current expenses."
              icon={<ChartBarIcon />}
              accent="bg-slate-900"
            />
          </div>

          <section className="mt-10 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Budget Status</p>
                <h2 className="mt-2 text-2xl font-semibold">Monthly budget health</h2>
              </div>
              <div className="rounded-3xl bg-slate-900 px-4 py-2 text-sm text-slate-300">
                {budgetStatus ? `${budgetStatus.usagePercentage}% used` : "Loading..."}
              </div>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
                <p className="text-sm text-slate-400">Monthly Budget</p>
                <p className="mt-3 text-3xl font-semibold">₹{budgetStatus?.budget.toLocaleString() || 0}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
                <p className="text-sm text-slate-400">Total Expenses</p>
                <p className="mt-3 text-3xl font-semibold text-rose-400">₹{budgetStatus?.expenses.toLocaleString() || 0}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
                <p className="text-sm text-slate-400">Remaining Budget</p>
                <p className="mt-3 text-3xl font-semibold text-emerald-400">₹{budgetStatus?.remaining.toLocaleString() || 0}</p>
              </div>
            </div>
            <div className="mt-6 rounded-3xl bg-slate-900/80 p-4">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>Budget used</span>
                <span>{budgetStatus?.usagePercentage || 0}%</span>
              </div>
              <div className="mt-3 h-3 rounded-full bg-white/10">
                <div className={`h-3 rounded-full ${progressColor(budgetStatus?.usagePercentage || 0)}`} style={{ width: `${Math.min(100, budgetStatus?.usagePercentage || 0)}%` }} />
              </div>
            </div>
          </section>

          <section className="mt-4 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Notifications</p>
                <h2 className="mt-2 text-2xl font-semibold">Budget alert panel</h2>
              </div>
              <span className="rounded-full bg-primary/20 px-3 py-2 text-sm text-primary">{notifications.filter((item) => !item.isRead).length} unread</span>
            </div>
            <div className="mt-6 space-y-4">
              {notifications.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 text-slate-400">
                  No notifications yet. Add an expense or set your budget to start receiving alerts.
                </div>
              ) : (
                notifications.slice(0, 6).map((notification) => (
                  <div key={notification._id} className={`rounded-3xl border p-4 ${notification.isRead ? "border-white/10 bg-slate-900/80" : "border-primary bg-slate-900/90"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">{notification.title}</p>
                        <p className="mt-1 text-sm text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs ${notification.type === "EXCEEDED" ? "bg-rose-500/20 text-rose-300" : notification.type === "CRITICAL" ? "bg-orange-500/20 text-orange-300" : "bg-yellow-500/20 text-yellow-300"}`}>
                        {notification.type}
                      </span>
                    </div>
                    <p className="mt-4 text-slate-300">{notification.message}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          {budgetStatus?.categoryAlerts.length ? (
            <section className="mt-10 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Category alerts</p>
                  <h2 className="mt-2 text-2xl font-semibold">Budget categories</h2>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {budgetStatus.categoryAlerts.map((item) => (
                  <div key={item.category} className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">{item.category}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs ${item.status === "EXCEEDED" ? "bg-red-500/20 text-red-300" : item.status === "WARNING" ? "bg-yellow-500/20 text-yellow-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-slate-400">Budget ₹{item.budget.toLocaleString()}</p>
                    <p className="text-sm text-slate-300">Spent ₹{item.spent.toLocaleString()}</p>
                    <p className="mt-3 text-sm text-slate-300">Remaining ₹{item.remaining.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <div className="mt-10 grid gap-6 xl:grid-cols-[2fr_1fr]">
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Expense distribution</p>
                  <h2 className="mt-3 text-2xl font-semibold">Category breakdown</h2>
                </div>
              </div>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sampleExpenses} dataKey="value" nameKey="name" innerRadius={60} outerRadius={110} fill="#0EA5E9" stroke="transparent">
                      {sampleExpenses.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={["#2563EB", "#0EA5E9", "#38BDF8", "#0EA5E9", "#3B82F6"][index % 5]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `₹${value}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <h2 className="text-2xl font-semibold">Monthly trend</h2>
              <p className="mt-2 text-slate-400">Income vs Expense across the first half of year.</p>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid stroke="#334155" strokeDasharray="4 4" />
                    <XAxis dataKey="month" stroke="#94A3B8" />
                    <YAxis stroke="#94A3B8" />
                    <Tooltip formatter={(value: number) => `₹${value}`} />
                    <Line type="monotone" dataKey="income" stroke="#0EA5E9" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="expense" stroke="#F59E0B" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="mt-10 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
            <h2 className="text-2xl font-semibold">Savings growth</h2>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={savingsData}>
                  <defs>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#334155" strokeDasharray="4 4" />
                  <XAxis dataKey="month" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip formatter={(value: number) => `₹${value}`} />
                  <Area type="monotone" dataKey="savings" stroke="#22C55E" fillOpacity={1} fill="url(#colorSavings)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
