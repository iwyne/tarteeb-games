// الانتظار ينلعب: الجلسة باللوبي. كل لاعب له مكان على الزولية، والأغراض تنرمي وتبقى مكانها للكل.
// يميل: صاحب الغرفة يبدأها (gtilt)، والزولية تميل مع متوسط أماكنهم والكورة تختار من 3 ألعاب. r.wt.tl = { g, b: [x, y, vx, vy], k: [tx, ty] }
// r.wt = { p: {id: [x, y]}, it: [{ k, x, y, u: متى توقف }] }، الإحداثيات من -1 إلى 1 داخل دائرة
const KINDS = ['ball', 'pil', 'shoe', 'duck', 'rose'], FLY = 620, CLING = 5200, CUP = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6].map(a => [Math.cos(a) * .58, Math.sin(a) * .58]);
const lim = (x, y, m = 1) => { x = +x || 0; y = +y || 0; const d = Math.hypot(x, y); return d > m ? [x / d * m, y / d * m] : [x, y]; }, r3 = v => Math.round(v * 1000) / 1000;
module.exports = ({ send, rate, now = Date.now, rand = Math.random, crab = () => false, pick = () => [], done = () => {} }) => {
  const all = r => r.players.concat(r.specs).filter(q => q.ws && q.online !== false), cast = (r, o, x) => all(r).forEach(q => q !== x && send(q.ws, o));
  function sync(r) {
    const W = r.wt || (r.wt = { p: {}, it: KINDS.map((k, i) => { const a = i / KINDS.length * 6.283 + .5; return { k, x: r3(Math.cos(a) * .5), y: r3(Math.sin(a) * .5), u: 0 }; }) });
    for (const id in W.p) if (!r.players.some(q => q.id === id)) delete W.p[id];
    // السلطعون (هدية الباس): واحد لكل من لابسه، وما يرميه إلا صاحبه
    W.it = W.it.filter(o => !o.o || r.players.some(q => q.id === o.o && crab(q))); for (const q of r.players) if (!q.bot && crab(q) && !W.it.some(o => o.o === q.id)) W.it.push({ k: 'crab', o: q.id, x: r3(rand() * .5 - .25), y: r3(rand() * .5 - .25), u: 0 });
    // المكان الجديد = أبعد نقطة بالطرف عن الجالسين
    for (const q of r.players) if (!W.p[q.id]) { let b = [0, .78], m = -1; for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + i / 24 * 6.283, x = Math.cos(a) * .78, y = Math.sin(a) * .78, d = Math.min(9, ...Object.values(W.p).map(o => Math.hypot(o[0] - x, o[1] - y))); if (d > m + .001) { m = d; b = [r3(x), r3(y)]; } } W.p[q.id] = b; }
    return W;
  }
  const st = r => { const W = sync(r); return { t: 'wt', a: 'st', p: W.p, it: W.it.map(o => [o.k, o.x, o.y, o.o || 0]), tl: W.tl ? { g: W.tl.g, b: W.tl.b.slice(0, 2).map(r3), k: W.tl.k.map(r3) } : 0 }; };
  function toss(r, by, i, tx, ty) {
    const W = sync(r), o = W.it[i], f = W.p[by]; if (!o || !f || o.u > now() || (o.o && o.o !== by)) return false; [tx, ty] = lim(tx, ty, .98);
    let hit = null, m = .24; for (const id in W.p) { if (id === by) continue; const d = Math.hypot(W.p[id][0] - tx, W.p[id][1] - ty); if (d < m) { m = d; hit = id; } }
    let lx = tx, ly = ty; if (hit) { const a = rand() * 6.283; [lx, ly] = lim(W.p[hit][0] * .72 + Math.cos(a) * .2, W.p[hit][1] * .72 + Math.sin(a) * .2, .9); }
    o.x = r3(lx); o.y = r3(ly); o.u = now() + FLY + (hit && o.o ? CLING : 0); cast(r, { t: 'wt', a: 'th', i, id: by, f, to: hit ? W.p[hit] : [r3(tx), r3(ty)], h: hit, l: [o.x, o.y] });
    const b = hit && r.players.find(q => q.id === hit); if (b && b.bot && !o.o && rand() < .7) setTimeout(() => { if (r.phase === 'lobby' && r.wt === W && W.p[hit] && W.p[by]) toss(r, hit, i, W.p[by][0], W.p[by][1]); }, FLY + 500 + rand() * 900);
    return true;
  }
  // ===== يميل =====
  const bots = (r, W) => r.players.forEach(q => { if (!q.bot || !W.p[q.id]) return; const c = CUP[rand() * 3 | 0], a = Math.atan2(c[1], c[0]) + (rand() - .5) * .9; W.p[q.id] = [r3(Math.cos(a) * .82), r3(Math.sin(a) * .82)]; cast(r, { t: 'wt', a: 'mv', id: q.id, x: W.p[q.id][0], y: W.p[q.id][1] }); });
  function stop(r, w) { const W = r.wt, t = W && W.tl; if (!t) return; clearInterval(t.T); W.tl = null; r.gpick = null; cast(r, { t: 'wt', a: 't1', w, g: w < 0 ? null : t.g[w] }); if (w >= 0) setTimeout(() => done(r, t.g[w]), 2100); }
  function tilt(r, p, L) {
    if (r.phase !== 'lobby' || r.gpick) return; const W = sync(r), g = (L && L.length === 3 ? L : pick(r)).slice(0, 3); if (g.length < 3) return send(p.ws, { t: 'err', msg: 'ما فيه 3 ألعاب تناسب عددكم' });
    const t = W.tl = { g, b: [r3(rand() * .08 - .04), r3(rand() * .08 - .04), 0, 0], k: [0, 0], n: 0, at: now() }; r.gpick = { k: 'tilt', until: now() + 45e3 }; cast(r, { t: 'wt', a: 't0', g, by: p.name, b: t.b.slice(0, 2) }); bots(r, W);
    t.T = setInterval(() => {
      if (r.phase !== 'lobby' || r.wt !== W || !all(r).length) { clearInterval(t.T); if (W.tl === t) { W.tl = null; if (r.gpick && r.gpick.k === 'tilt') r.gpick = null; } return; }
      const P = r.players.map(q => W.p[q.id]).filter(Boolean), n = P.length || 1, b = t.b, wx = P.reduce((s, q) => s + q[0], 0) / n * .5, wy = P.reduce((s, q) => s + q[1], 0) / n * .5; t.n++;
      for (let i = 0; i < 3; i++) { t.k[0] += (wx - t.k[0]) * .05; t.k[1] += (wy - t.k[1]) * .05; b[2] = (b[2] + t.k[0] * .0011) * .985; b[3] = (b[3] + t.k[1] * .0011) * .985; b[0] += b[2]; b[1] += b[3]; const d = Math.hypot(b[0], b[1]); if (d > .8) { const x = b[0] / d, y = b[1] / d, q = b[2] * x + b[3] * y; b[0] = x * .8; b[1] = y * .8; if (q > 0) { b[2] -= x * q * 1.5; b[3] -= y * q * 1.5; } } for (const c of CUP) if (Math.hypot(b[0] - c[0], b[1] - c[1]) < .3) { b[2] = (b[2] + (c[0] - b[0]) * .006) * .96; b[3] = (b[3] + (c[1] - b[1]) * .006) * .96; } }
      if (t.n % 2 === 0) cast(r, { t: 'wt', a: 'tl', b: [r3(b[0]), r3(b[1])], k: t.k.map(r3) }); if (t.n % 90 === 0) bots(r, W);
      const old = now() - t.at; if (old < 5500) return; let w = -1, m = 9; CUP.forEach((c, i) => { const d = Math.hypot(b[0] - c[0], b[1] - c[1]); if (d < m) { m = d; w = i; } }); if (m < .1 && Math.hypot(b[2], b[3]) < .022 || old > 40e3) stop(r, w);
    }, 50);
  }
  return { tilt, stop, msg(r, p, m) {
    if (r.phase !== 'lobby') return; if (m.a === 'in') { if (rate(p, 'wi', 300)) send(p.ws, st(r)); return; } if (p.spec) return;
    if (m.a === 'mv') { if (!rate(p, 'wm', 45)) return; const W = sync(r); W.p[p.id] = lim(m.x, m.y, .92).map(r3); return cast(r, { t: 'wt', a: 'mv', id: p.id, x: W.p[p.id][0], y: W.p[p.id][1] }, p); }
    if (m.a === 'th' && rate(p, 'wh', 220)) toss(r, p.id, m.i | 0, m.x, m.y);
  }, _: { sync, toss, CUP } };
};
