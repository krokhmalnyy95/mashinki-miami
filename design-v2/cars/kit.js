// Общий набор для машинок: материалы и детали (кузовные коробки, трубы, колёса, арки, надписи).
// Оси: X — вперёд, Y — вверх, Z — вправо. Колесо радиусом 0.5 ≈ настоящий внедорожник.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function mats() {
  const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, ...o });
  return {
    paintOf: paint,
    paint: paint(0xd9cfa4),
    black: new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.55, metalness: 0.1 }),
    cage: new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, roughness: 0.45, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x25262a, roughness: 0.88, side: THREE.DoubleSide }),
    rim: new THREE.MeshStandardMaterial({ color: 0x4a4e55, roughness: 0.32, metalness: 0.8 }),
    rimLight: new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.25, metalness: 0.9 }),
    hole: new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x4a6278, roughness: 0.04, metalness: 1.0, clearcoat: 1 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffe9a8, emissiveIntensity: 0.9, roughness: 0.2 }),
    red: new THREE.MeshStandardMaterial({ color: 0xd4202a, emissive: 0x7a0a10, emissiveIntensity: 0.6, roughness: 0.3 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xff9a1f, emissive: 0x7a3a00, emissiveIntensity: 0.4, roughness: 0.3 }),
    seam: new THREE.MeshStandardMaterial({ color: 0x8f896f, roughness: 0.8 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.15, metalness: 1 }),
    grey: new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.5, metalness: 0.3 }),
    white: paint(0xf4f4f1),
  };
}

export function makeKit(M) {
  const car = new THREE.Group();
  const add = (m) => { m.castShadow = true; m.receiveShadow = true; car.add(m); return m; };
  // коробка со скруглёнными рёбрами: длина (X), высота (Y), ширина (Z)
  const box = (l, h, w, mat, x, y, z, r = 0.05) => { const m = new THREE.Mesh(new RoundedBoxGeometry(l, h, w, 5, r), mat); m.position.set(x, y, z); return add(m); };
  const tube = (a, b, r, mat = M.cage) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), mat);
    m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); add(m);
    for (const p of [A, B]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); s.position.copy(p); add(s); }
  };
  const path = (pts, r, mat) => { for (let i = 0; i < pts.length - 1; i++) tube(pts[i], pts[i + 1], r, mat); };
  // цилиндр вдоль оси 'x' | 'y' | 'z'
  const cyl = (r, len, mat, x, y, z, axis = 'z', seg = 28) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
    if (axis === 'z') m.rotation.x = Math.PI / 2; if (axis === 'x') m.rotation.z = Math.PI / 2; m.position.set(x, y, z); return add(m);
  };
  // боковой профиль [[x,y],...] вытянутый по ширине — для кабин с наклонным стеклом
  const profile = (pts, width, mat, bevel = 0.05) => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    const m = new THREE.Mesh(g, mat); m.position.z = -(width / 2 - bevel); return add(m);
  };
  // наклонная плоская панель (стекло) между двумя точками профиля
  const slab = (p1, p2, width, mat, thick = 0.04, out = 0.03) => {
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy), a = Math.atan2(-dx, dy);
    const m = new THREE.Mesh(new RoundedBoxGeometry(thick, len, width, 3, 0.012), mat);
    m.position.set((p1[0] + p2[0]) / 2 + Math.cos(a) * out, (p1[1] + p2[1]) / 2 + Math.sin(a) * out, 0); m.rotation.z = a; return add(m);
  };
  // надпись или рисунок: draw(ctx, w, h) рисует на прозрачном canvas; side: 1 — правый борт, -1 — левый, 'f' — перед, 'b' — зад
  const decal = (draw, w, h, x, y, z, side = 1, px = 256) => {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, y, z); if (side === 'f') m.rotation.y = Math.PI / 2; else if (side === 'b') m.rotation.y = -Math.PI / 2; else if (side < 0) m.rotation.y = Math.PI; car.add(m); return m;
  };
  const text = (str, color, font = 'italic 900 100px Arial') => (g, w, h) => {
    g.font = font; const mw = g.measureText(str).width, s = Math.min((w * 0.94) / mw, (h * 0.86) / 100);
    g.font = font.replace('100px', Math.floor(100 * s) + 'px'); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, w / 2, h / 2);
  };
  // колесо: r — радius, rim — материал диска
  const tireGeo = new THREE.LatheGeometry([[0.27, -0.18], [0.43, -0.19], [0.49, -0.14], [0.5, -0.06], [0.5, 0.06], [0.49, 0.14], [0.43, 0.19], [0.27, 0.18]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const lugGeo = new RoundedBoxGeometry(0.05, 0.028, 0.17, 2, 0.01);
  const wheel = (r = 0.5, rim = M.rim, lugs = true) => {
    const g = new THREE.Group();
    const t = new THREE.Mesh(tireGeo, M.tire); t.rotation.x = Math.PI / 2; g.add(t);
    if (lugs) for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, l = new THREE.Mesh(lugGeo, M.tire); l.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, i % 2 ? 0.085 : -0.085); l.rotation.z = a + Math.PI / 2; g.add(l); }
    const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.3, 36), rim); rm.rotation.x = Math.PI / 2; g.add(rm);
    for (const s of [-1, 1]) {
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 10, 36), rim); lip.position.z = s * 0.15; g.add(lip);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, h = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), M.hole); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, s * 0.152); g.add(h); }
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 20), M.black); cap.rotation.x = Math.PI / 2; cap.position.z = s * 0.165; g.add(cap);
    }
    g.scale.setScalar(r / 0.5); g.userData.wheel = true;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  };
  // колёса по осям + чёрные арки над ними
  const wheels = (axles, { r = 0.5, z = 0.9, rim = M.rim, lugs = true, flare = true, flareMat = M.black } = {}) => {
    for (const ax of axles) for (const s of [-1, 1]) {
      const w = wheel(r, rim, lugs); w.position.set(ax, r, s * z); w.userData.front = ax > 0; car.add(w);
      const well = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.26, 40, 1, false, Math.PI / 2, Math.PI), M.hole); well.rotation.x = Math.PI / 2; well.position.set(ax, r + 0.02, s * z); add(well);
      if (flare) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.14, r + 0.14, 0.24, 40, 1, false, Math.PI / 2, Math.PI), flareMat); fl.rotation.x = Math.PI / 2; fl.position.set(ax, r + 0.02, s * (z + 0.03)); add(fl); }
    }
  };
  return { car, add, box, tube, path, cyl, profile, slab, decal, text, wheel, wheels };
}
