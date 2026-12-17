// «Пожежна» — красная пожарная машина: жёлтые полосы, чёрная палуба с лестницей, катушкой рукава и водяной пушкой.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildFiretruck(M = mats()) {
  const { car, add, box, tube, cyl, profile, slab, decal, text, wheels } = makeKit(M);
  const R = M.paintOf(0xc9170c), RD = M.paintOf(0x97130b), Y = '#ffd21f';
  const beacon = new THREE.MeshPhysicalMaterial({ color: 0x4aa8ff, emissive: 0x1c6fe0, emissiveIntensity: 0.7, roughness: 0.05, clearcoat: 1 });
  const chevrons = (n) => (g, w, h) => { g.fillStyle = Y; const sw = w / (n * 2); for (let i = -2; i < n * 2 + 2; i += 2) { g.beginPath(); g.moveTo(i * sw, h); g.lineTo((i + 1) * sw, h); g.lineTo((i + 1) * sw + h * 0.45, 0); g.lineTo(i * sw + h * 0.45, 0); g.fill(); } };
  box(5.4, 0.3, 1.8, M.black, 0, 0.58, 0, 0.05);             // рама
  profile([[1.45, 0.72], [2.75, 0.72], [2.75, 1.45], [2.6, 2.2], [1.45, 2.2]], 1.9, R, 0.06); // кабина
  slab([2.75, 1.5], [2.62, 2.12], 1.6, M.glass, 0.04, 0.075);
  box(4.2, 1.55, 1.9, R, -0.68, 1.5, 0, 0.06);               // кузов
  box(3.9, 0.08, 1.4, M.black, -0.7, 2.3, 0, 0.02);          // палуба
  box(0.5, 0.05, 0.6, M.glass, 2.0, 2.28, 0, 0.015);         // люк кабины
  for (const s of [-1, 1]) {
    box(4.0, 0.22, 0.08, R, -0.7, 2.38, s * 0.91, 0.03);     // бортики палубы
    box(0.14, 0.1, 0.3, beacon, 2.45, 2.31, s * 0.6, 0.03);  // маячки
    box(0.62, 0.5, 0.04, M.glass, 2.12, 1.78, s * 0.955, 0.015);
    box(0.02, 1.3, 0.02, RD, 1.72, 1.4, s * 0.958, 0.005);
    box(1.2, 0.95, 0.03, M.rim, 0.7, 1.55, s * 0.955, 0.01); // шторка отсека
    for (let i = 0; i < 6; i++) box(1.16, 0.015, 0.02, M.hole, 0.7, 1.15 + i * 0.16, s * 0.972, 0.004);
    decal(chevrons(5), 2.3, 1.5, -1.55, 1.5, s * 0.957, s);
    decal(text('ПОЖЕЖНА', '#ffffff', '900 100px Arial'), 1.15, 0.2, 0.7, 2.14, s * 0.958, s);
    box(0.06, 0.14, 0.3, M.lamp, 2.82, 0.88, s * 0.72, 0.02);
    box(0.05, 0.3, 0.14, M.red, -2.79, 1.0, s * 0.8, 0.02);
    box(0.1, 0.2, 0.16, M.black, 2.5, 1.7, s * 1.02, 0.03);
  }
  decal(chevrons(5), 1.8, 0.62, 2.815, 1.06, 0, 'f');        // перед
  box(0.05, 0.26, 1.0, M.black, 2.83, 1.1, 0, 0.02);
  box(0.25, 0.25, 1.94, M.black, 2.78, 0.64, 0, 0.05);
  box(0.03, 1.2, 1.5, M.rim, -2.79, 1.55, 0, 0.01);          // задняя шторка
  box(0.2, 0.22, 1.9, M.black, -2.76, 0.62, 0, 0.05);
  // оборудование на палубе
  for (const z of [0.22, 0.52]) tube([-2.3, 2.42, z], [0.9, 2.42, z], 0.03, M.rim);
  for (let x = -2.2; x < 0.9; x += 0.3) tube([x, 2.42, 0.22], [x, 2.42, 0.52], 0.022, M.rim);
  cyl(0.4, 0.14, R, -2.15, 2.42, -0.28, 'y', 36);
  for (const r of [0.3, 0.17]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 32), RD)); t.rotation.x = Math.PI / 2; t.position.set(-2.15, 2.5, -0.28); }
  box(0.6, 0.2, 0.5, M.black, -1.2, 2.44, -0.3, 0.04);
  cyl(0.13, 0.3, M.black, -0.3, 2.5, -0.3, 'y'); tube([-0.3, 2.64, -0.3], [0.35, 2.84, -0.3], 0.07, M.black);
  wheels([1.9, -1.55], { r: 0.42, z: 0.86, rim: M.rimLight, lugs: false });
  return car;
}
