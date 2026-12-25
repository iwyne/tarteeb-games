// صحن الملف: الشروخ والذهب، حلقة الربع، وسدو آخر 28 يوم. النتايج تجي من points.js آخر كل جولة.
// u.pk = الشروخ [{p: مين كسرك, g: اللعبة, d: يوم الكسر, x: يوم الثار أو 0}]
// u.pv = مين لعبت معه {pid: {c: كم جولة, t: آخر يوم, s: كم خسارة ورا بعض منه}}
// u.pw = الأيام {s: أول يوم, d: اليوم الحالي, c: {لعبة: عدد}, r: {يوم: لعبة}, f: {يوم: مين رقّعه}}، و u.pq = رقعاتي هالأسبوع
const DAYS = 28, LOSE = 3, MAXC = 12, MAXV = 60, PATCH = 2;
module.exports = ({ D, save, pidOf, byPid, dayN, week }) => {
  const top = c => Object.entries(c || {}).sort((a, b) => b[1] - a[1])[0];
  function weave(u, g, dn) {
    const w = u.pw = u.pw || { s: dn, d: dn, c: {}, r: {}, f: {} };
    if (w.d !== dn) { w.d = dn; w.c = {}; }
    w.c[g] = (w.c[g] || 0) + 1; w.r[dn] = top(w.c)[0]; delete w.f[dn];
    for (const o of [w.r, w.f]) for (const k in o) if (+k <= dn - DAYS) delete o[k];
  }
  // آخر الجولة: rows = [{k, u, won}]. نرجّع لكل لاعب وش تغيّر بصحنه
  function round(rows, g) {
    const dn = dayN(), out = new Map();
    for (const a of rows) {
      weave(a.u, g, dn); const V = a.u.pv = a.u.pv || {}, K = a.u.pk = a.u.pk || [], ev = [];
      for (const b of rows) {
        if (a === b) continue; const p = pidOf(b.k), x = V[p] = V[p] || { c: 0, t: dn, s: 0 }; x.c++; x.t = dn;
        if (a.won && !b.won) { x.s = 0; const o = K.find(q => q.p === p && !q.x); if (o) { o.x = dn; ev.push({ fix: 1, n: b.u.n }); } }
        else if (b.won && !a.won) { x.s++; if (x.s >= LOSE) { x.s = 0; if (!K.some(q => q.p === p && !q.x)) { K.push({ p, g, d: dn, x: 0 }); ev.push({ fix: 0, n: b.u.n }); } } }
      }
      while (K.length > MAXC) { const i = K.findIndex(q => q.x); K.splice(i < 0 ? 0 : i, 1); }
      const ks = Object.keys(V); if (ks.length > MAXV) ks.sort((p, q) => V[p].t - V[q].t || V[p].c - V[q].c).slice(0, ks.length - MAXV).forEach(p => delete V[p]);
      if (ev.length) out.set(a.k, ev);
    }
    return out;
  }
  const nameOf = p => { const k = byPid(p); return k && D[k] ? D[k].n : ''; };
  // اللي يشوفه الكل بالملف
  function view(u) {
    const dn = dayN(), w = u.pw, V = u.pv || {}, wv = [];
    for (let i = 0; i < DAYS; i++) { const d = dn - i, r = w && w.r[d], f = w && w.f[d]; wv.push(!w || d < w.s ? 0 : r ? r : f ? { by: nameOf(f) || 'لاعب' } : i ? 1 : 0); } // 0 فاضي، 1 خرق
    return {
      ck: (u.pk || []).map(q => ({ p: q.p, n: nameOf(q.p) || 'لاعب', g: q.g, d: dn - q.d, x: q.x ? 1 : 0, s: parseInt(String(q.d) + (q.p.charCodeAt(0) || 1), 10) % 1e6 })),
      fr: Object.entries(V).map(([p, x]) => ({ p, n: nameOf(p), c: x.c, d: dn - x.t })).filter(x => x.n && x.d < DAYS).sort((a, b) => b.c - a.c || a.d - b.d).slice(0, 6), wv
    };
  }
  const left = u => { const q = u.pq && u.pq.w === week() ? u.pq.n : 0; return Math.max(0, PATCH - q); };
  // رقعة: واحد لعب معك يرقّع لك يوم غبت فيه
  function patch(k, pid, i) {
    const me = D[k], tk = byPid(String(pid || '')), u = tk && D[tk]; i = Math.floor(+i);
    if (!me) return { err: 'العب جولة وحدة أول' }; if (!u) return { err: 'ما لقينا اللاعب' }; if (tk === k) return { err: 'ما ترقّع لنفسك، لازم واحد من ربعك' };
    if (!(u.pv && u.pv[pidOf(k)])) return { err: 'لازم تكونون لعبتوا مع بعض' };
    const d = dayN() - i, w = u.pw; if (!(i > 0 && i < DAYS) || !w || d < w.s || w.r[d] || w.f[d]) return { err: 'هاليوم ما يحتاج رقعة' };
    if (!left(me)) return { err: 'خلصت رقعاتك هالأسبوع، ترجع لك السبت' };
    if (!me.pq || me.pq.w !== week()) me.pq = { w: week(), n: 0 }; me.pq.n++; w.f[d] = pidOf(k); save(k); save(tk);
    return { ok: true, left: left(me), n: u.n, pl: view(u) };
  }
  return { round, view, patch, left };
};
