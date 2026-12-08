// وضع البث (حميد): يبدأ البث من «المزيد ← ابدأ البث» بعد ما يدخل مكان التيم.
// - بنر «مباشر» بالرئيسية + غرفة الستريمر فوق الألعاب (GET /api/live)
// - بالغرفة: إخفاء الكود والباركود، خط كبير، نقاط ×2 (كل وحدة يشغلها ويطفيها لحاله)
// - نقاط البث: للي يلعبون بغرفة الستريمر وقت البث بس، ما تدخل بالترتيب العام ولا الرصيد (points.js)
// - البطولة الإقصائية بغرفة البث: البطل ياخذ ٥٠ نقطة بث وينعلن للموقع كله
// الستريمرز من متغير البيئة STREAMERS (أسماء التيم مفصولة بفاصلة)، وإذا ما انحط: حميد بس.
module.exports = ({ STORE, STAFF, PTS, rooms, wss, send, maxOf, broadcast }) => {
  const WHO = String(process.env.STREAMERS || 'حميد').split(',').map(s => s.trim()).filter(Boolean);
  const now = () => Date.now();
  let L = {}; // البث الشغال: who → {who, n, a, k, url, code, since, hide, big, x2, alert}
  let C = {}; // إعدادات كل ستريمر تنحفظ للبث الجاي: who → {url, hide, big, x2, alert}
  let CH = []; // آخر أبطال البطولة الإقصائية بالبث
  let NPUB = () => null; // سهرة ترتيب بغرفة البث (night.js)
  STORE.get('site:live').then(v => { if (v && typeof v === 'object') { L = v.L || {}; C = v.C || {}; CH = Array.isArray(v.CH) ? v.CH : []; for (const w of Object.keys(L)) if (!WHO.includes(w)) delete L[w]; } }).catch(() => {}); // اللي انشال من الستريمرز ينقفل بثه
  const save = () => STORE.put('site:live', { L, C, CH });
  const castAll = o => wss.clients.forEach(w => { try { send(w, o); } catch {} });
  const isS = who => !!who && WHO.includes(who);
  const whoOf = m => (STAFF && m && STAFF.check(m.teamTok)) || null;
  const cleanUrl = u => { u = String(u || '').trim().slice(0, 200); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
  const roomOf = x => { const r = x && x.code && rooms.get(x.code); return r && r.live === x.who ? r : null; };
  const liveOf = r => (r && r.live && L[r.live] ? L[r.live] : null);

  function pub() {
    return Object.values(L).map(x => {
      const r = roomOf(x), hum = r ? r.players.filter(q => !q.bot).length : 0;
      return { who: x.who, n: x.n, a: x.a || '', url: x.url || '', since: x.since, x2: !!x.x2, alert: x.alert !== false, code: r ? r.code : null, game: r ? r.game : null, np: hum, nn: r ? r.players.length : 0, max: r ? maxOf(r) : 0, phase: r ? r.phase : null, tour: !!(r && r.tour), night: r ? NPUB(r) : null };
    }).sort((a, b) => a.since - b.since);
  }
  let castT = null; const changed = () => { clearTimeout(castT); castT = setTimeout(() => castAll({ t: 'live', list: pub() }), 150); };
  setInterval(changed, 20000).unref(); // عدد اللاعبين بالغرفة يتغير
  // البث يقفل لحاله: لو الستريمر مو موجود بغرفته (طلع أو انقطع أو الغرفة انقفلت) دقيقتين ورا بعض
  const AWAY_MS = 2 * 60e3;
  setInterval(() => {
    let ch = false;
    for (const who of Object.keys(L)) {
      const x = L[who], r = roomOf(x), here = !!r && r.players.concat(r.specs).some(q => q.st === who && q.online);
      if (here) { if (x.away) { x.away = 0; ch = true; } continue; }
      if (!x.away) { x.away = now(); ch = true; continue; }
      if (now() - x.away >= AWAY_MS) { delete L[who]; if (r) { r.live = null; broadcast(r); } ch = true; }
    }
    if (ch) { save(); changed(); }
  }, 20000).unref();

  // ربط الغرفة بالبث
  function tie(r, p, who) {
    const x = L[who]; if (!x) return;
    for (const q of rooms.values()) if (q !== r && q.live === who) q.live = null; // غرفة وحدة لكل ستريمر
    r.live = who; r.opts.pub = true; x.code = r.code; x.n = p.name || x.n; if (p.dcA) x.a = p.dcA;
    const k = PTS.keyOf(p); if (k) { x.k = k; const u = PTS.user(k); if (u && u.stm !== who) { u.stm = who; PTS.saveUser(k); } }
    save(); changed();
  }

  // رسائل الستريمر {t:'live', op}
  function msg(ws, m, create) {
    const who = whoOf(m); if (!isS(who)) return send(ws, { t: 'err', msg: 'البث للستريمر بس' });
    const op = String(m.op || ''), c = ws.ctx, cfg = C[who] = C[who] || { url: '', hide: true, big: false, x2: false, alert: true };
    if (op === 'cfg') return send(ws, { t: 'live', me: { ...cfg, on: !!L[who], code: L[who] ? (roomOf(L[who]) || {}).code || null : null }, list: pub() });
    if (op === 'start') {
      if (m.url !== undefined) cfg.url = cleanUrl(m.url);
      L[who] = { who, n: (c && c.p && c.p.name) || who, a: (c && c.p && c.p.dcA) || '', url: cfg.url, code: null, since: now(), hide: cfg.hide !== false, big: !!cfg.big, x2: !!cfg.x2, alert: cfg.alert !== false };
      if (c && c.r && !c.r.teamOnly && !c.p.spec) { tie(c.r, c.p, who); create = null; }
      save(); changed();
      if (create) create(); // ما هو بغرفة: نسوي له غرفة
      else if (c && c.r) broadcast(c.r);
      return send(ws, { t: 'live', me: { ...cfg, on: true }, list: pub(), started: true });
    }
    if (op === 'stop') {
      const x = L[who]; delete L[who]; const r = roomOf(x); if (r) r.live = null; save(); changed();
      castAll({ t: 'live', list: pub() });
      if (r) broadcast(r);
      return send(ws, { t: 'live', me: { ...cfg, on: false }, list: pub() });
    }
    if (op === 'set') { // hide / big / x2 / alert / url
      const k = String(m.k || '');
      if (k === 'url') cfg.url = cleanUrl(m.v);
      else if (['hide', 'big', 'x2', 'alert'].includes(k)) cfg[k] = !!m.v; else return;
      const x = L[who]; if (x) { if (k === 'url') x.url = cfg.url; else x[k] = cfg[k]; }
      save(); changed();
      const r = roomOf(x); if (r) broadcast(r);
      return send(ws, { t: 'live', me: { ...cfg, on: !!x }, list: pub() });
    }
  }

  // اللي يشوفه كل واحد بالغرفة
  function roomView(r, p) {
    const x = liveOf(r); if (!x) return null;
    return { who: x.who, n: x.n, hide: x.hide !== false, big: !!x.big, x2: !!x.x2, url: x.url || '', me: p.st === x.who };
  }
  // نقاط مضاعفة لغرفة البث
  const roomMult = r => { const x = liveOf(r); return x && x.x2 ? 2 : 1; };
  // نقاط البث: الغرفة لازم تكون غرفة بث شغال، والستريمر نفسه ما ياخذ
  const liveRoom = r => { const x = liveOf(r); return x ? x.who : null; };
  // بطل البطولة الإقصائية (أو سهرة ترتيب) بغرفة البث
  function champ(r, p, kind) {
    const x = liveOf(r); if (!x || !p || p.bot) return;
    const k = PTS.keyOf(p); if (k && p.st !== x.who) PTS.liveAdd(k, 50, 0, p.name);
    CH.unshift({ n: p.name, a: p.dcA || '', pid: k ? PTS.pidOf(k) : '', by: x.n, at: now(), g: r.game, kind: kind || 'tour' }); CH = CH.slice(0, 10); save();
    castAll({ t: 'livechamp', n: p.name, by: x.n, g: r.game, kind: kind || 'tour' });
  }
  function marked(p, who) { if (isS(who)) p.st = who; }
  return { setNight(f) { NPUB = f; }, WHO, msg, pub, roomView, roomMult, liveRoom, champ, marked, tie, isS, whoOf, champs: () => CH, changed };
};
