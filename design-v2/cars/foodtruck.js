// «Фудтрак» — розовый кемпер-фудтрак: сиреневый низ, окно выдачи с навесом и полкой с едой.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildFoodtruck(M = mats()) {
  const { car, add, box, tube, cyl, profile, slab, decal, wheels } = makeKit(M);
  const P = M.paintOf(0xff5a9e, { roughness: 0.42 }), PL = M.paintOf(0xff93c2, { roughness: 0.45 }), L = M.paintOf(0x9a7fd0), PD = M.paintOf(0xc93a7c);
  const col = (c, o = {}) => M.paintOf(c, { roughness: 0.5, clearcoat: 0.4, ...o });
  box(5.4, 0.26, 1.9, L, 0, 0.52, 0, 0.06);                  // сиреневый низ
  profile([[-2.7, 0.62], [2.7, 0.62], [2.7, 1.22], [2.32, 1.38], [1.95, 2.14], [2.25, 2.14], [2.25, 2.62], [-2.7, 2.62]], 1.88, P, 0.07);
  slab([2.32, 1.42], [1.98, 2.1], 1.5, M.glass, 0.04, 0.085);             // лобовое
  // правый борт: окно выдачи, навес, полка с едой
  box(2.2, 0.85, 0.04, M.glass, -0.75, 1.8, 0.945, 0.015);
  box(2.34, 0.06, 0.08, PL, -0.75, 1.34, 0.95, 0.02);
  box(0.66, 0.58, 0.04, M.glass, 1.36, 1.82, 0.945, 0.015);
  const stripes = document.createElement('canvas'); stripes.width = 256; stripes.height = 32; const sg = stripes.getContext('2d');
  for (let i = 0; i < 8; i++) { sg.fillStyle = i % 2 ? '#ffffff' : '#ff5a9e'; sg.fillRect(i * 32, 0, 32, 32); }
  const st = new THREE.CanvasTexture(stripes); st.colorSpace = THREE.SRGBColorSpace;
  const aw = add(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 0.8), new THREE.MeshStandardMaterial({ map: st, roughness: 0.7 })));
  aw.position.set(-0.75, 2.26, 1.3); aw.rotation.x = 0.36;
  for (const x of [-1.95, 0.45]) tube([x, 2.12, 1.66], [x, 1.9, 0.96], 0.02, M.chrome);
  const tray = new THREE.MeshPhysicalMaterial({ color: 0x2fc4b2, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 });
  box(1.9, 0.07, 0.62, tray, -0.75, 1.27, 1.24, 0.03);
  for (const x of [-1.5, 0]) tube([x, 1.24, 1.5], [x, 0.9, 0.96], 0.02, M.chrome);
  // еда на полке: бургер, стакан, яблоко, пончик, апельсин
  cyl(0.15, 0.06, col(0xd9964a), -1.45, 1.34, 1.25, 'y'); cyl(0.16, 0.05, col(0x6a3a1e), -1.45, 1.395, 1.25, 'y');
  cyl(0.17, 0.025, col(0x4fb83a), -1.45, 1.43, 1.25, 'y');
  const bun = add(new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col(0xe0a252))); bun.position.set(-1.45, 1.44, 1.25); bun.scale.y = 0.75;
  cyl(0.085, 0.26, col(0xffffff), -1.0, 1.435, 1.28, 'y'); cyl(0.09, 0.03, col(0xff5a9e), -1.0, 1.575, 1.28, 'y'); tube([-1.0, 1.58, 1.28], [-0.96, 1.74, 1.28], 0.012, col(0x2f8cff));
  add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), col(0xe5352f))).position.set(-0.6, 1.425, 1.22);
  const donut = add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.055, 14, 28), col(0xff8fc6))); donut.rotation.x = Math.PI / 2; donut.position.set(-0.2, 1.36, 1.27);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), col(0xff9a1f))).position.set(0.12, 1.42, 1.2);
  // левый борт: окна и дверь
  box(0.66, 0.58, 0.04, M.glass, 1.36, 1.82, -0.945, 0.015);
  box(0.9, 0.5, 0.04, M.glass, -0.1, 1.9, -0.945, 0.015);
  box(0.7, 0.5, 0.04, M.glass, -1.5, 1.9, -0.945, 0.015);
  for (const x of [0.5, -0.75]) box(0.02, 1.7, 0.02, PD, x, 1.6, -0.948, 0.005);
  box(0.16, 0.05, 0.04, M.chrome, -0.6, 1.4, -0.955, 0.015);
  // крыша: люк, решётчатые панели, кондиционер
  box(0.9, 0.03, 1.1, M.glass, 1.25, 2.7, 0, 0.01);
  const lat = document.createElement('canvas'); lat.width = lat.height = 128; const lg = lat.getContext('2d');
  lg.fillStyle = '#ff93c2'; lg.fillRect(0, 0, 128, 128); lg.strokeStyle = '#e0568f'; lg.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) { lg.beginPath(); lg.moveTo(i, 0); lg.lineTo(i + 128, 128); lg.moveTo(i + 128, 0); lg.lineTo(i, 128); lg.stroke(); }
  const lt = new THREE.CanvasTexture(lat); lt.colorSpace = THREE.SRGBColorSpace;
  for (const x of [0.15, -0.8]) add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 1.3), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 }))).position.set(x, 2.705, 0);
  box(0.85, 0.16, 1.0, PL, -1.95, 2.75, 0, 0.05);
  // перед
  for (let i = 0; i < 3; i++) box(0.04, 0.05, 1.0, PD, 2.78, 0.9 + i * 0.09, 0, 0.015);
  for (const s of [-1, 1]) {
    box(0.06, 0.15, 0.38, M.lamp, 2.78, 1.12, s * 0.66, 0.03);
    box(0.05, 0.3, 0.12, M.red, -2.785, 1.5, s * 0.8, 0.02);
    box(0.08, 0.16, 0.16, P, 2.2, 1.75, s * 1.0, 0.03);
    decal((g, w, h) => {                                      // сердечко с солнцем и горами (без логотипов)
      g.beginPath(); g.moveTo(w / 2, h * 0.95); g.bezierCurveTo(-w * 0.25, h * 0.45, w * 0.2, -h * 0.15, w / 2, h * 0.28); g.bezierCurveTo(w * 0.8, -h * 0.15, w * 1.25, h * 0.45, w / 2, h * 0.95); g.clip();
      g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9a1f'; g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.2, 0, 7); g.fill();
      g.fillStyle = '#8a5cf6'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.45); g.lineTo(w * 0.6, h); g.fill();
      g.fillStyle = '#2fc4b2'; g.beginPath(); g.moveTo(w * 0.3, h); g.lineTo(w * 0.68, h * 0.55); g.lineTo(w, h); g.fill();
    }, 0.56, 0.52, 1.45, 1.06, s * 0.946, s);
  }
  box(0.22, 0.22, 1.92, L, 2.76, 0.62, 0, 0.05);
  // зад: запаска, лесенка, окно
  cyl(0.36, 0.1, PL, -2.81, 1.3, -0.4, 'x', 36); cyl(0.12, 0.12, P, -2.83, 1.3, -0.4, 'x', 24);
  box(0.04, 0.4, 0.5, M.glass, -2.775, 2.0, 0.35, 0.015);
  for (const z of [0.3, 0.6]) tube([-2.82, 0.8, z], [-2.82, 1.6, z], 0.02, M.chrome);
  for (const y of [0.95, 1.2, 1.45]) tube([-2.82, y, 0.3], [-2.82, y, 0.6], 0.018, M.chrome);
  wheels([1.75, -1.75], { r: 0.4, z: 0.86, rim: M.rimLight, lugs: false, flareMat: P });
  return car;
}
