// مقاطع الأسبوع لزومبي الديرة: اللاعب يرفع «آخر 10 ثواني» والكل يصوّتون. الأسبوع يبدأ الأحد.
// الملفات zclip/<id>.<ext> بـ STORE، والبيانات kv 'zclip' = [{id,p,n,ext,t,wk,v:[pid],sz}]
const crypto = require('crypto'), Z = require('./public/zombie-meta.js');
const MAX = 10 * 1024 * 1024, TYPES = { webm: 'video/webm', mp4: 'video/mp4' };
const sniff = b => b.length > 12 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 ? 'webm' : b.length > 12 && b.slice(4, 8).toString() === 'ftyp' ? 'mp4' : null;
module.exports = ({ STORE, PTS, dCheck }) => {
  let L = []; const ready = STORE.get('zclip').then(o => { if (Array.isArray(o)) L = o; }).catch(() => {});
  const save = () => STORE.put('zclip', L), ups = new Map();
  const who = q => { const d = dCheck(q.dtok), dev = String(q.dev || '').slice(0, 40); return d ? 'd:' + d.id : dev ? 'v:' + dev : null; };
  const pub = (x, me) => ({ id: x.id, n: x.n, u: `/zclip/${x.id}.${x.ext}`, v: x.v.length, mine: x.p === me, voted: x.v.includes(me), t: x.t });
  async function handle(req, res) {
    const json = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    const u = new URL(req.url, 'http://x'); await ready;
    const mf = /^\/zclip\/([a-f0-9]{12})\.(webm|mp4)$/.exec(u.pathname);
    if (mf) { const x = L.find(q => q.id === mf[1]); if (!x || x.ext !== mf[2]) { res.writeHead(404); return res.end(); }
      const p = `zclip/${x.id}.${x.ext}`, ext = STORE.fileUrl(p); if (ext) { res.writeHead(302, { Location: ext, 'Cache-Control': 'public, max-age=86400' }); return res.end(); }
      const b = STORE.getFileLocal(p); if (!b) { res.writeHead(404); return res.end(); }
      const rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''), H = { 'Content-Type': TYPES[x.ext], 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400' };
      if (rg) { const s = rg[1] ? +rg[1] : b.length - +rg[2], e = rg[1] && rg[2] ? Math.min(+rg[2], b.length - 1) : b.length - 1; if (s >= b.length || s > e) { res.writeHead(416, { 'Content-Range': `bytes */${b.length}` }); return res.end(); }
        res.writeHead(206, { ...H, 'Content-Range': `bytes ${s}-${e}/${b.length}`, 'Content-Length': e - s + 1 }); return res.end(b.slice(s, e + 1)); }
      res.writeHead(200, { ...H, 'Content-Length': b.length }); return res.end(b);
    }
    const q = Object.fromEntries(u.searchParams), wk = Z.weekKey();
    if (u.pathname === '/api/zclip/list') { const k = who(q), me = k && PTS.pidOf(k), cur = L.filter(x => x.wk === wk).sort((a, b) => b.v.length - a.v.length || b.t - a.t), prev = L.filter(x => x.wk === wk - 1).sort((a, b) => b.v.length - a.v.length).slice(0, 3);
      return json(200, { list: cur.slice(0, 60).map(x => pub(x, me)), prev: prev.map(x => pub(x, me)) }); }
    if (u.pathname === '/api/zclip/up' && req.method === 'POST') {
      const k = who(q); if (!k) return json(400, { err: 'ما نعرفك' }); const pid = PTS.pidOf(k), now = Date.now(), h = (ups.get(pid) || []).filter(t => now - t < 864e5); if (h.length >= 5) return json(429, { err: 'رفعت 5 مقاطع اليوم، بكرة ارفع غيرها' });
      if (+req.headers['content-length'] > MAX) return json(413, { err: 'المقطع أكبر من 10 ميقا' });
      const chunks = []; let size = 0, big = false;
      await new Promise(ok => { req.on('data', d => { size += d.length; if (size > MAX) { big = true; req.destroy(); return ok(); } chunks.push(d); }); req.on('end', ok); req.on('error', ok); req.on('close', ok); });
      if (big) return json(413, { err: 'المقطع أكبر من 10 ميقا' });
      const b = Buffer.concat(chunks), ext = sniff(b); if (!ext) return json(415, { err: 'هذا مو مقطع من اللعبة' });
      const me = PTS.pub ? PTS.pub(k) : null, id = crypto.randomBytes(6).toString('hex'), x = { id, p: pid, n: String(q.n || (me && me.n) || 'لاعب').replace(/[<>\u0000-\u001f]/g, '').slice(0, 24), ext, t: now, wk, v: [], sz: b.length };
      try { await STORE.putFile(`zclip/${id}.${ext}`, b, TYPES[ext]); } catch (e) { console.error('zclip up', e.message); return json(500, { err: 'ما قدرنا نحفظه، جرّب مرة ثانية' }); }
      h.push(now); ups.set(pid, h); if (ups.size > 3000) ups.clear();
      L.push(x); const old = L.filter(c => c.wk < wk - 1); if (old.length) { STORE.delFiles(old.map(c => `zclip/${c.id}.${c.ext}`)); L = L.filter(c => c.wk >= wk - 1); }
      save(); return json(200, { ok: true, id });
    }
    if (u.pathname === '/api/zclip/vote' && req.method === 'POST') {
      let s = ''; await new Promise(ok => { req.on('data', d => { s += d; if (s.length > 2048) req.destroy(); }); req.on('end', ok); req.on('close', ok); });
      let m; try { m = JSON.parse(s); } catch { return json(400, {}); } const k = who(m); if (!k) return json(400, { err: 'ما نعرفك' }); const pid = PTS.pidOf(k);
      const x = L.find(c => c.id === String(m.id)); if (!x || x.wk !== wk) return json(404, { err: 'التصويت لمقاطع هالأسبوع بس' }); if (x.p === pid) return json(400, { err: 'ما تصوّت لمقطعك' });
      if (x.v.includes(pid)) x.v = x.v.filter(v => v !== pid); else x.v.push(pid); save(); return json(200, { ok: true, v: x.v.length, voted: x.v.includes(pid) });
    }
    if (u.pathname === '/api/zclip/del' && req.method === 'POST') {
      let s = ''; await new Promise(ok => { req.on('data', d => { s += d; if (s.length > 2048) req.destroy(); }); req.on('end', ok); req.on('close', ok); });
      let m; try { m = JSON.parse(s); } catch { return json(400, {}); } const k = who(m); if (!k) return json(400, {}); const pid = PTS.pidOf(k), x = L.find(c => c.id === String(m.id));
      if (!x || x.p !== pid) return json(403, { err: 'مو مقطعك' }); L = L.filter(c => c !== x); STORE.delFiles([`zclip/${x.id}.${x.ext}`]); save(); return json(200, { ok: true });
    }
    return json(404, {});
  }
  return { handle };
};
