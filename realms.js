// ===== العوالم الأربعة (السيرفر): الدخول، الحركة، الاكتشافات، التحديات، وفتح الأبطال =====
// المكافآت تنصرف مرة وحدة بالعمر، والسيرفر يتأكد من مكانك قبل أي شي. الأسعار والملكية بـ realm.js مثل باقي السوق.
const W4 = require('./public/realm/w4.js'), L = W4.L, TAU = Math.PI * 2;
module.exports = ({ send, PTS, Z, cast, RL }) => {
  const st = u => { const s = u.w4 || (u.w4 = {}); s.f = s.f || []; return s; };
  const view = u => { const s = (u && u.w4) || {}; return { f: s.f || [], dr: s.dr || 0, inv: s.inv || 0, set: s.set || [], he7: !!u && RL.owns(u, 'he:7'), he: u ? [7, 8, 9, 10].filter(h => RL.owns(u, 'he:' + h)) : [], g: s.g || [], cr: s.cr || 0, az: s.az || {}, sh: s.sh || [], pay: W4.PAY, setPay: W4.SET }; };
  const near = (w, x, z, r, h) => Math.hypot(w.x - x, w.z - z) < r && Math.abs((w.y || 0) - h) < 4.6;
  const QS = require('./quests4')({ send, PTS, RL, st, view, near });
  // مكان الظهور عند بوابة المدينة بالساحة، والوجه لنص الساحة
  function spawn() { const m = [...(Z.get('realms') || new Map()).values()], c = [13.2, 13.2]; let b = null; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = .6 + (i % 3) * 1.1, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r, d = Math.min(99, ...m.map(w => Math.hypot(w.x - x, w.z - z))); if (!b || d > b[4] + .5) b = [x, W4.I.plaza.h, z, Math.atan2(-x, -z), d]; } return b; }
  function move(w, m, dt) {
    let x = +m.x, z = +m.z, y = +m.y; if (![x, y, z].every(isFinite)) return null; const d = Math.hypot(x - w.x, z - w.z), max = L.speed * 1.25 * dt + .7; let bad = false; if (d > max) { x = w.x + (x - w.x) / d * max; z = w.z + (z - w.z) / d * max; bad = d > max + 3; }
    const r = Math.hypot(x, z); if (r > L.bound) { x *= L.bound / r; z *= L.bound / r; } y = Math.max(L.water - 2, Math.min(40, Math.min(y, (w.y || 0) + 9 * dt + 1))); return [x, y, z, bad];
  }
  // مدخل كل عالم: أول الجزيرة من جهة الجسر
  function door(id) { if (id === 'plaza') { const s = spawn(); return [s[0], s[1], s[2], s[3]]; } const i = W4.I[id], j = (Math.random() - .5) * 2.4, p = W4.at(id, j, W4.door(id)); return [p[0], i.h, p[1], W4.face(id) + Math.PI]; }
  const put = (ws, w, p) => { w.x = p[0]; w.y = p[1]; w.z = p[2]; w.dirty = true; w.dl = null; send(ws, { t: 'wpos', x: w.x, y: w.y, z: w.z, ry: p[3] }); };
  // اكتشاف واحد: مكافأته، ولو كمّل الخمسة يفتح اللي يخص العالم
  function found(ws, w, u, f, extra) {
    const s = st(u), out = { t: 'w4', k: 'find', i: f.id, got: 0, ...extra }; if (s.f.includes(f.id)) { if (extra) send(ws, { ...out, k: 'again', q: view(u), bal: u.bal || 0 }); return; }
    s.f.push(f.id); let got = W4.PAY; const mine = W4.FINDS.filter(q => q.r === f.r), done = mine.every(q => s.f.includes(q.id)); s.set = s.set || []; if (done && !s.set.includes(f.r)) { s.set.push(f.r); got += W4.SET; out.set = f.r; if (f.r === 'shadow' && !RL.owns(u, 'he:7')) { (u.wi = u.wi || []).push('he:7'); out.hero = 7; } }
    u.bal = (u.bal || 0) + got; out.got = got; PTS.saveUser(w.k); send(ws, { ...out, q: view(u), bal: u.bal });
  }
  function msg(ws, w, m) {
    const now = Date.now(), u = w.k && PTS.user(w.k); if (m.op === 'view') return send(ws, { t: 'w4', k: 'view', q: view(u), bal: u ? u.bal || 0 : 0 }); if (w.zone !== 'realms') return;
    if (m.op === 'go') { if (!W4.I[m.i] || now - (w.goT || 0) < 2500) return; w.goT = now; return put(ws, w, door(m.i)); }
    if (m.op === 'sig') { const h = w.look && w.look.he, P = W4.POW[h]; if (!P || now - (w.sgT || 0) < W4.CD) return; w.sgT = now; return cast('realms', { t: 'w4', k: 'sig', id: w.id, h, v: Math.abs(m.v | 0) % P.length }); }
    if (m.op === 'drill') { const [x, z] = W4.at('dawn', 0, 6); if (!near(w, x, z, 15, W4.I.dawn.h)) return; w.dl = { t: now, i: 0 }; return send(ws, { t: 'w4', k: 'drill', i: 0, next: W4.DORD[0], ms: W4.DRILL.ms }); }
    if (m.op === 'post') { const D = w.dl; if (!D) return; if (now - D.t > W4.DRILL.ms + 400) { w.dl = null; return send(ws, { t: 'w4', k: 'drill', over: 1 }); } const p = W4.POSTS[W4.DORD[D.i]]; if ((m.i | 0) !== p.i || !near(w, p.x, p.z, 2.6, W4.I.dawn.h)) return; D.i++; if (D.i < W4.DORD.length) return send(ws, { t: 'w4', k: 'drill', i: D.i, next: W4.DORD[D.i], ms: W4.DRILL.ms - (now - D.t) });
      const ms = now - D.t; w.dl = null; let best = 0; if (u) { const s = st(u); if (!s.dr || ms < s.dr) { s.dr = ms; best = 1; PTS.saveUser(w.k); } } send(ws, { t: 'w4', k: 'drill', done: 1, ms, best }); if (u) found(ws, w, u, W4.FM['dawn.square']); return; }
    if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' });
    if (QS(ws, w, m, u, now)) return;
    if (m.op === 'dial') { const f = W4.FM['dusk.scope'], v = Array.isArray(m.v) ? m.v.map(Number) : []; if (!near(w, f.x, f.z, 13, f.h) || now - (w.diT || 0) < 200) return; w.diT = now; if (v.length !== 3 || !v.every((q, i) => q === W4.DIAL[i])) return; send(ws, { t: 'w4', k: 'dial', ok: 1 }); return found(ws, w, u, f); }
    if (m.op === 'find') { const f = W4.FM[String(m.i || '')]; if (!f || f.id === 'dawn.square' || f.id === 'dusk.scope' || !near(w, f.x, f.z, f.rad + 1.2, f.h)) return; return found(ws, w, u, f); }
  }
  return { spawn, move, msg, view };
};
