// Места в городе v2: больница и домик с пожаром. Здание стоит за площадкой, дорога спереди (по +z), машина — в (0,0,0) на площадке.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, ctex, speckle, palmKit, facadeTex, PAL, ACC } from './world.js';
const std = (o) => new THREE.MeshStandardMaterial(o);
const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
function base(scene, R, plazaCol = 0xd9d4c8) {
  const g = new THREE.Group(); scene.add(g);
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, r = 0) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(m); };
  const plane = (w, d, mat, x, y, z) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat), false); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
  plane(600, 600, std({ map: rep(ctex(256, 256, (c, w, h) => { c.fillStyle = '#7fb85a'; c.fillRect(0, 0, w, h); speckle(c, w, h, 14000, R, 0.18); }), 120, 120), roughness: 1 }), 0, -0.02, 0);
  const road = rep(ctex(512, 512, (c, w, h) => { c.fillStyle = '#56544f'; c.fillRect(0, 0, w, h); speckle(c, w, h, 30000, R, 0.1); c.fillStyle = '#f4f2ea'; c.fillRect(0, h * 0.02, w, 8); c.fillRect(0, h * 0.98 - 8, w, 8); c.fillStyle = '#f2c230'; c.fillRect(0, h / 2 - 12, w, 7); c.fillRect(0, h / 2 + 5, w, 7); }), 20, 1);
  plane(400, 14, std({ map: road, roughness: 0.85 }), 0, 0.0, 16);
  plane(400, 4, std({ color: 0xcdc7ba, roughness: 0.9 }), 0, 0.02, 7);                    // тротуар
  plane(44, 12, std({ color: plazaCol, roughness: 0.85 }), 0, 0.03, -0.5);               // площадка перед зданием
  const mkPalm = palmKit(R); const palm = (x, z, h) => { const p = mkPalm(h); p.position.set(x, 0.05, z); g.add(p); };
  const bush = (x, z, r = 0.8) => { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), std({ color: [0x3f7f33, 0x4c8f3a, 0x35702f][(R() * 3) | 0], roughness: 0.9 }))); b.position.set(x, r * 0.7, z); b.scale.y = 0.8; };
  const neighbour = (x, w, floors) => { const h = floors * 3.6 + 0.8, color = PAL[(R() * PAL.length) | 0], fm = std({ map: facadeTex(R, color, ACC[(R() * ACC.length) | 0], floors, Math.round(w / 4.2)), roughness: 0.9 }), wm = std({ color, roughness: 0.95 });
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 12), [wm, wm, wm, wm, fm, fm])); b.position.set(x, h / 2, -13); };
  const clouds = () => { const t = ctex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 42; i++) { const x = 70 + R() * (w - 140), y = 150 - Math.pow(R(), 1.6) * 95 * (1 - Math.abs(x - w / 2) / (w / 2) * 0.7), r = 26 + R() * 44, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(0.6, 'rgba(255,255,255,0.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
    for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: 0.95 })); const a = -Math.PI / 2 + (R() - 0.5) * 2.4; sp.position.set(Math.cos(a) * 900, 180 + R() * 320, Math.sin(a) * 900); const s = 260 + R() * 260; sp.scale.set(s, s * 0.46, 1); g.add(sp); } };
  clouds();
  return { g, add, box, plane, palm, bush, neighbour };
}
const sign = (text, bg, fg, w, h, px = 1024) => ctex(px, Math.round(px * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = H * 0.06; c.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12); c.fillStyle = fg; c.font = `900 ${Math.floor(H * 0.62)}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + H * 0.04); });

// ---------- ЛІКАРНЯ: белое здание с синими окнами, красный крест, навес у входа, вертолётная площадка на крыше, скорая у входа
export function buildHospital(scene, R = rng(31)) {
  const K = base(scene, R, 0xe4e0d6), { box, add } = K;
  const white = std({ color: 0xf7f8fa, roughness: 0.8 }), red = std({ color: 0xe5383b, roughness: 0.5 }), glass = std({ color: 0x5aa9e6, roughness: 0.15, metalness: 0.5 });
  const wall = (floors, bays) => std({ map: ctex(1024, 512, (c, w, h) => { c.fillStyle = '#f7f8fa'; c.fillRect(0, 0, w, h); speckle(c, w, h, 8000, R, 0.04); const fh = h / floors, bw = w / bays;
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const q = c.createLinearGradient(0, f * fh, 0, (f + 1) * fh); q.addColorStop(0, '#8fd0ff'); q.addColorStop(1, '#3f86c8'); c.fillStyle = '#dfe6ee'; c.fillRect(b * bw + bw * 0.14, f * fh + fh * 0.2, bw * 0.72, fh * 0.6); c.fillStyle = q; c.fillRect(b * bw + bw * 0.18, f * fh + fh * 0.25, bw * 0.64, fh * 0.5); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(b * bw + bw * 0.18, f * fh + fh * 0.25, bw * 0.2, fh * 0.5); }
    c.fillStyle = '#e5383b'; c.fillRect(0, h - 14, w, 14); }), roughness: 0.8 });
  const mainM = wall(3, 7), wingM = wall(2, 3);
  add(new THREE.Mesh(new THREE.BoxGeometry(22, 11, 9), [white, white, white, white, mainM, white])).position.set(0, 5.5, -11);
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(9, 7.2, 8), [white, white, white, white, wingM, white])).position.set(s * 15.5, 3.6, -10.5);
  box(22.6, 0.5, 9.6, red, 0, 11.2, -11); for (const s of [-1, 1]) box(9.4, 0.4, 8.4, red, s * 15.5, 7.35, -10.5);
  // вход: стеклянные двери, красный навес на двух колоннах
  box(5.2, 3.6, 0.3, glass, 0, 1.8, -6.4); box(0.16, 3.6, 0.34, white, 0, 1.8, -6.38); box(5.6, 0.3, 0.4, white, 0, 3.75, -6.4);
  box(8.4, 0.45, 5.0, red, 0, 4.3, -4.2, 0.12); for (const s of [-1, 1]) box(0.5, 4.2, 0.5, white, s * 3.6, 2.1, -2.2, 0.1);
  // вывеска и большой крест
  const sg = add(new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.9), std({ map: sign('ЛІКАРНЯ', '#e5383b', '#ffffff', 9.6, 1.9), roughness: 0.6 })), false); sg.position.set(0, 6.3, -6.45);
  const disc = add(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.25, 40), white)); disc.rotation.x = Math.PI / 2; disc.position.set(0, 9.0, -6.4);
  box(2.6, 0.8, 0.3, red, 0, 9.0, -6.2, 0.06); box(0.8, 2.6, 0.3, red, 0, 9.0, -6.2, 0.06);
  // вертолётная площадка «H» на крыше
  const hp = add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.2, 40), std({ map: ctex(256, 256, (c, w, h) => { c.fillStyle = '#4b5560'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd21f'; c.lineWidth = 14; c.beginPath(); c.arc(w / 2, h / 2, 104, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = '900 150px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', w / 2, h / 2 + 10); }), roughness: 0.8 }))); hp.position.set(5.5, 11.55, -11);
  // лавочки, клумбы, пальмы, соседние дома
  for (const s of [-1, 1]) { box(2.6, 0.18, 0.7, std({ color: 0xc79a62, roughness: 0.9 }), s * 7.5, 0.6, -5.6, 0.04); box(3.2, 0.5, 1.4, white, s * 11.5, 0.25, -5.2, 0.1); K.bush(s * 11.0, -5.2, 0.7); K.bush(s * 12.0, -5.2, 0.6); }
  K.palm(-21, -3, 9); K.palm(21, -3, 8.5); K.palm(-17, 6.2, 8); K.palm(17, 6.2, 8.8); K.palm(-30, 6.2, 8.4); K.palm(30, 6.2, 8);
  K.neighbour(-33, 16, 2); K.neighbour(34, 18, 3);
  return K.g;
}
// доктор у входа
export function doctor(scene, x, z, ry = 0) {
  const g = new THREE.Group(), b = (w, h, d, c, px, py, pz, r = 0.08) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), std({ color: c, roughness: 0.7 })); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  b(0.3, 0.75, 0.3, 0x3a86ff, -0.2, 0.38, 0); b(0.3, 0.75, 0.3, 0x3a86ff, 0.2, 0.38, 0); b(0.9, 0.95, 0.5, 0xffffff, 0, 1.2, 0, 0.14);
  b(0.22, 0.7, 0.22, 0xffffff, -0.58, 1.25, 0); const arm = b(0.22, 0.7, 0.22, 0xffffff, 0.62, 1.6, 0); arm.rotation.z = -0.9;
  b(0.6, 0.55, 0.55, 0xf2c9a0, 0, 1.98, 0, 0.2); b(0.66, 0.2, 0.62, 0xffffff, 0, 2.3, 0, 0.08); b(0.3, 0.1, 0.05, 0xe5383b, 0, 2.3, 0.32, 0.01); b(0.1, 0.3, 0.05, 0xe5383b, 0, 2.3, 0.32, 0.01);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}

// ---------- ПОЖЕЖА: розовый домик с двускатной крышей, три огня с дымом; возвращает точки огней
export function buildFireHouse(scene, R = rng(41)) {
  const K = base(scene, R, 0xdcd6c8), { box, add } = K;
  const pink = std({ color: 0xf4b6c6, roughness: 0.85 }), white = std({ color: 0xfaf7f2, roughness: 0.8 }), roofM = std({ color: 0xc0603f, roughness: 0.85 });
  const front = std({ map: ctex(1024, 640, (c, w, h) => { c.fillStyle = '#f4b6c6'; c.fillRect(0, 0, w, h); speckle(c, w, h, 9000, R, 0.05);
    const win = (x, y, ww, hh) => { c.fillStyle = '#fff'; c.fillRect(x - 12, y - 12, ww + 24, hh + 24); const q = c.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, '#8fd0ff'); q.addColorStop(1, '#3f6f9c'); c.fillStyle = q; c.fillRect(x, y, ww, hh); c.fillStyle = '#fff'; c.fillRect(x + ww / 2 - 5, y, 10, hh); c.fillRect(x, y + hh / 2 - 5, ww, 10); };
    win(110, 190, 210, 210); win(700, 190, 210, 210); c.fillStyle = '#fff'; c.fillRect(428, 250, 168, 390); c.fillStyle = '#8a5a3a'; c.fillRect(442, 264, 140, 376); c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(560, 460, 10, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 30, w, 30); }), roughness: 0.85 });
  add(new THREE.Mesh(new THREE.BoxGeometry(11, 6, 8), [pink, pink, pink, pink, front, pink])).position.set(0, 3, -10);
  const sh = new THREE.Shape(); sh.moveTo(-6.3, 0); sh.lineTo(6.3, 0); sh.lineTo(0, 3.6); sh.closePath();
  const roof = add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 9.2, bevelEnabled: false }), roofM)); roof.position.set(0, 6, -14.6);
  box(1.1, 2.6, 1.1, std({ color: 0xb04a34, roughness: 0.9 }), 3.2, 8.4, -11);                // труба
  box(2.6, 0.3, 1.6, white, 0, 0.15, -5.4, 0.05);                                             // крыльцо
  const fence = std({ color: 0xffffff, roughness: 0.8 }); for (let x = -12; x <= 12; x += 0.9) if (Math.abs(x) > 2) box(0.22, 1.1, 0.1, fence, x, 0.55, -5.0, 0.03); for (const s of [-1, 1]) box(10, 0.14, 0.08, fence, s * 7.2, 0.75, -5.0);
  const fl = [[-3.55, 3.2, -5.9, 1.25], [1.1, 7.9, -9.2, 1.7], [3.6, 3.1, -5.9, 1.15]];   // окно слева, крыша, окно справа
  const fm = [0xff5a14, 0xff9a1f, 0xffe14a].map((c) => new THREE.MeshBasicMaterial({ color: c })), smoke = [0x6b7078, 0x8a9098, 0x555a62];
  fl.forEach(([x, y, z, s], i) => { const g = new THREE.Group();
    [[1, 2.4, 0], [0.7, 1.8, 0.05], [0.42, 1.1, 0.1]].forEach(([r, h, dz], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.75, h, 14), fm[k]); c.position.set(0, h / 2 - 0.2, dz * 4); g.add(c); });
    for (const [dx, hh] of [[-0.7, 1.4], [0.75, 1.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, hh, 12), fm[0]); c.position.set(dx, hh / 2 - 0.2, 0); c.rotation.z = -dx * 0.3; g.add(c); const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, hh * 0.65, 12), fm[1]); c2.position.set(dx, hh * 0.33 - 0.2, 0.1); c2.rotation.z = -dx * 0.3; g.add(c2); }
    g.position.set(x, y, z); g.scale.setScalar(s * 1.35); K.g.add(g);
    const l = new THREE.PointLight(0xff8a2a, 30, 14); l.position.set(x, y + 1, z + 1.5); K.g.add(l);
    for (let k = 0; k < 6; k++) { const r = 0.7 + k * 0.28, m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), std({ color: smoke[k % 3], roughness: 1, transparent: true, opacity: 0.78 - k * 0.09 })); m.position.set(x + 0.5 * k + (R() - 0.5) * 0.6, y + 2.6 * s + k * 1.25, z - 0.4 * k); K.g.add(m); }
    const sc = add(new THREE.Mesh(new THREE.CircleGeometry(1.5 * s, 20), std({ color: 0x3a2a26, roughness: 1, transparent: true, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -3 })), false); sc.visible = false; });
  const hy = std({ color: 0xe5383b, roughness: 0.5 }); const h1 = add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.0, 14), hy)); h1.position.set(-9, 0.5, 5.8); const h2 = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), hy)); h2.position.set(-9, 1.05, 5.8);
  K.palm(-15, -4, 8.5); K.palm(15.5, -3.5, 9); K.palm(-24, 6.2, 8); K.palm(13, 6.2, 8.6); K.palm(26, 6.2, 8.2); K.bush(-8, -5.6); K.bush(8.2, -5.6, 0.7); K.bush(9.4, -5.5, 0.55);
  K.neighbour(-31, 16, 2); K.neighbour(32, 18, 2);
  return { group: K.g, fires: fl.map(([x, y, z, s]) => [x, y + 1.0 * s, z]) };
}
// струя воды: дуга из капель от точки a к точке b
export function waterJet(scene, a, b, lift = 3) {
  const m = std({ color: 0x7fd0ff, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.9, emissive: 0x2a7fc0, emissiveIntensity: 0.3 }), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  for (let i = 0; i <= 26; i++) { const t = i / 26, p = A.clone().lerp(B, t); p.y += Math.sin(Math.PI * t) * lift; const s = new THREE.Mesh(new THREE.SphereGeometry(0.16 + 0.1 * Math.sin(t * 9), 10, 8), m); s.position.copy(p); scene.add(s); }
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), m); s.position.set(B.x + Math.cos(i) * 0.9, B.y + Math.sin(i * 1.7) * 0.7, B.z + 0.3); scene.add(s); }
}
