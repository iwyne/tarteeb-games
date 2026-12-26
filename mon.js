// مراقبة التشغيل: أرقام مجمّعة بالساعة بس. ما نحفظ اسم ولا حساب ولا IP ولا نص كتبه أحد، ولا نستخدم أي خدمة برا.
// تنعرض بلوحة الإدارة (/admin ← المراقبة). آخر 14 يوم.
const KEEP = 14 * 24, HOUR = 3600e3;
// الأحداث المسموحة من المتصفح (public/ev.js). أي شي غيرها ينرمي
const EV = { new: 'زائر جديد', go_city: 'اختار المدينة', go_play: 'اختار اللعب', about: 'فتح صفحة التعريف', city: 'بدأ تحميل المدينة', city_ok: 'دخل المدينة', city_fail: 'المدينة ما تحمّلت', coach_ok: 'خلّص الإرشاد', coach_skip: 'تخطى الإرشاد', js_fail: 'ملف ما تحمّل', slow: 'أقل من 20 إطار', lost: 'انقطع اتصاله', back: 'رجع بعد انقطاع', help: 'فتح المساعدة', bug: 'أرسل بلاغ' };
const BUY = /^\/api\/(buy|mkt\/buy|world\/(shop|buy|pet|souq\/buy)|bx|zb|gift)$/;
module.exports = ({ STORE, wss, rooms, city = () => 0 }) => {
  let H = {}, lag = 0, last = Date.now(), dirty = false; const hk = () => Math.floor(Date.now() / HOUR);
  const cur = () => { const k = hk(); if (!H[k]) { H[k] = { p: 0, c: 0, r: 0, lag: 0, mem: 0, n: {}, be: {}, se: {} }; const ks = Object.keys(H).map(Number).sort((a, b) => a - b); while (ks.length > KEEP) delete H[ks.shift()]; } return H[k]; };
  const inc = (o, k, max = 40) => { k = String(k).slice(0, 60); if (o[k] || Object.keys(o).length < max) o[k] = (o[k] || 0) + 1; dirty = true; };
  STORE.get('ops:mon').then(v => { if (v && typeof v === 'object') for (const k in v) { const a = v[k], b = H[k]; if (!b) H[k] = a; else { for (const x of ['p', 'c', 'r', 'lag', 'mem']) b[x] = Math.max(b[x], a[x] || 0); for (const g of ['n', 'be', 'se']) for (const x in a[g] || {}) b[g][x] = (b[g][x] || 0) + a[g][x]; } } }).catch(() => {});
  setInterval(() => { const n = Date.now(), d = Math.max(0, n - last - 500); last = n; lag = lag * .8 + d * .2; const h = cur(); if (d > h.lag) h.lag = Math.round(d); }, 500).unref();
  setInterval(() => { const h = cur(); h.p = Math.max(h.p, wss.clients.size); h.c = Math.max(h.c, city()); h.r = Math.max(h.r, rooms.size); h.mem = Math.max(h.mem, Math.round(process.memoryUsage().rss / 1048576)); dirty = true; }, 15e3).unref();
  const save = () => { if (dirty) { dirty = false; STORE.put('ops:mon', H); } }; setInterval(save, 5 * 60e3).unref(); if (STORE.onLast) STORE.onLast(save);
  const e0 = console.error; console.error = (...a) => { try { inc(cur().se, String(a[0]).replace(/[\d]+/g, '#').slice(0, 50)); } catch {} e0(...a); }; // عدد أخطاء السيرفر حسب النوع
  return {
    lag: () => Math.round(lag), city: () => city(),
    ev(k) { if (EV[k]) inc(cur().n, k); },
    api(path, code, o) { if (BUY.test(path)) { if (code >= 400 || (o && o.err)) inc(cur().be, (o && o.err) || code); else inc(cur().n, 'buy_ok'); } else if (code >= 500) inc(cur().se, path + ' ' + code); },
    view() { cur(); return { names: { ...EV, buy_ok: 'شراء نجح' }, h: Object.entries(H).map(([k, v]) => ({ t: +k * HOUR, ...v })).sort((a, b) => a.t - b.t) }; }
  };
};
