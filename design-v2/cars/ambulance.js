// «Швидка» — белый фургон скорой: оранжево-красная полоса, синяя линия, мигалки на крыше.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildAmbulance(M = mats()) {
  const { car, box, profile, slab, decal, text, wheels } = makeKit(M);
  const W = M.paintOf(0xf3f4f2), OR = M.paintOf(0xf0492e), BL = M.paintOf(0x2463c9);
  const bar = new THREE.MeshPhysicalMaterial({ color: 0x5aa9ff, emissive: 0x1c6fe0, emissiveIntensity: 0.7, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 });
  profile([[-2.65, 0.62], [2.6, 0.62], [2.68, 1.15], [2.1, 1.38], [1.4, 2.25], [1.1, 2.45], [-2.65, 2.45]], 1.9, W, 0.06); // кузов
  slab([2.1, 1.44], [1.44, 2.22], 1.6, M.glass, 0.04, 0.075);
  for (const s of [-1, 1]) {
    box(0.55, 0.5, 0.04, M.glass, 1.0, 1.82, s * 0.955, 0.015);
    box(0.85, 0.55, 0.04, M.glass, -0.05, 1.82, s * 0.955, 0.015);
    for (const x of [0.6, -0.6]) box(0.015, 1.5, 0.02, M.seam, x, 1.5, s * 0.957, 0.004);
    box(4.7, 0.34, 0.02, OR, -0.25, 0.98, s * 0.957, 0.008); // полоса
    box(4.7, 0.045, 0.02, BL, -0.25, 1.2, s * 0.957, 0.008);
    for (let i = 0; i < 5; i++) box(0.2, 0.13, 0.02, OR, 0.7 - i * 0.62, 2.28, s * 0.957, 0.008);
    decal(text('ШВИДКА', '#141414', '900 100px Arial'), 1.35, 0.26, -1.75, 1.92, s * 0.958, s);
    decal((g, w, h) => { g.strokeStyle = '#2463c9'; g.lineWidth = h * 0.09; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, h * 0.6); g.lineTo(w * 0.3, h * 0.6); g.lineTo(w * 0.4, h * 0.15); g.lineTo(w * 0.52, h * 0.9); g.lineTo(w * 0.62, h * 0.4); g.lineTo(w * 0.7, h * 0.6); g.lineTo(w, h * 0.6); g.stroke(); }, 1.1, 0.4, -1.75, 1.5, s * 0.958, s);
    box(0.08, 0.16, 0.4, M.lamp, 2.67, 1.2, s * 0.7, 0.03);
    box(0.05, 0.4, 0.12, M.red, -2.725, 1.3, s * 0.82, 0.02);
    box(0.1, 0.2, 0.16, M.black, 1.45, 1.6, s * 1.02, 0.03);
    for (const z of [0.3, 0.6]) box(2.6, 0.03, 0.08, W, -0.9, 2.525, s * z, 0.012);
  }
  box(0.22, 0.12, 1.4, bar, 0.85, 2.57, 0, 0.04);            // мигалки
  box(0.22, 0.12, 1.4, bar, -2.4, 2.57, 0, 0.04);
  box(0.6, 0.08, 0.5, M.grey, -0.7, 2.545, 0, 0.03);
  box(0.06, 0.26, 1.3, M.black, 2.72, 0.9, 0, 0.02);         // перед
  box(0.25, 0.24, 1.94, M.black, 2.66, 0.62, 0, 0.05);
  box(0.04, 0.6, 1.3, M.glass, -2.725, 1.85, 0, 0.015);      // зад
  box(0.015, 1.7, 0.02, M.seam, -2.73, 1.5, 0, 0.004);
  box(0.2, 0.2, 1.92, M.black, -2.68, 0.62, 0, 0.05);
  wheels([1.75, -1.65], { r: 0.4, z: 0.86, rim: M.rimLight, lugs: false, flareMat: W });
  return car;
}
