import { Link } from "react-router-dom";
import { ArrowRightIcon, SparklesIcon } from "@heroicons/react/24/outline";

const LandingPage = () => (
  <main className="min-h-screen bg-page text-white px-6 py-10 md:px-10">
    <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <section className="space-y-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-2 text-sm text-sky-300">
          <SparklesIcon className="h-4 w-4" /> AI-powered financial control
        </span>
        <div className="space-y-6">
          <h1 className="text-5xl font-semibold tracking-tight text-white md:text-6xl">Track Smarter. Spend Better. Save More.</h1>
          <p className="max-w-2xl text-slate-300">Smart Expense Tracker helps you manage income, expenses, budgets and reports with premium analytics, AI guidance, and mobile-ready dashboards.</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Link to="/register" className="inline-flex items-center justify-center rounded-3xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500">
            Start Tracking Free
          </Link>
          <Link to="/login" className="inline-flex items-center justify-center rounded-3xl border border-white/10 bg-slate-900 px-6 py-3 text-sm text-slate-200 transition hover:border-slate-300">
            Login to Dashboard <ArrowRightIcon className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>
      <section className="space-y-6 rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-glass backdrop-blur-xl">
        <div className="rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-900/20 p-6">
          <h2 className="text-xl font-semibold text-white">AI Insights</h2>
          <p className="mt-3 text-slate-300">Get dynamic spending suggestions, optimized budgets, and savings highlights from built-in AI.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "Budget Alerts", value: "Real-time" },
            { label: "Expense Trends", value: "Visualized" },
            { label: "Reports", value: "PDF Export" },
            { label: "Secure Auth", value: "JWT + Role" }
          ].map((item) => (
            <div key={item.label} className="rounded-3xl border border-slate-700 bg-slate-900/75 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
              <p className="mt-3 text-xl font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  </main>
);

export default LandingPage;
