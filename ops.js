// تشغيل الموقع: تقارير أخطاء اللاعبين + نسخة احتياطية يومية للبيانات
// الأخطاء: المتصفح يرسل POST /api/err (err.js)، ونجمعها حسب الرسالة والملف، وتنعرض بلوحة الإدارة
// النسخ: كل ٢٤ ساعة ننسخ كل جدول kv (مضغوط) للتخزين باسم عشوائي ما ينخمّن، ونخلي آخر ١٤ نسخة
const crypto = require('crypto'), zlib = require('zlib');
module.exports = ({ STORE }) => {
  // ===== الأخطاء =====
  let E = {}, eT = null;
  STORE.get('ops:errs').then(j => { if (j && typeof j === 'object') E = j; }).catch(() => {});
  const eNow = () => { if (eT) { clearTimeout(eT); eT = null; STORE.put('ops:errs', E); } }, eSave = () => { clearTimeout(eT); eT = setTimeout(eNow, 5000); }; if (STORE.onLast) STORE.onLast(eNow);
  const cl = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
  function report(o, ip) {
    if (!o || typeof o !== 'object') return;
    const msg = cl(o.msg, 300), src = cl(o.src, 160).replace(/^https?:\/\/[^/]+/, ''), key = crypto.createHash('sha1').update(msg + '|' + src + '|' + (o.line | 0)).digest('hex').slice(0, 12);
    if (!msg) return;
    const x = E[key] || (E[key] = { msg, src, line: o.line | 0, col: o.col | 0, n: 0, first: Date.now(), ips: [] });
    x.n++; x.last = Date.now(); x.stack = cl(o.stack, 900); x.page = cl(o.page, 120); x.game = cl(o.game, 30); x.ua = cl(o.ua, 160); x.vw = cl(o.vw, 20);
    const h = crypto.createHash('sha1').update(String(ip)).digest('hex').slice(0, 8); if (!x.ips.includes(h) && x.ips.length < 50) x.ips.push(h); // كم لاعب مختلف (بدون حفظ الـIP نفسه)
    const keys = Object.keys(E); if (keys.length > 300) keys.sort((a, b) => E[a].last - E[b].last).slice(0, keys.length - 300).forEach(k => delete E[k]);
    eSave();
  }
  const errList = () => Object.entries(E).map(([id, x]) => ({ id, ...x, users: x.ips.length, ips: undefined })).sort((a, b) => b.last - a.last);
  const errClear = id => { if (id) delete E[id]; else E = {}; eSave(); };

  // ===== بلاغات اللاعبين (صفحة المساعدة) =====
  let BG = []; STORE.get('ops:bugs').then(j => { if (Array.isArray(j)) BG = j.concat(BG).slice(0, 200); }).catch(() => {});
  const bHit = new Map(), KIND = { game: 'خلل بلعبة', city: 'خلل بالمدينة', buy: 'مشتريات أو رصيد', login: 'الدخول أو الحساب', other: 'شي ثاني' };
  function bug(o, ip, who) { // who: { pid, n } لو وافق يرفق حسابه
    const now = Date.now(), h = (bHit.get(ip) || []).filter(t => now - t < 3600e3); if (h.length >= 5) return { err: 'وصلتنا منك بلاغات كثيرة، جرّب بعد ساعة' };
    const x = cl(o && o.x, 600).trim(); if (x.length < 8) return { err: 'اكتب لنا أكثر شوي عشان نفهم المشكلة' };
    h.push(now); bHit.set(ip, h); if (bHit.size > 3000) bHit.clear();
    const b = { id: 'B' + crypto.randomBytes(3).toString('hex').toUpperCase(), t: now, k: KIND[o.k] ? o.k : 'other', x, ua: cl(o.ua, 160), vw: cl(o.vw, 12), ...(who || {}) }; BG.unshift(b); BG = BG.slice(0, 200); STORE.put('ops:bugs', BG); return { ok: true, id: b.id };
  }
  const bugs = () => BG.map(b => ({ ...b, kn: KIND[b.k] })), bugDone = id => { const b = BG.find(q => q.id === id); if (!b) return false; b.ok = b.ok ? 0 : 1; STORE.put('ops:bugs', BG); return true; };

  // ===== النسخ الاحتياطية =====
  let BK = []; STORE.get('ops:bk').then(j => { if (Array.isArray(j)) BK = j; }).catch(() => {});
  let running = false;
  async function backup(by) {
    if (running) return { err: 'فيه نسخة شغالة' }; running = true;
    try {
      if (STORE.flushNow && await STORE.flushNow() === false) throw new Error('فيه حفظ متأخر، جرّب بعد شوي');
      const all = await STORE.load(''); delete all['ops:errs']; for (const k in all) if (k.startsWith('rid:') || k === 'health:probe') delete all[k];
      const raw = Buffer.from(JSON.stringify({ at: Date.now(), n: Object.keys(all).length, kv: all })), gz = zlib.gzipSync(raw, { level: 9 });
      const d = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), name = `backups/${d}-${crypto.randomBytes(12).toString('hex')}.json.gz`;
      await STORE.putFile(name, STORE.seal(gz), 'application/octet-stream'); // مشفّرة دايم
      BK.unshift({ name, at: Date.now(), keys: Object.keys(all).length, size: gz.length, raw: raw.length, by: by || 'تلقائي' });
      const old = BK.slice(14); BK = BK.slice(0, 14); if (old.length && STORE.delFiles) STORE.delFiles(old.map(x => x.name));
      STORE.put('ops:bk', BK); return { ok: true, ...BK[0] };
    } catch (e) { console.error('backup', e.message); return { err: e.message }; }
    finally { running = false; }
  }
  async function getBackup(name) { // للمقدم بس (من لوحة الإدارة)، ما نعطي رابط مباشر
    const b = BK.find(x => x.name === name); if (!b) return null;
    const url = STORE.fileUrl(name); if (url) { const r = await fetch(url); if (!r.ok) return null; const f = Buffer.from(await r.arrayBuffer()); return STORE.unseal(f) || f; } // القديمة ما كانت مشفّرة
    const f = STORE.getFileLocal(name); return f && (STORE.unseal(f) || f);
  }
  // أول نسخة بعد ١٠ دقايق من التشغيل لو آخر وحدة أقدم من يوم، وبعدها نفحص كل ساعة
  const due = () => !BK[0] || Date.now() - BK[0].at > 23 * 3600e3;
  setTimeout(() => { if (due()) backup(); }, 10 * 60e3).unref();
  setInterval(() => { if (due()) backup(); }, 3600e3).unref();
  return { bug, bugs, bugDone, report, errList, errClear, backup, backups: () => BK, getBackup };
};
