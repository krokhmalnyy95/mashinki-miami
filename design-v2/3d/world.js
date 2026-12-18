import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function ctex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
export function speckle(g, w, h, n, R, a = 0.08) {
  for (let i = 0; i < n; i++) { const v = (R() * 255) | 0; g.fillStyle = `rgba(${v},${v},${v},${a * R()})`; g.fillRect(R() * w, R() * h, 1 + R() * 2.2, 1 + R() * 2.2); }
}

// Пальма: palmKit(R) → (высота) => Group. Используется и на улице, и на гоночных трассах.
export function palmKit(R) {
  const trunkTex = ctex(64, 128, (g, w, h) => {
    g.fillStyle = '#8b7b68'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(50,38,28,0.45)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,240,215,0.12)'; g.fillRect(0, y + 3, w, 2); }
    speckle(g, w, h, 900, R, 0.25);
  });
  trunkTex.wrapS = trunkTex.wrapT = THREE.RepeatWrapping; trunkTex.repeat.set(1, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ map: trunkTex, roughness: 0.95 });
  const frondTex = ctex(512, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineCap = 'round';
    for (let i = 0; i < 74; i++) {
      const t = i / 74, x = 10 + t * (w - 30), L = (h / 2 - 4) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.8) * (0.86 + R() * 0.14);
      const gcol = `rgb(${40 + R() * 40 | 0},${105 + R() * 60 | 0},${30 + R() * 25 | 0})`;
      g.strokeStyle = gcol; g.lineWidth = 4.2;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 10, h / 2 + s * L * 0.5, x + 22, h / 2 + s * L); g.stroke(); }
    }
    g.strokeStyle = '#6f8a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 12, h / 2); g.stroke();
  });
  const frondMat = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.65 });
  const frondDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frondTex, alphaTest: 0.3 });
  const frondGeo = (len, wid, droop) => {
    const g = new THREE.PlaneGeometry(len, wid, 12, 4); g.translate(len / 2, 0, 0); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getX(i) / len, z = p.getZ(i); p.setY(i, len * (0.1 * t - droop * t * t) - Math.abs(z) * 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.1))); }
    g.computeVertexNormals(); return g;
  };
  const fg = [frondGeo(3.6, 1.5, 0.55), frondGeo(4.1, 1.6, 0.8), frondGeo(3.1, 1.3, 0.35)];
  return (h) => {
    const g = new THREE.Group(), lean = (R() - 0.5) * 1.6, ang = R() * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.15, h * 0.4, 0), new THREE.Vector3(lean * 0.55, h * 0.75, 0), new THREE.Vector3(lean, h, 0)]);
    const tr = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.19, 10), trunkMat); tr.castShadow = true; g.add(tr);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), trunkMat); bulb.position.set(lean, h - 0.1, 0); bulb.scale.y = 1.25; g.add(bulb);
    const n = 20;
    for (let i = 0; i < n; i++) {
      const tier = i / n, f = new THREE.Mesh(fg[tier < 0.35 ? 1 : tier < 0.75 ? 0 : 2], frondMat);
      f.customDepthMaterial = frondDepth; f.castShadow = true;
      f.position.set(lean, h + 0.15, 0); f.rotation.order = 'YZX';
      f.rotation.y = i * 2.399 + R() * 0.3; f.rotation.z = -0.5 + tier * 1.55 + (R() - 0.5) * 0.15; f.rotation.x = (R() - 0.5) * 0.5;
      const sc = 0.9 + R() * 0.25; f.scale.setScalar(sc); g.add(f);
    }
    g.rotation.y = ang; return g;
  };
}

// Фасад дома картинкой: цвет стены, цвет акцента, этажи, число окон в ряд.
export function facadeTex(R, color, accent, floors, bays) {
  return ctex(768, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 26000, R, 0.07);
    const fh = h / floors, bw = w / bays;
    g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, Math.max(8, fh * 0.07));
    g.fillStyle = accent; g.fillRect(0, Math.max(8, fh * 0.07), w, Math.max(4, fh * 0.03));
    const ao = g.createLinearGradient(0, fh * 0.1, 0, fh * 0.32); ao.addColorStop(0, 'rgba(0,0,0,0.22)'); ao.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ao; g.fillRect(0, fh * 0.1, w, fh * 0.22);
    const glass = (x, y, ww, hh) => {
      const q = g.createLinearGradient(x, y, x + ww, y + hh); q.addColorStop(0, '#7d9db4'); q.addColorStop(0.5, '#3d5466'); q.addColorStop(1, '#2a3b48');
      g.fillStyle = '#f7f5ef'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.fillStyle = q; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(x, y + hh * 0.7); g.lineTo(x + ww * 0.5, y); g.lineTo(x + ww * 0.75, y); g.lineTo(x, y + hh); g.fill();
    };
    for (let f = 0; f < floors; f++) {
      const y0 = f * fh, ground = f === floors - 1;
      for (let b = 0; b < bays; b++) {
        const x0 = b * bw;
        if (ground) {
          glass(x0 + bw * 0.08, y0 + fh * 0.34, bw * 0.84, fh * 0.6);
          g.fillStyle = b % 2 ? accent : '#fbfaf6'; g.fillRect(x0 + bw * 0.04, y0 + fh * 0.14, bw * 0.92, fh * 0.16);
          g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x0 + bw * 0.04, y0 + fh * 0.30, bw * 0.92, 5);
        } else {
          glass(x0 + bw * 0.2, y0 + fh * 0.28, bw * 0.6, fh * 0.5);
          g.fillStyle = '#fbfaf6'; g.fillRect(x0 + bw * 0.1, y0 + fh * 0.84, bw * 0.8, fh * 0.07);
          g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x0 + bw * 0.1, y0 + fh * 0.91, bw * 0.8, 4);
        }
      }
    }
  });
}
export const PAL = ['#f1eadc', '#f2c4a6', '#b9e0cf', '#f1b7c1', '#b9d7ee', '#f3e0a2', '#f7d9c4', '#cfe6c8'], ACC = ['#c9566a', '#2f8f8a', '#d9953f', '#3e6fa8', '#f6f3ec', '#f6f3ec', '#8a5a44'];

export function buildSky(renderer) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ float h=normalize(vP).y;
      vec3 top=vec3(0.13,0.36,0.80), mid=vec3(0.36,0.60,0.92), hor=vec3(0.80,0.88,0.95), gnd=vec3(0.42,0.40,0.38);
      vec3 c = h>0.0 ? mix(mix(hor,mid,smoothstep(0.0,0.22,h)), top, smoothstep(0.15,0.85,h)) : mix(hor*0.8,gnd,smoothstep(0.0,-0.25,h));
      gl_FragColor=vec4(c,1.0); }`,
  }));
  return sky;
}

export function buildWorld(scene, opts = {}, R = rng(7)) {
  const world = new THREE.Group(); scene.add(world);
  const rs = (m) => { m.receiveShadow = true; world.add(m); return m; };
  const cs = (m) => { m.castShadow = true; m.receiveShadow = true; world.add(m); return m; };
  const RW = 14.4, X0 = -260, X1 = 520, LEN = X1 - X0, XC = (X0 + X1) / 2;

  // ---------- road
  const roadTex = ctex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#56544f'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 160000, R, 0.16);
    for (const z of [-5.4, -1.8, 1.8, 5.4]) { // tyre-worn lanes
      const y = h / 2 + z * (h / RW), gr = g.createLinearGradient(0, y - 90, 0, y + 90);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(20,20,22,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, y - 90, w, 180);
    }
    g.strokeStyle = 'rgba(25,25,28,0.35)'; g.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (R() - 0.3) * 70; y += (R() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
    const pz = h / RW, px = w / 24, lw = 0.13 * pz;
    g.fillStyle = '#e0b638'; g.fillRect(0, h / 2 - 0.2 * pz - lw / 2, w, lw); g.fillRect(0, h / 2 + 0.2 * pz - lw / 2, w, lw);
    g.fillStyle = '#eceae4';
    for (const z of [-3.6, 3.6]) for (const x of [1, 13]) g.fillRect(x * px, h / 2 + z * pz - lw / 2, 3 * px, lw);
    for (const z of [-6.85, 6.85]) g.fillRect(0, h / 2 + z * pz - lw / 2, w, lw);
    speckle(g, w, h, 30000, R, 0.1);
  });
  roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(LEN / 24, 1);
  const road = rs(new THREE.Mesh(new THREE.PlaneGeometry(LEN, RW), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.86 })));
  road.rotation.x = -Math.PI / 2; road.position.set(XC, 0, 0);

  // crosswalk
  const cwTex = ctex(256, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(238,236,230,0.94)';
    const n = 12, bar = h / (n * 2); for (let i = 0; i < n; i++) g.fillRect(0, i * 2 * bar + bar * 0.5, w, bar);
    g.globalCompositeOperation = 'destination-out'; speckle(g, w, h, 5000, R, 0.5);
  });
  for (const x of [12, 150]) {
    const cw = rs(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 13.4), new THREE.MeshStandardMaterial({ map: cwTex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })));
    cw.rotation.x = -Math.PI / 2; cw.position.set(x, 0.005, 0);
  }

  // ---------- sidewalks, kerbs, ground
  const swTex = ctex(256, 256, (g, w, h) => {
    g.fillStyle = '#cdc7ba'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, R, 0.12);
    g.strokeStyle = 'rgba(70,65,55,0.5)'; g.lineWidth = 2; g.strokeRect(0, 0, w / 2, h / 2); g.strokeRect(w / 2, 0, w / 2, h / 2); g.strokeRect(0, h / 2, w / 2, h / 2); g.strokeRect(w / 2, h / 2, w / 2, h / 2);
  });
  swTex.wrapS = swTex.wrapT = THREE.RepeatWrapping; swTex.repeat.set(LEN / 3, 1.5);
  const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.92 });
  const kerbMat = new THREE.MeshStandardMaterial({ color: 0xdedbd3, roughness: 0.85 });
  for (const s of [-1, 1]) {
    const sw = cs(new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.18, 4.6), swMat)); sw.position.set(XC, 0.09, s * (RW / 2 + 0.3 + 2.3));
    const k = cs(new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.2, 0.3), kerbMat)); k.position.set(XC, 0.1, s * (RW / 2 + 0.15));
  }
  const base = rs(new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: 0xb7b09f, roughness: 1 })));
  base.rotation.x = -Math.PI / 2; base.position.y = -0.02;

  // ---------- buildings
  const pal = ['#f1eadc', '#f2c4a6', '#b9e0cf', '#f1b7c1', '#b9d7ee', '#f3e0a2', '#f7d9c4', '#cfe6c8'];
  const acc = ['#c9566a', '#2f8f8a', '#d9953f', '#3e6fa8', '#f6f3ec', '#f6f3ec', '#8a5a44'];
  const facade = (color, accent, floors, bays) => facadeTex(R, color, accent, floors, bays);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xc8c4bb, roughness: 1 });
  // ---------- крыши (видны с камеры «згори»): бортик, цветное покрытие, кондиционеры, панели. Свой генератор Q, чтобы улица не менялась.
  const Q = rng(99);
  const roofCols = [0xd9d4c8, 0xcfc9bd, 0xb86a4c, 0xc27a58, 0x9fb4b8, 0xe6e1d6, 0xa9a59c].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  const acMat = new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.6, metalness: 0.3 });
  const acTop = new THREE.MeshStandardMaterial({ color: 0x6b7178, roughness: 0.7 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.25, metalness: 0.6 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x8e5f3d, roughness: 0.9 });
  const roofTop = (cx, h, cz, w, d, color) => {
    const wm = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
    const deck = rs(new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.08, d - 0.5), roofCols[(Q() * roofCols.length) | 0])); deck.position.set(cx, h + 0.04, cz);
    for (const [bw, bd, ox, oz] of [[w, 0.28, 0, d / 2 - 0.14], [w, 0.28, 0, -d / 2 + 0.14], [0.28, d, w / 2 - 0.14, 0], [0.28, d, -w / 2 + 0.14, 0]]) {
      const pr = cs(new THREE.Mesh(new THREE.BoxGeometry(bw, 0.55, bd), wm)); pr.position.set(cx + ox, h + 0.27, cz + oz);
    }
    const n = 1 + ((Q() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const ax = cx + (Q() - 0.5) * (w - 5), az = cz + (Q() - 0.5) * (d - 5), k = Q();
      if (k < 0.55) { const a = cs(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 1.3), acMat)); a.position.set(ax, h + 0.58, az);
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16), acTop); f.position.set(ax, h + 1.1, az); world.add(f); }
      else if (k < 0.85 && w > 16) { for (let j = 0; j < 3; j++) { const sp = cs(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.5), solarMat)); sp.rotation.x = -0.3; sp.position.set(ax, h + 0.55, az - 2 + j * 2); } }
      else { const t = cs(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.8, 14), tankMat)); t.position.set(ax, h + 1.5, az);
        const c = cs(new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.6, 14), acTop)); c.position.set(ax, h + 2.7, az); }
    }
  };
  // ---------- кварталы за первой линией домов (opts.far): домики с цветными крышами, дворы, деревья, бассейны
  const backBlocks = () => {
    const grass = new THREE.MeshStandardMaterial({ color: 0x7fae5a, roughness: 1 });
    const lane = new THREE.MeshStandardMaterial({ color: 0x6a6862, roughness: 1 });
    const pool = new THREE.MeshStandardMaterial({ color: 0x38b6e8, roughness: 0.15, metalness: 0.2 });
    const tree = [0x3f8a3a, 0x4d9a40, 0x357a35].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const trunk = new THREE.MeshStandardMaterial({ color: 0x7a5a3c, roughness: 1 });
    const hroof = [0xc0603f, 0xb5533a, 0xd98a5a, 0x8fa9b0, 0xe8e2d2, 0x7c8f6a].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const hw = pal.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
    for (const s of [-1, 1]) for (let row = 0; row < 3; row++) {
      const z0 = RW / 2 + 28 + row * 34, zc = s * (z0 + 13);
      const g = rs(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 26), grass)); g.rotation.x = -Math.PI / 2; g.position.set(XC, 0.01, zc);
      const ln = rs(new THREE.Mesh(new THREE.PlaneGeometry(LEN, 6), lane)); ln.rotation.x = -Math.PI / 2; ln.position.set(XC, 0.012, s * (z0 + 30));
      for (let x = X0 + 20; x < X1 - 20; x += 15 + Q() * 9) {
        const w = 8 + Q() * 5, d = 8 + Q() * 4, h = 3.4 + ((Q() * 2) | 0) * 3, zz = zc + (Q() - 0.5) * 6;
        const b = cs(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hw[(Q() * hw.length) | 0])); b.position.set(x, h / 2, zz);
        const r = cs(new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4), hroof[(Q() * hroof.length) | 0])); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.set(x, h + 1.1, zz);
        if (Q() < 0.35) { const p = rs(new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 2.6), pool)); p.position.set(x + w / 2 + 4, 0.06, zz + (Q() - 0.5) * 6); }
        for (let i = 0; i < 2; i++) { const tx = x + w / 2 + 3 + Q() * 6, tz = zc + (Q() - 0.5) * 22, th = 2.5 + Q() * 2;
          const tr = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, th, 8), trunk)); tr.position.set(tx, th / 2, tz);
          const cr = cs(new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 + Q() * 1.2, 1), tree[(Q() * 3) | 0])); cr.position.set(tx, th + 1.2, tz); }
      }
    }
  };
  for (const s of [-1, 1]) {
    let x = X0 + 20;
    while (x < X1 - 30) {
      const w = 14 + R() * 14, floors = 1 + ((R() * 3.4) | 0), h = floors * 3.6 + 0.8, d = 14 + R() * 6;
      const color = pal[(R() * pal.length) | 0], accent = acc[(R() * acc.length) | 0];
      const fm = new THREE.MeshStandardMaterial({ map: facade(color, accent, floors, Math.max(2, Math.round(w / 4.2))), roughness: 0.9 });
      const wm = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
      const b = cs(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [wm, wm, roofMat, roofMat, fm, fm]));
      b.position.set(x + w / 2, h / 2, s * (RW / 2 + 5.4 + d / 2));
      if (opts.plaza && s > 0 && x + w > -70 && x < 70) b.visible = false;
      else roofTop(x + w / 2, h, s * (RW / 2 + 5.4 + d / 2), w, d, color);
      x += w + (R() < 0.3 ? 3 + R() * 7 : 0.4);
    }
  }
  if (opts.far) backBlocks();

  // ---------- palms
  const mkPalm = palmKit(R);
  const palm = (x, z, h) => { const g = mkPalm(h); g.position.set(x, 0.18, z); world.add(g); };
  for (let x = X0 + 30; x < X1 - 20; x += 17) {
    if (Math.abs(x - 12) > 6 && !(opts.plaza && x > -16 && x < 30)) palm(x + R() * 3, RW / 2 + 1.25, 7.5 + R() * 3);
    if (Math.abs(x + 8 - 12) > 6) palm(x + 8 + R() * 3, -(RW / 2 + 1.25), 7.5 + R() * 3);
  }

  // ---------- bushes
  const bushMat = [0x3f7f33, 0x4c8f3a, 0x35702f].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
  for (const s of [-1, 1]) for (let x = X0 + 25; x < X1 - 25; x += 6 + R() * 16) {
    const n = 2 + (R() * 4 | 0);
    for (let i = 0; i < n; i++) {
      const r = 0.45 + R() * 0.45, b = cs(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), bushMat[(R() * 3) | 0]));
      b.position.set(x + i * 0.8 + R() * 0.3, 0.18 + r * 0.7, s * (RW / 2 + 4.3 + R() * 0.5)); b.scale.y = 0.85;
    }
  }

  // ---------- street lamps + power poles + wires
  const steel = new THREE.MeshStandardMaterial({ color: 0x8d949b, roughness: 0.5, metalness: 0.6 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b5a48, roughness: 0.95 });
  const wire = new THREE.MeshBasicMaterial({ color: 0x1c1c20 });
  for (let x = X0 + 40; x < X1; x += 46) {
    const p = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 8.5, 12), steel)); p.position.set(x, 4.4, RW / 2 + 0.75);
    const arm = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 10), steel)); arm.rotation.x = Math.PI / 2; arm.position.set(x, 8.6, RW / 2 - 0.75);
    const head = cs(new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.16, 0.9, 3, 0.06), steel)); head.position.set(x, 8.55, RW / 2 - 2.4);
  }
  const poles = [];
  for (let x = X0 + 25; x < X1; x += 38) {
    const z = -(RW / 2 + 4.1);
    const p = cs(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 11, 10), wood)); p.position.set(x, 5.5, z);
    const a = cs(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.4), wood)); a.position.set(x, 10.2, z);
    const a2 = cs(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.6), wood)); a2.position.set(x, 9.2, z);
    poles.push([x, z]);
  }
  for (let i = 0; i < poles.length - 1; i++) for (const [dz, y] of [[-1.1, 10.3], [0, 10.35], [1.1, 10.3], [-0.7, 9.3], [0.7, 9.3]]) {
    const [xa, z] = poles[i], [xb] = poles[i + 1];
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(xa, y, z + dz), new THREE.Vector3((xa + xb) / 2, y - 0.75, z + dz), new THREE.Vector3(xb, y, z + dz)]);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.022, 5), wire));
  }

  // ---------- distant hills
  const ring = (r, base, amp, color, seed) => {
    const N = 220, pos = [], idx = [], q = rng(seed), ph = [q() * 9, q() * 9, q() * 9, q() * 9];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, n = Math.sin(a * 3 + ph[0]) * 0.5 + Math.sin(a * 7 + ph[1]) * 0.28 + Math.sin(a * 17 + ph[2]) * 0.14 + Math.sin(a * 41 + ph[3]) * 0.06;
      const y = base + amp * (0.55 + 0.45 * n);
      pos.push(Math.cos(a) * r, -10, Math.sin(a) * r, Math.cos(a) * r, y, Math.sin(a) * r);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    world.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide })));
  };
  ring(1300, 40, 120, 0xa9c0d8, 3); ring(1050, 22, 85, 0x8fb0b8, 11); ring(820, 10, 50, 0x7fa593, 23);

  // ---------- clouds
  const cloudTex = ctex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const x = 70 + R() * (w - 140), y = 150 - Math.pow(R(), 1.6) * 95 * (1 - Math.abs(x - w / 2) / (w / 2) * 0.7), r = 26 + R() * 44;
      const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(0.6, 'rgba(255,255,255,0.55)'); q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const sh = g.createLinearGradient(0, 120, 0, 190); sh.addColorStop(0, 'rgba(150,170,200,0)'); sh.addColorStop(1, 'rgba(120,140,175,0.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h);
  });
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2, el = 0.09 + R() * 0.5, r = 1150, s = 260 + R() * 320;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: 0.96 }));
    sp.position.set(Math.cos(a) * r * Math.cos(el), r * Math.sin(el), Math.sin(a) * r * Math.cos(el)); sp.scale.set(s, s * 0.46, 1); world.add(sp);
  }

  // ---------- far traffic (simple)
  const traffic = (x, z, color, dir) => {
    const g = new THREE.Group(), pm = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
    const gl = new THREE.MeshStandardMaterial({ color: 0x1c2a36, roughness: 0.1, metalness: 0.8 }), bk = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.8 });
    const b1 = new THREE.Mesh(new RoundedBoxGeometry(4.5, 0.62, 1.82, 4, 0.16), pm); b1.position.y = 0.72; g.add(b1);
    const b2 = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.6, 1.6, 4, 0.2), gl); b2.position.set(-0.2, 1.25, 0); g.add(b2);
    const b3 = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.08, 1.5, 3, 0.03), pm); b3.position.set(-0.2, 1.56, 0); g.add(b3);
    for (const wx of [1.4, -1.4]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), bk); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.34, s * 0.86); g.add(w); }
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.4), new THREE.MeshStandardMaterial({ color: 0xd4202a, emissive: 0x8a0a10 })); l.position.set(-2.25, 0.82, s * 0.6); g.add(l); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(x, 0, z); g.rotation.y = dir < 0 ? Math.PI : 0; world.add(g);
  };
  traffic(62, 5.4, 0xb3261e, 1); traffic(105, 1.8, 0xe9e9ea, 1); traffic(48, -1.8, 0x2b5fb0, -1); traffic(130, -5.4, 0x30343a, -1);
  traffic(-40, 5.4, 0xe9e9ea, 1); traffic(-75, -1.8, 0xb3261e, -1);
  return world;
}
