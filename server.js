// ترتيب | سيرفر الألعاب (أونو)
// تشغيل: npm install ثم npm start ثم افتح http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.gz': 'application/gzip' };

// تبادل كود تسجيل الدخول مع ديسكورد (وضع Activity فقط)
function tokenRoute(req, res) {
  let b = '';
  req.on('data', d => { b += d; if (b.length > 4096) req.destroy(); });
  req.on('end', async () => {
    const json = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    try {
      const { code } = JSON.parse(b);
      const r = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID || '', client_secret: process.env.DISCORD_CLIENT_SECRET || '', grant_type: 'authorization_code', code: String(code || '') })
      });
      const j = await r.json();
      json(j.access_token ? 200 : 400, { access_token: j.access_token });
    } catch { json(500, {}); }
  });
}

// ===== الدخول بحساب ديسكورد (الموقع العادي) =====
// /auth/discord يودّيك لديسكورد، وبعدها يرجع على /auth/discord/cb ونعطيك توكن موقّع (٩٠ يوم) ينحفظ بالمتصفح
// لازم يكون الرابط https://موقعك/auth/discord/cb مضاف بـ Discord Developer Portal ← OAuth2 ← Redirects
const crypto = require('crypto');
const DSEC = () => process.env.SESSION_SECRET || process.env.DISCORD_CLIENT_SECRET || '';
const dSign = o => { const b = Buffer.from(JSON.stringify(o)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', 'tarteeb-dc|' + DSEC()).update(b).digest('base64url'); };
function dCheck(t) { // يرجع {id, n} لو التوكن سليم
  if (!t || typeof t !== 'string' || !DSEC()) return null; const [b, sig] = t.split('.');
  // نقبل التوكنات الموقّعة بأي سر من الاثنين: لو انضاف SESSION_SECRET بعدين، اللي سجلوا دخول قبله (بسر ديسكورد) ما يطلعون من حساباتهم
  const secs = [...new Set([process.env.SESSION_SECRET, process.env.DISCORD_CLIENT_SECRET].filter(Boolean))];
  const ok = sig && secs.some(sec => crypto.timingSafeEqual(Buffer.from(crypto.createHmac('sha256', 'tarteeb-dc|' + sec).update(b).digest('base64url')), Buffer.from(sig.padEnd(43).slice(0, 43))));
  if (!ok) return null; try { const o = JSON.parse(Buffer.from(b, 'base64url')); return o.exp > Date.now() ? o : null; } catch { return null; }
}
// IP الحقيقي للاعب: Cloudflare يكتب cf-connecting-ip ويمسح أي قيمة مزورة، وإلا آخر قيمة بـ x-forwarded-for (اللي أضافها البروكسي)
const clientIp = req => { const h = req.headers, cf = h['cf-connecting-ip'] || h['true-client-ip']; if (cf) return String(cf).trim().slice(0, 64); const xf = String(h['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean); return (xf[xf.length - 1] || req.socket.remoteAddress || '').slice(0, 64); };
const reqOrigin = req => (req.headers['x-forwarded-proto'] || 'http').split(',')[0] + '://' + req.headers.host;
async function discordAuth(req, res, u) {
  const back = reqOrigin(req) + '/auth/discord/cb', id = process.env.DISCORD_CLIENT_ID;
  const page = (js, msg) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(`<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;text-align:center;padding:40px">${msg}<script>${js}</script>`); };
  if (!id || !DSEC()) return page("setTimeout(()=>location.href='/',2500)", 'الدخول بديسكورد مو مفعّل بالسيرفر');
  if (u.pathname === '/auth/discord') {
    const st = crypto.randomBytes(12).toString('base64url');
    res.writeHead(302, { Location: 'https://discord.com/oauth2/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', scope: 'identify', redirect_uri: back, state: st }), 'Set-Cookie': `dcst=${st}; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=600` + (back.startsWith('https') ? '; Secure' : '') });
    return res.end();
  }
  const ck = /(?:^|;\s*)dcst=([\w-]+)/.exec(req.headers.cookie || '');
  if (!u.searchParams.get('code') || !ck || ck[1] !== u.searchParams.get('state')) return page("setTimeout(()=>location.href='/',2000)", 'ما تم الدخول، جرّب مرة ثانية');
  try {
    const tr = await fetch('https://discord.com/api/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: id, client_secret: process.env.DISCORD_CLIENT_SECRET || '', grant_type: 'authorization_code', code: u.searchParams.get('code'), redirect_uri: back }) });
    const tj = await tr.json(); if (!tj.access_token) throw new Error('token');
    const me = await (await fetch('https://discord.com/api/users/@me', { headers: { Authorization: 'Bearer ' + tj.access_token } })).json(); if (!me.id) throw new Error('me');
    const prof = { id: me.id, n: cleanName(me.global_name || me.username), a: me.avatar ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=64` : '', exp: Date.now() + 90 * 864e5 };
    const tok = dSign(prof);
    page(`try{localStorage.setItem('tarteeb-dc',${JSON.stringify(JSON.stringify({ tok, n: prof.n, a: prof.a, id: prof.id })).replace(/</g, '\\u003c')})}catch(e){};location.replace('/')`, 'تم الدخول...');
  } catch (e) { console.error('discord auth', e.message); page("setTimeout(()=>location.href='/',2500)", 'صار خطأ بالدخول، جرّب مرة ثانية'); }
}

// ===== الملف الشخصي والترتيب والمتجر =====
// GET /api/lb?per=week|month|all&g=game  ·  GET /api/u/<pid>  ·  POST /api/me {dev,dtok}  ·  POST /api/buy {dev,dtok,id}  ·  POST /api/equip {dev,dtok,id,kind}
const STORE = require('./store');
let GUARD = null; // حارس العمليات (guard.js)
function apiRoute(req, res) {
  const u = new URL(req.url, 'http://x'), ip = clientIp(req);
  const json = (c, o) => { if (MON) MON.api(u.pathname, c, o); res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (!apiRate(ip)) return json(429, { err: 'شوي شوي' });
  if (req.method === 'GET' && u.pathname === '/api/tide') return json(200, SEA ? SEA.log() : { L: [] }); // دفتر المد (sea.js)
  if (req.method === 'GET' && u.pathname === '/api/live') return json(200, { list: STREAM ? STREAM.pub() : [], champs: STREAM ? STREAM.champs() : [], ss: STREAM ? STREAM.WHO : [] }); // البث الشغال الحين
  if (req.method === 'GET' && u.pathname === '/api/lb' && u.searchParams.get('kind') === 'live') return json(200, { ...PTS.liveLb(u.searchParams.get('per'), u.searchParams.get('by')), champs: STREAM ? STREAM.champs() : [] }); // بطولة البث
  if (req.method === 'GET' && u.pathname === '/api/lb') return json(200, { list: PTS.lb(u.searchParams.get('per'), u.searchParams.get('g')), badges: PTS.BADGES.map(b => ({ id: b[0], t: b[1], d: b[2] })) });
  if (req.method === 'GET' && u.pathname === '/api/pub') { const l = pubRooms(''); return json(200, { rooms: l.length, players: l.reduce((a, x) => a + x.n, 0) }); } // كم غرفة عامة مفتوحة (لزر العب الحين)
  if (req.method === 'GET' && u.pathname === '/api/site') return json(200, { ev: SITE.evPub(), sup: SITE.supPub(), feed: SITE.feed() }); // حدث النقاط والداعمين
  if (req.method === 'GET' && u.pathname === '/api/rooms') return json(200, { list: pubRooms('').slice(0, 24).map(({ r, n }) => { const h = r.players.find(q => q.id === r.host); return { code: r.code, game: r.game, n, max: maxOf(r), host: h ? h.name : '' }; }) }); // الغرف العامة المفتوحة
  if (req.method === 'GET' && u.pathname === '/api/glim') return json(200, Object.fromEntries(Object.keys(GAMES).filter(g => GAMES[g].min).map(g => [g, [GAMES[g].min, GAMES[g].max]]))); // أقل وأكثر عدد لكل لعبة (لتجهيز السهرة)
  if (req.method === 'GET' && u.pathname.startsWith('/api/nh/')) { const k = PTS.byPid(decodeURIComponent(u.pathname.slice(8)).slice(0, 20)), o = k && PTS.nightHist(k); return o ? json(200, o) : json(404, { err: 'ما لقيناه' }); } // سجل السهرات
  if (req.method === 'GET' && u.pathname.startsWith('/api/inv/')) { const k = PTS.byUn(decodeURIComponent(u.pathname.slice(9))), o = k && PTS.pub(k); return o ? json(200, { n: o.n, a: o.a, un: o.un }) : json(404, { err: 'الرابط غلط' }); } // صاحب رابط الدعوة
  if (req.method === 'GET' && u.pathname.startsWith('/api/u/')) { const k = PTS.byPid(u.pathname.slice(7)); const o = k && PTS.pub(k); return o ? json(200, o) : json(404, { err: 'ما لقينا اللاعب' }); }
  // التقدّم: بيانات ثابتة (الرانكات، جوائز الباس، الإنجازات)، ترتيب رانك لعبة، السوق
  if (req.method === 'GET' && u.pathname === '/api/s2') return json(200, { at: PTS.PROG.s2At() }); // متى بدأ الموسم 2
  if (req.method === 'GET' && u.pathname === '/api/prog/meta') return json(200, { ...PTS.PROG.meta, gn: PTS.GN });
  if (req.method === 'GET' && u.pathname === '/api/rank') return json(200, { list: PTS.PROG.rankBoard(String(u.searchParams.get('g') || 'uno')) });
  if (req.method === 'GET' && (u.pathname === '/api/world/meta' || u.pathname === '/api/world/homes' || u.pathname === '/api/world/mg' || u.pathname === '/api/world/souq')) { WORLD.api(u.pathname, {}, null).then(o => json(200, o)); return; }
  if (req.method === 'GET' && u.pathname === '/api/mkt') return json(200, { list: PTS.PROG.mk.list() });
  if (req.method === 'GET' && u.pathname === '/api/daily') return json(200, PTS.PROG.daily()); // تحدي اليوم (نفسه للكل)
  if (req.method === 'GET' && u.pathname === '/api/shop') return json(200, { items: Object.entries(PTS.SHOP).map(([id, x]) => ({ id, ...x })), badges: PTS.BADGES.map(b => ({ id: b[0], t: b[1], d: b[2] })) });
  if (req.method === 'GET' && u.pathname === '/api/team') return json(200, { list: PTS.teamList(), roles: PTS.TEAM_ROLES, items: PTS.TEAM_ITEMS, cb: PTS.CB(), cbcol: PTS.CBCOL });
  if (req.method !== 'POST' || !['/api/dive', '/api/beit', '/api/pl', '/api/diw', '/api/ask', '/api/recap', '/api/me', '/api/login-day', '/api/team/grant', '/api/team/revoke', '/api/team/edit', '/api/buy', '/api/equip', '/api/prog', '/api/mkt/sell', '/api/mkt/buy', '/api/mkt/cancel', '/api/world/me', '/api/world/realm', '/api/world/shop', '/api/world/fronts', '/api/world/buy', '/api/world/daily', '/api/world/pet', '/api/world/souq/buy', '/api/world/souq/title', '/api/mkroom', '/api/glike', '/api/gcmt', '/api/gcdel', '/api/saves', '/api/saves/del', '/api/favs', '/api/friends', '/api/uname', '/api/zb', '/api/gift', '/api/chal', '/api/sched', '/api/night', '/api/bx', '/api/bxs'].includes(u.pathname)) return json(404, {});
  let b = ''; req.on('data', d => { b += d; if (b.length > 4096) req.destroy(); });
  req.on('end', () => {
    let m; try { m = JSON.parse(b); } catch { return json(400, {}); }
    if (u.pathname === '/api/mkroom') { // بوت الديسكورد يسوي غرفة فاضية، وأول واحد يدخل يصير الأونر
      const K = process.env.BOT_KEY; if (!K || String(m.key || '') !== K) return json(403, { err: 'مفتاح غلط' });
      const game = GAMES[m.game] ? m.game : 'uno', r = newRoom(newCode(), game); r.pend = true; rooms.set(r.code, r);
      setTimeout(() => { if (rooms.get(r.code) === r && !r.players.length) rooms.delete(r.code); }, 30 * 60e3);
      return json(200, { code: r.code, game, url: reqOrigin(req) + '/?room=' + r.code });
    }
    if (u.pathname.startsWith('/api/team/')) { // تيم ترتيب: علي وبشرى بس يعطون ويسحبون
      const who = STAFF && STAFF.check(m.teamTok); if (who !== 'علي') return json(403, { err: 'ما تقدر تسوي هذا' });
      const pid = String(m.pid || '').slice(0, 20);
      if (u.pathname === '/api/team/edit' && m.op === 'alikit') { const o = PTS.aliKit(pid); if (o.err) return json(400, o); refreshLooks(o.k); return json(200, { ok: true }); }
      if (u.pathname === '/api/team/edit' && m.op === 'giftmany') { // إهداء جماعي: اللي بغرفة، أو أول بالترتيب، أو يوزرات
        let pids = [];
        if (m.to === 'room') { const r = rooms.get(String(m.code || '').trim().toUpperCase()); if (!r) return json(400, { err: 'ما لقينا الغرفة' }); pids = r.players.concat(r.specs).filter(q => !q.bot).map(q => PTS.keyOf(q)).filter(Boolean).map(k => PTS.pidOf(k)); }
        else if (m.to === 'top') pids = PTS.lb(['week', 'month', 'all'].includes(m.per) ? m.per : 'week', 'all').slice(0, Math.min(50, Math.max(1, Math.round(+m.n || 10)))).map(x => x.pid);
        else { const L = (Array.isArray(m.uns) ? m.uns : []).map(x => String(x).replace(/^@/, '').trim()).filter(Boolean).slice(0, 50), bad = L.filter(x => !PTS.byUn(x)); if (bad.length) return json(400, { err: 'ما لقينا: @' + bad.slice(0, 5).join(' @') }); pids = L.map(x => PTS.pidOf(PTS.byUn(x))); }
        pids = [...new Set(pids)].slice(0, 50); if (!pids.length) return json(400, { err: 'ما فيه أحد' });
        let skip = 0; const got = [];
        for (const p of pids) { const o = PTS.adminGift(p, m, who); if (o.err) { skip++; continue; } got.push(o); }
        const n = got.length, PER = { week: 'الأسبوع', month: 'الشهر', all: 'الكل' };
        const lbl = m.to === 'room' ? `كل اللي بغرفة ${String(m.code).toUpperCase()}` : m.to === 'top' ? `أول ${n} بترتيب ${PER[m.per] || 'الأسبوع'}` : `${n} لاعبين مختارين`;
        const names = got.map(o => (PTS.user(o.k) || {}).n || 'لاعب'), e0 = got[0] && got[0].e, what = !e0 ? '' : e0.kind === 'bal' ? `${e0.amt} رصيد` : e0.kind === 'box' ? e0.it : `${e0.kind === 'badge' ? 'شارة ' : e0.kind === 'title' ? 'لقب ' : ''}«${e0.it}»`;
        const grp = { n, lbl, names: names.slice(0, 12) }; PTS.giftTag(got, grp);
        const mine = new Set(); let on = 0;
        for (const o of got) { refreshLooks(o.k); const S = sockOf(o.k); if (S.length) on++; S.forEach(ws => { mine.add(ws); send(ws, { t: 'gift', e: o.e }); }); }
        if (n >= 5) wss.clients.forEach(c => { if (!mine.has(c)) send(c, { t: 'giftall', by: who, n, lbl, what, names: names.slice(0, 30) }); }); // الباقين يشوفون إشعار
        STAFF.log(who, `إهداء جماعي لـ${n} ${m.to === 'room' ? 'بغرفة ' + String(m.code).toUpperCase() : m.to === 'top' ? 'من أول الترتيب' : 'باليوزرات'}`);
        return json(200, { ok: true, n, skip, on, off: n - on, lbl, what, names: names.slice(0, 12) });
      }
      if (u.pathname === '/api/team/edit' && m.op === 'gift') { const o = PTS.adminGift(pid, m, who); if (o.err) return json(400, o); STAFF.log(who, o.log); refreshLooks(o.k); sockOf(o.k).forEach(ws => send(ws, { t: 'gift', e: o.e })); return json(200, { ok: true, me: PTS.pub(o.k, true) }); } // هدية علي المجانية
      if (u.pathname === '/api/team/edit') { const o = PTS.teamEdit(pid, m); if (o.err) return json(400, o); if (o.log) STAFF.log(who, o.log); if (o.k && o.log) { refreshLooks(o.k); worldRelook(o.k); } return json(200, { ok: true, me: o.k ? PTS.pub(o.k, true) : null, cb: PTS.CB() }); }
      const o = u.pathname === '/api/team/grant' ? PTS.teamGrant(pid, String(m.role || ''), who) : PTS.teamRevoke(pid);
      if (o.err) return json(400, o);
      refreshLooks(o.k); worldRelook(o.k);
      if (u.pathname === '/api/team/grant') { sockOf(o.k).forEach(ws => send(ws, { t: 'teamgift', by: who, role: String(m.role), fresh: o.fresh })); STAFF.log && STAFF.log(who, `${o.fresh ? 'ضم' : 'غيّر دور'} ${o.n} (${PTS.TEAM_ROLES[m.role]})`); }
      return json(200, { ok: true, me: PTS.pub(o.k) });
    }
    const d = dCheck(m.dtok), dev = String(m.dev || '').slice(0, 40), k = d ? 'd:' + d.id : dev ? 'v:' + dev : null;
    if (!k) return json(400, { err: 'ما نعرفك' });
    if (u.pathname === '/api/zb') { if (!ZARM) return json(503, { err: 'لحظة' }); ZARM.api(k, m, (m.teamTok && STAFF && STAFF.check(m.teamTok)) || '').then(o => { if (o && o._notify) { for (const x of o._notify) sockOf(x.k).forEach(ws => send(ws, { t: 'zchal', n: x.n, w: x.w })); delete o._notify; } json(o.err ? 400 : 200, o); }).catch(() => json(500, { err: 'صار خطأ' })); return; }
    if (u.pathname === '/api/login-day') return json(200, SITE.loginDay(k)); // مكافأة الدخول اليومي
    if (u.pathname === '/api/uname') { const o = m.op === 'check' ? PTS.unCheck(m.un, k) : PTS.unSet(k, m.un); if (o.ok && m.op !== 'check') refreshLooks(k); return json(o.err ? 400 : 200, o); }
    PTS.seenIp(k, ipHash(ip));
    if (u.pathname === '/api/gift') { giftApi(k, m).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error('gift', e); json(500, { err: 'صار خطأ' }); }); return; }
    if (u.pathname === '/api/chal' || u.pathname === '/api/sched') { const A = u.pathname === '/api/chal' ? CHAL : SCHED; if (!A) return json(503, { err: 'لحظة' }); A.api(k, m).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error(u.pathname, e); json(500, { err: 'صار خطأ' }); }); return; }
    if (u.pathname === '/api/night') { // قوالب السهرة
      const op = String(m.op || 'list');
      if (op === 'save') { const n = String(m.n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24), list = Array.isArray(m.list) ? [...new Set(m.list.map(String))].filter(g => NIGHT.ok(g)) : []; if (!n) return json(400, { err: 'اكتب اسم القالب' }); if (list.length < 3 || list.length > 5) return json(400, { err: 'القالب من 3 إلى 5 ألعاب' }); const o = PTS.tplSave(k, { n, list, x2: m.x2 !== false }); return json(o.err ? 400 : 200, o); }
      if (op === 'del') return json(200, PTS.tplDel(k, String(m.n || '')));
      return json(200, { list: PTS.tplGet(k) });
    }
    if (u.pathname === '/api/bxs') { (m.kind === 'team' ? SOC.team(k, m) : SOC.trade(k, m)).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error('bxs', e); json(500, { err: 'صار خطأ' }); }); return; } // التبادل وصندوق الفريق (bxsoc.js)
    if (u.pathname === '/api/pl') { const o = !k ? { err: 'العب جولة وحدة أول' } : m.op === 'patch' ? PTS.PLT.patch(k, m.pid, m.i) : { ok: true, left: PTS.user(k) ? PTS.PLT.left(PTS.user(k)) : 0 }; return json(o.err ? 400 : 200, o); } // رقعة السدو (plate.js)
    if (u.pathname === '/api/ask') { if (!ASK) return json(503, { err: 'لحظة' }); ASK.api(k, m).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error('ask', e); json(500, { err: 'صار خطأ' }); }); return; } // ورشة الأسئلة (ask.js)
    if (u.pathname === '/api/diw') { if (!DIW) return json(503, { err: 'لحظة' }); DIW.api(k, m).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error('diw', e); json(500, { err: 'صار خطأ' }); }); return; } // الدواوين (diw.js)
    if (u.pathname === '/api/beit') { if (!BEIT) return json(503, { err: 'لحظة' }); BEIT.api(k, m).then(o => json(o.err ? 400 : 200, o)).catch(e => { console.error('beit', e.message); json(500, { err: 'ما قدرنا نفتح البيت، جرّب بعد شوي' }); }); return; } // البيت الحي (beit.js)
    if (u.pathname === '/api/recap') return json(200, PTS.recap(k, +m.y) || { none: true }); // ملخص السنة
    if (u.pathname === '/api/friends') { friendsApi(k, m).then(o => json(o.err ? 400 : 200, o)).catch(() => json(500, { err: 'صار خطأ' })); return; }
    if (u.pathname === '/api/favs') { // الألعاب المحفوظة (المفضلة) تنحفظ على حسابك عشان تلقاها بأي جهاز
      if (Array.isArray(m.favs)) { const f = [...new Set(m.favs.map(String).filter(g => GAMES[g]))].slice(0, 60); STORE.put('favs:' + k, f); return json(200, { favs: f }); }
      STORE.get('favs:' + k).then(f => json(200, { favs: Array.isArray(f) ? f : null })).catch(() => json(200, { favs: null })); return;
    }
    if (u.pathname === '/api/saves' || u.pathname === '/api/saves/del') { // الألعاب المحفوظة بالرئيسية
      serial('saves:' + k, () => STORE.get('saves:' + k).then(L => { L = Array.isArray(L) ? L : []; if (u.pathname === '/api/saves/del') { L = L.filter(x => x.sid !== String(m.sid || '')); STORE.put('saves:' + k, L); } json(200, { list: saveList(L) }); })).catch(() => json(500, { err: 'صار خطأ' }));
      return;
    }
    if (u.pathname.startsWith('/api/g')) { // المعرض: لايك وتعليقات (كل رسمة بالمعرض لها مفتاح جولة + رقم)
      const G = GAMES.art.GALS, X = GAMES.art.GALX, dir = String(m.d || ''), i = +m.i, s = G[dir]; if (!s || !s.items.some(it => it.i === i)) return json(404, { err: 'الرسمة مو موجودة' });
      const me = PTS.pidOf(k), pu = PTS.pub(k), nm = String((pu && pu.n) || m.n || 'زائر').slice(0, 24), x = X[dir] || (X[dir] = {}), it = x[i] || (x[i] = { lk: [], cm: [] });
      if (u.pathname === '/api/glike') { const j = it.lk.indexOf(me); if (j > -1) it.lk.splice(j, 1); else if (it.lk.length < 5000) it.lk.push(me); }
      else if (u.pathname === '/api/gcmt') { if (adm().banned(me)) return json(403, { err: 'ممنوع من التعليق' }); const t = String(m.x || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!t) return json(400, { err: 'اكتب شي' }); if (it.cm.filter(c => c.p === me && Date.now() - c.t < 30000).length >= 2) return json(429, { err: 'شوي شوي' }); it.cm.push({ id: crypto.randomBytes(4).toString('hex'), p: me, n: nm, x: t, t: Date.now() }); if (it.cm.length > 80) it.cm.shift(); }
      else { const art = s.items.find(q => q.i === i); it.cm = it.cm.filter(c => !(c.id === m.id && (c.p === me || (art && art.pid === me)))); } // يحذف تعليقه، وصاحب الرسمة يحذف أي تعليق
      STORE.put('galx:' + dir, x); return json(200, { lk: it.lk.length, liked: it.lk.includes(me), cm: it.cm.map(c => ({ id: c.id, n: c.n, x: c.x, t: c.t, mine: c.p === me })) });
    }
    if (u.pathname === '/api/me') { if (k && STORE.sure()) try { SOC.fix(k); } catch {} const o = PTS.pub(k, true); return json(200, o || { none: true, pid: PTS.pidOf(k) }); }
    if (u.pathname.startsWith('/api/world/')) { WORLD.api(u.pathname, m, k).then(o => { if (o && o.ok) refreshLooks(k); json(o && o.err ? 400 : 200, o || {}); }); return; }
    if (u.pathname === '/api/dive') { // باس الغوص: وين وصلت، ووين وصلوا ربعك
      const o = PTS.PROG.view(k), me = PTS.user(k); if (!o) return json(200, { none: true });
      frGet(k).then(L => { const fr = []; for (const pid of L) { const f = PTS.byPid(pid), q = f && PTS.user(f), v = q && PTS.PROG.lvOf(q); if (v) fr.push({ n: cleanName(q.n), lv: v, c: SEA ? SEA.colOf(f).h : '#6fd3ff', pid }); } fr.sort((a, b) => b.lv - a.lv); json(200, { s: o.season.s, end: o.season.end, ...o.pass, eq: (me && me.eq) || {}, own: [...o.pass.got, ...o.rw], c: SEA ? SEA.colOf(k).h : '', n: me.n, fr: fr.slice(0, 6) }); }).catch(() => json(500, { err: 'صار خطأ' })); return;
    }
    if (u.pathname === '/api/prog') { const o = PTS.PROG.view(k); return json(200, o || { none: true }); }
    if (u.pathname.startsWith('/api/mkt/')) { const M = PTS.PROG.mk, a = u.pathname.slice(9), o = a === 'sell' ? M.sell(k, String(m.it || ''), m.c) : a === 'buy' ? M.buy(k, String(m.id || '')) : M.cancel(k, String(m.id || '')); if (o.ok) refreshLooks(k); return json(o.err ? 400 : 200, o); }
    if (u.pathname === '/api/bx') { // صناديق الحظ: view / open / quick
      const op = String(m.op || 'view'), B = PTS.BX;
      if (op === 'view') { if (k && STORE.sure()) SOC.fix(k); return json(200, B.view(k)); }
      if (op === 'cat') return json(200, B.cat());
      if (op === 'case') { const o = B.setCase(k, m.ids); if (o.ok) refreshLooks(k); return json(o.err ? 400 : 200, o); }
      if (op === 'seas') { if ((STAFF && STAFF.check(m.teamTok)) !== 'علي') return json(403, { err: 'ما تقدر تسوي هذا' }); const o = B.seas(String(m.act || '')); if (o.ok) STAFF.log('علي', `صندوق الشتاء: ${({ now: 'بدأه', stop: 'وقّفه', day: 'مدده يوم' })[m.act]}`); return json(o.err ? 400 : 200, o); }
      const o = op === 'open' ? B.open(k, String(m.box || ''), m.free === 'day' ? 'day' : !!m.free) : op === 'quick' ? B.quick(k, String(m.id || '')) : { err: 'غلط' };
      if (o.ok && op === 'quick') refreshLooks(k);
      return json(o.err ? 400 : 200, o);
    }
    if (u.pathname === '/api/buy') { const o = PTS.buy(k, String(m.id || '')); if (o.ok) refreshLooks(k); return json(o.err ? 400 : 200, o); }
    const o = PTS.equip(k, m.id ? String(m.id) : null, String(m.kind || '')); if (o.ok) refreshLooks(k); return json(o.err ? 400 : 200, o);
  });
}
const apiHits = new Map();
function apiRate(ip) { const now = Date.now(), h = apiHits.get(ip) || { t: now, n: 0 }; if (now - h.t > 10000) { h.t = now; h.n = 0; } h.n++; apiHits.set(ip, h); if (apiHits.size > 5000) apiHits.clear(); return h.n <= 60; }
// كل اتصالات لاعب (بالغرف وبالعالم)
function sockOf(k) { const S = new Set(); for (const r of rooms.values()) for (const q of r.players.concat(r.specs)) if (q.ws && PTS.keyOf(q) === k) S.add(q.ws); wss.clients.forEach(c => { if ((c.w && c.w.k === k) || c.hk === k) S.add(c); }); return [...S]; }
// ===== الأصدقاء: قائمة لكل حساب (fr:<k>) فيها pid ربعه. تشوف مين أونلاين ووين، وتدعيه لغرفتك =====
const FR = new Map();
// قراءة ثم كتابة على نفس المفتاح: واحد ورا الثاني، عشان ما يمسح طلب تغيير طلب ثاني جاه بنفس اللحظة
const SQ = new Map(); function serial(k, f) { const q = SQ.get(k), n = q ? q.catch(() => {}).then(f) : Promise.resolve(f()), end = () => { if (SQ.get(k) === n) SQ.delete(k); }; SQ.set(k, n); n.then(end, end); return n; }
async function frGet(k) { if (FR.has(k)) return FR.get(k); let ok = true; const l = await STORE.get('fr:' + k).catch(() => { ok = false; return null; }); if (FR.has(k)) return FR.get(k); const s = new Set(Array.isArray(l) ? l : []); if (ok) FR.set(k, s); return s; } // ما نخزّن قائمة فاضية لو القراءة فشلت
function whereIs(k) { // null = أوفلاين، {} = بالموقع، {code,game,...} = بغرفة
  for (const r of rooms.values()) { const q = r.players.concat(r.specs).find(q => q.ws && q.online !== false && PTS.keyOf(q) === k); if (q) return { game: r.game, phase: r.phase, code: !r.teamOnly && r.phase === 'lobby' && r.players.length < maxOf(r) ? r.code : null, rc: r.teamOnly ? null : r.code, n: r.players.length, max: maxOf(r), lock: !!r.opts.lock, pass: !!r.opts.pass }; }
  let on = null; wss.clients.forEach(c => { if (c.readyState === 1 && (c.hk === k || (c.w && c.w.k === k))) on = c.w && c.w.k === k ? { world: true } : (on || {}); }); return on;
}
function roomOfKey(k) { for (const r of rooms.values()) if (r.players.concat(r.specs).some(q => q.ws && q.online !== false && PTS.keyOf(q) === k)) return r; return null; }
// لما واحد يفتح الموقع نعلم ربعه (اللي ضايفينه وهو ضايفهم) إنه صار أونلاين، مرة كل ٣٠ دقيقة بالأكثر
async function frOnline(k) {
  const t = Date.now(), M = FR.on || (FR.on = new Map()); if (t - (M.get(k) || 0) < 30 * 60e3) return; M.set(k, t);
  const me = PTS.pub(k); if (!me) return; const L = await frGet(k), myPid = PTS.pidOf(k);
  for (const pid of L) { const fk = PTS.byPid(pid); if (!fk) continue; const ws = sockOf(fk); if (!ws.length || !(await frGet(fk)).has(myPid)) continue; ws.forEach(w => send(w, { t: 'fron', n: me.n, pid: myPid })); }
}
// دعوة عضو من ديوانيتك لغرفتك: نفس بطاقة دعوة الربع. ترجع true أو سبب
function diwInvite(k, fk) {
  const R = roomOfKey(k); if (!R) return 'لازم تكون بغرفة'; if (R.teamOnly) return 'غرفة التيم ما تقبل دعوات';
  if (R.players.concat(R.specs).some(q => q.online !== false && PTS.keyOf(q) === fk)) return false;
  const fw = sockOf(fk), now = Date.now(); if (!fw.length) return false; if (((FR.mute || (FR.mute = new Map())).get(fk + '|' + k) || 0) > now) return false;
  const t = FR.inv || (FR.inv = new Map()), id = k + PTS.pidOf(fk); if (now - (t.get(id) || 0) < 30e3) return 'ناديتهم توّك، انتظر نص دقيقة'; t.set(id, now);
  const tk = rid() + rid(); (R.itk || (R.itk = new Map())).set(tk, now + 120e3); for (const [a, e] of R.itk) if (e < now) R.itk.delete(a);
  (FR.pend || (FR.pend = new Map())).set(fk + '|' + k, now + 60e3); const me = PTS.pub(k) || {};
  fw.forEach(ws => send(ws, { t: 'finv', n: me.n || 'واحد من ديوانيتك', a: me.a || '', pid: PTS.pidOf(k), code: R.code, game: R.game, tk, cnt: R.players.length, max: maxOf(R), lobby: R.phase === 'lobby' })); return true;
}
async function friendsApi(k, m) {
  const L = await frGet(k), op = String(m.op || 'list'), pid = String(m.pid || '').slice(0, 20), save = () => STORE.put('fr:' + k, [...L]);
  if (op === 'add') { const fk = m.un ? PTS.byUn(m.un) : PTS.byPid(pid); if (m.un && !fk) return { err: 'ما فيه أحد بهاليوزر' }; const apid = fk ? PTS.pidOf(fk) : pid; if (!fk) return { err: 'ما لقينا اللاعب' }; if (fk === k) return { err: 'هذا أنت' }; if (L.has(apid)) return { err: 'هو من ربعك أصلاً', pid: apid }; if (L.size >= 100) return { err: 'وصلت 100 صديق' }; L.add(apid); save(); const me = PTS.pub(k); if (me) sockOf(fk).forEach(ws => send(ws, { t: 'fradd', n: me.n, pid: me.pid })); return { ok: true, pid: apid }; }
  if (op === 'del') { L.delete(pid); save(); return { ok: true }; }
  if (op === 'invite') { // ادعه: من أي مكان (لو ما عندك غرفة الكلاينت يسوي وحدة أول)، وتذكرة تدخله حتى لو الغرفة بكلمة سر أو مقفلة
    const fk = PTS.byPid(pid); if (!L.has(pid) || !fk || !(await frGet(fk)).has(PTS.pidOf(k))) return { err: 'لازم يكون ضايفك بعد' };
    const R = roomOfKey(k); if (!R) return { err: 'لازم تكون بغرفة', noroom: true };
    if (R.teamOnly) return { err: 'غرفة التيم ما تقبل دعوات' };
    if (R.players.concat(R.specs).some(q => q.online !== false && PTS.keyOf(q) === fk)) return { err: 'هو معك بالغرفة أصلاً' };
    const fw = sockOf(fk); if (!fw.length) return { err: 'مو أونلاين' };
    const now = Date.now(), mu = (FR.mute || (FR.mute = new Map())).get(fk + '|' + k) || 0; if (mu > now) return { err: 'مسكّت دعواتك شوي، جرّب بعدين' };
    const t = (FR.inv || (FR.inv = new Map())), last = t.get(k + pid) || 0; if (now - last < 30e3) return { err: 'دعيته توّك، انتظر ' + Math.ceil((30e3 - (now - last)) / 1000) + ' ثانية' };
    const rl = (FR.irate || (FR.irate = new Map())), hist = (rl.get(k) || []).filter(x => now - x < 60e3); if (hist.length >= 10) return { err: 'دعوات كثيرة، انتظر دقيقة' };
    hist.push(now); rl.set(k, hist); t.set(k + pid, now);
    const tk = rid() + rid(); (R.itk || (R.itk = new Map())).set(tk, now + 120e3); for (const [a, e] of R.itk) if (e < now) R.itk.delete(a);
    (FR.pend || (FR.pend = new Map())).set(fk + '|' + k, now + 60e3); if (FR.askp) FR.askp.delete(k + '|' + fk);
    const me = PTS.pub(k) || {};
    fw.forEach(ws => send(ws, { t: 'finv', n: me.n || 'واحد من ربعك', a: me.a || '', pid: PTS.pidOf(k), code: R.code, game: R.game, tk, cnt: R.players.length, max: maxOf(R), lobby: R.phase === 'lobby' }));
    return { ok: true, code: R.code };
  }
  if (op === 'ask') { // اطلب يدخلني: صديقك بغرفة عليها كلمة سر أو مقفلة، نرسل له طلب ويدخّلك بضغطة
    const fk = PTS.byPid(pid); if (!L.has(pid) || !fk || !(await frGet(fk)).has(PTS.pidOf(k))) return { err: 'لازم يكون ضايفك بعد' };
    const R = roomOfKey(fk); if (!R || R.teamOnly) return { err: 'مو بغرفة تقدر تدخلها' };
    if (R.players.concat(R.specs).some(q => q.online !== false && PTS.keyOf(q) === k)) return { err: 'أنت معه بالغرفة أصلاً' };
    const fw = sockOf(fk); if (!fw.length) return { err: 'مو أونلاين' };
    const now = Date.now(); if (((FR.mute || (FR.mute = new Map())).get(fk + '|' + k) || 0) > now) return { err: 'مسكّت طلباتك شوي، جرّب بعدين' };
    const t = (FR.ask || (FR.ask = new Map())), last = t.get(k + pid) || 0; if (now - last < 30e3) return { err: 'طلبت توّك، انتظر ' + Math.ceil((30e3 - (now - last)) / 1000) + ' ثانية' };
    const rl = (FR.irate || (FR.irate = new Map())), hist = (rl.get(k) || []).filter(x => now - x < 60e3); if (hist.length >= 10) return { err: 'طلبات كثيرة، انتظر دقيقة' };
    hist.push(now); rl.set(k, hist); t.set(k + pid, now); (FR.askp || (FR.askp = new Map())).set(fk + '|' + k, now + 60e3);
    const me = PTS.pub(k) || {}; fw.forEach(ws => send(ws, { t: 'fask', n: me.n || 'واحد من ربعك', a: me.a || '', pid: PTS.pidOf(k), game: R.game }));
    return { ok: true };
  }
  if (op === 'askno') { // رفض الطلب (ولو mute يسكّت طلباته ساعة)
    const sk = PTS.byPid(pid), P = FR.askp || (FR.askp = new Map()); if (!sk || !(P.get(k + '|' + sk) > Date.now())) return { ok: true };
    P.delete(k + '|' + sk); if (m.mute) (FR.mute || (FR.mute = new Map())).set(k + '|' + sk, Date.now() + 3600e3);
    const me = PTS.pub(k) || {}; sockOf(sk).forEach(ws => send(ws, { t: 'faskr', n: me.n || 'صديقك', pid: PTS.pidOf(k), ok: false }));
    return { ok: true };
  }
  if (op === 'invans') { // رده على الدعوة: جاي / مشغول، ويقدر يسكّت دعوات هالشخص ساعة
    const sk = PTS.byPid(pid), P = FR.pend || (FR.pend = new Map()); if (!sk || !(P.get(k + '|' + sk) > Date.now())) return { ok: true };
    P.delete(k + '|' + sk); if (m.mute) (FR.mute || (FR.mute = new Map())).set(k + '|' + sk, Date.now() + 3600e3);
    const me = PTS.pub(k) || {}; sockOf(sk).forEach(ws => send(ws, { t: 'finvr', n: me.n || 'صديقك', pid: PTS.pidOf(k), ok: !!m.ok }));
    return { ok: true };
  }
  const myPid = PTS.pidOf(k), list = [];
  for (const p of L) { const fk = PTS.byPid(p), u = fk && PTS.pub(fk); if (!u) continue; const mut = (await frGet(fk)).has(myPid), w = mut ? whereIs(fk) : null; list.push({ pid: p, n: u.n, un: u.un || '', a: u.a || '', mut, on: !!w, w }); } // وين هو: بس لو هو بعد ضايفك
  list.sort((a, b) => b.on - a.on || a.n.localeCompare(b.n, 'ar'));
  const mine = roomOfKey(k); return { list, inRoom: !!(mine && !mine.teamOnly), myUn: PTS.unOf(k) };
}
// ===== الإهداء بين الربع: لازم تكونون ضايفين بعض، والحدود بـ points.js =====
const ipHash = ip => crypto.createHash('sha256').update('ip|' + (ip || '')).digest('base64url').slice(0, 12);
async function giftApi(k, m) {
  const op = String(m.op || 'info');
  if (op === 'info') { const o = PTS.giftInfo(k); return { ...o, inv: PTS.invInfo(k), un: PTS.unOf(k) }; }
  if (op === 'inbox') return { list: PTS.giftInbox(k) };
  if (op === 'seen') { PTS.giftSeen(k, String(m.id || '')); return { ok: true }; }
  if (op === 'thx') { // «قول له شكرا»
    const fk = PTS.giftFrom(k, String(m.id || '')); if (!fk) return { err: 'ما لقينا الهدية' };
    const t = Date.now(), M = FR.thx || (FR.thx = new Map()); if (t - (M.get(k + fk) || 0) < 60e3) return { ok: true }; M.set(k + fk, t);
    const me = PTS.pub(k); sockOf(fk).forEach(ws => send(ws, { t: 'giftthx', n: (me && me.n) || 'واحد من ربعك' })); return { ok: true };
  }
  if (op !== 'send') return { err: 'غلط' };
  const pid = String(m.pid || '').slice(0, 20), tk = PTS.byPid(pid); if (!tk) return { err: 'ما لقينا اللاعب' };
  if (!(await frGet(k)).has(pid) || !(await frGet(tk)).has(PTS.pidOf(k))) return { err: 'الإهداء بس للربع اللي ضايفين بعض' };
  const o = PTS.gift(k, tk, { kind: m.kind === 'item' ? 'item' : 'bal', amt: m.amt, id: m.id, msg: m.msg });
  if (o.err) return o;
  sockOf(tk).forEach(ws => send(ws, { t: 'gift', e: o.e })); refreshLooks(tk);
  return { ok: true, bal: o.bal, left: o.left };
}
// واحد جا من رابط دعوة وخلّص أول جولة: نخليهم ربع ونعلم اللي دعاه
function refDone(ik, k, st, n) {
  if (st !== 'ok') { sockOf(ik).forEach(ws => send(ws, { t: 'refok', n, st })); return; }
  Promise.all([frGet(ik), frGet(k)]).then(([A, B]) => { A.add(PTS.pidOf(k)); B.add(PTS.pidOf(ik)); STORE.put('fr:' + ik, [...A]); STORE.put('fr:' + k, [...B]); }).catch(() => {});
  sockOf(ik).forEach(ws => send(ws, { t: 'refok', n, st }));
  sockOf(k).forEach(ws => send(ws, { t: 'refok', me: true, n: (PTS.pub(ik) || {}).n || '' }));
}
// بالعالم: نحدّث شارته ولقبه بدون ما يطلع ويدخل
function worldRelook(k) { const u = PTS.user(k); wss.clients.forEach(c => { const w = c.w; if (!w || w.k !== k) return; const lk = PTS.look({ uid: k.startsWith('d:') ? k.slice(2) : null, dev: k.startsWith('v:') ? k.slice(2) : null }) || {}; w.tt = lk.tt || null; w.tb = lk.tb || null; w.ctt = lk.ctt || null; if (WORLD.relook) WORLD.relook(c, u); }); }
// بعد ما يغيّر تجميله: نحدّث الغرف اللي هو فيها
function refreshLooks(k) { for (const r of rooms.values()) if (r.players.concat(r.specs).some(q => PTS.keyOf(q) === k)) broadcast(r); }

// ما نفتح الأبواب إلا وبيانات اللاعبين كلها محمّلة. MAINTENANCE=1 بـ Render يقفل الموقع بصفحة صيانة بدون ما يلمس البيانات
let OPEN = !STORE.on; const CLOSED = process.env.MAINTENANCE === '1', BOOT = Date.now();
// فحص الصحة: أرقام عامة بس، وما فيه أسماء ولا عناوين
function health(res) {
  const h = STORE.health(), bad = STORE.on && (h.stuck > 0 || h.locked > 0 || (OPEN && !h.sure) || h.failing > 0 || (h.pending > 0 && h.errAt > h.okAt && Date.now() - Math.max(h.okAt, BOOT) > 120e3)), st = CLOSED ? 'maintenance' : !OPEN ? 'loading' : bad ? 'degraded' : 'ok';
  // 503 بس والنسخة لسا تتجهز. الصيانة والنسخة اللي سلّمت سليمتين، وإلا Render يعتبر الرفع فاشل أو يعيد تشغيل القديمة
  res.writeHead(OPEN || CLOSED || ['drain', 'done', 'lost'].includes(h.role) ? 200 : 503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ state: st, up: Math.round(process.uptime()), players: wss.clients.size, rooms: rooms.size, saving: !STORE.on ? 'files' : bad ? 'failing' : 'ok', writes: !STORE.on ? 'files' : h.failing ? 'rejected' : h.wrote < 0 ? 'unproven' : 'ok', wrote: h.wrote, waiting: h.waiting, pending: h.pending, writer: h.role, turn: h.epoch, locked: h.locked, stuck: h.stuck, foreign: h.foreign, rescued: h.rescued, lag: MON ? MON.lag() : 0, mem: Math.round(process.memoryUsage().rss / 1048576) }));
}
const server = http.createServer((req, res) => {
  // HTTPS إجباري (ريندر يحط x-forwarded-proto)، وهيدرات حماية على كل رد
  const xfp = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim(), host = String(req.headers.host || '');
  if (xfp === 'http' && !/^(localhost|127\.|\[::1\])/.test(host)) { res.writeHead(301, { Location: 'https://' + host + req.url }); return res.end(); }
  if (xfp === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://discord.com https://*.discord.com https://*.discordsays.com; object-src 'none'; base-uri 'self'");
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (req.url.split('?')[0] === '/healthz') return health(res);
  if (!OPEN || CLOSED) { // لسا نحمّل بيانات اللاعبين، أو صيانة: الصفحات تعرض الصيانة، والملفات الثابتة عادي
    const q = req.url.split('?')[0], ext = path.extname(q);
    if (/^\/(api|auth)\//.test(q)) { res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': '5' }); return res.end(JSON.stringify({ err: 'الموقع يتجهّز، جرّب بعد ثواني', wait: 1 })); }
    if (!ext || ext === '.html') return fs.readFile(path.join(PUB, 'maint.html'), 'utf8', (e, h) => { res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Retry-After': '10' }); res.end(e ? 'لحظات ونرجع' : h.replace('data-m=""', CLOSED ? `data-m="${String(process.env.MAINT_MSG || '').replace(/[&<>"]/g, '').slice(0, 160)}" data-c="1"` : 'data-m=""')); });
  }
  // أي طلب يغيّر شي محفوظ يمر من الحارس (guard.js): ما ينقال «تم» إلا بعد ما القاعدة تأكد، ولو الحفظ متعطل ينرفض قبل ما ينلمس الرصيد
  const safe = f => req.method === 'POST' ? GUARD.raw(req, res, f) : f();
  if ((req.url.startsWith('/api/token') || req.url.startsWith('/auth/')) && !apiRate(clientIp(req))) { res.writeHead(429); return res.end(); }
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/token') return tokenRoute(req, res);
  if (req.url.startsWith('/gal-x?')) { // تعليقات ولايكات رسمة (للي يفتحها)
    const q = new URL(req.url, 'http://x').searchParams, x = (GAMES.art.GALX[q.get('d')] || {})[+q.get('i')] || { lk: [], cm: [] }, me = q.get('me') || '';
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ lk: x.lk.length, liked: !!me && x.lk.includes(me), cm: x.cm.map(c => ({ id: c.id, n: c.n, x: c.x, t: c.t, mine: !!me && c.p === me })) }));
  }
  if (req.url.startsWith('/mural')) { // جدارية ترتيب: /mural-data (النسخ) و /mural/<v>.img
    const M = GAMES.art.MURAL, u = req.url.split('?')[0];
    if (u === '/mural-data') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(M)); }
    const mm = /^\/mural\/(\d+)\.img$/.exec(u); if (!mm) { res.writeHead(404); return res.end(); }
    const ext = STORE.fileUrl(`mural/${mm[1]}.img`); if (ext) { res.writeHead(302, { Location: ext, 'Cache-Control': 'public, max-age=86400' }); return res.end(); }
    const b = STORE.getFileLocal(`mural/${mm[1]}.img`); if (!b) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': b[0] === 0xff ? 'image/jpeg' : b[0] === 0x89 ? 'image/png' : 'image/webp', 'Cache-Control': 'public, max-age=86400' }); return res.end(b);
  }
  if (req.url.startsWith('/gallery-data') || req.url.startsWith('/gal/')) { // المعرض الدايم للمرسم
    const G = GAMES.art.GALS, u = req.url.split('?')[0];
    if (u === '/gallery-data') { const q = new URL(req.url, 'http://x').searchParams.get('pid'); const X = GAMES.art.GALX; const out = Object.keys(G).sort().reverse().map(d => ({ d, ...G[d], items: G[d].items.map(it => { const x = X[d] && X[d][it.i]; return x ? { ...it, lk: x.lk.length, nc: x.cm.length } : it; }) })).filter(x => !q || x.items.some(it => it.pid === q)).slice(0, 120); res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(out)); }
    const [, , d, f] = u.split('/'); if (!/^[\w-]+$/.test(d || '') || !/^\d+\.(img|tl)$/.test(f || '')) { res.writeHead(404); return res.end(); }
    const ext = STORE.fileUrl(`gal/${d}/${f}`); if (ext) { res.writeHead(302, { Location: ext, 'Cache-Control': 'public, max-age=86400' }); return res.end(); }
    const b = STORE.getFileLocal(`gal/${d}/${f}`); if (!b) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': f.endsWith('.tl') ? 'application/octet-stream' : (b[0] === 0xff ? 'image/jpeg' : b[0] === 0x89 ? 'image/png' : 'image/webp'), 'Cache-Control': 'public, max-age=86400' }); return res.end(b);
  }
  if (req.url.startsWith('/fzimg/')) return FZ.http(req, res); // صور فوازير ترتيب
  if (req.method === 'POST' && req.url === '/api/ev') { // عدّاد التشغيل (mon.js): اسم الحدث بس
    if (!apiRate(clientIp(req))) { res.writeHead(429); return res.end(); }
    let b = ''; req.on('data', d => { b += d; if (b.length > 200) req.destroy(); }); return req.on('end', () => { try { MON && MON.ev(String(JSON.parse(b).k)); } catch {} res.writeHead(204); res.end(); });
  }
  if (req.method === 'POST' && req.url === '/api/bug') { // بلاغ من صفحة المساعدة
    const ip = clientIp(req), out = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); }; if (!apiRate(ip)) return out(429, { err: 'شوي شوي' });
    let b = ''; req.on('data', d => { b += d; if (b.length > 6000) req.destroy(); });
    return req.on('end', () => { let m; try { m = JSON.parse(b); } catch { return out(400, {}); } const d = dCheck(m.dtok), dev = String(m.dev || '').slice(0, 40), k = d ? 'd:' + d.id : dev ? 'v:' + dev : null, u = k && PTS.user(k); const o = OPS.bug(m, ip, u ? { pid: PTS.pidOf(k), n: cleanName(u.n) } : null); out(o.err ? 400 : 200, o); });
  }
  if (req.method === 'POST' && req.url === '/api/err') { // تقرير خطأ من متصفح لاعب (err.js)
    const ip = clientIp(req); if (!apiRate(ip)) { res.writeHead(429); return res.end(); }
    let b = ''; req.on('data', d => { b += d; if (b.length > 8192) req.destroy(); }); req.on('end', () => { try { OPS.report(JSON.parse(b), ip); } catch {} res.writeHead(204); res.end(); }); return;
  }
  if (req.url.startsWith('/api/admin/')) { if (!apiRate(clientIp(req))) { res.writeHead(429); return res.end(); } const go = (q, s) => adm().handle(q, s).catch(e => { console.error('admin', e); try { s.writeHead(500); s.end(); } catch {} }); return req.method === 'POST' ? GUARD.json(req, res, go, { max: 8192, who: q => { const w = STAFF && STAFF.check(String(q.headers['x-team'] || '')); return w ? 'team|' + w : null; } }) : go(req, res); } // لوحة الإدارة
  if (req.url.startsWith('/api/zclip/') || req.url.startsWith('/zclip/')) { if (!apiRate(clientIp(req)) || !ZCLIP) { res.writeHead(429); return res.end(); } return safe(() => ZCLIP.handle(req, res).catch(e => { console.error('zclip', e); try { res.writeHead(500); res.end(); } catch {} })); }
  if (req.url.startsWith('/api/rx/') || req.url.startsWith('/rx/')) { const ip = clientIp(req); if (!apiRate(ip)) { res.writeHead(429); return res.end(); } return safe(() => RX.handle(req, res, ip).catch(e => { console.error('rx', e); try { res.writeHead(500); res.end(); } catch {} })); }
  if (req.url.startsWith('/api/')) return req.method === 'POST' ? GUARD.json(req, res, apiRoute) : apiRoute(req, res);
  if (req.url.startsWith('/art/')) { // صور مرسم ترتيب: /art/<code>/<key>/<pid>/<tl|final|last>
    const [, , code, key, pid, what] = req.url.split('?')[0].split('/'); const r = rooms.get(String(code || '').toUpperCase());
    const out = r && r.game === 'art' && r.g && r.g.key === key && GAMES.art.http(r, decodeURIComponent(pid || ''), what, new URL(req.url, 'http://x').searchParams.get('k'));
    if (!out) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': out.type, 'Content-Length': out.body.length, 'Cache-Control': what === 'last' ? 'no-store' : 'private, max-age=600' }); return res.end(out.body);
  }
  if (req.url.startsWith('/auth/discord')) { const u = new URL(req.url, 'http://x'); if (u.pathname === '/auth/discord' || u.pathname === '/auth/discord/cb') return discordAuth(req, res, u); }
  { const im = /^\/i\/([A-Za-z0-9_.]{3,15})\/?$/.exec(req.url.split('?')[0]); if (im) { res.writeHead(302, { Location: '/?i=' + im[1], 'Cache-Control': 'no-store' }); return res.end(); } } // رابط دعوة: /i/<يوزر>
  if (req.url === '/robots.txt' || req.url === '/sitemap.xml') { // للبحث: الصفحات العامة بس
    const o = (req.headers['x-forwarded-proto'] || 'http').split(',')[0] + '://' + req.headers.host;
    if (req.url === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }); return res.end(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /fz\nDisallow: /api/\nDisallow: /rec.html\nDisallow: /studio.html\nSitemap: ${o}/sitemap.xml\n`); }
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' });
    return res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/about', '/help', '/new', '/gallery.html', '/rx.html', '/privacy.html', '/terms.html'].map(u => `<url><loc>${o}${u}</loc></url>`).join('')}</urlset>`);
  }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html'; if (p === '/rx') p = '/rx.html'; if (p === '/admin') p = '/admin.html'; if (p === '/new') p = '/new.html'; if (p === '/about') p = '/about.html'; if (p === '/help') p = '/help.html'; if (p === '/fz') p = '/fz.html'; if (p === '/fz/tv') p = '/fz/tv.html'; // صفحة رفع الرياكشنات
  if (/^\/all-\d+\.(css|js)$/.test(p)) return sendBundle(req, res, p.slice(1)); // الملفات المدموجة
  const f = path.normalize(path.join(PUB, p));
  if (f !== PUB && !f.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (se, st) => {
    if (se || !st.isFile()) { const nf = path.extname(p) && !/\.html?$/.test(p) ? null : (() => { try { return fs.readFileSync(path.join(PUB, '404.html')); } catch { return null; } })(); res.writeHead(404, nf ? { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } : {}); return res.end(nf || '404'); } // صفحة ٤٠٤ مرتبة للصفحات، والملفات الناقصة ردّ قصير
    const ext = path.extname(f);
    const isIndex = p === '/index.html' || p === '/about.html'; // about: رابط الصورة كامل عشان تطلع بالمشاركة
    const origin = isIndex ? (req.headers['x-forwarded-proto'] || 'http').split(',')[0] + '://' + req.headers.host : '';
    // ETag: يتغير مع تعديل الملف، فالمتصفح يرجع 304 بدل ما ينزل الملف كامل كل مرة
    const tag = '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + (isIndex ? '-' + Buffer.from(origin).toString('base64url').slice(-8) : '') + '"';
    // صور الفريق بدون كاش طويل عشان لو تغيّرت تبان فوراً (ETag يكفي)
    const versioned = /[?&]v=/.test(req.url) && (ext === '.js' || ext === '.css'); // ملف بنسخة (?v=) ما يتغير أبد
    const longCache = versioned || !p.startsWith('/team/') && (['.woff2', '.png', '.ico', '.mp3', '.mp4', '.webp', '.jpg', '.glb', '.bin'].includes(ext) || /^\/(vendor|haunt|flags|mimic|chess|tut|rxg)\//.test(p));
    const head = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : longCache ? 'public, max-age=604800' : 'no-cache', ETag: isIndex ? tag.slice(0, -1) + '-' + allVer() + '"' : tag, Vary: 'Accept-Encoding' };
    if (req.headers['if-none-match'] === head.ETag) { res.writeHead(304, head); return res.end(); }
    // CDN_URL بـ Render: الملفات الثقيلة تنزل من استضافة ثانية بدل ما تاكل باقة الموقع. فاضي = كل شي من هنا
    if (CDN && st.size > 20480 && (CDNX.has(ext) || p.startsWith('/img/about/')) && !/discordsays|discord\.com/.test(String(req.headers.referer || '') + String(req.headers.origin || ''))) { res.writeHead(302, { Location: CDN + encodeURI(p) + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''), 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' }); return res.end(); }
    if (ext === '.mp4') { // المقاطع من القرص على طول، بدون ما ننسخها بالذاكرة لكل واحد (الآيفون يطلبها أجزاء)
      const n = st.size, rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''), has = rg && (rg[1] || rg[2]); head['Accept-Ranges'] = 'bytes';
      const s0 = has ? rg[1] ? +rg[1] : Math.max(0, n - +rg[2]) : 0, e0 = has && rg[1] && rg[2] ? Math.min(+rg[2], n - 1) : n - 1;
      if (has && (s0 >= n || s0 > e0)) { res.writeHead(416, { 'Content-Range': `bytes */${n}` }); return res.end(); }
      if (has) head['Content-Range'] = `bytes ${s0}-${e0}/${n}`; head['Content-Length'] = e0 - s0 + 1; res.writeHead(has ? 206 : 200, head);
      if (req.method === 'HEAD') return res.end();
      const rs = fs.createReadStream(f, { start: s0, end: e0 }); rs.on('error', () => res.destroy()); res.on('close', () => rs.destroy()); return rs.pipe(res);
    }
    getBody(f, st, head.ETag, origin, ext, (e, body) => {
      if (e) { res.writeHead(404); return res.end('404'); }
      const ae = req.headers['accept-encoding'] || '';
      let out = body.raw;
      if (body.br && /\bbr\b/.test(ae)) { out = body.br; head['Content-Encoding'] = 'br'; }
      else if (body.gz && /\bgzip\b/.test(ae)) { out = body.gz; head['Content-Encoding'] = 'gzip'; }
      head['Content-Length'] = out.length;
      res.writeHead(200, head);
      res.end(req.method === 'HEAD' ? undefined : out);
    });
  });
});

// تخفيف الموقع للجوال:
// ١) نصغّر ملفات JS وCSS (نشيل المسافات والتعليقات بدون ما نغيّر أسماء المتغيرات) بـ esbuild لو موجود
// ٢) كل ملف بالصفحة ياخذ ?v=بصمته، فالمتصفح يخزنه سنة وما يسأل عنه مرة ثانية إلا لو تغيّر
let ESB = null; try { ESB = require('esbuild'); } catch {}
function minify(d, ext) {
  if (!ESB) return d;
  try { return Buffer.from(ESB.transformSync(d.toString('utf8'), { loader: ext === '.css' ? 'css' : 'js', minifyWhitespace: true, minifySyntax: ext === '.css', charset: 'utf8', legalComments: 'none', target: ext === '.css' ? ['chrome90', 'safari14'] : undefined }).code); }
  catch (e) { console.error('minify', path.basename(String(e.message)).slice(0, 120)); return d; }
}
const VER = new Map(); // ملف → [mtime, بصمة]
function verOf(rel) {
  const f = path.join(PUB, rel); let st; try { st = fs.statSync(f); } catch { return ''; }
  const h = VER.get(f); if (h && h[0] === st.mtimeMs) return h[1];
  const v = require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('base64url').slice(0, 8);
  VER.set(f, [st.mtimeMs, v]); return v;
}
// ملفات الألعاب تنحمّل بس لما تدخل اللعبة (public/app.js: GAME_JS)
const LAZY = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8').match(/GAME_JS = (\{[^}]+\})/);
const LAZY_FILES = LAZY ? [...new Set([...LAZY[1].matchAll(/'([\w-]+\.(?:js|css))'/g)].map(m => m[1]).concat(['tutor.js', 'i18n-dict.js', 'artbot.js']))] : [];
// ٣) الدمج: ستايلات الصفحة بكم ملف بس، والسكربتات المتجاورة المغلّفة (اللي ما تعرّف متغيرات عامة) ملف واحد.
// كل سكربت جوا try لحاله، فلو واحد خرب الباقي يشتغل. الترتيب ما يتغير، والملفات الأصلية تبقى مثل ما هي.
const WRAPD = new Map(); // ملف → [بصمة، مغلّف؟]
function wrapped(f) {
  const v = verOf(f), h = WRAPD.get(f); if (h && h[0] === v) return h[1];
  let ok = false; try { const c = ESB.transformSync(fs.readFileSync(path.join(PUB, f), 'utf8'), { charset: 'utf8' }).code; ok = !/^(const|let|var|function|class|async function|import|export)\b/m.test(c); } catch {}
  WRAPD.set(f, [v, ok]); return ok;
}
function bundles(html) { // [{n, files, tag: النص الأصلي بالصفحة}]
  const out = []; if (!ESB) return out;
  const css = [...html.matchAll(/<link rel="stylesheet" href="([\w-]+\.css)">\n/g)].filter(m => verOf(m[1]));
  if (css.length > 1) { // 4 أجزاء بنفس الترتيب، تنزل مع بعض
    const sz = css.map(m => fs.statSync(path.join(PUB, m[1])).size), goal = sz.reduce((a, b) => a + b, 0) / 4; let g = [], z = 0;
    const cut = () => { if (g.length) out.push({ n: `all-${out.length}.css`, files: g.map(m => m[1]), tags: g.map(m => m[0]) }); g = []; z = 0; };
    css.forEach((m, i) => { if (z && z + sz[i] > goal * 1.1) cut(); g.push(m); z += sz[i]; }); cut();
  }
  let run = []; const flush = () => { if (run.length > 1) out.push({ n: `all-${out.length}.js`, files: run.map(m => m[1]), tags: run.map(m => m[0]) }); run = []; };
  let end = -1;
  for (const m of html.matchAll(/<script src="([\w-]+\.js)"><\/script>\n/g)) { if (m.index !== end) flush(); if (verOf(m[1]) && wrapped(m[1])) run.push(m); else flush(); end = m.index + m[0].length; }
  flush(); return out;
}
const bunVer = b => require('crypto').createHash('md5').update(b.files.map(verOf).join('')).digest('base64url').slice(0, 8);
const BUN = new Map();
function bunBody(name) {
  const b = bundles(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace(/\r\n/g, '\n')).find(x => x.n === name); if (!b) return null;
  const v = bunVer(b), h = BUN.get(name); if (h && h.v === v) return h;
  const css = name.endsWith('.css');
  const mk = () => Buffer.from(b.files.map(f => { const c = minify(fs.readFileSync(path.join(PUB, f)), css ? '.css' : '.js').toString('utf8'); return css ? c : `try{${c}\n}catch(e){setTimeout(()=>{throw e})}`; }).join('\n'));
  const z = zpack(Buffer.from(v + b.files.join()), 'bun' + (ESB ? 1 : 0), mk, 9), r = { v, get raw() { return z.raw; }, br: z.br, get gz() { return z.gz; } }; BUN.set(name, r); return r;
}
function sendBundle(req, res, name) {
  const b = bunBody(name); if (!b) { res.writeHead(404); return res.end(); }
  const ae = req.headers['accept-encoding'] || '', enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gz' : 'raw', out = b[enc];
  const same = req.url.endsWith('?v=' + b.v), head = { 'X-Content-Type-Options': 'nosniff', 'Content-Type': MIME[path.extname(name)], 'Cache-Control': same ? 'public, max-age=31536000, immutable' : 'no-cache', Vary: 'Accept-Encoding', 'Content-Length': out.length };
  if (enc !== 'raw') head['Content-Encoding'] = enc === 'br' ? 'br' : 'gzip';
  res.writeHead(200, head); res.end(req.method === 'HEAD' ? undefined : out);
}
function versionIndex(html) {
  html = html.replace(/\r\n/g, '\n');
  for (const b of bundles(html)) { const t = b.n.endsWith('.css') ? `<link rel="stylesheet" href="/${b.n}?v=${bunVer(b)}" fetchpriority="high">\n` : `<script src="/${b.n}?v=${bunVer(b)}" fetchpriority="low"></script>\n`; b.tags.forEach((x, i) => { html = html.replace(x, () => i ? '' : t); }); }
  html = html.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")([\w\-/]+\.(?:js|css))(")/g, (m, a, f, b) => { const v = verOf(f); return v ? a + f + '?v=' + v + b : m; });
  html = html.replace(/<script src="((?!err)[\w-]+\.js\?v=[^"]+)">/g, '<script src="$1" fetchpriority="low">'); // الستايل ينزل أول، فالصفحة تبان أسرع
  const gv = {}; LAZY_FILES.forEach(f => gv[f] = verOf(f));
  return html.replace('<script src="sfx.js', `<script>window.GV=${JSON.stringify(gv)}</script>\n<script src="sfx.js`);
}
function allVer() {
  const h = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'), fs2 = [...h.matchAll(/(?:src|href)="([\w\-/]+\.(?:js|css))"/g)].map(m => m[1]).concat(LAZY_FILES);
  return require('crypto').createHash('md5').update(fs2.map(verOf).join('')).digest('base64url').slice(0, 6);
}
// كاش بالذاكرة للملفات النصية مضغوطة (br + gzip)، يقلل حجم التحميل تقريباً للربع
const zlib = require('zlib');
const ZIP = new Set(['.html', '.css', '.js', '.svg', '.json', '.webmanifest', '.txt', '.glb', '.bin']); // glb: الموديلات المضغوطة بـ meshopt تصغر للنص تقريباً
const BODY = new Map();
const CDN = /^https:\/\/[\w.-]+(\/[\w./-]*)?$/.test(process.env.CDN_URL || '') || /^http:\/\/localhost/.test(process.env.CDN_URL || '') ? process.env.CDN_URL.replace(/\/+$/, '') : '', CDNX = new Set(['.mp4', '.mp3', '.bin', '.glb']);
const zpack = require('./zpack');
function getBody(f, st, tag, origin, ext, cb) {
  const key = f + tag, hit = BODY.get(key);
  if (hit) return cb(null, hit);
  fs.readFile(f, (e, d) => {
    if (e) return cb(e);
    if (origin) d = Buffer.from(versionIndex(d.toString('utf8').replace(/content="\/?icons\/og-city\.jpg"/, `content="${origin}/icons/og-city.jpg"`)));
    const mini = !origin && (ext === '.js' || ext === '.css') && !/\.min\.|[\\/]vendor[\\/]|discord-sdk/.test(f);
    let body = { raw: d };
    if (ZIP.has(ext) && d.length > 1024 && d.length < 12e6) {
      body = zpack(d, ext + (mini && ESB ? 'm' : ''), () => mini ? minify(d, ext) : d, origin ? 5 : 10); // الصفحة نفسها تتغير، فضغطها خفيف
      for (const k of BODY.keys()) if (k.startsWith(f + '"')) BODY.delete(k); // نسخة قديمة من نفس الملف
      BODY.set(key, body);
    }
    cb(null, body);
  });
}

const wss = new WebSocketServer({ server, maxPayload: 3 * 1024 * 1024 }); // أكبر رسالة ١ ميغا (تسجيل الأصوات تحت ٤٠٠ كيلو)
const rooms = new Map();
let ASK, DIW = null, BEIT = null, SEA = null, SIT = null, SUN = null, GLASS = null; const bev = (r, k, o) => BEIT && BEIT.ev(r, k, o);
let MON = null, PTS = null, WORLD = null, ZARM = null, ZCLIP = null; // نقاط السيرفر (points.js) وعالم ترتيب (world.js)
const OPS = require('./ops')({ STORE }); // أخطاء اللاعبين + النسخ الاحتياطية (ops.js)
const SITE = require('./site')({ STORE, pts: () => PTS, send: (w, o) => send(w, o), wss: { get clients() { return wss.clients; } }, log: (w, t) => STAFF && STAFF.log(w, t) }); // فلتر وبلاغات وحدث النقاط والداعمين (site.js)
let ADMIN = null; const adm = () => ADMIN || (ADMIN = require('./admin')({ STORE, STAFF, PTS, GAMES, WORLD, wss, rooms, OPS, SITE, MON })); // لوحة الإدارة (admin.js)
let HK = null, STAFF = null, RX = null, FZ = null, STREAM = null, NIGHT = null, CHAL = null, SCHED = null; // مكان التيم (staff.js)، يتجهّز تحت قبل ما نستقبل اتصالات
const COLORS = ['red', 'yellow', 'green', 'blue'];
const AR = { red: 'أحمر', yellow: 'أصفر', green: 'أخضر', blue: 'أزرق' };
const MAXSPEC = 30;
const TURN_MS = +process.env.TURN_MS || 15000; // مهلة الدور
const EMOJIS = ['😂', '😡', '😭', '👏', '🔥', '😎', '🤯', '❤️'];

const rid = () => Math.random().toString(36).slice(2, 9);
const mod = (a, n) => ((a % n) + n) % n;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c;
  do { c = Array.from({ length: 4 }, () => A[Math.random() * A.length | 0]).join(''); } while (rooms.has(c));
  return c;
}
// قدرات الأونو (خيار بالغرفة): أوراق خاصة تنخلط مع الكومة
const POWERS = { spy: '👀 تجسّس', steal: '🫳 سرقة', rain: '🌧️ مطر أوراق', swap: '🔄 بدّل اليد', shield: '🛡️ درع', freeze: '🧊 تجميد', gift: '🎁 هدية', bomb: '💣 قنبلة' };
const PTARGET = ['spy', 'steal', 'swap', 'freeze', 'gift'];
function buildDeck(powers) {
  const d = []; let id = 0;
  const cc = {}, add = (color, v) => { const q = color[0] + v, n = cc[q] = (cc[q] || 0) + 1; d.push(color === 'power' ? { id: id++, color, v } : { id: id++, color, v, k: q + n }); }; // k = هوية الورقة ببيتكم (beit.js)
  if (powers) for (const k in POWERS) for (let i = 0; i < 2; i++) add('power', k);
  for (const c of COLORS) {
    add(c, '0');
    for (let i = 0; i < 2; i++) { for (let n = 1; n <= 9; n++) add(c, String(n)); add(c, 'skip'); add(c, 'reverse'); add(c, 'draw2'); }
  }
  for (let i = 0; i < 4; i++) { add('wild', 'wild'); add('wild', 'wild4'); }
  return shuffle(d);
}
function cname(c) {
  const v = { skip: 'منع', reverse: 'عكس', draw2: '+٢', wild: 'ملوّن', wild4: '+٤ ملوّن' }[c.v] || c.v;
  if (c.color === 'power') return POWERS[c.v] || 'قدرة';
  return c.color === 'wild' ? v : `${v} ${AR[c.color]}`;
}

// ---- الألعاب الثانية (غير أونو) ----
const H = {
  zarm: () => ZARM, keyOf: p => PTS && PTS.keyOf(p),
  log: (r, s) => log(r, s), shuffle, rxList: () => RX ? RX.list() : [], rate: (p, k, ms) => rate(p, k, ms),
  win: (r, ps) => ps.forEach(p => { p.wins = (p.wins || 0) + 1; }),
  alive: r => rooms.get(r.code) === r,
  err: (p, msg) => send(p.ws, { t: 'err', msg }), sendTo: (p, o) => p.online && send(p.ws, o), push: r => after(r),
  cast: (r, o, except) => everyone(r).forEach(q => q !== except && q.online && send(q.ws, o)),
  setTimer(r, ms, fn) {
    clearTimeout(r.timer); r.deadline = 0;
    if (!fn || !ms) return;
    r.deadline = Date.now() + ms;
    r.timer = setTimeout(() => { if (rooms.get(r.code) !== r) return; fn(); after(r); }, ms + 100);
  }
};
const GAMES = { uno: { min: 2, max: 8 } };
for (const k of ['codes', 'hive', 'liars', 'outside', 'typing', 'jackaroo', 'draw', 'flip', 'sus', 'haunt', 'mafia', 'phone', 'fib', 'bomb', 'auction', 'feud', 'flags', 'mimic', 'chess', 'jwb', 'baloot', 'cars', 'rich', 'boxing', 'brawl', 'tartayb', 'redlight', 'bwb', 'elim', 'emo', 'wrd', 'chairs', 'deal', 'qfl', 'ludo', 'bingo', 'art', 'rxg', 'hide', 'zombie', 'heist']) GAMES[k] = require('./games/' + k)(H);
const META = { heist: { bots: true }, zombie: { bots: true }, hide: { bots: true }, uno: { bots: true }, codes: { teams: true, bots: true }, hive: { teams: true, bots: true }, liars: { bots: true }, outside: { bots: true }, typing: { bots: true }, jackaroo: { teams: true, bots: true }, draw: { bots: true }, flip: { bots: true }, sus: { bots: true }, haunt: { bots: true }, mafia: { bots: true }, phone: { bots: true }, fib: { bots: true }, bomb: { bots: true }, auction: { bots: true }, feud: { teams: true, bots: true }, flags: { bots: true }, mimic: {}, chess: { bots: true }, jwb: { bots: true }, baloot: { teams: true, bots: true }, cars: { bots: true }, rich: { bots: true }, boxing: { bots: true }, brawl: { bots: true }, tartayb: { bots: true }, redlight: { bots: true }, bwb: { bots: true }, elim: { bots: true }, emo: { bots: true }, wrd: { bots: true }, chairs: { bots: true }, deal: { bots: true }, qfl: { bots: true }, ludo: { bots: true }, bingo: { bots: true }, art: {}, rxg: { bots: true } };
const AVATARS = ['😎', '🦁', '🐪', '🦅', '🐺', '🦊', '🐯', '🐼', '🦄', '🐸', '👑', '🔥', '⚡', '🌙', '🎩', '🤠'];
const cleanAv = a => AVATARS.includes(a) ? a : '';
// شكل الشخصية بالبيت المسكون: جسم، بشرة، شعر، لون الشعر، اللبس، لونين، لحية
const LOOKMAX = { b: 2, s: 4, h: 6, hc: 8, o: 7, c1: 12, c2: 12, bd: 2, mf: 4, ms: 4, me: 4, mt: 3 };
const cleanLook = l => { if (!l || typeof l !== 'object') return null; const o = {}; for (const k in LOOKMAX) { const v = +l[k]; o[k] = Number.isInteger(v) && v >= 0 && v < LOOKMAX[k] ? v : 0; } return o; };
const randLook = () => { const l = Object.fromEntries(Object.entries(LOOKMAX).map(([k, n]) => [k, Math.random() * n | 0])); l.h = 1 + (Math.random() * 5 | 0); l.hc = Math.random() * 6 | 0; return l; };
const optsView = (r, p) => ({ zdiff: r.opts.zdiff || 'normal', zcomp: r.opts.zcomp !== false, zmode: r.opts.zmode || 'waves', zwx: r.opts.zwx || '', zmap: r.opts.zmap || 'hara', zwaves: r.opts.zwaves === undefined ? 15 : r.opts.zwaves, htime: r.opts.htime || 3, hseek: r.opts.hseek || 0, stack: !!r.opts.stack, seven0: !!r.opts.seven0, jumpin: !!r.opts.jumpin, oldc: !!r.opts.oldc, drawr: r.opts.drawr || 'pass', powers: !!r.opts.powers, turn: r.opts.turn || 15, lock: !!r.opts.lock, pub: !!r.opts.pub, hasPass: !!r.opts.pass, pass: r.host === p.id ? (r.opts.pass || '') : null, target: r.opts.target || 5, imps: r.opts.imps || 1, doctor: !!r.opts.doctor, map: r.opts.map || 'ship', nwords: r.opts.words ? r.opts.words.length : 0, wordsText: r.host === p.id ? (r.opts.wordsText || '') : '', mcount: r.opts.mcount || 0, dayT: r.opts.dayT || 90, reveal: r.opts.reveal !== false, mroles: Object.assign({ doc: 1, det: 1, sniper: 1, god: 1, jester: 1, mayor: 1 }, r.opts.mroles), blives: r.opts.blives || 3, bdiff: r.opts.bdiff || 'mid', bmode: r.opts.bmode || 'syl', frounds: r.opts.frounds || 7, psteps: r.opts.psteps || 0, pdraw: r.opts.pdraw || 90, aitems: r.opts.aitems || 8, drounds: r.opts.drounds || 4, fcount: r.opts.fcount || 10, fmode: r.opts.fmode || 'flags', fdiff: r.opts.fdiff || 'easy', mrounds: r.opts.mrounds || 5, mpack: r.opts.mpack || 'all', ctime: r.opts.ctime || 'none', clevel: r.opts.clevel || 'mid', ccolor: r.opts.ccolor || 'rand' , jrounds: r.opts.jrounds || 7, jtime: r.opts.jtime || 30, jn: r.opts.jn || 3, krounds: r.opts.krounds || 3, ktime: r.opts.ktime || 75, mlim: r.opts.mlim == null ? 25 : r.opts.mlim, bwins: r.opts.bwins || 2, fwins: r.opts.fwins || 2, trounds: r.opts.trounds || 10, ttime: r.opts.ttime || 30, rtime: r.opts.rtime || 60, brounds: r.opts.brounds || 5, btime: r.opts.btime || 90, elives: r.opts.elives || 1, etime: r.opts.etime || 15, erounds: r.opts.erounds || 8, emtime: r.opts.emtime || 45, dsets: r.opts.dsets || 3, dtime: r.opts.dtime || 60, dxbld: r.opts.dxbld || 0, dxbig: r.opts.dxbig || 0, qrounds: r.opts.qrounds || 5, qtime: r.opts.qtime || 30, ltime: r.opts.ltime || 20, bspeed: r.opts.bspeed || 5, bgoal: r.opts.bgoal || 'line', bskin: r.opts.bskin || 'diw', atheme: r.opts.atheme || '', atime: r.opts.atime || 0, ajmode: r.opts.ajmode || 'all', ajudges: r.opts.ajudges || [], acollab: !!r.opts.acollab, amode: r.opts.amode || '', apass: r.opts.apass || 60, tour: !!r.opts.tour, blvl: r.opts.blvl || 'mid', xrounds: r.opts.xrounds || 10, xtime: r.opts.xtime || 20, xmode: r.opts.xmode || 'pick' });
const maxOf = r => GAMES[r.game].max;

const newRoom = (code, game = 'uno') => ({ code, game, g: null, opts: {}, owed: 0, botT: null, phase: 'lobby', players: [], host: null, deck: [], discard: [], color: null, dir: 1, turn: 0, pending: null, catchable: null, log: [], winner: null, chat: [], teams: false, score: [0, 0], winTeam: null, specs: [], recorded: false, banned: new Set(), turnSeq: 0, armed: -1, timer: null, deadline: 0, created: Date.now(), teamOnly: false });
const cur = r => r.players[r.turn];
const log = (r, s) => { r.log.push(s); if (r.log.length > 30) r.log.shift(); };

function canPlay(r, p, c) {
  if (r.pending !== null && c.id !== r.pending) return false;
  const top = r.discard[r.discard.length - 1];
  if (c.color === 'power') return c.v !== 'shield' && r.owed === 0;
  if (r.owed > 0) return top.v === 'draw2' ? (c.v === 'draw2' || c.v === 'wild4') : c.v === 'wild4'; // تراكم السحب
  if (c.v === 'wild4') return !p.hand.some(x => x.color === r.color); // الرسمي: ما تلعبها إلا ما عندك لون الطاولة
  if (c.v === 'wild') return true;
  return c.color === r.color || c.v === top.v;
}
function drawCards(r, p, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!r.deck.length) {
      const top = r.discard.pop();
      r.deck = shuffle(r.discard.concat(r.pdisc || [])); r.discard = [top]; r.pdisc = [];
    }
    if (!r.deck.length) break;
    const c = r.deck.pop(); p.hand.push(c); out.push(c);
  }
  if (p.hand.length > 1) p.uno = false;
  return out;
}
function advance(r, steps) {
  r.turn = mod(r.turn + r.dir * steps, r.players.length);
  // التجميد: اللاعب المجمّد يفوّت دوره
  for (let k = 0; k < r.players.length && r.frozen && r.frozen[cur(r).id] > 0; k++) {
    const f = cur(r); r.frozen[f.id]--; log(r, `🧊 ${f.name} مجمّد ويفوّت دوره`);
    r.turn = mod(r.turn + r.dir, r.players.length);
  }
  r.pending = null; r.turnSeq++;
}
const shieldOf = p => p.hand.find(c => c.color === 'power' && c.v === 'shield');
function usePower(r, p, card, targetId) {
  const others = r.players.filter(q => q !== p);
  let t = others.find(q => q.id === targetId);
  if (!t && PTARGET.includes(card.v)) {
    // بدون هدف (بوت أو مهلة): نختار المنطقي
    const by = f => others.slice().sort(f)[0];
    t = card.v === 'swap' ? by((a, b) => a.hand.length - b.hand.length) : card.v === 'steal' ? by((a, b) => b.hand.length - a.hand.length) : card.v === 'freeze' ? r.players[mod(r.turn + r.dir, r.players.length)] : others[Math.random() * others.length | 0];
  }
  const nm = POWERS[card.v];
  switch (card.v) {
    case 'spy': send(p.ws, { t: 'peek', name: t.name, id: t.id, hand: t.hand, ms: 5000 }); log(r, `${nm}: ${p.name} يتجسّس على أوراق ${t.name}`); break;
    case 'steal': { if (!t.hand.length) { log(r, `${nm}: ${t.name} ما عنده شي ينسرق`); break; } const c = t.hand.splice(Math.random() * t.hand.length | 0, 1)[0]; p.hand.push(c); send(p.ws, { t: 'pfx', k: 'got', card: c }); log(r, `${nm}: ${p.name} سرق ورقة من ${t.name}`); break; }
    case 'rain': others.forEach(q => drawCards(r, q, 2)); log(r, `${nm}: كل الباقين سحبوا ٢!`); break;
    case 'bomb': others.forEach(q => drawCards(r, q, 1)); log(r, `${nm}: انفجرت! الكل سحب ورقة`); break;
    case 'swap': { const h = p.hand; p.hand = t.hand; t.hand = h; p.uno = t.uno = false; log(r, `${nm}: ${p.name} بدّل أوراقه مع ${t.name}`); break; }
    case 'freeze': r.frozen = r.frozen || {}; r.frozen[t.id] = (r.frozen[t.id] || 0) + 2; log(r, `${nm}: ${t.name} بيفوّت دورين`); break;
    case 'gift': { let n = 0; for (; n < 2 && p.hand.length; n++) t.hand.push(p.hand.splice(Math.random() * p.hand.length | 0, 1)[0]); t.uno = false; log(r, `${nm}: ${p.name} أهدى ${t.name} ${n === 2 ? 'ورقتين' : 'ورقة'} 🎁`); break; }
  }
  cast(r, { t: 'pfx', k: card.v, from: p.id, to: t ? t.id : null });
  // أي أحد صار عنده ورقة وحدة بسبب القدرة ولا قال أونو ينمسك
  r.players.forEach(q => { if (q.hand.length > 1) q.uno = false; });
}
function winIfEmpty(r, p) {
  if (p.hand.length) return false;
  r.phase = 'over'; r.winner = p.name;
  if (r.teams) { r.winTeam = r.players.indexOf(p) % 2; r.score[r.winTeam]++; }
  log(r, `${p.name} خلّص أوراقه`); { const c = r.discard[r.discard.length - 1]; if (c && c.k) bev(r, 'win', { c: c.k, by: p.name }); }
  recordGame(r, p);
  return true;
}

// وضع الفرق يحتاج عدد زوجي ٤ أو أكثر، والفريق = رقم المقعد زوجي/فردي (يتناوبون بالجلوس)
function fixTeams(r) { if (r.game !== 'uno') { r.teams = !!META[r.game].teams; return; } if (r.teams && !(r.players.length >= 4 && r.players.length % 2 === 0)) r.teams = false; }

function start(r) {
  fixTeams(r);
  r.deck = buildDeck(!!r.opts.powers); r.discard = []; r.pdisc = []; r.frozen = {}; r.dir = 1; r.pending = null; r.catchable = null; r.winner = null; r.winTeam = null; r.log = []; r.recorded = false; r.owed = 0;
  r.players.forEach(p => { p.hand = []; p.uno = false; });
  for (let i = 0; i < 7; i++) r.players.forEach(p => p.hand.push(r.deck.pop()));
  let c;
  while (true) { c = r.deck.pop(); if (/^\d$/.test(c.v) && c.color !== 'power') break; r.deck.unshift(c); }
  r.discard.push(c); r.color = c.color;
  r.turn = Math.random() * r.players.length | 0;
  r.phase = 'play'; r.turnSeq++;
  if (BEIT) try { BEIT.start(r, after); } catch (e) { console.error('beit', e); }
  log(r, 'بدأت اللعبة');
}

// عدد مرات الفوز يُحسب للجلسة فقط: لو اللاعب طلع من الغرفة يروح عدّه
function recordGame(r, w) {
  if (r.recorded) return; r.recorded = true;
  const wt = r.teams ? r.players.indexOf(w) % 2 : null;
  const isWin = (q, i) => r.teams ? i % 2 === wt : q === w;
  r.players.forEach((q, i) => { if (isWin(q, i)) q.wins = (q.wins || 0) + 1; });
}

const jumpOk = (r, p, c) => { const top = r.discard[r.discard.length - 1]; return !!(r.opts.jumpin && top && cur(r) !== p && r.owed === 0 && r.pending === null && c.color !== 'wild' && c.color !== 'power' && c.color === top.color && c.v === top.v); };
function play(r, p, id, color, target) {
  if (r.phase !== 'play') return;
  if (cur(r) !== p) { const jc = p.hand.find(c => c.id === id); if (!jc || !jumpOk(r, p, jc)) return; r.turn = r.players.indexOf(p); log(r, `⚡ ${p.name} قفز بورقة مثلها!`); bev(r, 'jump', { c: jc.k, by: p.name }); cast(r, { t: 'pfx', k: 'jump', from: p.id }); }
  const card = p.hand.find(c => c.id === id);
  if (!card || !canPlay(r, p, card)) return;
  if (card.color === 'power') {
    p.hand.splice(p.hand.indexOf(card), 1); (r.pdisc = r.pdisc || []).push(card); r.pending = null; r.catchable = null;
    usePower(r, p, card, target);
    if (winIfEmpty(r, p)) return;
    // ممكن الهدية/السرقة/التبديل تخلّي أحد ثاني بدون أوراق
    const z = r.players.find(q => !q.hand.length); if (z && winIfEmpty(r, z)) return;
    if (p.hand.length === 1 && !p.uno) r.catchable = p.id;
    advance(r, 1); return;
  }
  if (card.color === 'wild' && !COLORS.includes(color)) return;
  p.hand.splice(p.hand.indexOf(card), 1);
  r.discard.push(card); r.pending = null; r.catchable = null;
  r.color = card.color === 'wild' ? color : card.color;
  log(r, `${p.name} لعب ${cname(card)}${card.color === 'wild' ? ' واختار ' + AR[color] : ''}`);

  const n = r.players.length;
  let steps = 1;
  if (card.v === 'reverse') { r.dir *= -1; if (n === 2) steps = 2; } // مع لاعبين العكس يعمل مثل المنع
  if (card.v === 'skip') { steps = 2; log(r, `${r.players[mod(r.turn + r.dir, n)].name} انمنع`); }
  if ((card.v === 'draw2' || card.v === 'wild4') && r.opts.stack) {
    r.owed += card.v === 'draw2' ? 2 : 4; r.owedBy = p.id;
    log(r, `السحب صار ${r.owed}، ورّد عليه بنفس النوع أو اسحب`);
  } else if (card.v === 'draw2' || card.v === 'wild4') {
    const v = r.players[mod(r.turn + r.dir, n)];
    const k = card.v === 'draw2' ? 2 : 4;
    const sh = shieldOf(v);
    if (sh) { v.hand.splice(v.hand.indexOf(sh), 1); (r.pdisc = r.pdisc || []).push(sh); drawCards(r, p, k); log(r, `🛡️ ${v.name} عنده درع! الـ +${k} رجعت على ${p.name}`); cast(r, { t: 'pfx', k: 'shield', from: v.id, to: p.id }); steps = 1; }
    else { if (v.hand.length === 1) bev(r, 'one', { c: card.k, by: p.name, to: v.name, n: k }); drawCards(r, v, k); steps = 2; log(r, `${v.name} سحب ${k} وانمنع`); }
  }
  if (winIfEmpty(r, p)) return;
  if (r.opts.seven0 && card.v === '7') { // ٧: تبدّل أوراقك مع اللي تختاره (أو اللي عنده أقل)
    const others = r.players.filter(q => q !== p); let t = others.find(q => q.id === target); if (!t) t = others.slice().sort((a, b) => a.hand.length - b.hand.length)[0];
    if (t) { const h = p.hand; p.hand = t.hand; t.hand = h; p.uno = t.uno = false; log(r, `🔄 ${p.name} بدّل أوراقه مع ${t.name}`); cast(r, { t: 'pfx', k: 'swap', from: p.id, to: t.id }); }
  } else if (r.opts.seven0 && card.v === '0') { // ٠: الكل يمرر أوراقه للي بعده
    const hs = r.players.map(q => q.hand), n2 = r.players.length; r.players.forEach((q, i) => { q.hand = hs[mod(i - r.dir, n2)]; q.uno = false; }); log(r, '🔁 الكل مرّر أوراقه للي بعده'); cast(r, { t: 'pfx', k: 'swap', from: p.id });
  }
  if (p.hand.length === 1 && !p.uno) r.catchable = p.id;
  advance(r, steps);
}
function draw(r, p) {
  if (r.phase !== 'play' || cur(r) !== p || r.pending !== null) return;
  r.catchable = null;
  if (r.owed > 0 && shieldOf(p)) { const k = r.owed, sh = shieldOf(p), a = r.players.find(q => q.id === r.owedBy) || p; r.owed = 0; p.hand.splice(p.hand.indexOf(sh), 1); (r.pdisc = r.pdisc || []).push(sh); if (a !== p) drawCards(r, a, k); log(r, `🛡️ ${p.name} عنده درع! الـ ${k} رجعت على ${a.name}`); cast(r, { t: 'pfx', k: 'shield', from: p.id, to: a.id }); advance(r, 1); return; }
  if (r.owed > 0) { const k = r.owed; r.owed = 0; { const a = r.players.find(q => q.id === r.owedBy), c = (r.discard[r.discard.length - 1] || {}).k; if (a && a !== p && p.hand.length === 1) bev(r, 'one', { c, by: a.name, to: p.name, n: k }); bev(r, 'owed', { c, to: p.name, n: k }); } drawCards(r, p, k); log(r, `${p.name} سحب ${k} وانمنع`); advance(r, 1); return; }
  const dr = r.opts.drawr || 'pass';
  if (dr !== 'pass') { // تقدر تلعب المسحوبة، أو (لين تلقى) تسحب لين تطلع لك ورقة تنفع
    let got = null, n = 0; do { const [c] = drawCards(r, p, 1); if (!c) break; n++; if (canPlay(r, p, c)) got = c; } while (!got && dr === 'until' && n < 15);
    log(r, `${p.name} سحب ${n > 1 ? n + ' أوراق' : 'ورقة'}`);
    if (got) { r.pending = got.id; return; }
    advance(r, 1); return;
  }
  drawCards(r, p, 1);
  log(r, `${p.name} سحب ورقة`);
  advance(r, 1); // قاعدتنا: الورقة المسحوبة ما تنلعب والدور يروح
}
function pass(r, p) {
  if (r.phase !== 'play' || cur(r) !== p || r.pending === null) return;
  advance(r, 1);
}
function uno(r, p) {
  if (r.phase !== 'play' || p.hand.length > 2) return;
  p.uno = true;
  if (r.catchable === p.id) r.catchable = null;
  log(r, `${p.name}: أونو!`);
}
function catchUno(r, p) {
  if (r.phase !== 'play' || !r.catchable || r.catchable === p.id) return;
  const v = r.players.find(q => q.id === r.catchable);
  r.catchable = null;
  if (!v) return;
  bev(r, 'catch', { by: p.name, to: v.name }); drawCards(r, v, 2);
  log(r, `${p.name} مسك ${v.name} ما قال أونو، وسحب ٢`);
}

// تصويت المتفرجين: العدد لكل لاعب + صوتي أنا
function votesView(r, p) {
  if (!r.votes || r.phase === 'lobby') return null;
  const c = {}; r.specs.forEach(s => { const v = r.votes.get(s.id); if (v && r.players.some(q => q.id === v)) c[v] = (c[v] || 0) + 1; });
  return { c, me: r.votes.get(p.id) || null };
}
function view(r, p) {
  if (r.game !== 'uno') {
    return {
      t: 'state', game: r.game, min: GAMES[r.game].min, max: maxOf(r), code: r.code, phase: r.phase, me: p.id, spec: !!p.spec, specs: r.specs.map(s => ({ id: s.id, name: s.name })), vt: votesView(r, p), boss: !!p.boss, ab: !!p.artBot, live: STREAM ? STREAM.roomView(r, p) : null,
      players: r.players.map((q, i) => ({ id: q.id, name: q.name, n: q.hand ? q.hand.length : 0, on: q.online, h: q.id === r.host, tm: r.phase === 'lobby' ? i % 2 : q.team, w: q.wins || 0, av: q.av || '', pic: q.dcA || '', bot: !!q.bot, st: !!q.st, lk: q.look || null, wv: q.wav || null, cs: PTS.look(q) })),
      opts: optsView(r, p), teams: !!META[r.game].teams, score: r.score, winTeam: r.winTeam, hand: [], top: null, color: null, dir: 1, turn: null, deck: 0,
      left: r.phase === 'play' && r.deadline ? Math.max(0, r.deadline - Date.now()) : 0, ok: [], pending: null, catch: null,
      log: r.log.slice(-4), winner: r.winner, g: r.phase === 'lobby' ? null : GAMES[r.game].view(r, p), tour: tourView(r), tourOk: tourOk(r.game), night: NIGHT ? NIGHT.view(r) : null
    };
  }
  const c = r.phase === 'lobby' ? null : cur(r);
  const mine = !!c && c.id === p.id && r.phase === 'play';
  return {
    t: 'state', game: 'uno', min: GAMES.uno.min, max: GAMES.uno.max, code: r.code, phase: r.phase, me: p.id, spec: !!p.spec, boss: !!p.boss, live: STREAM ? STREAM.roomView(r, p) : null, specs: r.specs.map(s => ({ id: s.id, name: s.name })), vt: votesView(r, p),
    players: r.players.map((q, i) => ({ id: q.id, name: q.name, n: q.hand.length, bk: r.opts.oldc && q !== p && r.phase === 'play' ? q.hand.slice(0, 8).map(c => c.m || 0) : undefined, on: q.online, h: q.id === r.host, tm: r.teams ? i % 2 : null, w: q.wins || 0, av: q.av || '', pic: q.dcA || '', bot: !!q.bot, st: !!q.st, u: !!q.uno, cs: PTS.look(q) })),
    teams: r.teams, score: r.score, winTeam: r.winTeam, tour: tourView(r), tourOk: tourOk('uno'),
    hand: p.hand, top: r.discard[r.discard.length - 1] || null, color: r.color, dir: r.dir, btm: r.phase === 'lobby' ? undefined : r.btM || undefined, bkd: r.opts.oldc && r.phase === 'play' && r.deck.length ? r.deck[r.deck.length - 1].m : undefined,
    turn: c ? c.id : null, deck: r.deck.length, left: r.phase === 'play' ? Math.max(0, r.deadline - Date.now()) : 0,
    ok: mine ? p.hand.filter(x => canPlay(r, p, x)).map(x => x.id) : [],
    jin: !mine && r.phase === 'play' && r.opts.jumpin && !p.spec ? p.hand.filter(x => jumpOk(r, p, x)).map(x => x.id) : [],
    pending: mine ? r.pending : null,
    mates: (r.teams && r.phase === 'play' && !p.spec) ? Object.fromEntries(r.players.filter((q, i) => q !== p && i % 2 === r.players.indexOf(p) % 2).map(q => [q.id, q.hand])) : null,
    catch: r.catchable, log: r.log.slice(-4), winner: r.winner, owed: r.owed, opts: optsView(r, p), night: NIGHT ? NIGHT.view(r) : null
  };
}
function send(ws, o) { if (!ws || ws.readyState !== 1) return; const s = JSON.stringify(o); if (!STORE.inTx()) return ws.send(s); STORE.after(() => { if (ws.readyState === 1) ws.send(s); }); } // من داخل عملية: ما توصل إلا بعد ما ينحفظ اللي تغيّر
const everyone = r => r.players.concat(r.specs);
const reHost = r => { const h = r.players.find(q => !q.bot); if (h) r.host = h.id; return !!h; };
function cast(r, o) { everyone(r).forEach(p => p.online && send(p.ws, o)); }
const rate = (p, k, ms) => { const n = Date.now(); if (p['_' + k] && n - p['_' + k] < ms) return false; p['_' + k] = n; return true; };
// تغيير اللعبة (من المضيف، أو من العجلة والتصويت)
function setGame(r, g, ws) {
  if (r.phase !== 'lobby' || !GAMES[g] || g === r.game) return false;
  if (r.players.length > GAMES[g].max) { if (ws) send(ws, { t: 'err', msg: 'عدد اللاعبين أكثر من المسموح لهذه اللعبة' }); return false; }
  r.game = g; r.teams = false; r.score = [0, 0]; r.g = null; r.tour = null;
  r.opts = { lock: r.opts.lock, pass: r.opts.pass, pub: r.opts.pub };
  if (!META[r.game].bots) r.players = r.players.filter(q => !q.bot);
  fixTeams(r); return true;
}
function broadcast(r) { if (STORE.inTx()) return STORE.after(() => broadcast(r)); everyone(r).forEach(p => p.online && send(p.ws, view(r, p))); }

// لو دور لاعب انقطع نتصرف عنه بعد ثانيتين عشان اللعبة ما توقف
// مهلة الدور: لو انتهت الثواني يسحب السيرفر عن اللاعب (وإذا الورقة تنفع يمرّر)
function armTurn(r) {
  clearTimeout(r.timer);
  if (r.phase !== 'play') return;
  const ms = r.opts.turn ? r.opts.turn * 1000 : TURN_MS;
  r.deadline = Date.now() + ms;
  const seq = r.turnSeq;
  r.timer = setTimeout(() => {
    if (r.phase !== 'play' || r.turnSeq !== seq) return;
    const p = cur(r);
    log(r, `${p.name} تأخر، انسحبت له ورقة`);
    draw(r, p);
    if (r.phase === 'play' && cur(r) === p && r.pending !== null) pass(r, p);
    after(r);
  }, ms + 150);
}

// لاعب يطلع (أو ينطرد) أثناء اللعب: أوراقه ترجع للكومة والدور يتعدّل
// طرد لاعب (من المضيف أو من لوحة التيم)
function kickPlayer(r, id) {
  const sp = r.specs.find(q => q.id === id);
  const t = sp || r.players.find(q => q.id === id);
  if (!t) return;
  if (t.dev) r.banned.add('dev:' + t.dev); // نحظر الجهاز مو الـIP (بيت واحد أو شبكة جوال وحدة فيها ناس كثير)
  if (t.uid) r.banned.add('uid:' + t.uid);
  if (t.ws) { const tw = t.ws; tw.ctx = null; send(tw, { t: 'kicked' }); }
  if (sp) { r.specs = r.specs.filter(q => q !== sp); return after(r); }
  if (r.phase === 'lobby') return removePlayer(r, t);
  leaveGame(r, t); after(r);
}
function closeRoom(r) {
  clearTimeout(r.timer); clearTimeout(r.botT); rooms.delete(r.code);
  const g = r.g; if (g && typeof g === 'object') { try { (Array.isArray(g.bt) ? g.bt : []).forEach(clearTimeout); clearInterval(g.iv); clearTimeout(g.hintT); clearTimeout(g.tradeT); } catch {} }
  r.specs.forEach(s => { if (s.ws) { const w = s.ws; w.ctx = null; send(w, { t: 'left' }); } });
  r.specs = [];
}
// مقاعد فاضية في اللوبي: المتفرجين ينتقلون لاعبين
function fill(r) {
  if (r.phase !== 'lobby') return;
  while (r.players.length < maxOf(r)) {
    const s = r.specs.find(q => !(q.wo && r.game === 'art')); if (!s) break; // اللي اختار يتفرّج بالمرسم (حكم) يبقى متفرّج
    r.specs = r.specs.filter(q => q !== s); s.spec = false;
    r.players.push(s); if (!r.host) r.host = s.id;
  }
}

function leaveOther(r, p) {
  const idx = r.players.indexOf(p); if (idx < 0) return;
  if (r.phase === 'play' && !p.bot) try { if (STAFF) STAFF.onQuit(r); } catch {}
  p._idx = idx; p.hand = [];
  r.players.splice(idx, 1);
  if (!r.players.some(q => !q.bot)) return closeRoom(r);
  if (r.host === p.id) reHost(r);
  if (r.phase !== 'play') return;
  log(r, `${p.name} طلع من اللعبة`);
  const G = GAMES[r.game]; if (G.leave) G.leave(r, p);
  if (r.phase === 'play' && r.players.length < G.min) { r.phase = 'over'; r.winner = r.winner || 'انتهت اللعبة'; clearTimeout(r.timer); r.deadline = 0; }
}
// ===== البطولة الإقصائية =====
// الأونر يفعّل «بطولة» باللوبي، ونسوي جدول مباريات (اثنين ضد بعض). كل مباراة: اللاعبين الباقين يصيرون متفرجين (p.tb)
// وبعد ما تخلص يرجع الكل للوبي، الفايز يتأهل، وآخر واحد يفوز بشارة «بطل البطولة» وإطار البطل.
const TOUR_NO = ['heist', 'zombie', 'hide', 'art', 'draw', 'phone', 'mimic', 'haunt', 'sus', 'mafia', 'codes', 'outside', 'fib', 'feud', 'hive', 'baloot', 'jackaroo'];
const tourOk = g => GAMES[g] && GAMES[g].min <= 2 && !(META[g] && META[g].teams) && !TOUR_NO.includes(g);
function tourMake(r) {
  const ids = shuffle(r.players.map(q => q.id)); let n = 1; while (n < ids.length) n *= 2;
  const seeds = ids.concat(Array(n - ids.length).fill(null)), m = [];
  for (let i = 0; i < n / 2; i++) m.push({ a: seeds[i], b: seeds[n - 1 - i], w: null }); // الفراغات تتوزع على أول ناس
  r.tour = { g: r.game, rounds: [m], names: Object.fromEntries(r.players.map(q => [q.id, q.name])), champ: null, cur: null };
  tourAdvance(r);
}
const tourHere = (r, id) => id && r.players.some(q => q.id === id);
function tourAdvance(r) { // يحل الفراغات والغايبين، ويجهّز المباراة الجاية
  const T = r.tour;
  for (;;) {
    const R = T.rounds[T.rounds.length - 1];
    R.forEach(x => { if (x.w) return; const ha = tourHere(r, x.a), hb = tourHere(r, x.b); if (!ha && !hb) x.w = x.a || x.b || 'none'; else if (!hb) x.w = x.a; else if (!ha) x.w = x.b; });
    const open = R.findIndex(x => !x.w);
    if (open >= 0) { T.cur = [T.rounds.length - 1, open]; return; }
    const ws = R.map(x => x.w).filter(w => w && w !== 'none');
    if (ws.length <= 1) { T.cur = null; T.champ = ws[0] || null; const c = r.players.find(q => q.id === T.champ); if (c) { PTS.champion(c); try { if (STREAM) STREAM.champ(r, c); } catch (e) { console.error('live champ', e); } r.log.push(`🏆 ${c.name} بطل البطولة!`); cast(r, { t: 'tourchamp', name: c.name }); } return; }
    const nx = []; for (let i = 0; i < ws.length; i += 2) nx.push({ a: ws[i], b: ws[i + 1] || null, w: null }); T.rounds.push(nx);
  }
}
function tourStart(r) { // نبدأ مباراة البطولة: الباقين على الدكة
  const T = r.tour, [ri, mi] = T.cur, M = T.rounds[ri][mi];
  r.tourAll = r.players.slice(); r.tourBase = {};
  const play = r.players.filter(q => q.id === M.a || q.id === M.b), bench = r.players.filter(q => !play.includes(q));
  bench.forEach(q => { q.spec = true; q.tb = true; r.specs.push(q); });
  r.players = play; play.forEach(q => { r.tourBase[q.id] = q.wins || 0; });
}
function backLobby(r) { // يوقف الجولة ويرجّع الغرفة للوبي بدون نقاط
  if (r.phase !== 'play') return;
  if (r.tourAll) { clearTimeout(r.botT); r.botT = null; tourBack(r); return after(r); }
  clearTimeout(r.timer); clearTimeout(r.botT); r.botT = null; if (r.g && r.g.hintT) clearTimeout(r.g.hintT);
  r.players = r.players.filter(q => q.online || q.bot); r.players.forEach(q => { q.hand = []; q.uno = false; });
  r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; r.owed = 0; r.pending = null; r.catchable = null; r.deadline = 0;
  after(r);
}
function tourBack(r) { // خلصت المباراة: نسجل الفايز ونرجّع الكل للوبي
  const T = r.tour; if (!r.tourAll) return; clearTimeout(r.tourT); r.tourT = null;
  if (T && T.cur && r.phase === 'over') { const M = T.rounds[T.cur[0]][T.cur[1]], pa = r.players.find(q => q.id === M.a), pb = r.players.find(q => q.id === M.b);
    const da = pa ? (pa.wins || 0) - r.tourBase[M.a] : -1, db = pb ? (pb.wins || 0) - r.tourBase[M.b] : -1;
    if (da > db) M.w = M.a; else if (db > da) M.w = M.b; } // تعادل: تنعاد المباراة
  const live = new Set(r.players.concat(r.specs)); r.players = r.tourAll.filter(q => live.has(q) && (q.online || q.bot));
  r.specs = r.specs.filter(q => !q.tb); r.players.forEach(q => { q.spec = false; q.tb = false; q.hand = []; q.uno = false; });
  r.tourAll = null; r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; clearTimeout(r.timer); r.deadline = 0;
  if (T) tourAdvance(r);
}
function tourView(r) { const T = r.tour; if (!T) return null; const nm = id => id ? (T.names[id] || '؟') : null; return { rounds: T.rounds.map(R => R.map(x => ({ a: nm(x.a), b: nm(x.b), w: x.w === x.a ? 'a' : x.w === x.b && x.w ? 'b' : null }))), cur: T.cur, champ: nm(T.champ), live: !!r.tourAll }; }
function startGame(r) {
  if (r.opts.tour && tourOk(r.game) && r.phase === 'lobby') { if (!r.tour || r.tour.champ || r.tour.g !== r.game) tourMake(r); if (!r.tour.cur) return after(r); tourStart(r); }
  statStart(r); PTS.start(r); r.votes = new Map(); r.svSid = null;
  if (NIGHT) NIGHT.onStart(r);
  if (CHAL && r.chal) CHAL.onStart(r);
  if (r.game === 'uno') return start(r);
  fixTeams(r); r.log = []; r.recorded = false; GAMES[r.game].start(r);
}
const statStart = r => { try { if (STAFF) STAFF.onStart(r); } catch (e) { console.error('stats', e); } };

function leaveGame(r, p) {
  if (r.game !== 'uno') return leaveOther(r, p);
  if (r.phase === 'play' && !p.bot) try { if (STAFF) STAFF.onQuit(r); } catch {}
  const idx = r.players.indexOf(p);
  if (idx < 0) return;
  const wasTurn = r.phase === 'play' && r.turn === idx;
  r.deck.unshift(...p.hand); p.hand = [];
  r.players.splice(idx, 1);
  if (!r.players.some(q => !q.bot)) return closeRoom(r);
  if (r.host === p.id) reHost(r);
  if (r.catchable === p.id) r.catchable = null;
  if (r.phase !== 'play') return;
  log(r, `${p.name} طلع من اللعبة`);
  if (r.teams) { r.teams = false; log(r, 'انلغى وضع الفرق'); }
  if (r.players.length < 2) { r.phase = 'over'; r.winner = r.players[0].name; r.winTeam = null; log(r, `${r.winner} فاز، الباقين طلعوا`); return; }
  const n = r.players.length;
  if (idx < r.turn) r.turn--;
  else if (wasTurn) { r.turn = r.dir === 1 ? idx % n : mod(idx - 1, n); r.pending = null; r.turnSeq++; }
  r.turn = mod(r.turn, n);
}

// ---- البوتات ----
const rnd = n => Math.random() * n | 0;
// أسماء البوتات (تبقى مكتوب قبلها «بوت» عشان الكل يعرف إنه بوت)
const BOTN = ['بشرى', 'مازن', 'أفراح', 'سلمان', 'عبدالرحمن', 'حميد', 'علي','SQ']; // أسماء فريق ترتيب
// إعلانات البطولة بروم الديسكورد: حط رابط الويبهوك بـ DISCORD_WEBHOOK بإعدادات Render (من إعدادات الروم ← Integrations ← Webhooks)
let dcLast = 0, dcPrev = '';
function dcHook(text) {
  const url = String(process.env.DISCORD_WEBHOOK || '').trim(); if (!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(url) || !text || text === dcPrev || Date.now() - dcLast < 15000) return;
  dcLast = Date.now(); dcPrev = text; const site = process.env.SITE_URL || 'https://tarteeb-games.onrender.com';
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'عالم ترتيب', content: `${text}\n${site}`, allowed_mentions: { parse: [] } }) }).catch(e => console.error('discord hook', e.message));
}
// البوت يكتب بالشات مثل أي لاعب
function botSay(r, b, text) { if (!b || rooms.get(r.code) !== r) return; const msg = { from: b.id, name: b.name, text }; r.chat.push(msg); if (r.chat.length > 30) r.chat.shift(); cast(r, { t: 'chat', ...msg }); }
const OUT_ANS = ['إيه أحبه 😄', 'يعتمد على المزاج', 'مرة بالأسبوع تقريباً', 'لا والله ما أحبه', 'كل يوم تقريباً!', 'أكيد، مع الربع', 'حسب الوقت', 'آخر مرة كانت من زمان', 'إيه بس مو كثير', 'هههه سؤال صعب', 'أحس عادي', 'أحياناً'];
const OUT_SUS = n => [`أشك في ${n} 🤨`, `${n} جوابه غريب`, `أحس إنه ${n}`, `${n} مرتبك شوي 👀`][rnd(4)];
function botAction(r) {
  const bots = r.players.filter(q => q.bot);
  if (!bots.length || r.phase !== 'play') return null;
  if (r.game === 'uno') {
    const p = cur(r); if (!p.bot) return null;
    return { d: 1000 + rnd(900), fn() {
      if (cur(r) !== p) return;
      if (r.pending !== null) { const c = p.hand.find(x => x.id === r.pending); return c ? botPlay(r, p, c) : pass(r, p); }
      const ok = p.hand.filter(c => canPlay(r, p, c));
      if (!ok.length) return draw(r, p);
      const lv = r.opts.blvl || 'mid';
      if (lv === 'easy') return botPlay(r, p, ok[rnd(ok.length)]); // سهل: أي ورقة تنفع
      if (lv === 'hard') { // صعب: يضرب اللي بعده لو أوراقه قليلة، ويخلي الجوكر للآخر، ويلعب من اللون اللي عنده منه أكثر
        const nx = r.players[mod(r.turn + r.dir, r.players.length)], danger = nx && nx.hand.length <= 2;
        const cnt = {}; p.hand.forEach(x => { cnt[x.color] = (cnt[x.color] || 0) + 1; });
        const sc = c => { let v = 0; const atk = ['draw2', 'wild4', 'skip', 'reverse'].includes(c.v);
          if (danger && atk) v += c.v === 'wild4' ? 60 : c.v === 'draw2' ? 50 : 40;
          if (c.color === 'wild') v -= danger ? 0 : 35; else v += (cnt[c.color] || 0) * 4;
          if (!danger && atk && c.color !== 'wild') v += 6; if (/^\d$/.test(c.v)) v += +c.v / 3; if (c.color === 'power') v += 8; return v + Math.random(); };
        return botPlay(r, p, ok.slice().sort((a, b) => sc(b) - sc(a))[0]);
      }
      const pw = ok.filter(c => c.color === 'power');
      if (pw.length && Math.random() < .45) return botPlay(r, p, pw[rnd(pw.length)]);
      const nw = ok.filter(c => c.color !== 'wild' && c.color !== 'power');
      botPlay(r, p, (nw.length ? nw : ok)[rnd((nw.length ? nw : ok).length)]);
    } };
  }
  if (r.game === 'liars') {
    const g = r.g, p = r.players.find(q => q.id === g.turn);
    if (!p || !p.bot || g.sub !== 'play') return null;
    return { d: 1500 + rnd(1800), fn() {
      if (g.turn !== p.id || g.sub !== 'play') return;
      const L = GAMES.liars, n = g.last ? g.last.cards.length : 0, prev = g.last && r.players.find(q => q.id === g.last.by);
      const must = g.last && (!p.hand.length || (prev && !prev.hand.length)), lv = r.opts.blvl || 'mid';
      const truth = p.hand.filter(c => c.t === g.table || c.t === 'J');
      if (lv === 'hard' && g.last) { // صعب: يحسب كم ورقة صادقة باقية برا يده
        const per = Math.max(6, Math.ceil(5 * r.players.filter(q => q.hand && (q.hand.length || q.id === p.id)).length / 3) + 1), left = per + 2 - truth.length - (g.seen || 0);
        if (n > left || must) return L.act(r, p, { t: 'call' });
        if (Math.random() < Math.max(0, (n - left / 3) * .35) + (g.pile > 8 ? .15 : 0)) return L.act(r, p, { t: 'call' });
        if (truth.length) return L.act(r, p, { t: 'put', ids: truth.slice(0, Math.min(truth.length, 1 + rnd(2))).map(c => c.id) });
        return L.act(r, p, { t: 'put', ids: [p.hand[rnd(p.hand.length)].id] });
      }
      if (lv === 'easy') { if (must || (g.last && Math.random() < .08)) return L.act(r, p, { t: 'call' }); return L.act(r, p, { t: 'put', ids: H.shuffle(p.hand.slice()).slice(0, 1 + rnd(Math.min(3, p.hand.length))).map(c => c.id) }); }
      if (must || (g.last && Math.random() < .12 + .2 * (n - 1) + (g.pile > 6 ? .12 : 0))) return L.act(r, p, { t: 'call' });
      const pool = truth.length ? truth : p.hand;
      const k = Math.min(pool.length, 1 + rnd(2));
      L.act(r, p, { t: 'put', ids: H.shuffle(pool.slice()).slice(0, k).map(c => c.id) });
    } };
  }
  // سبّاق الكتابة: البوتات تتسابق من داخل games/typing.js
  if (r.game === 'outside') {
    const g = r.g, words = require('./games/outside-words')[g.cat] || [], pickW = ex => { const ok = words.filter(w => w !== ex); return ok[rnd(ok.length)] || '؟'; };
    if (g.sub === 'ask') {
      const b = bots.find(q => q.id === g.asker); if (!b) return null;
      return { d: 1800 + rnd(2500), fn() { if (r.g !== g || g.sub !== 'ask' || g.asker !== b.id) return; const o = GAMES.outside.view(r, b).canAsk || []; if (o.length) GAMES.outside.act(r, b, { t: 'ask', id: o[rnd(o.length)] }); } };
    }
    if (g.sub === 'qa') {
      const b = bots.find(q => q.id === g.target); if (!b) return null;
      return { d: 2500 + rnd(2500), fn() { if (r.g === g && g.sub === 'qa' && g.target === b.id) { botSay(r, b, OUT_ANS[rnd(OUT_ANS.length)]); GAMES.outside.act(r, b, { t: 'done' }); } } };
    }
    if (g.sub === 'vote') {
      const b = bots.find(q => !g.votes[q.id]); if (!b) return null;
      // التصويت: أول بوت ياخذ وقته، والباقين ورا بعض بسرعة، ولو كل اللاعبين الحقيقيين صوّتوا نخلص على طول
      const humansVoted = r.players.filter(q => !q.bot && q.online).every(q => g.votes[q.id]);
      const anyBotVoted = bots.some(q => g.votes[q.id]);
      return { d: humansVoted ? 500 + rnd(500) : anyBotVoted ? 800 + rnd(1400) : 2000 + rnd(2500), fn() { if (r.g !== g || g.sub !== 'vote' || g.votes[b.id]) return; const o = r.players.filter(q => q.id !== b.id), t = o[rnd(o.length)]; if (Math.random() < .45) botSay(r, b, OUT_SUS(t.name)); GAMES.outside.act(r, b, { t: 'vote', id: t.id }); } };
    }
    if (g.sub === 'guess') {
      const b = bots.find(q => q.id === g.spy); if (!b) return null;
      return { d: 3000 + rnd(4000), fn() { if (r.g === g && g.sub === 'guess') GAMES.outside.act(r, b, { t: 'guess', text: g.opts[rnd(g.opts.length)] }); } };
    }
    return null;
  }
  if (r.game === 'flip') {
    const g = r.g, F = GAMES.flip;
    if (g.sub === 'chal') {
      const b = bots.find(q => q.id === g.chal.victim); if (!b) return null;
      return { d: 1500 + rnd(2000), fn() { if (r.g === g && g.sub === 'chal') GAMES.flip.act(r, b, { t: 'chal', yes: Math.random() < .2 }); } };
    }
    const b = bots.find(q => q === r.players[g.turn]); if (!b) return null;
    return { d: 1400 + rnd(2200), fn() {
      if (r.g !== g || g.sub !== 'play' || r.players[g.turn] !== b) return;
      const ok = b.hand.filter(c => F.playable(g, b, c));
      if (!ok.length) return GAMES.flip.act(r, b, { t: 'draw' });
      if (b.hand.length === 2) GAMES.flip.act(r, b, { t: 'uno' });
      const pri = c => { const v = F.face(g, c).v; return /^\d$/.test(v) ? 1 : v === 'wild' ? 0 : 3; };
      ok.sort((x, y) => pri(y) - pri(x) + (Math.random() - .5) * 2);
      const c = ok[0], f = F.face(g, c); let color;
      if (f.c === 'wild') { const cnt = {}; b.hand.forEach(x => { const xf = F.face(g, x); if (xf.c !== 'wild') cnt[xf.c] = (cnt[xf.c] || 0) + 1; }); color = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0] || F.SIDES[g.side][rnd(4)]; }
      GAMES.flip.act(r, b, { t: 'play', id: c.id, color });
    } };
  }
  if (r.game === 'jackaroo') {
    const g = r.g, p = r.players[g.turn]; if (!p || !p.bot) return null;
    return { d: 1100 + rnd(900), fn() {
      if (r.players[g.turn] !== p) return;
      const b = GAMES.jackaroo.bot(r, p); if (b) GAMES.jackaroo.move(r, p, b);
    } };
  }
  if (r.game === 'phone') { // التلفون: البوت يكتب أو يرسم أشكال بسيطة
    const g = r.g; if (!g || g.sub !== 'play') return null;
    const b = bots.find(q => !g.done[q.id]); if (!b) return null;
    return { d: (GAMES.phone.botKind(g) === 'write' ? 4000 : 9000) + rnd(5000), fn() { GAMES.phone.botMove(r, b); } };
  }
  if (r.game === 'draw') { // رسم وخمّن: البوتات يخمّنون بس (يغلطون أول، ويصيبون أكثر كل ما مر الوقت وانكشفت حروف)
    const g = r.g; if (!g || g.sub !== 'draw' || !g.word) return null;
    const d = r.players.find(q => q.id === g.order[g.turn]), wait = bots.filter(q => q !== d && !g.guessed.includes(q.id));
    if (!wait.length) return null; const b = wait[rnd(wait.length)];
    if (!g.n) return { d: 3000, fn() {} }; // ما رسم شي للحين: نرجع نشيّك بعد شوي (الرسم ما ينادي after)
    return { d: 2500 + rnd(4000), fn() {
      if (r.g !== g || g.sub !== 'draw' || g.guessed.includes(b.id)) return;
      const el = 1 - Math.max(0, r.deadline - Date.now()) / GAMES.draw.DRAW_MS, pr = .1 + el * .7 + g.shown.size * .12 + Math.min(.15, g.n / 300);
      const W = GAMES.draw.WORDS; GAMES.draw.act(r, b, { t: 'guess', text: Math.random() < pr ? g.word : W[rnd(W.length)] });
    } };
  }
  if (r.game === 'codes') { // كلمة السر: البوت القائد يعطي تلميح، والبوتات تخمّن لو فريقهم ما فيه ناس يخمّنون
    const g = r.g; if (!g) return null;
    const spy = r.players.find(q => q.id === g.spy[g.turn]);
    if (g.sub === 'clue' && spy && spy.bot) return { d: 2500 + rnd(2000), fn() { if (g.sub === 'clue' && r.g === g) GAMES.codes.act(r, spy, { t: 'clue', ...GAMES.codes.botClue(g) }); } };
    // لاعب حقيقي نايم (ما عطى تلميح أو ما خمّن دقيقتين): ما نخلي اللعبة توقف
    const ak = g.sub + g.turn + g.hist.length + ':' + g.left; if (g.afk !== ak) { g.afk = ak; g.afkAt = Date.now(); }
    const afkD = Math.max(1000, 120000 - (Date.now() - g.afkAt)), same = () => r.g === g && g.afk === ak && g.sub + g.turn + g.hist.length + ':' + g.left === ak;
    if (g.sub === 'clue' && spy) return { d: afkD, fn() { if (!same()) return; log(r, `${spy.name} طوّل، التلميح صار تلقائي`); GAMES.codes.act(r, spy, { t: 'clue', ...GAMES.codes.botClue(g) }); } };
    if (g.sub === 'guess') {
      const guessers = r.players.filter(q => q.team === g.turn && (q.id !== g.spy[g.turn] || r.players.filter(x => x.team === g.turn).length === 1));
      if (guessers.some(q => !q.bot)) { const h = guessers.find(q => !q.bot); return { d: afkD, fn() { if (!same() || g.sub !== 'guess') return; log(r, 'طوّلتوا بالتخمين، الدور انتهى'); GAMES.codes.act(r, h, { t: 'end' }); } }; } // الناس يخمّنون بنفسهم
      const b = guessers.find(q => q.bot); if (!b) return null;
      return { d: 2200 + rnd(1800), fn() { if (g.sub !== 'guess' || r.g !== g) return; const i = GAMES.codes.botPick(g); GAMES.codes.act(r, b, i < 0 ? { t: 'end' } : { t: 'guess', i }); } };
    }
    return null;
  }
  if (r.game === 'hive') {
    const g = r.g, hum = t => r.players.some(q => !q.bot && q.team === t);
    if (g.sub === 'pick' && !hum(g.turn)) {
      const b = bots.find(q => q.team === g.turn), free = g.cells.map((c, i) => c.o === null ? i : -1).filter(i => i >= 0);
      if (b && free.length) return { d: 1500, fn() { GAMES.hive.act(r, b, { t: 'pick', i: free[rnd(free.length)] }); } };
    }
    const at = g.sub === 'answer' ? g.turn : g.sub === 'steal' ? 1 - g.picker : null;
    if (at !== null && !hum(at)) {
      const b = bots.find(q => q.team === at);
      if (b && g.q) return { d: 3000 + rnd(3500), fn() { GAMES.hive.act(r, b, { t: 'answer', text: Math.random() < .45 ? g.q.a[0] : 'مدري' }); } };
    }
  }
  return null;
}
function botPlay(r, p, c) {
  if (p.hand.length === 2) uno(r, p);
  let color;
  if (c.color === 'wild') { const cnt = {}; p.hand.forEach(x => { if (x.color !== 'wild') cnt[x.color] = (cnt[x.color] || 0) + 1; }); color = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || COLORS[rnd(4)]; }
  play(r, p, c.id, color);
}
function botTurn(r) {
  if (r.phase !== 'play') return;
  const a = botAction(r); if (!a) return;
  // لو فيه حركة بوت مجدولة بس الحين صار لازم أسرع (مثلاً الكل صوّت)، نقدّمها
  if (r.botT) { if (Date.now() + a.d >= r.botAt - 300) return; clearTimeout(r.botT); }
  r.botAt = Date.now() + a.d;
  r.botT = setTimeout(() => { r.botT = null; if (rooms.get(r.code) !== r || r.phase !== 'play') return; a.fn(); after(r); }, a.d);
}

function after(r) {
  if (!r.players.length || rooms.get(r.code) !== r) return; // الغرفة انقفلت
  try { afterInner(r); } catch (e) { console.error('after() error', r.game, e); }
}
function afterInner(r) {
  if (r.live && STREAM) STREAM.changed(); // عدد اللاعبين ببنر البث
  if (r.phase === 'lobby') { fill(r); fixTeams(r); }
  if (r.phase === 'over' && r.pts && !r.pts.done) { try { if (STAFF) STAFF.onDone(r); } catch {} try { PTS.end(r); } catch (e) { console.error('points', e); } try { SITE.afterRound(r); } catch {} }
  if (NIGHT && r.night) { if (r.phase === 'play') NIGHT.tick(r); else if (r.phase === 'over') NIGHT.onOver(r); }
  if (CHAL && r.chal) CHAL.after(r);
  if (r.phase === 'over' && r.tourAll && !r.tourT) r.tourT = setTimeout(() => { if (rooms.get(r.code) === r && r.tourAll && r.phase === 'over') { tourBack(r); after(r); } }, 7000);
  if (r.game === 'uno' && r.phase === 'play' && r.armed !== r.turnSeq) { r.armed = r.turnSeq; armTurn(r); }
  else if (r.phase !== 'play') clearTimeout(r.timer);
  broadcast(r);
  botTurn(r);
  if (r.phase !== 'play' || r.game !== 'uno') return;
  const p = cur(r);
  if (!p || p.online) return;
  setTimeout(() => {
    if (r.phase !== 'play' || cur(r) !== p || p.online) return;
    draw(r, p); if (cur(r) === p && r.pending !== null) pass(r, p);
    after(r);
  }, 2000);
}

// ===== منيو المود (علي وبشرى بس، من مكان التيم): كشف اللي مخفي + غش بسيط بكم لعبة =====
// أي استخدام يحرم صاحبه من نقاط السيرفر بهالجولة (عشان الترتيب يبقى نظيف)
function modInfo(r, p) {
  const g = r.g, L = [], nm = id => { const q = r.players.find(x => x.id === id); return q ? q.name : '؟'; };
  const others = r.players.filter(q => q !== p);
  if (r.phase !== 'play') return ['ابدأ اللعبة أول'];
  try {
    switch (r.game) {
      case 'uno': others.forEach(q => L.push(`${q.name}: ${q.hand.map(cname).join('، ')}`)); L.push('الكومة الجاية: ' + r.deck.slice(-3).reverse().map(cname).join('، ')); break;
      case 'flip': { const CA = { red: 'أحمر', yellow: 'أصفر', green: 'أخضر', blue: 'أزرق', pink: 'وردي', teal: 'تركوازي', orange: 'برتقالي', purple: 'بنفسجي', wild: 'ملوّن' }, VA = { draw1: '+١', draw5: '+٥', wd2: '+٢ ملوّن', wdc: 'سحب لون', flip: 'قلب', skip: 'منع', skipall: 'منع الكل', reverse: 'عكس', wild: 'ملوّن' }, nmC = c => { const f = c[g.side]; return f.c === 'wild' ? (VA[f.v] || f.v) : `${VA[f.v] || f.v} ${CA[f.c] || f.c}`; }; others.forEach(q => L.push(`${q.name}: ${q.hand.map(nmC).join('، ')}`)); break; }
      case 'baloot': case 'jackaroo': { const cn = c => `${({ A: 'آص', K: 'شايب', Q: 'بنت', J: 'ولد' })[c.r] || c.r}${c.s}`; r.players.forEach((q, i) => { if (q === p) return; const h = r.game === 'baloot' ? g.hands[i] : g.hands[q.id]; L.push(`${q.name}: ${(h || []).map(cn).join(' ')}`); }); if (r.game === 'baloot' && g.up) L.push('المكشوفة: ' + cn(g.up)); break; }
      case 'liars': others.forEach(q => L.push(`${q.name}: ${(q.hand || []).map(c => c.t).join(' ')}${q.alive ? ` · الطلقة بعد ${Math.max(0, q.bomb - q.pulls) + 1} سحبة` : ''}`)); if (g.last) L.push(`آخر لعبة (${nm(g.last.by)}): ${g.last.cards.map(c => c.t).join(' ')}، ${g.last.cards.every(c => c.t === g.table || c.t === 'J') ? 'صادق' : 'كذّاب'}`); L.push(`طلقتك أنت بعد ${p.bomb >= 90 ? '، (محمي)' : Math.max(0, p.bomb - p.pulls) + 1} سحبة`); break;
      case 'qfl': { const QV = { swap: 'تبديل', eye: 'عين', mix: 'خلط', ss: 'شوف وبدّل', take: 'خذ', any: 'أي قدرة' }, qv = c => QV[c.v] || c.v; others.forEach(q => L.push(`${q.name}: ${(g.hands[q.id] || []).map(qv).join(' ')}`)); L.push('أوراقك: ' + (g.hands[p.id] || []).map(qv).join(' ')); break; }
      case 'qfl_old': others.forEach(q => L.push(`${q.name}: ${(g.hands[q.id] || []).map(c => c.v).join(' ')}`)); L.push('أوراقك: ' + (g.hands[p.id] || []).map(c => c.v).join(' ')); break;
      case 'hive': L.push(g.q ? `الجواب: ${g.q.a.join(' / ')}` : 'ما فيه سؤال الحين'); break;
      case 'fib': L.push(g.q ? `الصح: ${g.q.a}` : 'ما فيه سؤال الحين'); break;
      case 'feud': case 'jwb': L.push(g.q ? g.q.a.map(a => Array.isArray(a) ? `${a[0]} (${a[1]})` : a).join(' · ') : 'ما فيه سؤال الحين'); break;
      case 'flags': L.push(g.q ? `الجواب: ${g.q.opts[g.q.ok].n}${g.q.kind === 'cap' ? '، ' + (g.q.opts[g.q.ok].cap || '') : ''}` : 'ما فيه سؤال الحين'); break;
      case 'elim': L.push(g.q ? `الجواب: ${g.q.opts[g.q.ok]}` : 'ما فيه سؤال الحين'); break;
      case 'wrd': L.push(g.secret && g.secret.length ? `الكلمة: ${g.secret.join('')}` : 'ما فيه كلمة الحين'); break;
      case 'emo': L.push(g.cur ? `الجواب: ${g.cur.text}` : 'ما فيه مثل الحين'); break;
      case 'rxg': L.push(g.cur ? `الجواب: ${g.cur.it.n}` : 'ما فيه رياكشن الحين'); break;
      case 'tartayb': L.push(g.cur ? `الكلمة: ${g.cur.w}` : 'ما فيه كلمة الحين'); break;
      case 'draw': L.push(g.word ? `الكلمة: ${g.word}` : 'ما اختاروا كلمة للحين'); break;
      case 'outside': L.push(`الكلمة: ${g.word}`, `برا السالفة: ${nm(g.spy)}`); break;
      case 'auction': if (g.it) L.push(`القطعة الحين: ${g.it.name}، قيمتها الحقيقية ${g.it.v}`); g.deck.slice(g.k, g.k + 3).forEach((x, i) => L.push(`بعدها ${i + 1}: ${x.name}، ${x.v}`)); break;
      case 'mafia': Object.entries(g.P).forEach(([id, P]) => L.push(`${nm(id)}: ${P.role === 'mafia' ? 'مافيا' : P.role === 'god' ? 'الأب الروحي' : P.role === 'doc' ? 'الطبيب' : P.role === 'det' ? 'المحقق' : P.role === 'sniper' ? 'القناص' : P.role === 'mayor' ? 'العمدة' : P.role === 'jester' ? 'المهرج' : 'مواطن'}${P.alive === false ? ' (ميت)' : ''}`)); break;
      case 'sus': L.push('المندسين: ' + Object.entries(g.P).filter(([, P]) => P.imp).map(([id]) => nm(id)).join('، ')); break;
      case 'haunt': L.push('الشبح: ' + Object.entries(g.P).filter(([, P]) => P.ghost).map(([id]) => nm(id)).join('، ')); break;
      case 'codes': ['الأحمر', 'الأزرق'].forEach((t, k) => L.push(`${t}: ${g.cards.filter(c => c.k === k && !c.open).map(c => c.w).join('، ')}`)); L.push('القاتلة: ' + g.cards.filter(c => c.k === -2).map(c => c.w).join('')); break;
      case 'bomb': L.push(g.syl ? `«${g.syl}»: ${GAMES.bomb.hint(g).join('، ') || 'ما لقينا'}` : 'ما بدأ الدور'); break;
      case 'bingo': L.push('الأرقام الجاية: ' + g.bag.slice(-6).reverse().join('، ')); break;
      case 'ludo': L.push('اختار رقم النرد تحت، وبعدها ارمِ عادي'); break;
      case 'rich': L.push('اختار الرمية الجاية تحت'); break;
      case 'chess': L.push('«أفضل نقلة» يحسبها البوت الصعب'); break;
      default: L.push(MOD_ACTS[r.game] || (g && g.scores) ? 'ما فيه شي مخفي، استخدم الأزرار تحت' : 'هذي اللعبة ما فيها شي مخفي يتكشف');
    }
  } catch (e) { L.push('ما قدرنا نقرا اللعبة الحين'); }
  return L;
}
const MOD_ACTS = { uno: [['w4', '+٤ ملوّن ليدي'], ['wild', 'ملوّن ليدي'], ['drop', 'ارمِ ورقة من يدي'], ['draw4', 'خلّه يسحب ٤', 1]], liars: [['safe', 'احمني من الرصاصة'], ['shoot', 'الطلقة الجاية عليه', 1]], rich: [['dice', 'الرمية الجاية'], ['cash+', '+٥٠٠ لي'], ['cash-', '−٥٠٠ منه', 1]], ludo: [['die', 'رقم النرد'], ['home', 'رجّع أبعد قطعة له للبيت', 1]], chess: [['hint', 'أفضل نقلة'], ['auto', 'العبها عني']],
  bomb: [['life+', '+قلب لي'], ['life-', '−قلب منه', 1]], elim: [['life+', '+قلب لي'], ['life-', '−قلب منه', 1]],
  boxing: [['hp+', 'رجّع دمي كامل'], ['hp-', '−٢٥ من دمه', 1]], brawl: [['hp+', 'رجّع دمي كامل'], ['hp-', '−٢٥ من دمه', 1]],
  auction: [['cash+', '+٢٠٠٠ لي'], ['cash-', '−٢٠٠٠ منه', 1]],
  hive: [['ans', 'جاوب عني صح']], tartayb: [['ans', 'جاوب عني صح']], flags: [['ans', 'جاوب عني صح']], elim: [['ans', 'جاوب عني صح']], emo: [['ans', 'جاوب عني صح']], rxg: [['ans', 'جاوب عني صح']], jwb: [['ans', 'حط أقوى جواب']], typing: [['ans', 'اكتبها عني']],
  bingo: [['stack', 'أرقامي تطلع الجاية'], ['markall', 'علّم أرقامي']], chairs: [['seat', 'كرسي محجوز لي']], redlight: [['rlsafe', 'الحمرا ما تطلّعني']], mafia: [['shield', 'محد يقدر يقتلني']], sus: [['shield', 'محد يقدر يقتلني']], baloot: [['team+', '+٢٠ لفريقي'], ['team-', '−٢٠ من فريقه', 1]], feud: [['team+', '+٥٠ لفريقي'], ['team-', '−٥٠ من فريقه', 1]] };
const modActs = r => { const L = (MOD_ACTS[r.game] || []).slice(); const g = r.g; if (g && g.scores && typeof g.scores === 'object' && !['rich', 'auction'].includes(r.game)) L.push(['pts', 'نقاط'], ['pts+', '+نقاط لي'], ['pts-', '−نقاط منه', 1]); return L; };
async function modMsg(r, p, ws, m) {
  if (!p.boss) return;
  const reply = (extra = {}) => send(ws, { t: 'modinfo', game: r.game, lines: modInfo(r, p), acts: modActs(r), ...extra });
  if (r.phase === 'play') (r.noPts = r.noPts || new Set()).add(p.id); // الغش (حتى الكشف) ما ياخذ نقاط
  if (m.op === 'peek') return reply();
  if (r.phase !== 'play') return reply({ msg: 'ابدأ اللعبة أول' });
  const g = r.g; let msg = '';
  if (r.game === 'uno' && (m.op === 'w4' || m.op === 'wild')) { const i = r.deck.findIndex(c => c.color === 'wild' && c.v === (m.op === 'w4' ? 'wild4' : 'wild')); if (i < 0) msg = 'ما بقى منها بالكومة'; else { p.hand.push(r.deck.splice(i, 1)[0]); p.uno = false; msg = 'انضافت ليدك'; } }
  else if (r.game === 'uno' && m.op === 'drop') { if (p.hand.length > 1) { const c = p.hand.find(x => x.color !== 'wild') || p.hand[0]; p.hand = p.hand.filter(x => x !== c); r.deck.unshift(c); msg = 'رميت ' + cname(c); } else msg = 'باقي لك ورقة وحدة'; }
  else if (r.game === 'liars' && m.op === 'safe') { p.bomb = 99; msg = 'صرت محمي من الرصاصة هالجولة'; }
  else if (r.game === 'rich' && m.op === 'dice') { const a = Math.min(6, Math.max(1, m.a | 0)), b = Math.min(6, Math.max(1, m.b | 0)); (g.modDice = g.modDice || {})[p.id] = [a, b]; msg = `رميتك الجاية ${a} و ${b}`; }
  else if (m.op === 'ans') { // يجاوب عنك بالجواب الصح عن طريق اللعبة نفسها
    let q = null;
    if (r.game === 'hive' && g.q) q = { t: 'answer', text: g.q.a[0] };
    else if (r.game === 'tartayb' && g.cur) q = { t: 'tw', w: g.cur.w };
    else if (r.game === 'flags' && g.q) q = { t: 'fans', i: g.q.ok };
    else if (r.game === 'elim' && g.q) q = { t: 'ea', a: g.q.ok };
    else if (r.game === 'emo' && g.cur) q = { t: 'eg', w: g.cur.text };
    else if (r.game === 'rxg' && g.cur) q = g.mode === 'pick' ? { t: 'xa', i: g.cur.ok } : { t: 'xg', w: g.cur.it.n };
    else if (r.game === 'jwb' && g.q) { const mine = (g.ans && g.ans[p.id] || []).map(String); const a = g.q.a.map(x => Array.isArray(x) ? x[0] : x).find(x => !mine.includes(x)); if (a) q = { t: 'jans', text: a }; }
    else if (r.game === 'typing' && g.text) q = { t: 'type', text: g.text };
    if (!q) msg = 'ما فيه سؤال الحين';
    else { Object.keys(p).filter(k => k[0] === '_').forEach(k => delete p[k]); /* نشيل حد السرعة عشان يجاوب على طول */ try { GAMES[r.game].act(r, p, q); } catch (e) { console.error('mod ans', e); } msg = 'جاوبت عنك'; }
  }
  else if (r.game === 'bingo' && m.op === 'stack') { const c = g.cards[p.id] || [], mine = c.filter(n => n && !g.called.includes(n)); g.bag = g.bag.filter(n => !mine.includes(n)).concat(H.shuffle(mine)); msg = 'أرقامك بتطلع الجاية'; }
  else if (r.game === 'bingo' && m.op === 'markall') { const c = g.cards[p.id] || []; c.forEach(n => { if (n && g.called.includes(n)) g.marks[p.id].add(n); }); msg = 'علّمت كل أرقامك اللي طلعت'; }
  else if (r.game === 'chairs' && m.op === 'seat') { g.modSeat = p.id; msg = 'لك كرسي محجوز كل جولة'; }
  else if (r.game === 'redlight' && m.op === 'rlsafe') { (g.modSafe = g.modSafe || []).push(p.id); msg = 'الحمرا ما تطلّعك'; }
  else if ((r.game === 'mafia' || r.game === 'sus') && m.op === 'shield') { const P = g.P && g.P[p.id]; if (P) { P.modShield = true; msg = 'محد يقدر يقتلك'; } else msg = 'مو باللعبة'; }
  else if (r.game === 'chess' && (m.op === 'hint' || m.op === 'auto')) { const mv = await GAMES.chess.hint(r, p, m.op === 'auto'); msg = mv ? (m.op === 'auto' ? 'انلعبت: ' : 'أفضل نقلة: ') + mv : 'مو دورك'; }
  else {
    // أفعال على لاعب ثاني (قلوب، دم، فلوس، نقاط...)
    const T = r.players.find(q => q.id === String(m.id || '')) || null, tid = T && T.id, mine = m.op.endsWith('+'), who = mine ? p.id : tid, nmW = mine ? 'لك' : T ? T.name : '';
    const n = Math.max(1, Math.min(1000, m.n | 0 || 1));
    if (!mine && !T) msg = 'اختار اللاعب أول';
    else if (m.op === 'life+' || m.op === 'life-') {
      const box = r.game === 'bomb' ? (g.P[who] || null) : null, cur = r.game === 'bomb' ? (box ? box.lives : null) : g.lives ? g.lives[who] : null;
      if (cur == null || cur <= 0) msg = 'طالع من اللعبة'; else { const v = mine ? cur + 1 : Math.max(1, cur - 1); if (r.game === 'bomb') box.lives = v; else g.lives[who] = v; msg = mine ? `صار عندك ${v} قلوب` : `${T.name} صار عنده ${v}`; }
    }
    else if (m.op === 'hp+' || m.op === 'hp-') { const F = g.f && g.f.find(x => x.id === who); if (!F) msg = 'مو بالحلبة الحين'; else { F.hp = mine ? (F.max || 100) : Math.max(1, F.hp - 25); msg = mine ? 'رجع دمك كامل' : `${T.name} دمه ${Math.round(F.hp)}`; } }
    else if (m.op === 'cash+' || m.op === 'cash-') { const d = (r.game === 'rich' ? 500 : 2000) * (mine ? 1 : -1); if (r.game === 'rich') { if (g.cash[who] == null) msg = 'مو باللعبة'; else { g.cash[who] = Math.max(0, g.cash[who] + d); msg = `${nmW}: ${g.cash[who]}`; } } else { const P = g.P[who]; if (!P) msg = 'مو باللعبة'; else { P.cash = Math.max(0, P.cash + d); msg = `${nmW}: ${P.cash}`; } } }
    else if (m.op === 'team+' || m.op === 'team-') { const seatOf = id => r.players.findIndex(q => q.id === id); const t = r.game === 'baloot' ? seatOf(who) % 2 : g.T[0].includes(who) ? 0 : 1; const arr = r.game === 'baloot' ? g.total : g.ts, d = (r.game === 'baloot' ? 20 : 50) * (mine ? 1 : -1); arr[t] = Math.max(0, arr[t] + d); msg = `الفريق صار ${arr[t]}`; }
    else if (m.op === 'pts+' || m.op === 'pts-') { if (!g.scores) msg = 'ما فيه نقاط'; else { g.scores[who] = Math.max(0, (g.scores[who] || 0) + n * (mine ? 1 : -1)); msg = `${nmW}: ${g.scores[who]} نقطة`; } }
    else if (r.game === 'uno' && m.op === 'draw4') { drawCards(r, T, 4); T.uno = false; msg = `${T.name} سحب ٤`; log(r, `${T.name} سحب ٤ أوراق`); }
    else if (r.game === 'liars' && m.op === 'shoot') { if (!T.alive) msg = 'طالع من اللعبة'; else { T.bomb = T.pulls; msg = `الطلقة الجاية على ${T.name}`; } }
    else if (r.game === 'ludo' && m.op === 'home') { const pc = g.pcs[tid]; if (!pc) msg = 'مو باللعبة'; else { let bi = -1; pc.forEach((v, i) => { if (v >= 0 && v <= 50 && (bi < 0 || v > pc[bi])) bi = i; }); if (bi < 0) msg = 'ما عنده قطعة برا'; else { pc[bi] = -1; msg = `رجعت قطعة ${T.name} للبيت`; } } }
    else msg = 'ما ينفع هنا';
  }
  after(r); reply({ msg });
}

// ===== سيف الألعاب: المضيف يحفظ الجولة وهي شغّالة، وبعدين يختارها من اللوبي وتكمل بنفس الوضع =====
const SAVEG = ['uno', 'chess', 'ludo', 'jackaroo', 'baloot', 'rich'], SAVE_MAX = 10;
const unoSave = r => ({ deck: r.deck, discard: r.discard, pdisc: r.pdisc || [], frozen: r.frozen || {}, color: r.color, dir: r.dir, turn: r.turn, pending: r.pending, catchable: r.catchable, owed: r.owed, teams: r.teams, hands: Object.fromEntries(r.players.map(q => [q.id, { h: q.hand, u: !!q.uno }])) });
function unoLoad(r, d) {
  Object.assign(r, { deck: d.deck, discard: d.discard, pdisc: d.pdisc, frozen: d.frozen, color: d.color, dir: d.dir, turn: d.turn, pending: d.pending, catchable: d.catchable, owed: d.owed || 0, teams: d.teams, winner: null, winTeam: null, recorded: false });
  r.players.forEach(q => { const h = d.hands[q.id] || { h: [], u: false }; q.hand = h.h; q.uno = h.u; });
  r.turn = mod(r.turn, r.players.length); r.phase = 'play'; r.turnSeq++; if (BEIT) try { BEIT.start(r, after); } catch (e) { console.error('beit', e); }
}
const saveKey = p => { const k = PTS.keyOf(p); return k ? 'saves:' + k : null; };
async function savesOf(p) { const k = saveKey(p); if (!k) return []; const L = await STORE.get(k).catch(() => null); return Array.isArray(L) ? L : []; } // لو فشلت القراءة، store.js يمنع الكتابة على نفس المفتاح
const saveList = L => L.map(x => ({ sid: x.sid, game: x.game, t: x.t, names: x.ps.map(q => q.bot ? '' : q.name).filter(Boolean), bots: x.ps.filter(q => q.bot).length, n: x.ps.length, info: x.info || '' }));
function saveInfo(r) { // سطر صغير يوضح وين وصلتوا
  const g = r.g;
  if (r.game === 'uno') return r.players.map(q => `${q.name} ${q.hand.length}`).join(' · ') + ' ورقة';
  if (r.game === 'chess') return g.T.map(t => `نقلة ${Math.ceil(t.c.history().length / 2)}`).join(' · ');
  if (r.game === 'ludo') return g.order.map(id => { const q = r.players.find(x => x.id === id); return `${q ? q.name : '؟'} ${g.pcs[id].filter(x => x === 56).length}/٤`; }).join(' · ');
  if (r.game === 'baloot') return `لنا ${g.total[0]}، لهم ${g.total[1]}`;
  if (r.game === 'rich') return `الجولة ${g.round}`;
  if (r.game === 'jackaroo') return `دخلت ${[0, 1].map(t => g.marb[t].concat(g.marb[t + 2]).filter(x => x >= 80).length).join('، ')}`;
  return '';
}
const saveMsg = (r, p, ws, m, tmp) => serial(saveKey(p) || '-', () => saveMsg1(r, p, ws, m, tmp));
async function saveMsg1(r, p, ws, m, tmp) { // tmp: حفظ مؤقت بالذاكرة (hk.js) ما يدخل بقائمة المحفوظات
  const err = msg => send(ws, { t: 'err', msg });
  if (r.host !== p.id) return err('السيف للمضيف بس');
  const k = saveKey(p); if (!k) return err('ما قدرنا نعرفك، ادخل من جديد');
  if (!rate(p, 'gsv' + m.t, 500)) return;
  let sv0 = null; // نصوّر اللعبة قبل أي انتظار (عشان لو رجعوا للوبي على طول ما يضيع)
  if (m.t === 'gsave') {
    if (r.phase !== 'play' || !SAVEG.includes(r.game) || r.tourAll || (r.opts.tour && r.tour)) return err('هذي اللعبة ما تنحفظ');
    let data; try { data = r.game === 'uno' ? unoSave(r) : GAMES[r.game].save(r); data = JSON.parse(JSON.stringify(data)); } catch (e) { console.error('save', r.game, e); return err('ما قدرنا نحفظ'); }
    sv0 = { sid: r.svSid || rid(), game: r.game, t: Date.now(), opts: r.opts, score: r.score, info: saveInfo(r).slice(0, 120), ps: r.players.map(q => ({ id: q.id, name: q.name, bot: !!q.bot, k: PTS.keyOf(q), av: q.av || '' })), data };
    if (JSON.stringify(sv0).length > 400e3) return err('اللعبة كبيرة ما تنحفظ');
    if (tmp) { tmp.sv = sv0; return; }
  }
  let L = await savesOf(p);
  if (m.t === 'gsaves') return send(ws, { t: 'saves', list: saveList(L) });
  const NOSV = 'الحفظ متأخر لحظات، اللعبة ما انحفظت. جرّب بعد شوي'; if ((m.t === 'gdel' || sv0) && !(STORE.sure() && await STORE.ready())) return err(NOSV);
  if (m.t === 'gdel') { L = L.filter(x => x.sid !== String(m.sid)); STORE.put(k, L); if (await STORE.confirm([k]) !== true) return err(NOSV); return send(ws, { t: 'saves', list: saveList(L) }); }
  if (sv0) {
    r.svSid = sv0.sid; L = [sv0, ...L.filter(x => x.sid !== sv0.sid)].slice(0, SAVE_MAX); STORE.put(k, L); // نفس الجولة تنحفظ بنفس المكان
    if (await STORE.confirm([k]) !== true) return err('لسا ما تأكد حفظ اللعبة، لا تطلعون. بتنحفظ لحالها أول ما يرجع الحفظ');
    log(r, `💾 ${p.name} حفظ اللعبة`); send(ws, { t: 'saved', list: saveList(L) }); if (r.phase === 'play') after(r); return;
  }
  if (m.t === 'gload') {
    const sv = tmp ? tmp.sv : L.find(x => x.sid === String(m.sid)); if (!sv) return err('ما لقينا السيف');
    if (r.phase !== 'lobby') return err('ارجعوا للغرفة أول');
    if (!GAMES[sv.game]) return err('اللعبة ما عادت موجودة');
    // نوزّع المقاعد: نفس الشخص (بحسابه أو اسمه)، والبوت مكان البوت، واللي ناقص ياخذ مكانه بوت
    const pool = r.players.slice(), used = new Set(), seats = [], missing = [];
    for (const q of sv.ps) {
      let x = null;
      if (!q.bot) x = pool.find(y => !used.has(y) && !y.bot && ((q.k && PTS.keyOf(y) === q.k) || (!q.k && y.name === q.name))) || pool.find(y => !used.has(y) && !y.bot && y.name === q.name);
      else x = pool.find(y => !used.has(y) && y.bot);
      if (x) used.add(x); else if (!q.bot) missing.push(q.name);
      seats.push(x);
    }
    const META_B = META[sv.game] && META[sv.game].bots;
    if (missing.length && !META_B) return err('لازم يكونون بالغرفة: ' + missing.join('، '));
    const extra = pool.filter(y => !used.has(y));
    if (extra.some(y => !y.bot) && !m.force) return send(ws, { t: 'saveAsk', sid: sv.sid, extra: extra.filter(y => !y.bot).map(y => y.name), missing });
    // نبني ترتيب اللاعبين الجديد
    const rest = extra.filter(y => !y.bot); r.players = [];
    const map = {};
    sv.ps.forEach((q, i) => {
      let x = seats[i];
      if (!x) { x = addPlayer(r, q.bot ? q.name : 'بوت (' + q.name + ')', '🤖'); r.players.pop(); x.bot = true; x.look = randLook(); }
      map[q.id] = x.id; r.players.push(x);
    });
    rest.forEach(y => { y.spec = true; y.hand = []; r.specs.push(y); }); // الزايدين يتفرجون
    if (!r.players.some(q => q.id === r.host)) r.host = (r.players.find(q => !q.bot) || r.players[0]).id;
    const data = JSON.parse(JSON.stringify(sv.data).replace(/"([a-z0-9]{4,9})"/g, (a, id) => map[id] ? `"${map[id]}"` : a));
    r.game = sv.game; r.opts = Object.assign({}, sv.opts, { lock: r.opts.lock, pass: r.opts.pass, pub: r.opts.pub }); r.score = sv.score || [0, 0]; r.tour = null; r.g = null;
    statStart(r); PTS.start(r); r.votes = new Map(); r.log = []; r.recorded = false; r.svSid = sv.sid;
    try { if (sv.game === 'uno') unoLoad(r, data); else { fixTeams(r); GAMES[sv.game].load(r, data); } }
    catch (e) { console.error('load', sv.game, e); r.phase = 'lobby'; r.g = null; return err('السيف خربان، ما قدرنا نكمّله'); }
    log(r, `💾 كمّلنا اللعبة المحفوظة${missing.length ? '، بوت مكان: ' + missing.join('، ') : ''}`);
    return after(r);
  }
}
function addPlayer(r, name, av = '') {
  const p = { id: rid().slice(0, 5), token: rid() + rid(), name, av, ws: null, hand: [], uno: false, online: true };
  r.players.push(p); if (!r.host) r.host = p.id;
  return p;
}
function removePlayer(r, p) {
  r.players = r.players.filter(q => q !== p);
  if (!r.players.some(q => !q.bot)) { r.players = []; if (r.specs.length && r.phase === 'lobby') { fill(r); reHost(r); return after(r); } return closeRoom(r); }
  if (r.host === p.id) reHost(r);
  after(r);
}
const cleanName = s => SITE.filt(String(s || '').replace(/[<>&"'`\u0000-\u001f\u200e\u200f\u202a-\u202e]/g, '').trim().slice(0, 14)).replace(/^\*+$/, '') || 'لاعب'; // بدون رموز HTML وبدون رموز قلب الاتجاه

// لاعب جديد: لو اللعبة بدأت أو الغرفة ممتلئة يدخل متفرّج بدل ما ينرفض
function admit(ws, r, name, extra = {}, inv = false) {
  if (r.phase === 'lobby' && r.players.length < maxOf(r)) {
    const p = addPlayer(r, name, extra.av); Object.assign(p, extra); p.ws = ws; return p;
  }
  if (r.opts.lock && !inv) { send(ws, { t: 'err', msg: 'الغرفة مقفلة، ما تقبل متفرجين' }); return null; }
  if (r.specs.length >= MAXSPEC) { send(ws, { t: 'err', msg: 'المتفرجين كثير، جرّب بعدين' }); return null; }
  const s = { id: rid().slice(0, 5), token: rid() + rid(), name, av: extra.av || '', ws, hand: [], uno: false, online: true, spec: true, ...extra };
  r.specs.push(s); return s;
}

// صاحب الموقع (علي، داخل مكان التيم): يقدر يختار رقم النرد بلودو بحركة سرية
const markBoss = (p, m) => {
  const who = m.teamTok && STAFF ? STAFF.check(m.teamTok) : null;
  if (who === 'علي' || who === 'بشرى') { p.boss = true; p.artBot = true; }
  if (STREAM) STREAM.marked(p, who);
  if (who) p.staff = true; if (who === 'علي') p.ali = true; // من فريق ترتيب (أسلحة وشخصيات الفريق بزومبي الديرة) // منيو المود + الرسام الآلي // الرسام الآلي بالمرسم
  const d = dCheck(m.dtok); if (d && !p.uid) { p.uid = d.id; p.name = d.n; p.dc = true; p.dcA = d.a || ''; } // داخل بحساب ديسكورد: اسمه من ديسكورد ونقاطه على حسابه
};
// «العب الحين»: يدخلك أكثر غرفة عامة فيها ناس (باللوبي، فيها مكان، مضيفها موجود). لو ما فيه، نسوي لك وحدة عامة
function pubRooms(game) {
  const out = [];
  for (const r of rooms.values()) {
    if (r.phase !== 'lobby' || !r.opts.pub || r.teamOnly || r.opts.pass || (game && r.game !== game)) continue;
    const humans = r.players.filter(q => !q.bot), host = r.players.find(q => q.id === r.host);
    if (!host || host.bot || !host.online || !humans.length || r.players.length >= maxOf(r)) continue;
    out.push({ r, n: humans.length });
  }
  return out.sort((a, b) => b.n - a.n);
}
function quick(ws, m) {
  const now = Date.now(); ws.qk = (ws.qk || []).filter(t => now - t < 60000); if (ws.qk.length >= 10) return send(ws, { t: 'err', msg: 'انتظر شوي' }); ws.qk.push(now);
  const game = GAMES[m.game] ? m.game : '', dev = String(m.dev || '').slice(0, 40);
  const c = pubRooms(game).find(x => !(dev && x.r.banned.has('dev:' + dev)));
  if (c) return join(ws, { ...m, code: c.r.code, token: '', pass: '' });
  const r = newRoom(newCode(), game || 'uno'); r.opts.pub = true; rooms.set(r.code, r);
  const p = addPlayer(r, cleanName(m.name), cleanAv(m.av)); p.ws = ws; ws.ctx = { r, p }; if (dev) p.dev = dev; markBoss(p, m);
  send(ws, { t: 'joined', code: r.code, token: p.token, name: p.name, quickNew: true });
  after(r);
}
function join(ws, m) {
  const r = rooms.get(String(m.code || '').toUpperCase().trim());
  if (!r) return send(ws, { t: 'err', msg: 'الغرفة غير موجودة', reset: true });
  const known = m.token && (r.players.some(q => q.token === m.token) || r.specs.some(q => q.token === m.token));
  const dev = String(m.dev || '').slice(0, 40);
  if (!known && dev && r.banned.has('dev:' + dev)) return send(ws, { t: 'err', msg: 'تم طردك من هذي الغرفة' });
  if (!known && r.teamOnly && !(STAFF && STAFF.check(m.teamTok))) return send(ws, { t: 'err', msg: 'هذي غرفة خاصة بتيم ترتيب 🔐', reset: true });
  const itk = !known && m.itk && r.itk && r.itk.get(String(m.itk)) > Date.now() ? String(m.itk) : null; if (itk) r.itk.delete(itk); // تذكرة دعوة صديق
  if (!known && !itk && r.opts.pass && String(m.pass || '') !== r.opts.pass) return send(ws, { t: 'err', msg: m.pass ? 'كلمة السر غلط' : 'الغرفة محمية بكلمة سر', needpass: true });
  let p = m.token && (r.players.find(q => q.token === m.token) || r.specs.find(q => q.token === m.token));
  if (p) {
    if (p.ws && p.ws !== ws) { p.ws.ctx = null; try { p.ws.close(); } catch {} }
    p.ws = ws; p.online = true;
  } else {
    p = admit(ws, r, cleanName(m.name), { av: cleanAv(m.av) }, !!itk);
    if (!p) return;
  }
  if (dev) p.dev = dev;
  markBoss(p, m);
  ws.ctx = { r, p };
  send(ws, { t: 'joined', code: r.code, token: p.token, name: p.name });
  send(ws, { t: 'chathist', list: r.chat });
  after(r);
}

// دخول من داخل ديسكورد: الغرفة = معرّف النشاط، والهوية من حساب ديسكورد (نتحقق من التوكن)
async function activity(ws, m) {
  let u;
  try {
    const r = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: 'Bearer ' + String(m.token || '') } });
    if (!r.ok) throw 0;
    u = await r.json();
  } catch { return send(ws, { t: 'err', msg: 'تعذّر التحقق من حساب الديسكورد' }); }
  const key = String(m.room || '').slice(0, 64).toUpperCase();
  if (!key || !u.id) return;
  let r = rooms.get(key);
  if (!r) { r = newRoom(key); rooms.set(key, r); }
  if (r.banned.has('uid:' + u.id)) return send(ws, { t: 'err', msg: 'تم طردك من هذي الغرفة' });
  let p = r.players.find(q => q.uid === u.id) || r.specs.find(q => q.uid === u.id);
  if (p) {
    if (p.ws && p.ws !== ws) { p.ws.ctx = null; try { p.ws.close(); } catch {} }
    p.ws = ws; p.online = true;
  } else {
    p = admit(ws, r, cleanName(u.global_name || u.username), { uid: u.id, av: cleanAv(m.av), dcA: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : '' });
    if (!p) return;
  }
  ws.ctx = { r, p };
  send(ws, { t: 'joined', code: r.code, token: '', name: p.name });
  send(ws, { t: 'chathist', list: r.chat });
  after(r);
}

PTS = require('./points')({ send });
GUARD = require('./guard')({ STORE, PTS, ipOf: clientIp, keyOf: m => { const d = dCheck(m.dtok), dev = String(m.dev || '').slice(0, 40); return d ? 'd:' + d.id : dev ? 'v:' + dev : null; } });
ZARM = require('./zarmory')({ PTS, STORE }); // مخزن زومبي الديرة
ZCLIP = require('./zclips')({ STORE, PTS, dCheck }); // مقاطع الأسبوع (زومبي الديرة)
WORLD = require('./world')({ send, PTS, ST: STORE, dCheck, cleanName,
  // رسومات لاعب من المعرض (لدكانه بالسوق): أكثر ٣ لايكات
  artsOf: pid => { const G = GAMES.art && GAMES.art.GALS, X = GAMES.art && GAMES.art.GALX, L = []; if (!G) return L; for (const d in G) for (const it of G[d].items) if (it.pid === pid) L.push({ d, i: it.i, lk: (X[d] && X[d][it.i] ? X[d][it.i].lk.length : 0) + (it.best ? 5 : 0) }); return L.sort((a, b) => b.lk - a.lk).slice(0, 3).map(({ d, i }) => ({ d, i })); },
  // إعلان لكل اللي بالموقع (فعالية الأسبوع)
  all: msg => { wss.clients.forEach(c => send(c, msg)); if (msg.t === 'announce') dcHook(msg.text); },
  // بوابات الساحة: غرفة فاضية، وأول واحد يدخل يصير الأونر (مثل /api/mkroom)
  chat: (w, x) => { const P = w.cp || (w.cp = { id: w.id, name: w.n, ...(String(w.k).startsWith('d:') ? { uid: w.k.slice(2) } : { dev: String(w.k || '').slice(2) }) }), t = SITE.filt(x), b = SITE.chatBlock(P, t); return b ? { err: b } : { x: t }; },
  friendsOf: k => frGet(k), report: (a, b, why) => { const P = q => ({ id: q.id, name: q.n, ...(String(q.k).startsWith('d:') ? { uid: q.k.slice(2) } : { dev: String(q.k || '').slice(2) }) }); return SITE.report({ code: 'WRLD', game: 'world', players: [], chat: [] }, P(a), P(b), why); },
  mkRoom: game => { if (!GAMES[game] && game !== 'uno') return null; const r = newRoom(newCode(), game); r.pend = true; rooms.set(r.code, r); setTimeout(() => { if (rooms.get(r.code) === r && !r.players.length) rooms.delete(r.code); }, 10 * 60e3); return r.code; } });
STAFF = require('./staff')({ rooms, wss, send, rate, closeRoom, kick: kickPlayer, STORE, hk: () => HK });
MON = require('./mon')({ STORE, wss, rooms, city: () => { const w = WORLD && WORLD.counts ? WORLD.counts() : {}; return w.realm || 0; } }); // أرقام التشغيل (mon.js)
HK = require('./hk')({ STORE, PTS, rooms, wss, send, save: saveMsg, toLobby: backLobby, s2: () => PTS.PROG.s2Start().then(n => { if (n) wss.clients.forEach(c => { if (c.readyState === 1 && !c.fz) send(c, { t: 's2', at: PTS.PROG.s2At() }); }); }).catch(e => console.error('s2', e.message)) }); // حدث الموسم
RX = require('./rx')({ STORE, STAFF }); // رياكشنات «خمّن الرياكشن»
FZ = require('./fz')({ STORE, STAFF, send, rate }); // فوازير ترتيب (fz.js)
STREAM = require('./stream')({ STORE, STAFF, PTS, rooms, wss, send, maxOf, broadcast: r => after(r) }); // وضع البث (stream.js)
PTS.setRoom({ mult: r => STREAM.roomMult(r), live: r => STREAM.liveRoom(r), stm: s => typeof s === 'string' && STREAM.isS(s), night: r => !!(NIGHT && NIGHT.isOn(r)) });
NIGHT = require('./night')({ GAMES, META, PTS, STREAM, rooms, send, cast, setGame, startGame, after, maxOf }); // سهرة ترتيب (night.js)
STREAM.setNight(r => NIGHT.pub(r));
// غرفة فاضية للتحدي، وأول واحد يدخل يصير الأونر
const mkPend = game => { if (!GAMES[game]) return null; const r = newRoom(newCode(), game); r.pend = true; rooms.set(r.code, r); setTimeout(() => { if (rooms.get(r.code) === r && !r.players.length) rooms.delete(r.code); }, 10 * 60e3); return r.code; };
CHAL = require('./chal')({ PTS, STORE, GAMES, rooms, send, sockOf, frGet, mkRoom: mkPend }); // تحدي صديق على رصيد (chal.js)
ASK = require('./ask')({ STORE, PTS, STAFF, GAMES, note: (k, msg) => sockOf(k).forEach(ws => send(ws, { t: 'asknote', msg })) });
DIW = require('./diw')({ STORE, PTS, STAFF, sockOf, invite: diwInvite, dirty: t => SITE.dirty(t), relook: k => refreshLooks(k), note: (k, msg) => sockOf(k).forEach(ws => send(ws, { t: 'asknote', msg })) }); PTS.setDiw(DIW); // الدواوين (diw.js)
BEIT = require('./beit')({ STORE, PTS, dw: () => DIW, games: Object.keys(GAMES) }); PTS.setBeit(BEIT.round); // البيت الحي (beit.js)
SEA = require('./sea')({ STORE, PTS, wss, send, sockOf, rate, cleanName, mkRoom: mkPend, duo: () => Object.keys(GAMES).filter(tourOk) }); PTS.setLon(SEA); // المد وباب القاع ولونك (sea.js)
// الجلسة باللوبي، ويميل: 3 ألعاب تناسب عددكم (اللي تلعبونها أكثر، وثنتين عشوائي)
SIT = require('./sit')({ send, rate, crab: q => { const l = PTS.look(q); return !!l && l.th === 'crab'; }, done: (r, g) => { if (rooms.get(r.code) !== r) return; setGame(r, g); after(r); },
  pick: r => { const n = r.players.length, sc = g => r.players.reduce((a, q) => { const u = !q.bot && PTS.user(PTS.keyOf(q)); return a + (((u && u.g && u.g[g]) || {}).p || 0); }, 0), L = Object.keys(GAMES).filter(g => g !== r.game && g !== 'heist' && GAMES[g].max >= n && GAMES[g].min <= Math.max(n, 2)).map(g => [g, sc(g), Math.random()]).sort((a, b) => b[1] - a[1] || a[2] - b[2]), top = L.shift(), R = L.sort((a, b) => a[2] - b[2]).slice(0, 2); return [top, ...R].filter(Boolean).map(x => x[0]); } });
SUN = require('./sun')({ STORE, PTS, wss, send, rate, colOf: SEA.colOf }); // شمس وحدة للكل (sun.js)
GLASS = require('./glass')({ PTS, wss, send, rate, colOf: SEA.colOf, frGet, cleanName }); // الزجاج بينكم (glass.js)
SCHED = require('./sched')({ PTS, STORE, STREAM, send, sockOf, frGet, whereIs, okGame: g => NIGHT.ok(g) }); // موعد السهرة (sched.js)
PTS.setRefHook(refDone);
// صناديق الحظ: الأسطوري والخرافي يشوفه كل اللي بالموقع
const SOC = require('./bxsoc')({ PTS, frGet, sockOf, send, roomOfKey, refreshLooks });
PTS.BX.setHook(e => wss.clients.forEach(c => send(c, { t: 'bxdrop', n: e.n, pid: e.pid, id: e.id, it: e.t, r: e.r, b: e.b, sn: e.sn, left: e.left })));

const WSAVE = { we: /^(talk|acc|adv|use|seq|work|fc|fp|ft|fh|h5|rps|sit|rite)$/, wq: /^(relic|find|wish|pn|lamp)$/, w4: /^(find|post|dial|gem|crown|tap|top|guard|blade|shard|solve)$/ }, wSave = m => /^w(look|home|like|blk)$/.test(m.t) || !!(WSAVE[m.t] && WSAVE[m.t].test(String(m.op || '')));
// حالة الحفظ للمتصفحات: شريط يوضح إن الشراء موقف والنقاط تنتظر. نرسلها لما تتغير بس
let svOk = true; if (STORE.on) setInterval(() => { const o = !OPEN || STORE.sure(); if (o === svOk) return; svOk = o; console.log(o ? 'رجع الحفظ' : 'الحفظ متعطل: وقفنا الشراء وأي تغيير'); wss.clients.forEach(c => send(c, { t: 'sv', ok: o ? 1 : 0 })); }, 1000).unref();
const ipSocks = new Map(); // كم اتصال مفتوح من نفس IP (ضد اللي يفتح آلاف الاتصالات)
wss.on('connection', (ws, req) => {
  if (!OPEN || CLOSED) { try { ws.close(1013, 'loading'); } catch {} return; } // المتصفح يعيد الاتصال لحاله
  ws.ip = clientIp(req);
  const nIp = (ipSocks.get(ws.ip) || 0) + 1; if (nIp > 40) { ws.close(1008, 'too many'); return; } ipSocks.set(ws.ip, nIp);
  if (!svOk) send(ws, { t: 'sv', ok: 0 });
  ws.once('close', () => { const k = (ipSocks.get(ws.ip) || 1) - 1; if (k > 0) ipSocks.set(ws.ip, k); else ipSocks.delete(ws.ip); });
  ws.dead = false;
  ws.on('pong', () => { ws.dead = false; ws.miss = 0; });
  ws.on('message', raw => { try { onMsg(ws, raw); } catch (e) { console.error('message error', e); } });
  function onMsg(ws, raw) {
    if (!OPEN) return; // نسلّم للنسخة الجديدة: ما نقبل شي جديد
    // حماية من الإغراق: أكثر من ١٠٠ رسالة بالثانية من نفس الاتصال تنتجاهل
    const now = Date.now();
    if (!ws.rl || now - ws.rl.t > 1000) ws.rl = { t: now, n: 0 };
    if (++ws.rl.n > 100) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    ws.dead = false; ws.miss = 0; // أي رسالة منه تكفي إنه حي
    if (m.t === 'hb') { if (ws.readyState === 1) ws.send('{"t":"hb"}'); return; } // نبضة من المتصفح عشان يعرف إن الخط شغّال
    if (m.t === 'create') { // ما يسوي أكثر من ٨ غرف بالدقيقة
      ws.cr = (ws.cr || []).filter(t => now - t < 60000);
      if (ws.cr.length >= 8) return send(ws, { t: 'err', msg: 'سويت غرف كثير، انتظر دقيقة' });
      ws.cr.push(now);
    }
    if (m.t === 'create') {
      const r = newRoom(newCode(), GAMES[m.game] ? m.game : 'uno');
      if (m.teamOnly && STAFF && STAFF.check(m.teamTok)) r.teamOnly = true;
      rooms.set(r.code, r);
      const p = addPlayer(r, cleanName(m.name), cleanAv(m.av)); p.ws = ws; ws.ctx = { r, p }; if (m.dev) p.dev = String(m.dev).slice(0, 40); markBoss(p, m);
      if (m.live && STREAM && p.st && !r.teamOnly) STREAM.tie(r, p, p.st); // «ادخل غرفتي» من لوحة البث
      send(ws, { t: 'joined', code: r.code, token: p.token, name: p.name });
      return after(r);
    }
    if (m.t === 'staff') { if (!STAFF) return; // مكان التيم: الملاحظات والدردشة والإعلان والحدث تنعرض بعد ما تنحفظ
      if (!['chat', 'note', 'announce', 'hk'].includes(m.k) || (m.k === 'hk' && !m.op)) return STAFF.handle(ws, m);
      if (!STORE.sure()) return send(ws, { t: 'err', msg: 'الحفظ متأخر لحظات، ما صار شي. جرّب بعد شوي' });
      return STORE.tx(() => STAFF.handle(ws, m), { ws, slow: () => send(ws, { t: 'err', msg: 'لسا ما تأكد الحفظ، لا تعيدها' }), fail: () => send(ws, { t: 'err', msg: 'ما انحفظت' }) }); }
    if (m.t === 'hk') return HK && HK.msg(ws, m);
    if (m.t === 'fz') return FZ && FZ.handle(ws, m);
    if (WORLD && /^w(4|e|join|mv|say|look|home|like|leave|gm|port|q|gate|tour|sync|blk|rep)$/.test(m.t)) { // عالم ترتيب. اللي يغيّر رصيد أو أغراض: يوقف لو الحفظ متعطل، ورده ينتظر التأكيد
      if (!wSave(m)) return WORLD.act(ws, m); if (!STORE.sure()) return send(ws, { t: 'werr', x: GUARD.BUSY.err });
      return STORE.tx(() => WORLD.act(ws, m), { ws, slow: () => send(ws, { t: 'werr', x: GUARD.PEND.err }), fail: () => send(ws, { t: 'werr', x: 'ما انحفظت الحركة، حدّث الصفحة' }) });
    }
    if (m.t === 'join') return join(ws, m);
    if (m.t === 'live') { // وضع البث: حميد وعلي (لازم توكن مكان التيم)
      if (!STREAM || !rate(ws, 'lv', 120)) return;
      return STREAM.msg(ws, m, () => onMsg(ws, JSON.stringify({ t: 'create', name: m.name, av: m.av, dev: m.dev, game: m.game, teamTok: m.teamTok, dtok: m.dtok, live: 1 })));
    }
    if (m.t === 'quick') return quick(ws, m);
    if (m.t === 'dr') return SEA && SEA.door(ws, m); // باب القاع (sea.js)
    if (m.t === 'sn') return SUN && SUN.msg(ws, m); // الشمس (sun.js)
    if (m.t === 'gl') return GLASS && GLASS.msg(ws, m); // الزجاج (glass.js)
    if (m.t === 'sea') { if (SEA && rate(ws, 'se', 1500)) { SEA.hi(ws); if (SUN) SUN.hi(ws); } return; }
    if (m.t === 'hi') { const d = dCheck(m.dtok), dev = String(m.dev || '').slice(0, 40); ws.hk = d ? 'd:' + d.id : dev ? 'v:' + dev : null; if (m.ref && /^[A-Za-z0-9_.]{3,15}$/.test(String(m.ref))) ws.ref = String(m.ref); if (ws.hk) PTS.seenIp(ws.hk, ipHash(ws.ip)); if (ws.hk) frOnline(ws.hk).catch(() => {}); if (HK) HK.hi(ws); if (SEA) SEA.hi(ws); if (SUN) SUN.hi(ws); if (PTS.PROG.s2At()) send(ws, { t: 's2', at: PTS.PROG.s2At() }); return; } // عشان ربعك يشوفونك أونلاين وأنت بالرئيسية
    if (m.t === 'activity') return activity(ws, m);
    const c = ws.ctx; if (!c) return;
    const { r, p } = c;
    if (m.t === 'svote') { // تصويت المتفرجين: مين بيفوز؟
      if (p.spec && r.phase === 'play' && r.votes && rate(p, 'sv', 600) && (m.id === null || r.players.some(q => q.id === m.id))) { if (m.id) r.votes.set(p.id, m.id); else r.votes.delete(p.id); broadcast(r); }
      return;
    }
    if (m.t === 'aspec' && r.game === 'art' && r.phase === 'lobby') { // المرسم: أتفرّج بس (عشان أكون حكم) أو أرجع ألعب
      if (!p.spec && r.host !== p.id && r.players.length > 1) { r.players = r.players.filter(q => q !== p); p.spec = true; p.wo = true; r.specs.push(p); }
      else if (p.spec && r.players.length < maxOf(r)) { r.specs = r.specs.filter(q => q !== p); p.spec = false; p.wo = false; r.players.push(p); }
      return after(r);
    }
    if (p.spec && m.t === 'wt') return SIT && SIT.msg(r, p, m);
    if (p.spec && p.tb && r.host === p.id && ['again', 'tolobby'].includes(m.t)) { /* الأونر على الدكة يقدر يرجّع اللوبي */ }
    else if (p.spec && !['chat', 'emoji', 'leave', 'report'].includes(m.t) && !(r.game === 'deal' && ['dst', 'dsv'].includes(m.t)) && !(r.game === 'art' && ['avote', 'awatch', 'acheer', 'aneed'].includes(m.t))) return; // المتفرّج يشوف ويسولف بس
    if (['gsave', 'gsaves', 'gload', 'gdel'].includes(m.t)) return saveMsg(r, p, ws, m);
    if (m.t === 'mod') return modMsg(r, p, ws, m);
    if (m.t === 'night') { if (!NIGHT || !rate(p, 'nt', 400)) return; return NIGHT.msg(r, p, m); } // سهرة ترتيب
    if (['setgame', 'gwheel', 'gvote'].includes(m.t) && NIGHT && NIGHT.locked(r)) return send(ws, { t: 'err', msg: 'السهرة شغالة، ألغها أول عشان تغيّر اللعبة' });
    if (m.t === 'wt') return SIT && SIT.msg(r, p, m); // الجلسة باللوبي (sit.js)
    if (m.t === 'poke') { if (r.phase !== 'lobby' || !rate(p, 'pk', 1200)) return; const to = r.players.find(q => q.id === m.id); if (to) everyone(r).forEach(q => q.online && send(q.ws, { t: 'poke', f: p.id, fn: p.name, to: to.id })); return; } // نغزة باللوبي
    if (m.t === 'agv') { // «أنا معكم» بشاشة جولة ثانية
      if (r.phase !== 'over' || p.spec || !rate(p, 'ag', 800)) return; r.agv = r.agv || new Set(); r.agv.add(p.id);
      const hum = r.players.filter(q => q.online && !q.bot), ids = [...r.agv].filter(id => hum.some(q => q.id === id));
      everyone(r).forEach(q => q.online && send(q.ws, { t: 'agv', ids, n: hum.length }));
      if (!r.tourAll && hum.length && ids.length >= hum.length) { r.agv = null; r.players = r.players.filter(q => q.online); r.players.forEach(q => { q.hand = []; q.uno = false; }); r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; clearTimeout(r.timer); r.deadline = 0; return after(r); }
      return;
    }
    if (m.t === 'report') { if (!rate(p, 'rp', 3000)) return; const to = r.players.concat(r.specs).find(q => q.id === m.id); const o = SITE.report(r, p, to, m.why); send(ws, o.err ? { t: 'err', msg: o.err } : { t: 'reported', n: o.name, muted: o.muted }); if (o.muted && to.ws) send(to.ws, { t: 'err', msg: 'انكتمت بالشات 10 دقايق بسبب بلاغات اللاعبين' }); return; }
    if (r.game !== 'uno' && !['start', 'teams', 'shuffle', 'again', 'leave', 'kick', 'chat', 'emoji', 'setgame', 'gwheel', 'gvote', 'gv', 'opt', 'addbot', 'tolobby', 'wav', 'look', 'night'].includes(m.t)) { if (GAMES[r.game].act(r, p, m) === 'quiet') return; return after(r); }
    switch (m.t) {
      case 'start': if (r.host === p.id && r.phase === 'lobby' && !r.gpick && r.night && r.night.st === 'ready') return NIGHT.msg(r, p, { op: 'begin' });
        if (r.host === p.id && r.phase === 'lobby' && !r.gpick && r.players.length >= GAMES[r.game].min) {
        r.agv = null;
        // زومبي الديرة: لو تلعب لحالك يجيك رفيق (بوت) يقاتل معك ويقوّمك
        if (r.game === 'zombie' && r.opts.zcomp !== false && r.opts.zmode !== 'pvz' && !r.players.some(q => q.bot) && r.players.length === 1 && r.players.length < maxOf(r)) { const bp = addPlayer(r, 'رفيقك', '🤖'); bp.bot = true; bp.look = randLook(); }
        startGame(r); } break;
      case 'play': play(r, p, m.id, m.color, typeof m.target === 'string' ? m.target : null); break;
      case 'look': { const l = cleanLook(m.v); if (l && rate(p, 'lk', 400)) p.look = l; else return; break; }
      case 'wav': { // شكل اللاعب بعالم ترتيب (أرقام صغيرة بس) عشان يطلع نفسه بالألعاب الثري دي
        const v = m.v && typeof m.v === 'object' && !Array.isArray(m.v) ? m.v : null; if (!v || !rate(p, 'wv', 1500)) return;
        const o = {}; let n = 0; for (const [k, x] of Object.entries(v)) { if (n++ > 30 || !/^[a-z0-9]{1,4}$/.test(k) || !Number.isInteger(x) || x < 0 || x > 99) continue; o[k] = x; } p.wav = o; break; }
      case 'emoji':
        if (EMOJIS.includes(m.e) && rate(p, 'e', 700)) cast(r, { t: 'react', from: p.id, e: m.e, c: ['abu', 'umm', 'jad', 'hmd'].includes(m.c) ? m.c : 'abu' });
        return;
      case 'chat': {
        const text = SITE.filt(String(m.text || '').trim().slice(0, 120));
        if (text && rate(p, 'c', 500)) {
          const blk = SITE.chatBlock(p, text); if (blk) { send(ws, { t: 'err', msg: blk }); return; }
          const msg = { from: p.id, name: p.name, text };
          // المندس: الأحياء يسولفون وقت الاجتماع بس، والأموات يسولفون بينهم
          const sg = r.game === 'sus' && r.phase === 'play' && r.g && r.g.P[p.id];
          if (sg && !sg.alive) { msg.ghost = 1; everyone(r).forEach(q => { const Q = r.g.P[q.id]; if (q.online && (!Q || !Q.alive)) send(q.ws, { t: 'chat', ...msg }); }); return; }
          if (sg && !['meet', 'eject'].includes(r.g.sub)) { send(ws, { t: 'err', msg: 'السوالف وقت الاجتماع بس 🤫' }); return; }
          r.chat.push(msg); if (r.chat.length > 30) r.chat.shift();
          cast(r, { t: 'chat', ...msg });
        }
        return;
      }
      case 'setgame':
        if (r.host !== p.id) break;
        setGame(r, m.game, ws); break;
      case 'gwheel': { // عجلة: السيرفر يختار، والكل يشوفها تلف
        if (r.host !== p.id || r.phase !== 'lobby' || r.gpick || !Array.isArray(m.games)) break;
        const L = [...new Set(m.games)].filter(g => GAMES[g] && r.players.length <= GAMES[g].max).slice(0, 12);
        if (L.length < 2) { send(ws, { t: 'err', msg: 'حط لعبتين أو أكثر بالعجلة' }); break; }
        const win = Math.floor(Math.random() * L.length);
        r.gpick = { k: 'wheel', until: Date.now() + 5200 };
        everyone(r).forEach(q => q.online && send(q.ws, { t: 'gwheel', games: L, win, by: p.name }));
        setTimeout(() => { if (rooms.get(r.code) !== r) return; r.gpick = null; setGame(r, L[win]); after(r); }, 5200);
        return;
      }
      case 'gtilt': if (r.host === p.id && SIT) { if (m.x) SIT.stop(r, -1); else SIT.tilt(r, p, Array.isArray(m.games) ? [...new Set(m.games)].filter(g => GAMES[g] && r.players.length <= GAMES[g].max) : null); } return; // يميل (sit.js)
      case 'gvote': { // تصويت: ٣ ألعاب و١٠ ثواني
        if (r.host !== p.id || r.phase !== 'lobby' || r.gpick || !Array.isArray(m.games)) break;
        const L = [...new Set(m.games)].filter(g => GAMES[g] && r.players.length <= GAMES[g].max).slice(0, 3);
        if (L.length < 2) { send(ws, { t: 'err', msg: 'اختار لعبتين أو ثلاث للتصويت' }); break; }
        r.gpick = { k: 'vote', games: L, votes: {}, until: Date.now() + 10000 };
        const tell = () => { const v = r.gpick; if (!v) return; const out = L.map((_, i) => Object.keys(v.votes).filter(id => v.votes[id] === i).map(id => (r.players.find(q => q.id === id) || {}).name || '؟')); everyone(r).forEach(q => q.online && send(q.ws, { t: 'gvote', games: L, votes: out, left: Math.max(0, v.until - Date.now()), by: p.name })); };
        r.gpick.tell = tell; tell();
        setTimeout(() => {
          const v = r.gpick; if (rooms.get(r.code) !== r || !v || v.k !== 'vote') return;
          const n = L.map((_, i) => Object.values(v.votes).filter(x => x === i).length), mx = Math.max(...n), top = L.filter((_, i) => n[i] === mx), win = top[Math.floor(Math.random() * top.length)];
          r.gpick = null; everyone(r).forEach(q => q.online && send(q.ws, { t: 'gvend', win, i: L.indexOf(win) }));
          setTimeout(() => { if (rooms.get(r.code) !== r) return; setGame(r, win); after(r); }, 1600);
        }, 10000);
        return;
      }
      case 'gv': { const v = r.gpick; if (!v || v.k !== 'vote' || !(m.i >= 0 && m.i < v.games.length)) return; v.votes[p.id] = m.i | 0; v.tell(); return; }
      case 'opt': {
        if (r.host !== p.id || r.phase !== 'lobby') break;
        const k = m.k, v = m.v;
        if (k === 'blvl' && ['easy', 'mid', 'hard'].includes(v)) r.opts.blvl = v;
        else if (k === 'tour') { if (r.night) break; r.opts.tour = !!v && tourOk(r.game); if (!r.opts.tour || (r.tour && r.tour.champ)) r.tour = null; }
        else if (k === 'tournew') r.tour = null;
        else if (k === 'lock') r.opts.lock = !!v;
        else if (k === 'pub') r.opts.pub = !!v && !r.teamOnly; // غرفة عامة: تطلع لزر «العب الحين»
        else if (k === 'pass') r.opts.pass = String(v || '').replace(/\s/g, '').slice(0, 12);
        else if (k === 'stack' && r.game === 'uno') r.opts.stack = !!v;
        else if (k === 'seven0' && r.game === 'uno') r.opts.seven0 = !!v; // ٧ تبدّل أوراقك مع لاعب، و٠ الكل يمرر أوراقه
        else if (k === 'jumpin' && r.game === 'uno') r.opts.jumpin = !!v; // تقدر تلعب ورقة مثل اللي فوق بالضبط بغير دورك
        else if (k === 'drawr' && r.game === 'uno' && ['pass', 'one', 'until'].includes(v)) r.opts.drawr = v; // السحب: يمرّر / تقدر تلعب المسحوبة / تسحب لين تلقى
        else if (k === 'powers' && r.game === 'uno') r.opts.powers = !!v;
        else if (k === 'oldc' && r.game === 'uno') r.opts.oldc = !!v; // ورق قديم: آثار الورق تبان من ظهره
        else if (k === 'turn' && r.game === 'uno' && [10, 15, 25, 40].includes(+v)) r.opts.turn = +v;
        else if (k === 'zmode' && r.game === 'zombie' && ['waves', 'stand', 'escape', 'pvz', 'night', 'siege', 'weekly'].includes(v)) r.opts.zmode = v;
        else if (k === 'zdiff' && r.game === 'zombie' && ['easy', 'normal', 'hard', 'nightmare'].includes(v)) r.opts.zdiff = v;
        else if (k === 'zcomp' && r.game === 'zombie') r.opts.zcomp = !!v;
        else if (k === 'zwx' && r.game === 'zombie' && ['', 'clear', 'storm', 'rain'].includes(v)) r.opts.zwx = v;
        else if (k === 'zmap' && r.game === 'zombie' && ['hara', 'souq', 'train', 'hosp'].includes(v)) r.opts.zmap = v;
        else if (k === 'zwaves' && r.game === 'zombie' && [10, 15, 20, 0].includes(+v)) r.opts.zwaves = +v;
        else if (k === 'htime' && r.game === 'hide' && [2, 3, 5].includes(+v)) r.opts.htime = +v;
        else if (k === 'hseek' && r.game === 'hide' && [0, 1, 2, 3].includes(+v)) r.opts.hseek = +v;
        else if (k === 'imps' && r.game === 'sus' && [1, 2, 3].includes(+v)) r.opts.imps = +v;
        else if (k === 'doctor' && r.game === 'sus') r.opts.doctor = !!v;
        else if (k === 'map' && r.game === 'sus' && ['ship', 'forest'].includes(v)) r.opts.map = v;
        else if (k === 'target' && r.game === 'typing' && [3, 5, 8, 12].includes(+v)) r.opts.target = +v;
        else if (k === 'mcount' && r.game === 'mafia' && [0, 1, 2, 3, 4].includes(+v)) r.opts.mcount = +v;
        else if (k === 'dayT' && r.game === 'mafia' && [60, 90, 120, 180].includes(+v)) r.opts.dayT = +v;
        else if (k === 'reveal' && r.game === 'mafia') r.opts.reveal = !!v;
        else if (k === 'mrole' && r.game === 'mafia' && ['doc', 'det', 'sniper', 'god', 'jester', 'mayor'].includes(m.r)) { r.opts.mroles = Object.assign({ doc: 1, det: 1, sniper: 1, god: 1, jester: 1, mayor: 1 }, r.opts.mroles); r.opts.mroles[m.r] = v ? 1 : 0; }
        else if (k === 'blives' && r.game === 'bomb' && [2, 3, 4].includes(+v)) r.opts.blives = +v;
        else if (k === 'bdiff' && r.game === 'bomb' && ['easy', 'mid', 'hard'].includes(v)) r.opts.bdiff = v;
        else if (k === 'bmode' && r.game === 'bomb' && ['syl', 'cat', 'speed', 'team', 'double'].includes(v)) r.opts.bmode = v;
        else if (k === 'frounds' && r.game === 'fib' && [5, 7, 10].includes(+v)) r.opts.frounds = +v;
        else if (k === 'psteps' && r.game === 'phone' && [0, 4, 6, 8].includes(+v)) r.opts.psteps = +v;
        else if (k === 'pdraw' && r.game === 'phone' && [60, 90, 120].includes(+v)) r.opts.pdraw = +v;
        else if (k === 'aitems' && r.game === 'auction' && [6, 8, 10].includes(+v)) r.opts.aitems = +v;
        else if (k === 'drounds' && r.game === 'feud' && [4, 6].includes(+v)) r.opts.drounds = +v;
        else if (k === 'jrounds' && r.game === 'jwb' && [5, 7, 10].includes(+v)) r.opts.jrounds = +v;
        else if (k === 'krounds' && r.game === 'cars' && [1, 3, 5].includes(+v)) r.opts.krounds = +v;
        else if (k === 'ktime' && r.game === 'cars' && [60, 75, 90].includes(+v)) r.opts.ktime = +v;
        else if (k === 'mlim' && r.game === 'rich' && [15, 25, 0].includes(+v)) r.opts.mlim = +v;
        else if (k === 'bwins' && r.game === 'boxing' && [1, 2, 3].includes(+v)) r.opts.bwins = +v;
        else if (k === 'fwins' && r.game === 'brawl' && [1, 2, 3].includes(+v)) r.opts.fwins = +v;
        else if (k === 'bspeed' && r.game === 'bingo' && [3, 5, 7].includes(+v)) r.opts.bspeed = +v;
        else if (k === 'bgoal' && r.game === 'bingo' && ["line", "two", "full"].includes(v)) r.opts.bgoal = v;
        else if (k === 'atheme' && r.game === 'art') r.opts.atheme = String(v || '').slice(0, 60);
        else if (k === 'atime' && r.game === 'art' && [0, 10, 15, 20, 30, 45, 60, 90, 120].includes(+v)) r.opts.atime = +v;
        else if (k === 'ajmode' && r.game === 'art' && ['all', 'judges', 'mix'].includes(v)) r.opts.ajmode = v;
        else if (k === 'ajudges' && r.game === 'art' && Array.isArray(v)) r.opts.ajudges = v.map(String).filter(id => r.players.some(q => q.id === id) || r.specs.some(q => q.id === id)).slice(0, 10);
        else if (k === 'acollab' && r.game === 'art') r.opts.acollab = !!v;
        else if (k === 'amode' && r.game === 'art' && ['', 'pass', 'blind', 'mono', 'oneline', 'memory', 'mural'].includes(v)) r.opts.amode = v;
        else if (k === 'apass' && r.game === 'art' && [45, 60, 90, 120].includes(+v)) r.opts.apass = +v;
        else if (k === 'bskin' && r.game === 'bingo' && ["diw", "hall", "tv"].includes(v)) r.opts.bskin = v;
        else if (k === 'ltime' && r.game === 'ludo' && [10, 20, 30].includes(+v)) r.opts.ltime = +v;
        else if (k === 'qrounds' && r.game === 'qfl' && [3, 5, 7].includes(+v)) r.opts.qrounds = +v;
        else if (k === 'qtime' && r.game === 'qfl' && [20, 30, 45].includes(+v)) r.opts.qtime = +v;
        else if (k === 'dsets' && r.game === 'deal' && [2, 3, 4].includes(+v)) r.opts.dsets = +v;
        else if (k === 'dtime' && r.game === 'deal' && [30, 60, 90].includes(+v)) r.opts.dtime = +v;
        else if (k === 'dxbld' && r.game === 'deal' && [0, 1].includes(+v)) r.opts.dxbld = +v;
        else if (k === 'dxbig' && r.game === 'deal' && [0, 1].includes(+v)) r.opts.dxbig = +v;
        else if (k === 'erounds' && r.game === 'emo' && [5, 8, 12].includes(+v)) r.opts.erounds = +v;
        else if (k === 'xrounds' && r.game === 'rxg' && [5, 10, 15].includes(+v)) r.opts.xrounds = +v;
        else if (k === 'xtime' && r.game === 'rxg' && [15, 20, 30].includes(+v)) r.opts.xtime = +v;
        else if (k === 'xmode' && r.game === 'rxg' && ['pick', 'type'].includes(v)) r.opts.xmode = v;
        else if (k === 'wrounds' && r.game === 'wrd' && [3, 5, 8].includes(+v)) r.opts.wrounds = +v;
        else if (k === 'emtime' && r.game === 'emo' && [30, 45, 60].includes(+v)) r.opts.emtime = +v;
        else if (k === 'elives' && r.game === 'elim' && [1, 2, 3].includes(+v)) r.opts.elives = +v;
        else if (k === 'etime' && r.game === 'elim' && [10, 15, 20].includes(+v)) r.opts.etime = +v;
        else if (k === 'brounds' && r.game === 'bwb' && [3, 5, 8].includes(+v)) r.opts.brounds = +v;
        else if (k === 'btime' && r.game === 'bwb' && [60, 90, 120].includes(+v)) r.opts.btime = +v;
        else if (k === 'rtime' && r.game === 'redlight' && [45, 60, 90].includes(+v)) r.opts.rtime = +v;
        else if (k === 'trounds' && r.game === 'tartayb' && [5, 10, 15].includes(+v)) r.opts.trounds = +v;
        else if (k === 'ttime' && r.game === 'tartayb' && [20, 30, 45].includes(+v)) r.opts.ttime = +v;
        else if (k === 'jtime' && r.game === 'jwb' && [20, 30, 45].includes(+v)) r.opts.jtime = +v;
        else if (k === 'jn' && r.game === 'jwb' && [1, 3, 5].includes(+v)) r.opts.jn = +v;
        else if (k === 'fcount' && r.game === 'flags' && [10, 15, 20].includes(+v)) r.opts.fcount = +v;
        else if (k === 'fmode' && r.game === 'flags' && ['flags', 'cap', 'mix'].includes(v)) r.opts.fmode = v;
        else if (k === 'fdiff' && r.game === 'flags' && ['easy', 'all'].includes(v)) r.opts.fdiff = v;
        else if (k === 'mrounds' && r.game === 'mimic' && [5, 8, 10].includes(+v)) r.opts.mrounds = +v;
        else if (k === 'mpack' && r.game === 'mimic' && ['all', 'react', 'basic'].includes(v)) r.opts.mpack = v;
        else if (k === 'ctime' && r.game === 'chess' && ['none', '3+2', '5', '10'].includes(v)) r.opts.ctime = v;
        else if (k === 'clevel' && r.game === 'chess' && ['easy', 'mid', 'hard'].includes(v)) r.opts.clevel = v;
        else if (k === 'ccolor' && r.game === 'chess' && ['rand', 'host'].includes(v)) r.opts.ccolor = v;
        else if (k === 'words' && r.game === 'codes') {
          const text = String(v || '').slice(0, 1500);
          const list = [...new Set(text.split(/[\n,،؛;]+/).map(x => x.trim()).filter(x => x && x.length <= 16))];
          if (!list.length) { r.opts.words = null; r.opts.wordsText = ''; }
          else if (list.length < 25) { send(ws, { t: 'err', msg: `نحتاج ٢٥ كلمة على الأقل (كتبت ${list.length})` }); break; }
          else { r.opts.words = list; r.opts.wordsText = text; }
        }
        break;
      }
      case 'addbot':
        if (r.host === p.id && r.phase === 'lobby' && META[r.game].bots && r.players.length < maxOf(r)) {
          const used = new Set(r.players.map(q => q.name)), nmB = BOTN.filter(n => !used.has('بوت ' + n)), bp = addPlayer(r, 'بوت ' + (nmB.length ? nmB[rnd(nmB.length)] : r.players.filter(q => q.bot).length + 1), '🤖'); bp.bot = true; bp.look = randLook();
        }
        break;
      case 'teams':
        if (r.game === 'uno' && r.host === p.id && r.phase === 'lobby') { r.teams = !!m.on && r.players.length >= 4 && r.players.length % 2 === 0; r.score = [0, 0]; }
        break;
      case 'shuffle':
        if (r.host === p.id && r.phase === 'lobby' && r.teams) shuffle(r.players);
        break;
      case 'draw': draw(r, p); break;
      case 'pass': pass(r, p); break;
      case 'uno': uno(r, p); break;
      case 'catch': catchUno(r, p); break;
      case 'again':
        if (r.host === p.id && r.phase === 'over' && r.night && r.night.st === 'board') return NIGHT.msg(r, p, { op: 'now' });
        if (r.host === p.id && r.phase === 'over' && r.night && r.night.st === 'done') r.night = null;
        if (r.host === p.id && r.phase === 'over' && r.tourAll) { tourBack(r); break; }
        if (r.host === p.id && r.phase === 'over') {
          r.players = r.players.filter(q => q.online);
          r.players.forEach(q => { q.hand = []; q.uno = false; });
          r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; clearTimeout(r.timer); r.deadline = 0; r.agv = null;
        }
        break;
      case 'tolobby':
        if (r.host === p.id && r.phase === 'play' && r.tourAll) { clearTimeout(r.botT); r.botT = null; tourBack(r); break; }
        if (r.host === p.id && r.phase === 'play') {
          clearTimeout(r.timer); clearTimeout(r.botT); r.botT = null;
          if (r.g && r.g.hintT) clearTimeout(r.g.hintT);
          r.players = r.players.filter(q => q.online || q.bot);
          r.players.forEach(q => { q.hand = []; q.uno = false; });
          r.phase = 'lobby'; r.winner = null; r.winTeam = null; r.log = []; r.g = null; r.owed = 0; r.pending = null; r.catchable = null; r.deadline = 0;
        }
        break;
      case 'leave':
        ws.ctx = null; send(ws, { t: 'left' });
        if (p.spec) { r.specs = r.specs.filter(q => q !== p); break; }
        if (r.phase === 'lobby') return removePlayer(r, p);
        leaveGame(r, p); break;
      case 'kick': {
        if (r.host !== p.id || m.id === p.id) return;
        return kickPlayer(r, m.id);
      }
    }
    after(r);
  }
  ws.on('close', () => {
    if (STAFF) STAFF.onClose(ws);
    if (FZ && ws.fz) FZ.onClose(ws);
    if (WORLD) WORLD.close(ws);
    const c = ws.ctx; if (!c || c.p.ws !== ws) return;
    const { r, p } = c;
    p.online = false; p.ws = null;
    if (p.spec) { // المتفرج ياخذ مهلة يرجع فيها بنفس مكانه
      broadcast(r);
      return setTimeout(() => { if (!p.online && r.specs.includes(p)) { r.specs = r.specs.filter(q => q !== p); broadcast(r); } }, 60000);
    }
    if (r.phase === 'lobby') {
      // قبل كان ينشال من اللوبي على طول، فلو الجوال قطع ثانية (طلع من التطبيق مثلاً) يرجع متفرج أو يطلب كلمة السر
      broadcast(r);
      return setTimeout(() => { if (!p.online && r.phase === 'lobby' && r.players.includes(p) && rooms.get(r.code) === r) removePlayer(r, p); }, 60000);
    }
    // كل الناس (مو البوتات) طلعوا وسط اللعبة؟ نعطيهم ٥ دقايق يرجعون، وبعدها نقفل الغرفة ونوقف مؤقتاتها
    // (قبل كانت البوتات تحسب «موجودين» فالغرفة تبقى للأبد وتاكل ذاكرة ومعالج)
    const humansOn = () => r.players.some(q => !q.bot && q.online) || r.specs.some(q => q.online);
    if (!humansOn()) setTimeout(() => { if (!humansOn() && rooms.get(r.code) === r) closeRoom(r); }, +process.env.ROOM_IDLE_MS || 5 * 60e3);
    after(r);
  });
});

// نسمح بنبضتين ضايعة (دقيقة كاملة) قبل نقطع، عشان النت الضعيف بالجوال ما يطلّع اللاعب على أول تعليقة
setInterval(() => wss.clients.forEach(w => { if (w.dead) { w.miss = (w.miss || 0) + 1; if (w.miss >= 2) return w.terminate(); } w.dead = true; try { w.ping(); } catch {} }), 30000);
// نسخة جديدة تبي تستلم، أو انقطعنا: نقفل الباب بنفس اللحظة قبل ما ينحفظ آخر شي. المتصفح يعيد الاتصال لحاله ويروح للجديدة
STORE.onClose(w => { OPEN = false; console.log('قفلنا الموقع:', w); wss.clients.forEach(c => { try { c.close(1013, 'loading'); } catch {} }); });
STORE.onGone(() => process.exit(1)); // Render يشغّلها من جديد وتقرا البيانات الجديدة
if (STORE.on) PTS.ready.then(() => { adm(); return STORE.settled(); }).then(() => { if (STORE.health().role !== 'lead') return; OPEN = true; GUARD.opened(); console.log('البيانات جاهزة، فتحنا الموقع بعد', Date.now() - BOOT, 'مللي'); });
server.listen(PORT, () => console.log(`ترتيب شغّال على http://localhost:${PORT}`));

// شبكة أمان: خطأ في لعبة وحدة ما يطيّح السيرفر كامل (ويطلّع كل الغرف)
for (const o of [process.stdout, process.stderr]) o.on('error', () => {}); // لو انقطع مسار اللوق ما يدور السيرفر على نفسه
process.on('uncaughtException', e => { console.error('uncaught', e); if (e && (e.code === 'EADDRINUSE' || e.code === 'EACCES')) process.exit(1); });
process.on('unhandledRejection', e => console.error('unhandled', e));
// ريندر يرسل SIGTERM قبل ما يطفي السيرفر ويعطينا 30 ثانية: نقفل، ونحفظ آخر شي، ونسلّم الكتابة للي بعدنا
let bye = false; const quit = () => { if (bye) return; bye = true; STORE.drain('إيقاف').catch(() => {}).finally(() => process.exit(0)); setTimeout(() => { STORE.dump('ما لحقنا نحفظ'); process.exit(0); }, +process.env.QUIT_MS || 27000); };
process.on('SIGTERM', quit); process.on('SIGINT', quit);
