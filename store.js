// حفظ دائم للنقاط والملفات الشخصية والمعرض.
// لو فيه SUPABASE_URL و SUPABASE_KEY (مفتاح service_role) نحفظ بجدول kv (k text, v jsonb) وبـ Storage (bucket اسمه gallery، عام).
// ولو ما فيه، نحفظ بملفات data/ (تنمسح مع كل نشر بريندر المجاني).
const fs = require('fs'), path = require('path');
const SB = String(process.env.SUPABASE_URL || '').trim().replace(/^['"]|['"]$/g, '').replace(/\/(rest\/v1)?\/*$/, ''), KEY = String(process.env.SUPABASE_KEY || '').trim().replace(/^['"]|['"]$/g, ''), BUCKET = process.env.SUPABASE_BUCKET || 'gallery';
const ON = !!(SB && KEY);
const DIR = process.env.STORE_DIR || path.join(__dirname, 'data');
const KVF = path.join(DIR, 'kv.json'), FDIR = path.join(DIR, 'files');
// المفاتيح الجديدة (sb_secret_...) مو JWT فتنرسل بـ apikey بس، والقديمة (service_role eyJ...) بالاثنين
const H = (x = {}) => Object.assign(KEY.startsWith('sb_') ? { apikey: KEY } : { apikey: KEY, Authorization: 'Bearer ' + KEY }, x);

let KV = {}; // نسخة الملفات بالذاكرة (لما ما فيه سوبابيس)
if (!ON) { try { KV = JSON.parse(fs.readFileSync(KVF, 'utf8')) || {}; } catch {} }
let kvT = null; const kvSave = () => { clearTimeout(kvT); kvT = setTimeout(() => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(KVF, JSON.stringify(KV)); } catch (e) { console.error('store save', e.message); } }, 1500); };

// الكتابة تتجمّع وتنرسل دفعة وحدة كل ثانيتين
// سبب الخطأ الحقيقي (fetch failed لحاله ما يفيد): ENOTFOUND = الرابط غلط أو المشروع انحذف، ECONNREFUSED/TIMEOUT = المشروع موقف
const why = e => { const c = e && e.cause; return (String(e && e.message || e) + (c ? ' (' + (c.code || c.message || c) + ')' : '')).slice(0, 160); };
const dirty = new Map(); let flushT = null, flushing = null; const HS = { okAt: 0, errAt: 0, err: '', writes: 0 }; // صحة الحفظ للوحة الأدمن
async function flush() {
  flushT = null; if (!dirty.size) return;
  const rows = [...dirty].map(([k, v]) => ({ k, v, t: new Date().toISOString() })); dirty.clear();
  for (let i = 0; i < rows.length; i += 200) {
    const part = rows.slice(i, i + 200);
    try {
      const r = await fetch(`${SB}/rest/v1/kv`, { method: 'POST', headers: H({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(part) });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      HS.okAt = Date.now(); HS.writes += part.length;
    } catch (e) { console.error('store flush', e.message); HS.errAt = Date.now(); HS.err = why(e); part.forEach(x => { if (!dirty.has(x.k)) dirty.set(x.k, x.v); }); schedule(15000); return; }
  }
}
// ===== القراءة الآمنة =====
// وقت التشغيل: ما نرجّع «فاضي» لو القاعدة ما ردت، ننتظرها لين ترد (وإلا ينكتب ملف جديد فوق ملف اللاعب القديم).
// بعد التشغيل: 4 محاولات، ولو فشلت كلها نقفل الكتابة على نفس المفتاح لين ينقرا صح.
let up = !ON, waiting = null, inflight = 0; const BAD = new Set(), nap = ms => new Promise(r => setTimeout(r, ms));
const alive = () => up ? Promise.resolve() : waiting || (waiting = (async () => {
  for (let n = 0; !up; n++) {
    try { const r = await fetch(`${SB}/rest/v1/kv?select=k&limit=1`, { headers: H(), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('' + r.status); await r.text(); up = true; if (n) console.log('store: رجعت القاعدة بعد', n, 'محاولة'); }
    catch (e) { HS.errAt = Date.now(); HS.err = why(e); if (n % 6 === 0) console.error('store wait', why(e)); await nap(Math.min(10000, 700 * 2 ** Math.min(n, 4))); }
  }
})());
async function readPage(prefix, from) {
  const q = `${SB}/rest/v1/kv?select=k,v&k=like.${encodeURIComponent(prefix.replace(/[%_]/g, m => '\\' + m))}*&order=k`;
  for (let n = 0; ; n++) {
    try { const r = await fetch(q, { headers: H({ Range: `${from}-${from + 999}`, 'Range-Unit': 'items' }), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('store load ' + r.status + ' ' + (await r.text()).slice(0, 200)); return await r.json(); }
    catch (e) { HS.errAt = Date.now(); HS.err = why(e); if (n >= 3) throw e; await nap([400, 1200, 3000][n]); }
  }
}
const blocked = k => { if (!BAD.size) return false; for (const p of BAD) if (k.startsWith(p)) return true; return false; };
function schedule(ms = 2000) { if (!flushT) flushT = setTimeout(() => { flushing = flush(); }, ms); }

module.exports = {
  on: ON,
  health() { let host = ''; try { host = ON ? new URL(SB).host : ''; } catch { host = 'رابط غلط'; } return { on: ON, host, keyType: !KEY ? '' : KEY.startsWith('sb_secret') ? 'secret' : KEY.startsWith('sb_publishable') ? 'publishable (غلط، لازم secret)' : KEY.startsWith('eyJ') ? 'jwt' : 'غير معروف', pending: dirty.size, locked: BAD.size, ...HS }; },
  // فحص حي: نكتب مفتاح صغير ونقراه
  async probe() {
    const k = 'health:probe', v = Date.now(); if (!ON) return { ok: true, local: true };
    try { new URL(SB); } catch { return { ok: false, err: 'SUPABASE_URL مو رابط صحيح، لازم يكون مثل https://xxxx.supabase.co' }; }
    let st; try { const r = await fetch(`${SB}/rest/v1/kv?select=k&limit=1`, { headers: H(), signal: AbortSignal.timeout(10000) }); st = r.status; if (!r.ok) return { ok: false, status: st, err: (r.status === 401 || r.status === 403 ? 'المفتاح مرفوض: ' : r.status === 404 ? 'جدول kv مو موجود: ' : '') + (await r.text()).slice(0, 140) }; }
    catch (e) { return { ok: false, err: why(e) }; }
    try { this.put(k, v); await this.flushNow(); const got = await this.get(k); return { ok: got === v, status: st, err: got === v ? '' : HS.err || 'كتبنا وما رجع نفس الشي' }; } catch (e) { return { ok: false, err: why(e) }; }
  },
  // كل المفاتيح اللي تبدأ بـ prefix
  async load(prefix) {
    if (!ON) { const o = {}; for (const k in KV) if (k.startsWith(prefix)) o[k] = KV[k]; return o; }
    inflight++;
    try {
      await alive(); const o = {}; let from = 0;
      for (;;) { const rows = await readPage(prefix, from); rows.forEach(x => { o[x.k] = x.v; }); if (rows.length < 1000) break; from += 1000; }
      BAD.delete(prefix); return o;
    } catch (e) { if (prefix) BAD.add(prefix); throw e; }
    finally { inflight--; }
  },
  async get(k) { if (!ON) return KV[k] == null ? null : KV[k]; const o = await this.load(k); return o[k] == null ? null : o[k]; },
  put(k, v) {
    if (!ON) { KV[k] = v; return kvSave(); }
    if (blocked(k)) { HS.blocked = (HS.blocked || 0) + 1; return console.error('store: ما كتبنا', k.slice(0, 40), 'لأن قراءته فشلت'); }
    dirty.set(k, v); schedule();
  },
  // جاهز = القاعدة ردت وكل قراءات التشغيل خلصت
  async settled() { await alive(); while (inflight) await nap(60); },
  async del(k) {
    if (!ON) { delete KV[k]; return kvSave(); }
    dirty.delete(k);
    try { await fetch(`${SB}/rest/v1/kv?k=eq.${encodeURIComponent(k)}`, { method: 'DELETE', headers: H() }); } catch (e) { console.error('store del', e.message); }
  },
  async flushNow() { clearTimeout(flushT); await flush(); if (flushing) await flushing; },
  // الملفات (صور المعرض ولقطات التسريع)
  async putFile(p, buf, type = 'application/octet-stream') {
    if (!ON) { const f = path.join(FDIR, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); return; }
    const r = await fetch(`${SB}/storage/v1/object/${BUCKET}/${p}`, { method: 'POST', headers: H({ 'Content-Type': type, 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }), body: buf });
    if (!r.ok) throw new Error('upload ' + r.status + ' ' + (await r.text()).slice(0, 200));
  },
  getFileLocal(p) { if (ON) return null; try { return fs.readFileSync(path.join(FDIR, p)); } catch { return null; } },
  fileUrl(p) { return ON ? `${SB}/storage/v1/object/public/${BUCKET}/${p}` : null; },
  async delFiles(list) {
    if (!list.length) return;
    if (!ON) { list.forEach(p => { try { fs.rmSync(path.join(FDIR, p), { force: true }); } catch {} }); return; }
    try { await fetch(`${SB}/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: H({ 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: list }) }); } catch (e) { console.error('store delFiles', e.message); }
  }
};
// نبقي سوبابيس صاحي: المشروع المجاني يوقف لو ما صار عليه نشاط أسبوع، فنكتب مفتاح صغير كل ١٢ ساعة
if (ON) { const ping = () => module.exports.put('health:alive', Date.now()); setTimeout(ping, 60e3); setInterval(ping, 12 * 3600e3).unref(); }
