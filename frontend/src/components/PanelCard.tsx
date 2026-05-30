import React from "react";

interface PanelCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  accent?: string;
}

const PanelCard: React.FC<PanelCardProps> = ({ title, value, description, icon, accent = "bg-slate-800" }) => (
  <div className={`p-5 rounded-3xl border border-white/10 shadow-glass backdrop-blur-xl ${accent}`}>
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm text-slate-400">{title}</p>
        <h3 className="mt-2 text-3xl font-semibold tracking-tight">{value}</h3>
      </div>
      <div className="text-white text-3xl">{icon}</div>
    </div>
    <p className="mt-4 text-sm text-slate-400">{description}</p>
  </div>
);

export default PanelCard;
