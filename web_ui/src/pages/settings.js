import { isDark, toggleTheme } from '../theme.js';
import { pageHeader, toast } from '../utils.js';
import { getUser } from '../main.js';

export function render() {
  const user = getUser();
  const name = String(user?.username || 'User');
  const role = user?.role || (user?.groups?.[0]) || 'Viewer';
  const dark = isDark();

  return `
  <div class="p-6 lg:p-10 space-y-6">
    <div class="glow-blob w-96 h-96 top-[-80px] right-[-60px]" style="background:rgba(255,183,197,0.06);"></div>
    <div class="glow-blob w-64 h-64 bottom-20 left-[-40px]" style="background:rgba(77,224,130,0.04);"></div>

    ${pageHeader('Settings', 'Manage your account preferences, security, and notification behaviors.')}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">

      <!-- Left column: Profile + Security -->
      <div class="lg:col-span-4 space-y-5">

        <!-- Profile card -->
        <div class="tc-card text-center relative overflow-hidden">
          <div class="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none" style="background:rgba(255,183,197,0.08);filter:blur(30px);"></div>
          <div class="relative mb-4">
            <div class="w-24 h-24 rounded-full mx-auto flex items-center justify-center border-2 relative" style="border-color:#FFB7C5;background:rgba(255,183,197,0.1);">
              <span class="material-symbols-outlined text-5xl" style="color:#FFB7C5">account_circle</span>
            </div>
          </div>
          <h3 class="font-bold text-xl tc-text mb-1">${name}</h3>
          <p class="text-sm tc-text-muted mb-3">${name.toLowerCase()}@trustchain.gov.in</p>
          <span class="badge badge-pending">${role}</span>
        </div>

        <!-- Security status -->
        <div class="tc-card">
          <h3 class="font-bold tc-text mb-4 flex items-center gap-2 border-b tc-border pb-3">
            <span class="material-symbols-outlined text-[18px]" style="color:#FFB7C5">shield_lock</span>
            Security Status
          </h3>
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <div>
                <p class="text-sm font-medium tc-text">Two-Factor Auth</p>
                <p class="text-xs tc-text-muted">Hardware Key Required</p>
              </div>
              <span class="flex items-center gap-1 text-xs px-2 py-1 rounded" style="background:rgba(77,224,130,0.1);color:#4de082;border:1px solid rgba(77,224,130,0.2)">
                <span class="material-symbols-outlined text-[13px]">check_circle</span>Active
              </span>
            </div>
            <button class="w-full text-left text-sm py-2 px-3 rounded-lg flex justify-between items-center group tc-surface-high hover:opacity-80 transition-opacity">
              <span class="tc-text">Change Password</span>
              <span class="material-symbols-outlined text-[16px] tc-text-muted">chevron_right</span>
            </button>
            <button class="w-full text-left text-sm py-2 px-3 rounded-lg flex justify-between items-center group tc-surface-high hover:opacity-80 transition-opacity">
              <span class="tc-text">Active Sessions (3)</span>
              <span class="material-symbols-outlined text-[16px] tc-text-muted">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Right column: Appearance + Notifications -->
      <div class="lg:col-span-8 space-y-5">

        <!-- Appearance -->
        <div class="tc-card relative overflow-hidden">
          <div class="absolute bottom-0 right-0 w-48 h-48 rounded-full pointer-events-none" style="background:rgba(77,224,130,0.04);filter:blur(40px);"></div>
          <h3 class="font-bold text-lg tc-text mb-5 flex items-center gap-2">
            <span class="material-symbols-outlined" style="color:#4de082">palette</span>Appearance
          </h3>
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 p-4 rounded-xl tc-surface-high border tc-border">
            <div>
              <p class="font-medium tc-text">Interface Theme</p>
              <p class="text-sm tc-text-muted">Select your preferred color mode.</p>
            </div>
            <div class="flex items-center gap-1 p-1 rounded-full border tc-border" style="background:var(--surface-container-lowest)">
              <button id="theme-light" class="w-10 h-10 rounded-full flex items-center justify-center transition-all ${!dark ? 'bg-[#FFB7C5] text-[#360c19]' : 'tc-text-muted hover:tc-text'}" onclick="window._setTheme(false)">
                <span class="material-symbols-outlined text-[20px]">light_mode</span>
              </button>
              <button id="theme-dark" class="w-10 h-10 rounded-full flex items-center justify-center transition-all ${dark ? '' : 'tc-text-muted hover:tc-text'}" style="${dark?'background:var(--surface-container-highest);color:#4de082;box-shadow:0 0 12px rgba(77,224,130,0.2);border:1px solid var(--border)':''}" onclick="window._setTheme(true)">
                <span class="material-symbols-outlined text-[20px]" style="font-variation-settings:'FILL' ${dark?1:0}">dark_mode</span>
              </button>
              <button class="w-10 h-10 rounded-full flex items-center justify-center tc-text-muted hover:tc-text transition-all" onclick="window._setTheme(null)" title="System default">
                <span class="material-symbols-outlined text-[20px]">desktop_windows</span>
              </button>
            </div>
          </div>
          <!-- Theme previews -->
          <div class="grid grid-cols-2 gap-4">
            <div class="cursor-pointer" onclick="window._setTheme(false)">
              <div class="h-28 rounded-xl mb-2 relative overflow-hidden border-2 ${!dark?'border-[#FFB7C5] shadow-[0_0_15px_rgba(255,183,197,0.2)]':'border-transparent hover:border-white/10'} transition-all" style="background:linear-gradient(135deg,#f9f9f9,#eeeeee)">
                ${!dark?`<div class="absolute top-2 right-2 text-[#FFB7C5]"><span class="material-symbols-outlined text-[16px]" style="font-variation-settings:'FILL' 1">check_circle</span></div>`:''}
                <div class="absolute inset-x-0 top-0 h-5 flex gap-1 px-2 items-center" style="background:#e8e8e8">
                  <div class="w-1.5 h-1.5 rounded-full bg-black/10"></div>
                  <div class="w-1.5 h-1.5 rounded-full bg-black/10"></div>
                  <div class="w-1.5 h-1.5 rounded-full bg-black/10"></div>
                </div>
                <div class="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-10 rounded" style="background:rgba(255,183,197,0.3);"></div>
              </div>
              <p class="text-xs text-center tc-text-muted ${!dark?'text-[#FFB7C5] font-medium':''}">Light Mode${!dark?' (Active)':''}</p>
            </div>
            <div class="cursor-pointer" onclick="window._setTheme(true)">
              <div class="h-28 rounded-xl mb-2 relative overflow-hidden border-2 ${dark?'border-[#4de082] shadow-[0_0_15px_rgba(77,224,130,0.15)]':'border-transparent hover:border-white/10'} transition-all" style="background:linear-gradient(135deg,#1E293B,#0F172A)">
                ${dark?`<div class="absolute top-2 right-2" style="color:#4de082"><span class="material-symbols-outlined text-[16px]" style="font-variation-settings:'FILL' 1">check_circle</span></div>`:''}
                <div class="absolute inset-x-0 top-0 h-5 flex gap-1 px-2 items-center bg-slate-950">
                  <div class="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                  <div class="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                  <div class="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                </div>
                <div class="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-10 rounded" style="background:rgba(77,224,130,0.1);border:1px solid rgba(77,224,130,0.2);"></div>
              </div>
              <p class="text-xs text-center tc-text-muted ${dark?'font-medium':''}">Dark Mode${dark?' (Active)':''}</p>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="tc-card">
          <h3 class="font-bold text-lg tc-text mb-5 flex items-center gap-2">
            <span class="material-symbols-outlined" style="color:#FFB7C5">notifications_active</span>
            Notifications
          </h3>
          <div class="space-y-3">
            ${[
              { icon: 'mail', label: 'Email Digests', sub: 'Daily summary of asset movements.', on: false, id: 'notif-email' },
              { icon: 'ad_units', label: 'Push Notifications', sub: 'Real-time alerts on your authenticated devices.', on: true, id: 'notif-push' },
              { icon: 'warning', label: 'Critical Security Alerts', sub: 'Cannot be disabled. Delivered via SMS & Email.', on: true, locked: true, id: 'notif-critical' },
            ].map(n => `
              <div class="flex items-center justify-between p-3 rounded-lg hover:opacity-90 transition-opacity tc-surface-high border tc-border">
                <div class="flex items-start gap-3">
                  <span class="material-symbols-outlined tc-text-muted mt-0.5">${n.icon}</span>
                  <div>
                    <p class="text-sm font-medium tc-text">${n.label}</p>
                    <p class="text-xs tc-text-muted">${n.sub}</p>
                  </div>
                </div>
                <div id="${n.id}" class="tc-toggle ${n.on?'on':''} ${n.locked?'opacity-50 cursor-not-allowed':''}" ${!n.locked?`onclick="this.classList.toggle('on')"`:''}>
                  <div class="dot"></div>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <!-- API Access -->
        <div class="tc-card">
          <h3 class="font-bold text-lg tc-text mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined tc-text-muted">api</span>API Access
          </h3>
          <div class="p-3 rounded-lg tc-surface-high border tc-border flex items-center justify-between">
            <div>
              <p class="text-sm font-medium tc-text">JWT Token</p>
              <p class="text-xs tc-text-muted font-mono mt-0.5">••••••••••••••••••••••••••••••••</p>
            </div>
            <button onclick="navigator.clipboard.writeText(sessionStorage.getItem('tc_jwt')||'').then(()=>window._toast('Token copied','content_copy','#4de082'))" class="text-xs px-3 py-1.5 rounded-lg border tc-border tc-text-muted hover:text-[#FFB7C5] hover:border-[#FFB7C5] transition-colors">
              <span class="material-symbols-outlined text-[16px] align-middle">content_copy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

export async function init() {
  window._setTheme = (d) => {
    if (d === null) { localStorage.removeItem('tc_dark'); }
    else { localStorage.setItem('tc_dark', d ? '1' : '0'); }
    import('../theme.js').then(m => m.applyTheme());
    // Re-render settings to update active state
    setTimeout(() => window.navigate('settings'), 50);
  };
  window._toast = toast;
}
