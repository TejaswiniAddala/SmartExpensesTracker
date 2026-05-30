import { FormEvent, useEffect, useState } from "react";
import { PlusIcon, PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { IExpense } from "../types";

const categories = ["Food", "Travel", "Shopping", "Entertainment", "Bills", "Healthcare", "Education", "Rent", "Other"];

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", date: "", notes: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<string[]>([]);

  const loadData = async () => {
    const { data } = await api.get("/expenses");
    setExpenses(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = { title: form.title || form.category, amount: Number(form.amount), category: form.category, date: form.date, notes: form.notes };
    if (editId) {
      await api.put(`/expenses/${editId}`, payload);
      setEditId(null);
    } else {
      const { data } = await api.post("/expenses", payload);
      if (data.alerts?.length) {
        const messages = data.alerts.map((alert: any) => `${alert.title}: ${alert.message}`);
        setToasts(messages);
        setTimeout(() => setToasts([]), 7000);
      }
    }
    setForm({ title: "", amount: "", category: "Food", date: "", notes: "" });
    loadData();
  };

  const handleEdit = (expense: IExpense) => {
    setForm({ title: expense.title, amount: expense.amount.toString(), category: expense.category, date: expense.date.slice(0, 10), notes: expense.notes || "" });
    setEditId(expense._id);
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/expenses/${id}`);
    loadData();
  };

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Expense manager</p>
                  <h2 className="mt-2 text-2xl font-semibold">Track new expense</h2>
                </div>
                <PlusIcon className="h-7 w-7 text-primary" />
              </div>
              {toasts.length > 0 && (
                <div className="mt-5 space-y-3">
                  {toasts.map((toast, index) => (
                    <div key={index} className="rounded-3xl bg-amber-500/10 p-4 text-amber-100 ring-1 ring-amber-500/20">
                      {toast}
                    </div>
                  ))}
                </div>
              )}
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} type="number" placeholder="Amount" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" required />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3">
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </select>
                <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} type="date" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" required />
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" rows={4} />
                <button type="submit" className="w-full rounded-3xl bg-primary px-5 py-3 text-white transition hover:bg-blue-500">
                  {editId ? "Update Expense" : "Add Expense"}
                </button>
              </form>
            </section>
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Recent expenses</p>
              <h2 className="mt-2 text-2xl font-semibold">Expense history</h2>
              <div className="mt-6 space-y-4">
                {expenses.slice(0, 6).map((expense) => (
                  <div key={expense._id} className="rounded-3xl border border-white/5 bg-slate-900/80 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">{expense.title}</p>
                        <p className="text-sm text-slate-400">{new Date(expense.date).toLocaleDateString()} • {expense.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-rose-400">-₹{expense.amount}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-slate-400">
                      <button type="button" onClick={() => handleEdit(expense)} className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1 text-sm hover:bg-slate-800">
                        <PencilSquareIcon className="h-4 w-4" /> Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(expense._id)} className="inline-flex items-center gap-2 rounded-full border border-rose-500 px-3 py-1 text-sm text-rose-300 hover:bg-rose-500/10">
                        <TrashIcon className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ExpensesPage;
