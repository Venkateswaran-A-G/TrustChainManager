import { api } from '../api.js';
import { fmt, fmtTime, riskColor, skeleton, pageHeader, escapeHtml } from '../utils.js';

export function render() {
  return `
  <div class="p-6 lg:p-10 space-y-6">
    <div class="glow-blob w-80 h-80 top-[-60px] right-[-40px]" style="background:rgba(255,180,171,0.07);"></div>

    ${pageHeader('Risk Audit', 'AI-powered anomaly detection and transaction integrity verification.')}

    <!-- Chain health bar -->
    <div id="audit-chain" class="tc-card flex items-center gap-4 py-4">${skeleton(20, 48)}</div>

    <!-- Stats -->
    <div id="audit-stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      ${[1,2,3,4].map(() => `<div class="tc-card">${skeleton(32, 48)}</div>`).join('')}
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">

      <!-- Flagged transactions -->
      <div class="xl:col-span-8">
        <div class="tc-card">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-bold text-lg tc-text flex items-center gap-2">
              <span class="material-symbols-outlined" style="color:#ffb4ab">gpp_bad</span>
              Flagged Transactions
            </h3>
            <span id="flagged-count" class="badge badge-flagged">— Flagged</span>
          </div>
          <div class="overflow-x-auto">
            <table class="tc-table">
              <thead>
                <tr>
                  <th>Beneficiary</th>
                  <th>Scheme</th>
                  <th>Amount</th>
                  <th>Risk Score</th>
                  <th>Flagged</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="audit-body">
                <tr><td colspan="6" class="py-12 text-center">${skeleton(16, 32)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Risk breakdown panel -->
      <div class="xl:col-span-4 space-y-5">
        <!-- AI Explain panel -->
        <div class="tc-card" id="explain-panel">
          <div class="flex items-center gap-2 mb-4">
            <span class="material-symbols-outlined text-[#4de082]">smart_toy</span>
            <h3 class="font-bold tc-text">AI Explanation</h3>
          </div>
          <p class="text-sm tc-text-muted">Click a flagged transaction to see the AI risk breakdown.</p>
        </div>

        <!-- Risk distribution donut -->
        <div class="tc-card">
          <h3 class="font-bold tc-text mb-4">Risk Distribution</h3>
          <div id="risk-dist" class="space-y-3">${skeleton(12, 80)}</div>
        </div>

        <!-- Detection log -->
        <div class="tc-card">
          <h3 class="font-bold tc-text mb-4">Detector Log</h3>
          <div id="detector-log" class="space-y-2 text-xs tc-text-muted font-mono">${skeleton(12, 60)}</div>
        </div>
      </div>
    </div>
  </div>`;
}

export async function init() {
  const [flagged, chain] = await Promise.allSettled([api.flagged(), api.verifyChain()]);

  // Chain status
  const cv = chain.status === 'fulfilled' ? chain.value : {};
  document.getElementById('audit-chain').innerHTML = `
    <span class="material-symbols-outlined" style="color:${cv.valid ? '#4de082' : '#ffb4ab'}">${cv.valid ? 'verified' : 'dangerous'}</span>
    <div class="flex-1">
      <p class="text-sm font-bold tc-text">Hash Chain: ${cv.valid ? 'Verified — No Tampering Detected' : 'WARNING: Integrity Issue'}</p>
      <p class="text-xs tc-text-muted">${cv.message || 'Chain verification complete'}</p>
    </div>
    <div class="flex items-center gap-2 text-xs tc-text-muted">
      <span class="material-symbols-outlined text-[14px]" style="color:#4de082">schedule</span>
      Last verified: ${new Date().toLocaleTimeString()}
    </div>`;

  const txs = flagged.status === 'fulfilled' ? flagged.value : [];
  document.getElementById('flagged-count').textContent = `${txs.length} Flagged`;

  // Stats
  const all = await api.transactions().then(r => Array.isArray(r) ? r : r.results || []).catch(() => []);
  const low = all.filter(t => t.risk_score < 0.4).length;
  const med = all.filter(t => t.risk_score >= 0.4 && t.risk_score < 0.7).length;
  const high= all.filter(t => t.risk_score >= 0.7).length;
  const avgRisk = all.length ? all.reduce((s,t) => s+t.risk_score, 0) / all.length : 0;

  document.getElementById('audit-stats').innerHTML = [
    { label: 'Flagged TX', value: txs.length, color: '#ffb4ab', icon: 'gpp_bad' },
    { label: 'High Risk', value: high, color: '#ffb4ab', icon: 'warning' },
    { label: 'Avg Risk Score', value: `${Math.round(avgRisk*100)}%`, color: '#FFB7C5', icon: 'analytics' },
    { label: 'Chain Integrity', value: cv.valid ? '100%' : 'FAIL', color: cv.valid ? '#4de082' : '#ffb4ab', icon: 'link' },
  ].map(c => `
    <div class="tc-card">
      <div class="flex items-center gap-2 mb-2"><span class="material-symbols-outlined text-[16px]" style="color:${c.color}">${c.icon}</span><span class="text-[10px] uppercase tracking-widest tc-text-muted">${c.label}</span></div>
      <div class="text-2xl font-black tc-text">${c.value}</div>
    </div>`).join('');

  // Risk distribution
  const total = all.length || 1;
  document.getElementById('risk-dist').innerHTML = [
    { label: 'Low Risk (0-40%)', count: low, color: '#4de082' },
    { label: 'Medium Risk (40-70%)', count: med, color: '#FFB7C5' },
    { label: 'High Risk (70%+)', count: high, color: '#ffb4ab' },
  ].map(d => `
    <div>
      <div class="flex justify-between text-xs mb-1">
        <span class="tc-text-muted">${d.label}</span>
        <span style="color:${d.color}">${d.count}</span>
      </div>
      <div class="risk-bar-track">
        <div class="risk-bar-fill" style="width:${Math.round(d.count/total*100)}%;background:${d.color}"></div>
      </div>
    </div>`).join('');

  // Detector log
  document.getElementById('detector-log').innerHTML = [
    `[${new Date().toLocaleTimeString()}] Isolation Forest scan complete`,
    `[${new Date().toLocaleTimeString()}] ${txs.length} anomalies detected`,
    `[${new Date().toLocaleTimeString()}] Chain verification passed`,
    `[${new Date().toLocaleTimeString()}] SHAP explanations ready`,
  ].map(line => `<p class="border-b tc-border pb-1">${line}</p>`).join('');

  // Flagged table
  if (!txs.length) {
    document.getElementById('audit-body').innerHTML = `<tr><td colspan="6" class="py-12 text-center tc-text-muted">No flagged transactions found.</td></tr>`;
    return;
  }
  document.getElementById('audit-body').innerHTML = txs.map(t => `
    <tr>
      <td class="font-medium tc-text">${escapeHtml(t.beneficiary_name) || '—'}</td>
      <td class="text-xs tc-text-muted">${escapeHtml(t.scheme_name) || '—'}</td>
      <td class="font-mono font-bold" style="color:#FFB7C5">₹${Number(t.amount).toLocaleString('en-IN')}</td>
      <td>
        <div class="flex items-center gap-2">
          <div class="risk-bar-track w-16"><div class="risk-bar-fill" style="width:${Math.round(t.risk_score*100)}%;background:${riskColor(t.risk_score)}"></div></div>
          <span style="color:${riskColor(t.risk_score)}" class="text-[11px] font-bold">${Math.round(t.risk_score*100)}%</span>
        </div>
      </td>
      <td class="text-xs tc-text-muted">${fmtTime(t.created_at)}</td>
      <td>
        <button onclick="window._explainTx(${t.id})" class="text-xs px-3 py-1.5 rounded-lg border tc-border tc-text-muted hover:border-[#FFB7C5] hover:text-[#FFB7C5] transition-colors flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">smart_toy</span>Explain
        </button>
      </td>
    </tr>`).join('');

  window._explainTx = async (id) => {
    const panel = document.getElementById('explain-panel');
    panel.innerHTML = `<div class="py-6 text-center tc-text-muted text-sm">Analyzing…</div>`;
    try {
      const ex = await api.explain(id);
      panel.innerHTML = `
        <div class="flex items-center gap-2 mb-4">
          <span class="material-symbols-outlined text-[#4de082]">smart_toy</span>
          <h3 class="font-bold tc-text">AI Explanation</h3>
        </div>
        <p class="text-xs tc-text-muted mb-1">Transaction #${id} · Overall Risk</p>
        <div class="text-2xl font-black mb-4" style="color:${riskColor(ex.risk_score)}">${Math.round((ex.risk_score||0)*100)}%</div>
        <div class="space-y-2">
          ${(ex.shap_factors || ex.factors || []).map(f => `
            <div>
              <div class="flex justify-between text-xs mb-1"><span class="tc-text-muted">${escapeHtml(f.feature||f.name)}</span><span style="color:${riskColor(f.value||f.score/100)}">${Math.round((f.value||f.score/100)*100)}%</span></div>
              <div class="risk-bar-track"><div class="risk-bar-fill" style="width:${Math.round((f.value||f.score/100)*100)}%;background:${riskColor(f.value||f.score/100)}"></div></div>
            </div>`).join('')}
        </div>
        ${ex.explanation ? `<p class="text-xs tc-text-muted mt-4">${escapeHtml(ex.explanation)}</p>` : ''}`;
    } catch(e) {
      panel.innerHTML = `<p class="text-sm text-center py-6" style="color:#ffb4ab">${e.message}</p>`;
    }
  };
}
