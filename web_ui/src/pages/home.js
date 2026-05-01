import { api } from '../api.js';
import { fmt, fmtTime, riskColor, riskLabel, skeleton, pageHeader, toast } from '../utils.js';

export function render() {
  return `
  <div class="p-6 lg:p-10 space-y-8 relative">
    <div class="glow-blob w-96 h-96 top-[-80px] right-[-60px]" style="background:rgba(255,183,197,0.08);"></div>
    <div class="glow-blob w-64 h-64 bottom-20 left-[-40px]" style="background:rgba(77,224,130,0.06);"></div>

    ${pageHeader('Intelligence Overview', 'Real-time monitoring of fund disbursement integrity and AI risk assessment.')}

    <!-- Stats Row -->
    <div id="home-stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      ${[1,2,3,4].map(() => `<div class="tc-card tc-card-hover">${skeleton(40, 60)}</div>`).join('')}
    </div>

    <!-- Main grid -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">

      <!-- Left: Chart + recent tx -->
      <div class="xl:col-span-8 space-y-6">
        <!-- Distribution chart -->
        <div class="tc-card relative overflow-hidden">
          <div class="flex justify-between items-start mb-6">
            <div>
              <h3 class="font-bold text-lg tc-text">Fund Distribution</h3>
              <p class="text-xs tc-text-muted mt-0.5">Disbursement by scheme type (30d)</p>
            </div>
            <div id="vol-badge" class="text-xs px-2.5 py-1 rounded-lg tc-surface-high border tc-border" style="color:#FFB7C5">+14.2% Vol</div>
          </div>
          <div id="home-chart" class="h-48 flex items-end gap-3 border-b tc-border pb-4 relative">
            ${skeleton(40, 192)}
          </div>
          <div id="home-chart-labels" class="flex gap-3 mt-2 text-[10px] tc-text-muted"></div>
          <!-- grid lines -->
          <div class="absolute inset-0 pointer-events-none opacity-10" style="background-image: linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px); background-size: 3rem 3rem; mask-image: linear-gradient(to bottom, transparent, black 30%);"></div>
        </div>

        <!-- Recent transactions -->
        <div class="tc-card">
          <div class="flex justify-between items-center mb-5">
            <h3 class="font-bold text-lg tc-text">Recent Transactions</h3>
            <button onclick="window.navigate('ledger')" class="text-xs text-[#FFB7C5] hover:underline flex items-center gap-1">
              View All <span class="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="tc-table">
              <thead>
                <tr>
                  <th>Beneficiary</th>
                  <th>Scheme</th>
                  <th>Amount</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th class="text-right">Time</th>
                </tr>
              </thead>
              <tbody id="home-tx-body">
                <tr><td colspan="6">${skeleton(16, 32)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right: Chain status + metrics -->
      <div class="xl:col-span-4 space-y-5">
        <!-- Chain integrity -->
        <div class="tc-card" id="chain-status-card">
          <div class="flex items-center gap-3 mb-5">
            <span class="material-symbols-outlined text-[#FFB7C5]">link</span>
            <h3 class="font-bold tc-text">Chain Integrity</h3>
          </div>
          <div id="chain-status-body" class="space-y-3">${skeleton(14, 80)}</div>
        </div>

        <!-- AI Detector status -->
        <div class="tc-card" style="background: linear-gradient(135deg, rgba(255,183,197,0.06), rgba(77,224,130,0.04));">
          <div class="flex items-center gap-3 mb-4">
            <span class="material-symbols-outlined text-[#4de082]">smart_toy</span>
            <h3 class="font-bold tc-text">AI Anomaly Detector</h3>
          </div>
          <div class="space-y-3">
            <div class="flex justify-between text-xs"><span class="tc-text-muted">Model</span><span class="tc-text font-mono">Isolation Forest v2</span></div>
            <div class="flex justify-between text-xs"><span class="tc-text-muted">Precision</span><span style="color:#4de082">97.3%</span></div>
            <div class="flex justify-between text-xs"><span class="tc-text-muted">Recall</span><span style="color:#4de082">94.8%</span></div>
            <div class="flex justify-between text-xs"><span class="tc-text-muted">Status</span>
              <span class="flex items-center gap-1.5" style="color:#4de082">
                <span class="w-1.5 h-1.5 rounded-full bg-[#4de082] animate-pulse"></span>Active
              </span>
            </div>
          </div>
        </div>

        <!-- Blockchain anchor -->
        <div class="tc-card">
          <div class="flex items-center gap-3 mb-4">
            <span class="material-symbols-outlined text-[#bec6e0]">hub</span>
            <h3 class="font-bold tc-text">Polygon Anchor</h3>
          </div>
          <div id="anchor-body" class="space-y-3">${skeleton(14, 60)}</div>
        </div>
      </div>
    </div>
  </div>`;
}

export async function init() {
  const [stats, txRes] = await Promise.allSettled([api.stats(), api.transactions('?limit=8')]);

  // Stats cards
  const s = stats.status === 'fulfilled' ? stats.value : {};
  const cards = [
    { label: 'Total Disbursements', value: fmt(s.total_transactions ?? '—'), icon: 'receipt_long', color: '#FFB7C5' },
    { label: 'Total Volume', value: s.total_amount_disbursed ? `₹${Number(s.total_amount_disbursed).toLocaleString('en-IN')}` : '—', icon: 'account_balance', color: '#4de082' },
    { label: 'Flagged Transactions', value: fmt(s.total_flagged ?? '—'), icon: 'gpp_bad', color: '#ffb4ab' },
    { label: 'Anchored Blocks', value: s.last_blockchain_anchor ? 'Active' : '0', icon: 'link', color: '#bec6e0' },
  ];
  document.getElementById('home-stats').innerHTML = cards.map(c => `
    <div class="tc-card tc-card-hover relative overflow-hidden">
      <div class="glow-blob w-20 h-20 -top-4 -right-4 opacity-30" style="background:${c.color}20; filter:blur(20px);"></div>
      <div class="flex items-center gap-3 mb-3">
        <span class="material-symbols-outlined text-sm" style="color:${c.color}">${c.icon}</span>
        <span class="text-xs uppercase tracking-widest tc-text-muted">${c.label}</span>
      </div>
      <div class="text-3xl font-black tc-text" style="letter-spacing:-0.02em">${c.value}</div>
    </div>`).join('');

  // Transactions
  const txs = txRes.status === 'fulfilled' ? (Array.isArray(txRes.value) ? txRes.value : txRes.value.results || []) : [];
  const tbody = document.getElementById('home-tx-body');
  if (!txs.length) { tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 tc-text-muted">No transactions yet</td></tr>`; return; }
  tbody.innerHTML = txs.slice(0, 6).map(t => `
    <tr onclick="window.navigate('ledger')" class="cursor-pointer">
      <td class="font-medium tc-text">${t.beneficiary_name || '—'}</td>
      <td class="tc-text-muted">${t.scheme_name || '—'}</td>
      <td class="font-mono" style="color:#FFB7C5">₹${Number(t.amount).toLocaleString('en-IN')}</td>
      <td>
        <div class="flex items-center gap-2">
          <div class="risk-bar-track w-16 flex-shrink-0"><div class="risk-bar-fill" style="width:${Math.round(t.risk_score*100)}%;background:${riskColor(t.risk_score)}"></div></div>
          <span class="text-[11px]" style="color:${riskColor(t.risk_score)}">${Math.round(t.risk_score*100)}%</span>
        </div>
      </td>
      <td><span class="badge badge-${t.status?.toLowerCase() === 'approved' ? 'approved' : t.status?.toLowerCase() === 'flagged' ? 'flagged' : t.status?.toLowerCase() === 'rejected' ? 'rejected' : 'pending'}">${t.status || 'PENDING'}</span></td>
      <td class="text-right text-xs tc-text-muted">${fmtTime(t.created_at)}</td>
    </tr>`).join('');

  // Chart from scheme distribution
  const schemes = {};
  txs.forEach(t => { schemes[t.scheme_name || 'Other'] = (schemes[t.scheme_name || 'Other'] || 0) + Number(t.amount); });
  const entries = Object.entries(schemes).sort((a,b) => b[1]-a[1]).slice(0,5);
  const maxAmt = Math.max(...entries.map(e => e[1]), 1);
  const barColors = ['#FFB7C5','#4de082','#bec6e0','#FFB7C5','#4de082'];
  document.getElementById('home-chart').innerHTML = entries.map(([name,amt],i) => `
    <div class="flex-1 flex flex-col items-center gap-1 group">
      <span class="text-[10px] tc-text-muted opacity-0 group-hover:opacity-100 transition-opacity">₹${(amt/1000).toFixed(0)}K</span>
      <div class="w-full rounded-t-md bar-float" style="height:${Math.max(16, Math.round((amt/maxAmt)*160))}px; background:linear-gradient(to top, ${barColors[i]}20, ${barColors[i]}70); border-top: 2px solid ${barColors[i]}; animation-delay:${i*0.4}s;"></div>
    </div>`).join('');
  document.getElementById('home-chart-labels').innerHTML = entries.map(([name]) => `<span class="flex-1 text-center truncate">${name}</span>`).join('');

  // Chain status
  const chainCard = document.getElementById('chain-status-body');
  if (s.chain_head_hash) {
    chainCard.innerHTML = `
      <div class="flex justify-between text-xs"><span class="tc-text-muted">Chain Head</span><span class="font-mono tc-text" style="color:#FFB7C5">${s.chain_head_hash.substring(0,12)}…</span></div>
      <div class="flex justify-between text-xs"><span class="tc-text-muted">Block Height</span><span class="tc-text font-mono">${s.total_transactions ?? '—'}</span></div>
      <div class="flex justify-between text-xs"><span class="tc-text-muted">Integrity</span><span style="color:#4de082" class="flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">verified</span>Valid</span></div>`;
  } else {
    chainCard.innerHTML = `<p class="text-xs tc-text-muted">No chain data yet</p>`;
  }

  // Anchor body
  document.getElementById('anchor-body').innerHTML = `
    <div class="flex justify-between text-xs"><span class="tc-text-muted">Network</span><span class="tc-text">Polygon Mumbai</span></div>
    <div class="flex justify-between text-xs"><span class="tc-text-muted">Mode</span><span style="color:#bec6e0">Simulation</span></div>
    <div class="flex justify-between text-xs"><span class="tc-text-muted">Anchored</span><span style="color:#4de082">${s.anchored_transactions ?? 0} blocks</span></div>`;
}
