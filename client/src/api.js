import { getSavedSupabaseConfig } from './supabaseClient';

const GEMINI_KEY_STORAGE = 'pathforge_gemini_key';
const AUTH_KEY = 'pathforge_google_user';

export function getSavedGeminiKey() {
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function setSavedGeminiKey(key) {
  if (key && key.trim()) {
    localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

function getStudentEmailHeader() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.email || '';
  } catch {
    return '';
  }
}

async function request(path, options = {}) {
  const apiKey = getSavedGeminiKey();
  const supa = getSavedSupabaseConfig();
  const studentEmail = getStudentEmailHeader();

  const headers = {
    'Content-Type': 'application/json',
    ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
    ...(supa.url ? { 'x-supabase-url': supa.url } : {}),
    ...(supa.key ? { 'x-supabase-key': supa.key } : {}),
    ...(studentEmail ? { 'x-student-email': studentEmail } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  getHealth: () => request('/api/health'),
  testSupabase: () => request('/api/supabase/test', { method: 'POST' }),
  getState: () => request('/api/state'),
  saveState: (state) => request('/api/state', { method: 'PUT', body: JSON.stringify(state) }),
  resetState: () => request('/api/state/reset', { method: 'POST' }),
  proposeTrackSwitch: (trackId) =>
    request('/api/roadmap/propose-switch', { method: 'POST', body: JSON.stringify({ trackId }) }),
  resolveDecision: (id, decision) =>
    request(`/api/agent/decisions/${id}/resolve`, { method: 'POST', body: JSON.stringify({ decision }) }),
  sendAgentChat: (message) =>
    request('/api/agent/chat', { method: 'POST', body: JSON.stringify({ message }) }),
  regenerateWeeklyPlan: () =>
    request('/api/agent/weekly-plan', { method: 'POST' }),
  generateChallenge: (skillName) =>
    request('/api/agent/challenge', { method: 'POST', body: JSON.stringify({ skillName }) }),
  generateProjectPlan: (ideaPrompt) =>
    request('/api/agent/project-plan', { method: 'POST', body: JSON.stringify({ ideaPrompt }) }),
  assessCareerDiscovery: (payload) =>
    request('/api/discover/assess', { method: 'POST', body: JSON.stringify(payload) }),
  generatePath: (payload) =>
    request('/api/path/generate', { method: 'POST', body: JSON.stringify(payload) }),
  chooseCareerPath: (payload) =>
    request('/api/discover/choose-career', { method: 'POST', body: JSON.stringify(payload) })
};
