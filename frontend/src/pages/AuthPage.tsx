import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaEye, FaEyeSlash, FaGithub, FaGoogle, FaMoon, FaSun } from "react-icons/fa";
import api from "../api/apiClient";
import { useAuth } from "../hooks/useAuth";

type AuthTab = "login" | "signup";

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);


const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState<AuthTab>(location.pathname === "/register" ? "signup" : "login");
  const [rememberMe, setRememberMe] = useState(true);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginShowPassword, setLoginShowPassword] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [signupShowConfirmPassword, setSignupShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const storedTheme = localStorage.getItem("set-theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("set-theme", theme);
  }, [theme]);

  useEffect(() => {
    setActiveTab(location.pathname === "/register" ? "signup" : "login");
  }, [location.pathname]);

  /* password strength meter removed per request */

  const resetMessages = () => {
    setFieldErrors({});
    setServerMessage(null);
    setSuccessMessage(null);
  };

  const validateLogin = () => {
    const errors: Record<string, string> = {};
    if (!loginEmail.trim()) errors.email = "Email is required.";
    else if (!isValidEmail(loginEmail)) errors.email = "Invalid email address.";
    if (!loginPassword) errors.password = "Password is required.";
    else if (loginPassword.length < 8) errors.password = "Password must be at least 8 characters.";
    return errors;
  };

  const validateSignup = () => {
    const errors: Record<string, string> = {};
    if (!signupName.trim()) errors.name = "Full name is required.";
    if (!signupEmail.trim()) errors.email = "Email is required.";
    else if (!isValidEmail(signupEmail)) errors.email = "Invalid email address.";
    if (!signupPassword) errors.password = "Password is required.";
    else if (signupPassword.length < 8) errors.password = "Password must be at least 8 characters.";
    if (!signupConfirmPassword) errors.confirmPassword = "Please confirm your password.";
    else if (signupPassword !== signupConfirmPassword) errors.confirmPassword = "Passwords do not match.";
    return errors;
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();
    const errors = validateLogin();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", {
        email: loginEmail,
        password: loginPassword,
      });
      await login(data.token);
      setSuccessMessage(`✅ Welcome back, ${data.user?.name || "there"}!`);
      setTimeout(() => navigate("/dashboard"), 900);
    } catch (err: any) {
      setServerMessage("Oops! The email or password doesn't seem correct.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();
    const errors = validateSignup();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        name: signupName,
        email: signupEmail,
        password: signupPassword,
      });
      await login(data.token);
      setSuccessMessage("🎉 Account created successfully.");
      setTimeout(() => navigate("/dashboard"), 900);
    } catch (err: any) {
      setServerMessage(err.response?.data?.message || "Oops! Something went wrong during signup.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[-10%] top-10 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl animate-blob" />
        <span className="absolute right-[-8%] top-32 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl animate-blob" style={{ animationDelay: "2s" }} />
        <span className="absolute left-1/2 top-1/4 h-40 w-40 -translate-x-1/2 rounded-full bg-cyan-400/20 blur-3xl animate-blob" style={{ animationDelay: "4s" }} />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative w-full rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_40px_120px_rgba(15,23,42,0.45)] backdrop-blur-[40px] sm:p-10"
        >
          <div className="absolute -right-16 top-8 hidden h-32 w-32 rounded-full bg-gradient-to-br from-sky-500/20 to-cyan-500/10 blur-3xl md:block" />
          <div className="absolute -left-16 bottom-10 hidden h-28 w-28 rounded-full bg-gradient-to-br from-fuchsia-500/20 to-purple-500/10 blur-3xl md:block" />

          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.35em] text-sky-300">💰 Smart Expense Tracker</p>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Track Smarter. Spend Better. Save More.</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Manage your income, expenses, budgets, savings, and financial goals in one intelligent platform.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
                className="inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-white/10 bg-slate-950/80 text-slate-200 transition hover:bg-slate-800"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <FaSun className="h-5 w-5" /> : <FaMoon className="h-5 w-5" />}
              </button>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-950/85 p-2 shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
              <div className="grid grid-cols-2 rounded-[24px] bg-slate-900/90 p-1">
                {(["login", "signup"] as AuthTab[]).map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab);
                        if (tab === "signup") navigate("/register");
                        else navigate("/login");
                        resetMessages();
                      }}
                      className={`rounded-[24px] px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/20"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {tab === "login" ? "Login" : "Create Account"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 rounded-[32px] border border-white/10 bg-slate-950/90 p-6 shadow-[0_25px_80px_rgba(15,23,42,0.25)]">
              <AnimatePresence mode="wait">
                {activeTab === "login" ? (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="space-y-6"
                  >
                    <form onSubmit={handleLogin} className="space-y-5">
                      <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-300">Email Address</label>
                        <input
                          autoFocus
                          type="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                        />
                        {fieldErrors.email ? <p className="text-sm text-rose-400">{fieldErrors.email}</p> : null}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm font-medium text-slate-300">
                          <span>Password</span>
                          <Link to="/forgot-password" className="text-sky-300 transition hover:text-white">
                            Forgot Password?
                          </Link>
                        </div>
                        <div className="relative">
                          <input
                            type={loginShowPassword ? "text" : "password"}
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 pr-14 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                          />
                          <button
                            type="button"
                            onClick={() => setLoginShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/90 p-3 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            aria-label={loginShowPassword ? "Hide password" : "Show password"}
                          >
                            {loginShowPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                          </button>
                        </div>
                        {fieldErrors.password ? <p className="text-sm text-rose-400">{fieldErrors.password}</p> : null}
                      </div>

                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="inline-flex items-center gap-3 rounded-full bg-slate-900/80 px-4 py-3 text-sm text-slate-300 shadow-inner shadow-slate-950/20">
                          <span className={`inline-flex h-4 w-4 rounded-full ${rememberMe ? "bg-emerald-400" : "bg-slate-700"}`} />
                          Remember Me
                          <button
                            type="button"
                            onClick={() => setRememberMe((prev) => !prev)}
                            className={`ml-3 inline-flex h-6 w-12 items-center rounded-full p-1 transition ${
                              rememberMe ? "bg-emerald-400" : "bg-slate-700"
                            }`}
                            aria-pressed={rememberMe}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                                rememberMe ? "translate-x-6" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            Accessing Dashboard...
                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          </>
                        ) : (
                          "Access My Dashboard"
                        )}
                      </button>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signup"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="space-y-6"
                  >
                    <form onSubmit={handleSignup} className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-3">
                          <label className="block text-sm font-medium text-slate-300">Full Name</label>
                          <input
                            type="text"
                            value={signupName}
                            onChange={(e) => setSignupName(e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                          />
                          {fieldErrors.name ? <p className="text-sm text-rose-400">{fieldErrors.name}</p> : null}
                        </div>
                        <div className="space-y-3">
                          <label className="block text-sm font-medium text-slate-300">Email Address</label>
                          <input
                            type="email"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                          />
                          {fieldErrors.email ? <p className="text-sm text-rose-400">{fieldErrors.email}</p> : null}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm font-medium text-slate-300">
                            <span>Password</span>
                          </div>
                          <div className="relative">
                            <input
                              type={signupShowPassword ? "text" : "password"}
                              value={signupPassword}
                              onChange={(e) => setSignupPassword(e.target.value)}
                              placeholder="Create a password"
                              className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 pr-14 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                            />
                            <button
                              type="button"
                              onClick={() => setSignupShowPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/90 p-3 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                              aria-label={signupShowPassword ? "Hide password" : "Show password"}
                            >
                              {signupShowPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                            </button>
                          </div>
                          {fieldErrors.password ? <p className="text-sm text-rose-400">{fieldErrors.password}</p> : null}
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm font-medium text-slate-300">
                            <span>Confirm Password</span>
                          </div>
                          <div className="relative">
                            <input
                              type={signupShowConfirmPassword ? "text" : "password"}
                              value={signupConfirmPassword}
                              onChange={(e) => setSignupConfirmPassword(e.target.value)}
                              placeholder="Confirm password"
                              className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 px-4 py-4 pr-14 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10"
                            />
                            <button
                              type="button"
                              onClick={() => setSignupShowConfirmPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/90 p-3 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                              aria-label={signupShowConfirmPassword ? "Hide password" : "Show password"}
                            >
                              {signupShowConfirmPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                            </button>
                          </div>
                          {fieldErrors.confirmPassword ? <p className="text-sm text-rose-400">{fieldErrors.confirmPassword}</p> : null}
                        </div>
                      </div>

                      {/* Password strength meter removed */}

                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            Creating your account...
                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          </>
                        ) : (
                          "Create Free Account"
                        )}
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {(serverMessage || successMessage) && (
                <div className={`rounded-3xl border px-4 py-3 text-sm ${successMessage ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200" : "border-rose-500/20 bg-rose-500/10 text-rose-200"}`}>
                  {successMessage || serverMessage}
                </div>
              )}

              {/* Social login buttons removed per user request */}
            </div>

            <div className="grid gap-3 rounded-[28px] border border-white/10 bg-slate-950/90 p-5 text-sm text-slate-300 shadow-[0_25px_60px_rgba(15,23,42,0.2)] sm:grid-cols-2">
              {[
                { icon: "📈", label: "Expense Analytics" },
                { icon: "💰", label: "Budget Management" },
                { icon: "🤖", label: "AI Financial Insights" },
                { icon: "🎯", label: "Savings Goals" },
              ].map((feature) => (
                <div key={feature.label} className="rounded-3xl bg-slate-900/80 p-4 text-sm">
                  <p className="text-2xl">{feature.icon}</p>
                  <p className="mt-3 font-semibold text-white">{feature.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default AuthPage;
