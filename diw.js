// الدواوين: كل شلة ديوانية، نقاط الأعضاء تنجمع، وكل أسبوع (السبت) ديوانيتين ضد بعض.
// kv 'diw' = { n, wk, mo, L: {id: ديوانية}, P: {id: خصمه}, ch: بطل الأسبوع اللي فات, cd: {k: وقت آخر طلعة} }
// ديوانية = { id, code, n, c: لون, own: k, at, mem: {k: {at, w: نقاط الأسبوع}}, ask: {k: وقت}, wp, mp, pts, w, l, r: [نتايج], fl: أسبوع الراية }
const crypto = require('crypto');
const MAX = 12, NEED = 10, COOL = 24 * 3600e3, PRIZE = 100, COLS = 6;
const cl = (t, n) => String(t == null ? '' : t).replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
module.exports = ({ STORE, PTS, STAFF, sockOf, note, dirty, invite, relook, now = Date.now }) => {
  const S = { n: 0, wk: 0, mo: 0, L: {}, P: {}, ch: null, cd: {} }, OF = new Map(); let ok = false, Q = [];
  const RY = t => new Date(t + 3 * 3600e3);
  const week = () => { const d = RY(now()), day = (d.getUTCDay() + 1) % 7; return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5 - day); }; // نفس أسبوع points.js
  const month = () => { const d = RY(now()); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
  const endAt = () => (week() + 7) * 864e5 - 3 * 3600e3;
  const save = () => { if (ok) STORE.put('diw', S); };
  const ready = STORE.get('diw').then(o => {
    if (o && o.L) Object.assign(S, o); for (const id in S.L) for (const k in S.L[id].mem) OF.set(k, id);
    ok = true; roll(); Q.forEach(a => add(...a)); Q = [];
  }).catch(e => console.error('diw', e.message)); // ما نحفظ لو ما قدرنا نقرا، عشان ما نمسح الدواوين
  const of = k => S.L[OF.get(k)] || null, all = () => Object.values(S.L), size = d => Object.keys(d.mem).length;
  const order = () => all().sort((a, b) => b.mp - a.mp || b.pts - a.pts || a.at - b.at);
  const tell = (d, msg, but) => Object.keys(d.mem).forEach(k => k !== but && note(k, msg));

  // الخصوم: نرتبهم بقوة الأسبوع اللي فات وعدد الأعضاء، وكل ديوانية ضد اللي جنبها
  function pairAll(pow) { S.P = {}; const L = all().sort((a, b) => (pow[b.id] || 0) - (pow[a.id] || 0) || size(b) - size(a) || a.at - b.at); for (let i = 0; i + 1 < L.length; i += 2) { S.P[L[i].id] = L[i + 1].id; S.P[L[i + 1].id] = L[i].id; } }
  function pairOne(d) { if (S.P[d.id]) return; const e = all().find(x => x.id !== d.id && !S.P[x.id]); if (e) { S.P[d.id] = e.id; S.P[e.id] = d.id; } }
  function roll() {
    if (!ok) return; const wk = week(), mo = month(); let ch = false;
    if (S.wk !== wk) {
      if (S.wk) {
        const pow = {}, won = []; for (const d of all()) pow[d.id] = d.wp;
        for (const d of all()) { // النتيجة
          const e = S.L[S.P[d.id]]; if (!e || (!d.wp && !e.wp)) continue; const x = d.wp > e.wp ? 1 : d.wp < e.wp ? -1 : 0;
          d.r = [{ n: e.n, a: d.wp, b: e.wp, x }, ...(d.r || [])].slice(0, 10); if (x > 0) { d.w++; d.fl = wk; won.push(d); } else if (x < 0) d.l++;
          for (const k in d.mem) if (x > 0 && d.mem[k].w > 0) PTS.balGive(k, PRIZE);
          tell(d, x > 0 ? `فازت ديوانيتكم على ${e.n}! الراية لكم، واللي لعب جاه ${PRIZE} رصيد` : x < 0 ? `${e.n} أخذوا الأسبوع. خصم جديد ينتظركم` : `تعادلتوا مع ${e.n}`);
        }
        const c = won.sort((a, b) => b.wp - a.wp)[0]; S.ch = c ? { id: c.id, n: c.n, c: c.c, v: c.wp, s: strips(c) } : null;
        for (const d of all()) { d.wp = 0; for (const k in d.mem) d.mem[k].w = 0; } pairAll(pow);
      }
      S.wk = wk; ch = true;
    }
    if (S.mo !== mo) { for (const d of all()) d.mp = 0; S.mo = mo; ch = true; }
    if (ch) save();
  }
  setInterval(() => { try { if (STORE.sure()) STORE.tx(roll); } catch (e) { console.error('diw roll', e); } }, 60e3).unref();

  // نقاط الجولة (من points.js)
  function add(k, v) { if (!ok) { if (Q.length < 500) Q.push([k, v]); return; } roll(); const d = of(k); if (!d || !(v > 0)) return; d.mem[k].w += v; d.wp += v; d.mp += v; d.pts += v; save(); }

  // السدو: كل عضو خط، ينعطى أول نقشة فاضية لما يدخل (0-5، ومن 6 إلى 11 نفسها بألوان معكوسة)، وعرضه من نقاطه
  const pick = d => { const u = new Set(Object.values(d.mem).map(x => x.p)), F = [], G = []; for (let i = 0; i < 12; i++) if (!u.has(i)) (i < 6 ? F : G).push(i); const L = F.length ? F : G; return L.length ? L[Math.floor(Math.random() * L.length)] : 0; };
  const strips = d => Object.keys(d.mem).map(k => ({ p: d.mem[k].p || 0, v: d.mem[k].w, at: d.mem[k].at })).sort((a, b) => b.v - a.v || a.at - b.at).map(x => [x.p, x.v]);
  const short = d => ({ id: d.id, n: d.n, c: d.c, wp: d.wp, mp: d.mp, sz: size(d), on: Object.keys(d.mem).filter(k => sockOf(k).length).length, fl: d.fl === S.wk, s: strips(d) });
  function full(d, k) {
    const e = S.L[S.P[d.id]], own = d.own === k, row = x => { const u = PTS.user(x) || {}; return { pid: PTS.pidOf(x), n: u.n || 'لاعب', a: u.a || '' }; };
    return { ...short(d), rank: order().indexOf(d) + 1, w: d.w, l: d.l, r: d.r || [], pts: d.pts, own, mine: !!d.mem[k], asked: !!(d.ask || {})[k], code: d.mem[k] ? d.code : null, foe: e ? { ...short(e), rank: order().indexOf(e) + 1 } : null,
      mem: Object.keys(d.mem).map(x => ({ ...row(x), w: d.mem[x].w, at: d.mem[x].at, p: d.mem[x].p || 0, on: sockOf(x).length > 0, own: x === d.own, me: x === k })).sort((a, b) => b.w - a.w || a.at - b.at),
      asks: own ? Object.keys(d.ask || {}).map(row) : [] };
  }
  const code = () => { for (;;) { const c = crypto.randomBytes(5).toString('hex'); if (!all().some(d => d.code === c)) return c; } };
  const wait = k => { const t = (S.cd[k] || 0) + COOL - now(); if (t <= 0) { delete S.cd[k]; return ''; } const h = Math.ceil(t / 3600e3); return `طلعت من ديوانية توّك، تقدر تدخل ثانية بعد ${h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? h + ' ساعات' : h + ' ساعة'}`; };
  function name(m, but) {
    const n = cl(m.n, 14).replace(/^ديوانية\s+/, ''); if (n.length < 2) return { err: 'اكتب اسم من حرفين وفوق' }; if (dirty(n)) return { err: 'اختر اسم ثاني' };
    const q = t => t.replace(/\s/g, '').replace(/[أإآ]/g, 'ا').toLowerCase(); if (all().some(d => d !== but && q(d.n) === q(n))) return { err: 'فيه ديوانية بهالاسم' }; return { n };
  }
  function enter(d, k) { for (const x of all()) if (x.ask) delete x.ask[k]; d.mem[k] = { at: now(), w: 0, p: pick(d) }; OF.set(k, d.id); relook(k); }
  function leave(d, k) { // نقاطه تبقى للديوانية، والمؤسس لو طلع تروح لأقدم عضو
    delete d.mem[k]; OF.delete(k); S.cd[k] = now(); const L = Object.keys(d.mem).sort((a, b) => d.mem[a].at - d.mem[b].at);
    if (!L.length) drop(d); else if (d.own === k) { d.own = L[0]; note(L[0], `صرت راعي ديوانية ${d.n}`); } relook(k);
  }
  function drop(d) { const e = S.L[S.P[d.id]]; delete S.P[d.id]; delete S.L[d.id]; if (e) { delete S.P[e.id]; pairOne(e); } }
  async function api(k, m) {
    await ready; if (!ok) return { err: 'الدواوين ما اشتغلت، جرّب بعد شوي' }; roll();
    const u = PTS.user(k), op = String(m.op || 'view'), boss = !!(m.teamTok && STAFF && STAFF.check(m.teamTok) === 'علي'), me = of(k), g = u ? u.games || 0 : 0, by = pid => PTS.byPid(String(pid || ''));
    const view = () => { const d = of(k); return { ok: true, max: MAX, need: NEED, games: g, can: g >= NEED, boss, end: endAt() - now(), prize: PRIZE, ch: S.ch, list: order().slice(0, 60).map(short), total: all().length, me: d ? full(d, k) : null, asks: all().filter(x => (x.ask || {})[k]).map(x => x.id) }; };
    if (op === 'view') return view();
    if (op === 'home') { const e = me && S.L[S.P[me.id]]; return { ok: true, total: all().length, ch: S.ch, me: me ? { n: me.n, c: me.c, s: strips(me), wp: me.wp, foe: e ? { n: e.n, wp: e.wp } : null } : null }; }
    if (op === 'get') { const d = S.L[m.id]; return d ? { ok: true, d: full(d, k) } : { err: 'هالديوانية ما عاد لها وجود' }; }
    if (op === 'peek') { const d = all().find(x => x.code === String(m.code || '')); return d ? { ok: true, d: full(d, k) } : { err: 'رابط الدعوة قديم، اطلب رابط جديد' }; }
    if (op === 'new') {
      if (me) return { err: 'أنت بديوانية، اطلع منها أول' }; if (g < NEED) return { err: `العب ${NEED} جولات أول، لعبت ${g}` }; const w = wait(k); if (w) return { err: w }; const x = name(m); if (x.err) return x;
      const d = { id: 'd' + (++S.n), code: code(), n: x.n, c: Math.min(COLS - 1, Math.max(0, m.c | 0)), own: k, at: now(), mem: {}, ask: {}, wp: 0, mp: 0, pts: 0, w: 0, l: 0, r: [], fl: 0 };
      S.L[d.id] = d; enter(d, k); pairOne(d); save(); return view();
    }
    if (op === 'join' || op === 'ask') {
      if (!u) return { err: 'العب جولة وحدة أول' }; if (me) return { err: 'أنت بديوانية، اطلع منها أول' }; const w = wait(k); if (w) return { err: w };
      const d = op === 'join' ? all().find(x => x.code === String(m.code || '')) : S.L[m.id]; if (!d) return { err: op === 'join' ? 'رابط الدعوة قديم، اطلب رابط جديد' : 'هالديوانية ما عاد لها وجود' }; if (size(d) >= MAX) return { err: 'الديوانية مليانة' };
      if (op === 'join') { enter(d, k); tell(d, `${u.n} دخل ديوانيتكم`, k); save(); return view(); }
      d.ask = d.ask || {}; if (d.ask[k]) return { err: 'طلبك واصلهم، انتظر الرد' }; if (Object.keys(d.ask).length >= 20) return { err: 'عندهم طلبات كثيرة، جرّب بعدين' }; if (all().filter(x => (x.ask || {})[k]).length >= 3) return { err: 'عندك 3 طلبات تنتظر الرد' };
      d.ask[k] = now(); note(d.own, `${u.n} يبي يدخل ديوانيتكم`); save(); return view();
    }
    if (op === 'zap') { if (!boss) return { err: 'لعلي بس' }; const d = S.L[m.id]; if (!d) return { err: 'مو موجودة' }; tell(d, `انحذفت ديوانية ${d.n}`); const L = Object.keys(d.mem); L.forEach(x => OF.delete(x)); drop(d); L.forEach(relook); STAFF.log('علي', `حذف ديوانية ${d.n}`); save(); return view(); }
    if (!me) return { err: 'ما أنت بديوانية' };
    if (op === 'out') { const n = u ? u.n : ''; leave(me, k); if (S.L[me.id]) tell(me, `${n} طلع من الديوانية`); save(); return view(); }
    if (op === 'call') { const r = Object.keys(me.mem).filter(x => x !== k).map(x => invite(k, x)); const c = r.filter(x => x === true).length; return c ? { ok: true, c } : { err: r.find(x => typeof x === 'string') || 'محد من ديوانيتك داخل الحين' }; }
    if (me.own !== k) return { err: 'لراعي الديوانية بس' };
    if (op === 'yes' || op === 'no') {
      const x = by(m.pid); if (!x || !me.ask[x]) return { err: 'الطلب ما عاد موجود' }; if (op === 'yes' && size(me) >= MAX) return { err: 'الديوانية مليانة' }; delete me.ask[x];
      if (op === 'yes') { if (of(x)) { save(); return { err: 'دخل ديوانية ثانية' }; } enter(me, x); note(x, `قبلوك بديوانية ${me.n}`); } save(); return view();
    }
    if (op === 'kick' || op === 'give') { const x = by(m.pid); if (!x || x === k || !me.mem[x]) return { err: 'مو بالديوانية' }; if (op === 'give') { me.own = x; note(x, `صرت راعي ديوانية ${me.n}`); } else { leave(me, x); delete S.cd[x]; note(x, `طلّعوك من ديوانية ${me.n}`); } save(); return view(); }
    if (op === 'edit') { const x = name(m, me); if (x.err) return x; me.n = x.n; me.c = Math.min(COLS - 1, Math.max(0, m.c | 0)); Object.keys(me.mem).forEach(relook); save(); return view(); }
    if (op === 'link') { me.code = code(); save(); return view(); }
    return { err: 'غلط' };
  }
  return { api, add, roll, ready, tag: k => { const d = of(k); return d ? { n: d.n, c: d.c, s: strips(d).slice(0, 3).map(x => x[0]), fl: d.fl === S.wk } : null; }, _S: S };
};
