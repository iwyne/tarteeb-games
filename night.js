// سهرة ترتيب: المضيف يختار من 3 إلى 5 ألعاب ورا بعض، كل لعبة تعطي نقاط حسب المركز (10، 7، 5، 3، 1)،
// وآخر لعبة نقاطها x2 (لو اختارها). بين الألعاب لوحة النقاط 15 ثانية (المضيف يقدر يوقفها دقيقة أو يبدأ على طول)،
// والمتفرجين يدخلون المقاعد الفاضية. آخر شي بطل السهرة: شارة 7 أيام جنب اسمه + 100 نقطة.
// بغرفة البث: نقاط البث x2 بكل ألعاب السهرة، والبطل ياخذ 50 نقطة بث وينعلن للموقع كله.
module.exports = ({ GAMES, META, PTS, STREAM, rooms, send, cast, setGame, startGame, after, maxOf }) => {
  const PL = [10, 7, 5, 3, 1];
  const NO = ['art']; // المرسم يحتاج حكام وجولات طويلة
  const GAP_MS = 15000, PAUSE_MS = 60000;
  const ok = g => !!GAMES[g] && !NO.includes(g);
  const humans = r => r.players.filter(q => !q.bot);

  function err(p, msg) { if (p && p.ws) send(p.ws, { t: 'err', msg }); }

  // {t:'night', op:'set'|'begin'|'cancel'|'now'|'pause'|'again'}
  function msg(r, p, m) {
    const op = String(m.op || ''), host = r.host === p.id, N = r.night;
    if (!host) return err(p, 'المضيف بس يتحكم بالسهرة');
    if (op === 'set') {
      if (r.phase !== 'lobby') return err(p, 'جهّز السهرة من اللوبي');
      if (N && N.st !== 'ready' && N.st !== 'done') return err(p, 'السهرة شغالة');
      const list = Array.isArray(m.list) ? [...new Set(m.list.map(String))].filter(ok) : [];
      if (list.length < 3 || list.length > 5) return err(p, 'اختر من 3 إلى 5 ألعاب');
      const tooMany = list.find(g => r.players.length > GAMES[g].max); if (tooMany) return err(p, 'عددكم أكثر من المسموح بوحدة من الألعاب');
      r.night = { list, x2: m.x2 !== false, i: 0, st: 'ready', sc: {}, gw: {}, nm: {}, res: [], at: 0, base: {}, out: {}, seq: 0, nextAt: 0, pauses: 0 };
      r.opts.tour = false; r.tour = null;
      return after(r);
    }
    if (!N) return;
    if (op === 'cancel') { clearTimeout(N.t); r.night = null; return after(r); }
    if (op === 'begin' || op === 'again') {
      if (op === 'again') { if (N.st !== 'done') return; r.night = { ...N, i: 0, st: 'ready', sc: {}, gw: {}, nm: {}, res: [], base: {}, out: {}, seq: 0, nextAt: 0, pauses: 0, champ: null, t: null }; backToLobby(r); }
      const M = r.night; if (M.st !== 'ready') return;
      M.st = 'play'; M.at = Date.now(); M.i = 0; return go(r);
    }
    if (op === 'now' && N.st === 'board') return next(r);
    if (op === 'pause' && N.st === 'board') { if (N.pauses >= 3) return err(p, 'وقفتوا كثير، يلا نكمّل'); N.pauses++; N.nextAt += PAUSE_MS; arm(r); return after(r); }
  }

  function backToLobby(r) {
    clearTimeout(r.timer); clearTimeout(r.botT); r.botT = null;
    r.players = r.players.filter(q => q.online || q.bot); r.players.forEach(q => { q.hand = []; q.uno = false; });
    r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; r.deadline = 0; r.agv = null; r.owed = 0; r.pending = null; r.catchable = null;
  }
  // نجهّز اللعبة رقم i ونبدأها (لو العدد يكفي)
  function go(r) {
    const N = r.night, g = N.list[N.i];
    if (r.game !== g) {
      while (r.players.length > GAMES[g].max) { const q = [...r.players].reverse().find(x => x.id !== r.host); if (!q) break; r.players = r.players.filter(x => x !== q); if (!q.bot) { q.spec = true; r.specs.push(q); } }
      setGame(r, g, null);
    }
    if (r.game !== g || r.players.length < GAMES[g].min) { N.st = 'wait'; return after(r); }
    startGame(r); after(r);
  }
  // بداية كل لعبة بالسهرة (من startGame): نحفظ فوزات كل واحد عشان نعرف مين فاز
  function onStart(r) {
    const N = r.night; if (!N || !['play', 'wait'].includes(N.st) || r.game !== N.list[N.i]) return;
    N.st = 'play'; N.base = {}; N.out = {}; N.seq = 0; N.on = true;
    r.players.forEach(q => { N.base[q.id] = q.wins || 0; N.nm[q.id] = q.name; });
  }
  // وقت اللعب: نسجل مين طلع أول (للألعاب اللي فيها alive)
  function tick(r) {
    const N = r.night, g = r.g; if (!N || !N.on || r.phase !== 'play' || !g || !Array.isArray(g.alive)) return;
    const al = new Set(g.alive.map(x => (x && typeof x === 'object' ? x.id : x)));
    r.players.forEach(q => { if (!al.has(q.id) && !N.out[q.id]) N.out[q.id] = ++N.seq; });
  }
  // ترتيب اللاعبين بآخر اللعبة: الفايز أول، بعدين نقاط اللعبة أو القلوب أو مين طلع آخر، وأقل أوراق
  function order(r) {
    const N = r.night, g = r.g || {};
    const val = q => {
      let s = (q.wins || 0) > (N.base[q.id] || 0) ? 1e9 : 0;
      const sc = g.scores && typeof g.scores === 'object' ? Number(g.scores[q.id]) : NaN; if (Number.isFinite(sc)) s += sc * 1000;
      const lv = g.lives && typeof g.lives === 'object' ? Number(g.lives[q.id]) : NaN; if (Number.isFinite(lv)) s += lv * 1000;
      if (N.out[q.id]) s += N.out[q.id]; else if (Array.isArray(g.alive)) s += 900;
      if (Array.isArray(q.hand) && q.hand.length) s -= Math.min(q.hand.length, 99) / 100;
      return s;
    };
    return r.players.filter(q => q.id in N.base).map(q => ({ q, v: val(q) })).sort((a, b) => b.v - a.v);
  }
  // خلصت لعبة بالسهرة (من afterInner لما phase تصير over)
  function onOver(r) {
    const N = r.night; if (!N || !N.on || r.phase !== 'over') return;
    N.on = false;
    const L = order(r), last = N.i === N.list.length - 1, mul = last && N.x2 ? 2 : 1, add = {};
    let place = 0;
    L.forEach((x, j) => { if (j > 0 && x.v < L[j - 1].v) place = j; const pts = (PL[place] || 0) * mul; add[x.q.id] = pts; N.sc[x.q.id] = (N.sc[x.q.id] || 0) + pts; N.nm[x.q.id] = x.q.name; });
    const won = L.filter(x => (x.q.wins || 0) > (N.base[x.q.id] || 0)).map(x => x.q);
    won.forEach(q => { N.gw[q.id] = (N.gw[q.id] || 0) + 1; });
    N.res.push({ g: r.game, w: won.map(q => q.name), wid: won.map(q => q.id), add, x2: mul > 1 });
    if (last) return finish(r);
    N.st = 'board'; N.nextAt = Date.now() + GAP_MS; arm(r);
  }
  function arm(r) { const N = r.night; clearTimeout(N.t); N.t = setTimeout(() => { if (rooms.get(r.code) === r && r.night === N && N.st === 'board') next(r); }, Math.max(0, N.nextAt - Date.now())); }
  function next(r) {
    const N = r.night; clearTimeout(N.t); if (N.st !== 'board') return;
    backToLobby(r); N.i++; N.st = 'play';
    r.phase = 'lobby'; after(r); // المتفرجين يدخلون المقاعد الفاضية (fill)
    go(r);
  }
  const rank = N => Object.keys(N.sc).map(id => ({ id, n: N.nm[id] || '؟', pts: N.sc[id], gw: N.gw[id] || 0 })).sort((a, b) => b.pts - a.pts || b.gw - a.gw);
  function finish(r) {
    const N = r.night; N.st = 'done'; clearTimeout(N.t);
    const R = rank(N), top = R[0], c = top && r.players.concat(r.specs).find(q => q.id === top.id);
    N.champ = top ? { id: top.id, n: top.n, pts: top.pts, mins: Math.max(1, Math.round((Date.now() - N.at) / 60000)) } : null;
    try { logAll(r, R); } catch (e) { console.error('night log', e); }
    if (!c || c.bot) return;
    const hum = humans(r).length;
    if (hum >= 2 && !(r.noPts && r.noPts.has(c.id))) { const k = PTS.keyOf(c); if (k) { PTS.nightChamp(k, c.name); return PTS.hold(k, () => { if (N.champ) N.champ.prize = true; crown(r, c); if (r.night === N) after(r); }, () => {}); } } // الجائزة والإعلان بعد ما تنحفظ
    crown(r, c);
  }
  function crown(r, c) {
    try { if (STREAM && r.live) STREAM.champ(r, c, 'night'); } catch (e) { console.error('night live', e); }
    cast(r, { t: 'nightchamp', n: c.name });
  }

  // سجل السهرة لكل لاعب (سهراتي بالملف)
  function logAll(r, R) {
    const N = r.night, all = r.players.concat(r.specs), t = Date.now(), mins = N.champ ? N.champ.mins : 1;
    let place = 0; const pl = {}; R.forEach((x, j) => { if (j > 0 && (x.pts < R[j - 1].pts || x.gw < R[j - 1].gw)) place = j; pl[x.id] = place + 1; });
    const rows = R.slice(0, 8).map(x => ({ n: x.n, pts: x.pts, gw: x.gw })), res = N.res.map(x => ({ g: x.g, w: x.w, x2: x.x2 }));
    R.forEach(x => {
      const q = all.find(z => z.id === x.id); if (!q || q.bot) return; const k = PTS.keyOf(q); if (!k) return;
      PTS.nightLog(k, { t, g: N.list, x2: N.x2, pl: pl[x.id], pts: x.pts, np: R.length, mins, champ: N.champ ? { n: N.champ.n, pts: N.champ.pts } : null, rows, res, won: N.res.filter(z => (z.wid || []).includes(x.id)).map(z => z.g), live: !!r.live });
    });
  }

  function view(r) {
    const N = r.night; if (!N) return null;
    return { list: N.list, i: N.i, st: N.st, x2: N.x2, rows: rank(N), res: N.res.map(x => ({ g: x.g, w: x.w, x2: x.x2, add: x.add })), left: N.st === 'board' ? Math.max(0, N.nextAt - Date.now()) : 0, champ: N.champ || null };
  }
  // للبنر: سهرة شغالة بغرفة البث
  const pub = r => r && r.night && r.night.st !== 'ready' ? { i: r.night.i, n: r.night.list.length, st: r.night.st, next: r.night.list[r.night.i + 1] || null } : null;
  // ممنوع تغيّر اللعبة يدوياً وقت السهرة
  const locked = r => !!(r.night && !['ready', 'done'].includes(r.night.st));
  const isOn = r => !!(r.night && r.night.on);
  return { msg, onStart, onOver, tick, view, pub, locked, isOn, PL, ok };
};
