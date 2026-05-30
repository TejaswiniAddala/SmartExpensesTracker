import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/apiClient";
import { useAuth } from "../hooks/useAuth";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords must match.");
      return;
    }
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      await login(data.token);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <main className="min-h-screen bg-page px-6 py-16 text-white md:px-10">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 rounded-[2rem] border border-white/10 bg-slate-950/80 p-10 shadow-glass backdrop-blur-xl lg:flex-row lg:items-center">
        <section className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-8 lg:w-1/2 lg:pr-10">
          <h1 className="text-4xl font-semibold">Create your Smart Expense Tracker account</h1>
          <p className="mt-4 text-slate-400">Join Smart Expense Tracker to manage budgets, review reports, and unlock AI spending guidance.</p>
          <ul className="mt-8 space-y-3 text-sm text-slate-400">
            <li>• Add income and expenses in seconds</li>
            <li>• Keep your spending organized</li>
            <li>• Access personalized insights and forecasts</li>
          </ul>
        </section>
        <section className="lg:w-1/2">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-300">{error}</div>}
            <label className="block">
              <span className="text-sm text-slate-300">Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </label>
            <label className="block">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Password</span>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-sky-400 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️" : "👁"}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </label>
            <label className="block">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Confirm Password</span>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="text-sky-400 hover:text-white"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirmPassword ? "👁️" : "👁"}
                </button>
              </div>
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </label>
            <button className="w-full rounded-3xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500" type="submit">
              Register
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account? <Link to="/login" className="text-sky-400 hover:text-white">Login</Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default RegisterPage;
