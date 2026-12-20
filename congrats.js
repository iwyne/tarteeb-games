// عداد «مبروك» (الرسالة الجانبية بالصفحة الرئيسية). kv 'cong' = { t: كل الضغطات, d: { جهاز: عدد } }
const MAXD = 60000, PER = 2000;
module.exports = ({ STORE }) => {
  let S = { t: 0, d: {} };
  const ready = STORE.get('cong').then(o => { if (o && typeof o === 'object' && o.d) S = { t: +o.t || 0, d: o.d }; }).catch(() => {});
  const stat = dev => ({ people: Object.keys(S.d).length, total: S.t, mine: dev && S.d[dev] || 0 });
  async function handle(req, res) {
    const json = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    const u = new URL(req.url, 'http://x'); await ready;
    if (req.method === 'GET') { const dev = String(u.searchParams.get('dev') || ''); return json(200, stat(/^[a-z0-9]{8,40}$/.test(dev) ? dev : '')); }
    if (req.method === 'POST') {
      let s = ''; await new Promise(ok => { req.on('data', d => { s += d; if (s.length > 512) req.destroy(); }); req.on('end', ok); req.on('close', ok); });
      let m; try { m = JSON.parse(s); } catch { return json(400, {}); }
      const dev = String(m.dev || ''), n = Math.max(1, Math.min(20, Math.floor(+m.n) || 1)); if (!/^[a-z0-9]{8,40}$/.test(dev)) return json(400, {});
      if (!(dev in S.d) && Object.keys(S.d).length >= MAXD) return json(200, stat(dev));
      const cur = S.d[dev] || 0, add = Math.max(0, Math.min(n, PER - cur)); S.d[dev] = cur + add; S.t += add; STORE.put('cong', S);
      return json(200, stat(dev));
    }
    return json(405, {});
  }
  return { handle };
};
