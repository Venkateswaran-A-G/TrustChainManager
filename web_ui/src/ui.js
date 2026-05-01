/** Populate and show the detail panel for a clicked transaction */
export function showDetailPanel(tx) {
  const panel = document.getElementById('detail-panel');
  panel.classList.remove('hidden');

  // Block & risk
  document.getElementById('dp-block').textContent = tx.block_height ?? '—';
  const risk = tx.risk_score ?? 0;
  document.getElementById('dp-risk-val').textContent = risk.toFixed(4);

  // Risk fill bar
  const fill = document.getElementById('dp-risk-fill');
  const track = fill.parentElement;
  if (!track.classList.contains('risk-fill-track')) {
    // Wrap fill in track if needed
  }
  fill.style.width = `${(risk * 100).toFixed(1)}%`;
  fill.style.background = riskGradient(risk);

  // Badge
  const badge = document.getElementById('risk-badge');
  const level = riskLevel(risk);
  badge.textContent = level;
  badge.className = `risk-badge ${level.toLowerCase()}`;

  // Fields
  document.getElementById('dp-hash').textContent   = tx.ledger_hash   ?? '—';
  document.getElementById('dp-prev').textContent   = tx.previous_hash  ?? '—';
  document.getElementById('dp-scheme').textContent = tx.scheme_name   ?? '—';
  document.getElementById('dp-amount').textContent = tx.amount ? `₹ ${Number(tx.amount).toLocaleString('en-IN')}` : '—';
  document.getElementById('dp-type').textContent   = tx.transaction_type ?? '—';

  const statusEl = document.getElementById('dp-status');
  statusEl.textContent = tx.status ?? '—';
  statusEl.style.color = statusColor(tx.status);

  document.getElementById('dp-anchored').textContent = tx.blockchain_anchored
    ? '✓ Anchored to Polygon'
    : '○ Pending anchor';
  document.getElementById('dp-anchored').style.color = tx.blockchain_anchored ? '#00ff88' : '#888';

  document.getElementById('dp-time').textContent = tx.created_at
    ? new Date(tx.created_at).toLocaleString()
    : '—';

  // Reset SHAP section
  document.getElementById('shap-loading').classList.remove('hidden');
  document.getElementById('shap-content').classList.add('hidden');
}

export function hideDetailPanel() {
  document.getElementById('detail-panel').classList.add('hidden');
}

export function populateExplanation(data) {
  document.getElementById('shap-loading').classList.add('hidden');
  const content = document.getElementById('shap-content');
  content.classList.remove('hidden');

  // SHAP factors
  const factorsEl = document.getElementById('shap-factors');
  factorsEl.innerHTML = '';
  (data.shap_factors || []).forEach(f => {
    const dir = f.direction === 'risk' ? 'risk' : 'safe';
    const pct = Math.min(f.value * 100, 100).toFixed(0);
    factorsEl.innerHTML += `
      <div class="shap-factor ${dir}">
        <div class="shap-factor-header">
          <span class="shap-factor-name">${f.feature}</span>
          <span class="shap-factor-val">${f.value.toFixed(4)}</span>
        </div>
        <div class="shap-bar-track"><div class="shap-bar-fill" style="width:${pct}%"></div></div>
        <div class="shap-factor-desc">${f.description}</div>
      </div>`;
  });

  // Score components
  const compEl = document.getElementById('shap-components');
  compEl.innerHTML = '';
  const comps = data.score_components || {};
  Object.entries(comps).forEach(([key, val]) => {
    const label = key.replace(/_/g, ' ').toUpperCase();
    compEl.innerHTML += `
      <div class="score-component">
        <span class="score-component-name">${label} (${val.weight})</span>
        <span class="score-component-val">${Number(val.value).toFixed(4)}</span>
      </div>`;
  });

  // Chain integrity
  const verifyEl = document.getElementById('dp-chain-verify');
  verifyEl.textContent = data.chain_verified ? '✓ VALID' : '✗ BROKEN';
  verifyEl.className = data.chain_verified ? 'valid' : 'invalid';
}

export function updateStats(transactions) {
  const total = transactions.length;
  const flagged = transactions.filter(t => t.anomaly_flag).length;
  const anchored = transactions.filter(t => t.blockchain_anchored).length;

  document.querySelector('#stat-total em').textContent = total;
  document.querySelector('#stat-flagged em').textContent = flagged;
  document.querySelector('#stat-anchored em').textContent = anchored;
}

export function showLoading(on) {
  const el = document.getElementById('loading-box');
  el.classList.toggle('hidden', !on);
}

export function showEmptyState(on) {
  const el = document.getElementById('empty-state');
  el.classList.toggle('hidden', !on);
}

export function showHUD(on) {
  document.getElementById('main-hud').classList.toggle('hidden', !on);
}

export function showLogin(on) {
  document.getElementById('login-overlay').classList.toggle('hidden', !on);
}

// ── Helpers ──

function riskLevel(r) {
  if (r > 0.75) return 'CRITICAL';
  if (r > 0.65) return 'HIGH';
  if (r > 0.40) return 'MEDIUM';
  return 'LOW';
}

function riskGradient(r) {
  if (r < 0.5) {
    const g = Math.round(255);
    const rVal = Math.round(r * 2 * 255);
    return `rgb(${rVal},${g},100)`;
  }
  const rVal = 255;
  const g = Math.round((1 - (r - 0.5) * 2) * 204);
  return `rgb(${rVal},${g},50)`;
}

function statusColor(status) {
  switch (status) {
    case 'APPROVED': return '#00ff88';
    case 'REJECTED': return '#ff3355';
    case 'FLAGGED':  return '#ffcc00';
    default:         return '#aaa';
  }
}
