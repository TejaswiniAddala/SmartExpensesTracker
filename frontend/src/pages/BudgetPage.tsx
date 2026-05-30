import { FormEvent, useEffect, useState } from "react";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const defaultCategories = ["Food", "Travel", "Shopping", "Bills", "Entertainment", "Healthcare", "Rent", "Education", "Other"];

const BudgetPage = () => {
  const [monthlyBudget, setMonthlyBudget] = useState("0");
  const [categoryBudget, setCategoryBudget] = useState(defaultCategories.map((category) => ({ category, limit: "0" })));
  const [notifyByEmail, setNotifyByEmail] = useState(false);
  const [alert, setAlert] = useState<string | null>(null);

  useEffect(() => {
    const loadBudget = async () => {
      try {
        const { data } = await api.get("/budget");
        setMonthlyBudget(data.monthlyBudget?.toString() || "0");
        setNotifyByEmail(!!data.notifyByEmail);
        setCategoryBudget(defaultCategories.map((category) => {
          const existing = data.categoryBudget?.find((item: any) => item.category === category);
          return { category, limit: existing?.limit?.toString() || "0" };
        }));
      } catch {
        // ignore
      }
    };
    loadBudget();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      monthlyBudget: Number(monthlyBudget),
      categoryBudget: categoryBudget.map((item) => ({ category: item.category, limit: Number(item.limit) })),
      notifyByEmail
    };
    await api.post("/budget", payload);
    setAlert("Budget updated successfully.");
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          <section className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Budget management</p>
                <h2 className="text-3xl font-semibold">Set your monthly and category budgets</h2>
              </div>
            </div>
            {alert && <div className="mt-6 rounded-3xl bg-emerald-500/10 p-4 text-emerald-200">{alert}</div>}
            <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="text-sm text-slate-300">Monthly Budget</span>
                  <input value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} type="number" className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" />
                </label>
                <label className="flex items-center gap-3 rounded-3xl border border-slate-700 bg-slate-900 px-4 py-4">
                  <input type="checkbox" checked={notifyByEmail} onChange={(e) => setNotifyByEmail(e.target.checked)} className="h-5 w-5 rounded border-slate-700 bg-slate-800 text-primary" />
                  <div>
                    <span className="block text-sm font-semibold">Email Alerts</span>
                    <span className="text-sm text-slate-400">Send budget alerts by email.</span>
                  </div>
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categoryBudget.map((item, index) => (
                  <label key={item.category} className="block">
                    <span className="text-sm text-slate-300">{item.category}</span>
                    <input
                      value={item.limit}
                      type="number"
                      onChange={(e) => setCategoryBudget((prev) => prev.map((value, idx) => idx === index ? { ...value, limit: e.target.value } : value))}
                      className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3"
                    />
                  </label>
                ))}
              </div>
              <button type="submit" className="w-full rounded-3xl bg-primary px-5 py-3 text-white transition hover:bg-blue-500 sm:w-auto">Save Budgets</button>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
};

export default BudgetPage;
