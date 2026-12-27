// فحص النسخ الاحتياطية واسترجاعها.
//   node tools/backup.js check  <ملف.json.gz>                 يفحص النسخة ويلخصها (ما يتصل بشي)
//   node tools/backup.js player <ملف.json.gz> <اسم أو رقم>     يطلع بيانات لاعب واحد من النسخة
//   node tools/backup.js restore <ملف.json.gz> <مفتاح> [--yes]  يرجّع مفتاح واحد. بدون --yes يعرض الفرق بس
//   node tools/backup.js restore <ملف.json.gz> ALL --yes --i-am-sure   يرجّع كل شي. اقفل الموقع بـ MAINTENANCE=1 قبلها
// الاسترجاع يحتاج SUPABASE_URL و SUPABASE_KEY بنفس نافذة الأوامر، وما ينحفظون بأي مكان. ما يحذف شي: يكتب فوق المفاتيح اللي بالنسخة بس
// النسخة اللي تنزّلها من لوحة الإدارة مفكوكة جاهزة. واللي تاخذها من Supabase Storage مباشرة مشفّرة: حط SESSION_SECRET بنفس النافذة
const fs = require('fs'), zlib = require('zlib'), crypto = require('crypto'); const [, , op, file, arg, ...fl] = process.argv, die = m => { console.log(m); process.exit(1); };
if (!op || !file) die('اكتب: node tools/backup.js check <ملف.json.gz>');
let B; try { const f = fs.readFileSync(file); B = JSON.parse(zlib.gunzipSync(require('../seal').unseal(f) || f)); } catch (e) { die('النسخة خربانة أو مو ملف نسخة: ' + e.message); }
const kv = B.kv || {}, SIDE = Object.keys(kv).filter(k => k.startsWith('sys:rescue:')), K = Object.keys(kv).filter(k => !k.startsWith('sys:')), pid = k => crypto.createHash('sha256').update('tarteeb|' + k).digest('base64url').slice(0, 10), U = K.filter(k => k.startsWith('u:'));
if (op === 'check') {
  const bad = U.filter(k => !kv[k] || typeof kv[k] !== 'object' || !Number.isFinite(+(kv[k].bal || 0))), n = p => K.filter(k => k.startsWith(p)).length;
  console.log(`التاريخ: ${new Date(B.at).toISOString()}\nالمفاتيح: ${K.length} (المكتوب بالنسخة ${B.n}، ومنها ${SIDE.length} على جنب)\nاللاعبين: ${U.length}، منهم خربان ${bad.length}\nمجموع الأرصدة: ${U.reduce((a, k) => a + (+kv[k].bal || 0), 0)}\nعندهم مشتريات مدينة: ${U.filter(k => (kv[k].wi || []).length).length}، رفقاء: ${U.filter(k => (kv[k].pets || []).length).length}\nالبيوت: ${n('home:')}، قوائم الربع: ${n('fr:')}، ألعاب محفوظة: ${n('saves:')}`);
  const ok = Object.keys(kv).length === B.n && K.length > 0 && !bad.length; console.log(ok ? 'النسخة سليمة' : 'انتبه: النسخة فيها مشكلة'); process.exit(ok ? 0 : 1);
}
if (op === 'player') { const L = U.filter(k => pid(k.slice(2)) === arg || String(kv[k].n || '').trim() === arg || String(kv[k].un || '').toLowerCase() === String(arg).toLowerCase()); if (!L.length) die('ما لقيناه بالنسخة'); L.forEach(k => { const u = kv[k]; console.log(`${u.n}  رقمه ${pid(k.slice(2))}  الرصيد ${u.bal || 0}  مفتاحه ${k}\n  مشتريات المدينة: ${(u.wi || []).join(', ') || '-'}\n  رفقاء: ${(u.pets || []).join(', ') || '-'}\n  تجميل: ${(u.own || []).length}، هدايا: ${(u.rw || []).length}`); });
  SIDE.forEach(s => (kv[s].rows || []).filter(r => L.includes(r.k)).forEach(r => console.log(`  على جنب (${new Date(kv[s].at).toISOString()}، ${kv[s].why}): رصيد ${r.v && r.v.bal}، مشتريات ${(r.v && r.v.wi || []).join(', ') || '-'}`))); process.exit(0); }
if (op !== 'restore' || !arg) die('ما فهمت الأمر، شوف أول الملف');
const URL_ = String(process.env.SUPABASE_URL || '').replace(/\/+$/, ''), KEY = String(process.env.SUPABASE_KEY || ''); if (!URL_ || !KEY) die('حط SUPABASE_URL و SUPABASE_KEY بنافذة الأوامر أول');
const H = { apikey: KEY, ...(KEY.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + KEY }), 'Content-Type': 'application/json' }, all = arg === 'ALL', L = all ? K : [arg]; if (!all && !(arg in kv)) die('المفتاح مو موجود بالنسخة');
(async () => {
  if (!all) { const r = await fetch(`${URL_}/rest/v1/kv?select=k,v&k=eq.${encodeURIComponent(arg)}`, { headers: H }); if (!r.ok) die('القاعدة ردت ' + r.status); const c = (await r.json()).find(x => x.k === arg); console.log('الحين :', JSON.stringify(c ? c.v : null).slice(0, 400)); console.log('النسخة:', JSON.stringify(kv[arg]).slice(0, 400)); }
  if (!fl.includes('--yes') || (all && !fl.includes('--i-am-sure'))) die(`\nما انكتب شي. ${all ? `بيكتب فوق ${L.length} مفتاح. ` : ''}عشان ينفذ زد ${all ? '--yes --i-am-sure' : '--yes'}`);
  for (let i = 0; i < L.length; i += 200) { const r = await fetch(`${URL_}/rest/v1/kv`, { method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(L.slice(i, i + 200).map(k => ({ k, v: kv[k], t: new Date().toISOString() }))) }); if (!r.ok) die(`وقف عند ${i}: القاعدة ردت ${r.status}. اللي قبله انكتب`); }
  console.log('رجع', L.length, 'مفتاح. أعد تشغيل الموقع من Render عشان يقراها من جديد');
})().catch(e => die('خطأ: ' + e.message));
