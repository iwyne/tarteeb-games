// ===== طريق أبطال العوالم (السيرفر): أحجار التاج، تدريبات الفجر، وشظايا الشفق =====
// كل خطوة يتحقق منها السيرفر: مكانك، ووقتك، والخطوة اللي قبلها. وما فيه رصيد يزيد أو ينقص هنا.
const W4 = require('./public/realm/w4.js'), rnd = n => Math.floor(Math.random() * n);
const cross = i => [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(q => q >= 0 && q < 9).reduce((a, q) => a | 1 << q, 0); // نجمة وجيرانها
module.exports = ({ send, PTS, RL, st, view, near }) => {
  const at = (w, p, r) => near(w, p.x, p.z, r, p.h), set = (s, r) => W4.FINDS.filter(f => f.r === r).every(f => s.f.includes(f.id));
  const out = (ws, w, u, o) => { PTS.saveUser(w.k); send(ws, { t: 'w4', ...o, q: view(u), bal: u.bal || 0 }); };
  function grant(ws, w, u, id) { const H = W4.HERO[id]; if (RL.owns(u, H.id)) return send(ws, { t: 'w4', k: 'again', q: view(u), bal: u.bal || 0 }); (u.wi = u.wi || []).push(H.id); out(ws, w, u, { k: 'hero', hero: H.he }); }
  const seal = (ws, w, extra) => { const s = w.se, q = []; while (q.length < 3 + s.r) { const i = rnd(4); if (i !== q[q.length - 1]) q.push(i); } s.q = q; s.i = 0; send(ws, { t: 'w4', k: 'seal', r: s.r, s: q, ...extra }); };
  const no = (ws, x) => { send(ws, { t: 'werr', x }); return true; };
  return function (ws, w, m, u, now) {
    const s = st(u), op = m.op, i = m.i | 0;
    // ---------- أليورا ----------
    if (op === 'gem') { const g = W4.GEMS[i]; if (!g || !at(w, g, 5)) return true; if (!set(s, 'royal')) return no(ws, 'الحجر ما يرد عليك. كمّل اكتشافات عالم التاج أول'); s.g = s.g || []; if (!s.g.includes(i)) { s.g.push(i); out(ws, w, u, { k: 'gem', i }); } return true; }
    if (op === 'crown') { if (!at(w, W4.CROWN, 7) || s.cr) return true; if ((s.g || []).length < 4) return no(ws, `ناقص ${4 - (s.g || []).length} من أحجار التاج`); s.cr = 1; out(ws, w, u, { k: 'crown' }); return true; }
    if (op === 'seal') { if (!s.cr || !at(w, W4.CROWN, 12) || now - (w.seT || 0) < 800) return true; w.seT = now; w.se = { r: 0 }; seal(ws, w); return true; }
    if (op === 'tap') { const e = w.se, p = W4.SEALS[i]; if (!e || !p || !at(w, p, 2.4)) return true; if (e.q[e.i] !== i) { if (e.i && e.q[e.i - 1] === i) return true; seal(ws, w, { bad: 1 }); return true; } e.i++; if (e.i < e.q.length) { send(ws, { t: 'w4', k: 'tap', i, n: e.i }); return true; } if (++e.r < 3) { seal(ws, w, { up: 1 }); return true; } w.se = null; grant(ws, w, u, 'royal'); return true; }
    // ---------- آزر ----------
    if (op === 'climb') { if (!at(w, W4.CLIMB.base, 4.5)) return true; w.cb = now; send(ws, { t: 'w4', k: 'climb', ms: W4.CLIMB.ms }); return true; }
    if (op === 'top') { if (!w.cb || !at(w, W4.CLIMB.top, 6)) return true; const t = now - w.cb; w.cb = 0; if (t > W4.CLIMB.ms + 500) { send(ws, { t: 'w4', k: 'climb', over: 1 }); return true; } if (t < 5000) return true; const z = s.az = s.az || {}, best = !z.c || t < z.c; if (best) z.c = t; out(ws, w, u, { k: 'climb', done: 1, ms: t, best: best ? 1 : 0 }); return true; }
    if (op === 'shield') { if (!at(w, W4.SHIELD, 5) || now - (w.sdT || 0) < 800) return true; w.sdT = now; let t = 1800; const b = [t]; while (b.length < 7) b.push(t += 850 + rnd(4) * 210); w.sd = { t: now, b }; send(ws, { t: 'w4', k: 'shield', b }); return true; }
    if (op === 'guard') { const d = w.sd; if (!d || !at(w, W4.SHIELD, 7)) return true; w.sd = null; const h = (Array.isArray(m.h) ? m.h : []).slice(0, 12).map(Number).filter(isFinite), ok = d.b.filter(b => h.some(x => Math.abs(x - b) <= 270)).length; if (now - d.t < d.b[6] - 700 || h.length > 10 || ok < 5) { send(ws, { t: 'w4', k: 'shield', over: 1, ok }); return true; } const z = s.az = s.az || {}; z.s = 1; out(ws, w, u, { k: 'shield', done: 1, ok }); return true; }
    if (op === 'sword') { const z = s.az || {}; if (!at(w, W4.BLADE, 7) || now - (w.bdT || 0) < 800) return true; if (!s.f.includes('dawn.square') || !z.c || !z.s) return no(ws, 'آزر يبيك تخلص التدريبات الثلاث أول'); w.bdT = now; let t = 2200; const b = [], d = []; for (let k = 0; k < 10; k++) { d.push(rnd(3)); b.push(t); t += 1500 - k * 60; } w.bd = { t: now, b, d }; send(ws, { t: 'w4', k: 'sword', b, d }); return true; }
    if (op === 'blade') { const B = w.bd; if (!B || !at(w, W4.BLADE, 9)) return true; w.bd = null; const h = (Array.isArray(m.h) ? m.h : []).slice(0, 14).filter(Array.isArray).map(q => [q[0] | 0, +q[1] || 0]), ok = B.b.filter((b, k) => { const a = h.filter(q => q[1] <= b + 180 && q[1] > (k ? B.b[k - 1] + 180 : 0)); return a.length === 1 && a[0][0] === B.d[k]; }).length; if (now - B.t < B.b[9] - 900 || ok < 8) { send(ws, { t: 'w4', k: 'sword', over: 1, ok }); return true; } grant(ws, w, u, 'dawn'); return true; }
    // ---------- نيرون ----------
    if (op === 'shard') { const p = W4.SHARDS[i]; if (!p || !at(w, p, 3.4)) return true; if (!s.f.includes('dusk.scope')) return no(ws, 'الشظية تطفي لما تقرب. رتّب حلقات المرصد أول'); s.sh = s.sh || []; if (!s.sh.includes(i)) { s.sh.push(i); out(ws, w, u, { k: 'shard', i }); } return true; }
    if (op === 'star') { if (!at(w, W4.STAR, 9) || now - (w.srT || 0) < 500) return true; if ((s.sh || []).length < 7) return no(ws, `ناقص ${7 - (s.sh || []).length} من شظايا الشفق`); w.srT = now; const c = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let b = 511; for (let k = 0; k < 4; k++) b ^= cross(c.splice(rnd(c.length), 1)[0]); w.sr = b; send(ws, { t: 'w4', k: 'star', b }); return true; }
    if (op === 'solve') { if (w.sr == null || !at(w, W4.STAR, 11)) return true; const v = (Array.isArray(m.v) ? m.v : []).slice(0, 200); let b = w.sr; for (const k of v) if (Number.isInteger(k) && k >= 0 && k < 9) b ^= cross(k); if (b !== 511) return true; w.sr = null; grant(ws, w, u, 'dusk'); return true; }
    return false;
  };
};
module.exports.cross = cross;
