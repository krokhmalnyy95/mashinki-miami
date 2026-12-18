// «Бронко» — оранжевый внедорожник без дверей, с открытой рамой вместо крыши, красными дисками и запаской сзади.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildBronco(M = mats()) {
  const K = makeKit(M), { car, add, box, tube, path } = K;
  const O = M.paintOf(0xe2520e), seat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.85 }), R = 0.06;
  const redRim = new THREE.MeshStandardMaterial({ color: 0xd8402f, roughness: 0.35, metalness: 0.5 });
  K.shell({ top: [[2.3, 0.7], [2.36, 1.2, 0.06], [2.3, 1.52, 0.1], [0.92, 1.56, 0.03], [0.85, 1.0, 0.02], [-0.6, 1.0, 0.02], [-0.7, 1.3, 0.03], [-2.32, 1.3, 0.06], [-2.36, 0.7]],
    y0: 0.7, axles: [-1.5, 1.55], cy: 0.55, archR: 0.68, W: 1.84, belt: 1.7, roof: 2.1, tumble: 0, nose: 0.07, tail: 0.04, mat: O });
  box(0.95, 0.03, 0.95, M.rim, 1.55, 1.552, 0, 0.01);        // серая накладка на капоте
  box(0.08, 0.36, 1.56, M.plastic, 2.37, 1.2, 0, 0.03);      // решётка
  box(0.04, 0.06, 1.0, M.grey, 2.42, 1.2, 0, 0.01);
  box(0.36, 0.22, 1.72, M.plastic, 2.5, 0.76, 0, 0.06); box(0.3, 0.2, 1.72, M.plastic, -2.48, 0.76, 0, 0.06); // бамперы
  box(1.4, 0.04, 1.56, M.plastic, 0.12, 1.02, 0, 0.01);      // салон
  box(0.3, 0.3, 1.6, M.plastic, 0.74, 1.36, 0, 0.06);
  for (const s of [-1, 1]) { box(0.5, 0.16, 0.56, seat, 0.05, 1.14, s * 0.42, 0.05); box(0.14, 0.72, 0.56, seat, -0.2, 1.48, s * 0.42, 0.05); box(0.12, 0.16, 0.3, seat, -0.2, 1.9, s * 0.42, 0.04); }
  box(0.5, 0.14, 1.5, seat, -1.05, 1.38, 0, 0.05); box(0.14, 0.6, 1.5, seat, -1.32, 1.66, 0, 0.05);
  const sw = add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.026, 10, 26), M.plastic)); sw.rotation.y = Math.PI / 2; sw.rotation.z = 0.3; sw.position.set(0.48, 1.5, 0.42);
  K.slab([0.9, 1.56], [0.58, 2.08], 1.56, M.glass, 0.03, 0.0); // лобовое в оранжевой рамке
  for (const s of [-1, 1]) {
    path([[0.92, 1.54, s * 0.84], [0.56, 2.12, s * 0.82], [-1.8, 2.12, s * 0.82], [-2.28, 1.34, s * 0.84]], R, O); // рама
    tube([-0.62, 1.3, s * 0.84], [-0.62, 2.12, s * 0.82], R * 0.9, O);
    K.roundLight(2.42, 1.2, s * 0.62, 0.115);
    box(0.05, 0.22, 0.12, M.red, -2.37, 1.1, s * 0.76, 0.02);
    box(0.1, 0.17, 0.2, O, 0.86, 1.64, s * 1.02, 0.04);
    box(1.6, 0.12, 0.14, M.plastic, 0.02, 0.66, s * 0.9, 0.04);
    K.seam(-0.66, 0.74, -0.66, 1.28, s);
  }
  for (const x of [0.56, -0.62, -1.8]) tube([x, 2.12, -0.82], [x, 2.12, 0.82], R * 0.9, O);
  tube([0.56, 2.12, 0], [-1.8, 2.12, 0], R * 0.7, O); tube([0.92, 1.54, -0.84], [0.92, 1.54, 0.84], R * 0.85, O);
  const spare = K.wheel(0.5, { rim: redRim }); spare.rotation.y = Math.PI / 2; spare.position.set(-2.58, 1.3, 0); spare.userData.wheel = false; car.add(spare);
  K.plate('БРОНКО', 'f', 2.68, 0.76);
  K.wheels({ r: 0.55, rim: redRim, flare: 0.13, flareOut: 0.12, proud: 0.06 });
  return car;
}
