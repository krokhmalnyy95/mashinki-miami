// «Пожежна» — красная пожарная машина: жёлтые полосы, чёрная палуба с лестницей, катушкой рукава и водяной пушкой.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildFiretruck(M = mats()) {
  const K = makeKit(M), { car, add, box, tube, cyl, decal, text } = K;
  const R = M.paintOf(0xc9170c), RD = M.paintOf(0x97130b), Y = '#ffd21f';
  const beacon = new THREE.MeshPhysicalMaterial({ color: 0x4aa8ff, emissive: 0x1c6fe0, emissiveIntensity: 0.8, roughness: 0.05, clearcoat: 1 });
  const shutter = new THREE.MeshStandardMaterial({ color: 0x3a3d43, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide });
  const chevrons = (n) => (g, w, h) => { g.fillStyle = Y; const sw = w / (n * 2); for (let i = -2; i < n * 2 + 2; i += 2) { g.beginPath(); g.moveTo(i * sw, h); g.lineTo((i + 1) * sw, h); g.lineTo((i + 1) * sw + h * 0.45, 0); g.lineTo(i * sw + h * 0.45, 0); g.fill(); } };
  K.shell({ top: [[2.72, 0.72], [2.78, 1.4, 0.08], [2.62, 2.24, 0.12], [1.5, 2.26, 0.04], [1.46, 2.3, 0], [-2.78, 2.3, 0.07], [-2.8, 0.72]],
    y0: 0.72, axles: [-1.55, 1.9], cy: 0.42, archR: 0.54, W: 1.92, belt: 1.45, roof: 2.28, tumble: 0.03, nose: 0.05, tail: 0.01, mat: R });
  box(5.2, 0.26, 1.4, M.plastic, 0, 0.6, 0, 0.05);           // рама
  K.slopeGlass([2.765, 1.5], [2.645, 2.12], 0.88);
  box(3.9, 0.06, 1.4, M.plastic, -0.7, 2.33, 0, 0.02);       // палуба
  box(0.5, 0.05, 0.6, M.glass, 2.05, 2.275, 0, 0.015);       // люк кабины
  for (const s of [-1, 1]) {
    K.win([[2.5, 1.52, 0.03], [2.42, 2.1, 0.06], [1.76, 2.1, 0.05], [1.76, 1.52, 0.03]], s);
    K.seam(1.46, 0.75, 1.46, 2.28, s, 0.02); K.seam(1.72, 0.9, 1.72, 2.15, s);
    K.panel([[1.3, 1.08, 0.03], [1.3, 2.0, 0.03], [0.14, 2.0, 0.03], [0.14, 1.08, 0.03]], shutter, s, 0.006); // шторка отсека
    for (let i = 0; i < 6; i++) K.seam(0.18, 1.2 + i * 0.14, 1.26, 1.2 + i * 0.14, s, 0.007);
    decal(chevrons(5), 2.4, 1.5, -1.5, 1.5, s);
    decal(text('ПОЖЕЖНА', '#ffffff', '900 100px Arial'), 1.15, 0.2, 0.72, 2.14, s);
    K.handle(1.9, 1.36, s); K.mirror(2.56, 1.75, s);
    box(4.0, 0.2, 0.08, R, -0.7, 2.39, s * 0.9, 0.03);       // бортики палубы
    box(0.14, 0.1, 0.3, beacon, 2.42, 2.3, s * 0.58, 0.03);  // маячки
    box(0.07, 0.14, 0.32, M.lamp, 2.78, 0.9, s * 0.7, 0.02);
    box(0.05, 0.3, 0.14, M.red, -2.81, 1.0, s * 0.8, 0.02);
  }
  decal(chevrons(5), 1.76, 0.62, 2.795, 1.1, 'f');           // перед
  box(0.05, 0.24, 0.9, M.plastic, 2.8, 1.14, 0, 0.02);
  box(0.26, 0.25, 1.94, M.plastic, 2.76, 0.66, 0, 0.06);
  box(0.03, 1.2, 1.5, shutter, -2.805, 1.55, 0, 0.01);       // задняя шторка
  box(0.2, 0.22, 1.9, M.plastic, -2.78, 0.66, 0, 0.05);
  K.plate('101', 'f', 2.89, 0.66); K.plate('101', 'b', -2.88, 0.66);
  for (const z of [0.22, 0.52]) tube([-2.3, 2.43, z], [0.9, 2.43, z], 0.03, M.rim);  // лестница
  for (let x = -2.2; x < 0.9; x += 0.3) tube([x, 2.43, 0.22], [x, 2.43, 0.52], 0.022, M.rim);
  cyl(0.4, 0.14, R, -2.15, 2.43, -0.28, 'y', 36);            // катушка рукава
  for (const r of [0.3, 0.17]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 32), RD)); t.rotation.x = Math.PI / 2; t.position.set(-2.15, 2.51, -0.28); }
  box(0.6, 0.2, 0.5, M.plastic, -1.2, 2.45, -0.3, 0.04);
  cyl(0.13, 0.3, M.plastic, -0.3, 2.5, -0.3, 'y'); tube([-0.3, 2.65, -0.3], [0.35, 2.85, -0.3], 0.07, M.plastic); // водяная пушка
  K.wheels({ r: 0.42, rim: M.rimLight, lugs: false, style: 'spoke', flare: 0, proud: 0.0 });
  return car;
}
