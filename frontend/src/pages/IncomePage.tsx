import { FormEvent, useEffect, useState } from "react";
import { PlusIcon, PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { IIncome } from "../types";

const categories = ["Salary", "Freelancing", "Business", "Investments", "Other"];

const IncomePage = () => {
  const [incomes, setIncomes] = useState<IIncome[]>([]);
  const [form, setForm] = useState({ title: "", amount: "", category: "Salary", date: "", notes: "" });
  const [editId, setEditId] = useState<string | null>(null);

  const loadData = async () => {
    const { data } = await api.get("/income");
    setIncomes(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = { title: form.title, amount: Number(form.amount), category: form.category, date: form.date, notes: form.notes };
    if (editId) {
      await api.put(`/income/${editId}`, payload);
      setEditId(null);
    } else {
      await api.post("/income", payload);
    }
    setForm({ title: "", amount: "", category: "Salary", date: "", notes: "" });
    loadData();
  };

  const handleEdit = (income: IIncome) => {
    setForm({ title: income.title, amount: income.amount.toString(), category: income.category, date: income.date.slice(0, 10), notes: income.notes || "" });
    setEditId(income._id);
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/income/${id}`);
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
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Income manager</p>
                  <h2 className="mt-2 text-2xl font-semibold">Add new income</h2>
                </div>
                <PlusIcon className="h-7 w-7 text-primary" />
              </div>
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" required />
                <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} type="number" placeholder="Amount" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" required />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3">
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </select>
                <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} type="date" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" required />
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" rows={4} />
                <button type="submit" className="w-full rounded-3xl bg-primary px-5 py-3 text-white transition hover:bg-blue-500">
                  {editId ? "Update Income" : "Add Income"}
                </button>
              </form>
            </section>
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Recent income</p>
              <h2 className="mt-2 text-2xl font-semibold">Transactions</h2>
              <div className="mt-6 space-y-4">
                {incomes.slice(0, 6).map((income) => (
                  <div key={income._id} className="rounded-3xl border border-white/5 bg-slate-900/80 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">{income.title}</p>
                        <p className="text-sm text-slate-400">{new Date(income.date).toLocaleDateString()} • {income.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-emerald-400">₹{income.amount}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-slate-400">
                      <button type="button" onClick={() => handleEdit(income)} className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1 text-sm hover:bg-slate-800">
                        <PencilSquareIcon className="h-4 w-4" /> Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(income._id)} className="inline-flex items-center gap-2 rounded-full border border-rose-500 px-3 py-1 text-sm text-rose-300 hover:bg-rose-500/10">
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

export default IncomePage;
