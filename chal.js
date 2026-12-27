// تحدي صديق على رصيد: كل واحد يحط نفس المبلغ (50 إلى 500)، واللي يفوز ياخذ المبلغين. رصيد بس، الترتيب ما يتأثر.
// الشروط: ربع ضايفين بعض، مو نفس الجهاز أو الشبكة، 3 تحديات باليوم لكل واحد، والتحدي ينتظر الرد 10 دقايق.
// لما يقبل: نسوي غرفة جديدة للعبة ويدخلونها الثنين. اللي يطلع من الغرفة وقت اللعب يخسر، ولو ما بدت اللعبة خلال 10 دقايق أو انلغت يرجع المبلغ للثنين.
module.exports = ({ PTS, STORE, GAMES, rooms, send, sockOf, frGet, mkRoom }) => {
  const AMTS = [50, 100, 250, 500], DAY_MAX = 3, WAIT_MS = 10 * 60e3, START_MS = 10 * 60e3;
  const NO = ['art'];
  let ST = { list: [], day: {} }; // list: {id, a, b, an, bn, g, amt, st:'wait'|'go'|'play', at, code, base}
  const ready = Promise.all([STORE.get('meta:chal'), PTS.ready]).then(([v]) => STORE.tx(() => { // ننتظر الحسابات، وإلا يضيع الرصيد المرجّع
    // بعد ما يرجع السيرفر: أي تحدي ما خلص نرجّع فلوسه
    if (v && Array.isArray(v.list)) { v.list.forEach(c => { PTS.balGive(c.a, c.amt); if (c.st !== 'wait') PTS.balGive(c.b, c.amt); }); ST.day = v.day || {}; }
    save();
  })).catch(e => console.error('chal', e.message));
  const save = () => { try { Promise.resolve(STORE.put('meta:chal', { list: ST.list.map(c => ({ ...c })), day: ST.day })).catch(() => {}); } catch {} };
  const dkey = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const used = k => { const d = dkey(); if (ST.day.d !== d) ST.day = { d }; return ST.day[k] || 0; };
  const okGame = g => !!GAMES[g] && !NO.includes(g) && (GAMES[g].min || 2) <= 2 && (GAMES[g].max || 2) >= 2;
  const notify = (k, m) => sockOf(k).forEach(ws => send(ws, m));
  const nm = k => (PTS.pub(k) || {}).n || 'لاعب';
  const card = (c, me) => { const other = me === c.a ? c.b : c.a; return { id: c.id, n: me === c.a ? c.bn : c.an, g: c.g, amt: c.amt, st: c.st, mine: me === c.a, at: c.at, code: c.code || null, h2h: PTS.h2hOf(me, other) }; };

  function drop(c) { ST.list = ST.list.filter(x => x !== c); save(); }
  const refund = (c, why) => STORE.tx(() => refund1(c, why)), settle = (c, win) => STORE.tx(() => settle1(c, win)); // الرصيد والتحدي ينحفظون سوا، والإشعار بعد التأكيد
  function refund1(c, why) {
    PTS.balGive(c.a, c.amt); if (c.st !== 'wait') PTS.balGive(c.b, c.amt);
    drop(c); [c.a, c.b].forEach(k => notify(k, { t: 'chalres', id: c.id, draw: true, why, amt: c.amt, n: k === c.a ? c.bn : c.an }));
  }
  function settle1(c, win) {
    const lose = win === c.a ? c.b : c.a;
    PTS.balGive(win, c.amt * 2); PTS.h2h(win, lose, true); PTS.h2h(lose, win, false); drop(c);
    notify(win, { t: 'chalres', id: c.id, win: true, amt: c.amt * 2, n: win === c.a ? c.bn : c.an, h2h: PTS.h2hOf(win, lose) });
    notify(lose, { t: 'chalres', id: c.id, win: false, amt: c.amt, n: lose === c.a ? c.bn : c.an, h2h: PTS.h2hOf(lose, win) });
  }

  async function api(k, m) {
    await ready;
    const op = String(m.op || 'list');
    if (op === 'list') return { list: ST.list.filter(c => c.a === k || c.b === k).map(c => card(c, k)), left: Math.max(0, DAY_MAX - used(k)), amts: AMTS, games: Object.keys(GAMES).filter(okGame) };
    if (op === 'send') {
      const pid = String(m.pid || '').slice(0, 20), tk = PTS.byPid(pid), amt = Math.round(+m.amt || 0), g = String(m.g || '');
      if (!tk || tk === k) return { err: 'ما لقينا اللاعب' };
      if (!(await frGet(k)).has(pid) || !(await frGet(tk)).has(PTS.pidOf(k))) return { err: 'التحدي بس للربع اللي ضايفين بعض' };
      const gi = PTS.giftInfo(k); if (gi.why) return { err: gi.why.replace('الإهداء', 'التحدي') };
      if (PTS.sameNet(k, tk)) return { err: 'ما ينفع تتحدى حساب من نفس جهازك أو شبكتك' };
      if (!AMTS.includes(amt)) return { err: 'اختر المبلغ' };
      if (!okGame(g)) return { err: 'هاللعبة ما تنفع للتحدي' };
      if (used(k) >= DAY_MAX) return { err: `وصلت حد التحديات اليوم (${DAY_MAX})` };
      if (ST.list.some(c => (c.a === k && c.b === tk) || (c.a === tk && c.b === k))) return { err: 'بينكم تحدي مفتوح' };
      if (!PTS.balTake(k, amt)) return { err: 'رصيدك ما يكفي' };
      ST.day[k] = used(k) + 1;
      const c = { id: Math.random().toString(36).slice(2, 10), a: k, b: tk, an: nm(k), bn: nm(tk), g, amt, st: 'wait', at: Date.now() };
      ST.list.push(c); save();
      notify(tk, { t: 'chal', c: card(c, tk) });
      return { ok: true, c: card(c, k), left: DAY_MAX - used(k) };
    }
    const c = ST.list.find(x => x.id === String(m.id || '')); if (!c || (c.a !== k && c.b !== k)) return { err: 'التحدي خلص' };
    if (op === 'no') { // اللي انتحدى يرفض، أو اللي تحدى يسحب
      if (c.st !== 'wait') return { err: 'التحدي بدا' };
      PTS.balGive(c.a, c.amt); drop(c); notify(c.a === k ? c.b : c.a, { t: 'chalno', id: c.id, n: nm(k), back: c.a !== k ? c.amt : 0 }); return { ok: true };
    }
    if (op === 'yes') {
      if (c.b !== k || c.st !== 'wait') return { err: 'التحدي خلص' };
      if (!PTS.balTake(k, c.amt)) return { err: 'رصيدك ما يكفي' };
      const code = mkRoom(c.g); if (!code) { PTS.balGive(k, c.amt); return { err: 'ما قدرنا نسوي الغرفة' }; }
      c.st = 'go'; c.code = code; c.at = Date.now(); const r = rooms.get(code); if (r) r.chal = c.id; save();
      notify(c.a, { t: 'chalgo', id: c.id, code, g: c.g, amt: c.amt, n: c.bn });
      return { ok: true, code, g: c.g };
    }
    return { err: 'غلط' };
  }

  const byRoom = r => r && r.chal ? ST.list.find(c => c.id === r.chal && c.code === r.code) : null;
  const inRoom = (r, k) => r.players.find(q => !q.bot && PTS.keyOf(q) === k);
  // بداية اللعبة: نحفظ فوزات الثنين
  function onStart(r) {
    const c = byRoom(r); if (!c || c.st === 'play') return;
    const qa = inRoom(r, c.a), qb = inRoom(r, c.b); if (!qa || !qb) return; // لازم الثنين باللعبة
    c.st = 'play'; c.base = { a: qa.wins || 0, b: qb.wins || 0 }; save();
  }
  // بعد كل تحديث للغرفة
  function after(r) {
    const c = byRoom(r); if (!c || c.st !== 'play') return;
    const qa = inRoom(r, c.a), qb = inRoom(r, c.b);
    if (!qa && !qb) return refund(c, 'طلعتوا الثنين');
    if (!qa) return settle(c, c.b);
    if (!qb) return settle(c, c.a);
    if (r.phase !== 'over') return;
    const wa = (qa.wins || 0) > c.base.a, wb = (qb.wins || 0) > c.base.b;
    if (wa && !wb) return settle(c, c.a);
    if (wb && !wa) return settle(c, c.b);
    refund(c, 'تعادل');
  }
  // كل 20 ثانية: تحدي ما انرد عليه، أو غرفة ما بدت، أو غرفة انقفلت
  setInterval(() => {
    const now = Date.now();
    for (const c of [...ST.list]) {
      const r = c.code && rooms.get(c.code);
      if (c.st === 'wait' && now - c.at > WAIT_MS) STORE.tx(() => { PTS.balGive(c.a, c.amt); drop(c); notify(c.a, { t: 'chalno', id: c.id, n: c.bn, back: c.amt, late: true }); });
      else if (c.st === 'go' && (!r || now - c.at > START_MS)) refund(c, 'ما بدت اللعبة');
      else if (c.st === 'play' && !r) refund(c, 'انقفلت الغرفة');
      else if (c.st === 'play' && r) after(r);
    }
  }, 20e3).unref();
  return { api, onStart, after, okGame };
};
