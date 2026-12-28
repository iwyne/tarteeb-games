// Every world message the server can send must be let through by app.js, and handled by the realm client.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const m = rd('public/app.js').match(/if \((\/\^w\([^/]+\)\$\/)\.test\(m\.t\)\)/); if (!m) { console.log('FAIL  app.js filter not found'); process.exit(1); }
const rx = new RegExp(m[1].slice(1, -1)), cl = fs.readdirSync(path.join(root, 'public/realm')).filter(f => f.endsWith('.js')).map(f => rd('public/realm/' + f)).join('\n'), ts = new Set();
for (const f of ['world.js', 'realm.js', 'realms.js']) for (const q of rd(f).matchAll(/(?:send\([^{;]*|cast\([^{;]*|sendK?\([^{;]*|= )\{ ?t: '(w[a-z0-9]+)'/g)) ts.add(q[1]);
let bad = 0; for (const t of [...ts].sort()) { const a = rx.test(t), b = cl.includes(`'${t}'`); if (!a || !b) bad++; console.log((a && b ? 'OK    ' : 'FAIL  ') + t, a ? '' : 'blocked in app.js', b ? '' : 'no client handler'); }
if (!ts.has('w4')) { bad++; console.log('FAIL  w4 not seen'); } console.log(bad ? `FAILED ${bad}` : `ALL ${ts.size} OK`); process.exit(bad ? 1 : 0);
