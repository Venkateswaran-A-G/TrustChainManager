import { api } from '../api.js';
import { fmt, fmtTime, riskColor, skeleton, pageHeader, closeModal, escapeHtml } from '../utils.js';

let allTx = [];
let currentFilter = 'ALL';
let searchTerm = '';

export function render() {
  return `
  <div class="p-6 lg:p-10 space-y-6">
    ${pageHeader('Ledger Explorer', 'Browse and verify all fund disbursement transactions on the immutable hash-chain.')}

    <!-- Filters -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex-1 min-w-[200px] relative">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] tc-text-muted">search</span>
        <input id="ledger-search" type="text" placeholder="Search beneficiary, scheme, hash…" class="tc-input pl-10" />
      </div>
      <div class="relative">
        <select id="ledger-filter" class="tc-select pr-8">
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="FLAGGED">Flagged</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <span class="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] tc-text-muted">expand_more</span>
      </div>
      <div class="relative">
        <select id="ledger-scheme" class="tc-select pr-8">
          <option value="">All Schemes</option>
        </select>
        <span class="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] tc-text-muted">expand_more</span>
      </div>
      <div id="ledger-live" class="flex items-center gap-2 px-3 py-2 rounded-lg tc-surface-high border tc-border text-xs tc-text-muted">
        <span class="w-1.5 h-1.5 rounded-full bg-[#4de082] animate-pulse"></span>Live
      </div>
    </div>

    <!-- Stats strip -->
    <div id="ledger-strip" class="grid grid-cols-2 md:grid-cols-4 gap-3">
      ${[1,2,3,4].map(() => `<div class="tc-card py-3">${skeleton(12,40)}</div>`).join('')}
    </div>

    <!-- Table -->
    <div class="tc-card overflow-hidden p-0">
      <div class="overflow-x-auto">
        <table class="tc-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Beneficiary</th>
              <th>Scheme</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Risk Score</th>
              <th>Status</th>
              <th class="text-right">Time</th>
              <th></th>
            </tr>
          </thead>
          <tbody id="ledger-body">
            <tr><td colspan="9" class="py-12 text-center">${skeleton(16, 32)}</td></tr>
          </tbody>
        </table>
      </div>
      <div id="ledger-pagination" class="p-4 border-t tc-border flex items-center justify-between text-xs tc-text-muted">
        <span id="ledger-count">Loading…</span>
        <div class="flex gap-2" id="ledger-pages"></div>
      </div>
    </div>
  </div>

  <!-- Detail Modal -->
  <div id="tx-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick="window._closeModal()"></div>
    <div class="relative tc-glass-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
      <button onclick="window._closeModal()" class="absolute top-4 right-4 tc-text-muted hover:text-[#FFB7C5]">
        <span class="material-symbols-outlined">close</span>
      </button>
      <div id="tx-modal-body"><div class="py-10 text-center tc-text-muted">Loading…</div></div>
    </div>
  </div>`;
}

let page = 1;
const PER = 20;

export async function init() {
  const raw = await api.transactions();
  allTx = Array.isArray(raw) ? raw : (raw.results || []);

  // Populate scheme filter
  const schemes = [...new Set(allTx.map(t => t.scheme_name).filter(Boolean))];
  const sel = document.getElementById('ledger-scheme');
  schemes.forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s; sel.appendChild(o); });

  // Stats strip
  const total = allTx.length;
  const approved = allTx.filter(t => t.status === 'APPROVED').length;
  const flagged  = allTx.filter(t => t.status === 'FLAGGED').length;
  const vol = allTx.reduce((s,t) => s + Number(t.amount), 0);
  document.getElementById('ledger-strip').innerHTML = [
    { label:'Total Records', value: total, color:'#FFB7C5', icon:'receipt_long' },
    { label:'Approved', value: approved, color:'#4de082', icon:'check_circle' },
    { label:'Flagged', value: flagged, color:'#ffb4ab', icon:'gpp_bad' },
    { label:'Total Volume', value:`₹${(vol/100000).toFixed(1)}L`, color:'#bec6e0', icon:'account_balance' },
  ].map(c => `
    <div class="tc-card py-3">
      <div class="flex items-center gap-2 mb-1"><span class="material-symbols-outlined text-[16px]" style="color:${c.color}">${c.icon}</span><span class="text-[10px] uppercase tracking-widest tc-text-muted">${c.label}</span></div>
      <div class="text-xl font-black tc-text">${c.value}</div>
    </div>`).join('');

  // Events
  document.getElementById('ledger-search').addEventListener('input', e => { searchTerm = e.target.value.toLowerCase(); page=1; render_table(); });
  document.getElementById('ledger-filter').addEventListener('change', e => { currentFilter = e.target.value; page=1; render_table(); });
  document.getElementById('ledger-scheme').addEventListener('change', e => { page=1; render_table(); });

  render_table();

  window._closeModal = () => document.getElementById('tx-modal').classList.add('hidden');
  window._openTx = openTx;
}

function filtered() {
  const scheme = document.getElementById('ledger-scheme')?.value || '';
  return allTx.filter(t => {
    if (currentFilter !== 'ALL' && t.status !== currentFilter) return false;
    if (scheme && t.scheme_name !== scheme) return false;
    if (searchTerm) {
      const s = `${t.beneficiary_name}${t.scheme_name}${t.ledger_hash}${t.transaction_type}`.toLowerCase();
      if (!s.includes(searchTerm)) return false;
    }
    return true;
  });
}

function render_table() {
  const data = filtered();
  const total = data.length;
  const pages = Math.ceil(total / PER);
  const slice = data.slice((page-1)*PER, page*PER);

  document.getElementById('ledger-count').textContent = `${total} records`;

  // Pages
  const pgEl = document.getElementById('ledger-pages');
  pgEl.innerHTML = ['‹', ...Array.from({length: Math.min(pages,5)}, (_,i)=>i+1), '›'].map(p => {
    const isNum = typeof p === 'number';
    const isCur = isNum && p === page;
    const disabled = p==='‹'&&page===1 || p==='›'&&page>=pages;
    return `<button onclick="window._setPage(${p==='‹'?page-1:p==='›'?page+1:p})" ${disabled?'disabled':''} class="px-2.5 py-1 rounded text-xs ${isCur?'bg-[#FFB7C5] text-[#360c19] font-bold':'tc-surface-high tc-text hover:bg-opacity-80'} ${disabled?'opacity-40 cursor-not-allowed':''}">${p}</button>`;
  }).join('');
  window._setPage = p => { if(p>=1&&p<=pages){page=p;render_table();} };

  if (!slice.length) {
    document.getElementById('ledger-body').innerHTML = `<tr><td colspan="9" class="py-12 text-center tc-text-muted">No transactions match your filter.</td></tr>`;
    return;
  }

  document.getElementById('ledger-body').innerHTML = slice.map((t,i) => `
    <tr class="cursor-pointer" onclick="window._openTx(${t.id})">
      <td class="font-mono text-xs tc-text-muted">${t.block_height ?? i+1}</td>
      <td class="font-medium tc-text">${escapeHtml(t.beneficiary_name) || '—'}</td>
      <td class="tc-text-muted text-xs">${escapeHtml(t.scheme_name) || '—'}</td>
      <td class="text-xs tc-text-muted">${escapeHtml(t.transaction_type) || '—'}</td>
      <td class="font-mono font-bold" style="color:#FFB7C5">₹${Number(t.amount).toLocaleString('en-IN')}</td>
      <td>
        <div class="flex items-center gap-2">
          <div class="risk-bar-track w-16"><div class="risk-bar-fill" style="width:${Math.round(t.risk_score*100)}%;background:${riskColor(t.risk_score)}"></div></div>
          <span class="text-[10px]" style="color:${riskColor(t.risk_score)}">${Math.round(t.risk_score*100)}%</span>
        </div>
      </td>
      <td><span class="badge badge-${escapeHtml((t.status||'pending').toLowerCase())}">${escapeHtml(t.status) || 'PENDING'}</span></td>
      <td class="text-right text-xs tc-text-muted whitespace-nowrap">${fmtTime(t.created_at)}</td>
      <td><span class="material-symbols-outlined text-[16px] tc-text-muted">chevron_right</span></td>
    </tr>`).join('');
}

async function openTx(id) {
  const modal = document.getElementById('tx-modal');
  const body = document.getElementById('tx-modal-body');
  modal.classList.remove('hidden');
  body.innerHTML = `<div class="py-10 text-center tc-text-muted">Loading…</div>`;
  try {
    const [tx, explain] = await Promise.all([api.transactionDetail(id), api.explain(id)]);
    body.innerHTML = txDetailHTML(tx, explain);
    window._approveTx = async (id) => { await api.approve(id); closeModal('tx-modal'); allTx = allTx.map(t => t.id===id?{...t,status:'APPROVED'}:t); render_table(); };
    window._rejectTx  = async (id) => { await api.reject(id);  closeModal('tx-modal'); allTx = allTx.map(t => t.id===id?{...t,status:'REJECTED'}:t); render_table(); };
  } catch(e) {
    body.innerHTML = `<p class="text-center py-10" style="color:#ffb4ab">${e.message}</p>`;
  }
}

function txDetailHTML(tx, ex) {
  const rc = riskColor(tx.risk_score);
  return `
    <div class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 class="text-xl font-black tc-text">${escapeHtml(tx.beneficiary_name)}</h2>
          <p class="text-sm tc-text-muted mt-0.5">${escapeHtml(tx.scheme_name)} · ${escapeHtml(tx.transaction_type)}</p>
        </div>
        <span class="badge badge-${escapeHtml((tx.status||'pending').toLowerCase())} text-sm">${escapeHtml(tx.status)}</span>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        ${[
          ['Amount', `₹${Number(tx.amount).toLocaleString('en-IN')}`],
          ['Block Height', tx.block_height ?? '—'],
          ['Created', new Date(tx.created_at).toLocaleString()],
          ['Risk Score', `${Math.round(tx.risk_score*100)}%`],
        ].map(([k,v]) => `<div class="tc-surface-high rounded-lg p-3"><p class="text-[10px] uppercase tracking-widest tc-text-muted">${k}</p><p class="font-bold tc-text mt-1">${v}</p></div>`).join('')}
      </div>
      <div>
        <p class="text-[10px] uppercase tracking-widest tc-text-muted mb-2">Block Hash</p>
        <code class="block text-xs p-3 rounded-lg tc-surface-high" style="color:#bec6e0;word-break:break-all">${escapeHtml(tx.ledger_hash) || '—'}</code>
      </div>
      ${ex?.shap_factors || ex?.factors ? `
      <div>
        <p class="text-[10px] uppercase tracking-widest tc-text-muted mb-3">AI Risk Breakdown</p>
        <div class="space-y-2">
          ${(ex.shap_factors||ex.factors||[]).map(f => `
            <div>
              <div class="flex justify-between text-xs mb-1"><span class="tc-text-muted">${escapeHtml(f.feature||f.name)}</span><span style="color:${riskColor(f.value||f.score/100)}">${Math.round((f.value||f.score/100)*100)}%</span></div>
              <div class="risk-bar-track"><div class="risk-bar-fill" style="width:${Math.round((f.value||f.score/100)*100)}%;background:${riskColor(f.value||f.score/100)}"></div></div>
            </div>`).join('')}
        </div>
      </div>` : ''}
      ${tx.status === 'PENDING' || tx.status === 'FLAGGED' ? `
      <div class="flex gap-3 pt-2">
        <button onclick="window._approveTx(${tx.id})" class="flex-1 py-2.5 rounded-xl font-bold text-sm" style="background:rgba(77,224,130,0.15);color:#4de082;border:1px solid rgba(77,224,130,0.3)">
          <span class="material-symbols-outlined text-[16px] align-text-bottom">check_circle</span> Approve
        </button>
        <button onclick="window._rejectTx(${tx.id})" class="flex-1 py-2.5 rounded-xl font-bold text-sm" style="background:rgba(255,180,171,0.1);color:#ffb4ab;border:1px solid rgba(255,180,171,0.3)">
          <span class="material-symbols-outlined text-[16px] align-text-bottom">cancel</span> Reject
        </button>
      </div>` : ''}
    </div>`;
}
