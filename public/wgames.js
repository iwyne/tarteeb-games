// ===== ألعاب الحركة (طرف اللاعب): الخرايط، العوائق، الكورة، الحمم، الواجهة =====
// السيرفر (wgames.js) يمسك المراحل والوقت والأدوار والكورة، وهنا نرسم ونحسب الأرض اللي تحتك والطيحة والصدمات.
import * as T from './vendor/three.module.min.js';

export const ZONES = ['m:ball', 'm:race', 'm:camel', 'm:hide1', 'm:hide2', 'm:lava1', 'm:lava2'];
export const isGame = z => ZONES.includes(z);
const PITCH = { x: 15, z: 9, goal: 2.4 }, RACE = { start: 40, fin: -38 };
const OVAL = { a: 38, b: 22, w: 4.2, laps: 2 }, CP = [[-38, 0], [0, -22], [38, 0]]; // مضمار الهجن: نص القطر والعرض ونقاط التفتيش
const TEAMC = ['#2a6fe0', '#e8362d'], TEAMN = ['الأزرق', 'الأحمر'];
let H = null, G = null; // H: أدوات من world.js، G: حالة الخريطة الحالية

const N = v => String(v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
function rnd(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const add = (sc, geo, mat, x, y, z, ry = 0, sh = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = sh; m.receiveShadow = true; sc.add(m); return m; };
// صندوق يوقف عليه (top) ويصدّ من الجنب
const solid = (x, z, w, d, top) => G.W.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, top, h: top + .5 });

// ---------- الكورة (للعبة وللساحة) ----------
export function makeBall(sc, big) {
  const r = big ? .95 : .4, c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = big ? '#ff7a3a' : '#fffaf0'; x.fillRect(0, 0, 128, 64); x.fillStyle = big ? '#ffd27a' : '#16130f';
  for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(i * 24 + 10, i % 2 ? 18 : 44, big ? 10 : 8, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshLambertMaterial({ map: t })); m.castShadow = true; m.position.set(0, r, 0); sc.add(m);
  const sh = new T.Mesh(new T.CircleGeometry(r * .9, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .03; sc.add(sh);
  return { m, sh, r, tx: 0, ty: r, tz: 0, set(b) { this.tx = b[0]; this.ty = b[1]; this.tz = b[2]; },
    update(dt) { const k = Math.min(1, dt * 14), p = this.m.position, ox = p.x, oz = p.z; p.x += (this.tx - p.x) * k; p.y += (this.ty - p.y) * k; p.z += (this.tz - p.z) * k; const d = Math.hypot(p.x - ox, p.z - oz); if (d > 1e-4) this.m.rotateOnWorldAxis(new T.Vector3(p.z - oz, 0, -(p.x - ox)).normalize(), d / r); this.sh.position.set(p.x, .03, p.z); } };
}

// ---------- بناء الخريطة ----------
export function build(sc, zone, h) {
  H = h; const W = h.W; W.boxes = []; W.colliders = [];
  G = { zone, k: zone.split(':')[1].replace(/\d/, ''), W, sc, st: null, t0: performance.now(), rings: new Map(), tiles: null, obst: [], lava: null, knock: null, sent: new Set(), fin: false, outSent: false };
  sc.background = new T.Color(G.k === 'lava' ? 0x2a1208 : 0x9fd8f2);
  sc.add(new T.HemisphereLight(0xfff2dc, 0x8a6a4a, 1.7));
  const sun = new T.DirectionalLight(0xfff0d0, 1.6); sun.position.set(20, 35, 12); sun.castShadow = !W.mob; Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 50, bottom: -50 }); sun.shadow.mapSize.set(2048, 2048); sc.add(sun);
  ({ ball: buildBall, race: buildRace, camel: buildCamel, hide: buildHide, lava: zone === 'm:lava1' ? buildHex : buildRoofs })[G.k](sc, zone);
  hud();
  return G;
}
function sandGround(sc, size, col = '#e2c79a') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rnd(5); x.fillStyle = col; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { x.fillStyle = r() < .5 ? '#d1b383' : '#ecd6b0'; x.fillRect(r() * 256, r() * 256, 2, 2); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(size / 8, size / 8);
  const g = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshLambertMaterial({ map: t })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g);
}
function mudWall(sc, x0, z0, x1, z1, h = 1.4) {
  const L = Math.hypot(x1 - x0, z1 - z0), m = lam(0xc89a68); const w = add(sc, new T.BoxGeometry(.8, h, L), m, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0));
  const n = Math.round(L / 1.1); for (let i = 0; i < n; i++) { const t = (i + .5) / n; add(sc, new T.ConeGeometry(.28, .5, 4), lam(0xa87a4c), x0 + (x1 - x0) * t, h + .25, z0 + (z1 - z0) * t, Math.atan2(x1 - x0, z1 - z0) + Math.PI / 4, false); }
  return w;
}

// كورة الحارة
function buildBall(sc) {
  sandGround(sc, 120);
  const pitch = new T.Mesh(new T.PlaneGeometry(PITCH.x * 2 + 2, PITCH.z * 2 + 2), lam(0xd9b580)); pitch.rotation.x = -Math.PI / 2; pitch.position.y = .01; pitch.receiveShadow = true; sc.add(pitch);
  const line = lam(0xffffff), L = (x, z, w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), line); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); sc.add(m); };
  L(0, PITCH.z, PITCH.x * 2, .15); L(0, -PITCH.z, PITCH.x * 2, .15); L(PITCH.x, 0, .15, PITCH.z * 2); L(-PITCH.x, 0, .15, PITCH.z * 2); L(0, 0, .15, PITCH.z * 2);
  const ring = new T.Mesh(new T.RingGeometry(2.8, 2.95, 40), line); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; sc.add(ring);
  for (const s of [-1, 1]) {
    const gx = s * (PITCH.x + .5), post = new T.CylinderGeometry(.09, .09, 2.4, 8), white = lam(0xffffff);
    for (const z of [-PITCH.goal, PITCH.goal]) add(sc, post, white, gx, 1.2, z);
    const bar = add(sc, new T.CylinderGeometry(.09, .09, PITCH.goal * 2, 8), white, gx, 2.4, 0); bar.rotation.x = Math.PI / 2;
    const net = new T.Mesh(new T.PlaneGeometry(PITCH.goal * 2, 2.4), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, side: T.DoubleSide })); net.position.set(gx + s * 1, 1.2, 0); net.rotation.y = Math.PI / 2; sc.add(net);
    const area = new T.Mesh(new T.PlaneGeometry(.15, 9), line); area.rotation.x = -Math.PI / 2; area.position.set(s * (PITCH.x - 4), .02, 0); sc.add(area);
    const col = new T.Mesh(new T.PlaneGeometry(2.6, 6), new T.MeshBasicMaterial({ color: TEAMC[s > 0 ? 1 : 0], transparent: true, opacity: .18 })); col.rotation.x = -Math.PI / 2; col.position.set(s * (PITCH.x + 1.3), .015, 0); sc.add(col);
  }
  // سور الحارة + كفرات + مدرّج حجر
  mudWall(sc, -17.5, -11.5, 17.5, -11.5, 2.2); mudWall(sc, -17.5, 11.5, 17.5, 11.5, 1.2); mudWall(sc, -17.5, -11.5, -17.5, 11.5, 1.6); mudWall(sc, 17.5, -11.5, 17.5, 11.5, 1.6);
  const tire = new T.TorusGeometry(.42, .16, 8, 16), black = lam(0x1e1e22);
  for (let i = -7; i <= 7; i++) { const t = add(sc, tire, black, i * 2.2, .22, -10.8); t.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 3; i++) add(sc, new T.BoxGeometry(10, .5, 1.2), lam(0xd8d0c0), 0, .25 + i * .5, 13.2 + i * 1.1);
  for (let i = 0; i < 3; i++) solid(0, 13.2 + i * 1.1, 10, 1.2, .5 + i * .5);
  G.ball = makeBall(sc, false);
}

// حلبة الحواجز
const SWEEP = [[26, 1.1], [10, -1.4], [-6, 1.75], [-22, -2.05]], ROLL = [[16, 1.3, 0], [0, 1.7, 1.4], [-15, 2.1, 2.6]], HURD = [[33, -1], [19, 1], [3, -1], [-13, 1], [-29, -1]];
function buildRace(sc) {
  const water = new T.Mesh(new T.PlaneGeometry(300, 300), lam(0x8fd6f2)); water.rotation.x = -Math.PI / 2; water.position.y = -.6; sc.add(water);
  const pink = lam(0xff7ab8), track = add(sc, new T.BoxGeometry(9, .6, 94), pink, 0, -.3, 0); track.receiveShadow = true;
  for (let z = -44; z <= 44; z += 4) for (const s of [-1, 1]) add(sc, new T.SphereGeometry(.85, 14, 10), lam(0xff9cc8), s * 5.1, .3, z);
  // البداية والنهاية
  const startBar = add(sc, new T.BoxGeometry(9, .25, .25), lam(0xffc928), 0, 1, RACE.start); G.gate = startBar;
  const fin = document.createElement('canvas'); fin.width = 256; fin.height = 32; const fx = fin.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { fx.fillStyle = (i + j) % 2 ? '#16130f' : '#fff'; fx.fillRect(i * 16, j * 16, 16, 16); }
  const ft = new T.CanvasTexture(fin); const fl = new T.Mesh(new T.PlaneGeometry(9, 1.2), new T.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .02, RACE.fin); sc.add(fl);
  for (const s of [-1, 1]) add(sc, new T.BoxGeometry(.4, 4.5, .4), lam(0x16130f), s * 4.7, 2.25, RACE.fin - .6);
  const sign = new T.Mesh(new T.PlaneGeometry(9.8, 1.2), new T.MeshBasicMaterial({ map: H.label('خط النهاية', '#ffc928', 512, 64), side: T.DoubleSide })); sign.position.set(0, 4.3, RACE.fin - .6); sign.rotation.y = Math.PI; sc.add(sign);
  // حواجز ثابتة (تنط فوقها)
  for (const [z, s] of HURD) { add(sc, new T.BoxGeometry(5.6, .5, .5), lam(0x2a6fe0), s * 1.7, .25, z); solid(s * 1.7, z, 5.6, .5, .5); }
  // أعمدة تلف
  for (const [z, w] of SWEEP) { add(sc, new T.CylinderGeometry(.3, .4, 1.1, 10), lam(0xffc928), 0, .55, z); const bar = add(sc, new T.BoxGeometry(8.4, .3, .35), lam(0x2a6fe0), 0, .6, z); G.obst.push({ t: 'sweep', z, w, m: bar }); G.W.colliders.push({ x: 0, z, r: .4 }); }
  for (const [z, w, ph] of ROLL) { const b = add(sc, new T.SphereGeometry(.9, 18, 12), lam(0xff4f9a), 0, .9, z); G.obst.push({ t: 'roll', z, w, ph, m: b }); }
}
// سباق الهجن: مضمار بيضاوي، كل واحد على جمل، لفّتين
function buildCamel(sc) {
  sandGround(sc, 140, '#e6c48e');
  const ell = (a, b, n = 72) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; pts.push(new T.Vector2(Math.cos(t) * a, Math.sin(t) * b)); } return pts; };
  const sh = new T.Shape(ell(OVAL.a + OVAL.w, OVAL.b + OVAL.w)); sh.holes.push(new T.Path(ell(OVAL.a - OVAL.w, OVAL.b - OVAL.w)));
  const tr = new T.Mesh(new T.ShapeGeometry(sh, 2), lam(0xc99a62)); tr.rotation.x = Math.PI / 2; tr.position.y = .02; tr.receiveShadow = true; sc.add(tr);
  // سياج أبيض على الحدّين (مجسّم واحد لكل جهة)
  const post = new T.CylinderGeometry(.07, .07, .9, 6), white = lam(0xf6efe2);
  for (const r of [OVAL.w + .35, -OVAL.w - .35]) {
    const n = 90, im = new T.InstancedMesh(post, white, n), M = new T.Matrix4();
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; M.makeTranslation(Math.cos(t) * (OVAL.a + r), .45, Math.sin(t) * (OVAL.b + r)); im.setMatrixAt(i, M); }
    sc.add(im);
    const rail = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ell(OVAL.a + r, OVAL.b + r, 60).map(v => new T.Vector3(v.x, .82, v.y)), true), 120, .05, 5, true), white); sc.add(rail);
  }
  // خط البداية مربعات
  const fin = document.createElement('canvas'); fin.width = 32; fin.height = 256; const fx = fin.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { fx.fillStyle = (i + j) % 2 ? '#16130f' : '#fff'; fx.fillRect(j * 16, i * 16, 16, 16); }
  const fl = new T.Mesh(new T.PlaneGeometry(1.2, OVAL.w * 2), new T.MeshLambertMaterial({ map: new T.CanvasTexture(fin) })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .04, OVAL.b); sc.add(fl);
  for (const z of [OVAL.b - OVAL.w - .9, OVAL.b + OVAL.w + .9]) add(sc, new T.BoxGeometry(.4, 5, .4), lam(0x8a5a2e), 0, 2.5, z);
  const sign = new T.Mesh(new T.PlaneGeometry(OVAL.w * 2 + 2, 1.3), new T.MeshBasicMaterial({ map: H.label('سباق الهجن', '#ffc928', 512, 64), side: T.DoubleSide })); sign.position.set(0, 4.7, OVAL.b); sign.rotation.y = Math.PI / 2; sc.add(sign);
  // المدرجات ورا خط البداية
  const st = lam(0xb98a5a), sh2 = lam(0xe9dcc2);
  for (let i = 0; i < 3; i++) { add(sc, new T.BoxGeometry(34, .8 + i * .8, 1.4), i % 2 ? sh2 : st, 0, (.8 + i * .8) / 2, 28.6 + i * 1.4); }
  add(sc, new T.BoxGeometry(35, .25, 5), lam(0x8a1f1f), 0, 4.6, 30); for (const x of [-17, 17]) add(sc, new T.BoxGeometry(.3, 4.6, .3), lam(0x5a3a1e), x, 2.3, 31.8);
  solid(0, 30, 34, 4.4, 2.4);
  // نخل وخيمة بالوسط
  const r = rnd(9); for (let i = 0; i < 9; i++) H.palm(sc, -24 + i * 6 + r() * 2, -6 + r() * 12, 1.1 + r() * .4);
  const tent = add(sc, new T.ConeGeometry(4, 2.6, 4), lam(0x3a2a1e), 0, 1.3, 0, Math.PI / 4); tent.scale.set(1.4, 1, .8);
  // سور برّا المضمار
  for (const [x, z, w, d] of [[0, -31, 96, 1], [0, 33.5, 96, 1], [-47, 0, 1, 66], [47, 0, 1, 66]]) { add(sc, new T.BoxGeometry(w, 1.4, d), lam(0xc89a68), x, .7, z); solid(x, z, w, d, 3); }
  G.cp = 0; G.lap = 0;
}
// على المضمار ولا برّاه (الرمل الثقيل يبطّيك)
const onOval = (x, z) => { const e1 = (x / (OVAL.a + OVAL.w)) ** 2 + (z / (OVAL.b + OVAL.w)) ** 2, e2 = (x / (OVAL.a - OVAL.w)) ** 2 + (z / (OVAL.b - OVAL.w)) ** 2; return e1 <= 1 && e2 >= 1; };
export function camelSpeed(run, x, z) { if (!G || G.k !== 'camel') return null; return (run ? 10.5 : 6) * (onOval(x, z) ? 1 : .55); }
export const isCamel = () => !!G && G.k === 'camel';
// الغميضة
function buildHide(sc, zone) {
  sandGround(sc, 120, zone === 'm:hide1' ? '#e6d2ad' : '#dcbf8c');
  mudWall(sc, -21.5, -21.5, 21.5, -21.5, 2.6); mudWall(sc, -21.5, 21.5, 21.5, 21.5, 2.6); mudWall(sc, -21.5, -21.5, -21.5, 21.5, 2.6); mudWall(sc, 21.5, -21.5, 21.5, 21.5, 2.6);
  const r = rnd(zone === 'm:hide1' ? 41 : 77), wood = lam(0x6b4423), cols = [0xe8362d, 0x2a6fe0, 0x1f9d55, 0xffc928, 0x8a4fd6, 0xff8a1f];
  const B = (x, z, w, d, hgt, mat) => { add(sc, new T.BoxGeometry(w, hgt, d), mat, x, hgt / 2, z); solid(x, z, w, d, hgt); };
  if (zone === 'm:hide1') {
    // بسطات السوق بصفوف، صناديق، براميل، سجاد معلّق، خيام
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      if (!i && !j) continue; const x = i * 7.4 + (r() - .5) * 1.5, z = j * 7.4 + (r() - .5) * 1.5, kind = (r() * 4) | 0;
      if (kind === 0) { // بسطة بمظلة
        B(x, z, 3.2, 1.4, .95, wood);
        for (const [a, b] of [[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]]) add(sc, new T.CylinderGeometry(.05, .05, 2.4, 6), wood, x + a, 1.2, z + b);
        add(sc, new T.BoxGeometry(3.6, .1, 2), lam(cols[(r() * 6) | 0]), x, 2.4, z);
        for (let k = 0; k < 4; k++) add(sc, new T.SphereGeometry(.18, 8, 6), lam(cols[(k + i + 6) % 6]), x - 1.1 + k * .75, 1.1, z);
      } else if (kind === 1) { for (let k = 0; k < 4; k++) { const cx = x + (k % 2) * 1.1, cz = z + ((k / 2) | 0) * 1.1; B(cx, cz, 1, 1, 1 + (k === 0 ? 1 : 0), lam(0xa8743a)); } }
      else if (kind === 2) { const c = lam(cols[(r() * 6) | 0], { side: T.DoubleSide }); const rug = add(sc, new T.BoxGeometry(3.4, 2.4, .08), c, x, 1.4, z, r() < .5 ? 0 : Math.PI / 2); solid(x, z, rug.rotation.y ? .3 : 3.4, rug.rotation.y ? 3.4 : .3, 2.6); add(sc, new T.CylinderGeometry(.06, .06, 3.8, 6), wood, x, 2.7, z).rotation.set(0, rug.rotation.y, Math.PI / 2); }
      else { const t = add(sc, new T.ConeGeometry(2, 2.6, 6), lam(0x5a3a2a), x, 1.3, z); G.W.colliders.push({ x, z, r: 1.7 }); }
    }
    for (let k = 0; k < 14; k++) { const x = (r() - .5) * 38, z = (r() - .5) * 38; if (Math.hypot(x, z) < 4) continue; add(sc, new T.CylinderGeometry(.4, .4, 1, 12), lam(0x8a5a2e), x, .5, z); G.W.colliders.push({ x, z, r: .45 }); }
  } else {
    // حارة طين: بيوت، نخل، جدران قصيرة
    const mud = lam(0xc99a66), mudD = lam(0xb0844f);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      if (!i && !j) continue; const x = i * 7.6 + (r() - .5) * 1.2, z = j * 7.6 + (r() - .5) * 1.2, kind = (r() * 3) | 0;
      if (kind === 0) { const w = 3.4 + r() * 1.6, d = 3.4 + r() * 1.6, hh = 3 + r() * 2.5; B(x, z, w, d, hh, r() < .5 ? mud : mudD); add(sc, new T.PlaneGeometry(1, 1.9), lam(0x6b3a1c), x, .95, z + d / 2 + .02, 0, false); }
      else if (kind === 1) { for (let k = 0; k < 3; k++) H.palm(sc, x + (k - 1) * 1.4, z + (k % 2) * 1.2, .75); }
      else { B(x, z, 4.5, .6, 1.6, mud); B(x + (r() < .5 ? -1.95 : 1.95), z + 1.6, .6, 3.2, 1.6, mud); }
    }
  }
  // مكان اللي يدوّر بالنص
  const c = new T.Mesh(new T.RingGeometry(1.2, 1.45, 30), new T.MeshBasicMaterial({ color: 0xe8362d })); c.rotation.x = -Math.PI / 2; c.position.y = .03; sc.add(c);
}
// الحمم: جزر السداسيات
const HEXR = 1.25, HEXS = HEXR * Math.sqrt(3);
const HEX = (() => { const L = []; for (let q = -4; q <= 4; q++) for (let r = -4; r <= 4; r++) if (Math.abs(q + r) <= 4) L.push([q, r]); return L; })();
const hexPos = ([q, r]) => [HEXS * (q + r / 2), r * HEXR * 1.5];
function lavaPlane(sc, y) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = rnd(9); x.fillStyle = '#ff5a14'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { x.fillStyle = r() < .5 ? '#ffb02a' : '#c8280a'; x.beginPath(); x.arc(r() * 128, r() * 128, 4 + r() * 12, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 16);
  const m = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshBasicMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.y = y; sc.add(m);
  const L = new T.PointLight(0xff6a1a, 3, 40, 1.2); L.position.set(0, y + 2, 0); sc.add(L); G.lava = { m, t, L }; return m;
}
function buildHex(sc) {
  lavaPlane(sc, -2.5);
  const cols = [0xffd6e0, 0xbfd8ff, 0xfff1b3, 0xfff8f0], geo = new T.CylinderGeometry(HEXR * .96, HEXR * .9, .5, 6);
  G.tiles = HEX.map((h, i) => { const [x, z] = hexPos(h); const m = add(sc, geo, lam(cols[i % 4]), x, -.25, z, Math.PI / 6); return { x, z, m, fall: 0, dead: false }; });
  // حلقة المتفرجين (بعيدة)
  const ring = new T.Mesh(new T.RingGeometry(13, 15.5, 48), lam(0x8a7a6a, { side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; sc.add(ring);
  const rb = add(sc, new T.CylinderGeometry(15.5, 15.5, 2.4, 48, 1, true), lam(0x6a5a4a, { side: T.DoubleSide }), 0, -1.2, 0, 0, false);
}
// الحمم: السطوح
const ROOFS = [[0, 0, 4.4, 4.4, 6], [-6, 0, 3.6, 3.6, 4.8], [6, 0, 3.6, 3.6, 4.8], [0, -6, 3.6, 3.6, 4.2], [0, 6, 3.6, 3.6, 4.2], [-6, -6, 3.4, 3.4, 3.2], [6, -6, 3.4, 3.4, 3.6], [-6, 6, 3.4, 3.4, 3.6], [6, 6, 3.4, 3.4, 3.2],
  [-11.5, -5, 3, 4.5, 2.2], [11.5, 5, 3, 4.5, 2.2], [-11.5, 5, 3, 3, 2.6], [11.5, -5, 3, 3, 2.6], [-3, -11.5, 4.5, 3, 2], [3, 11.5, 4.5, 3, 2], [3, -11.5, 3, 3, 2.8], [-3, 11.5, 3, 3, 2.8]];
const PLANK = [[-3, 0, 2.6, .7, 4.8], [3, 0, 2.6, .7, 4.8], [0, -3, .7, 2.4, 4.2], [0, 3, .7, 2.4, 4.2], [-9, -5.5, 2.6, .6, 2.2], [9, 5.5, 2.6, .6, 2.2]];
function buildRoofs(sc) {
  lavaPlane(sc, -.5);
  const r = rnd(3), mud = [lam(0xc99a66), lam(0xb88a58), lam(0xd4a874)], wood = lam(0x7a4a22);
  for (const [x, z, w, d, hh] of ROOFS) { add(sc, new T.BoxGeometry(w, hh + 6, d), mud[(r() * 3) | 0], x, (hh - 6) / 2, z); solid(x, z, w, d, hh); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(sc, new T.ConeGeometry(.22, .45, 4), lam(0xa87a4c), x + a * (w / 2 - .2), hh + .22, z + b * (d / 2 - .2), Math.PI / 4, false); }
  for (const [x, z, w, d, hh] of PLANK) { add(sc, new T.BoxGeometry(w, .14, d), wood, x, hh - .07, z); solid(x, z, w, d, hh); }
  // شرفة المتفرجين
  add(sc, new T.BoxGeometry(12, 12, 4), lam(0x8a7a6a), 0, 3, 19.5); solid(0, 19.5, 12, 4, 9);
}

// ---------- الأرض تحتك ----------
export function groundAt(x, z, y) {
  if (!G) return { h: 0 };
  let h = -Infinity;
  if (G.k === 'lava' && G.tiles) {
    const i = tileAt(x, z); if (i >= 0 && !G.tiles[i].dead) h = 0;
    const r = Math.hypot(x, z); if (r > 13 && r < 15.5) h = 0;
  } else if (G.k !== 'lava' && G.k !== 'race') h = 0;
  else if (G.k === 'race') h = Math.abs(x) <= 4.6 && Math.abs(z) <= 47 ? 0 : -Infinity;
  for (const b of G.W.boxes) if (b.top != null && b.top <= y + .45 && b.top > h && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) h = b.top;
  return { h };
}
function tileAt(x, z) {
  const q = (Math.sqrt(3) / 3 * x - z / 3) / HEXR, r = (2 / 3 * z) / HEXR; let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
  const dx = Math.abs(rx - q), dz = Math.abs(rz - r), dy = Math.abs(ry + q + r); if (dx > dy && dx > dz) rx = -ry - rz; else if (dz > dy) rz = -rx - ry;
  return HEX.findIndex(([a, b]) => a === rx && b === rz);
}

// ---------- الحالة من السيرفر ----------
const me = () => H.me();
const inGame = () => G && G.st && G.st.ids.includes(H.W.me);
export function state(m) {
  if (!G || m.z !== G.zone) return;
  const prev = G.st; G.st = m; G.stAt = performance.now();
  if (m.ph === 'play' && m.el != null) G.t0 = performance.now() - m.el;
  if (m.ph !== 'play') { G.fin = false; G.outSent = false; G.sent.clear(); }
  if (G.tiles) { const f = new Map(m.fall); G.tiles.forEach((t, i) => { if (f.has(i)) { if (!t.fall && !t.dead) { t.fall = performance.now() + f.get(i); } } else if (m.ph !== 'play' || !prev) { t.fall = 0; t.dead = false; t.m.visible = true; t.m.position.y = -.25; } }); }
  if (G.gate) G.gate.visible = m.ph !== 'play';
  if (prev && prev.ph !== m.ph && m.ph === 'end' && m.res) { const mine = m.res.list.find(r => r.id === H.W.me); if (mine && mine.c) H.toast(`+${N(mine.c)} رصيد`); }
  hud();
}
export function onMsg(m) {
  if (!G) return;
  if (m.t === 'wgo') { const p = m.sp[H.W.me]; if (p) H.teleport(p[0], p[1], p[2], p[3]); G.sent.clear(); G.fin = false; G.outSent = false; return; }
  if (m.t === 'wgb' && G.ball) return G.ball.set(m.b);
  if (m.t === 'wgt' && G.tiles) { const t = G.tiles[m.i]; if (t && !t.fall) t.fall = performance.now() + m.in; return; }
  if (m.t === 'wgoal') { H.toast(`جووول! ${TEAMN[m.team]}`); try { sfx('win'); } catch {} return; }
  if (m.t === 'wcaught') { const o = H.W.P.get(m.id); if (m.id === H.W.me) H.toast('لقوك! صرت تدوّر معهم'); else if (o) H.toast(`لقوا ${o.n}`); return; }
}
export function leave() { G = null; }

// ---------- كل فريم ----------
export function update(dt) {
  if (!G) return; const t = performance.now(), st = G.st, el = (t - G.t0) / 1000;
  if (G.ball) G.ball.update(dt);
  if (G.lava) { G.lava.t.offset.x = (t / 9000) % 1; G.lava.t.offset.y = (t / 13000) % 1; G.lava.L.intensity = 2.6 + Math.sin(t / 300) * .5; if (G.zone === 'm:lava2') { const lv = lavaLevel(); G.lava.m.position.y = lv; G.lava.L.position.y = lv + 2; } }
  // الحلقات تحت لاعبين الكورة والغميضة
  if (st && (G.k === 'ball' || G.k === 'hide')) for (const o of H.W.P.values()) {
    let c = null; if (G.k === 'ball' && st.team[o.id] != null && st.ph !== 'wait') c = TEAMC[st.team[o.id]]; if (G.k === 'hide' && st.role[o.id] === 's' && st.ph === 'play') c = '#e8362d';
    let r = G.rings.get(o.id); if (c && !r) { r = new T.Mesh(new T.RingGeometry(.55, .75, 24), new T.MeshBasicMaterial({ color: c })); r.rotation.x = -Math.PI / 2; G.sc.add(r); G.rings.set(o.id, r); }
    if (r) { if (!c) { G.sc.remove(r); G.rings.delete(o.id); } else { r.material.color.set(c); r.position.set(o.g.position.x, o.g.position.y + .04, o.g.position.z); } }
  }
  for (const [id, r] of G.rings) if (!H.W.P.has(id)) { G.sc.remove(r); G.rings.delete(id); }
  // البلاطات اللي تطيح
  if (G.tiles) for (const tl of G.tiles) { if (tl.fall && !tl.dead) { const k = tl.fall - t; if (k > 0) { tl.m.position.x = tl.x + Math.sin(t / 25) * .05; } else { tl.dead = true; } } if (tl.dead && tl.m.visible) { tl.m.position.y -= dt * 6; if (tl.m.position.y < -3) tl.m.visible = false; } }
  // العوائق تلف حسب وقت السباق
  const re = st && st.ph === 'play' ? el : t / 1000;
  for (const o of G.obst) { if (o.t === 'sweep') o.m.rotation.y = o.w * re; else o.m.position.x = Math.sin(re * o.w + o.ph) * 3.3; }
  const m = me(); if (!m) return;
  const p = m.g.position, y = m.y || 0, playing = st && st.ph === 'play' && inGame();
  // صدمات السباق
  if (G.k === 'race') {
    if (!G.knock || t > G.knock.until) for (const o of G.obst) {
      if (Math.abs(p.z - o.z) > 4.6) continue;
      if (o.t === 'sweep' && y < .95) { const a = o.w * re, ux = Math.cos(a), uz = -Math.sin(a), dx = p.x, dz = p.z - o.z, along = dx * ux + dz * uz; if (Math.abs(along) < 4.2) { const perp = -dx * uz + dz * ux; if (Math.abs(perp) < .5) { const s = Math.sign(o.w) * Math.sign(along); H.knock(-uz * s * 7, ux * s * 7); G.knock = { until: t + 450 }; break; } } }
      if (o.t === 'roll' && y < 1.6) { const dx = p.x - o.m.position.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d < 1.3) { H.knock(dx / (d || 1) * 8, dz / (d || 1) * 8 + 2); G.knock = { until: t + 450 }; break; } }
    }
    if (playing && p.z < RACE.fin && !st.fin.includes(H.W.me) && t - (G.finT || 0) > 1000) { G.finT = t; H.send({ t: 'wgm', op: 'fin' }); }
  }
  // الهجن: نقاط التفتيش بالترتيب وبعدها خط البداية = لفّة
  if (G.k === 'camel') {
    if (!playing) { G.cp = 0; G.lap = 0; }
    else if (!st.fin.includes(H.W.me)) {
      if (G.lap > ((st.laps && st.laps[H.W.me]) || 0) && t - (G.lapT || 0) > 1200) { G.lapT = t; H.send({ t: 'wgm', op: 'lap', n: ((st.laps && st.laps[H.W.me]) || 0) + 1 }); } // ما وصلت؟ نعيد
      if (G.cp < CP.length && Math.hypot(p.x - CP[G.cp][0], p.z - CP[G.cp][1]) < 9) G.cp++;
      else if (G.cp === CP.length && p.x < 1.5 && p.x > -6 && p.z > OVAL.b - OVAL.w - 3) { G.cp = 0; G.lap++; G.lapT = t; H.send({ t: 'wgm', op: 'lap', n: G.lap }); try { sfx(G.lap >= OVAL.laps ? 'win' : 'pop'); } catch {} if (G.lap < OVAL.laps) H.toast('لفّة ' + N(G.lap) + ' من ' + N(OVAL.laps)); hud(); }
    }
  }
  // الحمم: الدعسة والطيحة
  if (G.k === 'lava' && playing && !G.outSent) {
    if (G.tiles && y < .05 && y > -.3) { const i = tileAt(p.x, p.z); if (i >= 0 && !G.sent.has(i)) { G.sent.add(i); H.send({ t: 'wgm', op: 'step', i }); } }
    const lv = G.zone === 'm:lava1' ? -2 : lavaLevel(), onSpec = G.zone === 'm:lava1' ? Math.hypot(p.x, p.z) > 12.5 : p.z > 17.4 && y > 8;
    if (y < lv + .1 || onSpec) { G.outSent = true; H.send({ t: 'wgm', op: 'out' }); H.toast('طحت بالحمم!'); setTimeout(() => G && (G.zone === 'm:lava1' ? H.teleport(0, .2, 14, Math.PI) : H.teleport(0, 9.2, 19.5, Math.PI)), 700); }
  }
  if (G.k === 'lava' && (!playing) && y < (G.zone === 'm:lava1' ? -2 : lavaLevel())) H.teleport(...(G.zone === 'm:lava1' ? [0, 2, 0, Math.PI] : [0, 7, 0, Math.PI])); // برّا اللعب: نرجّعك
  if (G.k === 'race' && y < -1) H.teleport(0, .5, Math.max(-36, Math.min(42, p.z + 4)), Math.PI);
  if (st && st.ph !== 'wait' && t - (G.hudT || 0) > 500) { G.hudT = t; hud(); }
}
function lavaLevel() { const st = G && G.st; if (!st || st.ph !== 'play') return -.5; const el = (performance.now() - G.t0) / 1000; return -.5 + Math.max(0, el - 8) * .055; }
// اللي يدوّر مغمّض ما يتحرك، وأسماء المختبين تختفي عنه
export function frozen() { const st = G && G.st; if (!st) return false; if (st.ph === 'count' && inGame()) return true; return G.k === 'hide' && st.ph === 'play' && st.sub === 'hide' && st.role[H.W.me] === 's'; }
export function tagHidden(id) { const st = G && G.st; if (!st || G.k !== 'hide' || st.ph !== 'play' || id === H.W.me) return false; return st.role[H.W.me] === 's' && st.role[id] === 'h'; }
export function preRace() { const st = G && G.st; return !!st && G.k === 'race' && st.ph !== 'play' && st.ids.includes(H.W.me); }
export function kickable() { return G && G.k === 'ball'; }

// ---------- الواجهة ----------
function hud() {
  const el = H.hudEl(); if (!G || !G.st) { el.innerHTML = `<b>${G ? '' : ''}</b>`; return; }
  const st = G.st, left = Math.max(0, Math.ceil((st.left - (performance.now() - G.stAt)) / 1000)), mm = `${N(Math.floor(left / 60))}:${N(String(left % 60).padStart(2, '0'))}`;
  const players = H.W.P.size; let html = `<b>${st.n}</b>${st.ev ? '<small class="wev">بطولة الأسبوع · الجوايز ×٣</small>' : ''}`;
  const blind = $id('wBlind');
  if (st.ph === 'wait') html += `<span>${players < 2 ? 'ننتظر لاعب ثاني… أو تدرّب لحالك' : 'تبدأ الجولة بعد شوي'}</span><button class="wb y" id="wgStart">${players < 2 ? (G.k === 'hide' ? 'تبي لاعبين' : 'تدريب') : 'ابدأ الحين'}</button>`;
  else if (st.ph === 'count') html += `<span class="wbig">${N(Math.max(1, left))}</span>`;
  else if (st.ph === 'play') {
    if (G.k === 'ball') html += `<span><i style="color:${TEAMC[0]}">${TEAMN[0]} ${N(st.sc[0])}</i> — <i style="color:${TEAMC[1]}">${N(st.sc[1])} ${TEAMN[1]}</i></span><span>${mm}</span>${inGame() ? `<small>فريقك: ${TEAMN[st.team[H.W.me]]} · اضرب الكورة بـ «شوت» أو حرف F</small>` : '<small>تتفرّج، تدخل الجولة الجاية</small>'}`;
    else if (G.k === 'camel') { const L = (st.laps && st.laps[H.W.me]) || 0; html += `<span>${mm}</span><span>اللفّة ${N(Math.min(OVAL.laps, L + 1))} / ${N(OVAL.laps)}</span><small>${st.fin.includes(H.W.me) ? 'وصلت مركز ' + N(st.fin.indexOf(H.W.me) + 1) : inGame() ? 'اتبع المضمار لين ترجع لخط البداية، الركض (Shift) أسرع والرمل برّا المضمار يبطّيك' : 'تتفرّج، تدخل الجولة الجاية'}${st.fin.length ? ` · وصل ${N(st.fin.length)}` : ''}</small>`; }
    else if (G.k === 'race') html += `<span>${mm}</span><small>${st.fin.length ? `وصل ${N(st.fin.length)}` : 'انط فوق الحواجز (مسافة) ودوّر على الفراغ'}${st.fin.includes(H.W.me) ? ' · وصلت مركز ' + N(st.fin.indexOf(H.W.me) + 1) : ''}</small>`;
    else if (G.k === 'hide') { const s = st.role[H.W.me]; const hl = st.ids.filter(id => st.role[id] === 'h').length; html += st.sub === 'hide' ? `<span>${s === 's' ? 'أنت اللي تدوّر! غمّض لين يخلص العد' : 'اختبي بسرعة!'}</span><span class="wbig">${N(Math.max(0, Math.ceil((st.left - (performance.now() - G.stAt) - (120e3 - 20e3)) / 1000)))}</span>` : `<span>${s === 's' ? 'دوّر عليهم والمسهم' : s === 'h' ? 'لا يلقونك!' : 'تتفرّج'}</span><span>${mm} · باقي ${N(hl)} مختبي</span>`; }
    else html += `<span>${mm}</span><small>${G.zone === 'm:lava1' ? 'البلاطة تطيح بعد ما تدعس عليها، لا توقف!' : 'الحمم تطلع، اطلع فوق وانط بين السطوح'} · باقي ${N(st.ids.length - st.out.length)}</small>`;
  } else if (st.ph === 'end' && st.res) {
    const why = { goals: 'خمس أهداف!', draw: 'تعادل', time: 'خلص الوقت', race: 'خلص السباق', caught: 'لقوا الكل', seekerleft: 'اللي يدوّر طلع', lava: 'آخر واحد صامد' }[st.res.why] || '';
    html += `<span>${why}${st.practice ? ' (تدريب)' : ''}</span><ol>${st.res.list.slice(0, 6).map(r => `<li class="${r.win ? 'w' : ''}">${esc(r.n)}${r.c ? ` <small>+${N(r.c)}</small>` : ''}</li>`).join('')}</ol>`;
  }
  el.innerHTML = html; el.classList.add('on');
  const b = el.querySelector('#wgStart'); if (b) b.onclick = () => H.send({ t: 'wgm', op: 'start' });
  if (blind) blind.classList.toggle('on', frozen() && G.k === 'hide');
}
const $id = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
