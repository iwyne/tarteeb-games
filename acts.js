// ===== أنشطة المدينة (السيرفر): غميضة، مسار الريح، كورة صد، زوارق، نقوش متزامنة، الحارس الحجري، صيد، جلب، تحديات، ربع =====
// كل نشاط له مكان بالمدينة. السيرفر يمسك الوقت والإصابات والنتيجة، والمتصفح يرسم ويرسل مكانه بس.
const NEED = { hide: [1, 12], race: [1, 12], dodge: [1, 12], kart: [1, 8], coop: [1, 8], boss: [1, 12] };
const NAME = { hide: 'غميضة', race: 'مسار الريح', dodge: 'كورة صد', kart: 'سباق الزوارق', coop: 'النقوش المتزامنة', boss: 'الحارس الحجري', fetch: 'ساحة الجلب' };
const LOBBY = 12000, WIN = 12, JOINED = 5, TAU = Math.PI * 2;
const BOTN = ['سعد', 'نايف', 'لولوة', 'شهد', 'جراح', 'مشاعل'];

module.exports = ({ send, PTS, Z, cast, TL, mkRoom, blocked, did, today }) => {
  const S = TL.S, A = {}, FISH = new Map(), FT = new Map(), RPS = new Map(), PT = new Map(), INV = new Map();
  const realm = () => Z.get('realm') || new Map(), now = () => Date.now(), rnd = (a, b) => a + Math.random() * (b - a);
  const rec = id => { for (const [s, w] of realm()) if (w.id === id) return [s, w]; return null; };
  const byPid = pid => { for (const [zone, m] of Z) for (const [s, w] of m) if (w.pid === pid) return [s, w, zone]; return null; };
  const H = i => TL.ISLE[i].h, loc = (id, x, z) => { const I = TL.ISLE[id], f = S.face(id), dx = x - I.x, dz = z - I.z, c = Math.cos(f), s = Math.sin(f); return [dx * c - dz * s, dx * s + dz * c]; };
  const get = k => A[k] || (A[k] = { k, ph: 'idle', at: 0, ids: [], d: {} });
  const pub = g => ({ k: g.k, ph: g.ph, left: g.at ? Math.max(0, g.at - now()) : 0, t0: g.t0 || 0, ids: g.ids, d: g.d, res: g.res || null });
  const bc = g => PTS.after(() => cast('realm', { t: 'we', k: 'act', a: pub(g) }));
  const mem = g => g.ids.map(rec).filter(Boolean);
  const near = (g, o) => { const c = S.place('a_' + g.k), s = JSON.stringify(o); for (const [ws, w] of realm()) if ((g.ids.includes(w.id) || w.watch === g.k || Math.hypot(w.x - c.x, w.z - c.z) < 60) && ws.readyState === 1) ws.send(s); };
  const tp = (id, isle, x, z, ry, y) => { const r = rec(id); if (!r) return; const p = S.at(isle, x, z); TL.put(r[0], r[1], p[0], y == null ? H(isle) : y, p[1], ry == null ? S.face(isle) : ry); };

  // ---------- دخول وطلوع ----------
  function join(ws, w, k) {
    if (!NEED[k] || !S.near(w, 'a_' + k)) return; const g = get(k); if (w.act) return w.act !== k && send(ws, { t: 'werr', x: 'اطلع من النشاط الثاني أول' });
    if (g.ph === 'play' || g.ph === 'count') return send(ws, { t: 'werr', x: 'الجولة شغالة، تقدر تتفرج لين تخلص' }); if (g.ids.length >= NEED[k][1]) return send(ws, { t: 'werr', x: 'اكتمل العدد، الجولة الجاية' });
    if ((k === 'dodge' && busy('boss')) || (k === 'boss' && busy('dodge'))) return send(ws, { t: 'werr', x: 'الساحة مشغولة، شوي وتفضى' });
    if (g.ph !== 'lobby') { Object.assign(g, { ph: 'lobby', at: now() + LOBBY, ids: [], d: {}, res: null }); pals(w, k); } g.ids.push(w.id); w.act = k; bc(g);
  }
  const busy = k => A[k] && A[k].ph !== 'idle' && A[k].ph !== 'end';
  function quit(ws, w, back) { const k = w.act; if (!k) return; w.act = null; w.kart = 0; const g = get(k); g.ids = g.ids.filter(i => i !== w.id); if (back && ws.readyState === 1 && (k === 'kart' || k === 'race')) { const p = S.PL['a_' + k]; tp(w.id, p[0], p[1], p[2]); } if (!g.ids.length) idle(g); else { if (k === 'hide' && g.d.role && g.d.role[w.id] === 's' && g.ph === 'play') return end(g, g.ids, 'اللي يدوّر طلع'); bc(g); } }
  function idle(g) { for (const [, w] of mem(g)) { w.act = null; w.kart = 0; } Object.assign(g, { ph: 'idle', at: 0, ids: [], d: {}, res: null, t0: 0 }); bc(g); }
  const end = (...a) => PTS.tx(() => end1(...a)); // الرصيد اللي بالنتيجة ينعرض بعد ما ينحفظ
  function end1(g, win, why, x = {}) { // win: أرقام الفايزين مرتبين
    if (g.ph !== 'play') return; const L = []; for (const [ws, w] of mem(g)) { const p = win.indexOf(w.id), c = TL.earn(w, p >= 0 ? (g.k === 'race' || g.k === 'kart' ? Math.max(JOINED, WIN - p * 3) : WIN) : JOINED); L.push({ id: w.id, n: w.n, p, c, ...(g.d.t && g.d.t[w.id] ? { ms: g.d.t[w.id] } : {}) }); }
    g.ph = 'end'; g.at = now() + 7000; g.res = { why, list: L.concat(x.bots || []).sort((a, b) => (a.p < 0) - (b.p < 0) || a.p - b.p), ok: x.ok == null ? win.length > 0 : x.ok }; bc(g);
    for (const [ws, w] of mem(g)) { if (x.ok === false && (g.k === 'boss' || g.k === 'coop')) continue; if ((g.k === 'race' || g.k === 'kart') && win.indexOf(w.id) < 0) continue; if (g.k === 'race' && g.d.t && did) did(ws, w, 'race', g.d.t[w.id]); TL.ev(ws, w, g.k); }
    for (const [ws, w] of mem(g)) TL.push(ws, w); // الرصيد والرقم الجديد يوصلون على طول
  }

  // ---------- البداية ----------
  const bots = n => Array.from({ length: n }, (_, i) => ({ id: -1 - i, n: BOTN[i], he: 1 + (i * 5 + 2) % 6 }));
  const START = {
    race(g) { g.ids.forEach((id, i) => tp(id, 'runs', ((i % 5) - 2) * 1.1, -11.6 - Math.floor(i / 5) * -1.2, S.face('runs') + Math.PI)); g.d = { cp: {}, t: {} }; g.dur = 120e3; },
    kart(g) { const p = S.kpos(0); g.ids.forEach((id, i) => { const r = rec(id); if (!r) return; const o = ((i % 4) - 1.5) * 2.7, b = -4 - Math.floor(i / 4) * 5; r[1].kart = 1; TL.put(r[0], r[1], p[0] + Math.cos(p[2]) * o + Math.sin(p[2]) * b, TL.WATER, p[1] - Math.sin(p[2]) * o + Math.cos(p[2]) * b, p[2]); }); g.d = { cp: {}, t: {}, bots: g.ids.length > 5 ? 0 : 3 }; g.dur = 150e3; },
    hide(g) { const role = {}, n = g.ids.length, sk = g.ids[Math.random() * n | 0]; g.ids.forEach(i => { role[i] = i === sk ? 's' : 'h'; }); const P = [...S.HIDE.keys()].sort(() => Math.random() - .5), kids = [['badr', P[0]], ['jood', P[1]], ['kid3', P[2]]].slice(0, n > 3 ? 2 : 3); g.kids = kids; g.d = { role, found: [], kids: kids.map(k => k[0]), hs: kids.map(k => k[1]), sub: 'hide', sw: now() + (n > 1 ? 18e3 : 8e3) }; tp(sk, 'hakaya', 0, 9, 0); g.dur = (n > 1 ? 18e3 : 8e3) + 90e3; },
    dodge(g) { const n = g.ids.length, side = Math.max(2, Math.ceil(n / 2)), team = {}; g.ids.forEach((id, i) => { team[id] = i % 2; }); const c = [0, 0]; g.ids.forEach(id => c[team[id]]++); const B = bots(side * 2 - n); B.forEach(b => { b.t = c[0] < side ? 0 : 1; c[b.t]++; const q = [b.t ? rnd(4, 8) : rnd(-8, -4), rnd(-6, 4)]; b.x = q[0]; b.z = q[1]; b.cd = rnd(1, 2.4); b.hold = 0; b.a = 0; b.ry = 0; team[b.id] = b.t; }); const k = [0, 0]; g.ids.forEach(id => { const t = team[id], i = k[t]++; tp(id, 'arena', (t ? 1 : -1) * (5 + (i % 2) * 2), -4 + i * 2, S.face('arena') + (t ? -Math.PI / 2 : Math.PI / 2)); }); g.bots = B; g.balls = Array.from({ length: Math.min(6, side + 1) }, (_, i) => ({ x: 0, z: -7 + i * (12 / side), y: .3, s: 0 })); g.d = { team, life: Object.fromEntries([...g.ids, ...B.map(b => b.id)].map(i => [i, 3])), bots: B.map(b => ({ id: b.id, n: b.n, he: b.he, t: b.t })) }; g.inv = {}; g.dur = 110e3; },
    boss(g) { const n = g.ids.length; g.ids.forEach((id, i) => { const a = i / n * TAU + .4; tp(id, 'arena', Math.cos(a) * 8, -1 + Math.sin(a) * 8, S.face('arena') + Math.atan2(-Math.cos(a), -Math.sin(a))); }); g.hp = g.max = 44 + n * 34; g.shots = []; g.phz = { n: 0, t: now() + 5500 }; g.d = { hp: g.hp, max: g.max, life: Object.fromEntries(g.ids.map(i => [i, 3])), rest: 0 }; g.slam = []; g.inv = {}; g.hits = {}; g.dur = 150e3; },
    coop(g) { g.d = { r: 0, of: 6, miss: 0, on: [], till: 0 }; g.dur = 90e3; g.nx = now() + 5200; }
  };
  function start(g) { g.ids = g.ids.filter(i => { const r = rec(i); if (!r) return false; if (!S.near(r[1], 'a_' + g.k, 24)) { r[1].act = null; return false; } return true; }); if (!g.ids.length) return idle(g); g.res = null; START[g.k](g); g.ph = 'count'; g.at = now() + 3600; g.t0 = g.at; bc(g); }

  // ---------- الدقة: 20 بالثانية وقت اللعب بس ----------
  let tm = null; const run = () => { if (tm) return; let l = now(); tm = setInterval(() => { const t = now(), dt = Math.min(.12, (t - l) / 1000); l = t; let on = 0; for (const k in A) { const g = A[k]; if (g.ph === 'idle') continue; on = 1; try { frame(g, t, dt); } catch (e) { console.error('act', k, e); idle(g); } } if (!on) { clearInterval(tm); tm = null; } }, 50); };
  function frame(g, t, dt) {
    if (g.ids.some(i => !rec(i))) { g.ids = g.ids.filter(i => rec(i)); if (!g.ids.length) return idle(g); bc(g); }
    if (g.ph === 'lobby') { if (t >= g.at) start(g); return; } if (g.ph === 'end') { if (t >= g.at) { if (g.k === 'kart') for (const [, w] of mem(g)) tp(w.id, 'harbor', 11.4, -8.4); idle(g); } return; }
    if (g.ph === 'count') { if (t < g.at) return; g.ph = 'play'; g.t0 = t; g.at = t + g.dur; bc(g); }
    if (t >= g.at) return TIMEUP[g.k](g); PLAY[g.k](g, t, dt);
  }
  const byTime = g => Object.entries(g.d.t).sort((a, b) => a[1] - b[1]).map(e => +e[0]).filter(i => g.ids.includes(i));
  const TIMEUP = { race: g => end(g, byTime(g), 'خلص الوقت'), kart: g => fin(g), hide: g => end(g, g.ids.filter(i => g.d.role[i] === 'h' && !g.d.found.includes(i)), g.ids.length > 1 ? 'ما لقاهم كلهم' : 'خلص الوقت', { ok: g.ids.length > 1 }), dodge: g => { const s = [0, 1].map(k => alive(g, k)); end(g, s[0] === s[1] ? [] : g.ids.filter(i => g.d.team[i] === (s[0] > s[1] ? 0 : 1)), s[0] === s[1] ? 'تعادل' : 'خلص الوقت', { ok: s[0] !== s[1] }); }, boss: g => end(g, [], 'الحارس صمد', { ok: false }), coop: g => end(g, [], 'خلص الوقت', { ok: false }) };
  const alive = (g, t) => Object.keys(g.d.life).filter(i => g.d.team[i] === t).reduce((a, i) => a + g.d.life[i], 0);
  function fin(g) { const T = g.t0, R = byTime(g).map(i => ({ id: i, ms: g.d.t[i] })); const L = S.kline().L * S.KLAPS, late = []; for (let j = 0; j < (g.d.bots || 0); j++) { const el = now() - T; if (S.kartBot(j, el)[3] >= L) R.push({ b: j, ms: L / S.KBOT[j][0] * 1000 + 1100 }); else late.push([S.kartBot(j, el)[3], j]); } R.sort((a, b) => a.ms - b.ms); const win = [], B = []; R.forEach((r, i) => { if (r.id != null) win[i] = r.id; else B.push({ id: -1 - r.b, n: S.KBOT[r.b][2], p: i, ms: Math.round(r.ms), c: 0 }); }); late.sort((a, b) => b[0] - a[0]).forEach(([, j], i) => B.push({ id: -1 - j, n: S.KBOT[j][2], p: R.length + i, c: 0 })); end(g, win, 'خلص السباق', { bots: B }); }
  const PLAY = {
    race(g, t) { for (const [ws, w] of mem(g)) { if (g.d.t[w.id]) continue; const c = g.d.cp[w.id] || 0, need = c + 1; let hit = -1; for (let i = c; i < S.RUN.length; i++) { const p = S.runPad(i, t); if (Math.hypot(w.x - p[0], w.z - p[2]) < p[3] + 1.1 && Math.abs(w.y - p[1]) < 1.5) { hit = i; break; } } if (hit < 0 || hit > c + 2) continue; if (hit + 1 > c) { if (hit === S.RUN.length - 1 && t - g.t0 < 9000) continue; g.d.cp[w.id] = hit + 1; if (hit === S.RUN.length - 1) { g.d.t[w.id] = t - g.t0; const u = TL.user(w); if (u) { const r = TL.st(u).rec; if (!r.race || g.d.t[w.id] < r.race) { r.race = g.d.t[w.id]; PTS.saveUser(w.k); TL.push(ws, w); } } } if (hit % 4 === 3 || g.d.t[w.id]) bc(g); } } if (g.ids.every(i => g.d.t[i])) end(g, byTime(g), 'وصلوا كلهم'); },
    kart(g, t) { const n = S.KART.length; for (const [ws, w] of mem(g)) { if (g.d.t[w.id]) continue; const c = g.d.cp[w.id] || 0, k = S.KART[(c + 1) % n]; if (Math.hypot(w.x - k[0], w.z - k[1]) < 8.5) { g.d.cp[w.id] = c + 1; if (c + 1 >= n * S.KLAPS) { g.d.t[w.id] = t - g.t0; const u = TL.user(w); if (u) { const r = TL.st(u).rec; if (!r.kart || g.d.t[w.id] < r.kart) { r.kart = g.d.t[w.id]; PTS.saveUser(w.k); TL.push(ws, w); } } } bc(g); } } if (g.ids.every(i => g.d.t[i])) fin(g); },
    hide(g, t) { if (g.d.sub === 'hide' && t >= g.d.sw) { g.d.sub = 'seek'; bc(g); } if (g.d.sub === 'seek') { const hs = g.ids.filter(i => g.d.role[i] === 'h'); if (hs.every(i => g.d.found.includes(i)) && g.d.kids.every(k => g.d.found.includes(k))) end(g, g.ids.filter(i => g.d.role[i] === 's'), 'لقاهم كلهم'); } },
    coop(g, t) {
      const d = g.d; if (d.till) { const P = d.on.map(i => S.at(...S.CP[i])), ok = P.every(p => mem(g).some(([, w]) => Math.hypot(w.x - p[0], w.z - p[1]) < 1.35)); if (ok) { d.r++; d.till = 0; d.on = []; g.nx = t + 900; if (d.r >= d.of) return end(g, g.ids, 'كملت النقوش'); return bc(g); } if (t > d.till) { d.miss++; d.till = 0; d.on = []; g.nx = t + 1100; if (d.miss > 2) return end(g, [], 'انطفت النقوش ثلاث مرات', { ok: false }); return bc(g); } return; }
      if (t < g.nx) return; const n = Math.min(4, g.ids.length), I = [0, 1, 2, 3].sort(() => Math.random() - .5); if (n === 1 && I[0] === g.lp) I.push(I.shift()); d.on = I.slice(0, n); g.lp = d.on[0]; d.till = t + Math.max(1900, (n > 1 ? 5200 : 3300) - d.r * 260); bc(g);
    },
    dodge(g, t, dt) {
      const [isl, cx, cz, R] = S.COURT, W = {}; for (const [ws, w] of mem(g)) { const l = loc(isl, w.x, w.z); W[w.id] = { id: w.id, x: l[0] - cx, z: l[1] - cz, y: w.y - H(isl), t: g.d.team[w.id] }; } for (const b of g.bots) W[b.id] = b; const live = Object.values(W).filter(q => g.d.life[q.id] > 0); let ch = 0;
      for (const b of g.bots) { // منافس بسيط: يجمع كورة، يتحرك، يصوّب بغلطة، ويحاول يبعد عن الكورة الجاية
        if (g.d.life[b.id] <= 0) continue; b.y = 0; b.cd -= dt; const sd = b.t ? 1 : -1; let gx, gz; const inc = g.balls.find(q => q.s === 2 && q.t !== b.t && Math.hypot(q.x - b.x, q.z - b.z) < 5.5); if (inc && b.wit > .45) { const n = Math.hypot(inc.vx, inc.vz) || 1, side = (b.x - inc.x) * -inc.vz / n + (b.z - inc.z) * inc.vx / n; gx = b.x - inc.vz / n * Math.sign(side || 1) * 3; gz = b.z + inc.vx / n * Math.sign(side || 1) * 3; } else if (!b.hold) { const q = g.balls.filter(q => !q.s && q.x * sd > -.6).sort((a, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z))[0]; if (q) { gx = q.x; gz = q.z; } }
        if (gx == null) { if (!b.g || Math.hypot(b.g[0] - b.x, b.g[1] - b.z) < .5) { b.g = [sd * rnd(2.5, 8.6), rnd(-6.6, 6.6)]; b.wit = Math.random(); } [gx, gz] = b.g; } const dx = gx - b.x, dz = gz - b.z, D = Math.hypot(dx, dz); b.a = 0; if (D > .25) { const v = Math.min(D, 3.9 * dt); b.x += dx / D * v; b.z += dz / D * v; b.a = 3; b.ry = Math.atan2(dx, dz); } if (b.x * sd < .5) b.x = .5 * sd; const r = Math.hypot(b.x, b.z); if (r > R - .5) { b.x *= (R - .5) / r; b.z *= (R - .5) / r; }
        if (b.hold && b.cd <= 0) { const T = live.filter(q => q.t !== b.t); if (T.length) { const q = T[Math.random() * T.length | 0]; const e = rnd(-.22, .22), an = Math.atan2(q.x - b.x, q.z - b.z) + e; b.ry = an; shoot(g, b, an); b.cd = rnd(1.6, 3.4); b.ta = t; } } if (t - (b.ta || 0) < 500) b.a = 29; if (t < (g.inv[b.id] || 0)) b.a = 30;
      }
      for (const q of g.balls) {
        if (q.s === 0) { for (const p of live) if (!hasBall(g, p.id) && Math.hypot(p.x - q.x, p.z - q.z) < 1.05 && (p.y || 0) < 1.4) { q.s = 1; q.o = p.id; if (p.id < 0) { p.hold = 1; p.cd = Math.max(p.cd, .7); } break; } }
        else if (q.s === 1) { const p = W[q.o]; if (!p || g.d.life[q.o] <= 0) { q.s = 0; q.y = .3; } else { q.x = p.x; q.z = p.z; q.y = 1.2; } }
        else { q.x += q.vx * dt; q.z += q.vz * dt; q.vy -= 5.2 * dt; q.y += q.vy * dt; for (const p of live) if (p.t !== q.t && t > (g.inv[p.id] || 0) && Math.hypot(p.x - q.x, p.z - q.z) < .72 && q.y > (p.y || 0) - .1 && q.y < (p.y || 0) + 1.9) { g.d.life[p.id]--; g.inv[p.id] = t + 1500; if (p.hold) p.hold = 0; q.vx *= -.2; q.vz *= -.2; q.vy = 1.5; q.t = p.t; ch = 1; near(g, { t: 'we', k: 'hit', id: p.id, l: g.d.life[p.id] }); break; } if (q.y < .3) { q.y = .3; q.s = 0; } const r = Math.hypot(q.x, q.z); if (r > R) { q.x *= (R - .4) / r; q.z *= (R - .4) / r; q.vx *= -.3; q.vz *= -.3; } }
      }
      g.fr = (g.fr || 0) + 1; if (g.fr % 2 === 0) near(g, { t: 'we', k: 'db', b: g.bots.map(b => { const p = S.at(isl, b.x + cx, b.z + cz); return [b.id, +p[0].toFixed(2), +p[1].toFixed(2), +(b.ry + S.face(isl)).toFixed(2), b.a, g.d.life[b.id]]; }), q: g.balls.map(q => { const p = S.at(isl, q.x + cx, q.z + cz); return [+p[0].toFixed(2), +q.y.toFixed(2), +p[1].toFixed(2), q.s, q.s === 1 ? q.o : 0]; }) });
      if (ch) { bc(g); for (const k of [0, 1]) if (!alive(g, k)) return end(g, g.ids.filter(i => g.d.team[i] !== k), 'خرج الفريق الثاني كله', { ok: true }); }
    },
    boss(g, t, dt) {
      const [isl, cx, cz] = S.COURT, c = S.at(isl, cx, cz), M = mem(g); let ch = 0;
      if (t >= g.phz.t) { const n = g.phz.n++ % 4; if (n < 3) { const up = M.filter(([, w]) => g.d.life[w.id] > 0), T = up.sort(() => Math.random() - .5).slice(0, Math.max(1, Math.ceil(up.length / 2))); const L = T.map(([, w]) => [+(w.x + rnd(-.8, .8)).toFixed(2), +(w.z + rnd(-.8, .8)).toFixed(2), 3.1]); if (n === 2) L.push([+c[0].toFixed(2), +c[1].toFixed(2), 5.6]); g.slam.push({ t: t + 1350, L }); near(g, { t: 'we', k: 'slam', L, ms: 1350 }); g.phz.t = t + 2100; g.d.rest = 0; if (n === 0) ch = 1; } else { g.d.rest = 1; g.phz.t = t + 4600; ch = 1; } }
      g.slam = g.slam.filter(s => { if (t < s.t) return true; for (const [, w] of M) if (g.d.life[w.id] > 0 && t > (g.inv[w.id] || 0) && w.y < H(isl) + 1 && s.L.some(l => Math.hypot(w.x - l[0], w.z - l[1]) < l[2])) { g.d.life[w.id]--; g.inv[w.id] = t + 1200; if (!g.d.life[w.id]) (g.down = g.down || {})[w.id] = t + 7000; near(g, { t: 'we', k: 'hit', id: w.id, l: g.d.life[w.id] }); ch = 1; } return false; });
      for (const id in g.down || {}) if (t > g.down[id]) { delete g.down[id]; g.d.life[id] = 2; ch = 1; }
      g.shots = g.shots.filter(s => { s.x += s.vx * dt; s.z += s.vz * dt; s.l -= dt; if (Math.hypot(s.x - c[0], s.z - c[1]) < 2.3) { g.hp -= g.d.rest ? 8 : 4; g.hits[s.o] = (g.hits[s.o] || 0) + 1; near(g, { t: 'we', k: 'bh', hp: Math.max(0, g.hp), x: +s.x.toFixed(2), z: +s.z.toFixed(2), c: g.d.rest }); return false; } return s.l > 0; }); g.d.hp = Math.max(0, g.hp);
      if (g.hp <= 0) return end(g, g.ids.filter(i => g.hits[i]), 'طاح الحارس الحجري', { ok: true }); if (ch) bc(g);
    }
  };
  const hasBall = (g, id) => g.balls.some(q => q.s === 1 && q.o === id);
  function shoot(g, p, an) { const q = g.balls.find(q => q.s === 1 && q.o === p.id); if (!q) return false; Object.assign(q, { s: 2, t: g.d.team[p.id], x: p.x + Math.sin(an) * .7, z: p.z + Math.cos(an) * .7, y: (p.y || 0) + 1.35, vx: Math.sin(an) * 15.5, vz: Math.cos(an) * 15.5, vy: 1.1 }); if (p.hold) p.hold = 0; near(g, { t: 'we', k: 'thr', id: p.id }); return true; }
  function clampAct(w, x, z) { // حدود الملعب
    const g = A[w.act]; if (!g || (g.ph !== 'play' && g.ph !== 'count')) return null; if (g.k === 'dodge' || g.k === 'boss') { const [i, cx, cz, R] = S.COURT, l = loc(i, x, z); let a = l[0] - cx, b = l[1] - cz, ch = 0; const r = Math.hypot(a, b), M = g.k === 'boss' ? R + 1.6 : R; if (r > M) { a *= M / r; b *= M / r; ch = 1; } if (g.k === 'dodge') { const s = g.d.team[w.id] ? 1 : -1; if (a * s < .3) { a = .3 * s; ch = 1; } } else if (r < 2.6) { const k = 2.6 / (r || 1); a *= k; b *= k; ch = 1; } if (ch) return S.at(i, a + cx, b + cz); } return null;
  }

  // ---------- الصيد: رمية، غمزة، ثم شدّات بوقتها ----------
  function cast_(ws, w, i) { const p = S.FISHP[i]; if (!p || FISH.has(ws)) return; const c = S.at(p[0], p[1], p[2]); if (Math.hypot(w.x - c[0], w.z - c[1]) > 2.6) return; for (const q of FISH.values()) if (q.i === i) return send(ws, { t: 'werr', x: 'المكان مشغول، جرّب الرصيف الثاني' }); const f = { w, i, ph: 'wait', at: now() + rnd(2200, 6200) }; FISH.set(ws, f); send(ws, { t: 'we', k: 'fish', ph: 'wait', i }); }
  function pull(ws, w) {
    const f = FISH.get(ws); if (!f) return; const t = now(); if (f.ph === 'wait') return endFish(ws, 'early'); if (t > f.till + 180) return; f.ok++; if (f.ok < f.of) { f.ph = 'rest'; f.at = t + rnd(700, 1700); return send(ws, { t: 'we', k: 'fish', ph: 'rest', ok: f.ok, of: f.of }); }
    const x = f.f, kg = Math.round((x.kg[0] + (x.kg[1] - x.kg[0]) * Math.pow(Math.random(), 1.7)) * 10) / 10, u = TL.user(w); let best = false, c = 0, isNew = false; if (u) { const s = TL.st(u); isNew = !s.fs[x.id]; best = kg > (s.fs[x.id] || 0); if (best) s.fs[x.id] = kg; c = TL.earn(w, x.c >= 14 ? Math.min(12, Math.round(x.c / 3)) : x.c ? 3 : 0); PTS.saveUser(w.k); } FISH.delete(ws); send(ws, { t: 'we', k: 'fish', ph: 'got', id: x.id, n: x.n, kg, r: x.r, c, best, isNew }); if (did) did(ws, w, 'fish', x.id); TL.push(ws, w); near({ k: 'kart', ids: [] }, { t: 'we', k: 'caught', id: w.id, f: x.id, kg }); if (x.id !== 'boot') TL.ev(ws, w, 'fish'); if (x.id === 'hamour' && kg >= 3) TL.ev(ws, w, 'hamour3');
  }
  const endFish = (ws, why) => { if (FISH.delete(ws)) send(ws, { t: 'we', k: 'fish', ph: 'lost', why }); };
  function pickFish(w) { const u = TL.user(w), h = u && TL.st(u).d.includes('c5'), q = u && TL.st(u).a.s_younes ? 2.2 : 1, td = today ? today().fish : '', L = S.FISH.filter(f => f.id !== 'heart' || h).map(f => [f, f.w * (f.id === 'hamour' ? q : 1) * (f.id === td ? 1.8 : 1)]); let s = Math.random() * L.reduce((a, b) => a + b[1], 0); for (const [f, k] of L) if ((s -= k) < 0) return f; return L[0][0]; }
  function fishTick(t) { for (const [ws, f] of FISH) { if (ws.w !== f.w || ws.readyState !== 1) { FISH.delete(ws); continue; } const p = S.FISHP[f.i], c = S.at(p[0], p[1], p[2]); if (Math.hypot(f.w.x - c[0], f.w.z - c[1]) > 3.4) { endFish(ws, 'far'); continue; } if (t < f.at) continue; if (f.ph === 'wait') { f.f = pickFish(f.w); f.of = 2 + f.f.r; f.ok = 0; f.ph = 'bite'; f.till = t + 1500; send(ws, { t: 'we', k: 'fish', ph: 'bite', ms: 1500, ok: 0, of: f.of }); } else if (f.ph === 'rest') { f.ph = 'bite'; const ms = 1250 - f.f.r * 130; f.till = t + ms; send(ws, { t: 'we', k: 'fish', ph: 'bite', ms, ok: f.ok, of: f.of }); } else if (t > f.till + 260) endFish(ws, 'late'); } }

  // ---------- الجلب مع الرفقاء: توقيت ----------
  const mark = (f, t) => { const u = ((t - f.t0) / f.per) % 2; return u < 1 ? u : 2 - u; };
  function fetchNew(ws, w) { const n = (FT.get(ws) || { n: 0, ok: 0 }); const f = { w, n: n.n, ok: n.ok, t0: now() + 500, per: 900 - Math.min(360, n.n * 80), tg: rnd(.22, .86), g: .13 }; FT.set(ws, f); send(ws, { t: 'we', k: 'ft', n: f.n, ok: f.ok, t0: f.t0, per: f.per, tg: f.tg, g: f.g }); }

  // ---------- تحديات بين اثنين ----------
  const resolve = (a, b) => (a === b ? 0 : (a - b + 3) % 3 === 1 ? 1 : -1); // 0 حجرة 1 ورقة 2 مقص
  function rpsEnd(r) { if (r.done) return; r.done = 1; RPS.delete(r.id); const a = r.v[0] == null ? Math.random() * 3 | 0 : r.v[0], b = r.v[1] == null ? Math.random() * 3 | 0 : r.v[1], x = resolve(a, b); r.p.forEach((p, i) => { if (!p) return; const f = realm().get(p.ws); if (f !== p.w) return; send(p.ws, { t: 'we', k: 'rps', ph: 'res', me: i ? b : a, he: i ? a : b, x: i ? -x : x, n: r.n[1 - i] }); TL.ev(p.ws, p.w, 'rps'); }); cast('realm', { t: 'we', k: 'duo', a: r.p[0].w.id, b: r.p[1] ? r.p[1].w.id : r.npc, m: 33 }); }
  function duo(ws, w, m) { // طلب: كفّك، حجرة ورقة مقص
    const t = now(); if (t - (w.duT || 0) < 1500) return; w.duT = t; const kind = m.op === 'h5' ? 'h5' : 'rps';
    if (m.n) { const id = String(m.n); if (!TL.nearNpc(w, id, 5) || (kind === 'rps' && !['badr', 'jood', 'abusaud'].includes(id))) return; if (kind === 'h5') { TL.keep(id, w, 1900); cast('realm', { t: 'we', k: 'duo', a: w.id, b: id, m: 22 }); return TL.ev(ws, w, 'five'); } return rpsNew({ ws, w }, null, id); }
    const f = rec(+m.id); if (!f || f[1] === w || Math.hypot(f[1].x - w.x, f[1].z - w.z) > 5 || blocked(f[1], w.pid)) return; const k = kind + ':' + f[1].id + ':' + w.id, back = kind + ':' + w.id + ':' + f[1].id;
    if (INV.has(back) && t - INV.get(back) < 12e3) { INV.delete(back); if (kind === 'h5') { cast('realm', { t: 'we', k: 'duo', a: w.id, b: f[1].id, m: 22 }); TL.ev(ws, w, 'five'); return TL.ev(f[0], f[1], 'five'); } return rpsNew({ ws: f[0], w: f[1] }, { ws, w }); }
    INV.set(k, t); send(f[0], { t: 'we', k: 'ask', a: kind, id: w.id, n: w.n }); send(ws, { t: 'we', k: 'sent', a: kind, n: f[1].n });
  }
  function rpsNew(a, b, npc) { if (npc) TL.keep(npc, a.w, 9500); const id = Math.random().toString(36).slice(2, 9), r = { id, p: [a, b], npc, v: [null, npc ? Math.random() * 3 | 0 : null], n: [a.w.n, npc ? S.NM[npc].n : b.w.n] }; RPS.set(id, r); r.p.forEach((p, i) => p && send(p.ws, { t: 'we', k: 'rps', ph: 'go', id, n: r.n[1 - i], ms: 7000 })); setTimeout(() => rpsEnd(r), 7600).unref?.(); }

  // ---------- الربع ----------
  const party = pid => pid && PT.get(pid); const ptyPub = p => ({ t: 'we', k: 'pty', lead: p.m[0], m: p.m.map(pid => { const f = byPid(pid); return { pid, n: p.n[pid], on: !!f, id: f ? f[1].id : 0, z: f ? f[2] : '', i: f && f[2] === 'realm' ? f[1].isle || '' : '', a: f ? f[1].act || '' : '' }; }) });
  function ptyCast(p, force) { const o = ptyPub(p), s = JSON.stringify(o); if (!force && s === p.sig) return; p.sig = s; for (const pid of p.m) { const f = byPid(pid); if (f) send(f[0], o); } }
  function ptyLeave(pid) { const p = PT.get(pid); if (!p) return; PT.delete(pid); p.m = p.m.filter(x => x !== pid); const f = byPid(pid); if (f) send(f[0], { t: 'we', k: 'pty', m: [] }); if (p.m.length < 2) { p.m.forEach(x => { PT.delete(x); const q = byPid(x); if (q) send(q[0], { t: 'we', k: 'pty', m: [] }); }); } else ptyCast(p, 1); }
  function pals(w, k) { const p = party(w.pid); if (!p) return; for (const pid of p.m) { if (pid === w.pid) continue; const f = byPid(pid); if (f && f[2] === 'realm') send(f[0], { t: 'we', k: 'pal', n: w.n, a: k }); } }
  const slow = setInterval(() => { const t = now(); for (const p of new Set(PT.values())) ptyCast(p); for (const [k, v] of INV) if (t - v > 3e4) INV.delete(k); }, 2500); if (slow.unref) slow.unref(); const fast = setInterval(() => { if (FISH.size) fishTick(now()); if (R5.on) rite(now()); }, 120); if (fast.unref) fast.unref();

  // ---------- طقس القلب (الفصل الخامس): نور ينحمل، وأربع أعمدة، وظلال ----------
  const R5 = { on: 0, pil: [0, 0, 0, 0], car: {}, n: 0, end: 0, out: 0 };
  const onCore = () => [...realm()].filter(([, w]) => Math.hypot(w.x - TL.ISLE.core.x, w.z - TL.ISLE.core.z) < TL.ISLE.core.r + 3), r5 = () => { const o = { t: 'we', k: 'rite', on: R5.on, pil: R5.pil, car: Object.keys(R5.car).map(Number), n: R5.n, end: R5.end, win: R5.win || 0 }; onCore().forEach(([s]) => send(s, o)); };
  function rite(t) {
    const C = onCore(); if (!C.length || t > R5.end) { R5.on = 0; R5.car = {}; R5.win = 0; if (C.length) { r5(); C.forEach(([s]) => send(s, { t: 'werr', x: 'انطفى النور. خذ نفس وجرّب مرة ثانية' })); } R5.pil = [0, 0, 0, 0]; return; } let ch = 0;
    for (const [s, w] of C) if (R5.car[w.id]) for (let i = 0; i < R5.n; i++) { const q = S.shade(i, t); if (Math.hypot(w.x - q[0], w.z - q[1]) < 1.35 && w.y < TL.ISLE.core.h + 1.3) { delete R5.car[w.id]; ch = 1; send(s, { t: 'we', k: 'hit', id: w.id, l: 1, sh: 1 }); break; } }
    if (ch) r5();
  }
  function riteMsg(ws, w, m) {
    const t = now(); if (!TL.user(w) || !TL.has(TL.user(w), 'heart')) return;
    if (m.a === 'take') { if (!S.near(w, 'heart')) return; if (!R5.on) { const n = onCore().length; Object.assign(R5, { on: 1, pil: [0, 0, 0, 0], car: {}, win: 0, n: Math.min(7, 2 + n), end: t + 150e3 }); } R5.car[w.id] = 1; return r5(); }
    if (m.a === 'light' && R5.on && R5.car[w.id]) { const i = m.i | 0; if (i < 0 || i > 3 || R5.pil[i] || !S.near(w, 'pil' + (i + 1))) return; R5.pil[i] = 1; delete R5.car[w.id]; if (R5.pil.every(Boolean)) { R5.on = 0; R5.win = 1; r5(); R5.pil = [0, 0, 0, 0]; R5.car = {}; for (const [s, q] of onCore()) { const u = TL.user(q); if (u) for (const [id] of TL.steps(u, 'rite')) TL.advance(s, q, id); } } else r5(); }
  }

  // ---------- الرسائل ----------
  function msg(ws, w, m) {
    const t = now(), g = w.act && A[w.act]; switch (m.op) {
      case 'aj': join(ws, w, String(m.a || '')); run(); return;
      case 'as': if (g && g.ph === 'lobby' && g.ids[0] === w.id) g.at = Math.min(g.at, t + 300); return;
      case 'al': return quit(ws, w, true);
      case 'aw': w.watch = NEED[m.a] ? m.a : null; return;
      case 'acts': for (const k in A) if (A[k].ph !== 'idle') send(ws, { t: 'we', k: 'act', a: pub(A[k]) }); { const p = party(w.pid); if (p) ptyCast(p, 1); } return;
      case 'thr': { if (!g || g.ph !== 'play' || !Number.isFinite(+m.r)) return; if (t - (w.thT || 0) < 550) return; if (g.k === 'dodge') { if (g.d.life[w.id] <= 0) return; const [i, cx, cz] = S.COURT, l = loc(i, w.x, w.z); if (shoot(g, { id: w.id, x: l[0] - cx, z: l[1] - cz, y: w.y - H(i) }, +m.r - S.face(i))) w.thT = t; } else if (g.k === 'boss' && g.d.life[w.id] > 0) { w.thT = t; g.shots.push({ o: w.id, x: w.x, z: w.z, vx: Math.sin(+m.r) * 17, vz: Math.cos(+m.r) * 17, l: 1.6 }); near(g, { t: 'we', k: 'thr', id: w.id, r: +(+m.r).toFixed(2), x: +w.x.toFixed(2), z: +w.z.toFixed(2) }); } return; }
      case 'tag': { if (!g || g.k !== 'hide' || g.ph !== 'play' || g.d.sub !== 'seek' || g.d.role[w.id] !== 's' || t - (w.tgT || 0) < 500) return; w.tgT = t; let hit = null; for (const [k, i] of g.kids) { const p = S.at('hakaya', ...S.HIDE[i]); if (!g.d.found.includes(k) && Math.hypot(p[0] - w.x, p[1] - w.z) < 3.2) { hit = k; break; } } if (!hit) for (const [, q] of mem(g)) if (g.d.role[q.id] === 'h' && !g.d.found.includes(q.id) && Math.hypot(q.x - w.x, q.z - w.z) < 2.8) { hit = q.id; break; } if (hit == null) return send(ws, { t: 'we', k: 'miss' }); g.d.found.push(hit); return bc(g); }
      case 'fc': return cast_(ws, w, m.i | 0); case 'fp': return pull(ws, w); case 'fx': return endFish(ws, 'left');
      case 'ft': if (!S.near(w, 'a_fetch')) return; if (!FT.has(ws) || t - FT.get(ws).t0 > 3e4) FT.delete(ws); return fetchNew(ws, w);
      case 'fh': { const f = FT.get(ws); if (!f || t < f.t0) return; const c = Math.abs(+m.at - t) < 260 ? +m.at : t, v = mark(f, c), ok = Math.abs(v - f.tg) < f.g; f.n++; if (ok) f.ok++; const fin = f.n >= 5; send(ws, { t: 'we', k: 'fr', ok, v, n: f.n, tot: f.ok, fin, c: fin ? TL.earn(w, f.ok) : 0 }); cast('realm', { t: 'we', k: 'fetch', id: w.id, ok }); if (ok) TL.ev(ws, w, 'fetch'); if (fin) FT.delete(ws); return; }
      case 'h5': case 'rps': if (m.v != null) { const r = RPS.get(String(m.id)); if (!r) return; const i = r.p.findIndex(p => p && p.ws === ws), v = m.v | 0; if (i < 0 || v < 0 || v > 2 || r.v[i] != null) return; r.v[i] = v; if (r.v.every(x => x != null)) rpsEnd(r); return; } return duo(ws, w, m);
      case 'sit': if (w.a === 7 && S.TABLES.some(q => { const p = S.at('hakaya', q[1], q[2]); return Math.hypot(p[0] - w.x, p[1] - w.z) < 2.8; })) TL.ev(ws, w, 'sit'); return;
      case 'tb': { const q = S.TABLES[m.i | 0]; if (!q || !mkRoom || t - (w.port || 0) < 4000) return; const p = S.at('hakaya', q[1], q[2]), nr = r => Math.hypot(r.x - p[0], r.z - p[1]) < 3; if (!nr(w)) return; w.port = t; const O = [...realm()].filter(([s, r]) => s !== ws && nr(r) && r.a === 7 && !blocked(r, w.pid)), code = mkRoom(q[0]); if (!code) return; send(ws, { t: 'wpgo', code, g: q[0], host: 1 }); setTimeout(() => O.forEach(([s]) => send(s, { t: 'winv', code, g: q[0], by: w.n, pid: w.pid })), 900); return; }
      case 'pi': { const f = rec(+m.id); if (!w.pid) return send(ws, { t: 'werr', x: 'العب جولة أول عشان يصير لك حساب' }); if (!f || !f[1].pid || f[1] === w || blocked(f[1], w.pid) || t - (w.piT || 0) < 2500) return; w.piT = t; const p = party(w.pid); if (p && p.m.length >= 6) return send(ws, { t: 'werr', x: 'الربع ستة بالكثير' }); if (party(f[1].pid)) return send(ws, { t: 'werr', x: 'هو مع ربع ثانيين' }); INV.set('p:' + f[1].pid + ':' + w.pid, t); send(f[0], { t: 'we', k: 'ask', a: 'pty', pid: w.pid, id: w.id, n: w.n }); return send(ws, { t: 'we', k: 'sent', a: 'pty', n: f[1].n }); }
      case 'pa': { const from = String(m.pid || ''), k = 'p:' + w.pid + ':' + from; if (!w.pid || !INV.has(k) || t - INV.get(k) > 6e4 || party(w.pid)) return; INV.delete(k); const f = byPid(from); if (!f) return; let p = party(from); if (!p) { p = { m: [from], n: { [from]: f[1].n } }; PT.set(from, p); } if (p.m.length >= 6) return send(ws, { t: 'werr', x: 'الربع ستة بالكثير' }); p.m.push(w.pid); p.n[w.pid] = w.n; PT.set(w.pid, p); return ptyCast(p, 1); }
      case 'pl': return ptyLeave(w.pid);
      case 'pt': { const p = party(w.pid), f = p && p.m.includes(m.pid) && byPid(m.pid); if (!f || f[1] === w || f[2] !== 'realm' || w.zone !== 'realm' || w.act || t - (w.goT || 0) < 2500) return; if (f[1].act || f[1].y < TL.WATER + .4) return send(ws, { t: 'werr', x: 'مشغول الحين، جرّب بعد شوي' }); if (f[1].isle && TL.locked(TL.user(w), f[1].isle)) return send(ws, { t: 'werr', x: 'مكانه لسا مقفل عليك، كمّل القصة' }); w.goT = t; return TL.put(ws, w, f[1].x, f[1].y + .1, f[1].z, f[1].ry); }
      case 'pc': { const p = party(w.pid), x = String(m.x || '').slice(0, 80); if (!p || !x || t - (w.say || 0) < 1200) return; w.say = t; const c = TL.chat ? TL.chat(w, x) : { x }; if (c.err) return send(ws, { t: 'werr', x: c.err }); for (const pid of p.m) { const f = byPid(pid); if (f) send(f[0], { t: 'we', k: 'pc', n: w.n, x: c.x, id: w.id }); } return; }
      case 'rite': return riteMsg(ws, w, m);
    }
  }
  function leave(ws, w) { if (w.act) quit(ws, w); FISH.delete(ws); FT.delete(ws); delete R5.car[w.id]; TL.rel(ws); }
  return { msg, leave, clampAct, get: k => A[k], NAME, party, R5 };
};
