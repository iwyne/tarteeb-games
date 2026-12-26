// المد والجزر وباب القاع ولونك.
// المد: مستوى الماء = كم واحد بالموقع الحين مقارنة بزحمتكم المعتادة (آخر 14 يوم)، kv 'sea:p' = { يوم: [أعلى عدد، ساعته] }
// باب القاع: ما ينفتح إلا بكفّين من حسابين مختلفين بنفس اللحظة، kv 'sea:t' = [[اسم، اسم، يوم، لون، لون]] ثمار الحديقة
// لونك: u.lc = { pid: نسبة } من اللي لعبت معهم، والباقي لونك أنت. الخلط بـOKLab
const BASE = ['#ffb300', '#2f6df0', '#ff5fa2', '#14b86a', '#8f45e0', '#17b3e0', '#ff5a36', '#8bc926', '#d64ad6', '#00a59a', '#f07f13', '#5b6cff'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), DAY = 864e5, HOLD = 1250, KEEP = 14;
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => Math.round(255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
const lab = c => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(c.slice(i, i + 2), 16))), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const hex = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(v).toString(16).padStart(2, '0')).join(''); };
const LA = BASE.map(lab), CH = LA.map(l => Math.hypot(l[1], l[2]));

module.exports = ({ STORE, PTS, wss, send, sockOf, rate, cleanName, mkRoom, duo, now = Date.now }) => {
  const day = () => Math.floor((now() + 3 * 3600e3) / DAY), hour = () => new Date(now() + 3 * 3600e3).getUTCHours();

  // ===== لونك =====
  const bi = pid => { let h = 7; for (const c of String(pid)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % BASE.length; }, MEMO = new WeakMap();
  // أول مرة: نطلع اللون من جولاته السابقة (u.pv)
  const lcOf = u => { if (!u.lc) { const V = u.pv || {}, o = {}; for (const p of Object.keys(V).sort((a, b) => V[b].c - V[a].c).slice(0, 8)) o[p] = Math.min(60, V[p].c); const t = Object.values(o).reduce((a, b) => a + b, 0), k = t ? Math.min(.4, 1 - .94 ** t) / t : 0; u.lc = {}; for (const p in o) { const w = +(o[p] * k).toFixed(4); if (w > .004) u.lc[p] = w; } } return u.lc; };
  const vec = (u, pid) => { const o = { ...lcOf(u) }; delete o[pid]; o[pid] = Math.max(0, 1 - Object.values(o).reduce((a, b) => a + b, 0)); return o; };
  function mixOf(v) { const m = [0, 0, 0]; let ch = 0; for (const p in v) { const i = bi(p); for (let k = 0; k < 3; k++) m[k] += LA[i][k] * v[p]; ch += CH[i] * v[p]; } const c = Math.hypot(m[1], m[2]) || .001, k = Math.max(c, ch * .88) / c; return hex([m[0], m[1] * k, m[2] * k]); }
  const colOf = k => { const pid = PTS.pidOf(k), u = PTS.user(k); if (!u) return { h: BASE[bi(pid)], r: '' }; const old = MEMO.get(u); if (old) return old; const v = vec(u, pid), o = { h: mixOf(v), r: Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([p, w]) => BASE[bi(p)] + ':' + Math.round(w * 100)).join() }; MEMO.set(u, o); return o; };
  // لملفك: من داخل بلونك وأقرب لون لك
  function detail(k) {
    const u = PTS.user(k), pid = PTS.pidOf(k); if (!u) return null; const v = vec(u, pid), nm = p => { const f = PTS.user(PTS.byPid(p)); return f ? cleanName(f.n) : ''; };
    const L = Object.entries(v).filter(x => x[0] !== pid && x[1] > .008).sort((a, b) => b[1] - a[1]).map(([p, w]) => [nm(p) || 'لاعب', BASE[bi(p)], +w.toFixed(3), p]); let near = null, m = .05;
    for (const x of L) { const f = PTS.user(PTS.byPid(x[3])); if (!f) continue; const q = vec(f, x[3]); let d = 0, a = 0, b = 0; for (const p in v) { d += v[p] * (q[p] || 0); a += v[p] ** 2; } for (const p in q) b += q[p] ** 2; d /= Math.sqrt(a * b) || 1; if (d > m) { m = d; near = [x[0], x[3], colOf(PTS.byPid(x[3])).h]; } }
    return { ...colOf(k), b: BASE[bi(pid)], me: +v[pid].toFixed(3), L: L.slice(0, 6), near };
  }
  // نهاية كل جولة (points.js): كل واحد ياخذ من لون اللي لعب معهم
  function round(rows) {
    if (rows.length < 2) return; const R = rows.slice(0, 16).map(x => ({ u: x.u, pid: PTS.pidOf(x.k) })), V = R.map(x => vec(x.u, x.pid)), k = .1 / Math.sqrt(R.length - 1);
    R.forEach((x, i) => { const v = { ...V[i] }, s = k * (R.length - 1); for (const p in v) v[p] *= 1 - s; R.forEach((_, j) => { if (j !== i) for (const p in V[j]) v[p] = (v[p] || 0) + V[j][p] * k; }); delete v[x.pid]; const L = Object.entries(v).sort((a, b) => b[1] - a[1]).filter(e => e[1] > .006).slice(0, 10); const t = L.reduce((q, e) => q + e[1], 0), z = t > .4 ? .4 / t : 1; x.u.lc = Object.fromEntries(L.map(([p, w]) => [p, +(w * z).toFixed(4)])); MEMO.delete(x.u); }); // لونك الأصلي ما ينزل عن 60% عشان ما تصيرون كلكم لون واحد
  }

  // ===== المد =====
  let PK = {}, TR = [], ok = false, dirty = 0; const ready = Promise.all([STORE.get('sea:p'), STORE.get('sea:t')]).then(([p, t]) => { if (p && typeof p === 'object') PK = { ...p, ...PK }; if (Array.isArray(t)) TR = t.concat(TR).slice(-60); ok = true; }).catch(e => console.error('sea', e.message)); // لو ما قرينا ما نحفظ، عشان ما نمسح القديم
  const keyOf = c => (c.ctx && PTS.keyOf(c.ctx.p)) || (c.w && c.w.k) || c.hk || (c.ctx ? 'x:' + c.ctx.p.id : null), on = c => c.readyState === 1;
  const people = () => { const S = new Map(); wss.clients.forEach(c => { if (!on(c)) return; const k = keyOf(c); if (k && !S.has(k)) S.set(k, c); }); return S; };
  const scale = () => { const d = day(); let m = 0; for (const x in PK) if (d - x < KEEP) m = Math.max(m, PK[x][0]); return clamp(Math.ceil(m * 1.1), 10, 80); };
  const levels = m => ({ big: Math.max(4, Math.round(m * .4)), tour: Math.max(6, Math.round(m * .65)), ship: Math.max(3, Math.round(m * .2)), door: Math.max(2, Math.round(m * .12)) });
  function snap() {
    const S = people(), n = S.size, d = day(), t = PK[d] = PK[d] || [0, 0]; if (n > t[0]) { PK[d] = [n, hour()]; dirty = 1; } for (const x in PK) if (d - x > 40) delete PK[x];
    const m = scale(); return { t: 'sea', n, m, L: levels(m), w: SLOT.reduce((a, s) => a + s.filter(p => p.length === 1).length, 0), c: [...S.keys()].slice(0, 26).map(k => colOf(k).h), fl: [...S.keys()].slice(0, 26).map(k => floats(k)) };
  }
  const floats = k => { const u = PTS.user(k); return u && u.eq && u.eq.fl === 'fl:turtle' ? 1 : 0; }; // عوامة السلحفاة (هدية الباس)
  const personal = c => { const k = keyOf(c); if (!k) return {}; const u = PTS.user(k), g = {}; if (u) for (const x in u.g || {}) if (u.g[x].p) g[x] = u.g[x].p; const e = (u && u.eq) || {}; return { me: { ...colOf(k), fl: floats(k), pid: PTS.pidOf(k), eq: { rp: e.rp, pm: e.pm } }, g }; };
  let sig = ''; const LOG = () => { const d = day(); return Array.from({ length: KEEP }, (_, i) => [d - KEEP + 1 + i, ...(PK[d - KEEP + 1 + i] || [0, 0])]); };
  const tick = () => { const s = snap(), g = [s.n, s.m, s.w].join(); if (g === sig) return; sig = g; const j = JSON.stringify(s); wss.clients.forEach(c => { if (on(c) && (c.hk || c.sv) && !c.ctx && !c.w) c.send(j); }); }; setInterval(tick, 3000).unref(); const pSave = () => { if (ok && dirty) { dirty = 0; STORE.put('sea:p', PK); } }; setInterval(pSave, 60000).unref(); if (STORE.onLast) STORE.onLast(pSave);
  const hi = c => { c.sv = 1; send(c, { ...snap(), ...personal(c) }); }; // sv = فاتح الرئيسية (داخل ديسكورد ما فيه hk)

  // ===== باب القاع: 3 أبواب، وكل باب أزواج [{c, k, n, h: أي كف ضاغط}] =====
  const SLOT = [[], [], []], TREE = () => TR.slice(-30).map(x => [x[0], x[1], x[3], x[4]]);
  const tell = p => p.forEach((a, i) => { const b = p[1 - i]; send(a.c, { t: 'dr', d: a.d, n: SLOT.map(s => s.filter(q => q.length === 1 && q[0].k !== a.k).length), o: b ? { n: b.n, c: colOf(b.k).h, h: b.h } : null, h: a.h, tr: a.d === 1 ? TREE() : undefined }); });
  function leave(c) { const a = c.dr; if (!a) return; c.dr = null; const L = SLOT[a.d], p = L.find(q => q.includes(a)); if (!p) return; clearTimeout(p.tm); p.splice(p.indexOf(a), 1); if (!p.length) L.splice(L.indexOf(p), 1); else { p[0].h = -1; tell(p); } }
  // غرفة لاثنين = أكثر لعبة تلعبونها ثنينكم، وباب البحر = أقل لعبة لعبتوها
  const best = (a, b, dir) => { const ga = (PTS.user(a) || {}).g || {}, gb = (PTS.user(b) || {}).g || {}, s = g => Math.min((ga[g] || {}).p || 0, (gb[g] || {}).p || 0), L = duo().map(g => [g, s(g), Math.random()]).sort((x, y) => dir * (y[1] - x[1]) || x[2] - y[2]); return (L[0] || ['uno'])[0]; };
  function open(p) {
    const [a, b] = p, d = a.d; if (a.h < 0 || b.h < 0 || a.h === b.h) return; const L = SLOT[d]; L.splice(L.indexOf(p), 1); a.c.dr = b.c.dr = null; const o = { t: 'dr', d, open: 1 };
    if (d === 1) { const dd = day(), [x, y] = [a, b].sort((u, v) => u.k < v.k ? -1 : 1), old = TR.findIndex(e => e[2] === dd && e[0] === x.n && e[1] === y.n); if (old < 0) { TR.push([x.n, y.n, dd, colOf(x.k).h, colOf(y.k).h]); TR = TR.slice(-60); if (ok) STORE.put('sea:t', TR); } o.tr = TREE(); o.first = !TR.some(e => e[2] === dd && !(e[0] === x.n && e[1] === y.n)); }
    else { o.g = best(a.k, b.k, d ? -1 : 1); o.code = mkRoom(o.g); }
    [a, b].forEach((u, i) => { const v = p[1 - i]; send(u.c, { ...o, o: { n: v.n, c: colOf(v.k).h, h: v.h } }); });
  }
  function door(c, m) {
    if (!rate(c, 'dr', 60)) return; if (m.a === 'out') return leave(c);
    if (m.a === 'in') {
      const k = c.hk, d = m.d | 0; if (!k || c.ctx || d < 0 || d > 2) return; const s = snap(); if (s.n > s.L.door + 2) return send(c, { t: 'dr', err: 'رجع المد وغطى الباب. ارجع له إذا هدا الموقع.' });
      leave(c); if (!c.drc) { c.drc = 1; c.once('close', () => leave(c)); } const u = PTS.user(k), a = c.dr = { c, k, d, h: -1, n: cleanName((u && k[0] === 'd' && u.n) || m.name) }, L = SLOT[d]; for (const z of SLOT.flat(2)) if (z.k === k) leave(z.c); // نفس الحساب من جهاز ثاني
      let p = L.find(q => q.length === 1); if (p) p.push(a); else L.push(p = [a]); return tell(p);
    }
    const a = c.dr; if (!a) return; const p = SLOT[a.d].find(q => q.includes(a)); if (!p) return; const b = p[1 - p.indexOf(a)];
    if (m.a === 'h') { const q = m.q | 0; a.h = q === 0 || q === 1 ? (b && b.h === q ? -1 : q) : -1; clearTimeout(p.tm); if (b && a.h >= 0 && b.h >= 0) p.tm = setTimeout(() => open(p), HOLD); tell(p); }
  }
  return { hi, door, round, colOf, detail, ready, log: () => ({ L: LOG(), m: scale(), n: people().size }), _: { SLOT, vec, bi, mixOf, levels, get PK() { return PK; }, get TR() { return TR; } } };
};
