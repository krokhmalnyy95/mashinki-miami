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

// пена и грязь на машине: точки берутся с её поверхности лучами сбоку
export function dress(car, { foam = [-1, 0.15], mud = [0.15, 1], side = 1, n = 900, seed = 3 } = {}) {
  const R = rng(seed), bb = new THREE.Box3().setFromObject(car), ray = new THREE.Raycaster(), g = new THREE.Group();
  car.updateMatrixWorld(true);
  const meshes = []; car.traverse((o) => { if (o.isMesh && !o.userData.wheel) meshes.push(o); });
  const cols = [0xffffff, 0xffffff, 0xfff3c4, 0xffc2dc, 0xbfe3ff, 0xd9c8ff, 0xc8f2dd];
  const fm = cols.map((c) => std({ color: c, roughness: 0.35 })), mm = [0x8a5a2b, 0x7a4a22, 0x9b6a35].map((c) => std({ color: c, roughness: 0.95 }));
  const L = bb.max.x - bb.min.x, H = bb.max.y - bb.min.y;
  for (let i = 0; i < n; i++) {
    const u = R(), x = bb.min.x + u * L, y = bb.min.y + (0.22 + R() * 0.78) * H, top = R() < 0.25;
    const o = top ? new THREE.Vector3(x, bb.max.y + 3, (R() - 0.5) * (bb.max.z - bb.min.z) * 0.9) : new THREE.Vector3(x, y, side * 8), d = top ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -side);
    ray.set(o, d); const hit = ray.intersectObjects(meshes, false)[0]; if (!hit) continue;
    const t = (u * 2 - 1); const isFoam = t >= foam[0] && t <= foam[1], isMud = t >= mud[0] && t <= mud[1];
    if (isFoam) { const r = 0.07 + R() * 0.11, m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), fm[(R() * fm.length) | 0]); m.position.copy(hit.point).addScaledVector(d, -r * 0.5); m.castShadow = true; g.add(m); }
    else if (isMud && R() < 0.16 && !top) { const r = 0.12 + R() * 0.16, m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mm[(R() * 3) | 0]); m.position.copy(hit.point); m.scale.z = 0.08; m.scale.y = 0.8 + R() * 0.4; g.add(m); }
  }
  return g;
}
