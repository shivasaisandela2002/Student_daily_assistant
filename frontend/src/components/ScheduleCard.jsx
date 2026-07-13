import React from 'react';
import { CheckCircle2, AlertTriangle, Clock, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';

export default function ScheduleCard({ item, onStatusChange, onViewNotes }) {
  const isCompleted = item.status === 'completed';
  const isReview = item.status === 'needs_review';
  const isPending = item.status === 'pending';

  const scheduledDateStr = new Date(item.scheduled_date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const diffColor = {
    Easy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    Medium: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    Hard: "bg-rose-500/10 text-rose-400 border-rose-500/30"
  }[item.topic?.difficulty || "Medium"] || "bg-blue-500/10 text-blue-400 border-blue-500/30";

  return (
    <div className={`glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
      isCompleted ? 'border-emerald-500/30 bg-emerald-950/10 opacity-80' :
      isReview ? 'border-amber-500/40 bg-amber-950/20' : ''
    }`}>
      <div className="space-y-1.5 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diffColor}`}>
            {item.topic?.difficulty || "Medium"}
          </span>
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            <CalendarIcon className="w-3.5 h-3.5 text-purple-400" />
            {scheduledDateStr}
          </span>
          {item.notes_comment && (
            <span className="text-[11px] text-slate-500 italic">• {item.notes_comment}</span>
          )}
        </div>

        <h4 className={`text-base font-bold transition-all font-['Outfit'] ${
          isCompleted ? 'text-slate-400 line-through' : 'text-white'
        }`}>
          {item.topic?.title || `Topic #${item.topic_id}`}
        </h4>

        {item.topic?.description && (
          <p className="text-xs text-slate-400 line-clamp-1">{item.topic.description}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => onStatusChange(item.id, 'completed')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isCompleted 
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
              : 'bg-slate-800/80 hover:bg-emerald-500/20 hover:text-emerald-300 text-slate-300 border border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Completed</span>
        </button>

        <button
          onClick={() => onStatusChange(item.id, 'needs_review')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isReview 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'bg-slate-800/80 hover:bg-amber-500/20 hover:text-amber-300 text-slate-300 border border-slate-700'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Needs Review</span>
        </button>

        {isCompleted && (
          <button
            onClick={() => onStatusChange(item.id, 'pending')}
            title="Reset to pending"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs"
          >
            <Clock className="w-4 h-4" />
          </button>
        )}

        {onViewNotes && (
          <button
            onClick={() => onViewNotes(item.topic)}
            className="p-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-300 rounded-xl text-xs font-medium flex items-center gap-1 transition-all"
            title="Open AI Study Notes"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
