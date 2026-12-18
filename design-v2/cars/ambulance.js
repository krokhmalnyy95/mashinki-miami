// «Швидка» — белый фургон скорой: оранжево-красная полоса, синяя линия, мигалки на крыше.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildAmbulance(M = mats()) {
  const K = makeKit(M), { car, box, decal, text } = K;
  const W = M.paintOf(0xf3f4f2), OR = new THREE.MeshStandardMaterial({ color: 0xf0492e, roughness: 0.4, side: THREE.DoubleSide }), BL = new THREE.MeshStandardMaterial({ color: 0x2463c9, roughness: 0.4, side: THREE.DoubleSide });
  const bar = new THREE.MeshPhysicalMaterial({ color: 0x5aa9ff, emissive: 0x1c6fe0, emissiveIntensity: 0.8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 });
  K.shell({ top: [[2.6, 0.62], [2.68, 1.12, 0.1], [2.1, 1.38, 0.12], [1.4, 2.25, 0.14], [1.1, 2.45, 0.14], [-2.62, 2.45, 0.12], [-2.66, 0.62]],
    y0: 0.62, axles: [-1.65, 1.75], cy: 0.4, archR: 0.52, W: 1.9, belt: 1.4, roof: 2.45, tumble: 0.08, nose: 0.08, tail: 0.02, mat: W });
  K.slopeGlass([2.04, 1.47], [1.47, 2.18], 0.86);
  K.slopeGlass([-2.655, 1.55], [-2.63, 2.15], 0.74, true);
  for (const s of [-1, 1]) {
    K.win([[1.74, 1.5, 0.03], [1.26, 2.08, 0.09], [0.74, 2.08, 0.05], [0.74, 1.5, 0.03]], s);
    K.win([[0.5, 1.55, 0.04], [0.5, 2.08, 0.05], [-0.4, 2.08, 0.05], [-0.4, 1.55, 0.04]], s);
    K.seam(0.62, 0.66, 0.62, 2.3, s); K.seam(-0.6, 0.66, -0.6, 2.3, s);
    K.panel([[2.3, 0.94], [2.38, 1.2], [-2.62, 1.2], [-2.62, 0.94]], OR, s, 0.007);   // полоса
    K.panel([[2.42, 1.245], [2.44, 1.29], [-2.62, 1.29], [-2.62, 1.245]], BL, s, 0.007);
    for (let i = 0; i < 5; i++) K.panel([[0.8 - i * 0.62, 2.22, 0.02], [0.8 - i * 0.62, 2.35, 0.02], [0.6 - i * 0.62, 2.35, 0.02], [0.6 - i * 0.62, 2.22, 0.02]], OR, s, 0.007);
    decal(text('ШВИДКА', '#141414', '900 100px Arial'), 1.35, 0.26, -1.75, 1.93, s);
    decal((g, w, h) => { g.strokeStyle = '#2463c9'; g.lineWidth = h * 0.09; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, h * 0.6); g.lineTo(w * 0.3, h * 0.6); g.lineTo(w * 0.4, h * 0.15); g.lineTo(w * 0.52, h * 0.9); g.lineTo(w * 0.62, h * 0.4); g.lineTo(w * 0.7, h * 0.6); g.lineTo(w, h * 0.6); g.stroke(); }, 1.1, 0.4, -1.75, 1.55, s);
    K.handle(0.76, 1.36, s); K.handle(-0.46, 1.36, s); K.mirror(1.8, 1.56, s);
    box(0.12, 0.15, 0.38, M.lamp, 2.62, 1.06, s * 0.64, 0.04);
    box(0.05, 0.4, 0.12, M.red, -2.665, 1.3, s * 0.84, 0.02);
    for (const z of [0.3, 0.6]) box(2.6, 0.03, 0.08, W, -0.9, 2.455, s * z, 0.012);
  }
  box(0.22, 0.12, 1.36, bar, 0.85, 2.51, 0, 0.04); box(0.22, 0.12, 1.36, bar, -2.4, 2.51, 0, 0.04); // мигалки
  box(0.6, 0.08, 0.5, M.grey, -0.7, 2.49, 0, 0.03);
  box(0.06, 0.22, 1.2, M.plastic, 2.66, 0.86, 0, 0.02);      // перед
  box(0.26, 0.24, 1.9, M.plastic, 2.62, 0.62, 0, 0.06); box(0.2, 0.2, 1.9, M.plastic, -2.68, 0.62, 0, 0.05);
  box(0.012, 1.6, 0.014, M.gap, -2.672, 1.45, 0, 0.004);
  K.plate('103', 'f', 2.75, 0.64); K.plate('103', 'b', -2.78, 0.62);
  K.wheels({ r: 0.4, rim: M.rimLight, lugs: false, style: 'spoke', flare: 0.05, flareOut: 0.03, flareMat: W, proud: 0.0 });
  return car;
}
