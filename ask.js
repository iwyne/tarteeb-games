// ورشة الأسئلة: اللاعبين يكتبون أسئلة، علي يوافق عليها، وتدخل الألعاب واسم صاحبها معها.
// الأنواع: surv (العائلة الترتيب + جوابك الترتيب)، fib (صدّقني)، elim (مسابقة الإقصاء)
// kv 'ask' = { n: عداد, p: [بانتظار المراجعة], a: [مقبولة], r: [آخر المرفوضة] }
const FQ = require('./games/feud-q'), BQ = require('./games/fib-q'), EQ = require('./games/elim-q');
const PTSV = [32, 24, 16, 12, 9, 7], MAXP = 5, REWARD = 50, KINDS = ['surv', 'fib', 'elim'];
const cl = (t, n) => String(t == null ? '' : t).replace(/[<>\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
module.exports = ({ STORE, PTS, STAFF, GAMES, note }) => {
  let D = { n: 0, p: [], a: [], r: [] };
  const LIVE = new Map(); // id → يشيل السؤال من الألعاب
  const pull = (arr, x) => { const i = arr.indexOf(x); if (i > -1) arr.splice(i, 1); };
  function live(x) {
    if (LIVE.has(x.id)) return; const by = x.n;
    if (x.k === 'surv') { const o = { q: x.q, a: x.a.map((t, i) => [t, PTSV[i]]), by }, J = GAMES.jwb && GAMES.jwb._bank; FQ.push(o); if (J) J.push(o); LIVE.set(x.id, () => { pull(FQ, o); if (J) pull(J, o); }); }
    else if (x.k === 'fib') { const o = { q: x.q, a: x.a[0], alt: [], l: x.a.slice(1), by }; BQ.push(o); LIVE.set(x.id, () => pull(BQ, o)); }
    else { const o = [x.d || 2, 'من اللاعبين', x.q, ...x.a, by]; EQ.push(o); LIVE.set(x.id, () => pull(EQ, o)); }
  }
  const ready = STORE.get('ask').then(o => { if (o && Array.isArray(o.a)) { D = { n: +o.n || 0, p: o.p || [], a: o.a, r: o.r || [] }; D.a.forEach(live); } }).catch(e => console.error('ask', e.message));
  const save = () => STORE.put('ask', D);
  // يتأكد من السؤال ويرتبه
  function make(m) {
    const k = String(m.kind || ''); if (!KINDS.includes(k)) return { err: 'اختر اللعبة' };
    const q = cl(m.q, 110), a = (Array.isArray(m.a) ? m.a : []).map(t => cl(t, 40)).filter(Boolean); if (q.length < 6) return { err: 'السؤال قصير' };
    if (new Set(a.map(t => t.toLowerCase())).size !== a.length) return { err: 'فيه جواب مكرر' };
    if (k === 'surv' && (a.length < 4 || a.length > 6)) return { err: 'اكتب من 4 إلى 6 أجوبة، الأشهر أول' };
    if (k === 'fib') { if (!/_{2,}/.test(q)) return { err: 'حط ____ مكان الجواب بالسؤال' }; if (a.length !== 3) return { err: 'اكتب الجواب الصح وكذبتين' }; }
    if (k === 'elim' && a.length !== 4) return { err: 'اكتب الجواب الصح و3 أجوبة غلط' };
    return { k, q: k === 'fib' ? q.replace(/_{2,}/, '____') : q, a, d: [1, 2, 3].includes(+m.d) ? +m.d : 2 };
  }
  const pub = x => ({ id: x.id, k: x.k, q: x.q, a: x.a, d: x.d, n: x.n, at: x.at });
  async function api(k, m) {
    await ready; const u = k && PTS.user(k), boss = !!(m.teamTok && STAFF && STAFF.check(m.teamTok) === 'علي'), op = String(m.op || 'view');
    if (op === 'view') return { boss, max: MAXP, reward: REWARD, total: D.a.length, can: !!u && (u.games || 0) >= 3, mine: u ? [...D.p.filter(x => x.by === k).map(x => ({ ...pub(x), st: 'wait' })), ...D.a.filter(x => x.by === k).map(x => ({ ...pub(x), st: 'ok' })), ...D.r.filter(x => x.by === k).map(x => ({ ...pub(x), st: 'no', why: x.why }))].sort((a, b) => b.at - a.at).slice(0, 40) : [], queue: boss ? D.p.map(pub) : null, live: boss ? D.a.slice(-60).reverse().map(pub) : null };
    if (op === 'add') {
      if (!u || (u.games || 0) < 3) return { err: 'العب 3 جولات أول وتقدر تكتب أسئلة' }; if (D.p.filter(x => x.by === k).length >= MAXP) return { err: `عندك ${MAXP} أسئلة تنتظر المراجعة، اصبر عليها` };
      const x = make(m); if (x.err) return x; const same = t => t.replace(/[\s؟?_.]/g, ''); if ([...D.p, ...D.a].some(y => y.k === x.k && same(y.q) === same(x.q))) return { err: 'هالسؤال موجود' };
      D.p.push({ id: ++D.n, by: k, n: cl(u.n, 20) || 'لاعب', at: Date.now(), ...x }); save(); return { ok: true };
    }
    if (op === 'del') { const i = D.p.findIndex(x => x.id === +m.id && x.by === k); if (i < 0) return { err: 'مو موجود' }; D.p.splice(i, 1); save(); return { ok: true }; }
    if (!boss) return { err: 'لعلي بس' };
    if (op === 'ok') {
      const i = D.p.findIndex(x => x.id === +m.id); if (i < 0) return { err: 'مو موجود' }; const old = D.p[i], x = m.q ? make({ ...m, kind: old.k }) : old; if (x.err) return x;
      const y = { ...old, q: x.q, a: x.a, d: x.d }; D.p.splice(i, 1); D.a.push(y); live(y); save(); PTS.balGive(y.by, REWARD); STAFF.log('علي', `قبل سؤال ${y.n}: ${y.q}`); note(y.by, `انقبل سؤالك وصار باللعبة! جاك ${REWARD} رصيد`); return { ok: true };
    }
    if (op === 'no') { const i = D.p.findIndex(x => x.id === +m.id); if (i < 0) return { err: 'مو موجود' }; const [x] = D.p.splice(i, 1); D.r = [...D.r, { ...x, why: cl(m.why, 60) }].slice(-60); save(); return { ok: true }; }
    if (op === 'off') { const i = D.a.findIndex(x => x.id === +m.id); if (i < 0) return { err: 'مو موجود' }; const [x] = D.a.splice(i, 1); const f = LIVE.get(x.id); if (f) f(); LIVE.delete(x.id); save(); return { ok: true }; }
    return { err: 'غلط' };
  }
  return { api, _D: () => D };
};
