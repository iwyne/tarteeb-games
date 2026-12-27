// ===== أغراض باليد والقصة: سنارة، مطرقة، كتاب، فرشاة، صندوق... كلها مبنية هنا =====
import * as T from '../vendor/three.module.min.js';
import * as AV from './hero.js';
const TAU = Math.PI * 2, PI = Math.PI, M = {}, G = {};
const mat = (k, o) => M[k] || (M[k] = new T.MeshStandardMaterial(o)), geo = (k, f) => G[k] || (G[k] = f());
export const MT = { wood: () => mat('wood', { color: 0x7a5236, roughness: .8 }), dark: () => mat('dark', { color: 0x2b2622, roughness: .7 }), brass: () => mat('brass', { color: 0xc79a55, metalness: 1, roughness: .3 }), steel: () => mat('steel', { color: 0xaab4bf, metalness: .9, roughness: .35 }), cloth: c => mat('cl' + c, { color: c, roughness: .85 }), glow: (c = 0x54e0d2, k = 1.4) => mat('gl' + c + k, { color: c, emissive: c, emissiveIntensity: k, roughness: .2 }), paper: () => mat('paper', { color: 0xf4ecd8, roughness: .9, side: T.DoubleSide }), stone: () => mat('stone', { color: 0x9a94a8, roughness: .9, flatShading: true }) };
const me = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; return o; };
const box = (a, b, c) => geo(`b${a},${b},${c}`, () => new T.BoxGeometry(a, b, c)), cyl = (a, b, h, s = 10) => geo(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)), ball = (r, s = 14) => geo(`s${r}`, () => new T.SphereGeometry(r, s, s * .7 | 0)), tor = (r, t, a = TAU) => geo(`t${r},${t},${a}`, () => new T.TorusGeometry(r, t, 8, 28, a));
const add = (...a) => { const g = new T.Group(); a.forEach(x => g.add(x)); return g; };
// المحور +y لفوق من راحة اليد
const MAKE = {
  rod: () => { const g = add(me(cyl(.016, .02, .34), MT.dark(), 0, .02, 0), me(cyl(.004, .012, 2.1, 7), MT.wood(), 0, 1.2, 0), me(cyl(.04, .04, .05), MT.brass(), .03, .12, 0, 0, 0, PI / 2)), tip = new T.Object3D(); tip.position.set(0, 2.25, 0); g.add(tip); g.userData.tip = tip; return g; },
  hammer: () => add(me(cyl(.016, .02, .36), MT.wood(), 0, .14, 0), me(box(.07, .07, .17), MT.steel(), 0, .33, 0)),
  book: () => { const g = new T.Group(); for (const s of [-1, 1]) { g.add(me(box(.17, .014, .25), MT.cloth(0x5a1f38), s * .085, 0, 0, 0, 0, s * .22)); g.add(me(box(.155, .02, .23), MT.paper(), s * .08, .018, 0, 0, 0, s * .22)); } return g; },
  brush: () => add(me(cyl(.008, .012, .26, 7), MT.wood(), 0, .1, 0), me(cyl(.004, .018, .06, 7), MT.cloth(0xd0632a), 0, .25, 0)),
  cane: () => add(me(cyl(.014, .016, .92), MT.wood(), 0, -.38, 0), me(tor(.05, .015, PI), MT.brass(), .05, .08, 0)),
  crate: () => { const g = add(me(box(.42, .34, .34), MT.wood())); for (const y of [-.12, .12]) g.add(me(box(.44, .04, .36), MT.dark(), 0, y, 0)); return g; },
  tray: () => { const g = add(me(cyl(.17, .15, .02, 22), MT.brass())); for (let i = 0; i < 3; i++) g.add(me(cyl(.028, .02, .04), MT.cloth(0xf4f1ea), Math.cos(i * 2.1) * .09, .03, Math.sin(i * 2.1) * .09)); g.add(me(cyl(.03, .05, .12), MT.brass(), 0, .07, 0)); return g; },
  feed: () => add(me(ball(.07), MT.cloth(0xb98a50)), me(cyl(.06, .05, .05), MT.cloth(0x8a5a2e), 0, .05, 0)),
  lantern: () => add(me(cyl(.05, .06, .13, 6), MT.glow(0xffb060, 1.6), 0, -.13, 0), me(cyl(.07, .05, .03, 6), MT.brass(), 0, -.05, 0), me(tor(.035, .006), MT.brass(), 0, -.01, 0)),
  orb: () => add(me(ball(.13), MT.glow(0x8ff5e8, 1.8))), ball: () => add(me(ball(.17, 18), MT.cloth(0xd0632a)), me(tor(.171, .012), MT.cloth(0xf4f1ea))),
  // أشياء القصة بالأرض
  gear: () => { const g = add(me(tor(.34, .09), MT.brass()), me(cyl(.1, .1, .12), MT.steel(), 0, 0, 0, PI / 2)); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.add(me(box(.12, .15, .15), MT.brass(), Math.cos(a) * .45, Math.sin(a) * .45, 0, 0, 0, a)); } for (let i = 0; i < 3; i++) g.add(me(box(.05, .6, .06), MT.brass(), 0, 0, 0, 0, 0, i / 3 * PI)); return g; },
  driftwood: () => add(me(cyl(.1, .15, 1.3, 7), MT.cloth(0xa8967e), 0, .12, 0, 0, .3, PI / 2 - .08), me(cyl(.03, .07, .5, 6), MT.cloth(0xa8967e), .2, .3, 0, 0, 0, -.7)),
  page: () => { const g = new T.Group(), m = me(geo('pg', () => { const q = new T.PlaneGeometry(.36, .5, 6, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .03); q.computeVertexNormals(); return q; }), MT.paper(), 0, .5, 0, -.5); g.add(m); for (let i = 0; i < 5; i++) g.add(me(box(.24 - (i % 2) * .06, .012, .004), MT.dark(), 0, .62 - i * .06, .02 + .034 * (2 - i) * -.55, -.5)); return g; },
  tome: () => { const g = MAKE.book(); g.scale.setScalar(2.4); const o = add(me(cyl(.3, .4, .9, 8), MT.stone(), 0, .45, 0), g); g.position.y = .98; g.rotation.x = .35; return o; }
};
export const prop = k => { const g = (MAKE[k] || MAKE.ball)(); g.name = k; return g; };
// تركيب بيد الشخصية: [عظمة، إزاحة، دوران] بوضعية الأساس
const FIT = { rod: ['hand_r', [0, -.02, .07], [1.05, 0, 0]], hammer: ['hand_r', [0, -.03, .07], [1.45, 0, 0]], book: ['hand_l', [.04, -.02, .12], [.5, 0, 0]], brush: ['hand_r', [0, -.03, .06], [1.3, 0, 0]], cane: ['hand_r', [0, -.05, .05], [0, 0, 0]], crate: ['hand_r', [.0, -.1, .22], [0, 0, 0]], tray: ['hand_l', [0, .04, .14], [0, 0, 0]], feed: ['hand_r', [0, -.07, .04], [0, 0, 0]], lantern: ['hand_r', [0, -.05, .03], [0, 0, 0]], orb: ['hand_r', [0, -.05, .1], [0, 0, 0]], ball: ['hand_r', [0, -.08, .12], [0, 0, 0]] };
// يتبع اليد بمحاور العالم: ثابت الشكل مع كل حركة، ما يحتاج محاور العظم
const v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion();
export function hold(ch, k) { if (ch.pr && ch.pr.k === k) return ch.pr; if (ch.pr) { ch.pr.o.removeFromParent(); ch.pr = null; } if (!k || !ch.by) return null; const o = prop(k); ch.root.add(o); return (ch.pr = { k, o }); }
// العصا والسنارة والمطرقة: اتجاهها من المرفق لليد، والباقي واقف
const ALONG = { rod: .62, hammer: .2, brush: .3 };
export function carry(ch) { const p = ch.pr; if (!p || !ch.by) return; const f = FIT[p.k] || FIT.ball, hd = ch.by[f[0]], el = ch.by[f[0].replace('hand', 'lowerarm')]; hd.getWorldPosition(v); el.getWorldPosition(w); const r = ch.root; w.subVectors(v, w).normalize(); r.worldToLocal(v); r.getWorldQuaternion(q).invert(); w.applyQuaternion(q); v.addScaledVector(w, .075); p.o.position.copy(v); if (p.k in ALONG) { const up = ALONG[p.k]; w.y += up; w.normalize(); q2.setFromUnitVectors(UP, w); p.o.quaternion.slerp(q2, p.n ? .5 : 1); p.n = 1; } else if (p.k === 'book') p.o.rotation.set(.55, 0, 0); else p.o.rotation.set(0, 0, 0); }
const UP = new T.Vector3(0, 1, 0);
