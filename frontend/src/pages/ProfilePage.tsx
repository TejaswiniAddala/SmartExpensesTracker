import { FormEvent, useMemo, useState } from "react";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useAuth } from "../hooks/useAuth";

const ProfilePage = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState<string | null>(null);

  const handleProfileUpdate = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("Profile updates coming soon.");
  };

  const initials = useMemo(() => user?.name?.split(" ").map((part) => part[0]).join(""), [user]);

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          <section className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Your profile</p>
                <h2 className="text-3xl font-semibold">Manage account settings</h2>
              </div>
              <div className="flex items-center gap-4 rounded-3xl bg-slate-900/80 px-5 py-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-700 text-xl font-semibold text-white">{initials}</span>
                <div>
                  <p className="text-sm text-slate-400">Signed in as</p>
                  <p className="font-semibold">{user?.email}</p>
                </div>
              </div>
            </div>
            {message && <div className="mt-6 rounded-3xl bg-slate-800/80 p-4 text-slate-200">{message}</div>}
            <form onSubmit={handleProfileUpdate} className="mt-8 grid gap-6 md:grid-cols-2">
              <label className="block">
                <span className="text-sm text-slate-300">Name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" />
              </label>
              <label className="block">
                <span className="text-sm text-slate-300">Email</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" />
              </label>
              <label className="block md:col-span-2">
                <span className="text-sm text-slate-300">Profile Bio</span>
                <textarea className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3" rows={4} placeholder="Add a short bio."></textarea>
              </label>
              <button type="submit" className="rounded-3xl bg-primary px-6 py-3 text-white transition hover:bg-blue-500 md:col-span-2 w-full sm:w-auto">
                Save Changes
              </button>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
