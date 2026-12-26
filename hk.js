// حدث الموسم: زر عند صاحب الموقع بس (مكان التيم ← الحدث). القصة كلها تمثيل بالمتصفح (public/hk)، وما تلمس نقاط ولا أغراض.
// go: يشتغل على كل المتصلين، والجولات الشغالة ترجع للوبي. اللي تنحفظ (أونو، شطرنج، لودو، جاكارو، بلوت، ريتش) تكمل لحالها بعد ما يخلصون.
const HOUR = 3600e3, LATE = 30 * 60e3, BADGE = 'cb_hk';
module.exports = ({ STORE, PTS, rooms, wss, send, save, toLobby, s2 = () => {} }) => {
  let E = { id: '', at: 0, on: false }, own = null, ready = false;
  const SILENT = null, ST = new Set(), FN = new Set();
  Promise.all([STORE.get('hk:own'), STORE.get('hk:ev')]).then(([o, e]) => { if (o) own = String(o); if (e && e.id) E = e; ready = true; }).catch(() => { ready = true; });
  const put = () => STORE.put('hk:ev', E);
  const on = () => E.on && Date.now() - E.at < HOUR;
  const keyOf = ws => ws.hk || ws.hkT || (ws.hkT = 't' + Math.random());
  const hum = r => r.players.filter(q => !q.bot && q.online);
  const pages = () => [...wss.clients].filter(w => w.readyState === 1 && !w.fz);

  function go() {
    E = { id: 'e' + Date.now().toString(36), at: Date.now(), on: true }; ST.clear(); FN.clear(); put();
    pages().forEach(w => send(w, { t: 'hk', k: 'go', id: E.id }));
    s2(); // مع الحدث يبدأ الموسم 2 وينفتح باس الغوص (مرة وحدة)
    // نعطي المتصفح ثانيتين يصوّر الصفحة قبل ما ترجع الغرفة للوبي
    setTimeout(() => rooms.forEach(r => {
      if (r.phase !== 'play') return;
      try {
        const h = r.players.find(q => q.id === r.host && q.online && q.ws); r.hkS = 0;
        if (h && !r.tourAll) { const o = {}; save(r, h, SILENT, { t: 'gsave' }, o).catch(() => {}); if (o.sv) r.hkS = o; } // الحفظ يصير قبل أي انتظار
        r.players.forEach(q => { q.hkF = 0; }); toLobby(r);
      } catch (e) { console.error('hk room', r.game, e); }
    }), 2500);
  }
  function end() { if (!E.on) return; E.on = false; put(); pages().forEach(w => send(w, { t: 'hk', k: 'end', id: E.id })); }
  function back(r) { // كل اللي بالغرفة خلصوا: نكمّل جولتهم المحفوظة
    if (!r || !r.hkS) return; if (r.phase !== 'lobby') { r.hkS = 0; return; }
    if (!hum(r).every(q => q.hkF)) return;
    const h = r.players.find(q => q.id === r.host && q.online && q.ws), tmp = r.hkS; if (!h) return; r.hkS = 0;
    save(r, h, h.ws, { t: 'gload', force: 1 }, tmp).catch(e => console.error('hk load', e.message));
  }
  const rdy = c => { if (c && !c.p.hkF) { c.p.hkF = 1; back(c.r); } }; // خلص عنده كل شي، نكمّل جولة الغرفة
  function msg(ws, m) { // من المتصفحات
    if (!E.id || m.id !== E.id) return; const k = keyOf(ws);
    if (m.k === 'in') { if (on()) ST.add(k); return; }
    if (m.k === 'rdy') return FN.has(k) ? rdy(ws.ctx) : undefined;
    if (m.k !== 'fin' || !ST.has(k)) return;
    if (!FN.has(k)) {
      FN.add(k);
      if (ws.hk && PTS && Date.now() - E.at > 60e3) { const C = PTS.CB(); if (!C[BADGE]) { C[BADGE] = { t: 'طردت أرلكينو', d: 'كان موجود ليلة الاختراق', c: PTS.CBCOL[0] }; STORE.put('meta:cbadges', C); } PTS.grantB(ws.hk, BADGE); }
    }
    const c = ws.ctx; if (m.w) setTimeout(() => rdy(c), 90e3); else rdy(c); // w: يشوف التريلر الحين، ولو طلع بنصه ما تعلق غرفته
  }
  const hi = ws => { if (on() && Date.now() - E.at < LATE && !FN.has(keyOf(ws))) send(ws, { t: 'hk', k: 'go', id: E.id }); };
  // لوحة الأزرار: لازم داخل باسم علي، وبحساب ديسكورد. أول حساب يفتحها ينربط فيها، وغيره ما تطلع له
  function staff(ws, who, m, out) {
    if (who !== 'علي' || !ready) return;
    const dc = ws.hk && ws.hk.startsWith('d:'); if (!dc) return own ? null : out({ k: 'hk', need: 1 });
    if (!own) { own = ws.hk; STORE.put('hk:own', own); }
    if (own !== ws.hk) return;
    if (m.op === 'go' && !on()) go(); else if (m.op === 'end') end(); else if (m.op === 's2on' || m.op === 's2off') PTS.s2kit(ws.hk, m.op === 's2on');
    out({ k: 'hk', ok: 1, s2: PTS.s2kit(ws.hk), s2on: !!PTS.PROG.s2At(), on: on(), n: pages().length, rooms: [...rooms.values()].filter(r => r.phase === 'play').length, st: ST.size, fn: FN.size });
  }
  return { msg, hi, staff };
};
