// ===== قلب ترتيب (السيرفر): كلام أهل المدينة، تقدم القصة، لوح النقابة، والمكافآت =====
// المتصفح يقول «وصلت» أو «كلمته»، والسيرفر يتأكد من المكان والخطوة قبل ما يحسب. كل مكافأة تنصرف مرة وحدة.
const S = require('./public/realm/sim.js'), T = require('./public/realm/tale.js'), L = require('./public/realm/layout.json');
S.init(L);
const day = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
const CAP = 60, BPAY = 15, BALL = 15; // سقف رصيد الأنشطة باليوم، وأجر مهام اللوح
const SHOP = { layan: 'wear', majed: 'of', salem: 'furn', hessa: 'pets', younes: 'rod' }, HOST = { badr: 'hide', wadha: 'race', ghanem: 'dodge', saqer: 'kart', jaber: 'coop', hessa: 'fetch' };

module.exports = ({ send, PTS, Z, cast, owns }) => {
  const HOLD = {}, TALK = new Map(), ISLE = Object.fromEntries(L.isles.map(i => [i.id, i])); // TALK: ws → {n, t}
  const user = w => (w && w.k && PTS.user(w.k)) || null;
  const st = u => { const q = u.tq || (u.tq = {}); q.d = q.d || []; q.a = q.a || {}; q.rel = q.rel || {}; q.un = q.un || []; q.fs = q.fs || {}; q.rec = q.rec || {}; const d = day(); if (q.day !== d) { q.day = d; q.bp = {}; q.bok = []; q.rd = []; q.cap = 0; } return q; };
  const board = () => { let h = 11; for (const c of day()) h = (h * 33 + c.charCodeAt(0)) >>> 0; const K = Object.keys(T.BOARD), o = []; while (o.length < 3) { o.push(K.splice(h % K.length, 1)[0]); h = (Math.imul(h, 1103515245) + 12345) >>> 0; h ^= h >>> 9; h >>>= 0; } return o; };
  const lvl = v => (v >= T.REL[2] ? 2 : v >= T.REL[1] ? 1 : 0);
  const open = (u, id) => { const q = T.QM[id], s = st(u); return !!q && !s.d.includes(id) && !s.a[id] && (q.need || []).every(n => s.d.includes(n)); };
  const view = u => { if (!u) return { d: [], a: {}, rel: {}, un: [], av: ['c1'], bd: board().map(k => ({ k, p: 0, ok: 0 })), fs: {}, rec: {}, cap: 0, capMax: CAP, bpay: BPAY, ball: BALL }; const s = st(u); return { d: s.d, a: s.a, rel: s.rel, un: s.un, av: T.Q.filter(q => open(u, q.id)).map(q => q.id), bd: board().map(k => ({ k, p: Math.min(T.BOARD[k][1], s.bp[k] || 0), ok: s.bok.includes(k) ? 1 : 0 })), fs: s.fs, rec: s.rec, cap: s.cap || 0, capMax: CAP, bpay: BPAY, ball: BALL }; };
  const push = (ws, w, x = {}) => { const u = user(w); send(ws, { t: 'we', k: 'st', st: view(u), bal: u ? u.bal || 0 : 0, ...x }); };
  const has = (u, un) => !!u && st(u).un.includes(un);
  const locked = (u, isle) => { const i = ISLE[isle]; return !!(i && i.lock) && !has(u, i.lock); };

  // ---------- المكافآت ----------
  function grant(u, id) { // غرض وحد: يرجع true لو انضاف، ولو عنده أصلاً ما يتكرر
    const add = (a, v) => { const l = u[a] = u[a] || []; if (l.includes(v)) return false; l.push(v); return true; };
    if (id.startsWith('furn:')) return add('furn', id.slice(5)); if (id.startsWith('tt:')) return add('rw', id); if (id === 'st:heart') { let any = false; for (let h = 1; h <= 6; h++) any = add('wi', `of:${h}-3`) || any; return any; } return add('wi', id);
  }
  const coins = (u, n) => { u.bal = (u.bal || 0) + n; };
  function earn(w, n) { // رصيد الأنشطة له سقف باليوم، فما يصير مزرعة
    const u = user(w); if (!u || !n || !PTS.live()) return 0; const s = st(u), g = Math.max(0, Math.min(n, CAP - (s.cap || 0))); if (g) { s.cap = (s.cap || 0) + g; coins(u, g); PTS.saveUser(w.k); } return g;
  }

  // ---------- التقدم ----------
  function advance(ws, w, id, x = {}) { // خلصت خطوة
    const u = user(w), s = st(u), a = s.a[id], q = T.QM[id]; if (!a || !PTS.live()) return; const was = q.steps[a.s]; if (was.fx) { const un = { bridge: 'bridge', warp: 'heart', awake: 'awake' }[was.fx]; if (un && !s.un.includes(un)) s.un.push(un); }
    a.s++; delete a.v; delete a.n; delete a.t; const done = a.s >= q.steps.length; let rw = null; if (done) { delete s.a[id]; if (!s.d.includes(id)) { s.d.push(id); coins(u, q.rw.c); rw = { c: q.rw.c, it: q.rw.it.filter(i => grant(u, i)) }; s.rel[q.by] = (s.rel[q.by] || 0) + 4; } } else if (q.steps[a.s].sec) a.t = Date.now();
    PTS.saveUser(w.k); const x1 = { ev: { q: id, s: a.s, was: a.s - 1, done, rw, fx: was.fx || null, ...x } }; if (rw) PTS.hold(w.k, () => push(ws, w, x1)); else push(ws, w, x1); if (!done) arrive(ws, w); // جايزة المهمة تنقال بعد ما تنحفظ
  }
  const steps = (u, k) => { const s = st(u), o = []; for (const id in s.a) { const c = T.QM[id] && T.QM[id].steps[s.a[id].s]; if (c && c.k === k) o.push([id, c, s.a[id]]); } return o; };
  const at = (w, p) => { if (S.PL[p]) return S.near(w, p); const q = T.SPOT[p]; if (!q) return false; const c = S.at(q[0], q[1], q[2]); return Math.hypot(w.x - c[0], w.z - c[1]) < q[3] && Math.abs((w.y || 0) - ISLE[q[0]].h) < 4.5; };
  function visit(ws, w, use) { // أماكن تنزار أو تنفحص. use = المكان اللي ضغط عليه
    const u = user(w); if (!u || !PTS.live()) return; for (const [id, c, a] of steps(u, 'set')) { const v = a.v || []; for (const p of c.at) { if (v.includes(p) || !!c.use !== !!use || (use && p !== use) || !at(w, p)) continue; a.v = [...v, p]; if (a.v.length >= c.at.length) advance(ws, w, id, { p }); else { PTS.saveUser(w.k); push(ws, w, { ev: { q: id, s: a.s, p, n: a.v.length, of: c.at.length } }); } return true; } }
  }
  function arrive(ws, w) { const u = user(w); if (!u || w.zone !== 'realm') return; if (!u.tq || !Object.keys(u.tq.a || {}).length) return; visit(ws, w); for (const [id, c] of steps(u, 'go')) if (at(w, c.at)) advance(ws, w, id); }
  // حدث من نشاط: صيد، سباق، غميضة... يحرّك المهام ولوح النقابة
  function ev(ws, w, k, n = 1) {
    const u = user(w); if (!u || !PTS.live()) return; const s = st(u); for (const [id, c, a] of steps(u, 'ev')) if (c.ev === k) { a.n = (a.n || 0) + n; if (a.n >= c.n) advance(ws, w, id); else { PTS.saveUser(w.k); push(ws, w, { ev: { q: id, s: a.s, n: a.n, of: c.n } }); } }
    if (board().includes(k) && !s.bok.includes(k)) { s.bp[k] = (s.bp[k] || 0) + n; let b = null; if (s.bp[k] >= T.BOARD[k][1]) { s.bok.push(k); const all = s.bok.length === 3; coins(u, BPAY + (all ? BALL : 0)); b = { k, c: BPAY + (all ? BALL : 0), all }; } PTS.saveUser(w.k); if (b) PTS.hold(w.k, () => push(ws, w, { bd: b })); else push(ws, w); }
  }
  // ---------- الكلام ----------
  const pos = id => S.pose(id, Date.now(), HOLD[id]);
  const nearNpc = (w, id, r = 4.6) => { if (!S.NM[id]) return false; const p = pos(id); return Math.hypot(p[0] - w.x, p[1] - w.z) < r && Math.abs((w.y || 0) - ISLE[p[4]].h) < 5; };
  const said = (id, x) => cast('realm', { t: 'we', k: 'hold', n: id, h: HOLD[id], ...x });
  function hold(id, w) { if (!HOLD[id] || !HOLD[id].h) { HOLD[id] = S.holdOn(HOLD[id], Date.now()); HOLD[id].w = w.id; said(id); } }
  const KEEP = {}, keep = (id, w, ms) => { hold(id, w); KEEP[id] = Date.now() + ms; }; // يوقف معك لين يخلص التحدي
  function free(ws) { const q = TALK.get(ws); if (!q) return; TALK.delete(ws); for (const o of TALK.values()) if (o.n === q.n) return; if (KEEP[q.n] > Date.now()) return; if (HOLD[q.n] && HOLD[q.n].h) { HOLD[q.n] = S.holdOff(HOLD[q.n], Date.now()); said(q.n); } }
  function talk(ws, w, id) {
    if (!nearNpc(w, id)) return send(ws, { t: 'we', k: 'talk', n: id, far: 1 }); const old = TALK.get(ws); if (old && old.n !== id) free(ws); TALK.set(ws, { n: id, t: Date.now(), w }); hold(id, w); const u = user(w), o = { t: 'we', k: 'talk', n: id, shop: SHOP[id] || null, act: HOST[id] || null };
    if (!u) return send(ws, { ...o, c: [0, 0], guest: 1 }); const s = st(u);
    for (const [q, c, a] of steps(u, 'npcs')) if (c.npcs.includes(id)) { if (Date.now() - (a.t || 0) > c.sec * 1000) { a.t = Date.now(); a.v = []; PTS.saveUser(w.k); push(ws, w); return send(ws, { ...o, late: q, c: [0, 0] }); } if (!(a.v || []).includes(id)) { a.v = [...(a.v || []), id]; if (a.v.length >= c.npcs.length) advance(ws, w, q); else { PTS.saveUser(w.k); push(ws, w, { ev: { q, s: a.s, n: a.v.length, of: c.npcs.length } }); } return send(ws, { ...o, got: q, c: [0, 0] }); } }
    for (const [q, c, a] of steps(u, 'talk')) if (c.npc === id) return send(ws, { ...o, q, s: a.s });
    const of = T.Q.find(q => q.by === id && open(u, q.id)); let L0 = lvl(s.rel[id] || 0); if (!s.rd.includes(id)) { s.rd.push(id); s.rel[id] = (s.rel[id] || 0) + 1; PTS.saveUser(w.k); push(ws, w); ev(ws, w, 'chat'); }
    const C = T.CHAT[id][L0], i = Math.random() * C.length | 0; send(ws, { ...o, offer: of ? of.id : null, c: [L0, i], aft: s.d.includes('c5') && T.AFTER[id] && Math.random() < .5 ? 1 : 0 });
  }
  // لف الونش وأي شغل جماعي بمكان: كل ما زادوا أسرع
  const WORK = new Map(); // ws → {w, at, q, p}
  function rel(ws) { free(ws); WORK.delete(ws); }
  function tick() { // مرة بالثانية: اللي بعد عن اللي يكلمه ينتهي كلامه، والونش يتقدم
    const now = Date.now(); for (const [ws, q] of TALK) if (ws.w !== q.w || now - q.t > 9e4 || !nearNpc(q.w, q.n, 7)) free(ws); for (const id in KEEP) if (now > KEEP[id]) { delete KEEP[id]; if (HOLD[id] && HOLD[id].h && ![...TALK.values()].some(o => o.n === id)) { HOLD[id] = S.holdOff(HOLD[id], now); said(id); } } for (const id in HOLD) if (!HOLD[id].h && !S.lagAt(HOLD[id], now)) delete HOLD[id];
    if (!WORK.size) return; const n = {}; for (const [ws, k] of WORK) { if (ws.w !== k.w || !at(k.w, k.at)) WORK.delete(ws); else n[k.at] = (n[k.at] || 0) + 1; }
    for (const [ws, k] of WORK) { const u = user(k.w), a = u && st(u).a[k.q], c = a && T.QM[k.q].steps[a.s]; if (!c || c.k !== 'hold') { WORK.delete(ws); continue; } k.p += .5 * (1 + (n[k.at] - 1) * .7); send(ws, { t: 'we', k: 'work', p: Math.min(1, k.p / c.sec), n: n[k.at] }); if (k.p >= c.sec) { WORK.delete(ws); advance(ws, k.w, k.q); } }
  }
  const iv = setInterval(tick, 500); if (iv.unref) iv.unref();

  function msg(ws, w, m) { // يرجع true لو الرسالة له
    const u = user(w), now = Date.now(); const need = () => { if (u) return true; send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' }); return false; };
    switch (m.op) {
      case 'st': push(ws, w); for (const id in HOLD) send(ws, { t: 'we', k: 'hold', n: id, h: HOLD[id] }); return true;
      case 'talk': if (now - (w.tkT || 0) < 350) return true; w.tkT = now; talk(ws, w, String(m.n || '')); return true;
      case 'bye': free(ws); return true;
      case 'acc': { // قبل المهمة: لازم يكون يكلم صاحبها، والخطوة الأولى كلامه نفسه
        const q = T.QM[m.q]; if (!q || !need() || !open(u, q.id) || !nearNpc(w, q.by, 7)) return true; const s = st(u); s.a[q.id] = { s: 0 }; return advance(ws, w, q.id, { acc: 1 }), true;
      }
      case 'adv': { const q = T.QM[m.q]; if (!q || !u) return true; const a = st(u).a[q.id], c = a && q.steps[a.s]; if (!c || c.k !== 'talk' || a.s !== (m.s | 0) || !nearNpc(w, c.npc, 7)) return true; const t = TALK.get(ws); if (!t || t.n !== c.npc) return true; if (c.ask) a.c = String(m.c || 'a').slice(0, 1); return advance(ws, w, q.id), true; }
      case 'use': visit(ws, w, String(m.p || '')); return true;
      case 'seq': { if (!u) return true; for (const [id, c] of steps(u, 'seq')) if (at(w, c.at)) { const v = Array.isArray(m.v) ? m.v.map(Number) : []; if (v.length === c.ans.length && v.every((x, i) => x === c.ans[i])) advance(ws, w, id); else send(ws, { t: 'we', k: 'seq', bad: 1 }); return true; } return true; }
      case 'work': { if (!u) return true; if (!m.on) { WORK.delete(ws); return true; } for (const [id, c] of steps(u, 'hold')) if (at(w, c.at) && !WORK.has(ws)) WORK.set(ws, { w, at: c.at, q: id, p: 0 }); return true; }
      case 'warp': { const a = S.near(w, 'warp'), b = S.near(w, 'warpb'); if ((!a && !b) || (a && !has(u, 'heart')) || now - (w.wpT || 0) < 1500) return true; w.wpT = now; const c = a ? S.at('core', (Math.random() - .5) * 3, 16.4) : S.at('archive', 9, 9.4), i = ISLE[a ? 'core' : 'archive']; put(ws, w, c[0], i.h, c[1], S.face(i.id) + (a ? Math.PI : 0)); if (a) arrive(ws, w); return true; }
    }
    return false;
  }
  function put(ws, w, x, y, z, ry) { w.x = x; w.y = y; w.z = z; w.dirty = true; send(ws, { t: 'wpos', x, y, z, ry }); }
  return { keep, S, T, st, view, push, user, has, locked, grant, coins, earn, ev, steps, advance, arrive, at, talk, free, rel, msg, put, nearNpc, pos, HOLD, ISLE, SHOP, open };
};
