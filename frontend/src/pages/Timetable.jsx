import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Filter, Sparkles, RefreshCw, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../api/client';
import ScheduleCard from '../components/ScheduleCard';

export default function Timetable({ onOpenRebalance }) {
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimetable();
  }, [selectedSubjectId, statusFilter]);

  const loadTimetable = async () => {
    setLoading(true);
    try {
      const [scheduleData, subjectsData] = await Promise.all([
        api.getSchedule(selectedSubjectId || null, statusFilter || null),
        api.getSubjects()
      ]);
      setSchedule(scheduleData);
      setSubjects(subjectsData);
    } catch (err) {
      console.error("Error loading timetable:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (itemId, newStatus) => {
    try {
      await api.updateScheduleItem(itemId, { status: newStatus });
      loadTimetable();
    } catch (err) {
      console.error(err);
    }
  };

  // Group schedule items by date string
  const groupedByDate = {};
  schedule.forEach((item) => {
    const dateStr = item.scheduled_date.split('T')[0];
    if (!groupedByDate[dateStr]) {
      groupedByDate[dateStr] = [];
    }
    groupedByDate[dateStr].push(item);
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2">
            <Calendar className="w-7 h-7 text-purple-400" />
            Dynamic Study Timetable
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Calculated by the Scheduling Agent to distribute your workload evenly before exam day.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenRebalance}
            className="btn-primary text-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>Rebalance Upcoming Schedule</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Filter className="w-4 h-4 text-blue-400" />
            <span>Filter By Course:</span>
          </div>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="">All Courses ({subjects.length})</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>{sub.code} — {sub.title}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === '' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            All Milestones ({schedule.length})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              statusFilter === 'pending' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Pending
          </button>
          <button
            onClick={() => setStatusFilter('needs_review')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              statusFilter === 'needs_review' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-900 text-amber-400 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Needs Review
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              statusFilter === 'completed' ? 'bg-emerald-600 text-white font-extrabold' : 'bg-slate-900 text-emerald-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </button>
        </div>
      </div>

      {/* Timetable List grouped by date */}
      {loading ? (
        <div className="glass-panel p-16 text-center text-slate-400 text-sm">Loading milestones...</div>
      ) : Object.keys(groupedByDate).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([dateStr, items]) => {
            const dateObj = new Date(dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            const isPast = dateStr < new Date().toISOString().split('T')[0];

            return (
              <div key={dateStr} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 ${
                    isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' :
                    isPast ? 'bg-slate-800 text-slate-400' : 'bg-slate-900 border border-slate-800 text-purple-300'
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    {isToday && <span className="ml-1 bg-white text-blue-600 px-1.5 py-0.2 rounded text-[10px] font-black">TODAY</span>}
                  </div>
                  <div className="h-px flex-1 bg-slate-800/80"></div>
                  <span className="text-xs text-slate-500 font-medium">{items.length} milestone(s)</span>
                </div>

                <div className="space-y-2.5 pl-2 border-l-2 border-slate-800 ml-3">
                  {items.map((item) => (
                    <ScheduleCard
                      key={item.id}
                      item={item}
                      onStatusChange={handleStatusChange}
                      onViewNotes={(topic) => navigate('/syllabus', { state: { selectedTopic: topic } })}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel p-16 text-center space-y-3">
          <p className="text-base font-bold text-slate-300 font-['Outfit']">No milestones match your filter</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try resetting your status/course filters above, or upload a new syllabus to generate a fresh study roadmap.
          </p>
        </div>
      )}
    </div>
  );
}
