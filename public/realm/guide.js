// ===== أول 3 دقايق: راشد يستقبلك ويمشي معك: السوق (رفيقك الأول)، بركة الحظ (هديتك)، والبوابة (أول لعبة) =====
// ما يوقفك عن شي: لو وقفت ينتظرك، ولو رحت بعيد يناديك، وزر "بكمّل لحالي" موجود دايم. ولو طلعت يكمل من نفس المكان
import * as T from '../vendor/three.module.min.js';
import * as AV from './hero.js';
import { who } from './npcs.js';
import { wear } from './market.js';
import { img as petImg } from './pets.js';
const KEY = 'tarteeb-coach', TK = 'tarteeb-tour', D = Math.hypot, tev = k => { if (window.tev) window.tev(k); };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v15M5.500 12L12 18.500 18.500 12"/></svg>';
export const PETS = [[1, 'قطة', 'تتبعك بدون ما تعترف'], [4, 'خروف', 'جاي عشان الأكل بس']];
export function route(P, from, to) { // من جزيرة لجزيرة على الجسور
  const Q = [[from]], S = new Set(Q[0]); while (Q.length) { const p = Q.shift(), e = p[p.length - 1]; if (e === to) return p; for (const b of P.bridges) { const n = b.a === e ? b.b : b.b === e ? b.a : null; if (n && !b.lock && !S.has(n)) { S.add(n); Q.push([...p, n]); } } } return null;
}
export function guide(R) {
  if (R.LS.get(KEY) || R.coach) return false; const ui = R.ui, o = ui.root, mob = R.mob, me = () => R.me_(), P = R.city.C.P, G = R.city.ground, W = R.city, L = R.L;
  const life = W.C.stores.find(s => s.id === 'life'), M0 = { market: [life.x + (P.I.market.x - life.x) * .42, life.z + (P.I.market.z - life.z) * .42], heart: [P.I.heart.x + 4.6, P.I.heart.z + 6.2], tower: [L.gate.x + 3.4, L.gate.z + 7] };
  const st = { i: Math.min(R.LS.get(TK, 0), 5), t: 0, all: 0, path: null, wait: 0, call: 0, got: 0, done: 0, gap: .4 }; let yaw = R.yaw, turned = 0, p0 = me().g.position.clone(), said = {};
  // راشد نفسه، والثاني اللي عند بوابة الضفة نخفيه عنك لين تخلص الجولة
  const g = new T.Group(), ch = AV.build({ npc: 'rashid' }); g.add(ch.root); g.scale.setScalar(1.04); g.rotation.order = 'YXZ'; W.scene.add(g); let cur = -1; const act = a => { if (a !== cur) { cur = a; ch.set(a); } };
  const w = who('rashid'), tag = document.createElement('div'); tag.className = 'tag e-np'; tag.innerHTML = `<span class="bbs"></span><b>${w[0]}</b><small>${w[1]}</small>`; ui.$('.tags').appendChild(tag);
  const say = (x, ms = 5200) => { const b = tag.querySelector('.bbs'); b.innerHTML = '<div class="bb"></div>'; b.firstChild.textContent = x; clearTimeout(st.bt); st.bt = setTimeout(() => { b.innerHTML = ''; }, ms); ch.talk = Math.min(4, .8 + x.length * .06); }, once = (k, x, ms) => { if (said[k]) return; said[k] = 1; say(x, ms); };
  const place = (x, z) => { const y = G.at(x, z, 60); g.position.set(x, y == null ? me().y : y, z); };
  { const p = me().g.position, a = me().g.rotation.y; let x = p.x + Math.sin(a) * 3.6 + Math.cos(a) * .9, z = p.z + Math.cos(a) * 3.6 - Math.sin(a) * .9; const q = G.push(x, z, me().y); if (G.at(q[0], q[1], me().y) == null) q[0] = p.x, q[1] = p.z + 1.6; place(q[0], q[1]); g.rotation.y = Math.atan2(p.x - q[0], p.z - q[1]); }
  const c = document.createElement('div'); c.className = 'cch tgd'; c.setAttribute('role', 'status'); const a = document.createElement('div'); a.className = 'cmk'; a.hidden = true; a.innerHTML = ARROW + '<b></b>'; o.append(c, a); c.hidden = true; o.classList.add('tour');
  let hl = null; const light = s => { if (hl) hl.classList.remove('lit'); hl = s ? o.querySelector(s) : null; if (hl) hl.classList.add('lit'); };
  const box = () => !!(R.q_ && R.q_.box), hasPet = () => (R.cat && R.cat.own || []).some(k => k.startsWith('pet:') && k !== 'pet:0'), near = (p, d) => D(me().g.position.x - p[0], me().g.position.z - p[1]) < d;
  const S = [
    { x: mob ? 'حرّك الدايرة اللي تحت وتمشي' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> أو الأسهم تمشّيك', l: mob ? '.joy' : null, on: () => { act(5); say('يا هلا! نورت مدينة ترتيب. أنا راشد، حارسها.', 6500); }, ok: () => D(me().g.position.x - p0.x, me().g.position.z - p0.z) > 2.4, max: 30 },
    { x: mob ? 'اسحب الشاشة بأصبعك تلف حولك' : 'اسحب بالماوس تلف حولك، والعجلة تقرّب', on: () => say('لف وشوف وين وصلت. البحر حولنا من كل جهة.'), ok: () => turned > 1, max: 16 },
    { x: 'امش مع راشد للسوق', to: 'market', on: () => say('امش معي. فيه أحد ينتظرك بالسوق.'), mid: 'الجسور كلها توصل لقلب المدينة. مستحيل تضيع.', ok: () => st.pet, max: 240, at: () => { act(24); if (!st.asked) { st.asked = 1; pets(); } } },
    { x: 'امش مع راشد لبركة الحظ', to: 'heart', on: () => say(hasPet() ? 'والحين لبركة الحظ. كل يوم فيها هدية.' : 'الرفيق بينتظرك. تعال لبركة الحظ.'), mid: 'كل يوم تدخل المدينة، مر على البركة أول شي.', ok: () => box() && st.arr, max: 200, at: () => { act(24); if (box()) return; once('fount', 'مد يدك وخذ هديتك.'); if (!st.fx) { st.fx = 1; c.querySelector('p').textContent = mob ? 'قرّب من البركة والمس الزر اللي تحت' : 'قرّب من البركة واضغط E'; } } },
    { x: 'آخر شي: البوابة الكبيرة، فيها كل الألعاب', to: 'tower', on: () => say('باقي أهم شي. الألعاب كلها ورا بوابة وحدة.'), mid: 'شايف البرج؟ اللي يطلع فوقه يشوف المدينة كلها.', ok: () => st.arr && (near([L.gate.x, L.gate.z], 13) || ui.cur === 'gate'), max: 240, at: () => { act(24); once('gate', 'ادخل واختر لعبتك. وأول جولة هي اللي تفتح لك حساب.'); } },
    { x: 'المدينة لك. الخريطة توديك وين ما تبي', l: '[data-p=map]', on: () => { act(5); say('هنا أتركك. تبي شي؟ تلقاني عند بوابة الضفة.', 6500); }, ok: () => ui.cur === 'map', max: 9 }
  ];
  // الرفيق الأول هدية: قطة أو خروف. السيرفر يعطيه مرة وحدة، واللي عنده رفيق ما ياخذ ثاني
  function pets() {
    if (hasPet()) { say('ما شاء الله، رفيقك معك من قبل. كمّل.'); st.pet = 1; return; } say('هذولا بدون صاحب. اختر واحد يمشي معك.', 9000);
    c.innerHTML = `<p>اختر رفيقك الأول، هدية من راشد</p><div class="gp">${PETS.map(([k, n, d]) => `<button type="button" data-k="${k}"><img alt="" src="${petImg(k)}" onerror="this.remove()"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`; light();
    c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (st.ask) return; st.ask = b.dataset.k; send({ t: 'wq', op: 'first', p: +b.dataset.k }); setTimeout(() => { st.ask = 0; }, 2500); });
  }
  const fin = k => { o.classList.remove('tour'); R.LS.set(KEY, 1); R.LS.set(TK, 9); if (!st.pet && !hasPet()) R.LS.set('tarteeb-pet1', 1); R.coach = null; light(); clearTimeout(st.bt); c.classList.add('bye'); a.remove(); setTimeout(() => c.remove(), 350); if (R.city.live) R.city.live.folk.hide.delete('rashid'); let q = 0; const t0 = performance.now(), dir = g.rotation.y + 2.4; tag.style.display = 'none'; const out = () => { if (q) return; if (R.zone !== 'realm' || performance.now() - t0 > 2600) { q = 1; ch.dispose(); g.removeFromParent(); tag.remove(); return; } }; W.bye = dt => { out(); if (q) { W.bye = null; return; } g.rotation.y += Math.atan2(Math.sin(dir - g.rotation.y), Math.cos(dir - g.rotation.y)) * Math.min(1, dt * 6); act(1); const x = g.position.x + Math.sin(g.rotation.y) * dt * 1.4, z = g.position.z + Math.cos(g.rotation.y) * dt * 1.4, y = G.at(x, z, g.position.y + .5); if (y != null) g.position.set(x, y, z); g.scale.setScalar(1.04 * Math.min(1, Math.max(.01, (2600 - performance.now() + t0) / 500))); ch.update(dt); }; tev(k); };
  function go(to) { // مسار: طرفي كل جسر، ثم المكان المطلوب
    const p = g.position, from = (P.isleAt(p.x, p.z) || P.I.arrive).id, H = route(P, from, to) || [from, to], pts = from === 'market' && to !== 'market' ? [P.anchor('market')] : []; for (let i = 0; i + 1 < H.length; i++) { const [x, y] = P.door(H[i], H[i + 1]); pts.push(x, y); if (H[i + 1] === 'heart' && i + 2 < H.length) pts.push([P.I.heart.x + 10, P.I.heart.z]); } pts.push(M0[to]); st.path = pts; st.tot = pts.reduce((s, q, i) => s + D(q[0] - (i ? pts[i - 1][0] : p.x), q[1] - (i ? pts[i - 1][1] : p.z)), 0); st.left = st.tot; st.arr = 0;
  }
  const left = () => { let s = 0, x = g.position.x, z = g.position.z; for (const q of st.path) { s += D(q[0] - x, q[1] - z); [x, z] = q; } return s; };
  const show = () => { const s = S[st.i]; if (s.to && st.i < 5) R.LS.set(TK, st.i); c.classList.remove('ok', 'bye'); c.innerHTML = `<p>${s.x}</p><i>${S.map((_, n) => `<u class="${n < st.i ? 'd' : n === st.i ? 'n' : ''}"></u>`).join('')}</i><button type="button">بكمّل لحالي</button>`; c.querySelector('button').onclick = () => fin('coach_skip'); c.hidden = false; light(s.l); st.t = 0; st.done = 0; st.fx = 0; yaw = R.yaw; turned = 0; p0 = me().g.position.clone(); s.on(); st.path = null; st.arr = s.to ? 0 : 1; if (s.to) go(s.to); };
  const v = new T.Vector3(), eye = new T.Vector3(); let stuck = 0, lt = performance.now();
  function walk(dt) {
    const p = g.position, m = me().g.position, dm = D(m.x - p.x, m.z - p.z), S0 = S[st.i]; let mv = 0;
    if (st.path && st.path.length) {
      const q = st.path[0], dx = q[0] - p.x, dz = q[1] - p.z, d = D(dx, dz), tgt = st.path[st.path.length - 1], ahead = D(tgt[0] - m.x, tgt[1] - m.z) < D(tgt[0] - p.x, tgt[1] - p.z) - 3; if (dm > 11 && !ahead) st.wait = 1; else if (dm < 6.5 || ahead) st.wait = 0;
      if (dm > 60) { /* انتقل بالخريطة أو طاح بالموية: نجيه */ const y = R.safe; place(y[0] + 1.4, y[2]); go(S0.to); say('ها، وين رحت؟ كمّلنا.'); return; }
      if (st.wait) { act(0); if ((st.call -= dt) < 0) { st.call = 7; act(5); say(['تعال، من هنا.', 'خذ راحتك، أنتظرك.', 'أنا هنا.'][st.cn = ((st.cn || 0) + 1) % 3], 3200); } }
      else if (d < .7) { st.path.shift(); if (!st.path.length) { st.arr = 1; st.at = 0; } }
      else { mv = ahead || dm < 2.2 ? 5.4 : 3.5; const x = p.x + dx / d * mv * dt, z = p.z + dz / d * mv * dt, r = G.push(x, z, p.y), y = G.at(r[0], r[1], p.y + .5); const ox = p.x, oz = p.z; if (y != null) p.set(r[0], p.y + (y - p.y) * Math.min(1, dt * 14), r[1]); const mvd = D(p.x - ox, p.z - oz); stuck = mvd < mv * dt * .35 ? stuck + dt : Math.max(0, stuck - dt); if (stuck > 1.1) { stuck = 0; const y2 = G.at(q[0], q[1], p.y + 3); p.set(q[0], y2 == null ? p.y : y2, q[1]); } const f = Math.atan2(dx, dz); g.rotation.y += Math.atan2(Math.sin(f - g.rotation.y), Math.cos(f - g.rotation.y)) * Math.min(1, dt * 7); act(mv > 5 ? 3 : 2); if (S0.mid && !said['m' + st.i] && left() < st.tot * .55) { said['m' + st.i] = 1; say(S0.mid); } }
    }
    if (!mv) { const f = Math.atan2(m.x - p.x, m.z - p.z); g.rotation.y += Math.atan2(Math.sin(f - g.rotation.y), Math.cos(f - g.rotation.y)) * Math.min(1, dt * 5); }
    if (st.arr && S0.to && dm < 9 && !st.done) S0.at(); else if (st.arr && S0.to && dm > 12 && (st.call -= dt) < 0) { st.call = 8; act(5); say('تعال، وصلنا.', 3000); }
    ch.target = dm < 14 ? eye.set(m.x, m.y + 1.6, m.z) : null; ch.update(dt); v.set(p.x, p.y + 2.1, p.z).project(R.cam); const on = !ui.noTags && !R.cine && v.z < 1 && Math.abs(v.x) < 1.1; tag.style.display = on ? '' : 'none'; if (on) tag.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; return dm;
  }
  tev('coach_tour'); let ft = 0;
  R.coach = { end: fin, guide: 1, st, g, got(m) { if (m.err) { st.ask = 0; st.pet = 1; R.LS.set('tarteeb-pet1', 1); say('أول شي العب جولة وحدة، وارجع لي تاخذه.', 6500); return; } st.pet = 1; tev('coach_pet'); say('اختيارك حلو. سمّه من صفحة الرفيق.', 5000); }, tick() {
    const nw = performance.now(), dt = Math.min(1, (nw - lt) / 1000); lt = nw; if (!me() || R.zone !== 'realm') { c.hidden = a.hidden = true; tag.style.display = 'none'; return; }
    if (R.city.live && !R.city.live.folk.hide.has('rashid')) R.city.live.folk.hide.add('rashid'); if (++ft > 3 || ch.st.mesh) walk(Math.min(.1, dt));
    const busy = o.classList.contains('busy') || o.classList.contains('shot') || !!o.querySelector('.sty,.iv,.ch'), s = S[st.i];
    if (s && !st.done && c.innerHTML && st.t >= 0 && !(st.gap > 0) && s.ok()) { st.done = 1; st.gap = s.to ? 1.8 : 1; c.classList.add('ok'); light(); a.hidden = true; }
    if (busy) { c.hidden = a.hidden = true; return; } if (s && !st.done && c.innerHTML) c.hidden = false;
    if (st.gap > 0) { st.gap -= dt; if (st.gap > 0) return; if (st.done) st.i++; if (st.i >= S.length) return fin('coach_ok'); return show(); }
    st.t += dt; const dy = Math.abs(R.yaw - yaw); yaw = R.yaw; if (dy < 1) turned += dy; if (st.t > s.max && !st.done) { st.done = 1; st.gap = .3; a.hidden = true; light(); if (st.i === 2) st.pet = st.pet || 0; }
    const p = g.position, dm = D(me().g.position.x - p.x, me().g.position.z - p.z); if (!s.to || st.done || dm < 7) { a.hidden = true; return; } a.hidden = false; v.set(p.x, p.y + 2.6, p.z).project(R.cam); const W0 = innerWidth, h = innerHeight, bk = v.z > 1; let x = (v.x + 1) / 2 * W0, y = (1 - v.y) / 2 * h; if (bk) { x = W0 - x; y = h * .7; } const X = Math.max(76, Math.min(W0 - 100, x)), Y = Math.max(168, Math.min(h * .6, y - 40)), off = bk || x < 76 || x > W0 - 100; a.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; a.firstChild.style.transform = off ? `rotate(${(bk ? v.x < 0 : x > W0 - 100) ? -90 : 90}deg)` : ''; a.lastChild.textContent = 'راشد';
  } };
  return true;
}
// اللي اختار قبل ما يكون له حساب: أول ما يرجع بعد جولته ياخذ رفيقه
export function later(R) { if (!R.LS.get('tarteeb-pet1') || R.coach) return; const own = (R.cat && R.cat.own) || []; if (own.some(k => k.startsWith('pet:'))) return R.LS.set('tarteeb-pet1', 0); if (!R.bal && !R.pid) return; const ui = R.ui, d = document.createElement('div'); d.className = 'cch tgd'; d.innerHTML = `<p>راشد حجز لك رفيقك الأول</p><div class="gp">${PETS.map(([k, n, t]) => `<button type="button" data-k="${k}"><img alt="" src="${petImg(k)}" onerror="this.remove()"><b>${n}</b><small>${t}</small></button>`).join('')}</div><button type="button" data-x>بعدين</button>`; ui.root.append(d); d.querySelector('[data-x]').onclick = () => d.remove(); d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => send({ t: 'wq', op: 'first', p: +b.dataset.k })); R.petBox = d; }
export function gotPet(R, m) { if (m.err) { if (R.coach && R.coach.got) R.coach.got(m); else R.ui.say(m.err); return; } R.LS.set('tarteeb-pet1', 0); if (R.petBox) { R.petBox.remove(); R.petBox = null; } if (R.cat && !R.cat.own.includes('pet:' + m.p)) R.cat.own.push('pet:' + m.p); if (R.own) R.own.add('pet:' + m.p); wear(R, 'pet', m.p); R.ui.reward('رفيقك الأول معك الحين', 0); R.sound.fx('notification-success-sparkle', .5); if (R.coach && R.coach.got) R.coach.got(m); }
