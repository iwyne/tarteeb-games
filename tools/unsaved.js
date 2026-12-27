// يقرا اللي ما انحفظ لو السيرفر طفى والقاعدة رافضة الكتابة (سطور store-unsaved باللوق، أو ملف data/unsaved-*.txt).
//   SESSION_SECRET=... node tools/unsaved.js render-log.txt out.json
// يفك التشفير ويكتب ملف على جهازك بس. ما يتصل بالقاعدة وما يغيّر فيها شي.
// out.json فيه بيانات لاعبين ودخول زوار: لا ترسله لأحد، وامسحه لما تخلص. ولا ترجّعه للقاعدة بالجملة، لأن اللاعب يمكن أعاد العملية بعدها.
const fs = require('fs'), zlib = require('zlib'), crypto = require('crypto'), { unseal } = require('../seal'), [, , f, out] = process.argv;
if (!f || !(process.env.SESSION_SECRET || process.env.SUPABASE_KEY)) { console.log('الاستعمال: SESSION_SECRET=... node tools/unsaved.js <ملف اللوق> [out.json]'); process.exit(1); }
const M = {}, tag = k => (/^[a-z]+:/.exec(k) || [''])[0] + '#' + crypto.createHash('sha256').update(k).digest('hex').slice(0, 8);
for (const m of fs.readFileSync(f, 'utf8').matchAll(/store-unsaved (\w+) (\d+)\/(\d+) ([\w-]+)/g)) (M[m[1]] = M[m[1]] || { n: +m[3], p: {} }).p[m[2]] = m[4];
const all = []; for (const id in M) {
  const { n, p } = M[id], L = Array.from({ length: n }, (_, i) => p[i + 1]); if (L.some(x => !x)) { console.log(id, 'ناقص، الموجود', Object.keys(p).length, 'من', n); continue; }
  try { const o = JSON.parse(zlib.gunzipSync(unseal(Buffer.from(L.join(''), 'base64url')))); all.push({ id, ...o }); console.log(id, new Date(o.at).toISOString(), 'سجلات', o.rows.length, o.rows.map(r => tag(r.k)).join(' ')); } catch { console.log(id, 'ما انفك التشفير، تأكد من المفتاح'); }
}
if (out && all.length) { fs.writeFileSync(out, JSON.stringify(all, null, 1), { mode: 0o600 }); console.log('انكتب', out); }
