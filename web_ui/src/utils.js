export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function fmt(n) {
  if (n === null || n === undefined || n === '—') return '—';
  return Number(n).toLocaleString('en-IN');
}

export function fmtTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const now = Date.now();
  const diff = now - d.getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
  return d.toLocaleDateString();
}

export function riskColor(score) {
  if (score >= 0.7) return '#ffb4ab';
  if (score >= 0.4) return '#FFB7C5';
  return '#4de082';
}

export function riskLabel(score) {
  if (score >= 0.7) return 'HIGH';
  if (score >= 0.4) return 'MEDIUM';
  return 'LOW';
}

export function skeleton(h, w) {
  const hs = typeof h === 'number' ? `${h}px` : h;
  const ws = typeof w === 'number' ? `${w}px` : '100%';
  return `<div class="animate-pulse rounded-md" style="height:${hs};width:${ws};background:var(--surface-container-high);opacity:0.5;"></div>`;
}

export function pageHeader(title, subtitle) {
  return `
  <header class="mb-2 relative z-10">
    <h1 class="font-black tc-text" style="font-size:clamp(28px,5vw,48px);line-height:1.1;letter-spacing:-0.02em;">${title}</h1>
    <p class="text-sm tc-text-muted mt-2 max-w-xl">${subtitle}</p>
  </header>`;
}

export function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

let toastTimer;
export function toast(msg, icon = 'check_circle', color = '#4de082') {
  const el = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  const iconEl = document.getElementById('toast-icon');
  msgEl.textContent = msg;
  iconEl.textContent = icon;
  iconEl.style.color = color;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
}
