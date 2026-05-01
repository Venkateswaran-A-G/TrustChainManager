import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export let renderer, scene, camera, controls;
let _rafId;

export function initScene(canvas) {
  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020408);
  scene.fog = new THREE.FogExp2(0x020408, 0.018);

  // Camera
  camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 800);
  camera.position.set(10, 4, 16);

  // Controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxDistance = 80;
  controls.minDistance = 2;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.25;
  controls.enablePan = true;

  // Lights
  scene.add(new THREE.AmbientLight(0x0a1428, 1.2));

  const dirLight = new THREE.DirectionalLight(0x2266ff, 1.5);
  dirLight.position.set(15, 30, 10);
  scene.add(dirLight);

  const backLight = new THREE.DirectionalLight(0x004422, 0.8);
  backLight.position.set(-10, -10, -10);
  scene.add(backLight);

  // Cyber grid floor
  const grid = new THREE.GridHelper(200, 60, 0x001133, 0x001133);
  grid.position.y = -18;
  scene.add(grid);

  // Particle starfield
  _buildParticles(scene);

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { renderer, scene, camera, controls };
}

function _buildParticles(scene) {
  const N = 4000;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const spread = 150;
    pos[i * 3]     = (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
    const t = Math.random();
    // blue-to-cyan gradient for stars
    col[i * 3]     = 0;
    col[i * 3 + 1] = 0.2 + t * 0.4;
    col[i * 3 + 2] = 0.5 + t * 0.5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0.75, sizeAttenuation: true });
  scene.add(new THREE.Points(geo, mat));
}

export function startRender(onFrame) {
  function loop() {
    _rafId = requestAnimationFrame(loop);
    controls.update();
    if (onFrame) onFrame();
    renderer.render(scene, camera);
  }
  loop();
}

export function stopRender() {
  if (_rafId) cancelAnimationFrame(_rafId);
}
