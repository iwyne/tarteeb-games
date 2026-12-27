// قاعدة الاختبار: وهمية بنفس قواعد PostgREST، أو PostgREST حقيقي معزول (PGREST=http://127.0.0.1:المنفذ). ومعها وسيط يأخّر ويقطع الطلبات.
if (process.platform === 'win32') { console.log('هالاختبار يحتاج لينكس أو ماك: ويندوز ما فيه إشارات الإيقاف اللي يستعملها Render'); process.exit(2); }
const http = require('http'), W = ms => new Promise(r => setTimeout(r, ms));
const GW = process.env.SBGW || '', REAL = GW || process.env.PGREST || ''; if (REAL && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(REAL)) { console.log('لا: الاختبار على هالجهاز بس'); process.exit(1); }
// ===== القاعدة =====
const KV = new Map(); // الوهمية: نفس قواعد PostgREST اللي نستعملها، وكل طلب ذري
function mock(q, r) {
  let b = ''; q.on('data', d => b += d); q.on('end', () => {
    const u = new URL(q.url, 'http://x'), P = u.searchParams, pref = q.headers.prefer || '', send = (c, o) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(o == null ? '' : JSON.stringify(o)); };
    const kf = P.get('k'), tf = P.get('t'), bs = s => s.replace(/\\(.)/g, '$1'), hit = k => !kf || kf === 'neq.' ? true : kf.startsWith('eq.') ? k === kf.slice(3) : kf.startsWith('like.') ? k.startsWith(bs(kf.slice(5).replace(/\*$/, ''))) : kf.slice(4, -1).match(/"(?:[^"\\]|\\.)*"|[^,]+/g).map(x => x[0] === '"' ? bs(x.slice(1, -1)) : x).includes(k);
    const T = x => Date.parse(x), th = t => !tf || (tf.startsWith('lt.') ? T(t) < T(tf.slice(3)) : T(t) === T(tf.slice(3))), row = (k, x) => ({ k, v: x.v, t: x.t, h: x.v && x.v.h });
    if (/\\u0000|\\ud[89a-f][0-9a-f]{2}/i.test(b)) return send(400, { message: 'unsupported Unicode escape sequence' });
    if (q.method === 'GET') { const [a, z] = (q.headers.range || '0-999').split('-').map(Number); return send(200, [...KV].filter(([k]) => hit(k)).sort((x, y) => x[0] < y[0] ? -1 : 1).slice(a, z + 1).map(([k, x]) => row(k, x))); }
    if (q.method === 'POST') { const R = []; for (const x of JSON.parse(b)) { if (KV.has(x.k) && pref.includes('ignore')) continue; KV.set(x.k, { v: x.v, t: x.t }); R.push(row(x.k, x)); } return send(201, pref.includes('minimal') ? null : R); }
    const R = []; for (const [k, x] of [...KV]) if (hit(k) && th(x.t)) { if (q.method === 'DELETE') { KV.delete(k); R.push(row(k, x)); } else { const m = JSON.parse(b), y = { v: m.v, t: m.t }; KV.set(k, y); R.push(row(k, y)); } } send(200, R);
  });
}
// SBGW: بيئة Supabase محلية كاملة (بوابة المفاتيح وPostgREST والأدوار). الاختبار يمر من نفس الباب اللي يمر منه الموقع
const PRE = GW ? '/rest/v1' : '', AH = GW ? { apikey: 'sb_secret_test' } : {};
let DB = REAL; const base = 15000 + (process.pid % 160) * 100; let port = base;
const direct = (qs, o = {}) => fetch(DB + PRE + '/kv' + qs, { ...o, headers: { 'Content-Type': 'application/json', ...AH, ...o.headers } }).then(async r => { const t = await r.text(); if (!r.ok) throw new Error(t); return t ? JSON.parse(t) : null; });
const db = { get: async k => { const r = await direct('?select=v&k=eq.' + encodeURIComponent(k)); return r[0] ? r[0].v : undefined; }, set: (k, v, t = new Date()) => direct('', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ k, v, t: new Date(t).toISOString() }]) }), all: p => direct('?select=k,v&k=like.' + encodeURIComponent(p) + '*'), wipe: () => direct('?k=neq.', { method: 'DELETE' }) };

// ===== وسيط الأعطال =====
// rule(معلومات الطلب) ترجّع: {delay} قبل ما يوصل، {fail, code} يرفض، {lose} يوصل للقاعدة بس الرد يضيع، {hang} يعلق، {empty} يرد «تمام» وما كتب شي (مثل RLS)
function link() {
  const L = { rule: null, reqs: 0, down: false, port: ++port, log: [] };
  L.srv = http.createServer((q, r) => { const c = []; q.on('data', d => c.push(d)); q.on('end', async () => {
    const body = Buffer.concat(c), i = { n: ++L.reqs, m: q.method, url: decodeURIComponent(q.url), body: body.toString() }; L.log.push(i); const a = L.down ? { fail: 1 } : (L.rule && L.rule(i)) || {};
    if (a.hang) return; if (a.empty) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('[]'); } if (a.delay) await W(a.delay); if (a.fail || L.down) { r.writeHead(a.code || 503); return r.end(a.body || 'down'); }
    if (L.store && q.url.startsWith('/storage/')) { const f = http.request({ host: '127.0.0.1', port: L.store, path: q.url, method: q.method }, z => { r.writeHead(z.statusCode); z.pipe(r); }); return f.end(body); } const t = new URL(DB), h = { ...q.headers, host: t.host }; if (!GW) delete h.apikey; const f = http.request({ host: t.hostname, port: t.port, path: GW ? q.url : q.url.replace('/rest/v1', ''), method: q.method, headers: h }, z => { const d = []; z.on('data', x => d.push(x)); z.on('end', () => { if (a.lose) return r.destroy(); r.writeHead(z.statusCode, { 'content-type': 'application/json' }); r.end(Buffer.concat(d)); }); }); f.on('error', () => { r.writeHead(502); r.end(); }); f.end(body);
  }); }).listen(L.port, '127.0.0.1'); return L;
}
const start = async () => { if (!REAL) { http.createServer(mock).listen(base, '127.0.0.1'); DB = 'http://127.0.0.1:' + base; await W(50); } else await db.wipe(); console.log(GW ? 'على بيئة Supabase محلية' : REAL ? 'على PostgREST حقيقي' : 'على قاعدة وهمية'); };
module.exports = { REAL, db, link, start, W, nextPort: () => ++port };
