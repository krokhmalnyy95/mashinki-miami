// Гоночные трассы v2 — в стиле нового города. Четыре трассы: Пляж, Маямі, Гори, Сніг.
// buildRace(scene, id) строит трассу и возвращает { frame(s), len, place(obj, s, lane, y), theme }.
// Дорога: 18 м, три полосы по 6 м (lane = -1 | 0 | 1), бордюр 1.8 м. Формат трассы как в игре: замкнутая кривая по точкам.
import * as THREE from 'three';
import { rng, ctex, speckle, palmKit, facadeTex, PAL, ACC } from './world.js';

export const RHW = 9, LANEW = 6, KERB = 1.8;
const pts = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));
const se = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

export const TRACKS = {
  beach: { name: 'Пляж', col: '#EF9F27', kerb: ['#ff8a1f', '#ffffff'], asphalt: '#59564f', ground: 0xe9d7a6,
    sky: [[0.10, 0.38, 0.85], [0.35, 0.66, 0.95], [0.80, 0.92, 0.97]], fog: [0xd6ecf4, 220, 1300], sunCol: 0xfff0d8, sun: [-0.5, 0.9, 0.3], sunI: 3.5, hemi: [0xe2f0ff, 0xd9c79a, 0.55],
    pts: pts(60, (t) => [250 * Math.cos(t) + 35 * Math.sin(2 * t), 0, 40 + 128 * Math.sin(t) + 16 * Math.cos(3 * t)]) },
  miami: { name: 'Маямі', col: '#E2387C', kerb: ['#ff4d9d', '#ffffff'], asphalt: '#56544f', ground: 0xb7b09f,
    sky: [[0.13, 0.36, 0.80], [0.36, 0.60, 0.92], [0.80, 0.88, 0.95]], fog: [0xd6e4ef, 160, 900], sunCol: 0xfff0d8, sun: [-0.5, 0.9, 0.3], sunI: 3.5, hemi: [0xe2ecff, 0xa89c88, 0.5],
    pts: pts(64, (t) => [250 * se(Math.cos(t), 0.62), 0, 30 + 135 * se(Math.sin(t), 0.62)]) },
  hills: { name: 'Гори', col: '#1D9E75', kerb: ['#e9dfc4', '#cdb98c'], asphalt: '#5a5650', ground: 0x7fae4e,
    sky: [[0.20, 0.36, 0.72], [0.62, 0.62, 0.80], [1.0, 0.80, 0.62]], fog: [0xf2d9c4, 180, 1100], sunCol: 0xffc48a, sun: [0.15, 0.42, -0.75], sunI: 3.4, hemi: [0xdfe6ff, 0x8a9a60, 0.6],
    pts: pts(60, (t) => { const r = 178 * (1 + 0.2 * Math.sin(3 * t) + 0.06 * Math.cos(2 * t)); return [r * Math.cos(t), 6 + 5 * Math.sin(2 * t + 0.6) + 3 * Math.cos(t), r * Math.sin(t) + 20]; }) },
  snow: { name: 'Сніг', col: '#378ADD', kerb: ['#2f7fe0', '#ffffff'], asphalt: '#6a6f76', ground: 0xf4f8fc,
    sky: [[0.62, 0.72, 0.84], [0.80, 0.86, 0.92], [0.95, 0.97, 0.99]], fog: [0xeef3f8, 70, 420], sunCol: 0xffffff, sun: [-0.4, 0.8, 0.45], sunI: 2.3, hemi: [0xffffff, 0xcfd9e6, 0.95],
    pts: pts(60, (t) => { const r = 165 * (1 + 0.27 * Math.cos(2 * t)) * (1 + 0.08 * Math.sin(3 * t)); return [1.15 * r * Math.cos(t), 1.5 + 1.5 * Math.sin(t), 0.85 * r * Math.sin(t) + 40]; }) },
};

export function raceSky(th) {
  const v = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(',')})`;
  return new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ float h=normalize(vP).y; vec3 top=${v(th.sky[0])}, mid=${v(th.sky[1])}, hor=${v(th.sky[2])};
      vec3 c = h>0.0 ? mix(mix(hor,mid,smoothstep(0.0,0.22,h)), top, smoothstep(0.15,0.85,h)) : hor*0.85; gl_FragColor=vec4(c,1.0); }` }));
}

export function buildRace(scene, id, R = rng(11)) {
  const th = TRACKS[id], world = new THREE.Group(); scene.add(world);
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const rs = (m) => { m.receiveShadow = true; world.add(m); return m; };
  const cs = (m) => { m.castShadow = true; m.receiveShadow = true; world.add(m); return m; };

  // ---------- кривая и кадр (позиция, направление, «вправо») на расстоянии s
  const curve = new THREE.CatmullRomCurve3(th.pts.map((p) => new THREE.Vector3(...p)), true, 'catmullrom', 0.5);
  const N = 1400, P = curve.getSpacedPoints(N), len = curve.getLength(), up = new THREE.Vector3(0, 1, 0);
  const frame = (s) => {
    const f = (((s / len) % 1) + 1) % 1 * N, i = Math.floor(f), k = f - i, a = P[i % N], b = P[(i + 1) % N];
    const pos = a.clone().lerp(b, k), dir = P[(i + 2) % N].clone().sub(P[(i + N - 1) % N]); dir.y = 0; dir.normalize();
    return { pos, dir, right: new THREE.Vector3(-dir.z, 0, dir.x) };
  };
  const at = (s, off, y = 0) => { const f = frame(s); return f.pos.addScaledVector(f.right, off).add(new THREE.Vector3(0, y, 0)); };
  const yaw = (s) => { const d = frame(s).dir; return Math.atan2(d.x, d.z); };           // локальная ось +z вдоль дороги
  const place = (o, s, lane = 0, y = 0, noseX = false) => { o.position.copy(at(s, lane * LANEW, y)); const d = frame(s).dir; o.rotation.y = noseX ? Math.atan2(-d.z, d.x) : Math.atan2(d.x, d.z); world.add(o); return o; };
  let area = 0; for (let i = 0; i < N; i++) area += P[i].x * P[(i + 1) % N].z - P[(i + 1) % N].x * P[i].z;
  const OUT = area > 0 ? -1 : 1;                                                         // с какой стороны («вправо» × OUT) внешняя сторона петли

  // лента вдоль трассы между смещениями o0..o1 (поперёк), y — подъём над дорогой
  const ribbon = (o0, o1, y, mat, vLen = 36, step = 1, cast = false) => {
    const pos = [], uv = [], idx = []; let n = 0;
    for (let i = 0; i <= N; i += step) {
      const s = (i / N) * len, f = frame(s), a = f.pos.clone().addScaledVector(f.right, o0), b = f.pos.clone().addScaledVector(f.right, o1);
      pos.push(a.x, a.y + y, a.z, b.x, b.y + y, b.z); uv.push(0, s / vLen, 1, s / vLen);
      if (i < N) { const k = n * 2; if (o1 > o0) idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); else idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = cast; world.add(m); return m;
  };
  const rep = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

  // ---------- дорога: асфальт, две пунктирные линии полос, сплошные по краям
  const roadTex = rep(ctex(1024, 2048, (g, w, h) => {
    g.fillStyle = th.asphalt; g.fillRect(0, 0, w, h); speckle(g, w, h, 90000, R, 0.1);
    for (const x of [1 / 6, 0.5, 5 / 6]) { const q = g.createLinearGradient((x - 0.09) * w, 0, (x + 0.09) * w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,0.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect((x - 0.09) * w, 0, 0.18 * w, h); }
    g.fillStyle = '#f4f2ea'; const lw = w * 0.014;
    for (const x of [1 / 3, 2 / 3]) for (let i = 0; i < 4; i++) g.fillRect(x * w - lw / 2, (i / 4) * h + h * 0.03, lw, h * 0.11);
    for (const x of [0.018, 0.982]) g.fillRect(x * w - lw / 2, 0, lw, h);
  }));
  ribbon(-RHW, RHW, 0, std({ map: roadTex, roughness: 0.82 }));
  const kerbTex = rep(ctex(64, 256, (g, w, h) => { g.fillStyle = th.kerb[0]; g.fillRect(0, 0, w, h / 2); g.fillStyle = th.kerb[1]; g.fillRect(0, h / 2, w, h / 2); }));
  const kerbMat = std({ map: kerbTex, roughness: 0.7 });
  for (const s of [-1, 1]) ribbon(s * RHW, s * (RHW + KERB), 0.07, kerbMat, 6);

  // ---------- земля
  const flatGround = (color, tex) => { const m = rs(new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), std({ color, map: tex || null, roughness: 1 }))); m.rotation.x = -Math.PI / 2; m.position.y = -0.03; return m; };
  const noiseTex = (base, n, a) => { const t = rep(ctex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, n, R, a); })); t.repeat.set(260, 260); return t; };
  let groundY = () => 0;

  // ---------- общие детали
  const mkPalm = palmKit(R);
  const palm = (s, off, h) => { const g = mkPalm(h); g.position.copy(at(s, off, 0.05)); world.add(g); };
  const firMat = [0x2f6b3a, 0x3a7a42, 0x285c34].map((c) => std({ color: c, roughness: 0.95, flatShading: true }));
  const snowCap = std({ color: 0xffffff, roughness: 0.9, flatShading: true }), trunkM = std({ color: 0x6b4a30, roughness: 1 });
  const fir = (p, h, snow) => {
    const tr = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, h * 0.25, 8), trunkM)); tr.position.set(p.x, p.y + h * 0.12, p.z);
    for (let i = 0; i < 4; i++) { const r = (1 - i * 0.2) * h * 0.26, y = p.y + h * (0.22 + i * 0.19), m = firMat[(R() * 3) | 0];
      const c = cs(new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.34, 9), m)); c.position.set(p.x, y + h * 0.1, p.z); c.rotation.y = R() * 3;
      if (snow) { const w = cs(new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.2, 9), snowCap)); w.position.set(p.x, y + h * 0.2, p.z); } }
  };
  const rockM = std({ color: 0x9a948a, roughness: 1, flatShading: true });
  const rock = (p, r, mat = rockM) => { const m = cs(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat)); m.position.set(p.x, p.y + r * 0.35, p.z); m.scale.set(1 + R() * 0.6, 0.6 + R() * 0.4, 1 + R() * 0.5); m.rotation.set(R(), R() * 3, R()); };
  const clouds = (n, op) => {
    const tex = ctex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h);
      for (let i = 0; i < 42; i++) { const x = 70 + R() * (w - 140), y = 150 - Math.pow(R(), 1.6) * 95 * (1 - Math.abs(x - w / 2) / (w / 2) * 0.7), r = 26 + R() * 44;
        const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(0.6, 'rgba(255,255,255,0.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
    for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, el = 0.09 + R() * 0.45, r = 1150, s = 260 + R() * 320;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: op })); sp.position.set(Math.cos(a) * r * Math.cos(el), r * Math.sin(el), Math.sin(a) * r * Math.cos(el)); sp.scale.set(s, s * 0.46, 1); world.add(sp); }
  };
  const ring = (r, base, amp, color, seed) => { // дальние горы
    const M = 220, pos = [], idx = [], q = rng(seed), ph = [q() * 9, q() * 9, q() * 9, q() * 9];
    for (let i = 0; i <= M; i++) { const a = (i / M) * Math.PI * 2, n = Math.sin(a * 3 + ph[0]) * 0.5 + Math.sin(a * 7 + ph[1]) * 0.28 + Math.sin(a * 17 + ph[2]) * 0.14 + Math.sin(a * 41 + ph[3]) * 0.06, y = base + amp * (0.55 + 0.45 * n);
      pos.push(Math.cos(a) * r, -10, Math.sin(a) * r, Math.cos(a) * r, y, Math.sin(a) * r); if (i < M) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); world.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide })));
  };
  const rail = (off, y, mat, hgt = 0.3) => { for (const s of [-1, 1]) { const m = ribbon(s * off, s * off, 0, mat, 4, 2, true); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { p.setY(i, p.getY(i) + y); p.setY(i + 1, p.getY(i + 1) + y + hgt); } m.material.side = THREE.DoubleSide; m.geometry.computeVertexNormals(); } };
  const posts = (off, stepM, h, mat, r = 0.09) => { for (let s = 0; s < len; s += stepM) for (const sd of [-1, 1]) { const p = at(s, sd * off), m = cs(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), mat)); m.position.set(p.x, p.y + h / 2, p.z); } };

  // ---------- темы
  if (id === 'beach') {
    flatGround(0xffffff, noiseTex('#dcc793', 14000, 0.16));
    const seaTex = ctex(512, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.012, '#eafcff'); q.addColorStop(0.03, '#7fe3e8'); q.addColorStop(0.14, '#27bcd6'); q.addColorStop(0.5, '#1583c9'); q.addColorStop(1, '#0f5fb0'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const sea = ribbon(OUT * 42, OUT * 900, 0.02, std({ map: seaTex, roughness: 0.12, metalness: 0.25 }), 36, 4); sea.material.side = THREE.DoubleSide;
    const wet = ribbon(OUT * 37, OUT * 42.5, 0.015, std({ color: 0xcdb98a, roughness: 0.5 }), 36, 4); wet.material.side = THREE.DoubleSide;
    for (let s = 0; s < len; s += 19) { palm(s + R() * 4, OUT * (12.6 + R() * 1.5), 7.5 + R() * 3); if (R() < 0.8) palm(s + 9 + R() * 4, -OUT * (12.6 + R() * 2), 7 + R() * 3); }
    const cols = [0xff5a5f, 0xffc233, 0x2ec4b6, 0x3a86ff, 0xff7eb6], white = std({ color: 0xffffff, roughness: 0.7 }), wood = std({ color: 0xc79a62, roughness: 0.9 });
    for (let s = 0; s < len; s += 9 + R() * 8) { // зонтики с шезлонгами на песке у моря
      const p = at(s, OUT * (18 + R() * 17)), c = cols[(R() * cols.length) | 0];
      const pole = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), white)); pole.position.set(p.x, 1.3, p.z);
      const top = cs(new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.75, 10), std({ color: c, roughness: 0.8, flatShading: true }))); top.position.set(p.x, 2.75, p.z);
      for (const dx of [-1.2, 1.2]) { const l = cs(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 2.0), wood)); l.position.set(p.x + dx, 0.34, p.z); l.rotation.y = yaw(s) + 1.57;
        const t = cs(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 1.9), std({ color: c, roughness: 0.9 }))); t.position.set(p.x + dx, 0.45, p.z); t.rotation.y = l.rotation.y; }
    }
    for (let s = 60; s < len; s += 210) { // вышки спасателей
      const p = at(s, OUT * 30), g = new THREE.Group(), red = std({ color: 0xe5484d, roughness: 0.8 });
      for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 8), white); l.position.set(x, 1.3, z); l.castShadow = true; g.add(l); }
      const cab = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 3), white); cab.position.y = 3.7; cab.castShadow = true; g.add(cab);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.1, 4), red); roof.position.y = 5.35; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const band = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.5, 3.05), red); band.position.y = 3.0; g.add(band);
      g.position.set(p.x, 0, p.z); g.rotation.y = yaw(s); world.add(g);
    }
    for (let s = 0; s < len; s += 34 + R() * 20) { // отели с внутренней стороны
      const w = 22 + R() * 16, floors = 4 + ((R() * 6) | 0), h = floors * 3.6 + 1, d = 18, p = at(s, -OUT * (48 + R() * 30));
      const color = PAL[(R() * PAL.length) | 0], fm = std({ map: facadeTex(R, color, ACC[(R() * ACC.length) | 0], Math.min(floors, 4), 5), roughness: 0.9 }), wm = std({ color, roughness: 0.95 });
      const b = cs(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [wm, wm, wm, wm, fm, fm])); b.position.set(p.x, h / 2, p.z); b.rotation.y = yaw(s) + Math.PI / 2;
    }
    clouds(26, 0.96); ring(1300, 20, 60, 0xa9c8e0, 3);
  }
  if (id === 'miami') {
    flatGround(0xb7b09f);
    const swTex = rep(ctex(256, 256, (g, w, h) => { g.fillStyle = '#cdc7ba'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, R, 0.12); g.strokeStyle = 'rgba(70,65,55,0.5)'; g.lineWidth = 2; for (const [x, y] of [[0, 0], [w / 2, 0], [0, h / 2], [w / 2, h / 2]]) g.strokeRect(x, y, w / 2, h / 2); }));
    const swMat = std({ map: swTex, roughness: 0.92 });
    for (const s of [-1, 1]) ribbon(s * (RHW + KERB), s * (RHW + KERB + 5), 0.12, swMat, 3);
    for (const sd of [-1, 1]) { let s = 0;
      while (s < len - 12) { const w = 14 + R() * 14, floors = 1 + ((R() * 3.6) | 0), h = floors * 3.6 + 0.8, d = 14 + R() * 6;
        const color = PAL[(R() * PAL.length) | 0], fm = std({ map: facadeTex(R, color, ACC[(R() * ACC.length) | 0], floors, Math.max(2, Math.round(w / 4.2))), roughness: 0.9 }), wm = std({ color, roughness: 0.95 }), rm = std({ color: 0xcfc9bd, roughness: 1 });
        const p = at(s + w / 2, sd * (RHW + KERB + 5 + d / 2 + 0.4)), b = cs(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [wm, wm, rm, rm, fm, fm])); b.position.set(p.x, h / 2, p.z); b.rotation.y = yaw(s + w / 2) + Math.PI / 2;
        s += w + (R() < 0.3 ? 4 + R() * 8 : 1.2); } }
    for (let s = 0; s < len; s += 18) { palm(s + R() * 3, RHW + KERB + 1.3, 7.5 + R() * 3); palm(s + 9 + R() * 3, -(RHW + KERB + 1.3), 7.5 + R() * 3); }
    const bush = [0x3f7f33, 0x4c8f3a, 0x35702f].map((c) => std({ color: c, roughness: 0.9 }));
    for (const sd of [-1, 1]) for (let s = 5; s < len; s += 8 + R() * 16) { const p = at(s, sd * (RHW + KERB + 4.2)), r = 0.5 + R() * 0.5, b = cs(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), bush[(R() * 3) | 0])); b.position.set(p.x, r * 0.75, p.z); b.scale.y = 0.8; }
    const lampM = std({ color: 0x8d9299, roughness: 0.5, metalness: 0.6 });
    for (let s = 20; s < len; s += 46) { const sd = (s / 46) % 2 < 1 ? 1 : -1, p = at(s, sd * (RHW + KERB + 0.7)), q = at(s, sd * (RHW - 2.2));
      const pl = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 8.6, 10), lampM)); pl.position.set(p.x, 4.3, p.z);
      const arm = cs(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.4), lampM)); arm.position.set((p.x + q.x) / 2, 8.5, (p.z + q.z) / 2); arm.lookAt(q.x, 8.5, q.z); }
    clouds(26, 0.96); ring(1300, 40, 120, 0xa9c0d8, 3); ring(1050, 22, 85, 0x8fb0b8, 11);
  }
  if (id === 'hills' || id === 'snow') { // рельеф: рядом с дорогой — по её высоте, дальше — холмы
    const S = 1000, G = 200, g = new THREE.PlaneGeometry(S, S, G, G); g.rotateX(-Math.PI / 2);
    const cp = []; for (let i = 0; i < N; i += 4) cp.push(P[i]);
    const amp = id === 'hills' ? 1 : 0.35, hill = (x, z) => amp * (9 + 9 * Math.sin(x * 0.012 + 1) * Math.cos(z * 0.014) + 5 * Math.sin((x + z) * 0.03));
    const hAt = (x, z) => { let best = 1e9, by = 0; for (const c of cp) { const d = (c.x - x) ** 2 + (c.z - z) ** 2; if (d < best) { best = d; by = c.y; } }
      const d = Math.sqrt(best), k = Math.min(1, Math.max(0, (d - 13) / 60)), kk = k * k * (3 - 2 * k); return by - 0.12 - Math.min(1, d / 13) * 0.25 + (hill(x, z) - 4) * kk; };
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); groundY = hAt;
    const tex = id === 'hills' ? noiseTex('#7fae4e', 16000, 0.2) : noiseTex('#f4f8fc', 6000, 0.06);
    rs(new THREE.Mesh(g, std({ map: tex, roughness: 1 })));
    const scatter = (n, lo, hi, fn) => { for (let i = 0; i < n; i++) { const s = R() * len, sd = R() < 0.5 ? -1 : 1, q = at(s, sd * (lo + R() * (hi - lo))); q.y = hAt(q.x, q.z); fn(q, s, sd); } };
    if (id === 'hills') {
      scatter(420, 15, 120, (q) => fir(q, 6 + R() * 6, false)); scatter(120, 13, 60, (q) => rock(q, 0.8 + R() * 1.8));
      const woodM = std({ color: 0x9a6a3c, roughness: 0.95 }); posts(RHW + KERB + 0.6, 3.5, 1.25, woodM, 0.1); rail(RHW + KERB + 0.6, 0.45, woodM, 0.16); rail(RHW + KERB + 0.6, 0.9, woodM, 0.16);
      const wh = std({ color: 0xffffff, roughness: 0.9 }), bk = std({ color: 0x22201e, roughness: 0.9 }), pk = std({ color: 0xf2a7b0, roughness: 0.8 });
      scatter(26, 15, 40, (q, s) => { const c = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; c.add(o); return o; };
        add(new THREE.BoxGeometry(2.1, 1.1, 1.0), wh, 0, 1.25, 0); add(new THREE.BoxGeometry(0.8, 0.75, 0.75), wh, 1.35, 1.6, 0); add(new THREE.BoxGeometry(0.3, 0.4, 0.6), pk, 1.8, 1.45, 0);
        add(new THREE.BoxGeometry(0.7, 0.5, 1.02), bk, -0.4, 1.5, 0); add(new THREE.BoxGeometry(0.5, 0.45, 1.02), bk, 0.5, 1.15, 0);
        for (const [x, z] of [[-0.8, -0.35], [-0.8, 0.35], [0.8, -0.35], [0.8, 0.35]]) add(new THREE.BoxGeometry(0.22, 0.75, 0.22), wh, x, 0.37, z);
        c.position.copy(q); c.rotation.y = R() * 6; world.add(c); });
      clouds(22, 0.9); ring(1300, 80, 240, 0xb9a9c8, 3); ring(1050, 50, 170, 0x8f8fb0, 11); ring(820, 20, 110, 0x6f8f7a, 23);
    } else {
      scatter(380, 16, 120, (q) => fir(q, 6 + R() * 6, true));
      const snowM = std({ color: 0xffffff, roughness: 0.85 });
      for (const sd of [-1, 1]) for (let s = 0; s < len; s += 4.5) { const q = at(s, sd * (RHW + KERB + 3.2 + R() * 1.5)), r = 1.3 + R() * 1.1, b = cs(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), snowM)); b.position.set(q.x, q.y + r * 0.12, q.z); b.scale.set(1.5, 0.75, 1.3); }
      const steel = std({ color: 0xb9c0c8, roughness: 0.4, metalness: 0.7 }); posts(RHW + KERB + 0.5, 4, 0.8, steel, 0.07); rail(RHW + KERB + 0.5, 0.45, steel, 0.32);
      const redM = std({ color: 0xe5484d, roughness: 0.7 }); for (let s = 0; s < len; s += 24) for (const sd of [-1, 1]) { const q = at(s, sd * (RHW + KERB + 1.3)); for (let i = 0; i < 4; i++) { const m = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 8), i % 2 ? snowM : redM)); m.position.set(q.x, q.y + 0.22 + i * 0.45, q.z); } }
      scatter(5, 22, 40, (q) => { const ig = cs(new THREE.Mesh(new THREE.SphereGeometry(3.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xf2f7fc, roughness: 0.9, flatShading: true }))); ig.position.copy(q); const dr = cs(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.4), std({ color: 0x24303c }))); dr.position.set(q.x + 3.1, q.y + 0.7, q.z); });
      ring(1300, 80, 260, 0xdfe8f2, 3); ring(1000, 40, 150, 0xcfdbe8, 11);
    }
  }

  // ---------- арка «СТАРТ» (надпись читается с обеих сторон) и клетчатая линия
  const arch = (s, text, color) => {
    const g = new THREE.Group(), pm = std({ color: 0xf2f2f2, roughness: 0.5, metalness: 0.3 }), W = RHW * 2 + KERB * 2 + 1.5;
    for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9, 0.9), pm); p.position.set(sd * W / 2, 4.5, 0); p.castShadow = true; g.add(p); }
    const tx = ctex(2048, 256, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, w, h * 0.12); c.fillRect(0, h * 0.88, w, h * 0.12);
      for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) for (const x0 of [40, w - 280]) { c.fillStyle = (i + k) % 2 ? '#fff' : '#16181d'; c.fillRect(x0 + k * 40, 48 + i * 80, 40, 80); }
      c.fillStyle = '#fff'; c.font = '900 190px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 8); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 2.4, 0.9), [pm, pm, pm, pm, std({ map: tx, roughness: 0.6 }), std({ map: tx, roughness: 0.6 })]); beam.position.y = 9.4; beam.castShadow = true; g.add(beam);
    place(g, s, 0, 0); return g;
  };
  const checker = (s) => { const t = ctex(512, 64, (g, w, h) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#15171b'; g.fillRect(i * w / 24, j * h / 3, w / 24 + 1, h / 3 + 1); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(RHW * 2, 2.4), std({ map: t, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); m.receiveShadow = true; place(g, s, 0, 0.02); };

  // ---------- предметы на дороге
  const starGeo = (() => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); g.translate(0, 0, -0.11); return g; })();
  const gold = std({ color: 0xffc41f, roughness: 0.25, metalness: 0.75, emissive: 0xb26a00, emissiveIntensity: 0.55 });
  const items = {
    stars: (s, lane, n = 4) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(starGeo, gold); m.castShadow = true; place(m, s + i * 5, lane, 1.45); m.rotation.y += Math.PI; m.scale.setScalar(0.95); } },
    boost: (s, lane) => { const t = ctex(256, 384, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffd21f'); q.addColorStop(1, '#ff7a00'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineJoin = 'round';
        for (let i = 0; i < 3; i++) { const y = 70 + i * 110; g.beginPath(); g.moveTo(40, y + 60); g.lineTo(w / 2, y); g.lineTo(w - 40, y + 60); g.stroke(); } g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; const g = new THREE.Group(); g.add(m); m.receiveShadow = true; place(g, s, lane, 0.03); },
    barrels: (s, lane) => { const blue = std({ color: 0x1f6fe0, roughness: 0.45 }), wh = std({ color: 0xffffff, roughness: 0.5 }), or = std({ color: 0xff6a1a, roughness: 0.6 }), g = new THREE.Group();
      for (const x of [-1.5, 1.5]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.7, 20), blue); b.position.set(x, 0.85, 0); b.castShadow = true; g.add(b); for (const y of [0.45, 1.25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.2, 20), wh); r.position.set(x, y, 0); g.add(r); } }
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 16), or); c.position.set(0, 0.7, 0); c.castShadow = true; g.add(c); const cb = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 1.1), or); cb.position.set(0, 0.05, 0); g.add(cb);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.28, 16), wh); st.position.set(0, 0.72, 0); g.add(st); place(g, s, lane, 0); },
    // подсказка на асфальте перед преградой: большие стрелки «уходи сюда» (dir = -1 влево | 1 вправо)
    arrow: (s, lane, dir) => { const t = ctex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ffe14a'; g.lineWidth = 46; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(w * 0.28, h * 0.92); g.bezierCurveTo(w * 0.28, h * 0.55, w * 0.72, h * 0.6, w * 0.72, h * 0.2); g.stroke(); g.beginPath(); g.moveTo(w * 0.46, h * 0.32); g.lineTo(w * 0.72, h * 0.1); g.lineTo(w * 0.94, h * 0.34); g.stroke(); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 10), std({ map: t, transparent: true, emissive: 0xffe14a, emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; m.scale.x = -dir; const g = new THREE.Group(); g.add(m); place(g, s, lane + dir * 0.25, 0.03); },
    ramp: (s, lane) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(6, 0); sh.lineTo(6, 1.5); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false }); geo.translate(-3, 0, -2.3); geo.rotateY(-Math.PI / 2);
      const t = rep(ctex(128, 128, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#20232a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 0); g.lineTo(0, h / 2); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.lineTo(0, h); g.fill(); })); t.repeat.set(0.5, 0.5);
      const m = new THREE.Mesh(geo, std({ map: t, roughness: 0.6 })); m.castShadow = true; m.receiveShadow = true; place(m, s, lane, 0.02); },
    puddle: (s, lane) => { const m = new THREE.Mesh(new THREE.CircleGeometry(2.4, 28), std({ color: id === 'snow' ? 0x9fd4f5 : 0x4f8fb8, roughness: 0.05, metalness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.scale.y = 1.5; const g = new THREE.Group(); g.add(m); place(g, s, lane, 0.03); },
  };
  // табличка с именем над машиной
  const tag = (text, color, s, lane, y) => { const t = ctex(512, 160, (g, w, h) => { g.clearRect(0, 0, w, h); const r = 60; g.fillStyle = color; g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.roundRect(8, 8, w - 16, h - 40, r); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(w / 2 - 26, h - 34); g.lineTo(w / 2, h - 4); g.lineTo(w / 2 + 26, h - 34); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#fff'; g.font = '900 84px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 32) / 2 + 8); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false })); sp.scale.set(4.4, 1.38, 1); sp.position.copy(at(s, lane * LANEW, y)); sp.renderOrder = 10; world.add(sp); return sp; };

  return { world, theme: th, len, frame, at, place, arch, checker, items, tag, groundY, OUT };
}
