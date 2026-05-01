const BASE = '/api';

function token() { return sessionStorage.getItem('tc_jwt') || ''; }
function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token()}` };
}

async function req(method, path, body) {
  const opts = { method, headers: authHeaders() };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const r = await fetch(BASE + path, opts);
  if (r.status === 401) { sessionStorage.removeItem('tc_jwt'); window.location.reload(); }
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.detail || e.error || `HTTP ${r.status}`); }
  if (r.status === 204) return null;
  return r.json();
}

export const api = {
  login: (u, p) => fetch(BASE + '/token/', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username:u, password:p }) }).then(r => r.ok ? r.json() : r.json().then(e => Promise.reject(new Error(e.detail || 'Invalid credentials')))),
  stats: () => req('GET', '/stats/'),
  transactions: (params='') => req('GET', `/disburse/${params}`),
  flagged: () => req('GET', '/transactions/flagged_transactions/'),
  verifyChain: () => req('GET', '/transactions/verify_chain/'),
  transactionDetail: id => req('GET', `/transactions/${id}/`),
  explain: id => req('GET', `/transactions/${id}/explain/`),
  create: data => req('POST', '/transactions/', data),
  approve: id => req('POST', `/transactions/${id}/approve/`),
  reject: id => req('POST', `/transactions/${id}/reject/`),
  publicLedger: (params='') => req('GET', `/public/transactions/${params}`),
};

export function decodeJwt(t) {
  try {
    const p = t.split('.')[1];
    return JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/')));
  } catch { return {}; }
}
