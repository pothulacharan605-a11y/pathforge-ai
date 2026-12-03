const TOKEN_STORAGE = 'pathforge_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE);
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  verifyOtp: (payload) => request('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify(payload) }),
  resendOtp: (payload) => request('/api/auth/resend-otp', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  googleAuth: (payload) => request('/api/auth/google', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),

  getState: () => request('/api/state'),
  saveState: (state) => request('/api/state', { method: 'PUT', body: JSON.stringify(state) }),
  resetState: () => request('/api/state/reset', { method: 'POST' }),

  proposeTrackSwitch: (trackId) =>
    request('/api/roadmap/propose-switch', { method: 'POST', body: JSON.stringify({ trackId }) }),
  enrollCourse: (id) => request(`/api/courses/${id}/enroll`, { method: 'POST' }),
  advanceCourse: (id) => request(`/api/courses/${id}/progress`, { method: 'POST' }),

  applyOpportunity: (id) => request(`/api/opportunities/${id}/apply`, { method: 'POST' }),
  bookmarkOpportunity: (id) => request(`/api/opportunities/${id}/bookmark`, { method: 'POST' }),
  updateOpportunityStatus: (id, status) =>
    request(`/api/opportunities/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  optimizeResume: (targetRoleTitle) =>
    request('/api/resume/optimize', { method: 'POST', body: JSON.stringify({ targetRoleTitle }) }),
  evaluateInterview: (payload) =>
    request('/api/interview/evaluate', { method: 'POST', body: JSON.stringify(payload) }),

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
