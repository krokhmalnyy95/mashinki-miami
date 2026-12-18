// «Мама» — мамин большой тёмный кроссовер Audi Q7 (2010–2015): длинная дугообразная крыша, высокий тупой нос
// с большой решёткой-трапецией, раскосые фары с полосками огней, узкие тёмные окна, литые диски, рейлинги. Без логотипов.
import * as THREE from 'three';
import { mats, makeKit } from './kit.js';

export function buildMama(M = mats()) {
  const K = makeKit(M), { car, box, tube, cyl, decal } = K;
  const P = M.paintOf(0x2f2927, { metalness: 0.35, roughness: 0.2 }), rim = M.rim.clone(); rim.color.set(0x60646b);
  const G = M.glass.clone(); G.color.set(0x161b21);          // тонированные стёкла
  const lens = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, emissive: 0xdfe8f2, emissiveIntensity: 0.45, roughness: 0.1, metalness: 0.3, side: THREE.DoubleSide });
  K.shell({ top: [[2.7, 0.42], [2.8, 0.56, 0.14], [2.8, 1.07, 0.24], [2.56, 1.18, 0.3], [1.76, 1.28, 0.4], [1.04, 1.34, 0.16], [0.1, 1.94, 0.5], [-0.55, 2.0, 0.7], [-1.95, 1.9, 0.4], [-2.5, 1.44, 0.34], [-2.8, 1.2, 0.24], [-2.84, 0.62, 0.18], [-2.72, 0.42]],
    y0: 0.42, axles: [-1.65, 1.65], cy: 0.47, archR: 0.54, W: 2.08, belt: 1.2, roof: 1.98, tumble: 0.22, soft: 1.7, nose: 0.3, tail: 0.2, tuck: 0.1, tuckH: 0.7, bevel: 0.13, bevelSeg: 7, mat: P });
  const GW = M.glass.clone(); GW.color.set(0x38485a);
  K.slopeGlass([0.98, 1.38], [0.17, 1.9], 0.9, false, GW);   // лобовое и заднее
  K.slopeGlass([-2.47, 1.47], [-2.01, 1.85], 0.86, true, G);
  for (const s of [-1, 1]) {
    K.win([[0.92, 1.4, 0.03], [0.22, 1.85, 0.14], [-0.25, 1.89, 0.04], [-0.25, 1.41, 0.03]], s, G);       // окна: узкие, верх по дуге крыши
    K.win([[-0.35, 1.41, 0.03], [-0.35, 1.89, 0.04], [-1.27, 1.86, 0.04], [-1.27, 1.43, 0.03]], s, G);
    K.win([[-1.37, 1.43, 0.03], [-1.37, 1.855, 0.04], [-1.92, 1.8, 0.1], [-2.32, 1.5, 0.08], [-2.16, 1.45, 0.04]], s, G);
    K.panel([[1.0, 1.343], [1.0, 1.365], [-2.2, 1.4], [-2.2, 1.378]], M.chrome, s, 0.011);                 // хром под окнами
    K.seam(1.04, 0.52, 1.04, 1.34, s); K.seam(-0.3, 0.52, -0.3, 1.35, s); K.seam(-1.32, 1.0, -1.32, 1.37, s); K.seam(-1.1, 0.52, 1.02, 0.52, s);
    K.handle(-0.08, 1.2, s, M.chrome); K.handle(-1.08, 1.21, s, M.chrome); K.mirror(0.92, 1.42, s, P);
    K.panel([[1.1, 0.42], [1.1, 0.5], [-1.1, 0.5], [-1.1, 0.42]], M.trim, s, 0.007);                      // тёмный порог
    K.panel([[2.55, 0.98], [2.56, 1.06], [2.3, 1.14], [2.24, 1.11], [2.38, 1.03]], lens, s, 0.008);        // фара заходит на крыло
    box(0.3, 0.17, 0.52, M.red, -2.73, 1.24, s * 0.48, 0.08);    // широкие фонари
    box(0.04, 0.05, 0.56, M.red, -2.845, 0.74, s * 0.56, 0.015);
    cyl(0.085, 0.14, M.chrome, -2.8, 0.5, s * 0.6, 'x', 20); cyl(0.065, 0.15, M.hole, -2.81, 0.5, s * 0.6, 'x', 16); // выхлоп
    tube([0.0, 2.015, s * 0.74], [-1.88, 1.95, s * 0.74], 0.028, M.chrome);  // рейлинги
  }
  // Лицо машины одной картинкой: решётка-трапеция в рамке с номером, раскосые фары с «глазами» и полосками огней, нижние воздухозаборники.
  const face = decal((g, w, h) => {
    const cx = w / 2, gt = h * 0.04, gb = h * 0.94, tw = w * 0.245, bw = w * 0.2, ch = h * 0.13;
    g.beginPath(); g.moveTo(cx - tw + ch * 0.6, gt); g.lineTo(cx + tw - ch * 0.6, gt); g.lineTo(cx + tw, gt + ch); g.lineTo(cx + bw, gb - ch * 0.5); g.lineTo(cx + bw - ch * 0.5, gb); g.lineTo(cx - bw + ch * 0.5, gb); g.lineTo(cx - bw, gb - ch * 0.5); g.lineTo(cx - tw, gt + ch); g.closePath();
    g.fillStyle = '#09090b'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#26272b'; for (let y = gt; y < gb; y += h * 0.075) g.fillRect(0, y, w, h * 0.022);
    g.fillStyle = '#17181b'; for (let x = cx - tw; x < cx + tw; x += w * 0.018) g.fillRect(x, 0, w * 0.004, h);
    g.restore(); g.lineWidth = h * 0.04; g.strokeStyle = '#8f949b'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#f4f4f1'; g.fillRect(cx - w * 0.115, h * 0.44, w * 0.23, h * 0.24); g.lineWidth = h * 0.012; g.strokeStyle = '#1b3a8a'; g.strokeRect(cx - w * 0.108, h * 0.455, w * 0.216, h * 0.21);
    g.fillStyle = '#15181d'; g.font = `900 ${Math.floor(h * 0.17)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('МАМА', cx, h * 0.57);
    for (const sx of [-1, 1]) {
      const X = (f) => cx + sx * w * f;
      g.beginPath(); g.moveTo(X(0.262), h * 0.33); g.lineTo(X(0.275), h * 0.1); g.lineTo(X(0.495), h * 0.03); g.lineTo(X(0.497), h * 0.37); g.closePath();   // фара
      const gr = g.createLinearGradient(0, 0, 0, h * 0.37); gr.addColorStop(0, '#f2f6fa'); gr.addColorStop(1, '#b3bdc9'); g.fillStyle = gr; g.fill(); g.lineWidth = h * 0.014; g.strokeStyle = '#141518'; g.stroke();
      for (const [f, r] of [[0.335, 0.085], [0.425, 0.08]]) { g.beginPath(); g.arc(X(f), h * 0.19, h * r, 0, 7); g.fillStyle = '#1b2027'; g.fill(); g.lineWidth = h * 0.016; g.strokeStyle = '#f7f9fb'; g.stroke(); g.beginPath(); g.arc(X(f), h * 0.19, h * r * 0.4, 0, 7); g.fillStyle = '#dfe9f5'; g.fill(); }
      g.beginPath(); g.moveTo(X(0.268), h * 0.315); g.lineTo(X(0.492), h * 0.345); g.lineWidth = h * 0.035; g.strokeStyle = '#ffffff'; g.shadowColor = '#ffffff'; g.shadowBlur = h * 0.05; g.stroke(); g.shadowBlur = 0; // ходовые огни
      g.beginPath(); g.moveTo(X(0.255), h * 0.6); g.lineTo(X(0.475), h * 0.56); g.lineTo(X(0.47), h * 0.9); g.lineTo(X(0.24), h * 0.92); g.closePath(); g.fillStyle = '#09090b'; g.fill();  // воздухозаборник
      g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X(0.275 + i * 0.022), h * (0.655 - i * 0.004), h * 0.018, 0, 7); g.fill(); }
      g.beginPath(); g.arc(X(0.42), h * 0.8, h * 0.05, 0, 7); g.fillStyle = '#cfd6de'; g.fill();
    }
  }, 1.72, 0.62, 2.815, 0.78, 'f', 0, 1024);
  { // лицо огибает скруглённый нос: края картинки с фарами уходят назад вместе с крыльями
    const g = new THREE.PlaneGeometry(1.72, 0.62, 48, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.abs(p.getX(i)); p.setZ(i, 0.012 - 0.36 * Math.pow(Math.max(0, a - 0.56) / 0.3, 2.4)); }
    g.computeVertexNormals(); face.geometry = g; }
  face.material.emissive.set(0xffffff); face.material.emissiveMap = face.material.map; face.material.emissiveIntensity = 0.3;
  box(0.1, 0.08, 1.5, M.trim, 2.73, 0.45, 0, 0.03);          // нижняя юбка
  box(0.2, 0.16, 1.76, M.trim, -2.77, 0.5, 0, 0.06);         // задний низ
  box(0.03, 0.024, 1.4, M.chrome, -2.85, 0.9, 0, 0.008);
  box(0.36, 0.04, 1.5, P, -2.06, 1.895, 0, 0.018);           // спойлер над задним стеклом
  box(0.05, 0.03, 0.5, M.red, -2.24, 1.885, 0, 0.01);
  tube([-1.7, 1.94, 0], [-1.86, 2.09, 0], 0.008, M.trim);    // антенна
  K.plate('МАМА', 'b', -2.825, 1.04);
  K.wheels({ r: 0.47, rim, lugs: false, style: 'spoke', flare: 0, proud: -0.02 });
  return car;
}
