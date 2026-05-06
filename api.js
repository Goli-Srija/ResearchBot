// api.js — Drop this next to your index.html
// All fetch calls to the ResearchBot backend

const API_BASE = 'http://localhost:5000/api';

// ── Token storage helpers ─────────────────────────────────────────────────────
const getToken  = ()         => localStorage.getItem('rb_token');
const setToken  = (t)        => localStorage.setItem('rb_token', t);
const clearToken = ()        => localStorage.removeItem('rb_token');

// ── Base fetch with auth header ───────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'API error');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login = async (email, password) => {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data;
};

export const logout = () => clearToken();

export const getMe = () => apiFetch('/auth/me');

export const updateMe = (fields) =>
  apiFetch('/auth/me', { method: 'PATCH', body: JSON.stringify(fields) });

// ── Topics ────────────────────────────────────────────────────────────────────
export const getTopics    = ()       => apiFetch('/topics');
export const getTopicStats = ()      => apiFetch('/topics/stats');
export const createTopic  = (name)   => apiFetch('/topics', { method: 'POST', body: JSON.stringify({ name }) });
export const deleteTopic  = (id)     => apiFetch(`/topics/${id}`, { method: 'DELETE' });
export const updateTopic  = (id, notes) => apiFetch(`/topics/${id}`, { method: 'PATCH', body: JSON.stringify({ notes }) });

// ── Articles ──────────────────────────────────────────────────────────────────
export const getArticles  = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/articles${qs ? '?' + qs : ''}`);
};

// ── Chat ──────────────────────────────────────────────────────────────────────
export const sendChatMessage = (text, sessionId) =>
  apiFetch('/chat/send', { method: 'POST', body: JSON.stringify({ text, sessionId }) });

export const getChatHistory  = (sessionId) =>
  apiFetch(`/chat/history${sessionId ? '?sessionId=' + sessionId : ''}`);

export const clearChatHistory = () =>
  apiFetch('/chat/history', { method: 'DELETE' });
