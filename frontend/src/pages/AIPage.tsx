import { FormEvent, useEffect, useState } from "react";
import { ChatBubbleBottomCenterTextIcon, SparklesIcon } from "@heroicons/react/24/outline";
import api from "../api/apiClient";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const AIPage = () => {
  const [analysis, setAnalysis] = useState<string>("Loading AI analysis...");
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState<string>("");

  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        const { data } = await api.post("/ai/analyze", {});
        setAnalysis(data.insight);
      } catch {
        setAnalysis("Unable to load AI recommendations. Please check your API configuration.");
      }
    };
    loadAnalysis();
  }, []);

  const handleChat = async (event: FormEvent) => {
    event.preventDefault();
    const { data } = await api.post("/ai/chat", { message });
    setAnswer(data.answer);
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-page text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[20rem_1fr]">
        <Sidebar />
        <main className="px-6 py-8 xl:px-12">
          <Topbar />
          <div className="mt-8 space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">AI financial assistant</p>
                  <h2 className="text-3xl font-semibold">Spending insights & recommendations</h2>
                </div>
                <SparklesIcon className="h-8 w-8 text-primary" />
              </div>
              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/80 p-6 text-slate-200">
                <p>{analysis}</p>
              </div>
            </section>
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-glass backdrop-blur-xl">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Ask the AI</p>
                <h2 className="mt-2 text-3xl font-semibold">Chat with your finance coach</h2>
              </div>
              <form onSubmit={handleChat} className="mt-6 space-y-4">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-4 text-white"
                  placeholder="How can I save more money?"
                  rows={4}
                  required
                />
                <button type="submit" className="rounded-3xl bg-primary px-6 py-3 text-white transition hover:bg-blue-500">Ask AI</button>
              </form>
              {answer && (
                <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/80 p-6 text-slate-200">
                  <p className="font-semibold text-white">AI Response</p>
                  <p className="mt-3">{answer}</p>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AIPage;
