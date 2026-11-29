// ===== مدينة ترتيب: حارة نجدية (بيوت طين، سوق، قصر، بئر، سور وبوابة) =====
// كل شي يتبني بالكود ويندمج حسب الخامة (رسمات قليلة للجوال). التصادم: W.boxes (مستطيلات) + W.colliders (دواير).
import * as T from './vendor/three.module.min.js';

export const CITY_H = 46;                 // نص طول المدينة (السور)
export const GATE = { x: 0, z: CITY_H - 2.4 };   // البوابة الجنوبية: ترجّعك للساحة
// دكاكين السوق (٢٤): x, z, الوجه (s=1 يطالع +z), والرقم — نفس ترتيب البناء تحت
export const SHOPS = (() => { const L = []; let i = 0; for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const x = side * (16.5 + k * 4.5); L.push({ i: i++, x, z: -6.4, s: 1 }, { i: i++, x, z: 6.4, s: -1 }); } return L; })();

function rnd(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- دمج القطع حسب الخامة ----------
class Batch {
  constructor() { this.m = new Map(); this.M = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); }
  add(geo, mat, x, y, z, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    this.M.compose(new T.Vector3(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1)); g.applyMatrix4(this.M);
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g);
  }
  flush(sc, shadow = true) {
    for (const [mat, list] of this.m) {
      let n = 0; for (const g of list) n += g.attributes.position.count;
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
      for (const g of list) { const a = g.attributes; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); if (a.uv) U.set(a.uv.array, o * 2); o += a.position.count; g.dispose(); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2));
      geo.computeBoundingSphere(); const me = new T.Mesh(geo, mat); me.castShadow = shadow && !mat.transparent; me.receiveShadow = true; sc.add(me);
    }
    this.m.clear();
  }
}
// صندوق بإحداثيات خامة على قد مقاسه (عشان طين الجدار ما ينمط)
function box(w, h, d, tile = 2.2) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * S[f][0] / tile, uv.getY(k) * S[f][1] / tile); }
  return g;
}

// ---------- خامات مرسومة ----------
function tex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; } return t; }
function mudTex(base, dark, light) {
  return tex(256, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(7);
    for (let i = 0; i < 26; i++) { x.fillStyle = r() < .5 ? dark : light; x.globalAlpha = .18 + r() * .2; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 34, 6 + r() * 18, r() * 3, 0, 7); x.fill(); }
    x.globalAlpha = .55; for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? dark : light; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1); }
    x.strokeStyle = dark; x.globalAlpha = .35; x.lineWidth = 1.2; for (let i = 0; i < 70; i++) { const a = r() * w, b = r() * h, l = 3 + r() * 6, t = r() * 3; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); x.stroke(); } // تبن
    x.globalAlpha = 1;
  }, true);
}
const DOORC = [['#2f6fa8', '#e8b23a', '#c8402e'], ['#2a8a5a', '#f2d36b', '#d94a3a'], ['#b8402e', '#f4e3b0', '#2f6fa8'], ['#7a4a2a', '#e8c06a', '#2a8a5a']];
function doorTex(i) {
  const [a, b, c] = DOORC[i % DOORC.length];
  return tex(128, 224, (x, w, h) => {
    x.fillStyle = '#5a3418'; x.fillRect(0, 0, w, h); x.fillStyle = a; x.fillRect(8, 8, w - 16, h - 16);
    // نقوش نجدية: مثلثات ومعينات وخطوط
    const tri = (y, up, col) => { x.fillStyle = col; for (let k = 12; k < w - 12; k += 14) { x.beginPath(); x.moveTo(k, y); x.lineTo(k + 7, y + (up ? -10 : 10)); x.lineTo(k + 14, y); x.fill(); } };
    x.fillStyle = b; x.fillRect(8, 30, w - 16, 6); x.fillRect(8, h - 38, w - 16, 6); tri(30, true, c); tri(h - 32, false, c);
    for (let r2 = 0; r2 < 3; r2++) { const cy = 70 + r2 * 46; x.fillStyle = b; x.beginPath(); x.moveTo(w / 2, cy - 18); x.lineTo(w / 2 + 22, cy); x.lineTo(w / 2, cy + 18); x.lineTo(w / 2 - 22, cy); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(w / 2, cy, 7, 0, 7); x.fill(); }
    x.fillStyle = '#16130f'; x.fillRect(w / 2 - 1, 8, 2, h - 16); x.fillStyle = '#d9b26a'; x.beginPath(); x.arc(w / 2 + 10, h / 2 + 8, 4, 0, 7); x.fill();
  });
}
const winTex = (lit) => tex(64, 64, (x, w, h) => { x.fillStyle = '#5a3418'; x.fillRect(0, 0, w, h); x.fillStyle = lit ? '#ffd27a' : '#2a1a10'; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = '#5a3418'; x.fillRect(w / 2 - 3, 8, 6, h - 16); for (let i = 16; i < h - 8; i += 12) x.fillRect(8, i, w - 16, 3); });
const stripTex = () => tex(256, 32, (x, w, h) => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9cbb0'; for (let i = 0; i < w; i += 16) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + 8, 6); x.lineTo(i + 16, h); x.fill(); } }, true);
const AWN = [['#8a1c1c', '#f2ead8'], ['#1f6a8a', '#f2ead8'], ['#2a7a4a', '#ffd27a'], ['#c8642e', '#f2ead8'], ['#5a2a6a', '#ffd27a']];
const awnTex = i => tex(64, 128, (x, w, h) => { const [a, b] = AWN[i % AWN.length]; for (let k = 0; k < w; k += 16) { x.fillStyle = (k / 16) % 2 ? a : b; x.fillRect(k, 0, 16, h); } x.fillStyle = '#16130f'; x.fillRect(0, h - 10, w, 10); });
const groundTex = () => tex(512, 512, (x, w, h) => { x.fillStyle = '#d8b88a'; x.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 5000; i++) { x.fillStyle = r() < .5 ? '#c9a676' : '#e6cda4'; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 40; i++) { x.fillStyle = '#b99566'; x.globalAlpha = .35; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 6, 0, 7); x.fill(); } x.globalAlpha = 1; }, true);
const pavTex = () => tex(512, 512, (x, w, h) => { x.fillStyle = '#cdb38c'; x.fillRect(0, 0, w, h); const r = rnd(11); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = (j % 2) * 16; x.fillStyle = ['#d9c19a', '#c6a97e', '#e0caa6', '#bfa074'][(r() * 4) | 0]; x.fillRect(i * 32 + o + 2, j * 32 + 2, 28, 28); } }, true);

// ---------- البنّاي ----------
export function buildCity(sc, H) {
  const { W, palm, fire, label, night } = H, R = rnd(2027), B = new Batch(), boxes = W.boxes = [];
  const mudT = [mudTex('#c99a66', '#a87a4c', '#ddb784'), mudTex('#d4a874', '#b0844f', '#e6c294'), mudTex('#bf8e5c', '#9c6e42', '#d4a674')];
  const MUD = mudT.map(t => new T.MeshLambertMaterial({ map: t })), MUDD = new T.MeshLambertMaterial({ map: mudT[2], color: 0xb08a66 });
  const WOOD = new T.MeshLambertMaterial({ color: 0x6b4423 }), WOODL = new T.MeshLambertMaterial({ color: 0x8a6038 });
  const STRIP = new T.MeshLambertMaterial({ map: stripTex() });
  const DOORS = DOORC.map((_, i) => new T.MeshLambertMaterial({ map: doorTex(i) }));
  const WIN = new T.MeshLambertMaterial({ map: winTex(false) }), WINL = new T.MeshLambertMaterial({ map: winTex(true), emissive: 0x6a4410, emissiveMap: winTex(true) });
  const VENT = new T.MeshBasicMaterial({ color: 0x2a1a10 });
  const AWNS = AWN.map((_, i) => new T.MeshLambertMaterial({ map: awnTex(i), side: T.DoubleSide }));
  const crenG = new T.ConeGeometry(.32, .62, 4), vent = new T.ConeGeometry(.16, .26, 3);

  // الأرض: تراب + ممرات مرصوفة
  const g0 = groundTex(); g0.repeat.set(30, 30);
  const ground = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshLambertMaterial({ map: g0 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
  const pv = pavTex(); pv.repeat.set(1, 1);
  const pave = (x, z, w, d) => { const t = pv.clone(); t.needsUpdate = true; t.repeat.set(w / 8, d / 8); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.receiveShadow = true; sc.add(m); };
  pave(0, 28, 9, 36); pave(0, 0, 30, 30); pave(-29, 0, 28, 8); pave(29, 0, 28, 8); pave(0, -17, 9, 6);

  const solid = (x, z, w, d, h = 99) => boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  const crenRow = (x0, z0, x1, z1, y, mat) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .95)), ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 4; for (let i = 0; i < n; i++) { const t = (i + .5) / n; B.add(crenG, mat, x0 + (x1 - x0) * t, y + .31, z0 + (z1 - z0) * t, ry); } };

  // بيت نجدي: f = اتجاه الواجهة (0 جنوب +z، 1 شرق +x، 2 شمال، 3 غرب)
  function house(x, z, w, d, floors, f, seed) {
    const r = rnd(seed), m = MUD[(r() * 3) | 0], h = floors * 3.1;
    B.add(box(w, h, d), m, x, h / 2, z); B.add(box(w + .14, .55, d + .14), MUDD, x, .275, z);
    B.add(box(w + .06, .45, d + .06), STRIP, x, h - .5, z); // شريط جبس أبيض
    B.add(box(w, .5, d), m, x, h + .25, z);
    // شرفات مثلثة على الحواف + زوايا عالية
    crenRow(x - w / 2, z - d / 2, x + w / 2, z - d / 2, h + .5, m); crenRow(x - w / 2, z + d / 2, x + w / 2, z + d / 2, h + .5, m);
    crenRow(x - w / 2, z - d / 2, x - w / 2, z + d / 2, h + .5, m); crenRow(x + w / 2, z - d / 2, x + w / 2, z + d / 2, h + .5, m);
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.add(box(.7, 1.1, .7), m, x + cx * (w / 2 - .3), h + .55, z + cz * (d / 2 - .3));
    // الواجهة: باب ملوّن، شبابيك، فتحات تهوية مثلثة، مرازيم خشب
    const ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f], fw = f % 2 ? d : w, off = (f % 2 ? w : d) / 2 + .03;
    const P = (u, y, o = off) => { const s = Math.sin(ry), c = Math.cos(ry); return [x + u * c + o * s, y, z - u * s + o * c]; };
    const du = (r() - .5) * (fw - 2.6);
    let [px, py, pz] = P(du, 1.2); B.add(new T.PlaneGeometry(1.35, 2.4), DOORS[(r() * DOORS.length) | 0], px, py, pz, ry);
    [px, py, pz] = P(du, 2.5, off + .1); B.add(box(1.7, .22, .25), WOOD, px, py, pz, ry);
    for (let fl = 0; fl < floors; fl++) {
      const nw = Math.max(1, Math.floor(fw / 2.4));
      for (let k = 0; k < nw; k++) {
        const u = -fw / 2 + (k + .5) * fw / nw; if (fl === 0 && Math.abs(u - du) < 1.3) continue;
        [px, py, pz] = P(u, fl * 3.1 + (fl ? 1.7 : 1.9)); B.add(new T.PlaneGeometry(.7, .75), night && r() < .55 ? WINL : WIN, px, py, pz, ry);
        if (fl === floors - 1) { [px, py, pz] = P(u, h - .95); B.add(vent, VENT, px, py, pz, ry, 0, Math.PI); }
      }
    }
    for (let k = 0; k < Math.max(2, Math.floor(fw / 2)); k++) { [px, py, pz] = P(-fw / 2 + (k + .5) * fw / Math.max(2, Math.floor(fw / 2)), h + .05, off + .3); B.add(new T.CylinderGeometry(.07, .07, .6, 6), WOOD, px, py, pz, ry, Math.PI / 2); }
    solid(x, z, w + .2, d + .2, h + 1.2);
  }
  // دكان بالسوق: f = 0 يطالع +z، 2 يطالع -z
  const GOODS = [new T.MeshLambertMaterial({ color: 0xc8642e }), new T.MeshLambertMaterial({ color: 0xe8b23a }), new T.MeshLambertMaterial({ color: 0x8a3a1c }), new T.MeshLambertMaterial({ color: 0x2a7a4a }), new T.MeshLambertMaterial({ color: 0x6b3a8a })];
  const basket = new T.CylinderGeometry(.32, .24, .32, 10), cone = new T.ConeGeometry(.24, .34, 10), dates = new T.SphereGeometry(.28, 8, 6), jar = new T.SphereGeometry(.3, 10, 8), rug = new T.CylinderGeometry(.16, .16, 1.6, 8);
  function shop(x, z, f, i) {
    const w = 4.2, d = 4, h = 3.4, s = f ? -1 : 1, m = MUD[i % 3];
    B.add(box(w, h, d), m, x, h / 2, z - s * .2); B.add(box(w, .45, d), m, x, h + .22, z - s * .2); crenRow(x - w / 2, z + s * (d / 2 - .2), x + w / 2, z + s * (d / 2 - .2), h + .45, m);
    B.add(box(w - .3, .12, 2.4), WOOD, x, 2.55, z + s * 2.85); // سقف خشب للمظلة
    B.add(new T.PlaneGeometry(w - .2, 2.5), AWNS[i % AWNS.length], x, 2.75, z + s * 2.75, f ? Math.PI : 0, -Math.PI / 2 + .3 * s * (f ? -1 : 1));
    for (const k of [-1, 1]) B.add(new T.CylinderGeometry(.07, .07, 2.6, 6), WOOD, x + k * (w / 2 - .25), 1.3, z + s * 3.9);
    B.add(box(w - .6, .9, .7), WOODL, x, .45, z + s * 2.3); // الطاولة
    const kind = i % 4;
    for (let k = 0; k < 4; k++) {
      const gx = x - 1.3 + k * .87, gz = z + s * 2.3, gm = GOODS[(i + k) % GOODS.length];
      if (kind === 0) { B.add(basket, WOODL, gx, 1.06, gz); B.add(dates, GOODS[2], gx, 1.2, gz); }
      else if (kind === 1) B.add(cone, gm, gx, 1.07, gz);
      else if (kind === 2) B.add(jar, GOODS[(k + 2) % 5], gx, 1.2, gz);
      else B.add(rug, gm, gx, 1.06, gz, 0, 0, Math.PI / 2);
    }
    let dz = z + s * (d / 2 - .2) + s * .02; B.add(new T.PlaneGeometry(1.2, 2.3), DOORS[i % DOORS.length], x, 1.15, dz, f ? Math.PI : 0);
    solid(x, z - s * .2, w, d, h + 1); solid(x, z + s * 2.3, w - .6, .8, 1.2);
  }
  // برج دائري (السور والقصر والمرقب)
  function tower(x, z, r, h, m) {
    B.add(new T.CylinderGeometry(r * .82, r, h, 18), m, x, h / 2, z); B.add(new T.CylinderGeometry(r * .9, r * .86, .5, 18), m, x, h + .25, z);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; B.add(crenG, m, x + Math.cos(a) * r * .8, h + .8, z + Math.sin(a) * r * .8, -a + Math.PI / 4); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + .4, y = h * (.45 + k * .15); B.add(vent, VENT, x + Math.cos(a) * r * .86, y, z + Math.sin(a) * r * .86, -a + Math.PI / 2, 0, Math.PI); }
    W.colliders.push({ x, z, r: r + .1 });
  }

  // ===== السور =====
  const S = CITY_H, wallH = 4.2;
  const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = Math.atan2(x1 - x0, z1 - z0); B.add(box(1.2, wallH, L), MUD[0], cx, wallH / 2, cz, ry); crenRow(x0, z0, x1, z1, wallH, MUD[0]); solid(cx, cz, Math.abs(x1 - x0) + 1.2, Math.abs(z1 - z0) + 1.2, wallH + 1); };
  wall(-S, -S, S, -S); wall(-S, -S, -S, S); wall(S, -S, S, S); wall(-S, S, -3.6, S); wall(3.6, S, S, S);
  for (const [x, z] of [[-S, -S], [S, -S], [-S, S], [S, S], [-S, 0], [S, 0], [0, -S], [-S / 2, -S], [S / 2, -S]]) tower(x, z, 2, 6.5, MUD[0]);
  tower(-4.4, S, 1.6, 6.8, MUD[1]); tower(4.4, S, 1.6, 6.8, MUD[1]);
  B.add(box(9.6, 1.4, 1.6), MUD[1], 0, 5.3, S); // عتبة البوابة
  const gs = new T.Mesh(new T.PlaneGeometry(4.6, 1.1), new T.MeshBasicMaterial({ map: label('الساحة', '#ffc928', 384, 96) })); gs.position.set(0, 5.3, S - .82); gs.rotation.y = Math.PI; sc.add(gs);

  // ===== القصر (شمال) =====
  const qz = -31, qw = 24, qd = 14, qh = 9;
  B.add(box(qw, qh, qd), MUD[2], 0, qh / 2, qz); B.add(box(qw + .2, .7, qd + .2), MUDD, 0, .35, qz); B.add(box(qw + .08, .5, qd + .08), STRIP, 0, qh - .6, qz);
  crenRow(-qw / 2, qz + qd / 2, qw / 2, qz + qd / 2, qh, MUD[2]); crenRow(-qw / 2, qz - qd / 2, qw / 2, qz - qd / 2, qh, MUD[2]); crenRow(-qw / 2, qz - qd / 2, -qw / 2, qz + qd / 2, qh, MUD[2]); crenRow(qw / 2, qz - qd / 2, qw / 2, qz + qd / 2, qh, MUD[2]);
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tower(cx * qw / 2, qz + cz * qd / 2, 2.7, 12.5, MUD[2]);
  B.add(new T.PlaneGeometry(3, 4.6), DOORS[0], 0, 2.3, qz + qd / 2 + .04); B.add(box(4, .5, .5), WOOD, 0, 4.9, qz + qd / 2 + .2);
  for (let k = -4; k <= 4; k++) if (k) { B.add(vent, VENT, k * 2.4, qh - 1.5, qz + qd / 2 + .03, 0, 0, Math.PI); B.add(new T.PlaneGeometry(.8, .9), WIN, k * 2.4, 5.6, qz + qd / 2 + .03); }
  solid(0, qz, qw + 1, qd + 1, qh + 1);
  const qs = new T.Mesh(new T.PlaneGeometry(6, 1.3), new T.MeshBasicMaterial({ map: label('قصر ترتيب', '#ffc928', 512, 112) })); qs.position.set(0, 6.6, qz + qd / 2 + .06); sc.add(qs);

  // ===== المرقب (برج مراقبة غرب الساحة) =====
  tower(-20, -16, 2.3, 14, MUD[1]);

  // ===== السوق: شارع شرق وغرب =====
  let si = 0;
  for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const x = side * (16.5 + k * 4.5); shop(x, -6.4, 0, si++); shop(x, 6.4, 2, si++); }
  const sm = new T.MeshBasicMaterial({ map: label('السوق', '#ffc928', 384, 96) });
  const ss = (x) => { for (const f of [1, -1]) { const m = new T.Mesh(new T.PlaneGeometry(4.6, 1.1), sm); m.position.set(x + f * .2, 4.6, 0); m.rotation.y = f * Math.PI / 2; sc.add(m); } for (const s of [-1, 1]) { B.add(box(.35, 5, .35), WOOD, x, 2.5, s * 3.1); W.colliders.push({ x, z: s * 3.1, r: .25 }); } B.add(box(.3, .3, 6.6), WOOD, x, 4.9, 0); };
  ss(-14.3); ss(14.3);

  // ===== الحارات: بيوت بالأربع جهات =====
  const lots = [];
  const blk = (x0, x1, z0, z1) => { for (let x = x0; x + 7 <= x1; x += 9.6) for (let z = z0; z + 7 <= z1; z += 9.6) lots.push([x + 3.6, z + 3.6]); };
  blk(-43, -10, 12, 43); blk(10, 43, 12, 43); blk(-43, -17, -43, -12); blk(17, 43, -43, -12);
  lots.forEach(([x, z], i) => {
    if (Math.hypot(x + 20, z + 16) < 7.5) return; // مكان المرقب
    const w = 5 + R() * 1.9, d = 5 + R() * 1.9, fl = 1 + ((R() * 2.6) | 0);
    const f = Math.abs(x) < 16 ? (x > 0 ? 3 : 1) : Math.abs(z) < 17 ? (z > 0 ? 2 : 0) : [0, 1, 2, 3][(R() * 4) | 0];
    house(x, z, w, d, fl, f, 100 + i);
  });

  // ===== الساحة: بئر، نخل، جلسة قهوة، فوانيس =====
  B.add(new T.CylinderGeometry(1.4, 1.5, .9, 20), new T.MeshLambertMaterial({ color: 0xbfae94 }), 0, .45, 0);
  const wtr = new T.Mesh(new T.CircleGeometry(1.15, 20), new T.MeshLambertMaterial({ color: 0x2a5a7a, emissive: 0x08202e })); wtr.rotation.x = -Math.PI / 2; wtr.position.y = .7; sc.add(wtr);
  for (const s of [-1, 1]) B.add(new T.CylinderGeometry(.09, .11, 2.6, 6), WOOD, s * 1.2, 1.3, 0, 0, 0, -s * .12);
  B.add(new T.CylinderGeometry(.08, .08, 2.6, 6), WOOD, 0, 2.55, 0, 0, 0, Math.PI / 2); B.add(new T.CylinderGeometry(.22, .18, .3, 10), WOODL, 0, 1.7, 0);
  W.colliders.push({ x: 0, z: 0, r: 1.7 });
  for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9], [-12, -2], [12, 2]]) palm(sc, x, z, .85 + R() * .3);
  // جلسة قهوة: سدو + نار + دلّة
  const sadu = new T.MeshLambertMaterial({ map: awnTex(0) });
  B.add(new T.PlaneGeometry(4, 3), sadu, 6, .03, 11, 0, -Math.PI / 2);
  fire(sc, 6, 11);
  const dal = new T.Group(); const gold = new T.MeshLambertMaterial({ color: 0xd9a63a, emissive: 0x2a1a04 });
  const b1 = new T.Mesh(new T.CylinderGeometry(.14, .22, .34, 12), gold); b1.position.y = .17; dal.add(b1); const b2 = new T.Mesh(new T.ConeGeometry(.15, .2, 12), gold); b2.position.y = .44; dal.add(b2); const sp = new T.Mesh(new T.CylinderGeometry(.03, .04, .32, 6), gold); sp.position.set(.2, .32, 0); sp.rotation.z = -.9; dal.add(sp);
  dal.position.set(6.9, 0, 11.2); sc.add(dal);
  for (const [x, z, ry] of [[3.6, 11, Math.PI / 2], [8.4, 11, -Math.PI / 2]]) { B.add(box(.8, .45, 2.6), new T.MeshLambertMaterial({ color: 0x8a1c1c }), x, .22, z, 0); B.add(box(.25, .6, 2.6), new T.MeshLambertMaterial({ color: 0x8a1c1c }), x + (ry > 0 ? -.3 : .3), .55, z); solid(x, z, .8, 2.6); }
  // فوانيس على الشوارع (بالليل تولّع)
  const bulbM = new T.MeshBasicMaterial({ color: night ? 0xffd27a : 0xf2e0b0 }), pole = new T.CylinderGeometry(.06, .08, 3.2, 6), lamp = new T.CylinderGeometry(.18, .24, .4, 6);
  const lampAt = (x, z, light) => { B.add(pole, WOOD, x, 1.6, z); B.add(lamp, bulbM, x, 3.3, z); W.colliders.push({ x, z, r: .15 }); if (night && light) { const L = new T.PointLight(0xffc880, 5, 14, 1.6); L.position.set(x, 3.2, z); sc.add(L); } };
  for (let z = 18; z <= 40; z += 7.5) { lampAt(-4, z, z < 30); lampAt(4, z, false); }
  for (const [x, z] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) lampAt(x, z, true);
  for (let x = 19; x <= 40; x += 9) { lampAt(x, 3.4, false); lampAt(-x, -3.4, x < 20); }

  B.flush(sc);
  return { gateSign: gs };
}
