async function request(path, options = {}) {
  const resp = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }

  if (!resp.ok) {
    const err = new Error(data?.error || `Request failed (${resp.status})`);
    err.status = resp.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getHealth: () => request('/api/health'),
  getSupply: () => request('/api/supply'),
  toggleSupplyAlert: (payload) =>
    request('/api/supply', { method: 'POST', body: JSON.stringify(payload) }),
  getReports: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/reports${qs ? `?${qs}` : ''}`);
  },
  submitReport: (payload) =>
    request('/api/reports', { method: 'POST', body: JSON.stringify(payload) }),
  lookupReport: (id) => request(`/api/reports/${encodeURIComponent(id)}`),
  updateReportStatus: (id, payload) =>
    request(`/api/reports/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getUsage: () => request('/api/usage'),
  addUsage: (payload) =>
    request('/api/usage', { method: 'POST', body: JSON.stringify(payload) }),
  deleteUsage: (id) =>
    request(`/api/usage?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
  askAssistant: (payload) =>
    request('/api/ai/chat', { method: 'POST', body: JSON.stringify(payload) }),
  analyzeLeakPhoto: (payload) =>
    request('/api/ai/analyze-leak', { method: 'POST', body: JSON.stringify(payload) }),
  getCoordSession: () => request('/api/coordinator/auth'),
  loginCoordinator: (passcode) =>
    request('/api/coordinator/auth', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),
  logoutCoordinator: () =>
    request('/api/coordinator/auth', { method: 'DELETE' }),
  publishAdvisory: (payload) =>
    request('/api/coordinator/supply', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getFeedback: () => request('/api/feedback'),
  submitFeedback: (payload) =>
    request('/api/feedback', { method: 'POST', body: JSON.stringify(payload) }),
};

const DRAFTS_KEY = 'aquagrid_offline_report_drafts_v1';
const CLIENT_TOKEN_KEY = 'aquagrid_alert_client_token_v1';
const SUBSCRIBED_LOCALITIES_KEY = 'aquagrid_subscribed_localities_v1';

export function loadOfflineDrafts() {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineDrafts(drafts) {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts.slice(0, 10)));
  } catch {
    // ignore quota errors
  }
}

export function getOrCreateAlertToken() {
  try {
    let tok = localStorage.getItem(CLIENT_TOKEN_KEY);
    if (!tok) {
      tok = `AQ-SUB-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_TOKEN_KEY, tok);
    }
    return tok;
  } catch {
    return 'AQ-SUB-LOCAL';
  }
}

export function loadSubscribedLocalities() {
  try {
    const raw = localStorage.getItem(SUBSCRIBED_LOCALITIES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubscribedLocalities(list) {
  try {
    localStorage.setItem(SUBSCRIBED_LOCALITIES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}
