import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, colorClass = "from-blue-500 to-indigo-500", trend }) {
  return (
    <div className="glass-panel p-5 relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
      <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${colorClass} opacity-10 rounded-full blur-xl group-hover:opacity-20 transition-all duration-500`}></div>
      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-3xl font-extrabold text-white mt-1 font-['Outfit']">{value}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colorClass} p-0.5 shadow-lg`}>
          <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs font-medium">
          <span className={trend.isPositive ? "text-emerald-400" : "text-amber-400"}>{trend.value}</span>
          <span className="text-slate-500">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
