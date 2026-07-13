import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, Sparkles, ChevronRight, Layers, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import SyllabusUploader from '../components/SyllabusUploader';
import NoteViewer from '../components/NoteViewer';

export default function SyllabusStudio() {
  const location = useLocation();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (location.state?.selectedTopic) {
      setSelectedTopic(location.state.selectedTopic);
    }
  }, [location.state]);

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const data = await api.getSubjects();
      setSubjects(data);
      if (data.length > 0 && !selectedSubject) {
        setSelectedSubject(data[0]);
        if (data[0].topics?.length > 0 && !selectedTopic) {
          setSelectedTopic(data[0].topics[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load subjects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSyllabusUploaded = (newSubject) => {
    loadSubjects();
    setSelectedSubject(newSubject);
    if (newSubject.topics?.length > 0) {
      setSelectedTopic(newSubject.topics[0]);
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (!window.confirm("Are you sure you want to delete this course and all associated notes and timetables?")) return;
    try {
      await api.deleteSubject(subjectId);
      loadSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  // Group topics of selectedSubject by module_number
  const groupedTopics = {};
  if (selectedSubject?.topics) {
    selectedSubject.topics.forEach((t) => {
      const mod = t.module_number || 1;
      if (!groupedTopics[mod]) {
        groupedTopics[mod] = { title: t.module_title || `Module ${mod}`, items: [] };
      }
      groupedTopics[mod].items.push(t);
    });
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner / Subject Picker */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-blue-400" />
            Syllabus & AI Notes Studio
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Upload course documents, explore extracted modules, and generate master-level study notes.
          </p>
        </div>

        {/* Subject pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          {subjects.map((sub) => (
            <button
              key={sub.id}
              onClick={() => {
                setSelectedSubject(sub);
                if (sub.topics?.length > 0) setSelectedTopic(sub.topics[0]);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                selectedSubject?.id === sub.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span>{sub.code}</span>
              <span className="font-normal opacity-80 sm:inline hidden">• {sub.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left Sidebar (Tree + Uploader toggle) & Right Panel (Note Viewer) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Topics Navigation */}
        <div className="lg:col-span-4 space-y-6">
          <SyllabusUploader onSyllabusUploaded={handleSyllabusUploaded} />

          <div className="glass-panel p-5 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-['Outfit']">
                <Layers className="w-4 h-4 text-purple-400" />
                {selectedSubject ? `${selectedSubject.code} Topics` : "Extracted Modules"}
              </h3>
              {selectedSubject && (
                <button
                  onClick={() => handleDeleteSubject(selectedSubject.id)}
                  className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                  title="Delete subject"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-8 text-xs text-slate-400">Loading syllabus tree...</div>
            ) : Object.keys(groupedTopics).length > 0 ? (
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {Object.entries(groupedTopics).map(([modNum, modObj]) => (
                  <div key={modNum} className="space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 px-2 py-1 bg-slate-950/60 rounded-lg">
                      Module {modNum}: {modObj.title}
                    </p>
                    <div className="space-y-1 pl-1">
                      {modObj.items.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedTopic(t)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-between group ${
                            selectedTopic?.id === t.id
                              ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/40 shadow-sm font-semibold'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                          }`}
                        >
                          <span className="line-clamp-1 flex-1 pr-2">{t.title}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                            t.difficulty === 'Hard' ? 'text-rose-400 bg-rose-500/10' :
                            t.difficulty === 'Easy' ? 'text-emerald-400 bg-emerald-500/10' :
                            'text-blue-400 bg-blue-500/10'
                          }`}>
                            {t.difficulty}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-xs text-slate-400">
                No topics found. Upload a syllabus PDF or Image above to extract modules.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Note Viewer */}
        <div className="lg:col-span-8">
          <NoteViewer topic={selectedTopic} subjectId={selectedSubject?.id} />
        </div>
      </div>
    </div>
  );
}
