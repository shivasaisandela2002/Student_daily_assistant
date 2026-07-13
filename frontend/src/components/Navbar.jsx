import React from 'react';
import { Sparkles, Bell, User, GraduationCap, Cpu } from 'lucide-react';

export default function Navbar({ onOpenRebalance }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            Student Daily Assistant
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">B.Tech AI Edition</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">Google Gemini Powered Academic & Coursework Manager</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onOpenRebalance}
          className="px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm hover:shadow-purple-500/10 active:scale-95"
        >
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          AI Schedule Rebalancer
        </button>

        <div className="h-6 w-px bg-slate-800"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-200">Shiva Kumar</p>
            <p className="text-[10px] text-slate-400">B.Tech CS (Semester VI)</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold shadow-inner">
            <User className="w-5 h-5 text-blue-400" />
          </div>
        </div>
      </div>
    </header>
  );
}
