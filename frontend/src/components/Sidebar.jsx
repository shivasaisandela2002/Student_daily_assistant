import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Calendar, PieChart, Sparkles, FolderOpen } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: "/", icon: LayoutDashboard, label: "Command Center" },
    { to: "/syllabus", icon: BookOpen, label: "Syllabus & AI Studio" },
    { to: "/timetable", icon: Calendar, label: "Dynamic Timetable" },
    { to: "/analytics", icon: PieChart, label: "Velocity & Insights" },
  ];

  return (
    <aside className="w-64 shrink-0 bg-slate-950/60 border-r border-slate-800/80 p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        <div className="px-3 py-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Navigation</p>
        </div>
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30 shadow-md shadow-blue-500/10 font-semibold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'}
                `}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-200">AI Agents Active</h4>
          <p className="text-[11px] text-slate-400 mt-1">Content, Scheduling & Tracking Agents optimize your preparation 24/7.</p>
        </div>
      </div>
    </aside>
  );
}
