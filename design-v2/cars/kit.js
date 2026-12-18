// Общий набор для машинок: материалы и детали (цельный кузов с арками, стёкла, трубы, колёса, надписи).
// Оси: X — вперёд, Y — вверх, Z — вправо. Колесо радиусом 0.5 ≈ настоящий внедорожник.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export function mats() {
  const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.06, ...o });
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  return {
    paintOf: paint,
    paint: paint(0xd9cfa4),
    black: std(0x17181b, { roughness: 0.5, metalness: 0.1 }),
    plastic: std(0x1d1e21, { roughness: 0.75 }),
    cage: new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, roughness: 0.4, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    tire: std(0x1f2023, { roughness: 0.9, side: THREE.DoubleSide }),
    rim: std(0x5a5e66, { roughness: 0.3, metalness: 0.85 }),
    rimLight: std(0xdfe2e6, { roughness: 0.22, metalness: 0.9 }),
    hole: std(0x070708, { roughness: 0.95, side: THREE.DoubleSide }),
    gap: std(0x1a1a18, { roughness: 0.9, side: THREE.DoubleSide }),
    trim: std(0x0e0e10, { roughness: 0.6, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x5d7489, roughness: 0.03, metalness: 1.0, clearcoat: 1, side: THREE.DoubleSide }),
    lamp: std(0xfff6d8, { emissive: 0xffe9a8, emissiveIntensity: 0.9, roughness: 0.15 }),
    red: std(0xd4202a, { emissive: 0x7a0a10, emissiveIntensity: 0.7, roughness: 0.25 }),
    amber: std(0xff9a1f, { emissive: 0x7a3a00, emissiveIntensity: 0.4, roughness: 0.3 }),
    chrome: std(0xd6dade, { roughness: 0.12, metalness: 1 }),
    grey: std(0x8a8f96, { roughness: 0.45, metalness: 0.4 }),
    white: paint(0xf4f4f1),
  };
}

// многоугольник со скруглёнными углами: точки [x, y, радиус?]
function roundedShape(pts) {
  const s = new THREE.Shape(), n = pts.length, P = (i) => pts[(i + n) % n];
  for (let i = 0; i < n; i++) {
    const [x, y, r = 0] = P(i), [px, py] = P(i - 1), [nx, ny] = P(i + 1);
    if (r > 0) {
      const d1 = Math.hypot(px - x, py - y), d2 = Math.hypot(nx - x, ny - y), k1 = Math.min(r, d1 / 2) / d1, k2 = Math.min(r, d2 / 2) / d2;
      const ax = x + (px - x) * k1, ay = y + (py - y) * k1, bx = x + (nx - x) * k2, by = y + (ny - y) * k2;
      i ? s.lineTo(ax, ay) : s.moveTo(ax, ay); s.quadraticCurveTo(x, y, bx, by);
    } else i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath(); return s;
}

// дробим треугольники, пока рёбра не станут короче L (по рёбрам, поэтому без щелей) — чтобы кузов гнулся плавно
function subdivide(g, L) {
  const p = g.attributes.position; let tris = [];
  for (let i = 0; i < p.count; i += 3) tris.push([0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]));
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  for (let pass = 0; pass < 8; pass++) {
    const out = []; let any = false;
    for (const [a, b, c] of tris) {
      const e0 = d(a, b) > L, e1 = d(b, c) > L, e2 = d(c, a) > L, n = e0 + e1 + e2;
      if (!n) { out.push([a, b, c]); continue; }
      any = true; const ab = m(a, b), bc = m(b, c), ca = m(c, a);
      if (n === 3) out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      else if (n === 1) { if (e0) out.push([a, ab, c], [ab, b, c]); else if (e1) out.push([a, b, bc], [a, bc, c]); else out.push([a, b, ca], [ca, b, c]); }
      else if (!e2) out.push([ab, b, bc], [a, ab, bc], [a, bc, c]);
      else if (!e0) out.push([bc, c, ca], [a, b, bc], [a, bc, ca]);
      else out.push([ca, a, ab], [ab, b, c], [ab, c, ca]);
    }
    tris = out; if (!any) break;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(2), 3)); return o;
}

export function makeKit(M) {
  const car = new THREE.Group();
  let HW = () => 0.9, A = { axles: [], cy: 0.5, R: 0.6, a: 0.2 }, TILT = 0, BELT = 9;
  const add = (m) => { m.castShadow = true; m.receiveShadow = true; car.add(m); return m; };
  const box = (l, h, w, mat, x, y, z, r = 0.05) => { const m = new THREE.Mesh(new RoundedBoxGeometry(l, h, w, 5, Math.min(r, l / 2 - 0.001, h / 2 - 0.001, w / 2 - 0.001)), mat); m.position.set(x, y, z); return add(m); };
  const tube = (a, b, r, mat = M.cage) => {
    const Av = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(Av);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), mat);
    m.position.copy(Av).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); add(m);
    for (const p of [Av, B]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); s.position.copy(p); add(s); }
  };
  const path = (pts, r, mat) => { for (let i = 0; i < pts.length - 1; i++) tube(pts[i], pts[i + 1], r, mat); };
  const cyl = (r, len, mat, x, y, z, axis = 'z', seg = 28) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
    if (axis === 'z') m.rotation.x = Math.PI / 2; if (axis === 'x') m.rotation.z = Math.PI / 2; m.position.set(x, y, z); return add(m);
  };

  // ЦЕЛЬНЫЙ КУЗОВ. top — силуэт сбоку от переднего нижнего угла через верх к заднему нижнему: [[x, y, радиус], ...].
  // bevel — скругление рёбер между бортом и капотом/крышей (больше = «дутый» кузов), tuckH — высота, на которой низ борта подвёрнут.
  // В днище вырезаются колёсные арки; выше линии belt борта сужаются к крыше (tumble); нос и корма скругляются в плане.
  const shell = ({ top, y0, axles, cy = 0.5, archR = 0.6, W = 1.84, belt = 1.3, roof = 2.0, tumble = 0.08, nose = 0.06, tail = 0.03, tuck = 0, tuckH = 0.4, soft = 1, mat, bevel = 0.055, bevelSeg = 4 }) => {
    const xf = top[0][0], xr = top[top.length - 1][0], xc = (xf + xr) / 2, hl = (xf - xr) / 2, a = Math.asin(Math.min(0.95, (y0 - cy) / archR));
    const s = new THREE.Shape(); s.moveTo(xr, y0);
    for (const ax of [...axles].sort((p, q) => p - q)) { s.lineTo(ax - archR * Math.cos(a), y0); s.absarc(ax, cy, archR, Math.PI - a, a, true); }
    s.lineTo(xf, y0);
    for (let i = 1; i < top.length - 1; i++) {
      const [x, y, r = 0] = top[i], [px, py] = top[i - 1], [nx, ny] = top[i + 1];
      if (r > 0) {
        const d1 = Math.hypot(px - x, py - y), d2 = Math.hypot(nx - x, ny - y), k1 = Math.min(r, d1 / 2) / d1, k2 = Math.min(r, d2 / 2) / d2;
        s.lineTo(x + (px - x) * k1, y + (py - y) * k1); s.quadraticCurveTo(x, y, x + (nx - x) * k2, y + (ny - y) * k2);
      } else s.lineTo(x, y);
    }
    s.closePath();
    let g = new THREE.ExtrudeGeometry(s, { depth: W - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: bevelSeg, curveSegments: 22 });
    g.translate(0, 0, -(W / 2 - bevel)); g = subdivide(g, 0.17);
    HW = (x, y) => {
      const t = Math.pow(Math.min(1, Math.max(0, (y - belt) / (roof - belt))), soft), u = (x - xc) / hl, k = Math.min(1, Math.max(0, (y0 + tuckH - y) / tuckH)); // soft > 1 — борт уходит в крышу по дуге
      return (W / 2) * (1 - tumble * t) * (1 - tuck * k * k) * (1 - nose * Math.pow(Math.max(0, u), 4) - tail * Math.pow(Math.max(0, -u), 4)); // tuck — низ борта чуть подвёрнут внутрь
    };
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, (p.getZ(i) / (W / 2)) * HW(p.getX(i), p.getY(i)));
    g = toCreasedNormals(g, 0.6);
    A = { axles, cy, R: archR, a }; BELT = belt; TILT = Math.atan(((W / 2) * tumble) / (roof - belt));
    add(new THREE.Mesh(g, mat));
    return HW;
  };
  const hw = (x, y) => HW(x, y);

  // плоская деталь на борту по форме кузова: точки сбоку [[x, y, радиус], ...]; s = 1 правый борт, -1 левый
  const panel = (pts, mat, s, eps = 0.006) => {
    // треугольники дробим до мелких, чтобы длинная деталь ложилась по изгибу кузова, а не проваливалась в него
    const src = new THREE.ShapeGeometry(roundedShape(pts), 8).toNonIndexed().attributes.position;
    let tris = []; for (let i = 0; i < src.count; i += 3) tris.push([[src.getX(i), src.getY(i)], [src.getX(i + 1), src.getY(i + 1)], [src.getX(i + 2), src.getY(i + 2)]]);
    for (let pass = 0; pass < 9; pass++) {
      const out = []; let split = false;
      for (const t of tris) {
        let k = 0, best = 0; for (let e = 0; e < 3; e++) { const d = Math.hypot(t[e][0] - t[(e + 1) % 3][0], t[e][1] - t[(e + 1) % 3][1]); if (d > best) { best = d; k = e; } }
        if (best > 0.24) { const p0 = t[k], p1 = t[(k + 1) % 3], p2 = t[(k + 2) % 3], mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; out.push([p0, mid, p2], [mid, p1, p2]); split = true; } else out.push(t);
      }
      tris = out; if (!split) break;
    }
    const v = []; for (const t of tris) for (const [x, y] of (s < 0 ? [t[0], t[2], t[1]] : t)) v.push(x, y, s * (HW(x, y) + eps)); // на левом борту обход обратный, чтобы деталь смотрела наружу
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; car.add(m); return m;
  };
  const grow = (pts, d) => { const cx = pts.reduce((q, v) => q + v[0], 0) / pts.length, cyy = pts.reduce((q, v) => q + v[1], 0) / pts.length; return pts.map(([x, y, r = 0]) => { const l = Math.hypot(x - cx, y - cyy) || 1; return [x + ((x - cx) / l) * d, y + ((y - cyy) / l) * d, r ? r + d : 0]; }); };
  // боковое окно в чёрной рамке
  const win = (pts, s, glass = M.glass) => { panel(grow(pts, 0.04), M.trim, s, 0.004); return panel(pts, glass, s, 0.009); };
  // тонкая линия стыка (двери, панели) на борту
  const seam = (x0, y0, x1, y1, s, w = 0.011) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = (-dy / l) * w, ny = (dx / l) * w; return panel([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], M.gap, s, 0.005); };
  // стекло на наклонной плоскости между двумя точками силуэта (лобовое; rear = true — заднее); k — доля ширины
  const slopeGlass = (p1, p2, k = 0.86, rear = false, glass = M.glass) => {
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy), nx = ((rear ? -dy : dy) / l), ny = ((rear ? dx : -dx) / l);
    const quad = (kk, ext, eps, mat) => {
      const ex = (dx / l) * ext, ey = (dy / l) * ext, b = [p1[0] - ex, p1[1] - ey], t = [p2[0] + ex, p2[1] + ey], wb = HW(b[0], b[1]) * kk, wt = HW(t[0], t[1]) * kk;
      const v = [[b[0], b[1], -wb], [b[0], b[1], wb], [t[0], t[1], wt], [t[0], t[1], -wt]].map(([x, y, z]) => [x + nx * eps, y + ny * eps, z]).flat();
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); car.add(m); return m;
    };
    quad(k + 0.05, 0.035, 0.004, M.trim); return quad(k, 0, 0.01, glass);
  };
  // стекло отдельной пластиной (для открытых машин с рамкой)
  const slab = (p1, p2, width, mat, thick = 0.04, out = 0.03) => {
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy), a = Math.atan2(-dx, dy);
    const m = new THREE.Mesh(new RoundedBoxGeometry(thick, len, width, 3, 0.012), mat);
    m.position.set((p1[0] + p2[0]) / 2 + Math.cos(a) * out, (p1[1] + p2[1]) / 2 + Math.sin(a) * out, 0); m.rotation.z = a; return add(m);
  };
  // надпись или рисунок: draw(ctx, w, h) на прозрачном canvas; side: 1 правый борт, -1 левый (z считается сам), 'f' перед, 'b' зад (тогда x — координата плоскости)
  const decal = (draw, w, h, x, y, side = 1, zOrX, px = 256) => {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.max(8, Math.round((px * h) / w)); draw(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -3 }));
    if (side === 'f') { m.position.set(x, y, zOrX || 0); m.rotation.y = Math.PI / 2; }
    else if (side === 'b') { m.position.set(x, y, zOrX || 0); m.rotation.y = -Math.PI / 2; }
    else { m.position.set(x, y, side * (HW(x, y) + 0.013)); m.rotation.order = 'YXZ'; if (side < 0) m.rotation.y = Math.PI; if (y > BELT) m.rotation.x = -TILT; }
    car.add(m); return m;
  };
  const text = (str, color, font = 'italic 900 100px Arial') => (g, w, h) => {
    g.font = font; const mw = g.measureText(str).width, sc = Math.min((w * 0.94) / mw, (h * 0.86) / 100);
    g.font = font.replace('100px', Math.floor(100 * sc) + 'px'); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, w / 2, h / 2 + h * 0.03);
  };
  // номерной знак: face 'f' | 'b', x — плоскость, на которой он висит
  const plate = (str, face, x, y, z = 0) => {
    const d = face === 'f' ? 1 : -1; box(0.025, 0.17, 0.54, M.white, x + d * 0.012, y, z, 0.01);
    decal((g, w, h) => { g.strokeStyle = '#1b3a8a'; g.lineWidth = h * 0.08; g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); text(str, '#15181d', '900 100px Arial')(g, w, h); }, 0.52, 0.16, x + d * 0.027, y, face, z);
  };
  const roundLight = (x, y, z, r = 0.12, d = 1) => {
    cyl(r * 1.12, 0.05, M.trim, x - d * 0.01, y, z, 'x'); cyl(r, 0.05, M.lamp, x + d * 0.012, y, z, 'x');
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, r * 0.13, 10, 30), M.chrome)); ring.rotation.y = Math.PI / 2; ring.position.set(x + d * 0.035, y, z);
  };
  const mirror = (x, y, s, mat = M.plastic) => { const z = HW(x, y); box(0.05, 0.04, 0.16, M.plastic, x, y, s * (z + 0.06), 0.015); box(0.09, 0.17, 0.2, mat, x - 0.01, y + 0.02, s * (z + 0.2), 0.035); box(0.012, 0.12, 0.15, M.chrome, x - 0.058, y + 0.02, s * (z + 0.2), 0.004); };
  const handle = (x, y, s, mat = M.plastic) => box(0.17, 0.045, 0.035, mat, x, y, s * (HW(x, y) + 0.012), 0.014);

  // КОЛЕСО. style: 'steel' — штамповка с отверстиями, 'spoke' — литой диск с 5 спицами
  const tireGeo = new THREE.LatheGeometry([[0.28, -0.17], [0.36, -0.185], [0.44, -0.185], [0.485, -0.15], [0.5, -0.08], [0.5, 0.08], [0.485, 0.15], [0.44, 0.185], [0.36, 0.185], [0.28, 0.17]].map(([r, y]) => new THREE.Vector2(r, y)), 56);
  const lugGeo = new RoundedBoxGeometry(0.05, 0.028, 0.16, 2, 0.01), sideLug = new RoundedBoxGeometry(0.035, 0.05, 0.03, 1, 0.008);
  const wheel = (r = 0.5, { rim = M.rim, lugs = true, style = 'steel' } = {}) => {
    const g = new THREE.Group(), W2 = (geo, mat, f) => { const m = new THREE.Mesh(geo, mat); f && f(m); g.add(m); return m; };
    W2(tireGeo, M.tire, (m) => { m.rotation.x = Math.PI / 2; });
    if (lugs) for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      W2(lugGeo, M.tire, (m) => { m.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, i % 2 ? 0.085 : -0.085); m.rotation.z = a + Math.PI / 2; });
      if (i % 2 === 0) for (const s of [-1, 1]) W2(sideLug, M.tire, (m) => { m.position.set(Math.cos(a) * 0.475, Math.sin(a) * 0.475, s * 0.17); m.rotation.z = a + Math.PI / 2; });
    }
    W2(new THREE.CylinderGeometry(0.29, 0.29, 0.36, 40, 1, true), rim, (m) => { m.rotation.x = Math.PI / 2; m.material = rim; });
    for (const s of [-1, 1]) {
      W2(new THREE.TorusGeometry(0.283, 0.02, 10, 40), rim, (m) => { m.position.z = s * 0.178; });
      if (style === 'spoke') {
        W2(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 36), M.hole, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.07; });
        W2(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 30), M.grey, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.085; });
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; W2(new RoundedBoxGeometry(0.22, 0.075, 0.05, 2, 0.02), rim, (m) => { m.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, s * 0.135); m.rotation.z = a; }); }
        W2(new THREE.CylinderGeometry(0.085, 0.095, 0.07, 24), rim, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.15; });
      } else {
        W2(new THREE.CylinderGeometry(0.275, 0.275, 0.03, 36), rim, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.125; });
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; W2(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 16), M.hole, (m) => { m.rotation.x = Math.PI / 2; m.position.set(Math.cos(a) * 0.185, Math.sin(a) * 0.185, s * 0.133); }); }
        W2(new THREE.CylinderGeometry(0.105, 0.115, 0.05, 24), rim, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.15; });
        W2(new THREE.CylinderGeometry(0.05, 0.055, 0.04, 20), M.plastic, (m) => { m.rotation.x = Math.PI / 2; m.position.z = s * 0.185; });
      }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; W2(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 8), M.chrome, (m) => { m.rotation.x = Math.PI / 2; m.position.set(Math.cos(a) * 0.082, Math.sin(a) * 0.082, s * 0.172); }); }
    }
    g.scale.setScalar(r / 0.5); g.userData.wheel = true;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  };
  // колёса в арках + чёрные подкрылки + (по желанию) накладки на арки
  const wheels = ({ r = 0.5, rim = M.rim, lugs = true, style = 'steel', proud = 0.03, flare = 0.1, flareOut = 0.08, flareMat = M.plastic } = {}) => {
    const { axles, cy, R, a } = A, liner = new THREE.CylinderGeometry(R - 0.006, R - 0.006, 1, 36, 1, true, Math.PI / 2 + a, Math.PI - 2 * a);
    for (const ax of axles) {
      const half = HW(ax, cy + R * 0.6);
      const ln = new THREE.Mesh(liner, M.hole); ln.rotation.x = Math.PI / 2; ln.scale.y = half * 2 - 0.02; ln.position.set(ax, cy, 0); car.add(ln);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, half * 2 - 0.84, 30, 1, false, Math.PI / 2 + a, Math.PI - 2 * a), M.hole); core.rotation.x = Math.PI / 2; core.position.set(ax, cy, 0); car.add(core);
      tube([ax, r, -half + 0.3], [ax, r, half - 0.3], 0.06, M.plastic);
      for (const s of [-1, 1]) {
        const w = wheel(r, { rim, lugs, style }); w.position.set(ax, r, s * (half - 0.185 * (r / 0.5) + proud)); w.userData.front = ax > 0; car.add(w);
        if (flare) {
          const sh = new THREE.Shape(); sh.absarc(0, 0, R + flare, a, Math.PI - a, false); sh.absarc(0, 0, R - 0.004, Math.PI - a, a, true); sh.closePath();
          const fm = add(new THREE.Mesh(toCreasedNormals(new THREE.ExtrudeGeometry(sh, { depth: flareOut + 0.04, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 2, curveSegments: 22 }), 0.6), flareMat));
          fm.position.set(ax, cy, s > 0 ? half - 0.04 : -(half + flareOut));
        }
      }
    }
  };
  return { car, add, box, tube, path, cyl, shell, hw, panel, win, seam, slopeGlass, slab, decal, text, plate, roundLight, mirror, handle, wheel, wheels };
}
