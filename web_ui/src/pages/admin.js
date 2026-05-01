import { api } from '../api.js';
import { fmt, fmtTime, riskColor, skeleton, pageHeader, toast, escapeHtml } from '../utils.js';
import { getUser } from '../main.js';

export function render() {
  const user = getUser();
  const isAdmin = user?.role === 'admin' || user?.groups?.includes('Admin');

  return `
  <div class="p-6 lg:p-10 space-y-6">
    <div class="glow-blob w-96 h-96 top-[-80px] right-[-60px]" style="background:rgba(255,183,197,0.07);"></div>

    ${pageHeader('Admin Portal', 'Authorize and route institutional fund disbursements.')}

    ${!isAdmin ? `<div class="tc-card flex items-center gap-4 py-4" style="border-color:rgba(255,180,171,0.3)">
      <span class="material-symbols-outlined" style="color:#ffb4ab">lock</span>
      <p class="tc-text text-sm">You have read-only access. Admin role required to create or approve disbursements.</p>
    </div>` : ''}

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">

      <!-- Left: Node overview + pending queue -->
      <div class="xl:col-span-8 space-y-6">

        <!-- Network topology card -->
        <div class="tc-card relative overflow-hidden min-h-[200px]">
          <div class="absolute inset-0 opacity-30" style="background-image:url('https://lh3.googleusercontent.com/aida-public/AB6AXuAC9vLWXSvwSI2h0CKq34bMTqAhkF-bPwiZlrLWO-t4h-XiKCBB7PLHJwpFhA1JHM9iwKTQjtITrUNJ5xLatfRJrzmkz7V46u6cDKIKwAQuCKznelploTBoyxJ_gB-rzVHXV1lqRXRzp8OlgmzD10OM8WTRMXN55GQu3E6qPIiVqyyd67nVrEL7saCtk8WzgG-OsZYb_CEwwuHWqsf2exuSPp4acbmqCYOM47YDkO1qP8maoJrorXcJHyfbwFOtcf-eweqL23sHKcc');background-size:cover;background-position:center;border-radius:12px;"></div>
          <div class="absolute inset-0 rounded-xl" style="background:linear-gradient(to top, var(--bg) 0%, transparent 100%);"></div>
          <div class="relative z-10 flex justify-between items-start mb-auto">
            <div>
              <h3 class="font-bold tc-text text-lg">Network Topology</h3>
              <p class="text-xs tc-text-muted">Real-time node synchronization status</p>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-full tc-surface-high border tc-border text-xs">
              <span class="w-2 h-2 rounded-full bg-[#4de082] animate-pulse"></span>
              <span style="color:#4de082">Optimal</span>
            </div>
          </div>
          <div class="relative z-10 grid grid-cols-3 gap-3 mt-28">
            ${[['Active Nodes','1,402'],['Consensus Rate','99.98%'],['Pending TX','']]
              .map(([k,v],i) => `<div class="tc-glass-card rounded-lg p-3 text-center">
                <p class="text-[10px] uppercase tracking-widest tc-text-muted mb-1">${k}</p>
                <p class="font-bold tc-text" id="${i===2?'admin-pending-count':''}">${v || '…'}</p>
              </div>`).join('')}
          </div>
        </div>

        <!-- Pending queue -->
        <div class="tc-card">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-lg tc-text">Pending Approvals</h3>
            <button onclick="window._reloadQueue()" class="text-xs tc-text-muted hover:text-[#FFB7C5] flex items-center gap-1 transition-colors">
              <span class="material-symbols-outlined text-[16px]">refresh</span>Refresh
            </button>
          </div>
          <div id="admin-queue">${skeleton(16, 80)}</div>
        </div>

        <!-- Config cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="tc-card">
            <h3 class="font-bold tc-text mb-4 flex items-center gap-2"><span class="material-symbols-outlined tc-text-muted">route</span>Routing Logic</h3>
            <div class="space-y-3">
              ${[['Auto-Split Liquidity','Distribute across Top 3 pools', true], ['Gas Optimization','Max Gwei: 45', false]]
                .map(([title, sub, on]) => `
                <div class="flex justify-between items-center p-3 rounded-lg tc-surface-high">
                  <div><p class="text-sm font-medium tc-text">${title}</p><p class="text-[11px] tc-text-muted">${sub}</p></div>
                  <div class="tc-toggle ${on ? 'on' : ''}"><div class="dot"></div></div>
                </div>`).join('')}
            </div>
          </div>
          <div class="tc-card">
            <h3 class="font-bold tc-text mb-4 flex items-center gap-2"><span class="material-symbols-outlined tc-text-muted">shield_lock</span>Risk Constraints</h3>
            <div class="space-y-3">
              ${[['Slippage Tolerance','0.5%', 25, '#FFB7C5'], ['Max TX Volume','500 ETH', 60, '#bec6e0']]
                .map(([k,v,w,c]) => `
                <div>
                  <div class="flex justify-between text-xs mb-1"><span class="tc-text-muted">${k}</span><span style="color:${c}">${v}</span></div>
                  <div class="risk-bar-track"><div class="risk-bar-fill" style="width:${w}%;background:${c}"></div></div>
                </div>`).join('')}
              <div class="flex items-center gap-2 pt-2 border-t tc-border">
                <span class="material-symbols-outlined text-[14px]" style="color:#ffb4ab">warning</span>
                <span class="text-[10px] uppercase tracking-widest" style="color:#ffb4ab">Strict KYC Enforcement Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: New disbursement form -->
      <div class="xl:col-span-4">
        <div class="tc-card h-full flex flex-col">
          <h3 class="font-bold text-lg tc-text border-b tc-border pb-4 mb-6">New Disbursement</h3>
          <form id="disburse-form" class="flex-1 space-y-5" ${!isAdmin?'style="opacity:0.5;pointer-events:none"':''}>
            <!-- Step 1 -->
            <div class="relative pl-8">
              <div class="absolute left-0 top-0 bottom-0 w-px" style="background:rgba(255,183,197,0.2);"></div>
              <div class="absolute -left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 tc-surface" style="border-color:#FFB7C5">
                <div class="w-2 h-2 rounded-full" style="background:#FFB7C5"></div>
              </div>
              <label class="block text-[10px] uppercase tracking-widest tc-text-muted mb-2">Beneficiary Name</label>
              <input id="d-name" type="text" placeholder="Jane Doe" class="tc-input" required />
            </div>
            <!-- Step 2 -->
            <div class="relative pl-8">
              <div class="absolute left-0 top-0 bottom-0 w-px" style="background:rgba(255,255,255,0.06);"></div>
              <div class="absolute -left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 tc-surface tc-border">
                <span class="text-[10px] font-bold tc-text-muted">2</span>
              </div>
              <label class="block text-[10px] uppercase tracking-widest tc-text-muted mb-2">Beneficiary ID</label>
              <input id="d-id" type="text" placeholder="BEN-2024-XXXX" class="tc-input font-mono" required />
            </div>
            <!-- Step 3 -->
            <div class="relative pl-8">
              <div class="absolute left-0 top-0 bottom-0 w-px" style="background:rgba(255,255,255,0.06);"></div>
              <div class="absolute -left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 tc-surface tc-border">
                <span class="text-[10px] font-bold tc-text-muted">3</span>
              </div>
              <label class="block text-[10px] uppercase tracking-widest tc-text-muted mb-2">Scheme</label>
              <input id="d-scheme" type="text" placeholder="PM-KISAN, MGNREGA…" class="tc-input" required />
            </div>
            <!-- Step 4 -->
            <div class="relative pl-8">
              <div class="absolute -left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 tc-surface tc-border">
                <span class="text-[10px] font-bold tc-text-muted">4</span>
              </div>
              <label class="block text-[10px] uppercase tracking-widest tc-text-muted mb-2">Transaction Type</label>
              <div class="relative">
                <select id="d-type" class="tc-select">
                  <option value="DISBURSAL">DISBURSAL</option>
                  <option value="GRANT">GRANT</option>
                  <option value="PENSION">PENSION</option>
                  <option value="SCHOLARSHIP">SCHOLARSHIP</option>
                  <option value="RELIEF">RELIEF</option>
                </select>
                <span class="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] tc-text-muted">expand_more</span>
              </div>
            </div>
            <!-- Amount -->
            <div class="relative pl-8">
              <div class="absolute -left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 tc-surface tc-border">
                <span class="text-[10px] font-bold tc-text-muted">5</span>
              </div>
              <label class="block text-[10px] uppercase tracking-widest tc-text-muted mb-2">Amount (₹)</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 tc-text-muted">₹</span>
                <input id="d-amount" type="number" min="1" step="0.01" placeholder="0.00" class="tc-input pl-7 text-right font-mono" required />
              </div>
            </div>
            <!-- Submit -->
            <div class="mt-6 pt-5 border-t tc-border">
              <div class="flex justify-between text-xs tc-text-muted mb-4">
                <span>Estimated Network Fee</span>
                <span class="font-mono">~₹12.45</span>
              </div>
              <button type="submit" id="disburse-btn" class="w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all" style="background:#FFB7C5;color:#360c19;box-shadow:0 0 20px rgba(255,183,197,0.4)">
                <span class="material-symbols-outlined text-[18px]" style="font-variation-settings:'FILL' 1">fingerprint</span>
                <span id="d-btn-text">Authorize Disbursement</span>
                <span id="d-spinner" class="hidden animate-spin material-symbols-outlined text-[18px]">progress_activity</span>
              </button>
              <p class="text-[11px] tc-text-muted text-center mt-3 flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[13px]">lock</span>
                Multi-sig requires 2/3 approvals
              </p>
            </div>
          </form>
          ${!isAdmin ? '<p class="text-center text-xs tc-text-muted mt-4">Contact your administrator for admin access.</p>' : ''}
        </div>
      </div>
    </div>
  </div>`;
}

export async function init() {
  await loadQueue();
  setupForm();
}

async function loadQueue() {
  const el = document.getElementById('admin-queue');
  if (!el) return;
  try {
    const raw = await api.transactions();
    const txs = (Array.isArray(raw) ? raw : raw.results || []).filter(t => t.status === 'PENDING' || t.status === 'FLAGGED');
    const pendingEl = document.getElementById('admin-pending-count');
    if (pendingEl) pendingEl.textContent = txs.length;
    if (!txs.length) { el.innerHTML = `<p class="text-sm tc-text-muted text-center py-6">No pending transactions.</p>`; return; }
    el.innerHTML = `<div class="space-y-2">` + txs.slice(0, 10).map(t => `
      <div class="flex items-center gap-3 p-3 rounded-xl tc-surface-high border tc-border">
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium tc-text truncate">${escapeHtml(t.beneficiary_name)}</p>
          <p class="text-xs tc-text-muted">${escapeHtml(t.scheme_name)} · ₹${Number(t.amount).toLocaleString('en-IN')}</p>
        </div>
        <span class="badge badge-${escapeHtml(t.status.toLowerCase())}">${escapeHtml(t.status)}</span>
        <div class="flex gap-2 flex-shrink-0">
          <button onclick="window._adminApprove(${t.id})" title="Approve" class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style="background:rgba(77,224,130,0.1);color:#4de082">
            <span class="material-symbols-outlined text-[16px]">check</span>
          </button>
          <button onclick="window._adminReject(${t.id})" title="Reject" class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style="background:rgba(255,180,171,0.1);color:#ffb4ab">
            <span class="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      </div>`).join('') + `</div>`;
  } catch(e) {
    el.innerHTML = `<p class="text-sm tc-text-muted text-center py-4">Failed to load queue: ${e.message}</p>`;
  }
}

function setupForm() {
  const form = document.getElementById('disburse-form');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('disburse-btn');
    const spinner = document.getElementById('d-spinner');
    const btnTxt = document.getElementById('d-btn-text');
    btn.disabled = true;
    spinner.classList.remove('hidden');
    btnTxt.textContent = 'Processing…';
    const name = document.getElementById('d-name').value.trim();
    const id = document.getElementById('d-id').value.trim();
    const aadhaarHash = await sha256(id);
    try {
      await api.create({
        beneficiary_id: id || `BEN-${Date.now()}`,
        beneficiary_name: name,
        scheme_name: document.getElementById('d-scheme').value.trim(),
        transaction_type: document.getElementById('d-type').value,
        amount: parseFloat(document.getElementById('d-amount').value),
        aadhaar_hash: aadhaarHash,
        bank_account_hash: await sha256(`BANK-${id}`),
      });
      toast('Disbursement authorized and queued', 'check_circle', '#4de082');
      form.reset();
      loadQueue();
    } catch(err) {
      toast(err.message, 'error', '#ffb4ab');
    } finally {
      btn.disabled = false;
      spinner.classList.add('hidden');
      btnTxt.textContent = 'Authorize Disbursement';
    }
  });

  window._adminApprove = async (id) => {
    try { await api.approve(id); toast('Approved', 'check_circle', '#4de082'); loadQueue(); }
    catch(e) { toast(e.message, 'error', '#ffb4ab'); }
  };
  window._adminReject = async (id) => {
    try { await api.reject(id); toast('Rejected', 'cancel', '#ffb4ab'); loadQueue(); }
    catch(e) { toast(e.message, 'error', '#ffb4ab'); }
  };
  window._reloadQueue = loadQueue;
}

async function sha256(msg) {
  const buf = new TextEncoder().encode(msg);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
}
