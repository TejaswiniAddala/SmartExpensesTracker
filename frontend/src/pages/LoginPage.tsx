import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaEye, FaEyeSlash, FaGithub, FaGoogle, FaMoon, FaSun } from "react-icons/fa";
import api from "../api/apiClient";
import { useAuth } from "../hooks/useAuth";

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("set-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("set-theme", theme);
  }, [theme]);

  const cardBackground = useMemo(
    () => (theme === "dark" ? "bg-slate-950/90 text-white" : "bg-white text-slate-950"),
    [theme]
  );

  const handleThemeToggle = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const validateForm = () => {
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!isValidEmail(email)) {
      errors.email = "Invalid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", { email, password });
      await login(data.token);
      setSuccessMessage("✅ Welcome back! Login successful.");
      window.setTimeout(() => navigate("/dashboard"), 700);
    } catch (err: any) {
      setServerError(err.response?.data?.message || "Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`${theme === "dark" ? "bg-[#0f172a] text-white" : "bg-slate-100 text-slate-950"} min-h-screen px-4 py-10 sm:px-6 lg:px-10`}>
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.08fr_0.92fr] xl:gap-12">
        <motion.section
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-[0_35px_80px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:p-10 lg:p-12"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-4 py-2 text-sm text-sky-200 ring-1 ring-sky-400/20">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                Fintech grade security
              </div>
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Smart Expense Tracker</h1>
              <p className="mt-4 max-w-xl text-slate-300 sm:text-lg">Track Smarter. Spend Better. Save More.</p>
            </div>
            <button
              type="button"
              onClick={handleThemeToggle}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-800/80 text-slate-200 transition hover:bg-slate-700"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <FaSun className="h-5 w-5" /> : <FaMoon className="h-5 w-5" />}
            </button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-700/80 bg-slate-900/70 p-6 text-white shadow-lg shadow-slate-950/20">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-300">Expense tracking</p>
              <p className="mt-4 text-sm text-slate-300">Visualize your spending and keep every transaction in one secure place.</p>
            </div>
            <div className="rounded-3xl border border-slate-700/80 bg-slate-900/70 p-6 text-white shadow-lg shadow-slate-950/20">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-300">Budget alerts</p>
              <p className="mt-4 text-sm text-slate-300">Stay ahead of overspending with smart alerts and category-based tracking.</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              "Track Income & Expenses",
              "Monthly Financial Reports",
              "Budget Alerts",
              "AI Spending Suggestions",
              "Expense Analytics",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-3xl border border-slate-700/80 bg-slate-900/70 p-4 text-slate-200 shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
                <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300">✓</span>
                <p className="text-sm leading-6">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[2rem] border border-slate-700/80 bg-gradient-to-br from-slate-900/90 via-slate-800/70 to-slate-900/90 p-6 shadow-inner shadow-slate-950/20">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-950/80 p-4">
                <div className="h-2.5 w-24 rounded-full bg-sky-500/70" />
                <div className="mt-4 h-24 rounded-3xl bg-slate-800" />
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-4">
                <div className="h-2.5 w-20 rounded-full bg-sky-400/70" />
                <div className="mt-4 h-24 rounded-3xl bg-slate-800" />
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400">Premium finance dashboard visuals with charts, savings, and insights.</p>
          </div>
        </motion.section>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className={`overflow-hidden rounded-[2rem] border border-white/10 p-8 shadow-[0_45px_90px_rgba(15,23,42,0.22)] backdrop-blur-xl ${cardBackground}`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400/90">Welcome Back 👋</p>
              <h2 className="mt-3 text-3xl font-semibold">Login to continue managing your finances.</h2>
            </div>
            <div className="hidden rounded-3xl bg-slate-800/80 px-4 py-3 text-sm text-slate-300 sm:block">
              Secure login with JWT authentication
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4">
              <label className="block text-sm font-medium text-slate-300">Email Address</label>
              <input
                autoFocus
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/90 px-4 py-4 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
              />
              {fieldErrors.email ? <p className="text-sm text-rose-400">{fieldErrors.email}</p> : null}
            </div>

            <div className="grid gap-3">
              <div className="flex items-center justify-between text-sm font-medium text-slate-300">
                <span>Password</span>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-sky-400 transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/90 px-4 py-4 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
              />
              {fieldErrors.password ? <p className="text-sm text-rose-400">{fieldErrors.password}</p> : null}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-sky-500 focus:ring-sky-400"
                />
                Remember Me
              </label>
              <Link to="/forgot-password" className="text-sm text-sky-400 transition hover:text-white">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  Logging In...
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                </span>
              ) : (
                "Login"
              )}
            </button>

            <AnimatePresence>
              {serverError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-3xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                >
                  {serverError}
                </motion.div>
              )}
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                >
                  {successMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <div className="mt-8 flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-slate-500">
            <span className="h-px flex-1 bg-slate-700/50" />
            OR CONTINUE WITH
            <span className="h-px flex-1 bg-slate-700/50" />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-3 rounded-3xl border border-slate-700/90 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 transition hover:border-sky-400 hover:text-white"
            >
              <FaGoogle className="h-4 w-4 text-red-500" /> Google
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-3 rounded-3xl border border-slate-700/90 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 transition hover:border-sky-400 hover:text-white"
            >
              <FaGithub className="h-4 w-4" /> GitHub
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-slate-400">
            Don't have an account? <Link to="/register" className="font-semibold text-sky-300 hover:text-white">Create Account</Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
};

export default LoginPage;
