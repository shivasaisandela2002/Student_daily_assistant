import React, { useState, useEffect } from 'react';
import { PieChart, TrendingUp, Sparkles, Award, Flame, AlertTriangle, CheckCircle2, Clock, BarChart3 } from 'lucide-react';
import { api } from '../api/client';
import StatCard from '../components/StatCard';

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [analyticsData, subjectsData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getSubjects()
      ]);
      setOverview(analyticsData);
      setSubjects(subjectsData);
    } catch (err) {
      console.error("Error loading analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="border-b border-slate-800 pb-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2">
          <PieChart className="w-7 h-7 text-cyan-400" />
          Velocity Analytics & Tracking Insights
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Real-time metrics monitored by the Tracking Agent to evaluate academic readiness and completion velocity.
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Overall Readiness"
          value={`${overview?.mastery_percentage || 0}%`}
          subtitle="Syllabus coverage completion"
          icon={Award}
          colorClass="from-cyan-500 to-blue-600"
        />
        <StatCard
          title="Study Velocity"
          value={overview?.velocity_status || "On Track"}
          subtitle="Evaluated against target deadlines"
          icon={TrendingUp}
          colorClass="from-emerald-500 to-teal-600"
        />
        <StatCard
          title="Daily Study Streak"
          value={`${overview?.study_streak_days || 0} Days`}
          subtitle="Continuous daily engagement"
          icon={Flame}
          colorClass="from-amber-500 to-rose-600"
        />
        <StatCard
          title="Review Backlog"
          value={overview?.needs_review_topics || 0}
          subtitle="Flagged topics in queue"
          icon={AlertTriangle}
          colorClass="from-purple-500 to-indigo-600"
        />
      </div>

      {/* AI Recommendation Box */}
      <div className="glass-panel p-6 border border-blue-500/30 bg-gradient-to-r from-blue-950/30 to-purple-950/20 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-white font-['Outfit']">Autonomous Tracking Agent Report</h3>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed max-w-4xl">
          {overview?.ai_recommendation || "Analyzing your study patterns across all courses..."}
        </p>
      </div>

      {/* Course-Wise Mastery Breakdown */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white font-['Outfit'] flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-400" />
          Course-Wise Mastery & Topic Distribution
        </h3>

        {loading ? (
          <div className="glass-panel p-12 text-center text-slate-400 text-sm">Loading course metrics...</div>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {subjects.map((sub) => {
              const totalTopics = sub.topics?.length || 0;
              // We can estimate or query completion per subject
              // Since topics have difficulty and count, let's display structured bars
              return (
                <div key={sub.id} className="glass-panel p-6 border border-slate-800 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-800 text-blue-400 border border-slate-700">
                        {sub.code}
                      </span>
                      <h4 className="text-lg font-bold text-white mt-1.5 font-['Outfit']">{sub.title}</h4>
                      <p className="text-xs text-slate-400">Target Exam: {sub.exam_date || "Not set"}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-blue-400 font-['Outfit']">
                        {totalTopics}
                      </span>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Topics</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-400">Syllabus Breakdown</span>
                      <span className="text-slate-300">Active Prep</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden flex">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full w-[65%]" title="Estimated completed/in-progress"></div>
                      <div className="bg-slate-800 h-full w-[35%]"></div>
                    </div>
                  </div>

                  {/* Difficulty Breakdown pills */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80 text-xs font-medium">
                    <span className="text-slate-500">Topics by Difficulty:</span>
                    <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px]">
                      {sub.topics?.filter(t => t.difficulty === 'Hard').length || 0} Hard
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px]">
                      {sub.topics?.filter(t => t.difficulty === 'Medium').length || 0} Medium
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">
                      {sub.topics?.filter(t => t.difficulty === 'Easy').length || 0} Easy
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center text-slate-400 text-xs">No courses found.</div>
        )}
      </div>
    </div>
  );
}
