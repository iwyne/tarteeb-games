// ===== إضافات الشخصية: رداء، أجنحة، هالات، وحركات جديدة، والرفقاء (الحيوانات) =====
import * as T from '../vendor/three.module.min.js';
import * as AV from './hero.js';
import { back, head } from './gear4.js';
import { aura } from './hero-fx.js';
const TAU = Math.PI * 2, Q = () => new T.Quaternion(), V3 = (...a) => new T.Vector3(...a);
const MC = {}, mat = (k, o) => MC[k] || (MC[k] = new T.MeshStandardMaterial(o));
const brass = () => mat('br', { color: 0xc79a55, metalness: 1, roughness: .28 }), GEO = {}, geo = (k, f) => GEO[k] || (GEO[k] = f());

// ---------- الحركات: نحددها بزوايا على محاور الجسم فوق وضعية الوقوف ----------
export function clips() {} // الحركات صارت بملف moves.js

// ---------- الملحقات ----------
const WG = {};
export function ext(by, rg, L, ch) {
  const F = []; let last = null, sp = 0; const wp = V3();
  if (L.bk === 2 || L.bk === 3) { // جناحين بريش وثلاث مفاصل، يرفرفون مع الركض وينضمون وأنت واقف
    const an = AV.anchor(by, 'spine_03', AV.skid(L)); an.position.addScaledVector(new T.Vector3(0, 0, 0), 0); const hold = new T.Group(); an.add(hold); hold.position.set(0, .10, L.g ? -.135 : -.165);
    AV.file('wings' + L.bk).then(H => { if (ch.st.dead) return; const G = WG[L.bk] || (WG[L.bk] = AV.petGeo(H.parts.m)), b = {}, B = H.sk.map(j => { const o = new T.Bone(), q = j.p >= 0 ? H.sk[j.p].t : [0, 0, 0]; o.position.set(j.t[0] - q[0], j.t[1] - q[1], j.t[2] - q[2]); b[j.n] = o; return o; }); H.sk.forEach((j, i) => { if (j.p >= 0) B[j.p].add(B[i]); }); const m = new T.SkinnedMesh(G[0], AV.material()); m.castShadow = true; hold.add(B[0]); m.bind(new T.Skeleton(B, H.sk.map(j => new T.Matrix4().makeTranslation(-j.t[0], -j.t[1], -j.t[2]))), new T.Matrix4()); m.boundingSphere = new T.Sphere(V3(), 1.4); hold.add(m); let t = 0, fd = 1; const dis = ch.dispose; ch.dispose = () => { m.skeleton.dispose(); m.material.dispose(); dis(); };
      F.push(dt => { const l = ch.st.lod; if (m.geometry !== G[l] && G[l]) m.geometry = G[l]; const air = ch.st.a === 8 || ch.st.a === 13, k = air ? 1 : Math.min(1, sp / 5); t += dt * (2.2 + k * 8); fd += ((air ? 0 : 1 - k * .55) - fd) * Math.min(1, dt * 4); const u = Math.sin(t), v = Math.sin(t - .8), x = Math.sin(t - 1.5), a = .07 + k * .42; for (const [s, q] of [['l', 1], ['r', -1]]) { b['wa_' + s].rotation.set(-1.25 + fd * .10, q * (.30 + fd * .62 + a * u * .4), q * (.55 - fd * .10 + a * u)); b['wb_' + s].rotation.set(0, q * fd * .12, q * (a * .5 * v - fd * .75)); b['wc_' + s].rotation.set(0, 0, q * (a * .5 * x - fd * .45)); } }); }).catch(() => {});
  }
  if (L.he > 7) aura(L.he, by, n => AV.anchor(by, n, AV.skid(L)), ch, F);
  if (L.bk > 5) back(L.bk, by, rg, L, ch, F);
  if (L.hl) {
    const g = new T.Group(); g.position.set(0, 0, 0); rg.add(g); const hd = by.Head, hp = V3(); F.push(() => { hd.getWorldPosition(hp); rg.worldToLocal(hp); g.position.lerp(hp, .35); }); let t = 0;
    if (L.hl > 3) head(L.hl, g, F, ch);
    else if (L.hl === 1) { const m = new T.Mesh(geo('halo', () => new T.TorusGeometry(.19, .016, 8, 40)), mat('halo', { color: 0xe0b468, metalness: 1, roughness: .2, emissive: 0xc79a55, emissiveIntensity: .35 })); m.position.y = .335; g.add(m); F.push(dt => { t += dt; m.rotation.set(Math.PI / 2 + Math.sin(t) * .1, 0, t * .5); m.position.y = .335 + Math.sin(t * 1.6) * .015; }); }
    else if (L.hl === 2) { const S = [0, 1, 2, 3, 4].map(i => { const m = new T.Mesh(geo('oct', () => new T.OctahedronGeometry(1)), mat('star', { color: 0x9ff0e6, emissive: 0x3fd0c4, emissiveIntensity: .9, roughness: .2 })); m.scale.setScalar(.055 - i * .009); g.add(m); return m; }); F.push(dt => { t += dt; S.forEach((m, i) => { const a = t * 1.1 - i * .5; m.position.set(Math.cos(a) * .36, .13 + Math.sin(a * 2) * .06, Math.sin(a) * .36); m.rotation.y = t * 2; }); }); }
    else { const R = [0, 1, 2, 3].map(i => { const m = new T.Mesh(geo('slab', () => new T.CylinderGeometry(1, .9, .22, 8)), mat('mar', { color: 0xe6e3ea, roughness: .3 })); m.scale.setScalar(.15 - i * .031); m.position.y = .315 + i * .075; g.add(m); return m; }), c = new T.Mesh(geo('oct', () => new T.OctahedronGeometry(1)), mat('core', { color: 0xbff5ee, emissive: 0x54e0d2, emissiveIntensity: 1, roughness: .1 })); c.scale.set(.03, .055, .03); c.position.y = .655; g.add(c); F.push(dt => { t += dt; R.forEach((m, i) => { m.rotation.y += dt * (i & 1 ? -.9 : .9); m.position.y = .315 + i * .075 + Math.sin(t * 2 + i) * .008; }); }); }
  }
  if (!F.length && !L.bk) return null;
  return dt => { rg.getWorldPosition(wp); if (last && dt > 0) { const v = Math.hypot(wp.x - last.x, wp.z - last.z) / dt; sp += (Math.min(9, v) - sp) * Math.min(1, dt * 5); } last = (last || V3()).copy(wp); for (const f of F) f(dt, sp); };
}

