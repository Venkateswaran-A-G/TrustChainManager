import * as THREE from 'three';
import { initScene, startRender, camera, controls, scene } from './scene.js';
import { buildChain, animateChain, highlightCube, filterCubes, cubes } from './chain.js';
import {
  login, fetchDisburse, fetchExplain, isLoggedIn, clearToken,
} from './api.js';
import {
  showDetailPanel, hideDetailPanel, populateExplanation,
  updateStats, showLoading, showEmptyState, showHUD, showLogin,
} from './ui.js';

// ── Init Three.js ─────────────────────────────────────────────
const canvas = document.getElementById('three-canvas');
const { controls: ctrl } = initScene(canvas);

let clock = new THREE.Clock();
let hoveredCube = null;
let selectedTx = null;
let allTransactions = [];

const raycaster = new THREE.Raycaster();
const pointer   = new THREE.Vector2();

// ── Start render loop ─────────────────────────────────────────
startRender(() => {
  animateChain(clock.getDelta());
});

// ── Auth gate ─────────────────────────────────────────────────
if (isLoggedIn()) {
  showLogin(false);
  showHUD(true);
  loadChainData();
} else {
  showLogin(true);
  showHUD(false);
}

// ── Login form ────────────────────────────────────────────────
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn  = document.getElementById('login-btn');
  const errEl = document.getElementById('login-error');
  const uname = document.getElementById('username').value.trim();
  const pass  = document.getElementById('password').value;

  btn.querySelector('.btn-text').classList.add('hidden');
  btn.querySelector('.btn-loader').classList.remove('hidden');
  errEl.classList.add('hidden');

  try {
    await login(uname, pass);
    showLogin(false);
    showHUD(true);
    await loadChainData();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.querySelector('.btn-text').classList.remove('hidden');
    btn.querySelector('.btn-loader').classList.add('hidden');
  }
});

// ── Logout ────────────────────────────────────────────────────
document.getElementById('logout-btn').addEventListener('click', () => {
  clearToken();
  showHUD(false);
  showLogin(true);
  hideDetailPanel();
});

// ── Load & build chain ────────────────────────────────────────
async function loadChainData() {
  showLoading(true);
  showEmptyState(false);
  try {
    const txs = await fetchDisburse();
    allTransactions = txs;
    showLoading(false);

    if (!txs || txs.length === 0) {
      showEmptyState(true);
      return;
    }

    const mid = buildChain(txs, scene);
    ctrl.target.copy(mid);
    updateStats(txs);
  } catch (err) {
    showLoading(false);
    if (err.message === 'Session expired') {
      clearToken();
      showHUD(false);
      showLogin(true);
    }
    console.error('loadChainData error:', err);
  }
}

// ── Mouse interaction ─────────────────────────────────────────
function getIntersectedCube(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width)  * 2 - 1;
  pointer.y = -((event.clientY - rect.top)  / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const meshes = cubes.map(c => c.mesh).filter(m => m.visible);
  const hits = raycaster.intersectObjects(meshes, false);
  return hits.length > 0 ? hits[0].object : null;
}

canvas.addEventListener('mousemove', (e) => {
  const hit = getIntersectedCube(e);
  if (hit !== hoveredCube) {
    if (hoveredCube && hoveredCube !== _selectedMesh()) highlightCube(hoveredCube, false);
    hoveredCube = hit;
    if (hit && hit !== _selectedMesh()) highlightCube(hit, true);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  }
});

canvas.addEventListener('click', async (e) => {
  const hit = getIntersectedCube(e);
  if (!hit) {
    // Clicked empty space — only close if not dragging
    return;
  }

  const tx = hit.userData.tx;
  if (selectedTx?.id === tx.id) return; // same cube

  selectedTx = tx;
  if (hoveredCube && hoveredCube !== hit) highlightCube(hoveredCube, false);
  highlightCube(hit, true);

  // Stop auto-rotate while reading details
  ctrl.autoRotate = false;

  showDetailPanel(tx);

  // Fetch AI explanation
  try {
    const explain = await fetchExplain(tx.id);
    populateExplanation(explain);
  } catch (err) {
    document.getElementById('shap-loading').textContent = 'Could not load explanation.';
  }
});

function _selectedMesh() {
  if (!selectedTx) return null;
  const found = cubes.find(c => c.tx.id === selectedTx.id);
  return found ? found.mesh : null;
}

// ── Close detail panel ────────────────────────────────────────
document.getElementById('close-detail').addEventListener('click', () => {
  hideDetailPanel();
  const m = _selectedMesh();
  if (m) highlightCube(m, false);
  selectedTx = null;
  ctrl.autoRotate = true;
});

// ── Search ────────────────────────────────────────────────────
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');

searchInput.addEventListener('input', () => {
  filterCubes(searchInput.value);
  searchClear.style.display = searchInput.value ? 'block' : 'none';
});

searchClear.addEventListener('click', () => {
  searchInput.value = '';
  filterCubes('');
  searchClear.style.display = 'none';
});
