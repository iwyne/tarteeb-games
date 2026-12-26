// ===== لوحة الإدارة (/admin): نفس دخول التيم (TEAM_PIN + توكن staff)، كل طلب لازم هيدر x-team =====
// المعرض والتعليقات (حذف/خلّه/حظر المعلّق)، الجدارية (حذف نسخة)، اللاعبين والنقاط (بحث وتعديل الرصيد)، السرعة (ذاكرة وتأخير السيرفر).
// الغرف والإعلانات والإحصائيات تجي من staff.js بالويب سوكت.
module.exports = ({ STORE, STAFF, PTS, GAMES, WORLD, wss, rooms, OPS, SITE, MON }) => {
  let BAN = {}; // pid → {n, t, by}  ممنوعين من التعليق
  let OKC = {}; // تعليقات انشافت (خلّه) ما تطلع بالقائمة
  STORE.get('cban').then(v => { if (v) BAN = v; }).catch(() => {});
  STORE.get('cok').then(v => { if (v) OKC = v; }).catch(() => {});
  // تأخير السيرفر (event loop)
  let lag = 0, lagMax = 0, last = Date.now();
  setInterval(() => { const n = Date.now(), d = Math.max(0, n - last - 500); last = n; lag = lag * .8 + d * .2; lagMax = Math.max(lagMax * .995, d); }, 500).unref();

  const json = (res, c, o) => { res.writeHead(c, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  const body = req => new Promise(ok => { let b = ''; req.on('data', d => { b += d; if (b.length > 8192) req.destroy(); }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch { ok({}); } }); });
  const art = () => GAMES.art;
  function comments(n = 60) {
    const G = art().GALS, X = art().GALX, L = [];
    for (const d in X) for (const i in X[d]) { const it = G[d] && G[d].items.find(q => q.i === +i); for (const c of X[d][i].cm) if (!OKC[c.id]) L.push({ d, i: +i, id: c.id, n: c.n, p: c.p, x: c.x, t: c.t, art: it ? it.name : '؟', ban: !!BAN[c.p] }); }
    return L.sort((a, b) => b.t - a.t).slice(0, n);
  }
  function drawings(n = 80) {
    const G = art().GALS, X = art().GALX, L = [];
    for (const d of Object.keys(G).sort().reverse()) { for (const it of G[d].items) { const x = X[d] && X[d][it.i]; L.push({ d, i: it.i, name: it.name, pid: it.pid, best: !!it.best, votes: it.votes || 0, lk: x ? x.lk.length : 0, nc: x ? x.cm.length : 0, t: G[d].t, theme: G[d].theme || '' }); } if (L.length >= n) break; }
    return L;
  }
  async function handle(req, res) {
    const who = STAFF && STAFF.check(String(req.headers['x-team'] || ''));
    if (!who) return json(res, 403, { err: 'سجّل دخول التيم أول' });
    const u = new URL(req.url, 'http://x'), p = u.pathname.slice('/api/admin/'.length);
    if (req.method === 'GET') {
      if (p === 'site') return json(res, 200, SITE ? SITE.adminView() : {}); // البلاغات والكتم وحدث النقاط والداعمين
      if (p === 'overview') { const st = STAFF.stats(); return json(res, 200, { live: STAFF.live(), stats: st, users: PTS.count(), names: PTS.GN, comments: comments(6), world: WORLD && WORLD.counts ? WORLD.counts() : null }); }
      if (p === 'gallery') return json(res, 200, { drawings: drawings(+u.searchParams.get('n') || 80), comments: comments(80), bans: BAN });
      if (p === 'mural') return json(res, 200, art().MURAL);
      if (p === 'players') return json(res, 200, { list: PTS.search(u.searchParams.get('q') || '', 60), total: PTS.count() });
      if (p === 'event') return json(res, 200, WORLD && WORLD.api ? (await WORLD.api('/api/world/mg', {}, null)) : {});
      if (p === 'mon') return json(res, 200, { ...(MON ? MON.view() : { h: [], names: {} }), bugs: OPS ? OPS.bugs() : [] });
      if (p === 'errs') return json(res, 200, { list: OPS ? OPS.errList() : [] });
      if (p === 'backups') return json(res, 200, { list: OPS ? OPS.backups() : [] });
      if (p === 'bkdl') { const b = OPS && await OPS.getBackup(String(u.searchParams.get('n') || '')); if (!b) return json(res, 404, { err: 'ما لقيناها' }); res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': 'attachment; filename="tarteeb-backup.json.gz"', 'Cache-Control': 'no-store' }); return res.end(b); }
      if (p === 'store') { const probe = u.searchParams.get('probe') ? await STORE.probe() : null; return json(res, 200, { ...STORE.health(), probe }); }
      if (p === 'speed') { const m = process.memoryUsage(); return json(res, 200, { up: Math.round(process.uptime()), rss: Math.round(m.rss / 1048576), heap: Math.round(m.heapUsed / 1048576), heapMax: Math.round(m.heapTotal / 1048576), lag: Math.round(lag), lagMax: Math.round(lagMax), sockets: wss.clients.size, rooms: rooms.size, store: STORE.on ? 'supabase' : 'files', node: process.version, world: WORLD && WORLD.counts ? WORLD.counts() : null }); }
      return json(res, 404, {});
    }
    if (req.method !== 'POST') return json(res, 405, {});
    const m = await body(req), G = art().GALS, X = art().GALX;
    if (p === 'cdel' || p === 'cok') {
      const it = X[m.d] && X[m.d][+m.i]; if (!it) return json(res, 404, { err: 'ما لقيناه' });
      const c = it.cm.find(q => q.id === m.id); if (!c) return json(res, 404, { err: 'ما لقيناه' });
      if (p === 'cdel') { it.cm = it.cm.filter(q => q !== c); STORE.put('galx:' + m.d, X[m.d]); STAFF.log(who, `حذف تعليق «${c.x.slice(0, 40)}» من ${c.n}`); }
      else { OKC[c.id] = 1; STORE.put('cok', OKC); }
      return json(res, 200, { ok: true });
    }
    if (p === 'site') { const o = SITE ? SITE.adminAct(m, who) : { err: 'مو جاهز' }; return json(res, o.err ? 400 : 200, o); }
    if (p === 'bugok') return json(res, OPS && OPS.bugDone(String(m.id || '')) ? 200 : 404, { ok: true });
    if (p === 'errclr') { OPS && OPS.errClear(m.id ? String(m.id) : ''); return json(res, 200, { ok: true }); }
    if (p === 'backup') { const r = OPS ? await OPS.backup(who) : { err: 'مو جاهز' }; if (r.ok) STAFF.log(who, 'سوّى نسخة احتياطية'); return json(res, r.ok ? 200 : 500, r); }
    if (p === 'ban') { // حظر من التعليق + يحذف تعليقاته
      const pid = String(m.p || ''); if (!pid) return json(res, 400, {});
      if (m.off) { delete BAN[pid]; STAFF.log(who, `فك حظر التعليق عن ${m.n || pid}`); }
      else { BAN[pid] = { n: String(m.n || '').slice(0, 30), t: Date.now(), by: who }; let k = 0; for (const d in X) { let ch = false; for (const i in X[d]) { const b = X[d][i].cm.length; X[d][i].cm = X[d][i].cm.filter(c => c.p !== pid); if (X[d][i].cm.length !== b) { ch = true; k += b - X[d][i].cm.length; } } if (ch) STORE.put('galx:' + d, X[d]); } STAFF.log(who, `حظر ${m.n || pid} من التعليق (انحذف ${k} تعليق)`); }
      STORE.put('cban', BAN); return json(res, 200, { ok: true, bans: BAN });
    }
    if (p === 'artdel') { // يشيل رسمة من المعرض
      const s = G[m.d]; if (!s) return json(res, 404, { err: 'ما لقيناه' }); const it = s.items.find(q => q.i === +m.i); if (!it) return json(res, 404, { err: 'ما لقيناه' });
      s.items = s.items.filter(q => q !== it); if (s.items.length) STORE.put('gal:' + m.d, s); else { delete G[m.d]; STORE.del('gal:' + m.d); }
      STORE.delFiles([`gal/${m.d}/${it.i}.img`, `gal/${m.d}/${it.i}.tl`]); if (X[m.d]) { delete X[m.d][it.i]; STORE.put('galx:' + m.d, X[m.d]); }
      STAFF.log(who, `شال رسمة ${it.name} من المعرض`); return json(res, 200, { ok: true });
    }
    if (p === 'muraldel') { // يحذف نسخة من الجدارية (لو كانت الأخيرة نرجع للي قبلها)
      const M = art().MURAL, v = +m.v, h = M.hist.find(x => x.v === v); if (!h) return json(res, 404, { err: 'ما لقيناها' });
      M.hist = M.hist.filter(x => x !== h); if (M.v === v) M.v = M.hist.length ? M.hist[M.hist.length - 1].v : 0;
      STORE.put('mural', M); STORE.delFiles([`mural/${v}.img`]); STAFF.log(who, `حذف نسخة ${v} من الجدارية`); return json(res, 200, { ok: true, mural: M });
    }
    if (p === 'event') { // فعالية الأسبوع: ابدأها الحين أو وقّفها
      if (!WORLD || !WORLD.event) return json(res, 400, {}); const e = WORLD.event(String(m.z || ''), Math.max(0, Math.min(180, +m.mins || 0)));
      if (!e) return json(res, 400, { err: 'لعبة غلط' }); STAFF.log(who, m.mins > 0 ? `بدأ بطولة ${e.n} لمدة ${m.mins} دقيقة` : 'وقّف البطولة'); return json(res, 200, { ok: true, ev: e });
    }
    if (p === 'bal') { // تعديل رصيد لاعب
      const k = PTS.byPid(String(m.pid || '')), us = k && PTS.user(k); if (!us) return json(res, 404, { err: 'ما لقيناه' });
      const d = Math.round(+m.d || 0); if (!d || Math.abs(d) > 100000) return json(res, 400, { err: 'رقم غلط' });
      us.bal = Math.max(0, (us.bal || 0) + d); PTS.saveUser(k); STAFF.log(who, `${d > 0 ? 'زاد' : 'نقّص'} رصيد ${us.n} ${Math.abs(d)} (صار ${us.bal})`); return json(res, 200, { ok: true, bal: us.bal });
    }
    return json(res, 404, {});
  }
  return { handle, banned: pid => !!BAN[pid] };
};
