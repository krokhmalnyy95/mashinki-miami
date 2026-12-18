// «Фудтрак» — розовый кемпер-фудтрак: сиреневый низ, окно выдачи с навесом и полкой с едой.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildFoodtruck(M = mats()) {
  const K = makeKit(M), { car, add, box, tube, cyl, decal } = K;
  const P = M.paintOf(0xff4f98, { roughness: 0.35 }), PL = M.paintOf(0xff93c2, { roughness: 0.4 }), PD = M.paintOf(0xc93a7c);
  const L = new THREE.MeshPhysicalMaterial({ color: 0x9a7fd0, roughness: 0.35, clearcoat: 1, side: THREE.DoubleSide }), col = (c, o = {}) => M.paintOf(c, { roughness: 0.5, clearcoat: 0.4, ...o });
  K.shell({ top: [[2.66, 0.62], [2.72, 1.2, 0.1], [2.34, 1.38, 0.12], [1.98, 2.14, 0.06], [2.24, 2.16, 0.05], [2.26, 2.62, 0.12], [-2.7, 2.62, 0.12], [-2.72, 0.62]],
    y0: 0.62, axles: [-1.75, 1.75], cy: 0.4, archR: 0.52, W: 1.9, belt: 1.35, roof: 2.62, tumble: 0.04, nose: 0.06, tail: 0.01, mat: P });
  K.slopeGlass([2.3, 1.46], [2.02, 2.08], 0.86);
  for (const s of [-1, 1]) {
    for (const [a, b] of [[-2.7, -2.29], [-1.21, 1.21], [2.29, 2.62]]) K.panel([[b, 0.62], [b, 0.88], [a, 0.88], [a, 0.62]], L, s, 0.007); // сиреневый низ
    K.win([[1.95, 1.5, 0.03], [1.72, 2.06, 0.07], [1.1, 2.06, 0.05], [1.1, 1.5, 0.03]], s);
    K.seam(0.95, 0.9, 0.95, 2.2, s); K.handle(1.2, 1.34, s); K.mirror(2.02, 1.6, s, P);
    box(0.1, 0.15, 0.38, M.lamp, 2.66, 1.1, s * 0.62, 0.04);
    box(0.05, 0.3, 0.12, M.red, -2.725, 1.5, s * 0.8, 0.02);
    decal((g, w, h) => {                                      // сердечко с солнцем и горами (без логотипов)
      g.beginPath(); g.moveTo(w / 2, h * 0.95); g.bezierCurveTo(-w * 0.25, h * 0.45, w * 0.2, -h * 0.15, w / 2, h * 0.28); g.bezierCurveTo(w * 0.8, -h * 0.15, w * 1.25, h * 0.45, w / 2, h * 0.95); g.clip();
      g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9a1f'; g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.2, 0, 7); g.fill();
      g.fillStyle = '#8a5cf6'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.45); g.lineTo(w * 0.6, h); g.fill();
      g.fillStyle = '#2fc4b2'; g.beginPath(); g.moveTo(w * 0.3, h); g.lineTo(w * 0.68, h * 0.55); g.lineTo(w, h); g.fill();
    }, 0.5, 0.46, 1.52, 1.2, s);
  }
  // правый борт: окно выдачи, навес, полка с едой
  K.win([[0.4, 1.42, 0.06], [0.4, 2.25, 0.06], [-1.9, 2.25, 0.06], [-1.9, 1.42, 0.06]], 1);
  const stripes = document.createElement('canvas'); stripes.width = 256; stripes.height = 32; const sg = stripes.getContext('2d');
  for (let i = 0; i < 8; i++) { sg.fillStyle = i % 2 ? '#ffffff' : '#ff4f98'; sg.fillRect(i * 32, 0, 32, 32); }
  const st = new THREE.CanvasTexture(stripes); st.colorSpace = THREE.SRGBColorSpace;
  const aw = add(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 0.8), new THREE.MeshStandardMaterial({ map: st, roughness: 0.7 }))); aw.position.set(-0.75, 2.3, 1.3); aw.rotation.x = 0.36;
  for (const x of [-1.95, 0.45]) tube([x, 2.16, 1.66], [x, 1.9, 0.95], 0.02, M.chrome);
  const tray = new THREE.MeshPhysicalMaterial({ color: 0x2fc4b2, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 });
  box(1.9, 0.07, 0.62, tray, -0.75, 1.29, 1.25, 0.03);
  for (const x of [-1.5, 0]) tube([x, 1.26, 1.5], [x, 0.92, 0.96], 0.02, M.chrome);
  cyl(0.15, 0.06, col(0xd9964a), -1.45, 1.36, 1.26, 'y'); cyl(0.16, 0.05, col(0x6a3a1e), -1.45, 1.415, 1.26, 'y'); cyl(0.17, 0.025, col(0x4fb83a), -1.45, 1.45, 1.26, 'y');
  const bun = add(new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col(0xe0a252))); bun.position.set(-1.45, 1.46, 1.26); bun.scale.y = 0.75;
  cyl(0.085, 0.26, col(0xffffff), -1.0, 1.455, 1.29, 'y'); cyl(0.09, 0.03, col(0xff4f98), -1.0, 1.595, 1.29, 'y'); tube([-1.0, 1.6, 1.29], [-0.96, 1.76, 1.29], 0.012, col(0x2f8cff));
  add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), col(0xe5352f))).position.set(-0.6, 1.445, 1.23);
  const donut = add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.055, 14, 28), col(0xff8fc6))); donut.rotation.x = Math.PI / 2; donut.position.set(-0.2, 1.38, 1.28);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), col(0xff9a1f))).position.set(0.12, 1.44, 1.21);
  // левый борт: окна и дверь
  K.win([[0.4, 1.65, 0.05], [0.4, 2.15, 0.05], [-0.5, 2.15, 0.05], [-0.5, 1.65, 0.05]], -1);
  K.win([[-1.1, 1.65, 0.05], [-1.1, 2.15, 0.05], [-1.9, 2.15, 0.05], [-1.9, 1.65, 0.05]], -1);
  K.seam(-0.75, 0.9, -0.75, 2.3, -1); K.handle(-0.62, 1.4, -1, M.chrome);
  // крыша: люк, решётчатые панели, кондиционер
  box(0.9, 0.03, 1.1, M.glass, 1.25, 2.63, 0, 0.01);
  const lat = document.createElement('canvas'); lat.width = lat.height = 128; const lg = lat.getContext('2d');
  lg.fillStyle = '#ff93c2'; lg.fillRect(0, 0, 128, 128); lg.strokeStyle = '#e0568f'; lg.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) { lg.beginPath(); lg.moveTo(i, 0); lg.lineTo(i + 128, 128); lg.moveTo(i + 128, 0); lg.lineTo(i, 128); lg.stroke(); }
  const lt = new THREE.CanvasTexture(lat); lt.colorSpace = THREE.SRGBColorSpace;
  for (const x of [0.15, -0.8]) add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 1.3), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 }))).position.set(x, 2.635, 0);
  box(0.85, 0.16, 1.0, PL, -1.95, 2.68, 0, 0.05);
  // перед и зад
  for (let i = 0; i < 3; i++) box(0.04, 0.05, 0.9, PD, 2.72, 0.88 + i * 0.09, 0, 0.015);
  box(0.24, 0.24, 1.9, L, 2.64, 0.62, 0, 0.06); box(0.2, 0.22, 1.9, L, -2.72, 0.62, 0, 0.05);
  cyl(0.36, 0.1, PL, -2.75, 1.3, -0.4, 'x', 36); cyl(0.12, 0.12, P, -2.77, 1.3, -0.4, 'x', 24);
  K.slopeGlass([-2.715, 1.8], [-2.705, 2.2], 0.3, true);
  for (const z of [0.4, 0.68]) tube([-2.76, 0.8, z], [-2.76, 1.6, z], 0.02, M.chrome);
  for (const y of [0.95, 1.2, 1.45]) tube([-2.76, y, 0.4], [-2.76, y, 0.68], 0.018, M.chrome);
  K.plate('СМАЧНО', 'f', 2.76, 0.63); K.plate('СМАЧНО', 'b', -2.82, 0.62, 0.0);
  K.wheels({ r: 0.4, rim: M.rimLight, lugs: false, style: 'spoke', flare: 0.06, flareOut: 0.04, flareMat: P, proud: 0.0 });
  return car;
}
