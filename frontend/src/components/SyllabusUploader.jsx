import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Sparkles, Loader2, Calendar, BookMarked } from 'lucide-react';
import { api } from '../api/client';

export default function SyllabusUploader({ onSyllabusUploaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [subjectCode, setSubjectCode] = useState('CS501');
  const [subjectTitle, setSubjectTitle] = useState('Advanced Systems & Algorithms');
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().split('T')[0];
  });
  const [llmProvider, setLlmProvider] = useState('gemini');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a syllabus file first.");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subject_code', subjectCode);
      formData.append('subject_title', subjectTitle);
      formData.append('llm_provider', llmProvider);
      if (examDate) {
        formData.append('exam_date', examDate);
      }

      const res = await api.uploadSyllabus(formData);
      setSuccessMsg(`Syllabus parsed via ${llmProvider.toUpperCase()}! Extracted ${res.topics?.length || 0} topics and auto-scheduled your prep timeline.`);

      setFile(null);
      if (onSyllabusUploaded) {
        onSyllabusUploaded(res);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to extract topics. Please check your file format or AI settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 border border-slate-800 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2 font-['Outfit']">
            <Sparkles className="w-5 h-5 text-blue-400" />
            AI Syllabus Parsing Studio
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Upload any university course PDF or Image. Our AI Content Agent extracts topics & schedules study milestones.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
              <BookMarked className="w-3.5 h-3.5 text-blue-400" /> Course Code
            </label>
            <input
              type="text"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              required
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-all"
              placeholder="e.g. CS501"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Course Title</label>
            <input
              type="text"
              value={subjectTitle}
              onChange={(e) => setSubjectTitle(e.target.value)}
              required
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-all"
              placeholder="e.g. Advanced Operating Systems"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" /> Target Exam Date
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
            />
          </div>
        </div>

        {/* AI Engine Selector */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Select AI Intelligence Engine for Topic Extraction & Notes
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'gemini', label: 'Google Gemini 2.5 Pro', desc: 'Multimodal intuition & deep executive breakdown', color: 'border-blue-500/60 bg-blue-500/10 text-blue-300' },
              { id: 'chatgpt', label: 'OpenAI ChatGPT (GPT-4o)', desc: 'Rigorous step-by-step academic proofs & formulas', color: 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300' },
              { id: 'claude', label: 'Claude 3.5 Sonnet', desc: 'Deep architectural synthesis & clean code examples', color: 'border-amber-500/60 bg-amber-500/10 text-amber-300' },
            ].map((provider) => (
              <div
                key={provider.id}
                onClick={() => setLlmProvider(provider.id)}
                className={`cursor-pointer border rounded-xl p-3 flex flex-col transition-all duration-200 ${
                  llmProvider === provider.id
                    ? `${provider.color} ring-2 ring-white/20 shadow-lg scale-[1.02]`
                    : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${llmProvider === provider.id ? 'text-white' : 'text-slate-300'}`}>
                    {provider.label}
                  </span>
                  {llmProvider === provider.id && (
                    <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                  )}
                </div>
                <span className="text-[10px] opacity-80 mt-1 leading-relaxed">{provider.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Drag & Drop Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
            dragActive
              ? "border-blue-500 bg-blue-500/10 scale-[1.01]"
              : file
              ? "border-emerald-500/50 bg-emerald-500/5"
              : "border-slate-700 bg-slate-900/40 hover:border-slate-600"
          }`}
        >
          <input
            type="file"
            id="fileUpload"
            onChange={handleChange}
            accept=".pdf,.jpg,.jpeg,.jpge,.png,.webp,.docx,.doc,.txt,.md"
            className="hidden"
          />
          {file ? (
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-white">{file.name}</p>
              <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready for AI extraction</p>
              <label htmlFor="fileUpload" className="text-xs text-blue-400 hover:underline cursor-pointer pt-1 font-medium">
                Change file
              </label>
            </div>
          ) : (
            <label htmlFor="fileUpload" className="cursor-pointer flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Upload className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  Click to upload <span className="font-normal text-slate-400">or drag & drop course document (.PDF, .JPEG, .DOCX)</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, JPG/JPGE, PNG, and Text files up to 25 MB</p>
              </div>
            </label>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading || !file}
            className="btn-primary disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extracting Topics via AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Parse Syllabus & Schedule Coursework</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
