import React, { useState, useEffect } from 'react';
import { BookOpen, RefreshCw, Copy, Check, Code, HelpCircle, FileText, Sparkles, AlertCircle, Bookmark } from 'lucide-react';
import { api } from '../api/client';

export default function NoteViewer({ topic, subjectId }) {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('guide');
  const [copied, setCopied] = useState(false);
  const [regenProvider, setRegenProvider] = useState('gemini');

  useEffect(() => {
    if (topic && topic.id) {
      fetchNotes(topic.id);
    }
  }, [topic]);

  const fetchNotes = async (topicId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTopicNotes(topicId, regenProvider);
      setNote(data);
    } catch (err) {
      console.error(err);
      setError("Could not retrieve AI notes for this topic.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!topic || !topic.id) return;
    setLoading(true);
    try {
      const data = await api.regenerateNotes(topic.id, regenProvider);
      setNote(data);
    } catch (err) {
      console.error(err);
      setError("Error regenerating notes via AI Content Agent.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!note) return;
    const textToCopy = note.content_markdown || "";
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!topic) {
    return (
      <div className="glass-panel p-12 text-center flex flex-col items-center justify-center min-h-[480px] text-slate-400 border border-slate-800">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mb-4 text-blue-400 shadow-lg">
          <BookOpen className="w-8 h-8 animate-pulse" />
        </div>
        <h4 className="text-xl font-bold text-white font-['Outfit']">Select or Extract a Course Topic</h4>
        <p className="text-xs text-slate-300 max-w-md mt-2 leading-relaxed">
          Choose your preferred AI Engine (<span className="text-blue-400 font-semibold">Gemini 2.5 Pro</span>, <span className="text-emerald-400 font-semibold">ChatGPT</span>, or <span className="text-amber-400 font-semibold">Claude 3.5 Sonnet</span>) on the left sidebar and upload your university syllabus document to auto-generate master-level study notes, formulas, code examples, and exam Q&A!
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-slate-800 overflow-hidden flex flex-col min-h-[580px]">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800/90 to-slate-900 p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Module {topic.module_number}
            </span>
            <span className="text-xs text-slate-400">• {topic.difficulty} Difficulty • {topic.estimated_hours}h estimated</span>
          </div>
          <h3 className="text-xl font-bold text-white mt-1.5 flex items-center gap-2 font-['Outfit']">
            {topic.title}
          </h3>
          {topic.description && (
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">{topic.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          <select
            value={regenProvider}
            onChange={(e) => setRegenProvider(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-blue-500 transition-all"
          >
            <option value="gemini">⚡ Gemini 2.5 Pro</option>
            <option value="chatgpt">⚡ ChatGPT (GPT-4o)</option>
            <option value="claude">⚡ Claude 3.5 Sonnet</option>
          </select>
          <button
            onClick={handleCopy}
            disabled={!note || loading}
            title="Copy Markdown content"
            className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl transition-all disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={handleRegenerate}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate with {regenProvider.toUpperCase()}</span>
          </button>
        </div>
      </div>


      {/* Tabs Bar */}
      <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 gap-1 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('guide')}
          className={`py-3 px-4.5 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'guide'
              ? 'border-blue-500 text-blue-400 bg-blue-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Comprehensive Guide
        </button>
        <button
          onClick={() => setActiveTab('formulas')}
          className={`py-3 px-4.5 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'formulas'
              ? 'border-purple-500 text-purple-400 bg-purple-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Math & Formulas
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className={`py-3 px-4.5 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'code'
              ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code className="w-4 h-4" /> Code & Architecture
        </button>
        <button
          onClick={() => setActiveTab('exam')}
          className={`py-3 px-4.5 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'exam'
              ? 'border-amber-500 text-amber-400 bg-amber-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-4 h-4" /> University Exam Q&A
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`py-3 px-4.5 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'summary'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bookmark className="w-4 h-4" /> 5-Min Flashcards
        </button>
      </div>

      {/* Content Area */}
      <div className="p-6 flex-1 bg-slate-900/30 overflow-y-auto max-h-[640px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3 text-center">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-200">Generating Master-Level Engineering Notes...</p>
            <p className="text-xs text-slate-400">Our AI Content Agent is synthesizing theoretical explanations, formulas, and code snippets.</p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : note ? (
          <div>
            {activeTab === 'guide' && (
              <div className="prose prose-invert max-w-none text-slate-300 space-y-4 text-sm leading-relaxed">
                {note.content_markdown?.split('\n').map((line, idx) => {
                  if (line.startsWith('# ')) {
                    return <h1 key={idx} className="text-2xl font-extrabold text-white pb-2 border-b border-slate-800 font-['Outfit'] mt-2">{line.slice(2)}</h1>;
                  }
                  if (line.startsWith('## ')) {
                    return <h2 key={idx} className="text-lg font-bold text-blue-400 mt-6 mb-2 font-['Outfit']">{line.slice(3)}</h2>;
                  }
                  if (line.startsWith('### ')) {
                    return <h3 key={idx} className="text-base font-semibold text-purple-300 mt-4 mb-1 font-['Outfit']">{line.slice(4)}</h3>;
                  }
                  if (line.startsWith('```')) {
                    return null; // Handled nicely or rendered directly
                  }
                  return <p key={idx} className="my-1.5">{line}</p>;
                })}
              </div>
            )}

            {activeTab === 'formulas' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                  <h4 className="text-sm font-bold text-purple-300 flex items-center gap-2 mb-2 font-['Outfit']">
                    <Sparkles className="w-4 h-4 text-purple-400" /> Key Formulations & Derivations
                  </h4>
                  <p className="text-xs text-slate-400">Essential mathematical formulas and complexity bounds required for derivations in your semester exams.</p>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-200 leading-loose whitespace-pre-wrap">
                  {note.key_formulas || "No formulas listed for this topic."}
                </div>
              </div>
            )}

            {activeTab === 'code' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                  <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2 mb-2 font-['Outfit']">
                    <Code className="w-4 h-4 text-cyan-400" /> Architectural Implementation & Pseudocode
                  </h4>
                  <p className="text-xs text-slate-400">Production-grade reference implementation illustrating core operational mechanics and time-optimal design.</p>
                </div>
                <pre className="bg-slate-950 border border-slate-800 rounded-xl p-5 overflow-x-auto text-xs font-mono text-cyan-300">
                  <code>{note.code_examples || "# No code snippets generated for this topic."}</code>
                </pre>
              </div>
            )}

            {activeTab === 'exam' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2 mb-2 font-['Outfit']">
                    <HelpCircle className="w-4 h-4 text-amber-400" /> University Past Exam Problem Solutions
                  </h4>
                  <p className="text-xs text-slate-400">Step-by-step rigorous solutions to frequently asked 8-mark and 10-mark questions.</p>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {note.exam_questions || "No exam questions provided."}
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2 mb-2 font-['Outfit']">
                    <Bookmark className="w-4 h-4 text-emerald-400" /> Quick Revision Flashcards
                  </h4>
                  <p className="text-xs text-slate-400">High-yield revision bullet points designed for quick review 5 minutes before entering the examination hall.</p>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 text-sm font-medium text-slate-200 leading-loose whitespace-pre-wrap">
                  {note.summary || "No summary available."}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-xs">No notes found. Click "Regenerate AI Notes" above to create them.</div>
        )}
      </div>
    </div>
  );
}
