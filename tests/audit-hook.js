// ينركّب مع السيرفر وقت الاختبار بس (node -r): يقارن كل حساب بالذاكرة مع آخر نسخة راحت للحفظ، ويكتب أي تغيير ما راح للحفظ خلال ثانية.
//   AUDIT_LOG=/tmp/unsaved.txt NODE_OPTIONS="-r /المسار/tests/audit-hook.js" node tests/activities.test.js
const Module = require('module'), fs = require('fs'), load = Module._load, OUT = process.env.AUDIT_LOG; let PTS = null, ST = null; const saved = new Map(), prev = new Map(), seen = new Set();
Module._load = function (id, parent, main) {
  const x = load.call(this, id, parent, main);
  if (/(^|\/)store$/.test(id) && !ST && x && x.put) {
    ST = x; const put = x.put, ld = x.load; x.put = function (k, v) { if (k.startsWith('u:')) saved.set(k.slice(2), JSON.stringify(v)); return put.call(this, k, v); };
    x.load = async function (p) { const o = await ld.call(this, p); if (p === 'u:') for (const k in o) saved.set(k.slice(2), JSON.stringify(o[k])); return o; };
  }
  if (/(^|\/)points$/.test(id) && typeof x === 'function') { if (x.hooked) return x; const f = Object.assign((...a) => (PTS = x(...a)), { hooked: 1 }); require.cache[Module._resolveFilename(id, parent)].exports = f; return f; }
  return x;
};
const diff = (a, b, p = '') => { if (JSON.stringify(a) === JSON.stringify(b)) return []; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [`${p}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`.slice(0, 200)]; return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b[k], p ? p + '.' + k : k)); };
const check = () => { const L = [], START = /^(ms|sp|lc|wq|tq|invw|zb\.(pid|ss|ms)|zb): undefined/; if (PTS) for (const [k, s] of saved) { const u = PTS.user(k); if (!u) continue; const j = JSON.stringify(u); if (j === s) { prev.delete(k); continue; } if (prev.get(k) !== s) { prev.set(k, s); continue; } for (const d of diff(JSON.parse(s), JSON.parse(j))) { if (START.test(d)) continue; /* قيم بداية ثابتة تنحسب من التاريخ، ما فيها رصيد */ const t = d.replace(/:.*/, '').replace(/\.\d+(?=\.|$)/g, '.#'); L.push(d); if (!seen.has(t)) { seen.add(t); if (OUT) fs.appendFileSync(OUT, d + '\n'); } } } return L; };
if (OUT) setInterval(check, 500).unref();
process.on('message', m => {
  if (m === 'purge') return ST.purge('rid:', Date.now() - 48 * 3600e3).catch(e => console.error('purge', e.message));
  if (m === 'diff') { prev.clear(); check(); process.send({ t: 'diff', L: check() }); }
});
