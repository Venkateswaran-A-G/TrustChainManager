import { api, decodeJwt } from './api.js';
import { applyTheme, toggleTheme } from './theme.js';
import { toast } from './utils.js';

// ── Pages ──
const pages = {
  home:     () => import('./pages/home.js'),
  ledger:   () => import('./pages/ledger.js'),
  audit:    () => import('./pages/audit.js'),
  admin:    () => import('./pages/admin.js'),
  settings: () => import('./pages/settings.js'),
};

const NAV = [
  { id: 'home',     label: 'Overview',       icon: 'home' },
  { id: 'ledger',   label: 'Ledger Explorer', icon: 'database' },
  { id: 'audit',    label: 'Risk Audit',      icon: 'monitoring' },
  { id: 'admin',    label: 'Admin Portal',    icon: 'shield_person', adminOnly: true },
  { id: 'settings', label: 'Settings',        icon: 'settings' },
];

let currentUser = null;
export const getUser = () => currentUser;

// ── Auth state ──
function isLoggedIn() { return !!sessionStorage.getItem('tc_jwt'); }

function loadUser() {
  const t = sessionStorage.getItem('tc_jwt');
  if (!t) return;
  try {
    const p = decodeJwt(t);
    currentUser = { username: String(p.username || p.user_id || 'User'), role: p.role || 'viewer', groups: p.groups || [] };
  } catch {}
}

// ── Boot ──
applyTheme();

async function boot() {
  if (isLoggedIn()) {
    loadUser();
    // Hydrate user info from server so username/role are accurate
    try {
      const t = sessionStorage.getItem('tc_jwt');
      const me = await fetch('/api/me/', { headers: { Authorization: `Bearer ${t}` } })
        .then(r => r.ok ? r.json() : null);
      if (me) currentUser = { ...currentUser, ...me, username: String(me.username || currentUser.username) };
    } catch {}
    showApp();
  } else {
    showLogin();
  }
}
boot();

// ── Login ──
function showLogin() {
  document.getElementById('login-page').classList.remove('hidden');
  document.getElementById('app-shell').classList.add('hidden');
  const form = document.getElementById('login-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const u = document.getElementById('l-user').value.trim();
    const p = document.getElementById('l-pass').value;
    const btn = document.getElementById('login-btn');
    const spinner = document.getElementById('login-spinner');
    const errEl = document.getElementById('login-err');
    const btnTxt = document.getElementById('login-btn-text');
    btn.disabled = true; spinner.classList.remove('hidden'); btnTxt.textContent = 'Authenticating…'; errEl.classList.add('hidden');
    try {
      const data = await api.login(u, p);
      sessionStorage.setItem('tc_jwt', data.access);
      loadUser();
      // Also fetch user profile if available
      try {
        const me = await fetch('/api/me/', { headers: { Authorization: `Bearer ${data.access}` }}).then(r => r.ok ? r.json() : null);
        if (me) currentUser = { ...currentUser, ...me };
      } catch {}
      showApp();
    } catch(err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false; spinner.classList.add('hidden'); btnTxt.textContent = 'AUTHENTICATE';
    }
  });
}

// ── App shell ──
function showApp() {
  document.getElementById('login-page').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  setupLayout();
  const hash = location.hash.replace('#','') || 'home';
  navigate(hash in pages ? hash : 'home');
}

function setupLayout() {
  // Header info
  const u = currentUser;
  document.getElementById('header-username').textContent = u?.username || '';
  document.getElementById('sidebar-username').textContent = u?.username || '';
  document.getElementById('sidebar-role').textContent = u?.role || u?.groups?.[0] || '';
  document.getElementById('mob-username').textContent = `${u?.username || ''} · ${u?.role || ''}`;

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('tc_jwt');
    location.reload();
  });

  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => {
    toggleTheme();
    applyTheme();
  });

  // Mobile sidebar
  const mobBtn = document.getElementById('mob-menu-btn');
  const mobSidebar = document.getElementById('mob-sidebar');
  const mobOverlay = document.getElementById('mob-overlay');
  const mobClose = document.getElementById('mob-close');
  function openMob() { mobSidebar.classList.remove('hidden'); mobSidebar.classList.add('flex'); mobOverlay.classList.remove('hidden'); document.body.style.overflow='hidden'; }
  function closeMob() { mobSidebar.classList.add('hidden'); mobSidebar.classList.remove('flex'); mobOverlay.classList.add('hidden'); document.body.style.overflow=''; }
  mobBtn.addEventListener('click', openMob);
  mobClose.addEventListener('click', closeMob);
  mobOverlay.addEventListener('click', closeMob);

  buildNavs(closeMob);

  // Global navigate
  window.navigate = navigate;
}

function buildNavs(closeMob) {
  const u = currentUser;
  const items = NAV.filter(n => !n.adminOnly || u?.groups?.includes('Admin') || u?.role === 'admin');

  const navHTML = (closeFn) => items.map(n => `
    <button class="nav-item" id="nav-${n.id}" onclick="window.navigate('${n.id}');${closeFn||''}">
      <span class="material-symbols-outlined">${n.icon}</span>
      <span>${n.label}</span>
    </button>`).join('');

  document.getElementById('sidebar-nav').innerHTML = navHTML('');
  document.getElementById('mob-nav').innerHTML = navHTML("document.getElementById('mob-overlay').click();");

  // Bottom nav (mobile) — compact
  const botItems = NAV.filter(n => !n.adminOnly || u?.groups?.includes('Admin') || u?.role === 'admin');
  document.getElementById('bottom-nav').innerHTML = botItems.map(n => `
    <button id="bot-${n.id}" onclick="window.navigate('${n.id}')" class="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors tc-text-muted hover:text-[#FFB7C5]" style="font-size:10px;font-weight:600;letter-spacing:0.04em;">
      <span class="material-symbols-outlined" style="font-size:22px">${n.icon}</span>
      <span class="hidden xs:block truncate">${n.label.split(' ')[0]}</span>
    </button>`).join('');
}

function setActiveNav(id) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll(`[id^="bot-"]`).forEach(el => { el.style.color = ''; el.style.removeProperty('color'); });
  document.getElementById(`nav-${id}`)?.classList.add('active');
  document.getElementById(`mob-nav`)?.querySelector(`[id="nav-${id}"]`)?.classList.add('active');
  const botEl = document.getElementById(`bot-${id}`);
  if (botEl) { botEl.style.color = '#FFB7C5'; }
}

// ── Router ──
async function navigate(pageId) {
  if (!(pageId in pages)) pageId = 'home';
  location.hash = pageId;
  setActiveNav(pageId);
  const content = document.getElementById('page-content');
  content.innerHTML = '';

  try {
    const mod = await pages[pageId]();
    content.innerHTML = mod.render();
    if (mod.init) await mod.init();
  } catch(e) {
    console.error(e);
    content.innerHTML = `<div class="p-10 text-center"><p class="tc-text-muted text-sm">${e.message}</p></div>`;
  }
}

// Handle browser back/forward
window.addEventListener('hashchange', () => {
  const h = location.hash.replace('#', '');
  if (h in pages) navigate(h);
});
