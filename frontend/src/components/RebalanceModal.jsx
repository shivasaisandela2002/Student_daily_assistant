import React, { useState } from 'react';
import { Sparkles, X, CheckCircle, ArrowRight, Loader2, Calendar } from 'lucide-react';
import { api } from '../api/client';

export default function RebalanceModal({ isOpen, onClose, onRebalanced }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!isOpen) return null;

  const handleRebalance = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.rebalanceSchedule();
      setResult(res);
      if (onRebalanced) {
        onRebalanced();
      }
    } catch (err) {
      console.error(err);
      setResult({ status: "ERROR", message: "Failed to rebalance schedule." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-panel max-w-lg w-full p-6 border border-slate-700 space-y-5 relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white font-['Outfit']">AI Dynamic Schedule Rebalancer</h3>
            <p className="text-xs text-slate-400">Powered by the autonomous Tracking Agent</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs text-slate-300 leading-relaxed">
          <p>
            When you fall behind or mark topics as <strong className="text-amber-400">Needs Review</strong>, the Tracking Agent automatically recalculates your upcoming daily milestones.
          </p>
          <ul className="space-y-1 text-slate-400 list-disc list-inside">
            <li>Preserves all <strong className="text-emerald-400">Completed</strong> study items and historical streak days.</li>
            <li>Redistributes overdue topics evenly between today and your exact course <strong className="text-purple-400">Exam Date</strong>.</li>
            <li>Prevents cramming by weighting topics based on difficulty level (`Hard` = 1.5x buffer).</li>
          </ul>
        </div>

        {result && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 ${
            result.status === 'SUCCESS' || result.status === 'NO_REBALANCE_NEEDED'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            <CheckCircle className="w-5 h-5 shrink-0" />
            <p className="text-xs font-semibold">{result.message}</p>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="btn-secondary text-xs py-2"
          >
            Close
          </button>
          <button
            onClick={handleRebalance}
            disabled={loading}
            className="btn-primary text-xs py-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rebalancing Timeline...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Execute Schedule Rebalance</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
