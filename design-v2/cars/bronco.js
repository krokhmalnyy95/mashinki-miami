// «Помаранчевий джип» — оранжевый внедорожник без дверей и с открытой рамой вместо крыши, запаска сзади.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildBronco(M = mats()) {
  const { car, add, box, tube, path, cyl, slab, wheel, wheels } = makeKit(M);
  const O = M.paintOf(0xe2520e), seat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.8 }), R = 0.06;
  const redRim = new THREE.MeshStandardMaterial({ color: 0xd8402f, roughness: 0.35, metalness: 0.5 });
  box(4.7, 0.55, 1.78, O, 0, 0.98, 0, 0.08);                 // низ кузова
  box(1.5, 0.3, 1.7, O, 1.55, 1.38, 0, 0.1);                 // капот
  box(0.9, 0.03, 0.9, M.rim, 1.5, 1.535, 0, 0.01);
  box(0.1, 0.4, 1.6, M.black, 2.36, 1.18, 0, 0.03);          // решётка
  box(0.04, 0.06, 1.1, M.grey, 2.42, 1.2, 0, 0.01);
  box(0.35, 0.22, 1.7, M.black, 2.5, 0.75, 0, 0.05);         // бамперы
  box(0.3, 0.2, 1.7, M.black, -2.45, 0.75, 0, 0.05);
  box(2.9, 0.06, 1.6, M.black, -0.6, 1.27, 0, 0.02);         // салон
  box(0.3, 0.26, 1.6, M.black, 0.72, 1.42, 0, 0.05);
  for (const x of [0.0, -1.05]) for (const s of [-1, 1]) { box(0.5, 0.16, 0.56, seat, x, 1.38, s * 0.42, 0.05); box(0.14, 0.62, 0.56, seat, x - 0.24, 1.66, s * 0.42, 0.05); }
  const sw = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 10, 24), M.black)); sw.rotation.y = Math.PI / 2; sw.position.set(0.5, 1.6, 0.42);
  slab([0.86, 1.52], [0.56, 2.06], 1.5, M.glass, 0.04, 0.0); // лобовое в рамке
  for (const s of [-1, 1]) {
    box(1.9, 0.42, 0.02, M.hole, -0.35, 1.02, s * 0.895, 0.008); // проём вместо дверей
    path([[0.88, 1.5, s * 0.8], [0.54, 2.1, s * 0.8], [-1.75, 2.1, s * 0.8], [-2.25, 1.3, s * 0.8]], R, O); // рама
    tube([-0.55, 1.25, s * 0.8], [-0.55, 2.1, s * 0.8], R * 0.9, O);
    cyl(0.12, 0.06, M.lamp, 2.41, 1.2, s * 0.62, 'x');
    box(0.05, 0.22, 0.12, M.red, -2.37, 1.1, s * 0.76, 0.02);
    box(0.12, 0.18, 0.2, O, 0.8, 1.6, s * 0.98, 0.04);
    box(1.6, 0.12, 0.14, M.black, 0, 0.66, s * 0.9, 0.04);
  }
  for (const x of [0.54, -0.55, -1.75]) tube([x, 2.1, -0.8], [x, 2.1, 0.8], R * 0.9, O);
  tube([0.54, 2.1, 0], [-1.75, 2.1, 0], R * 0.7, O);
  tube([0.88, 1.5, -0.8], [0.88, 1.5, 0.8], R * 0.8, O);
  const spare = wheel(0.5, redRim); spare.rotation.y = Math.PI / 2; spare.position.set(-2.55, 1.3, 0); car.add(spare); spare.userData.wheel = false;
  wheels([1.55, -1.5], { r: 0.55, z: 0.92, rim: redRim });
  return car;
}
