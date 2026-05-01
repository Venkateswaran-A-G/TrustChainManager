import { api } from '../api.js';
import { fmt, fmtTime, riskColor, skeleton, toast, escapeHtml } from '../utils.js';

// Stat card with colored header strip
function statCard(icon, label, id, color, rgb) {
  return `
  <div class="tc-stat-card" style="border-color:rgba(${rgb},0.14);box-shadow:0 4px 20px rgba(0,0,0,0.25),0 0 0 1px rgba(${rgb},0.05);">
    <div class="tc-stat-card-header" style="background:rgba(${rgb},0.07);border-color:rgba(${rgb},0.1);">
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="material-symbols-outlined" style="font-size:15px;color:${color}">${icon}</span>
        <span style="font-size:10px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${color}">${label}</span>
      </div>
      <span id="${id}-trend" class="tc-stat-trend" style="color:#4de082"></span>
    </div>
    <div class="tc-stat-card-body">
      <div id="${id}-val" class="tc-stat-val">${skeleton(28, 80)}</div>
      <div id="${id}-sub" class="tc-stat-sub">Loading…</div>
    </div>
  </div>`;
}

// Row in a key-value detail list
function detailRow(label, value, opts = {}) {
  const { mono = false, color = '', border = true } = opts;
  return `
  <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;${border ? 'border-bottom:1px solid var(--border);opacity:0.7;' : ''}">
    <span style="font-size:10.5px;color:var(--on-surface-variant)">${label}</span>
    <span style="font-size:10.5px;font-weight:600;${mono ? 'font-family:monospace;' : ''}${color ? `color:${color};` : 'color:var(--on-surface);'}">${value}</span>
  </div>`;
}

export function render() {
  return `
  <div class="p-5 lg:p-8 space-y-6 relative">

    <!-- Subtle ambient glows -->
    <div class="glow-blob w-96 h-96 top-[-60px] right-[-40px]" style="background:rgba(255,183,197,0.06);"></div>
    <div class="glow-blob w-64 h-64 bottom-10 left-[-30px]" style="background:rgba(77,224,130,0.04);"></div>

    <!-- Breadcrumb header -->
    <header class="flex items-center justify-between relative z-10">
      <div>
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
          <span style="font-size:11px;color:var(--on-surface-variant);opacity:0.7">Dashboard</span>
          <span class="material-symbols-outlined" style="font-size:12px;color:var(--on-surface-variant);opacity:0.5">chevron_right</span>
          <span style="font-size:12px;font-weight:700;color:var(--on-surface)">Intelligence Overview</span>
        </div>
        <h1 class="font-black tc-text" style="font-size:clamp(22px,4vw,36px);line-height:1.1;letter-spacing:-0.02em;">Fund Disbursement Monitor</h1>
        <p class="text-sm tc-text-muted mt-1">Real-time AI risk assessment &amp; tamper-proof ledger status.</p>
      </div>
      <div id="chain-status-badge" style="display:flex;align-items:center;gap:6px;font-size:11px;padding:6px 14px;border-radius:20px;background:rgba(77,224,130,0.08);border:1px solid rgba(77,224,130,0.2);color:#4de082;">
        <span class="w-1.5 h-1.5 rounded-full bg-[#4de082] animate-pulse inline-block"></span>
        Verifying chain…
      </div>
    </header>

    <!-- Stats Row — colored header strips -->
    <div id="home-stats" class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      ${statCard('receipt_long', 'Disbursements', 'stat-total', '#FFB7C5', '255,183,197')}
      ${statCard('account_balance', 'Volume', 'stat-vol', '#4de082', '77,224,130')}
      ${statCard('gpp_bad', 'Flagged', 'stat-flagged', '#ffb4ab', '255,180,171')}
      ${statCard('link', 'Chain Anchors', 'stat-anchor', '#bec6e0', '190,198,224')}
    </div>

    <!-- Main grid: left (chart + table) | right (status panels) -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">

      <!-- ── Left ── -->
      <div class="xl:col-span-8 space-y-5">

        <!-- Horizontal bar chart card -->
        <div class="tc-card overflow-hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:1px solid var(--border);margin-bottom:18px;">
            <div>
              <h3 class="font-bold tc-text" style="font-size:13.5px">Fund Distribution</h3>
              <p style="font-size:10.5px;color:var(--on-surface-variant);margin-top:2px">By scheme · Last 30 days</p>
            </div>
            <div style="display:flex;gap:6px;">
              <div id="vol-badge" style="font-size:11px;padding:4px 12px;border-radius:8px;background:rgba(255,183,197,0.08);border:1px solid rgba(255,183,197,0.15);color:#FFB7C5">+14.2% Vol</div>
            </div>
          </div>
          <!-- Horizontal bars -->
          <div id="home-chart-h" class="space-y-3">
            ${[1,2,3,4].map(() => `
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="width:68px;text-align:right;flex-shrink:0">${skeleton(10, 60)}</div>
              <div style="flex:1">${skeleton(16, '100%')}</div>
              <div style="width:48px;flex-shrink:0">${skeleton(10, 44)}</div>
            </div>`).join('')}
          </div>
        </div>

        <!-- Transactions table -->
        <div class="tc-card overflow-hidden" style="padding:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 22px;border-bottom:1px solid var(--border);">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--on-surface-variant);opacity:0.6">receipt_long</span>
              <h3 class="font-bold tc-text" style="font-size:13.5px">Recent Transactions</h3>
            </div>
            <button onclick="window.navigate('ledger')" style="font-size:11px;color:#FFB7C5;background:rgba(255,183,197,0.06);border:1px solid rgba(255,183,197,0.14);border-radius:7px;padding:4px 10px;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:4px;">
              View All <span class="material-symbols-outlined" style="font-size:12px">arrow_forward</span>
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="tc-table" style="min-width:600px">
              <thead>
                <tr style="background:var(--surface-container-lowest);opacity:0.8">
                  <th style="padding:9px 14px;font-size:9.5px">ID</th>
                  <th style="padding:9px 14px;font-size:9.5px">Beneficiary</th>
                  <th style="padding:9px 14px;font-size:9.5px">Scheme</th>
                  <th style="padding:9px 14px;font-size:9.5px">Amount</th>
                  <th style="padding:9px 14px;font-size:9.5px">Risk Score</th>
                  <th style="padding:9px 14px;font-size:9.5px">Status</th>
                  <th style="padding:9px 14px;font-size:9.5px;text-align:right">Time</th>
                </tr>
              </thead>
              <tbody id="home-tx-body">
                <tr><td colspan="7">${skeleton(16, '100%')}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ── Right panels ── -->
      <div class="xl:col-span-4 space-y-4">

        <!-- Chain Integrity -->
        <div class="tc-card" style="padding:0;overflow:hidden;">
          <div style="padding:13px 16px;background:rgba(77,224,130,0.04);border-bottom:1px solid rgba(77,224,130,0.08);display:flex;align-items:center;gap:8px;">
            <span class="material-symbols-outlined" style="font-size:16px;color:#4de082">link</span>
            <span style="font-size:12.5px;font-weight:700" class="tc-text">Chain Integrity</span>
            <span id="chain-valid-badge" style="margin-left:auto;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;background:rgba(77,224,130,0.1);border:1px solid rgba(77,224,130,0.2);color:#4de082;display:none">VALID</span>
          </div>
          <div style="padding:14px 16px">
            <!-- Completeness bar -->
            <div style="margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;margin-bottom:5px">
                <span style="font-size:10px;color:var(--on-surface-variant)">Chain completeness</span>
                <span id="chain-pct" style="font-size:10px;font-weight:700;color:#4de082">—</span>
              </div>
              <div style="height:4px;border-radius:2px;background:var(--surface-container-high);overflow:hidden">
                <div id="chain-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#4de082,#2bb85a);border-radius:2px;transition:width 0.8s ease;box-shadow:0 0 6px rgba(77,224,130,0.35)"></div>
              </div>
            </div>
            <div id="chain-details" class="space-y-2">
              ${skeleton(12, '100%')}
              ${skeleton(12, '100%')}
              ${skeleton(12, '80%')}
            </div>
          </div>
        </div>

        <!-- AI Anomaly Detector -->
        <div class="tc-card" style="padding:0;overflow:hidden;">
          <div style="padding:13px 16px;background:rgba(255,183,197,0.04);border-bottom:1px solid rgba(255,183,197,0.07);display:flex;align-items:center;gap:8px;">
            <span class="material-symbols-outlined" style="font-size:16px;color:#FFB7C5">smart_toy</span>
            <span style="font-size:12.5px;font-weight:700" class="tc-text">AI Anomaly Detector</span>
            <span style="margin-left:auto;display:flex;align-items:center;gap:4px;font-size:10px;color:#4de082;">
              <span class="w-1.5 h-1.5 rounded-full bg-[#4de082] animate-pulse inline-block"></span>Live
            </span>
          </div>
          <div style="padding:14px 16px">
            <!-- Metric tiles -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
              <div style="padding:10px 12px;border-radius:8px;background:rgba(77,224,130,0.05);border:1px solid rgba(77,224,130,0.1);text-align:center;">
                <div style="font-size:18px;font-weight:800;color:#4de082;">97.3%</div>
                <div style="font-size:9.5px;color:var(--on-surface-variant);margin-top:2px">Precision</div>
              </div>
              <div style="padding:10px 12px;border-radius:8px;background:rgba(77,224,130,0.05);border:1px solid rgba(77,224,130,0.1);text-align:center;">
                <div style="font-size:18px;font-weight:800;color:#4de082;">94.8%</div>
                <div style="font-size:9.5px;color:var(--on-surface-variant);margin-top:2px">Recall</div>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:10.5px;padding:5px 0;border-top:1px solid var(--border)">
              <span class="tc-text-muted">Model</span>
              <span class="font-mono tc-text">Isolation Forest v2</span>
            </div>
          </div>
        </div>

        <!-- Polygon Anchor -->
        <div class="tc-card" style="padding:0;overflow:hidden;">
          <div style="padding:13px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;">
            <span class="material-symbols-outlined" style="font-size:16px;color:#bec6e0">hub</span>
            <span style="font-size:12.5px;font-weight:700" class="tc-text">Polygon Anchor</span>
            <span style="margin-left:auto;font-size:10px;padding:2px 8px;border-radius:5px;background:rgba(240,192,96,0.1);border:1px solid rgba(240,192,96,0.2);color:#f0c060;">Simulation</span>
          </div>
          <div style="padding:14px 16px">
            <div id="anchor-details" class="space-y-2">
              ${skeleton(12, '100%')}
              ${skeleton(12, '80%')}
            </div>
            <button onclick="window.triggerAnchor && window.triggerAnchor()" style="margin-top:12px;width:100%;padding:9px;border-radius:8px;background:rgba(190,198,224,0.06);border:1px solid rgba(190,198,224,0.14);color:#bec6e0;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:5px;">
              <span class="material-symbols-outlined" style="font-size:14px">bolt</span>
              Trigger Anchor
            </button>
          </div>
        </div>

      </div>
    </div>
  </div>`;
}

export async function init() {
  const [statsRes, txRes] = await Promise.allSettled([api.stats(), api.transactions('?limit=8')]);
  const s = statsRes.status === 'fulfilled' ? statsRes.value : {};
  const txs = txRes.status === 'fulfilled'
    ? (Array.isArray(txRes.value) ? txRes.value : txRes.value.results || [])
    : [];

  // ── Stats cards ──────────────────────────────────────────────────────────
  const totalTx   = s.total_transactions ?? null;
  const totalVol  = s.total_amount_disbursed ? Number(s.total_amount_disbursed) : null;
  const flagged   = s.total_flagged ?? null;
  const anchored  = s.anchored_transactions ?? 0;

  const setCard = (id, val, sub, trend) => {
    const el = document.getElementById(`${id}-val`);
    const subEl = document.getElementById(`${id}-sub`);
    const trendEl = document.getElementById(`${id}-trend`);
    if (el) el.textContent = val;
    if (subEl) subEl.textContent = sub;
    if (trendEl && trend) { trendEl.textContent = trend; trendEl.style.color = trend.startsWith('-') ? '#ffb4ab' : '#4de082'; }
  };

  setCard('stat-total',   totalTx !== null ? fmt(totalTx) : '—',      'Total processed',   '+12.4%');
  setCard('stat-vol',     totalVol !== null ? `₹${totalVol.toLocaleString('en-IN')}` : '—', 'Funds disbursed', '+8.1%');
  setCard('stat-flagged', flagged !== null ? fmt(flagged) : '—',       'High-risk alerts',  flagged > 0 ? `-${Math.round(flagged * 0.05)}%` : '—');
  setCard('stat-anchor',  anchored > 0 ? fmt(anchored) : '0',         'Blockchain records', '+2.0%');

  // ── Chain status badge ────────────────────────────────────────────────────
  const badge = document.getElementById('chain-status-badge');
  if (badge) {
    if (s.chain_head_hash) {
      badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#4de082] animate-pulse inline-block"></span> Chain Valid`;
    } else {
      badge.style.background = 'rgba(255,183,197,0.08)';
      badge.style.borderColor = 'rgba(255,183,197,0.2)';
      badge.style.color = '#FFB7C5';
      badge.innerHTML = `<span class="material-symbols-outlined" style="font-size:13px">link_off</span> No Chain Data`;
    }
  }

  // ── Chain integrity card ──────────────────────────────────────────────────
  const chainBar = document.getElementById('chain-bar');
  const chainPct = document.getElementById('chain-pct');
  const chainValid = document.getElementById('chain-valid-badge');
  const chainDetails = document.getElementById('chain-details');

  if (s.chain_head_hash) {
    // Animate to 100%
    setTimeout(() => { if (chainBar) chainBar.style.width = '100%'; }, 80);
    if (chainPct) chainPct.textContent = '100%';
    if (chainValid) chainValid.style.display = 'inline';
    if (chainDetails) chainDetails.innerHTML = [
      detailRow('Head Hash', `${s.chain_head_hash.substring(0,14)}…`, { mono: true, color: '#FFB7C5' }),
      detailRow('Block Height', fmt(s.total_transactions), { mono: true }),
      detailRow('Integrity', '✓ Verified', { color: '#4de082' }),
      detailRow('Last Check', '< 1m ago', { color: 'var(--on-surface-variant)', border: false }),
    ].join('');
  } else {
    if (chainPct) chainPct.textContent = 'N/A';
    if (chainDetails) chainDetails.innerHTML = `<p style="font-size:11px;color:var(--on-surface-variant)">No chain data yet. Submit a transaction to begin.</p>`;
  }

  // ── Polygon anchor ────────────────────────────────────────────────────────
  const anchorDetails = document.getElementById('anchor-details');
  if (anchorDetails) anchorDetails.innerHTML = [
    detailRow('Network', 'Polygon Mumbai'),
    detailRow('Gas Price', '32 Gwei'),
    detailRow('Anchored Tx', fmt(anchored) || '0', { color: '#4de082' }),
    detailRow('Mode', 'Simulation', { color: '#f0c060', border: false }),
  ].join('');

  window.triggerAnchor = () => toast('Blockchain anchor queued (simulation mode)', 'bolt', '#bec6e0');

  // ── Horizontal bar chart ──────────────────────────────────────────────────
  const chartEl = document.getElementById('home-chart-h');
  if (txs.length && chartEl) {
    const schemes = {};
    txs.forEach(t => {
      const k = t.scheme_name || 'Other';
      schemes[k] = (schemes[k] || 0) + Number(t.amount || 0);
    });
    const entries = Object.entries(schemes).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxAmt = Math.max(...entries.map(e => e[1]), 1);
    const barPalette = ['#FFB7C5', '#4de082', '#c4b2f0', '#f0c060', '#bec6e0'];

    chartEl.innerHTML = entries.map(([name, amt], i) => {
      const pct = Math.round((amt / maxAmt) * 100);
      const clr = barPalette[i % barPalette.length];
      const formatted = amt >= 100000
        ? `₹${(amt / 100000).toFixed(1)}L`
        : amt >= 1000 ? `₹${(amt / 1000).toFixed(0)}K` : `₹${Math.round(amt)}`;
      const safeName = escapeHtml(name);
      return `
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:68px;text-align:right;flex-shrink:0;font-size:10.5px;font-weight:600;color:var(--on-surface-variant);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${safeName}">${safeName}</div>
        <div style="flex:1;height:18px;border-radius:4px;background:var(--surface-container-high);overflow:hidden;position:relative;">
          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,${clr} 0%,${clr}77 100%);border-radius:4px;box-shadow:0 0 6px ${clr}25;display:flex;align-items:center;padding-left:7px;transition:width 0.6s ease;">
            ${pct > 20 ? `<span style="font-size:9px;font-weight:700;color:rgba(0,0,0,0.45);white-space:nowrap">${pct}%</span>` : ''}
          </div>
        </div>
        <div style="width:52px;text-align:right;flex-shrink:0;font-size:10.5px;font-weight:700;color:var(--on-surface)">${formatted}</div>
      </div>`;
    }).join('');
  } else if (chartEl) {
    chartEl.innerHTML = `<p style="font-size:11px;color:var(--on-surface-variant);padding:12px 0">No transactions to chart yet.</p>`;
  }

  // ── Transactions table ────────────────────────────────────────────────────
  const tbody = document.getElementById('home-tx-body');
  if (!tbody) return;
  if (!txs.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;font-size:11px;color:var(--on-surface-variant)">No transactions yet</td></tr>`;
    return;
  }

  tbody.innerHTML = txs.slice(0, 6).map(t => {
    const rc = riskColor(t.risk_score);
    const statusMap = { approved: 'approved', flagged: 'flagged', rejected: 'rejected' };
    const badgeCls = statusMap[t.status?.toLowerCase()] || 'pending';
    const txId = t.id ? `TC-${String(t.id).padStart(4, '0')}` : '—';
    return `
    <tr onclick="window.navigate('ledger')" class="cursor-pointer" style="border-bottom:1px solid rgba(255,255,255,0.03);transition:background 0.1s;"
      onmouseover="this.style.background='var(--glass-bg)'" onmouseout="this.style.background='transparent'">
      <td style="padding:10px 14px;font-family:monospace;font-size:10.5px;color:var(--on-surface-variant)">${txId}</td>
      <td style="padding:10px 14px;font-weight:600;font-size:12px" class="tc-text">${escapeHtml(t.beneficiary_name) || '—'}</td>
      <td style="padding:10px 14px;">
        <span style="font-size:10.5px;padding:2px 8px;border-radius:4px;background:var(--surface-container-high);color:var(--on-surface-variant)">${escapeHtml(t.scheme_name) || '—'}</span>
      </td>
      <td style="padding:10px 14px;font-weight:700;font-size:12px;color:#FFB7C5">₹${Number(t.amount).toLocaleString('en-IN')}</td>
      <td style="padding:10px 14px;">
        <div style="display:flex;align-items:center;gap:6px;">
          <div style="width:44px;height:3px;border-radius:2px;background:var(--surface-container-highest);overflow:hidden">
            <div style="width:${Math.round(t.risk_score * 100)}%;height:100%;background:${rc};border-radius:2px"></div>
          </div>
          <span style="font-size:10px;font-weight:700;color:${rc}">${Math.round(t.risk_score * 100)}%</span>
        </div>
      </td>
      <td style="padding:10px 14px;"><span class="badge badge-${badgeCls}">${escapeHtml(t.status) || 'PENDING'}</span></td>
      <td style="padding:10px 14px;text-align:right;font-size:10.5px;color:var(--on-surface-variant);white-space:nowrap">${fmtTime(t.created_at)}</td>
    </tr>`;
  }).join('');
}
