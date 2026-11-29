// ===== أشياء تتفاعل معها بالساحة: مرجيحة، نطّاطة، كورة كبيرة، جمل يمشي، جلسة قهوة، صندوق اليوم =====
// المرجيحة والجمل يمشون حسب الوقت (Date.now) فكل الأجهزة تشوفهم بنفس المكان.
import * as T from './vendor/three.module.min.js';
import { makeBall } from './wgames.js';

let H = null, P = null;
const lam = c => new T.MeshLambertMaterial({ color: c });
const add = (g, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
export const SWING = { x: -12.5, z: 6, len: 3, top: 4.4 }, TRAMP = { x: 10, z: 9.5, r: 1.9, h: .6 }, COFFEE = { x: -10.5, z: -7.5 }, CHEST = { x: -4, z: 17 }, CAMEL_R = 26.5;
const swingA = t => Math.sin(t / 1000 * 1.9) * .75;
const camelA = t => (t / 1000) * .045;

export function build(sc, h) {
  H = h; P = { sc, riders: 0 }; const W = h.W, wood = lam(0x6b4423), rope = lam(0xd8c8a0);
  // المرجيحة
  const sw = new T.Group(); sw.position.set(SWING.x, 0, SWING.z); sc.add(sw);
  for (const s of [-1, 1]) for (const k of [-1, 1]) { const l = add(sw, new T.CylinderGeometry(.1, .12, 4.8, 8), wood, s * 1.6 + k * .02, 2.2, k * .9); l.rotation.x = -k * .2; }
  const beam = add(sw, new T.CylinderGeometry(.12, .12, 3.6, 8), wood, 0, SWING.top, 0); beam.rotation.z = Math.PI / 2;
  const arm = new T.Group(); arm.position.y = SWING.top; sw.add(arm);
  for (const s of [-.5, .5]) add(arm, new T.CylinderGeometry(.03, .03, SWING.len, 5), rope, s, -SWING.len / 2, 0);
  add(arm, new T.BoxGeometry(1.3, .1, .5), lam(0xe8362d), 0, -SWING.len, 0);
  P.arm = arm; W.colliders.push({ x: SWING.x - 1.6, z: SWING.z, r: .5 }, { x: SWING.x + 1.6, z: SWING.z, r: .5 });
  // النطّاطة
  const tr = new T.Group(); tr.position.set(TRAMP.x, 0, TRAMP.z); sc.add(tr);
  add(tr, new T.CylinderGeometry(TRAMP.r, TRAMP.r, .12, 28), lam(0x2a6fe0), 0, TRAMP.h - .06, 0);
  const rim = add(tr, new T.TorusGeometry(TRAMP.r, .12, 8, 32), lam(0xffc928), 0, TRAMP.h, 0); rim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(tr, new T.CylinderGeometry(.06, .06, TRAMP.h, 6), lam(0x16130f), Math.cos(a) * TRAMP.r * .95, TRAMP.h / 2, Math.sin(a) * TRAMP.r * .95); }
  P.trMat = tr.children[0];
  // جلسة القهوة: سدو + نار + دلة
  const cf = new T.Group(); cf.position.set(COFFEE.x, 0, COFFEE.z); sc.add(cf);
  const rug = add(cf, new T.PlaneGeometry(4.2, 3.2), new T.MeshLambertMaterial({ map: h.sadu() }), 0, .03, 0); rug.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { add(cf, new T.BoxGeometry(.8, .4, 3), lam(0x8a1c1c), s * 1.7, .2, 0); add(cf, new T.BoxGeometry(.25, .55, 3), lam(0x8a1c1c), s * 2.05, .5, 0); }
  h.fire(sc, COFFEE.x, COFFEE.z); W.colliders.pop(); W.colliders.push({ x: COFFEE.x, z: COFFEE.z, r: .6 });
  const gold = new T.MeshLambertMaterial({ color: 0xd9a63a, emissive: 0x2a1a04 }); const dl = new T.Group(); dl.position.set(.75, 0, .2); cf.add(dl);
  add(dl, new T.CylinderGeometry(.14, .22, .34, 12), gold, 0, .17, 0); add(dl, new T.ConeGeometry(.15, .2, 12), gold, 0, .44, 0); const sp = add(dl, new T.CylinderGeometry(.03, .04, .32, 6), gold, .2, .32, 0); sp.rotation.z = -.9;
  // صندوق اليوم
  const ch = new T.Group(); ch.position.set(CHEST.x, 0, CHEST.z); sc.add(ch);
  add(ch, new T.BoxGeometry(1.3, .75, .85), lam(0x8a4a1c), 0, .375, 0);
  const lid = new T.Group(); lid.position.set(0, .75, -.42); ch.add(lid); const lm = add(lid, new T.CylinderGeometry(.42, .42, 1.3, 14, 1, false, 0, Math.PI), lam(0x9a5a24), 0, 0, .42); lm.rotation.z = Math.PI / 2;
  for (const x of [-.45, .45]) add(ch, new T.BoxGeometry(.1, .8, .9), lam(0xffc928), x, .4, 0);
  const glow = new T.PointLight(0xffc928, 2, 5); glow.position.set(0, 1.2, 0); ch.add(glow);
  P.lid = lid; P.chestGlow = glow; W.colliders.push({ x: CHEST.x, z: CHEST.z, r: .8 });
  // الجمل
  P.camel = makeCamel(h.sadu()); sc.add(P.camel.g); P.camelCol = { x: 0, z: 0, r: 1.3 }; W.colliders.push(P.camelCol);
  // الكورة الكبيرة
  P.ball = makeBall(sc, true);
  return P;
}
// جمل (للساحة وسباق الهجن): {g, legs, walk(t, speed)}
export function makeCamel(saduTex, col = 0xc8935a) {
  const cm = new T.Group(), fur = lam(col), dark = lam(0x8a5a2e);
  add(cm, new T.SphereGeometry(1, 16, 12), fur, 0, 1.75, 0).scale.set(.75, .62, 1.35);
  add(cm, new T.SphereGeometry(.5, 12, 10), fur, 0, 2.4, 0).scale.set(1, .9, 1.2);
  const nk = add(cm, new T.CylinderGeometry(.18, .28, 1.3, 10), fur, 0, 2.3, 1.15); nk.rotation.x = .75;
  add(cm, new T.SphereGeometry(.3, 12, 10), fur, 0, 2.85, 1.6).scale.set(.8, .8, 1.3);
  for (const s of [-1, 1]) add(cm, new T.SphereGeometry(.06, 6, 5), lam(0x16130f), s * .17, 2.95, 1.78);
  const legs = [];
  for (const [x, z] of [[-.4, .8], [.4, .8], [-.4, -.8], [.4, -.8]]) { const lg = new T.Group(); lg.position.set(x, 1.4, z); cm.add(lg); add(lg, new T.CylinderGeometry(.1, .08, 1.4, 8), dark, 0, -.7, 0); legs.push(lg); }
  if (saduTex) add(cm, new T.BoxGeometry(1.15, .25, 1), new T.MeshLambertMaterial({ map: saduTex }), 0, 2.85, -.05);
  return { g: cm, legs, walk(t, sp) { const k = Math.min(1, sp / 3), f = 260 / Math.max(.6, sp / 3); legs.forEach((l, i) => { l.rotation.x = Math.sin(t / f + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .45 * k; }); } };
}
// ===== الحيوانات الأليفة (تمشي ورا صاحبها، كل جهاز يحرّكها عنده) =====
export const PET_N = ['بدون', 'قطة', 'صقر', 'غزال', 'خروف'], PET_P = { 1: 250, 2: 600, 3: 400, 4: 250 };
export function makePet(kind) {
  const g = new T.Group(), parts = {};
  if (kind === 1) { // قطة
    const fur = lam(0xe8a25a), wht = lam(0xfff4e6);
    add(g, new T.SphereGeometry(.22, 12, 10), fur, 0, .3, 0).scale.set(1, .9, 1.5);
    const hd = add(g, new T.SphereGeometry(.17, 12, 10), fur, 0, .48, .3); for (const s of [-1, 1]) { const e = add(g, new T.ConeGeometry(.06, .12, 4), fur, s * .09, .63, .3); e.rotation.y = Math.PI / 4; add(g, new T.SphereGeometry(.025, 6, 5), lam(0x16130f), s * .06, .5, .45); }
    add(g, new T.SphereGeometry(.07, 8, 6), wht, 0, .44, .44);
    const tl = new T.Group(); tl.position.set(0, .35, -.3); g.add(tl); const t = add(tl, new T.CylinderGeometry(.03, .04, .45, 6), fur, 0, .2, -.05); t.rotation.x = -.5; parts.tail = tl;
    for (const [x, z] of [[-.1, .17], [.1, .17], [-.1, -.17], [.1, -.17]]) add(g, new T.CylinderGeometry(.04, .04, .18, 6), fur, x, .09, z);
    parts.head = hd;
  } else if (kind === 2) { // صقر (يطير جنب الكتف)
    const br = lam(0x8a6a4a), lt = lam(0xe8dcc8);
    add(g, new T.SphereGeometry(.16, 12, 10), br, 0, 0, 0).scale.set(.9, 1, 1.4); add(g, new T.SphereGeometry(.11, 10, 8), lt, 0, .1, .17);
    add(g, new T.ConeGeometry(.04, .1, 6), lam(0xffc928), 0, .08, .3).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) add(g, new T.SphereGeometry(.022, 6, 5), lam(0x16130f), s * .055, .14, .25);
    const wL = new T.Group(), wR = new T.Group(); g.add(wL, wR);
    for (const [w, s] of [[wL, 1], [wR, -1]]) { const m = add(w, new T.BoxGeometry(.45, .03, .22), br, s * .24, 0, 0); m.rotation.z = s * .1; }
    add(g, new T.BoxGeometry(.16, .03, .2), br, 0, -.02, -.25); parts.wings = [wL, wR];
  } else if (kind === 3) { // غزال
    const fur = lam(0xd8a066), wht = lam(0xfff4e6);
    add(g, new T.SphereGeometry(.25, 12, 10), fur, 0, .62, 0).scale.set(.8, .85, 1.5); add(g, new T.SphereGeometry(.16, 10, 8), wht, 0, .55, -.05).scale.set(.9, .7, 1.4);
    const nk = add(g, new T.CylinderGeometry(.06, .09, .4, 8), fur, 0, .85, .3); nk.rotation.x = .45;
    const hd = add(g, new T.SphereGeometry(.12, 10, 8), fur, 0, 1.05, .42); hd.scale.set(.85, .9, 1.3);
    for (const s of [-1, 1]) { const h2 = add(g, new T.CylinderGeometry(.012, .02, .3, 5), lam(0x2a1a10), s * .05, 1.25, .38); h2.rotation.x = -.35; h2.rotation.z = -s * .2; add(g, new T.SphereGeometry(.02, 6, 5), lam(0x16130f), s * .07, 1.09, .52); }
    for (const [x, z] of [[-.1, .25], [.1, .25], [-.1, -.25], [.1, -.25]]) add(g, new T.CylinderGeometry(.03, .025, .5, 6), fur, x, .25, z);
    parts.head = hd;
  } else if (kind === 4) { // خروف
    const wool = lam(0xf4efe6), face = lam(0x3a2a22);
    for (let i = 0; i < 7; i++) add(g, new T.SphereGeometry(.18, 10, 8), wool, Math.cos(i) * .12, .42 + Math.sin(i * 2) * .05, Math.sin(i) * .18);
    const hd = add(g, new T.SphereGeometry(.12, 10, 8), face, 0, .45, .3); hd.scale.set(.9, 1, 1.2);
    for (const s of [-1, 1]) { add(g, new T.SphereGeometry(.05, 6, 5), face, s * .12, .5, .27).scale.set(1.4, .6, .8); add(g, new T.SphereGeometry(.02, 6, 5), lam(0xffffff), s * .05, .5, .41); }
    for (const [x, z] of [[-.1, .15], [.1, .15], [-.1, -.15], [.1, -.15]]) add(g, new T.CylinderGeometry(.035, .035, .26, 6), face, x, .13, z);
    parts.head = hd;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, kind, parts, t: Math.random() * 10, vx: 0, vz: 0 };
}
// تحريك الحيوان ورا صاحبه
export function petStep(p, owner, dt) {
  const o = owner.g.position, ry = owner.g.rotation.y, fly = p.kind === 2;
  const off = fly ? [.55, 0] : [.85, -.9], tx = o.x + Math.cos(ry) * off[0] * -1 + Math.sin(ry) * off[1], tz = o.z + Math.sin(ry) * off[0] + Math.cos(ry) * off[1];
  const g = p.g, dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz);
  if (d > 12) { g.position.set(tx, 0, tz); }
  const sp = d > .25 ? Math.min(9, d * 3.2) : 0; if (sp) { g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; const a = Math.atan2(dx, dz); let r = a - g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); g.rotation.y += r * Math.min(1, dt * 8); }
  else { let r = ry - g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); g.rotation.y += r * Math.min(1, dt * 2); }
  p.t += dt; const moving = sp > .3;
  if (fly) { g.position.y = (owner.y || 0) + 2.75 + Math.sin(p.t * 2.2) * .12; const f = Math.sin(p.t * (moving ? 18 : 9)) * (moving ? .7 : .35); p.parts.wings[0].rotation.z = f; p.parts.wings[1].rotation.z = -f; }
  else { g.position.y = (owner.y || 0) * .0 + (moving ? Math.abs(Math.sin(p.t * 12)) * .06 : 0); if (p.parts.tail) p.parts.tail.rotation.y = Math.sin(p.t * 3) * .5; if (p.parts.head && !moving) p.parts.head.rotation.y = Math.sin(p.t * .7) * .4; }
}
export function setBall(b) { if (P && P.ball) P.ball.set(b); }
export function camelPos(t = Date.now()) { const a = camelA(t); return { x: Math.cos(a) * CAMEL_R, z: Math.sin(a) * CAMEL_R, ry: -a }; }
export function swingSeat(t = Date.now()) { const a = swingA(t); return { x: SWING.x, y: SWING.top - Math.cos(a) * SWING.len, z: SWING.z + Math.sin(a) * SWING.len, a }; }

export function update(dt) {
  if (!P) return; const t = Date.now();
  P.arm.rotation.x = swingA(t);
  const c = camelPos(t); P.camel.g.position.set(c.x, 0, c.z); P.camel.g.rotation.y = c.ry; P.camelCol.x = c.x; P.camelCol.z = c.z;
  P.camel.walk(t, 2.2);
  if (P.ball) P.ball.update(dt);
  if (P.chestGlow) P.chestGlow.intensity = 1.5 + Math.sin(t / 300) * .6;
  if (P.lidOpen) P.lid.rotation.x = Math.max(-1.9, P.lid.rotation.x - dt * 5); else P.lid.rotation.x = Math.min(0, P.lid.rotation.x + dt * 3);
}
export function groundAt(x, z) { return Math.hypot(x - TRAMP.x, z - TRAMP.z) < TRAMP.r ? { h: TRAMP.h, b: 13 } : { h: 0 }; }
export function near(x, z) { // وش الشي اللي جنبك؟
  const d = (a, b) => Math.hypot(x - a, z - b), c = camelPos();
  if (d(c.x, c.z) < 2.6) return { id: 'camel', title: 'الجمل', btn: 'اركب' };
  if (d(SWING.x, SWING.z + 1.5) < 2.4 || d(SWING.x, SWING.z - 1.5) < 2.4 || d(SWING.x, SWING.z) < 1.2) return { id: 'swing', title: 'المرجيحة', btn: 'تمرجح' };
  if (d(COFFEE.x, COFFEE.z) < 3.2) return { id: 'coffee', title: 'جلسة القهوة', btn: 'اقعد وتقهوى' };
  if (d(CHEST.x, CHEST.z) < 2.2) return { id: 'chest', title: 'صندوق اليوم', btn: 'افتحه' };
  return null;
}
export function chestOpen(on) { if (P) P.lidOpen = on; }
export function ballNear(x, z) { if (!P || !P.ball) return false; const p = P.ball.m.position; return Math.hypot(p.x - x, p.z - z) < 2.4; }
export function leave() { P = null; }
