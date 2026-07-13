import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Flame, Award, Calendar, Clock, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import StatCard from '../components/StatCard';
import ScheduleCard from '../components/ScheduleCard';

export default function Dashboard({ onOpenRebalance }) {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsData, scheduleData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getSchedule()
      ]);
      setOverview(analyticsData);

      // Filter schedule items for today or past due pending/review items
      const todayStr = new Date().toISOString().split('T')[0];
      const relevantItems = scheduleData.filter((item) => {
        const itemDateStr = item.scheduled_date.split('T')[0];
        return itemDateStr === todayStr || (item.status !== 'completed' && itemDateStr < todayStr);
      });
      setTodayItems(relevantItems.slice(0, 6)); // Show top 6 urgent items
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (itemId, newStatus) => {
    try {
      await api.updateScheduleItem(itemId, { status: newStatus });
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Hero Tracking Banner */}
      <div className="glass-panel p-6 bg-gradient-to-r from-blue-950/40 via-purple-950/30 to-slate-900/60 border border-blue-500/20 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Tracking Agent Active
              </span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                overview?.velocity_status === 'Needs Attention' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                overview?.velocity_status === 'Ahead of Schedule' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                'bg-blue-500/20 text-blue-300 border border-blue-500/30'
              }`}>
                Velocity: {overview?.velocity_status || "On Track"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit']">
              Good day, Shiva! Here is your Academic Roadmap.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {overview?.ai_recommendation || "Loading AI Tracking recommendations..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onOpenRebalance}
              className="btn-primary text-xs"
            >
              <Sparkles className="w-4 h-4" />
              <span>Optimize / Rebalance Schedule</span>
            </button>
            <button
              onClick={() => navigate('/syllabus')}
              className="btn-secondary text-xs"
            >
              <span>Upload Syllabus</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Syllabus Mastery"
          value={`${overview?.mastery_percentage || 0}%`}
          subtitle={`${overview?.completed_topics || 0} of ${overview?.total_topics || 0} Topics Completed`}
          icon={Award}
          colorClass="from-blue-600 to-indigo-600"
        />
        <StatCard
          title="Study Streak"
          value={`${overview?.study_streak_days || 0} Days`}
          subtitle="Continuous daily prep streak"
          icon={Flame}
          colorClass="from-amber-500 to-rose-500"
        />
        <StatCard
          title="Flagged For Review"
          value={overview?.needs_review_topics || 0}
          subtitle="Topics marked 'Needs Review'"
          icon={AlertTriangle}
          colorClass="from-purple-600 to-pink-600"
        />
        <StatCard
          title="Next Target Exam"
          value={overview?.next_upcoming_exam ? `${overview.next_upcoming_exam.days_remaining} Days` : "No Exam Set"}
          subtitle={overview?.next_upcoming_exam?.title || "Upload Syllabus in AI Studio"}
          icon={Calendar}
          colorClass="from-emerald-600 to-teal-600"
        />
      </div>

      {/* AI Studio Empty State / CTA if no courses exist */}
      {overview && overview.total_subjects === 0 && (
        <div className="glass-panel p-8 bg-gradient-to-r from-blue-900/30 via-indigo-900/20 to-purple-900/30 border border-blue-500/30 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center mx-auto shadow-lg">
            <Sparkles className="w-7 h-7 animate-pulse" />
          </div>
          <div className="max-w-xl mx-auto space-y-1.5">
            <h3 className="text-xl font-bold text-white font-['Outfit']">No Pre-Seeded Courses — Your AI Studio is Clean & Ready!</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              We removed hardcoded sample subjects so you can construct your exact university coursework. Upload any syllabus document or text, choose your favorite LLM Engine (<span className="text-blue-300 font-semibold">Gemini</span>, <span className="text-emerald-300 font-semibold">ChatGPT</span>, or <span className="text-amber-300 font-semibold">Claude Sonnet</span>), and let AI generate your complete study notes and exam roadmap!
            </p>
          </div>
          <button
            onClick={() => navigate('/syllabus')}
            className="btn-primary text-sm px-6 py-3 mx-auto shadow-xl"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch AI Syllabus Studio Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}


      {/* Today's Study Roadmap */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white font-['Outfit'] flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Today's Study Roadmap & Urgent Tasks
            </h3>
            <p className="text-xs text-slate-400">Scheduled topics for today along with overdue or flagged review items.</p>
          </div>
          <button
            onClick={() => navigate('/timetable')}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-all"
          >
            <span>View Full Timetable</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="glass-panel p-12 text-center text-slate-400 text-sm">Loading daily roadmap...</div>
        ) : todayItems.length > 0 ? (
          <div className="space-y-3">
            {todayItems.map((item) => (
              <ScheduleCard
                key={item.id}
                item={item}
                onStatusChange={handleStatusChange}
                onViewNotes={(topic) => navigate('/syllabus', { state: { selectedTopic: topic } })}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white font-['Outfit']">All Caught Up for Today!</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              You have completed all your scheduled milestones for today. You can get ahead by exploring tomorrow's topics or uploading a new syllabus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
