// Помещения v2: мойка и ремонт. buildWash(scene) / buildRepair(scene) — машина стоит в (0,0,0), носом по +x.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, ctex, speckle } from './world.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
function kit(scene) {
  const g = new THREE.Group(); scene.add(g);
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, r = 0) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(m); };
  const cyl = (r0, r1, h, mat, x, y, z, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); return add(m); };
  return { g, add, box, cyl };
}

// ---------- МОЙКА: плитка, щётки-валики, арка с форсунками, мокрый пол с решёткой, вывеска
export function buildWash(scene, R = rng(5)) {
  const K = kit(scene), { box, cyl, add } = K;
  const tile = (base, line, n) => ctex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, R, 0.05); g.strokeStyle = line; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); } });
  const wallT = rep(tile('#f4f8fb', '#cfdbe4', 4), 14, 4), bandT = rep(tile('#2f8fe6', '#1f6fc0', 4), 14, 0.5);
  const floorT = rep(ctex(512, 512, (g, w, h) => { g.fillStyle = '#7f8a96'; g.fillRect(0, 0, w, h); speckle(g, w, h, 30000, R, 0.12); }), 10, 10);
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std({ map: floorT, roughness: 0.28, metalness: 0.15 })), false); floor.rotation.x = -Math.PI / 2;
  const wall = (w, x, z, ry) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 9), std({ map: wallT, roughness: 0.35 })), false); m.position.set(x, 4.5, z); m.rotation.y = ry;
    const b = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 1.4), std({ map: bandT, roughness: 0.3 })), false); b.position.set(x, 1.0, z); b.rotation.y = ry; b.translateZ(0.01); };
  wall(60, 0, -6.5, 0); wall(40, -14, 0, Math.PI / 2); wall(40, 14, 0, -Math.PI / 2);
  const ceil = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std({ color: 0xe9eef3, roughness: 1 })), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = 9;
  // решётка стока
  const gr = ctex(256, 64, (g, w, h) => { g.fillStyle = '#39424d'; g.fillRect(0, 0, w, h); g.fillStyle = '#12161b'; for (let i = 0; i < 16; i++) g.fillRect(i * 16 + 4, 8, 8, h - 16); });
  const grate = add(new THREE.Mesh(new THREE.PlaneGeometry(28, 0.9), std({ map: rep(gr, 10, 1), roughness: 0.5, metalness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })), false); grate.rotation.x = -Math.PI / 2; grate.position.set(0, 0.01, 3.4);
  // щётки-валики
  const brT = rep(ctex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ff8fc0' : '#58b6ff'; g.fillRect(0, i * h / 8, w, h / 8); } speckle(g, w, h, 2500, R, 0.25); }), 1, 1);
  const brM = std({ map: brT, roughness: 0.95 }), steel = std({ color: 0xb9c2cc, roughness: 0.35, metalness: 0.8 });
  for (const x of [-5.6, 5.6]) { cyl(1.15, 1.15, 5.2, brM, x, 2.9, -3.6, 28); cyl(0.2, 0.2, 6.6, steel, x, 3.3, -3.6, 12); box(1.6, 0.35, 1.6, steel, x, 0.18, -3.6, 0.06); }
  // арка с форсунками и струйками
  for (const x of [-7.6, 7.6]) box(0.4, 7.2, 0.4, steel, x, 3.6, -1.6, 0.05);
  box(15.6, 0.45, 0.6, steel, 0, 7.2, -1.6, 0.08); const pipe = cyl(0.12, 0.12, 14.6, std({ color: 0x7fd0f5, roughness: 0.3 }), 0, 6.75, -1.6, 12); pipe.rotation.z = Math.PI / 2;
  const water = new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 13; i++) { const x = -6 + i; const n = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 10), std({ color: 0x2a323c, roughness: 0.5 })); n.position.set(x, 6.5, -1.6); n.rotation.x = Math.PI; K.g.add(n);
    for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5 + R() * 0.5, 5), water); d.position.set(x + (R() - 0.5) * 0.5, 6 - k * 1.05 - R() * 0.6, -1.6 + (R() - 0.5) * 0.4); K.g.add(d); } }
  // вывеска
  const sign = ctex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 200px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#5ad1ff'; g.shadowBlur = 40; g.fillStyle = '#eaffff'; g.fillText('МИЙКА', w / 2, h / 2 + 10); g.fillText('МИЙКА', w / 2, h / 2 + 10); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshBasicMaterial({ map: sign, transparent: true })); sg.position.set(-1, 7.6, -6.4); K.g.add(sg);
  // лужи и ведро с губкой
  for (const [x, z, r] of [[-3.5, 4.4, 1.5], [3.2, 5.2, 1.1], [6, 3.9, 0.8]]) { const p = add(new THREE.Mesh(new THREE.CircleGeometry(r, 28), std({ color: 0x9fd8f5, roughness: 0.03, metalness: 0.5, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2 })), false); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); p.scale.y = 0.6; }
  cyl(0.55, 0.42, 0.8, std({ color: 0xff5a5f, roughness: 0.5 }), 6.4, 0.4, -4.6, 20); box(0.7, 0.35, 0.5, std({ color: 0xffd84d, roughness: 0.9 }), 6.4, 0.95, -4.6, 0.1);
  return K.g;
}

// ---------- РЕМОНТ: гараж с подъёмником, стендом с инструментами, верстаком, шинами
export function buildRepair(scene, lift = 0.9, R = rng(8)) {
  const K = kit(scene), { box, cyl, add } = K;
  const floorT = rep(ctex(512, 512, (g, w, h) => { g.fillStyle = '#aab2bd'; g.fillRect(0, 0, w, h); speckle(g, w, h, 30000, R, 0.1); }), 8, 8);
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std({ map: floorT, roughness: 0.6 })), false); floor.rotation.x = -Math.PI / 2;
  const line = std({ color: 0xffd21f, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const z of [-3.6, 3.6]) { const l = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 0.22), line), false); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.01, z); }
  const wallT = rep(ctex(256, 256, (g, w, h) => { g.fillStyle = '#e7ebf0'; g.fillRect(0, 0, w, h); speckle(g, w, h, 6000, R, 0.08); }), 10, 3);
  const wall = (w, x, z, ry) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 9), std({ map: wallT, roughness: 0.9 })), false); m.position.set(x, 4.5, z); m.rotation.y = ry;
    const lo = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 2.4), std({ color: 0x4e6079, roughness: 0.8 })), false); lo.position.set(x, 1.2, z); lo.rotation.y = ry; lo.translateZ(0.01);
    const hz = ctex(256, 32, (g, ww, hh) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#1b1e24' : '#ffd21f'; g.beginPath(); g.moveTo(i * 16, hh); g.lineTo(i * 16 + 16, hh); g.lineTo(i * 16 + 32, 0); g.lineTo(i * 16 + 16, 0); g.fill(); } });
    const st = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 0.28), std({ map: rep(hz, w / 3, 1), roughness: 0.7 })), false); st.position.set(x, 2.52, z); st.rotation.y = ry; st.translateZ(0.02); };
  wall(60, 0, -6, 0); wall(40, -13, 0, Math.PI / 2); wall(40, 13, 0, -Math.PI / 2);
  const ceil = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std({ color: 0xdfe4ea, roughness: 1 })), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = 9;
  const steel = std({ color: 0x566477, roughness: 0.5, metalness: 0.5 }), red = std({ color: 0xe5383b, roughness: 0.45, metalness: 0.2 }), dark = std({ color: 0x2b3440, roughness: 0.6 });
  // подъёмник
  box(7.6, 0.22, 3.4, steel, 0, lift, 0, 0.05); box(8.2, 0.16, 3.9, dark, 0, 0.08, 0, 0.04);
  for (const s of [-1, 1]) for (const k of [-1, 1]) { const a = box(4.6, 0.16, 0.26, red, 0, lift / 2 + 0.06, s * 1.2, 0.03); a.rotation.z = k * Math.atan2(lift - 0.2, 4.2); }
  // стенд с инструментами
  const peg = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b98a56'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5630'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.beginPath(); g.arc(i * 16 + 8, j * 16 + 8, 2, 0, 7); g.fill(); } });
  const pb = add(new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.8), std({ map: peg, roughness: 0.9 })), false); pb.position.set(-6.6, 4.6, -5.95);
  const tools = [[0xdfe3e8, 0.12, 1.6], [0xff4d9d, 0.16, 1.2], [0xffc233, 0.2, 0.9], [0x2a9d8f, 0.14, 1.4], [0x1b1e24, 0.12, 1.7], [0x3a86ff, 0.18, 1.0]];
  tools.forEach(([c, w, h], i) => box(w, h, 0.08, std({ color: c, roughness: 0.4, metalness: 0.4 }), -8.7 + i * 0.85, 4.7 + (i % 2) * 0.2, -5.9, 0.03));
  // верстак, ящик с инструментом, шины, бочка
  box(4.6, 0.18, 1.5, std({ color: 0xd9a46a, roughness: 0.8 }), -6.6, 1.75, -5.1, 0.04); for (const x of [-8.6, -4.6]) box(0.16, 1.7, 1.3, dark, x, 0.85, -5.1);
  box(2.2, 2.0, 1.2, red, 7.6, 1.0, -5.2, 0.08); for (let i = 0; i < 4; i++) box(1.9, 0.06, 0.06, std({ color: 0xdfe3e8, metalness: 0.7, roughness: 0.3 }), 7.6, 0.45 + i * 0.42, -4.58);
  const tire = std({ color: 0x1c1f24, roughness: 0.9 }); for (let i = 0; i < 3; i++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.3, 12, 28), tire)); t.rotation.x = Math.PI / 2; t.position.set(4.2, 0.3 + i * 0.6, -5.0); }
  cyl(0.55, 0.55, 1.5, std({ color: 0x2f8fe6, roughness: 0.5 }), 10.2, 0.75, -5.0, 22);
  // лампы
  for (const x of [-5, 5]) { box(3.4, 0.14, 0.5, std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), x, 8.6, 0); }
  return K.g;
}

// Пена и грязь на машине. Точки берутся с поверхности кузова лучами (сбоку и сверху).
// ГРЯЗЬ — это плоские пятна-наклейки, лежащие НА кузове по его нормали (не шары и не объёмные фигуры):
// тонкая плоскость 0.25–0.6 м с картинкой кляксы, сдвиг от поверхности 1 см. Пятна — дети машины: едут и масштабируются вместе с ней.
function splatTex(R, i) {
  return ctex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const base = ['#6b4423', '#7a5230', '#5c3a1c'][i % 3];
    const blob = (x, y, r) => { g.beginPath(); for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI * 2, rr = r * (0.72 + R() * 0.5); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
    g.fillStyle = base; g.globalAlpha = 0.92; blob(w / 2, h / 2, 34);
    for (let k = 0; k < 9; k++) { const a = R() * 7, d = 30 + R() * 22; blob(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 4 + R() * 9); }
    g.globalAlpha = 0.35; g.fillStyle = '#3a2410'; blob(w / 2 + 6, h / 2 + 8, 18); g.globalAlpha = 0.3; g.fillStyle = '#a57a4a'; blob(w / 2 - 10, h / 2 - 10, 10); });
}
export function dress(car, { foam = [-1, 0.15], mud = [0.15, 1], side = 1, n = 900, seed = 3, mudRate = 0.2 } = {}) {
  const R = rng(seed), bb = new THREE.Box3().setFromObject(car), ray = new THREE.Raycaster(), g = new THREE.Group();
  car.updateMatrixWorld(true);
  const meshes = []; car.traverse((o) => { if (o.isMesh && !o.userData.wheel) meshes.push(o); });
  const cols = [0xffffff, 0xffffff, 0xfff3c4, 0xffc2dc, 0xbfe3ff, 0xd9c8ff, 0xc8f2dd];
  const fm = cols.map((c) => std({ color: c, roughness: 0.35 }));
  const mm = [0, 1, 2, 3].map((i) => std({ map: splatTex(R, i), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })), quad = new THREE.PlaneGeometry(1, 1);
  const L = bb.max.x - bb.min.x, H = bb.max.y - bb.min.y, zAxis = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const u = R(), x = bb.min.x + u * L, y = bb.min.y + (0.22 + R() * 0.78) * H, top = R() < 0.25;
    const o = top ? new THREE.Vector3(x, bb.max.y + 3, (R() - 0.5) * (bb.max.z - bb.min.z) * 0.9) : new THREE.Vector3(x, y, side * 8), d = top ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -side);
    ray.set(o, d); const hit = ray.intersectObjects(meshes, false)[0]; if (!hit) continue;
    const t = (u * 2 - 1); const isFoam = t >= foam[0] && t <= foam[1], isMud = t >= mud[0] && t <= mud[1];
    if (isFoam) { const r = 0.07 + R() * 0.11, m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), fm[(R() * fm.length) | 0]); m.position.copy(hit.point).addScaledVector(d, -r * 0.5); m.castShadow = true; g.add(m); }
    else if (isMud && R() < mudRate) {
      const nrm = hit.face.normal.clone().transformDirection(hit.object.matrixWorld); if (nrm.dot(d) > -0.25) continue;      // только на поверхностях, повёрнутых к лучу
      const s = 0.25 + R() * 0.38, m = new THREE.Mesh(quad, mm[(R() * 4) | 0]); m.position.copy(hit.point).addScaledVector(nrm, 0.012);
      m.quaternion.setFromUnitVectors(zAxis, nrm); m.rotateZ(R() * 6.28); m.scale.set(s, s * (0.75 + R() * 0.5), 1); m.renderOrder = 2; g.add(m);
    }
  }
  return g;
}

// ---------- ГАРАЖ: зал с пронумерованными местами, вывеска, ворота, стенды. Машины ставятся снаружи в bay(i).
export const BAY = 6.6;
export function buildGarage(scene, n = 8, R = rng(12)) {
  const K = kit(scene), { box, add } = K, LEN = n * BAY + 16, X0 = -BAY;
  const floorT = rep(ctex(512, 512, (g, w, h) => { g.fillStyle = '#9aa3ae'; g.fillRect(0, 0, w, h); speckle(g, w, h, 30000, R, 0.1); }), 14, 6);
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 40), std({ map: floorT, roughness: 0.45, metalness: 0.1 })), false); floor.rotation.x = -Math.PI / 2; floor.position.x = X0 + LEN / 2 - 8;
  const wallT = rep(ctex(256, 256, (g, w, h) => { g.fillStyle = '#eef1f5'; g.fillRect(0, 0, w, h); speckle(g, w, h, 6000, R, 0.07); }), 16, 3);
  const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 10), std({ map: wallT, roughness: 0.9 })), false); wall.position.set(X0 + LEN / 2 - 8, 5, -5.2);
  const band = add(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 1.2), std({ color: 0x2a6fe0, roughness: 0.6 })), false); band.position.set(X0 + LEN / 2 - 8, 0.6, -5.19);
  const ceil = add(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 40), std({ color: 0x2b3440, roughness: 1 })), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(X0 + LEN / 2 - 8, 10, 0);
  const yellow = std({ color: 0xffd21f, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = 0; i <= n; i++) { const l = add(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 8.4), yellow), false); l.rotation.x = -Math.PI / 2; l.position.set(i * BAY - BAY / 2, 0.01, 0.2); }
  for (let i = 0; i < n; i++) { // номер места на полу и ворота на стене
    const t = ctex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(w / 2, h / 2, 110, 0, 7); g.fill(); g.fillStyle = '#1b2230'; g.font = '900 170px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), w / 2, h / 2 + 12); });
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), std({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 })), false); m.rotation.x = -Math.PI / 2; m.position.set(i * BAY, 0.012, 4.9);
    const dt = ctex(128, 256, (g, w, h) => { g.fillStyle = '#c9d2dc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 4); g.fillStyle = '#7fb6e8'; g.fillRect(14, 40, w - 28, 40); });
    const d = add(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.2), std({ map: dt, roughness: 0.5, metalness: 0.3 })), false); d.position.set(i * BAY, 2.6, -5.17);
    box(5.0, 0.3, 0.2, std({ color: 0x2b3440 }), i * BAY, 5.35, -5.1);
  }
  const sign = ctex(1024, 200, (g, w, h) => { g.fillStyle = '#1b2230'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd21f'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.font = '900 130px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('МІЙ ГАРАЖ', w / 2, h / 2 + 8); });
  for (let x = BAY * 1.0; x < n * BAY; x += BAY * 3) { const s = add(new THREE.Mesh(new THREE.PlaneGeometry(8, 1.56), std({ map: sign, roughness: 0.6 })), false); s.position.set(x, 7.4, -5.15); }
  for (let x = -2; x < n * BAY; x += 9) box(4, 0.14, 0.6, std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), x, 9.6, 1.5);
  return K.g;
}
// кольцо под выбранной машиной и человечек-водитель
export function ring(scene, x, z = 0.2, r = 3.6) { const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.35, 48), new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); m.scale.y = 1.35; scene.add(m); return m; }
export function driver(scene, x, z) {
  const g = new THREE.Group(), b = (w, h, d, c, px, py, pz, r = 0.08) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), std({ color: c, roughness: 0.7 })); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  b(0.3, 0.75, 0.3, 0x2b3a55, -0.2, 0.38, 0); b(0.3, 0.75, 0.3, 0x2b3a55, 0.2, 0.38, 0); b(0.85, 0.85, 0.5, 0x22a35a, 0, 1.18, 0, 0.14);
  b(0.22, 0.7, 0.22, 0x22a35a, -0.56, 1.2, 0); const arm = b(0.22, 0.7, 0.22, 0x22a35a, 0.6, 1.55, 0); arm.rotation.z = -0.9;
  b(0.6, 0.55, 0.55, 0xf2c9a0, 0, 1.92, 0, 0.2); b(0.66, 0.2, 0.62, 0xe5383b, 0, 2.24, 0, 0.08); b(0.5, 0.08, 0.3, 0xe5383b, 0, 2.17, 0.38, 0.03);
  g.position.set(x, 0, z); scene.add(g); return g;
}

// ---------- ТЮНИНГ: тёмная студия, круг с неоном, неоновые трубки и вывеска
export function buildTuning(scene, opts = {}, R = rng(21)) {
  const K = kit(scene), { box, cyl, add } = K;
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std({ color: 0x1c2136, roughness: 0.25, metalness: 0.5 })), false); floor.rotation.x = -Math.PI / 2;
  const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 14), std({ color: 0x262d4d, roughness: 0.8 })), false); wall.position.set(0, 7, -7);
  cyl(4.6, 4.9, 0.3, std({ color: 0x2a3148, roughness: 0.3, metalness: 0.7 }), 0, 0.15, 0, 64);
  const neon = (c) => new THREE.MeshBasicMaterial({ color: c });
  const rg = new THREE.Mesh(new THREE.TorusGeometry(4.75, 0.09, 10, 80), neon(0xff4d9d)); rg.rotation.x = Math.PI / 2; rg.position.y = 0.32; K.g.add(rg);
  const rg2 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.05, 8, 80), neon(0x3ad6ff)); rg2.rotation.x = Math.PI / 2; rg2.position.y = 0.03; K.g.add(rg2);
  [[-8, 0x3ad6ff], [-5.2, 0xff4d9d], [5.2, 0x3ad6ff], [8, 0xff4d9d], [-11, 0xffd21f], [11, 0xffd21f]].forEach(([x, c]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 10), neon(c)); t.position.set(x, 5.2, -6.8); K.g.add(t); });
  const sign = ctex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 190px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff4d9d'; g.shadowBlur = 44; g.fillStyle = '#ffe3f0'; g.fillText('ТЮНІНГ', w / 2, h / 2 + 10); g.fillText('ТЮНІНГ', w / 2, h / 2 + 10); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: sign, transparent: true })); sg.position.set(0, opts.signY ?? 4.9, -6.9); sg.scale.setScalar(opts.signS ?? 1); K.g.add(sg);
  for (const [x, c] of [[-7, 0xff4d9d], [7, 0x3ad6ff]]) { const l = new THREE.PointLight(c, 60, 30); l.position.set(x, 4, 3); scene.add(l); }
  return K.g;
}

// моторный отсек под открытым капотом (для заданий «мастило», «акумулятор», «свічки») и лючок бака
export function engineBay(scene, hx, hy, paint) {
  const g = new THREE.Group(), b = (w, h, d, c, x, y, z, r = 0.02, o = {}) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), std({ color: c, roughness: 0.6, ...o })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const cy = (r, h, c, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), std({ color: c, roughness: 0.5, ...o })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  b(1.3, 0.08, 1.46, 0x1b1f26, 0, 0.02, 0, 0.03);                                   // дно отсека
  b(0.7, 0.2, 0.62, 0x596270, 0.05, 0.14, -0.1, 0.05, { metalness: 0.6, roughness: 0.35 });   // мотор
  for (let i = 0; i < 4; i++) { cy(0.045, 0.16, 0xf4f4f4, -0.19 + i * 0.16, 0.3, -0.1); cy(0.03, 0.06, 0x2a9d8f, -0.19 + i * 0.16, 0.4, -0.1); }   // свечи
  cy(0.11, 0.1, 0xffd21f, 0.36, 0.26, 0.3); cy(0.05, 0.05, 0x1b1f26, 0.36, 0.33, 0.3);         // жёлтая крышка масла
  b(0.42, 0.3, 0.3, 0x1b1f26, -0.34, 0.2, 0.44, 0.04); cy(0.045, 0.08, 0xe5383b, -0.46, 0.38, 0.44); cy(0.045, 0.08, 0x3a86ff, -0.22, 0.38, 0.44); // аккумулятор
  cy(0.13, 0.22, 0x9fd8f5, 0.4, 0.16, -0.5, { transparent: true, opacity: 0.8 });               // бачок
  const lid = b(1.3, 0.05, 1.5, 0x000000, 0, 0, 0, 0.02); lid.material = paint; lid.geometry.translate(0.65, 0, 0); lid.position.set(-0.68, 0.06, 0); lid.rotation.z = 2.05;   // капот поднят
  g.position.set(hx, hy, 0); scene.add(g);
  return { oil: [hx + 0.36, hy + 0.34, 0.3], battery: [hx - 0.34, hy + 0.36, 0.44], plugs: [hx + 0.05, hy + 0.42, -0.1] };
}
export function fuelDoor(scene, x, y, z) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 28), std({ color: 0x15171b, roughness: 0.5 })); m.rotation.x = Math.PI / 2; m.position.set(x, y, z + 0.01); scene.add(m);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), std({ color: 0xffd21f, roughness: 0.4 })); c.rotation.x = Math.PI / 2; c.position.set(x, y, z + 0.03); scene.add(c); }
