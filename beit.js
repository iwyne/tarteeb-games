// البيت الحي: كل لاعب له بيت، وكل ديوانية لها بيت مشترك. يكبر من الجولات الحقيقية (points.js) ويتذكر الطاولة والورق.
// kv 'bt:u:<مفتاح اللاعب>' أو 'bt:d:<رقم الديوانية>' =
// { s: أول يوم, b: {لعبة: عدد قبل البيت}, h: [[يوم, {لعبة: عدد}]], pg: {لعبة: {pid: عدد}}, pr: {'pid|pid': [سوا, فوز الأول, فوز الثاني]}, pp: {pid: [اسم, آخر يوم]},
//   mk: [آثار الطاولة], c: {ورقة: {L: [آثار], w: كم ختمت, v: {اسم: كم مرة ضرته}}}, wp: {لعبة: يوم المسح} }
const MAXH = 420, MAXM = 26, MAXC = 40, MAXL = 5, MAXP = 24, OPEN = 5;
module.exports = ({ STORE, PTS, dw, games, now = Date.now, rand = Math.random }) => {
  const day = () => Math.floor((now() + 3 * 3600e3) / 864e5), HS = new Map(), WAIT = new Map(), NEW = new Set();
  const cl = s => String(s == null ? '' : s).replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16) || 'لاعب';
  const dwOf = k => { const D = dw(), L = D && D._S && D._S.L; if (!L || !k) return null; for (const id in L) if (L[id].mem[k]) return L[id]; return null; };
  const blank = () => ({ s: day(), b: {}, h: [], pg: {}, pr: {}, pp: {}, mk: [], c: {}, wp: {} });
  // بيت اللاعب يبدأ من تاريخه: عدد جولاته قبل، وآخر 28 يوم من سدوه
  function seed(k) {
    const H = blank(), u = PTS.user(k); if (!u) return H; const g = u.g || {}, w = u.pw || {}, d0 = day(), me = PTS.pidOf(k);
    for (const d of Object.keys(w.r || {}).map(Number).sort((a, b) => a - b)) if (d < d0 && games.includes(w.r[d])) H.h.push([d, { [w.r[d]]: 1 }]);
    if (H.h.length) H.s = H.h[0][0];
    for (const x in g) if (games.includes(x)) { const n = (g[x].p || 0) - H.h.reduce((a, r) => a + (r[1][x] || 0), 0); if (n > 0) H.b[x] = n; if (g[x].p) H.pg[x] = { [me]: g[x].p }; }
    H.pp[me] = [cl(u.n), u.days ? u.days.last || d0 : d0];
    const V = u.pv || {}, Y = u.vs || {}; for (const p of Object.keys(V).sort((a, b) => V[b].c - V[a].c).slice(0, 10)) { const f = PTS.user(PTS.byPid(p)); if (!f) continue; H.pp[p] = [cl(f.n), V[p].t]; const y = Y[p] || {}; H.pr[key(me, p)] = me < p ? [V[p].c, y.w || 0, y.l || 0] : [V[p].c, y.l || 0, y.w || 0]; }
    return H;
  }
  const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  async function load(id) {
    if (HS.has(id)) return HS.get(id); if (WAIT.has(id)) return WAIT.get(id);
    const p = STORE.get('bt:' + id).then(o => { const H = o && o.h ? Object.assign(blank(), o) : id[0] === 'u' ? seed(id.slice(2)) : blank(); if (!(o && o.h)) NEW.add(id); HS.set(id, H); return H; }).finally(() => WAIT.delete(id)); // لو ما قدرنا نقرا نرمي الخطأ، عشان ما نحفظ بيت فاضي فوق القديم
    WAIT.set(id, p); return p;
  }
  const save = id => { const H = HS.get(id); if (H) STORE.put('bt:' + id, H); };
  if (setInterval) setInterval(() => { if (HS.size > 400) for (const id of [...HS.keys()].slice(0, HS.size - 300)) HS.delete(id); }, 6e5).unref();

  // ===== أحداث الأونو وقت اللعب (server.js) =====
  const ev = (r, k, o) => { if (!r || r.game !== 'uno') return; const L = r.bev = r.bev || []; if (L.length < 80) L.push({ k, ...o }); };
  // بيت الغرفة: ديوانية اللاعبين لو اثنين منها، وإلا بيت المضيف
  function homeOf(r) {
    const P = r.players.filter(p => !p.bot), C = {}; for (const p of P) { const d = dwOf(PTS.keyOf(p)); if (d && (C[d.id] = (C[d.id] || 0) + 1) > 1) return 'd:' + d.id; }
    const h = P.find(p => p.id === r.host) || P[0], k = h && PTS.keyOf(h); return k ? 'u:' + k : null;
  }
  const pack = L => L.map(x => [x[1], x[2], x[3], x[4]]);
  // بداية الجولة: نلصق آثار البيت على ورق الجولة وطاولتها
  function start(r, push) {
    r.bev = []; r.btM = null; const id = homeOf(r); if (!id) return; const put = H => {
      for (const c of r.deck.concat(r.discard, ...r.players.map(p => p.hand || []))) { const o = c.k && H.c[c.k]; if (o && o.L.length) c.m = pack(o.L); }
      r.btM = H.mk.slice(-16).map(m => [m.k, m.x, m.y, m.r, m.k === 'name' ? m.n : 0]);
    };
    if (HS.has(id)) return put(HS.get(id)); const g = r.deck; load(id).then(H => { if (r.deck === g || r.phase === 'play') { put(H); push && push(r); } }).catch(() => {});
  }

  // ===== نهاية الجولة (points.js): rows = [{p, k, u, won}] =====
  function count(H, G, rows, d) {
    let t = H.h[H.h.length - 1]; if (!t || t[0] !== d) H.h.push(t = [d, {}]); t[1][G] = (t[1][G] || 0) + 1;
    while (H.h.length > MAXH) { const [, c] = H.h.shift(); for (const g in c) H.b[g] = (H.b[g] || 0) + c[g]; H.s = H.h[0][0]; }
    const g = H.pg[G] = H.pg[G] || {}, I = rows.map(x => PTS.pidOf(x.k));
    rows.forEach((x, i) => { g[I[i]] = (g[I[i]] || 0) + 1; H.pp[I[i]] = [cl(x.u.n), d]; });
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) { const k = key(I[i], I[j]), o = H.pr[k] = H.pr[k] || [0, 0, 0], a = k.startsWith(I[i] + '|') ? rows[i] : rows[j], b = a === rows[i] ? rows[j] : rows[i]; o[0]++; if (a.won && !b.won) o[1]++; else if (b.won && !a.won) o[2]++; }
    const P = Object.keys(H.pp); if (P.length > MAXP) { const s = p => Object.keys(H.pr).reduce((a, k) => a + (k.split('|').includes(p) ? H.pr[k][0] : 0), 0); for (const p of P.sort((a, b) => H.pp[a][1] - H.pp[b][1] || s(a) - s(b)).slice(0, P.length - MAXP)) { if (I.includes(p)) continue; delete H.pp[p]; for (const k in H.pr) if (k.split('|').includes(p)) delete H.pr[k]; for (const q in H.pg) delete H.pg[q][p]; } }
  }
  function spot(H) { let b = [0, 0], w = -1; for (let i = 0; i < 40; i++) { const a = rand() * 6.283, q = Math.sqrt(rand()) * .7, x = Math.cos(a) * q, y = Math.sin(a) * q, m = Math.min(9, ...H.mk.map(o => Math.hypot(o.x - x, o.y - y))); if (m > w) { w = m; b = [x, y]; } if (m > .3) break; } return b.map(v => +v.toFixed(3)); }
  function mark(H, d, k, n, t, x) { if (H.mk.filter(m => m.d === d).length >= 4) return; const [a, b] = spot(H); H.mk.push({ d, k, x: a, y: b, r: +(rand() - .5).toFixed(2), n: cl(n), t, ...x }); while (H.mk.length > MAXM) H.mk.shift(); }
  function table(H, d, r, rows, G, pk) {
    const E = r.bev || [], f = k => E.filter(e => e.k === k);
    // شرخ من اللي غلبك 3 مرات، ويلتحم ذهب إذا أخذت ثارك (نفس شروخ الصحن)
    for (const x of rows) for (const e of pk.get(x.k) || []) {
      const me = cl(x.u.n), o = cl(e.n); if (!e.fix) return mark(H, d, 'crack', o, `${o} غلب ${me} 3 مرات ورا بعض، وانشقت الطاولة`, { a: me, b: o });
      const c = H.mk.find(m => m.k === 'crack' && m.a === me && m.b === o); if (c) { c.k = 'gold'; c.gd = d; c.gt = `${me} أخذ ثاره من ${o}، ولحمتوا الشرخ بذهب`; return; }
    }
    const w = rows.find(x => x.won && x.u.st > 0 && x.u.st % 5 === 0); if (w && !H.mk.some(m => m.k === 'name' && m.d === d && m.n === cl(w.u.n))) return mark(H, d, 'name', w.u.n, `${cl(w.u.n)} حفر اسمه بعد ${w.u.st} فوزات ورا بعض`);
    if (G !== 'uno') return; const h = f('one')[0]; if (h) return mark(H, d, 'burn', h.by, `${cl(h.by)} رمى +${h.n} على ${cl(h.to)} وهو باقي له ورقة`);
    const o = f('owed').sort((a, b) => b.n - a.n)[0]; if (o && o.n >= 6) return mark(H, d, 'scr', o.to, `${cl(o.to)} سحب ${o.n} ورقات مرة وحدة وخبط الطاولة`.replace(/(\d+) ورقات/, (a, n) => n > 10 ? n + ' ورقة' : n + ' أوراق'));
    const c = f('catch')[0]; if (c && rand() < .5) return mark(H, d, 'spill', c.to, `${cl(c.to)} نسى يقول أونو، وكب الشاي`);
    const n = total(H, 'uno'); if (n % 25 === 0) return mark(H, d, 'tally', '', `الجولة رقم ${n} على هالطاولة`);
    const min = r.pts ? Math.round((now() - r.pts.at) / 6e4) : 0; if (min >= 10) return mark(H, d, 'ring', '', `جولة طوّلت ${min} دقيقة، وهذا أثر الفنجان`);
    if (rand() < .04) mark(H, d, 'paw', '', 'القط مشى فوق الطاولة وأنتم تلعبون');
  }
  function cards(H, d, r) {
    let n = 0; const E = r.bev || []; const put = (k, kind, t, x) => { if (!k || n > 1) return; const o = H.c[k] = H.c[k] || { L: [], w: 0, v: {} }; if (x) { o.v[x] = (o.v[x] || 0) + 1; } o.L.push([d, kind, +(.2 + rand() * .6).toFixed(2), +(.2 + rand() * .6).toFixed(2), 1 + (rand() * 900 | 0), t]); if (o.L.length > MAXL) o.L.splice(o.L[0][1] === 'gold' ? 1 : 0, 1); n++; };
    for (const e of E) if (e.k === 'one') put(e.c, 'burn', `${cl(e.by)} رماها على ${cl(e.to)} وهو باقي له ورقة`, cl(e.to));
    const w = E.filter(e => e.k === 'win').pop(); if (w && w.c) { const o = H.c[w.c] = H.c[w.c] || { L: [], w: 0, v: {} }; o.w++; if (o.w > 1 || Object.values(H.c).filter(q => q.L.length).length < 12) put(w.c, o.w === 3 ? 'gold' : 'print', o.w === 3 ? `${cl(w.by)} ختم فيها، وصارت ثالث جولة تنختم فيها` : `${cl(w.by)} ختم فيها الجولة`); }
    for (const e of E) { if (e.k === 'jump') put(e.c, 'tape', `${cl(e.by)} قفز فيها قبل الكل، وانمزعت`); if (e.k === 'owed' && e.n >= 8) put(e.c, 'scr', `${cl(e.to)} سحب ${e.n} بسببها وخدشها`, cl(e.to)); }
    if (rand() < .04) { const c = r.discard && r.discard[r.discard.length * rand() | 0]; if (c) put(c.k, 'bite', 'القط عضها'); }
    const K = Object.keys(H.c); if (K.length > MAXC) { const last = k => { const L = H.c[k].L; return L.length ? L[L.length - 1][0] : 0; }; K.sort((a, b) => H.c[a].L.length - H.c[b].L.length || last(a) - last(b)).slice(0, K.length - MAXC).forEach(k => delete H.c[k]); }
  }
  const total = (H, g) => (H.b[g] || 0) + H.h.reduce((a, x) => a + (x[1][g] || 0), 0);
  function round(r, rows, G, pk) {
    if (!games.includes(G) || !rows.length) return; const d = day(), D = {}, L = rows.map(x => ['u:' + x.k, rows]);
    for (const x of rows) { const o = dwOf(x.k); if (o) (D[o.id] = D[o.id] || []).push(x); } for (const id in D) if (D[id].length > 1) L.push(['d:' + id, D[id]]);
    const S = { bev: r.bev || [], pts: { at: r.pts && r.pts.at }, discard: (r.discard || []).slice() }; r.bev = [];
    for (const [id, R] of L) load(id).then(H => { if (NEW.delete(id) && H.b[G]) H.b[G]--; count(H, G, R, d); table(H, d, S, R, G, pk || new Map()); if (G === 'uno') cards(H, d, S); save(id); }).catch(e => console.error('beit', id[0], e.message));
  }

  // ===== الصفحة =====
  const wt = q => (q.nm ? 20 : 0) + q.L.reduce((a, l) => a + (l[1] === 'print' ? 1 : 5), 0); // الأوراق اللي لها سالفة أول
  function view(H, k, id) {
    const T = {}; for (const g in H.b) T[g] = (T[g] || 0) + H.b[g]; for (const [, c] of H.h) for (const g in c) T[g] = (T[g] || 0) + c[g];
    const nm = p => { const u = PTS.user(PTS.byPid(p)); return u ? cl(u.n) : (H.pp[p] || ['لاعب'])[0]; }, sum = p => Object.keys(H.pr).reduce((a, q) => a + (q.split('|').includes(p) ? H.pr[q][0] : 0), 0), me = PTS.pidOf(k);
    const P = Object.keys(H.pp).sort((a, b) => (b === me) - (a === me) || sum(b) - sum(a) || H.pp[b][1] - H.pp[a][1]).slice(0, 8);
    const top = g => Object.entries(H.pg[g] || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => [nm(x[0]), x[1]]), cards = Object.entries(H.c).filter(([, o]) => o.L.length).map(([c, o]) => { const v = Object.entries(o.v).sort((a, b) => b[1] - a[1])[0]; return { c, w: o.w, nm: v && v[1] > 2 ? `كاسرة ${v[0]}` : o.w > 2 ? 'المحظوظة' : '', L: o.L }; }).sort((a, b) => wt(b) - wt(a) || b.L[b.L.length - 1][0] - a.L[a.L.length - 1][0]).slice(0, 30);
    return { ok: true, id: id[0], s: H.s, d: day(), open: OPEN, b: H.b, h: H.h, top: Object.fromEntries(Object.keys(T).map(g => [g, top(g)])), mk: H.mk.map(({ a, b, ...m }) => m), c: cards, wp: H.wp, pp: P.map(p => ({ p, n: nm(p), d: H.pp[p][1], me: p === me })), pr: Object.entries(H.pr).map(([q, v]) => [...q.split('|'), ...v]).filter(q => P.includes(q[0]) && P.includes(q[1])) };
  }
  async function api(k, m) {
    if (!k || !PTS.user(k)) return { err: 'العب جولة وحدة أول، وينبني بيتك' };
    const D = dwOf(k), id = m.h === 'dw' && D ? 'd:' + D.id : 'u:' + k, H = await load(id);
    if (m.op === 'wipe') { NEW.delete(id); const g = String(m.g || ''); if (!games.includes(g)) return { err: 'ما لقينا الغرفة' }; H.wp[g] = day(); save(id); }
    return { ...view(H, k, id), dw: D ? D.n : null, t: id[0] === 'd' ? `بيت ديوانية ${D.n}` : 'بيتك' };
  }
  return { ev, start, round, api, load, _HS: HS };
};
