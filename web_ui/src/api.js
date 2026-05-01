let _token = null;

export function setToken(t) { _token = t; localStorage.setItem('tc_jwt', t); }
export function getToken() { return _token || localStorage.getItem('tc_jwt'); }
export function clearToken() { _token = null; localStorage.removeItem('tc_jwt'); }
export function isLoggedIn() { return !!getToken(); }

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

export async function login(username, password) {
  const res = await fetch('/api/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Authentication failed');
  }
  const data = await res.json();
  setToken(data.access);
  return data;
}

export async function fetchDisburse() {
  const res = await fetch('/api/disburse/?limit=200', { headers: authHeaders() });
  if (res.status === 401) { clearToken(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error('Failed to fetch transaction data');
  const data = await res.json();
  // Handle paginated DRF responses
  return Array.isArray(data) ? data : (data.results ?? data);
}

export async function fetchExplain(txId) {
  const res = await fetch(`/api/transactions/${txId}/explain/`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch explanation');
  return res.json();
}

export async function fetchStats() {
  const res = await fetch('/api/stats/', { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}
