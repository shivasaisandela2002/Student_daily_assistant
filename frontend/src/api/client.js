import axios from 'axios';

// When deployed on Vercel, VITE_API_BASE_URL points to Render backend (e.g., https://your-app.onrender.com/api)
// When running locally with Vite, it defaults to '/api' which proxy routes to localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


export const api = {
  // Subjects & Syllabus
  getSubjects: async () => {
    const res = await client.get('/subjects');
    return res.data;
  },
  createSubject: async (data) => {
    const res = await client.post('/subjects', data);
    return res.data;
  },
  uploadSyllabus: async (formData) => {
    const res = await client.post('/subjects/upload-syllabus', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  addTopic: async (subjectId, data) => {
    const res = await client.post(`/subjects/${subjectId}/topics`, data);
    return res.data;
  },
  deleteSubject: async (subjectId) => {
    await client.delete(`/subjects/${subjectId}`);
  },

  // Study Notes
  getTopicNotes: async (topicId, llmProvider = 'gemini') => {
    const res = await client.get(`/notes/topic/${topicId}?llm_provider=${encodeURIComponent(llmProvider)}`);
    return res.data;
  },
  regenerateNotes: async (topicId, llmProvider = 'gemini') => {
    const res = await client.post(`/notes/generate/${topicId}?llm_provider=${encodeURIComponent(llmProvider)}`);
    return res.data;
  },
  getSubjectNotes: async (subjectId) => {
    const res = await client.get(`/notes/subject/${subjectId}`);
    return res.data;
  },

  // Schedule & Timetable
  getSchedule: async (subjectId = null, status = null) => {
    const params = {};
    if (subjectId) params.subject_id = subjectId;
    if (status) params.status = status;
    const res = await client.get('/schedule', { params });
    return res.data;
  },
  generateSchedule: async (subjectId, examDate = null) => {
    const res = await client.post('/schedule/generate', { subject_id: subjectId, exam_date: examDate });
    return res.data;
  },
  updateScheduleItem: async (itemId, data) => {
    const res = await client.patch(`/schedule/item/${itemId}`, data);
    return res.data;
  },
  rebalanceSchedule: async (subjectId = null) => {
    const res = await client.post('/schedule/rebalance', { subject_id: subjectId });
    return res.data;
  },

  // Analytics
  getAnalyticsOverview: async () => {
    const res = await client.get('/analytics/overview');
    return res.data;
  },
};
