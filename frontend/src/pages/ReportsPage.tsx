import { useEffect, useState } from "react";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { IMonthlyReport } from "../types";

const ReportsPage = () => {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState({ month: today.getMonth() + 1, year: today.getFullYear() });
  const [report, setReport] = useState<IMonthlyReport | null>(null);
  const [history, setHistory] = useState<{ reports: IMonthlyReport[]; page: number; pages: number; total: number }>({ reports: [], page: 1, pages: 1, total: 0 });

  const loadReport = async (month = selectedMonth.month, year = selectedMonth.year) => {
    try {
      const { data } = await api.get<IMonthlyReport>("/reports", { params: { month, year } });
      setReport(data);
      setSelectedMonth({ month: data.month, year: data.year });
    } catch {
      setReport(null);
    }
  };

  const loadHistory = async (page = 1) => {
    try {
      const { data } = await api.get("/reports/history", { params: { page, limit: 6 } });
      setHistory(data);
    } catch {
      setHistory({ reports: [], page: 1, pages: 1, total: 0 });
    }
  };

  useEffect(() => {
    loadReport();
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadPdf = async () => {
    if (!report) return;
    const response = await api.get(`/reports/pdf`, {
      responseType: "blob",
      params: { month: report.month, year: report.year }
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `monthly-report-${report.monthLabel.replace(/\s+/g, "-")}.pdf`;
    link.click();
  };

  const selectMonth = (month: number, year: number) => {
    setSelectedMonth({ month, year });
    loadReport(month, year);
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
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Reports</p>
                <h2 className="text-3xl font-semibold">Monthly financial summary</h2>
                <p className="mt-2 text-slate-400">Review your current month and explore historical reports from previous periods.</p>
              </div>
              <button onClick={downloadPdf} className="inline-flex items-center gap-2 rounded-3xl bg-primary px-5 py-3 text-white transition hover:bg-blue-500">
                <ArrowDownTrayIcon className="h-5 w-5" /> Download PDF
              </button>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                { label: "Selected Month", value: report?.monthLabel || "Loading..." },
                { label: "Income", value: report ? `₹${report.totalIncome.toLocaleString()}` : "—" },
                { label: "Expenses", value: report ? `₹${report.totalExpense.toLocaleString()}` : "—" }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{item.label}</p>
                  <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {[
                { label: "Savings", value: report ? `₹${report.totalSavings.toLocaleString()}` : "—" },
                { label: "Budget Used", value: report ? `₹${report.budgetUsed.toLocaleString()}` : "—" },
                { label: "Status", value: report?.status || "—" }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{item.label}</p>
                  <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-3xl border border-white/10 bg-slate-900/80 p-6 text-slate-300">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Insights</p>
              <div className="mt-4 space-y-3">
                {report?.aiInsights.length ? (
                  report.aiInsights.map((insight, index) => (
                    <p key={index} className="rounded-2xl bg-slate-950/80 p-4 text-sm text-slate-200">
                      {insight}
                    </p>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">AI insights will appear after your report generates.</p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">History</p>
                <h2 className="text-3xl font-semibold">Monthly report history</h2>
              </div>
              <button onClick={() => loadHistory(1)} className="rounded-3xl bg-slate-900/80 px-5 py-3 text-sm text-slate-200 transition hover:bg-slate-800">
                Refresh history
              </button>
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
                <thead className="bg-slate-950/80 text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Month</th>
                    <th className="px-6 py-4">Income</th>
                    <th className="px-6 py-4">Expense</th>
                    <th className="px-6 py-4">Savings</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {history.reports.length ? (
                    history.reports.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-900/90">
                        <td className="px-6 py-4">{item.monthLabel}</td>
                        <td className="px-6 py-4">₹{item.totalIncome.toLocaleString()}</td>
                        <td className="px-6 py-4">₹{item.totalExpense.toLocaleString()}</td>
                        <td className="px-6 py-4">₹{item.totalSavings.toLocaleString()}</td>
                        <td className="px-6 py-4">{item.status}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => selectMonth(item.month, item.year)}
                            className="rounded-2xl bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                        No report history available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">Page {history.page} of {history.pages} · {history.total} records</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => history.page > 1 && loadHistory(history.page - 1)}
                  disabled={history.page <= 1}
                  className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => history.page < history.pages && loadHistory(history.page + 1)}
                  disabled={history.page >= history.pages}
                  className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ReportsPage;
