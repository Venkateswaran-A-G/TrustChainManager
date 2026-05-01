import * as THREE from 'three';

const CUBE_SIZE = 0.9;
const HELIX_RADIUS = 5;
const HELIX_HEIGHT_PER_TURN = 3.5;

export const cubes = [];       // { mesh, tx, pos }
let chainGroup = null;

/** Map risk 0–1 → THREE.Color (green → yellow → red) */
function riskColor(risk) {
  const c = new THREE.Color();
  if (risk < 0.5) {
    c.lerpColors(new THREE.Color(0x00ff88), new THREE.Color(0xffcc00), risk * 2);
  } else {
    c.lerpColors(new THREE.Color(0xffcc00), new THREE.Color(0xff3355), (risk - 0.5) * 2);
  }
  return c;
}

function helixPos(index, total) {
  const t = total <= 1 ? 0 : index / (total - 1);
  const angle = t * Math.PI * 6;
  const y = (t - 0.5) * Math.max(total * 0.8, 10);
  return new THREE.Vector3(
    Math.cos(angle) * HELIX_RADIUS,
    y,
    Math.sin(angle) * HELIX_RADIUS,
  );
}

function makeCube(tx, pos) {
  const risk = tx.risk_score ?? 0;
  const color = riskColor(risk);
  const emissiveIntensity = 0.25 + risk * 0.55;

  // Main cube
  const geo = new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
  const mat = new THREE.MeshPhongMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    transparent: true,
    opacity: 0.88,
    shininess: 80,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pos);

  // Wireframe edges
  const edges = new THREE.EdgesGeometry(geo);
  const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7 });
  mesh.add(new THREE.LineSegments(edges, edgeMat));

  // Glow sprite for high-risk
  if (risk > 0.5) {
    const pointLight = new THREE.PointLight(color, 0.6 + risk * 0.8, 6);
    pointLight.position.set(0, 0, 0);
    mesh.add(pointLight);
  }

  // Store tx reference
  mesh.userData.tx = tx;
  mesh.userData.baseEmissive = emissiveIntensity;
  mesh.userData.color = color;
  mesh.userData.isAnomaly = tx.anomaly_flag;

  return mesh;
}

function makeLink(posA, posB, color) {
  const dir = new THREE.Vector3().subVectors(posB, posA);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(0.025, 0.025, len, 6);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 });
  const mesh = new THREE.Mesh(geo, mat);

  const mid = posA.clone().add(posB).multiplyScalar(0.5);
  mesh.position.copy(mid);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

export function buildChain(transactions, scene) {
  // Remove old chain
  if (chainGroup) {
    scene.remove(chainGroup);
    cubes.length = 0;
  }

  chainGroup = new THREE.Group();
  const n = transactions.length;

  const positions = transactions.map((_, i) => helixPos(i, n));

  transactions.forEach((tx, i) => {
    const pos = positions[i];
    const cube = makeCube(tx, pos);
    chainGroup.add(cube);
    cubes.push({ mesh: cube, tx, pos });

    // Chain link to previous
    if (i > 0) {
      const color = riskColor(tx.risk_score ?? 0);
      const link = makeLink(positions[i - 1], pos, color);
      chainGroup.add(link);
    }
  });

  scene.add(chainGroup);

  // Re-center camera target on chain midpoint
  if (n > 0) {
    const mid = positions[Math.floor(n / 2)];
    return mid;
  }
  return new THREE.Vector3(0, 0, 0);
}

let _animTime = 0;

export function animateChain(dt) {
  _animTime += dt;
  cubes.forEach(({ mesh }, i) => {
    const tx = mesh.userData.tx;
    const risk = tx.risk_score ?? 0;

    // Slow rotation
    mesh.rotation.x += 0.003 + risk * 0.004;
    mesh.rotation.y += 0.005 + risk * 0.003;

    // Pulsing emissive for anomalies
    if (mesh.userData.isAnomaly) {
      const pulse = 0.5 + 0.5 * Math.sin(_animTime * 3 + i);
      mesh.material.emissiveIntensity = mesh.userData.baseEmissive * (0.7 + pulse * 0.6);
    }
  });
}

/** Highlight a cube on hover/click */
export function highlightCube(cubeMesh, on) {
  if (!cubeMesh) return;
  cubeMesh.material.emissiveIntensity = on
    ? 1.0
    : cubeMesh.userData.baseEmissive;
  cubeMesh.scale.setScalar(on ? 1.18 : 1.0);
}

/** Filter visible cubes by search string */
export function filterCubes(query) {
  const q = query.toLowerCase().trim();
  cubes.forEach(({ mesh, tx }) => {
    if (!q) {
      mesh.visible = true;
      mesh.material.opacity = 0.88;
      return;
    }
    const match =
      String(tx.block_height).includes(q) ||
      (tx.ledger_hash || '').toLowerCase().startsWith(q) ||
      (tx.scheme_name || '').toLowerCase().includes(q) ||
      (tx.status || '').toLowerCase().includes(q);
    mesh.visible = match;
    mesh.material.opacity = match ? 0.88 : 0.08;
  });
}
