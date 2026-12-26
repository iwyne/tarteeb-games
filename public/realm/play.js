// ===== ربط الأماكن الحية باللعب: الأزرار، المركب، المنظار، البلاط، الاكتشافات، والرفيق =====
import * as T from '../vendor/three.module.min.js';
import { NOTES } from './places.js';
import { Life } from './life.js';
import { U } from './mats.js';
import { E } from './ui.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), v = new T.Vector3();
export function play(R, W) {
  const C = W.C, P = C.places, L = R.L, F = P.F, B = P.boat, life = new Life(W.scene, L, C, R.mob), X = { life, places: P, metal: [...(C.metal || []), R.M.brass] }; for (const m of X.metal) { m.emissive.set(0x8a5a24); m.emissiveIntensity = 0; } let lastRy = null, seq = 0;
  const pos = f => [f.x, f.h + 1, f.z], found = id => !!(R.q_ && R.q_.finds && R.q_.finds.includes(id));
  // أول مرة: قصة المكان ومكافأته من السيرفر. بعدها القصة بس
  X.find = (id, quiet) => { const f = F[id]; if (!found(id)) { send({ t: 'wq', op: 'find', i: id }); if (!R.pid) R.ui.story(f); } else if (!quiet) R.ui.story(f); };
  // ---------- المركب ----------
  const taken = i => { for (const o of R.P.values()) if (o.id !== R.me && o.bs === i) return true; return false; }, seatAt = i => { const s = P.seatsB[i]; return B.g.localToWorld(v.set(s[0], s[1], s[2])); };
  function board() { if (!B.docked) return; let i = P.seatsB.findIndex((_, i) => !taken(i)); if (i < 0) return R.ui.say('المركب مليان، يرجع بعد دقيقتين'); R.sitHere({ boat: 1, x: 0, y: 0, z: 0, ry: 0, i, mv: () => { const p = seatAt(i); return [p.x, p.y, p.z, B.g.rotation.y]; }, n: () => B.docked ? `يمشي بعد ${Math.ceil(B.left)} ث` : `الوصول بعد ${Math.ceil(B.left)} ث`, b: () => B.docked ? 'انزل' : 'ارجع للمرسى', off: leave }); R.sound.at('st_wood1', null, .5); lastRy = B.g.rotation.y; }
  function leave() { const me = R.me_(); if (B.docked) { R.sit = null; const q = P.pier; me.g.position.set(q.x, q.y, q.z); me.y = q.y; me.g.rotation.y = q.ry + Math.PI; } else R.travel('arrive'); }
  // ---------- المنظار: تشوف الأحياء، وكل حي كم باقي لك فيه ----------
  function scope() {
    const f = F.scope, o = document.createElement('div'), K = {}; o.className = 'scp'; o.innerHTML = '<i class="vg"></i><p>اسحب تلف. الرقم = أماكن ما اكتشفتها</p><button class="bt">نزّل المنظار</button>'; for (const i of L.isles) { if (i.hidden && !found('stone')) continue; const n = L.finds.filter(q => !found(q.id) && Math.hypot(q.x - i.x, q.z - i.z) < i.r + 1).length, d = document.createElement('span'); d.innerHTML = `${E(i.n)}${n ? `<em>${n}</em>` : ''}`; o.appendChild(d); K[i.id] = [d, i]; }
    R.ui.root.appendChild(o); R.ui.root.classList.add('cine'); R.freeze = true; const y0 = R.yaw, p0 = R.pitch, key = R.onKey; let fov = R.cam.fov, sy = 0, sp = .14; R.yaw = 0; R.pitch = .14; R.sound.fx('mechanical-switch-light', .5);
    const end = () => { o.remove(); R.ui.root.classList.remove('cine'); R.freeze = false; R.camHook = null; R.yaw = y0; R.pitch = p0; R.onKey = key; R.scoping = null; }; R.scoping = end; o.querySelector('button').onclick = end; R.onKey = k => { if (k === 'escape' || k === 'e' || k === 'ث') { end(); return true; } return false; };
    R.camHook = (c, dt) => { const k = 1 - Math.exp(-dt * 9); sy += wrap(R.yaw - sy) * k; sp += (R.pitch - sp) * k; P.dyn.scope.g.rotation.y = sy; R.hideMe = true; P.dyn.scope.t.rotation.x = sp; const cp = Math.cos(sp); c.position.set(L.tower.x + Math.sin(sy) * 6.4, f.h + 2.1, L.tower.z + Math.cos(sy) * 6.4); c.lookAt(c.position.x + Math.sin(sy) * cp, c.position.y - Math.sin(sp), c.position.z + Math.cos(sy) * cp); const w = innerWidth < innerHeight ? 34 : 21; fov += (w - fov) * k; if (Math.abs(c.fov - fov) > .02) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); for (const id in K) { const [d, i] = K[id]; v.set(i.x, i.h + 7, i.z).project(c); const q = Math.min(innerWidth, innerHeight) * .4, on = v.z < 1 && Math.hypot(v.x * innerWidth / 2, v.y * innerHeight / 2) < q; d.style.display = on ? '' : 'none'; if (on) d.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; } return true; };
  }
  const clock = () => { const p = W.sky.hold != null ? W.sky.hold : (Date.now() % 24e5) / 24e5, m = Math.floor(p * 1440), h = Math.floor(m / 60), n = p < .25 ? ['الشروق', .25 - p] : p < .75 ? ['الغروب', .75 - p] : ['الشروق', 1.25 - p]; return `الساعة ${(h % 12) || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'صباحاً' : 'مساءً'}. باقي على ${n[0]} ${Math.max(1, Math.round(n[1] * 40))} دقيقة.`; };
  const act = {
    bell: ['دقه', () => { send({ t: 'wq', op: 'bell' }); X.find('bell', 1); }], sun: ['كم الساعة؟', () => { if (found('sun')) R.ui.story({ ...F.sun, d: clock() }); else X.find('sun'); }], wish: ['طيّر فانوس', () => { send({ t: 'wq', op: 'wish' }); X.find('wish', 1); }], scale: ['المسه', () => { P.dyn.scale.v += Math.random() < .5 ? 2.6 : -2.6; R.sound.fx('foley-glass-touch', .5, .7); X.find('scale'); }],
    well: ['نزّل الدلو', () => { const w = P.dyn.well; if (w.busy) return; w.busy = 1; w.to = 2.7; R.sound.fx('mechanical-switch-light', .4); setTimeout(() => { R.sound.at('splash2', pos(F.well), .55); }, 900); setTimeout(() => { w.to = 1.15; w.busy = 0; }, 2400); X.find('well'); }], scope: ['ناظر', () => { scope(); X.find('scope', 1); }], mirror: ['شوف شكلك', () => { X.find('mirror', 1); R.ui.open('studio'); }], stone: ['اقرا', () => X.find('stone')]
  };
  X.spots = S => {
    for (const id in act) { const f = F[id]; S.push({ id: 'fd' + id, x: f.x, y: f.h, z: f.z, r: id === 'scope' ? 1.6 : 2.7, n: f.n, b: act[id][0], f: act[id][1] }); }
    const q = P.pier; S.push({ id: 'boat', x: q.x, y: q.y, z: q.z, r: 3, dyn: 1, n: () => B.docked ? `مركب المدينة، يمشي بعد ${Math.ceil(B.left)} ث` : `المركب يوصل بعد ${Math.ceil(B.left)} ث`, b: () => B.docked ? 'اركب' : '', i: 1, f: board });
  };
  // ---------- كل لقطة ----------
  X.pre = (dt, t) => {
    P.swings.forEach(s => { s.busy = false; for (const o of R.P.values()) if (o.id === R.me ? R.sit === s.s : o.sw === s) s.busy = true; }); P.update(dt, t, R.now(), U.night.value, R.cam.position); const ry = B.g.rotation.y; if (R.sit && R.sit.boat) { R.yaw += wrap(ry - (lastRy == null ? ry : lastRy)); if (B.docked !== X.dk && B.docked) R.ui.say('وصلنا المرسى. انزل، أو خلك للفة ثانية'); } lastRy = ry; if (B.docked !== X.dk) { if (X.dk != null) R.sound.at('bell2', [B.g.position.x, 1, B.g.position.z], .5); X.dk = B.docked; }
    if (R.sit && R.sit.swing && !X.sw) { X.sw = 1; X.find('swing', 1); } else if (!R.sit) X.sw = 0;
  };
  X.post = (dt, t) => {
    const bx = B.g.position.x, bz = B.g.position.z, br = B.g.rotation.y, c = Math.cos(br), s = Math.sin(br);
    for (const o of R.P.values()) {
      const p = o.g.position;
      if (o.id !== R.me) { // ركاب المركب والمرجيحة: نثبتهم بمقاعدهم عشان ما يتأخرون عنها
        if (o.na === 7) { const dx = o.tx - bx, dz = o.tz - bz, x = dx * c - dz * s, z = dx * s + dz * c; if (Math.abs(x) < 2.6 && Math.abs(z) < 5.6 && Math.abs(o.ty - B.g.position.y) < 1.2) { if (o.bs == null) { let b = 9; P.seatsB.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[2] - z) + (taken(i) ? 5 : 0); if (d < b) { b = d; o.bs = i; } }); } } else o.bs = null; if (o.sw === undefined || o.sw === null) o.sw = P.swings.find(q => Math.hypot(q.s.x - o.tx, q.s.z - o.tz) < 1.5 && Math.hypot(q.s.x - o.tx, q.s.z - o.tz) <= Math.min(...P.swings.map(w => Math.hypot(w.s.x - o.tx, w.s.z - o.tz)))) || null; } else { o.bs = null; o.sw = null; }
        if (o.bs != null) { p.copy(seatAt(o.bs)); o.g.rotation.y = br; } else if (o.sw) { const q = o.sw.s.mv(); p.set(q[0], q[1] - .44, q[2]); }
      } else o.bs = R.sit && R.sit.boat ? R.sit.i : null;
      // البلاط اللي يغني
      if (Math.abs(p.x - F.notes.x) < 6 && Math.abs(p.z - F.notes.z) < 6) P.tiles.forEach((q, i) => { const on = Math.hypot(p.x - q.x, p.z - q.z) < .5 && Math.abs(p.y - q.y) < .3; if (on && !q.on.has(o.id)) { q.on.add(o.id); q.k = 1; R.sound.note(NOTES[i], o.id === R.me ? .55 : .35); if (o.id === R.me) { seq = i === seq ? seq + 1 : i === 0 ? 1 : 0; if (seq === 8) { seq = 0; P.tiles.forEach((w, j) => setTimeout(() => { w.k = 1; }, j * 70)); X.find('notes'); } } } else if (!on) q.on.delete(o.id); }); else P.tiles.forEach(q => q.on.delete(o.id));
      if (o.pet && o.pet.act !== o.pa) { o.pa = o.pet.act; if (['call', 'flutter', 'look', 'chew', 'stretch', 'puff'].includes(o.pa) && Math.random() < .35 && p.distanceToSquared(R.cam.position) < 200) R.sound.pet(o.pet.kind, o.pet.g.position); }
    }
    if ((X.mt = (X.mt || 0) - dt) < 0) { X.mt = .5; for (const m of X.metal) m.emissiveIntensity = U.night.value * .34; } // النحاس ما يسودّ بالليل
    life.update(dt, t, R.me_().g.position, R);
  };
  X.fx = m => {
    if (m.k === 'bell') { P.dyn.bell.v += 7; R.sound.at('bell', pos(F.bell), .9); } else if (m.k === 'wish') { P.addWish(m); R.sound.fx('shimmer-long-bright', Math.hypot(m.x - R.me_().g.position.x, m.z - R.me_().g.position.z) < 20 ? .3 : 0); }
  };
  return X;
}
