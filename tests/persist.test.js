// اختبارات الحفظ: نسختين بنفس الوقت، كتابات متأخرة، أعطال القاعدة، وإعادة تشغيل.
//   node tests/persist.test.js                 على قاعدة وهمية داخل الاختبار
//   PGREST=http://127.0.0.1:55480 node tests/persist.test.js     على PostgREST وPostgreSQL حقيقيين (معزولين! الاختبار يمسح جدول kv)
// كل نسخة عملية مستقلة، وبينها وبين القاعدة وسيط يأخّر ويقطع الطلبات على كيفنا. ممنوع يشتغل على غير هالجهاز.
const cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
if (process.argv[2] === 'node') { // ===== نسخة من طبقة الحفظ =====
  const S = require('../store'), mem = {}; const out = o => process.send(o); S.onClose(w => out({ ev: 'close', w })); S.onGone(() => out({ ev: 'gone' })); S.settled().then(() => out({ ev: 'open' }));
  const A = { load: async p => { const o = await S.load(p); Object.assign(mem, o); return o; }, get: k => S.get(k), set: ({ k, v }) => { mem[k] = v; S.put(k, v); }, put: L => { for (const [k, v] of L) S.put(k, v); }, del: k => S.del(k), flush: ms => S.flushNow(ms), health: () => S.health(), drain: () => S.drain('اختبار'), sure: () => S.sure(),
    add: ({ k, n }) => { mem[k].n += n; S.put(k, mem[k]); return mem[k].n; }, // يغيّر النسخة اللي بالذاكرة ويحفظها كاملة، مثل points.js
    buy: ({ k, it, c, s }) => { const u = mem[k]; if (u.bal < c || u.own.includes(it)) return false; u.bal -= c; u.own.push(it); S.put(k, u); if (s) { mem[s].bal += c; S.put(s, mem[s]); } return true; } };
  process.on('message', async m => { try { out({ id: m.id, r: await A[m.f](m.a) }); } catch (e) { out({ id: m.id, e: e.message }); } }); return;
}
const { db, link, start } = require('./fake-db');
let bad = 0, n = 0; const ok = (t, v, x = '') => { n++; if (!v) bad++; console.log(v ? 'OK  ' : 'FAIL', t, v ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const isW = (i, k) => (i.m === 'PATCH' || i.m === 'POST') && (k === 'lead' ? i.url.includes('sys:lead') && i.body.includes('"rows"') : i.url.includes('k=eq.' + k));

const ENV = { STORE_FLUSH_MS: 40, STORE_TICK_MS: 150, STORE_TAKE_MS: 1500, STORE_NET_MS: 700 }; const LIVE = new Set();
function inst(name, env = {}) {
  const L = link(), p = cp.fork(__filename, ['node'], { env: { ...process.env, ...ENV, ...env, SUPABASE_URL: `http://127.0.0.1:${L.port}`, SUPABASE_KEY: 'sb_secret_test' }, silent: true }); LIVE.add(p); let id = 0; const Q = new Map(), I = { name, L, p, ev: [], out: '', dead: false };
  p.stdout.on('data', d => I.out += d); p.stderr.on('data', d => I.out += d); p.on('exit', () => { I.dead = true; LIVE.delete(p); L.srv.close(); for (const f of Q.values()) f[1](new Error('مات')); });
  p.on('message', m => { if (m.ev) return I.ev.push(m.ev); const f = Q.get(m.id); Q.delete(m.id); m.e ? f[1](new Error(m.e)) : f[0](m.r); });
  I.do = (f, a) => new Promise((y, x) => { if (I.dead) return x(new Error('مات')); Q.set(++id, [y, x]); p.send({ id, f, a }); }); I.wait = async (e, t = 9000) => { const z = Date.now() + t; while (!I.ev.includes(e) && Date.now() < z) await W(15); return I.ev.includes(e); };
  I.kill = s => new Promise(y => { if (I.dead) return y(); p.once('exit', y); p.kill(s || 'SIGKILL'); }); return I;
}
const clear = async () => { for (const p of [...LIVE]) p.kill('SIGKILL'); while (LIVE.size) await W(10); await db.wipe(); };
const acc = (bal = 5000, own = []) => ({ n: 'لاعب', bal, own, g: { uno: { w: 3 } } });

const T = {
  async 'أ1 نسختين: القديمة تشتري والجديدة تستلم'() {
    await db.set('u:1', acc()); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:');
    const b = inst('B'); let lb = null; b.do('load', 'u:').then(x => lb = x).catch(() => {}); await W(60); ok('الجديدة ما قرت شي والقديمة شغالة', lb === null);
    ok('الشراء بالقديمة', await a.do('buy', { k: 'u:1', it: 'of:1-1', c: 1400 })); await b.wait('open'); ok('القديمة قفلت أول', a.ev.includes('close') && (await a.do('health')).role === 'done');
    ok('الجديدة قرت الشراء', lb && lb['u:1'].bal === 3600 && eq(lb['u:1'].own, ['of:1-1']), lb); await b.do('buy', { k: 'u:1', it: 'hat', c: 100 }); await b.do('flush');
    await a.do('set', { k: 'u:1', v: acc() }); await a.do('flush', 500); await W(300); const x = await db.get('u:1'); ok('نسخة القديمة ما تنكتب فوق الجديدة', x.bal === 3500 && eq(x.own, ['of:1-1', 'hat']), x);
  },
  async 'أ2 القديمة معلّقة، وترجع بعد ما استلمت الجديدة'() {
    await db.set('u:1', acc()); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); await a.do('buy', { k: 'u:1', it: 'pre', c: 10 }); await a.do('flush'); a.p.kill('SIGSTOP');
    const b = inst('B'); ok('الجديدة استلمت بعد ما تأكدت إن القديمة ما ترد', await b.wait('open', 12000)); await b.do('load', 'u:'); await b.do('buy', { k: 'u:1', it: 'new', c: 1000 }); await b.do('flush');
    a.do('buy', { k: 'u:1', it: 'stale', c: 1 }).catch(() => {}); a.p.kill('SIGCONT'); await a.wait('close'); await W(500); const x = await db.get('u:1'); ok('الأحدث باقي', x.bal === 3990 && eq(x.own, ['pre', 'new']), x);
    ok('القديمة عرفت إنها انسحبت', (await a.do('health')).role === 'lost'); const r = await db.all('sys:rescue:'); ok('اللي ما انحفظ منها موجود على جنب', r.some(q => q.v.rows.some(z => z.k === 'u:1' && z.v.own.includes('stale'))), r);
  },
  async 'أ3 القديمة كتابتها متأخرة بالشبكة وتوصل بعد الاستلام'() {
    await db.set('u:1', acc()); await db.set('home:1', { items: [] }); const a = inst('A', { STORE_NET_MS: 9000 }); await a.wait('open'); await a.do('load', 'u:'); await a.do('get', 'home:1');
    a.L.rule = i => i.m === 'PATCH' && /k=eq\.(u:1|home:1)/.test(i.url) ? { delay: 4000 } : null; await a.do('put', [['u:1', { ...acc(4000), own: ['late'] }], ['home:1', { items: ['late'] }]]); await W(300); a.p.kill('SIGSTOP');
    const b = inst('B'); await b.wait('open', 12000); const o = await b.do('load', 'u:'); ok('الجديدة كمّلت الدفعة اللي انحفظت وما وصلت مكانها', o['u:1'].bal === 4000 && o['u:1'].own[0] === 'late', o); await b.do('add', { k: 'u:1', n: 0 }).catch(() => {});
    await b.do('buy', { k: 'u:1', it: 'B', c: 500 }); await b.do('set', { k: 'home:1', v: { items: ['late', 'B'] } }); await b.do('flush'); await W(4500); a.p.kill('SIGCONT'); await W(500);
    const x = await db.get('u:1'), h = await db.get('home:1'); ok('الكتابة المتأخرة ما غيّرت شي', x.bal === 3500 && eq(x.own, ['late', 'B']) && eq(h.items, ['late', 'B']), [x, h]);
  },
  async 'أ4 لاعبين كثير، بيوت، ربع، شراء من الجهتين، وأوقات مختلفة'() {
    for (const d of [0, 30, 90, 200]) {
      await clear(); for (let i = 0; i < 40; i++) { await db.set('u:' + i, acc()); await db.set('home:' + i, { items: [], likes: [] }); }
      const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); await a.do('load', 'home:'); const b = inst('B'); const got = []; let i = 0;
      const S = setInterval(() => { if (a.ev.includes('close')) return clearInterval(S); const k = i++ % 40, it = 'i' + i; Promise.all([a.do('buy', { k: 'u:' + k, it, c: 10 }), a.do('set', { k: 'home:' + k, v: { items: [it], likes: [i] } }), a.do('put', [['fr:' + k, ['x' + i]]])]).then(() => got.push([k, it, i])).catch(() => {}); }, 3);
      await W(d); await b.wait('open'); clearInterval(S); const u = await b.do('load', 'u:'), h = await b.do('load', 'home:'); const st = await a.do('health');
      const acc1 = got.slice(0, got.length), miss = acc1.filter(([k, it]) => !u['u:' + k].own.includes(it)); const sum = Object.values(u).every(x => x.bal + x.own.length * 10 === 5000);
      ok(`تأخير ${d}: ${got.length} شراء، ولا واحد ضاع`, got.length > 5 && miss.length === 0, { miss, st }); ok(`تأخير ${d}: الرصيد يساوي الأغراض عند الكل`, sum); const L = {}; got.forEach(([k, it]) => L[k] = it); ok(`تأخير ${d}: آخر أثاث لكل بيت`, Object.keys(L).every(k => eq(h['home:' + k].items, [L[k]])), 'بيت');
    }
  },
  async 'أ5 خمس نسخ ورا بعض، وثلاث يطلبون سوا'() {
    await db.set('u:1', { n: 0 }); let p = null, sum = 0; for (let i = 0; i < 5; i++) { const q = inst('I' + i); await q.wait('open'); const o = await q.do('load', 'u:'); if (o['u:1'].n !== sum) return ok('العداد كامل', false, [i, o, sum]); for (let j = 0; j < 7; j++) { await q.do('add', { k: 'u:1', n: 1 }); sum++; } if (p) await p.kill(); p = q; }
    await p.do('flush'); ok('العداد كامل بعد 5 تسليمات', (await db.get('u:1')).n === sum, sum); const X = [inst('x'), inst('y'), inst('z')]; await W(3500); const R = await Promise.all(X.concat(p).map(q => q.do('health').then(h => h.role))); ok('واحد بس معه الكتابة', R.filter(r => r === 'lead').length <= 1, R); let many = 0; for (let i = 0; i < 25; i++) { const r = await Promise.all(X.map(q => q.do('health').then(h => h.role))); if (r.filter(z => z === 'lead').length > 1) many++; await W(40); } ok('وما صاروا اثنين أبد', !many, many);
  },
  async 'أ6 النسخة الجديدة طاحت بعد ما استلمت (فشل النشر)'() {
    await db.set('u:1', acc()); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); const b = inst('B'); await b.wait('open'); await b.kill(); ok('القديمة عرفت وطلبت إعادة تشغيل', await a.wait('gone', 9000)); await a.kill(); const c = inst('C'); ok('وبعدها يرجع الموقع', await c.wait('open', 9000)); ok('والحساب سليم', (await c.do('load', 'u:'))['u:1'].bal === 5000);
    const d = inst('D'); await d.wait('open'); await W(4500); ok('لو الجديدة شغالة، القديمة تبقى ساكتة', !c.ev.includes('gone') && (await d.do('health')).role === 'lead');
  },
  async 'ب1 كتابة قديمة تتأخر وتفشل بعد ما تغيّرت القيمة'() {
    await db.set('u:x', { bal: 100 }); const a = inst('A', { STORE_NET_MS: 5000 }); await a.wait('open'); await a.do('load', 'u:'); let f = 0; a.L.rule = i => isW(i, 'lead') && !f++ ? { delay: 600, fail: 1 } : null;
    await a.do('put', [['u:x', { bal: 100, own: [] }]]); await W(200); await a.do('put', [['u:x', { bal: 50, own: ['of'] }]]); await a.do('flush'); ok('النهاية هي الأحدث', eq(await db.get('u:x'), { bal: 50, own: ['of'] }), await db.get('u:x'));
  },
  async 'ب2 الرد ضاع والدفعة وصلت، والإعادة ما ترجّع القديم'() {
    for (const [t, m] of [['الدفعة', i => isW(i, 'lead')], ['السجل', i => isW(i, 'u:x')]]) for (const how of ['lose', 'hang', 'late']) {
      await clear(); await db.set('u:x', { n: 0 }); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); let c = 0; a.L.rule = i => m(i) && c++ < 3 ? how === 'lose' ? { lose: 1 } : how === 'hang' ? { hang: 1 } : { delay: 1100 } : null;
      for (let i = 1; i <= 12; i++) { await a.do('put', [['u:x', { n: i }]]); await W(90); } const f = await a.do('flush'); await W(1300); const v = await db.get('u:x'); ok(`${t} ${how}: آخر قيمة`, f && v.n === 12, [f, v, (await a.do('health')).foreign]);
    }
  },
  async 'ب3 عشر تأخيرات وأعطال عشوائية، والقيمة ما ترجع ورا أبد'() {
    await db.set('u:x', { n: 0 }); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); a.L.rule = i => i.m === 'GET' ? null : [{ delay: 900 }, { fail: 1 }, { lose: 1 }, { delay: 300, fail: 1 }, null, null, { delay: 200 }][Math.random() * 7 | 0]; let last = 0, back = 0, on = 1; const w = (async () => { while (on) { const v = (await db.get('u:x')).n; if (v < last) back++; last = v; await W(5); } })();
    for (let i = 1; i <= 60; i++) { await a.do('put', [['u:x', { n: i }]]); await W(25); } a.L.rule = null; await a.do('flush'); await W(1200); on = 0; await w; ok('ما رجعت ورا', !back, back); ok('وانتهت على الأحدث', (await db.get('u:x')).n === 60, await db.get('u:x'));
  },
  async 'ج1 القاعدة طايحة وقت التشغيل، وبعدها تنقطع وترجع'() {
    await db.set('u:1', acc()); const a = inst('A'); a.L.down = true; await W(1200); ok('ما يفتح والقاعدة طايحة', !a.ev.includes('open')); a.L.down = false; ok('يفتح لما ترجع', await a.wait('open', 15000)); await a.do('load', 'u:');
    a.L.down = true; await a.do('buy', { k: 'u:1', it: 'x', c: 100 }); await W(1500); ok('يوقف الشراء وقت الانقطاع', (await a.do('sure')) === false); const h = await a.do('health'); ok('والعطل باين', h.pending === 1 && h.errAt > h.okAt, h); a.L.down = false; await a.do('flush'); ok('انكتب بعد الرجوع', eq((await db.get('u:1')).own, ['x'])); await W(400); ok('ورجع الشراء', await a.do('sure'));
  },
  async 'ج2 السيرفر طاح والدفعة بنصها'() {
    for (const cut of [1, 2, 3, 5]) { // كم سجل يوصل مكانه قبل الطيحة
      await clear(); for (let i = 0; i < 6; i++) await db.set('u:' + i, acc(1000)); await db.set('mkt', { list: ['a'] }); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); await a.do('get', 'mkt'); let c = 0; a.L.rule = i => i.m === 'PATCH' && !i.url.includes('sys:') && c++ >= cut ? { hang: 1 } : null;
      const P = []; for (let i = 0; i < 6; i++) P.push(['u:' + i, { ...acc(i % 2 ? 1300 : 700), own: i % 2 ? [] : ['a'] }]); await a.do('put', [...P, ['mkt', { list: [] }]]); await W(350); await a.kill('SIGKILL'); const b = inst('B'); await b.wait('open', 12000); const o = await b.do('load', 'u:'), m = await b.do('get', 'mkt');
      ok(`بعد ${cut} سجل: الشراء كامل عند الكل`, Object.values(o).every((x, i) => x.bal === (i % 2 ? 1300 : 700)) && m.list.length === 0, [o, m]);
    }
  },
  async 'ج3 السيرفر طاح قبل ما توصل الدفعة: لا نص شراء'() {
    await db.set('u:b', acc(1000)); await db.set('u:s', acc(0)); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); a.L.rule = i => isW(i, 'lead') ? { hang: 1 } : null; await a.do('buy', { k: 'u:b', it: 'z', c: 400, s: 'u:s' }); await W(200); await a.kill('SIGKILL'); const b = inst('B'); await b.wait('open', 12000); const o = await b.do('load', 'u:'); ok('يا كله يا لا شي', o['u:b'].bal === 1000 && o['u:s'].bal === 0 && !o['u:b'].own.length, o);
  },
  async 'ج4 شراء مكرر بنفس اللحظة'() { await db.set('u:1', acc(5000)); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); const r = await Promise.all(Array.from({ length: 20 }, () => a.do('buy', { k: 'u:1', it: 'one', c: 700 }))); await a.do('flush'); const x = await db.get('u:1'); ok('انخصم مرة وحدة', r.filter(Boolean).length === 1 && x.bal === 4300 && x.own.length === 1, x); },
  async 'ج5 تسليم والقاعدة بطيئة، وبعدها ناس ينتظرون'() {
    await db.set('u:1', acc()); const a = inst('A', { STORE_NET_MS: 4000, STORE_TAKE_MS: 6000 }); await a.wait('open'); await a.do('load', 'u:'); a.L.rule = () => ({ delay: 250 }); await a.do('buy', { k: 'u:1', it: 'slow', c: 1 }); const b = inst('B', { STORE_TAKE_MS: 6000 }); await b.wait('open', 15000); ok('وصل الشراء', eq((await b.do('load', 'u:'))['u:1'].own, ['slow'])); ok('وسلّمت بالطيب', (await a.do('health')).role === 'done');
  },
  async 'ج6 حرف خربان ما يوقف حفظ الباقين'() {
    const a = inst('A'); await a.wait('open'); await a.do('put', [['u:1', { n: 'نص\ud83d', z: 'a\0b' }], ['u:2', { n: 'سليم 🎮' }], ['u:\ud83d', { n: 1 }]]); ok('انحفظ الكل', await a.do('flush')); const x = await db.get('u:1'); ok('والنص تنظف', x.n === 'نص' && x.z === 'ab' && (await db.get('u:2')).n === 'سليم 🎮', x);
    const h0 = await a.do('health'); ok('ولا شي معلّق', h0.pending === 0 && h0.stuck === 0, h0);
    a.L.rule = i => i.m !== 'GET' && i.body.includes('مرفوض') && !i.body.includes('rescue') ? { fail: 1, code: 400 } : null; await a.do('put', [['u:3', { n: 3 }], ['u:4', { n: 'مرفوض' }], ['u:5', { n: 5 }], ['u:6', { n: 6 }]]); await a.do('flush'); const h1 = await a.do('health'); ok('سجل ترفضه القاعدة ينعزل ويبان، والباقي ينحفظ', h1.stuck === 1 && (await db.get('u:3')).n === 3 && (await db.get('u:5')).n === 5 && (await db.get('u:6')).n === 6, h1);
    a.L.rule = null; ok('ويقراه من الذاكرة', (await a.do('get', 'u:4')).n === 'مرفوض'); await a.do('put', [['u:4', { n: 4 }]]); await a.do('flush'); ok('ولو تصلّح ينحفظ', (await db.get('u:4')).n === 4 && (await a.do('health')).stuck === 0);
  },
  async 'ج7 نسخة قديمة من الموقع (قبل الإصلاح) تكتب من ورانا'() {
    await db.set('u:1', acc()); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); await db.set('u:1', { ...acc(4000), own: ['legacy'] }, Date.now() + 5); await a.do('buy', { k: 'u:1', it: 'mine', c: 100 }); await a.do('flush'); const h = await a.do('health'), r = await db.all('sys:rescue:'); ok('انكشفت وانحفظت نسختها على جنب', h.foreign === 1 && r.length === 1 && r[0].v.rows[0].v.own[0] === 'legacy', [h, r]); ok('وصاحب الكتابة هو اللي يمشي', eq((await db.get('u:1')).own, ['mine']));
  },
  async 'ج7ب كتابة من برا بنفس المللي بالضبط'() {
    let miss = 0; for (let r = 0; r < 3; r++) { await clear(); for (let i = 0; i < 60; i++) await db.set('u:' + i, { n: 0 }); const a = inst('A'); await a.wait('open'); await a.do('load', 'u:'); const T0 = Date.now() + 60; await Promise.all(Array.from({ length: 60 }, (_, i) => db.set('u:' + i, { n: 'برا' }, T0 + i))); await a.do('put', Array.from({ length: 60 }, (_, i) => ['u:' + i, { n: 'لنا' }])); await a.do('flush'); if ((await db.all('u:')).some(x => x.v.n !== 'لنا') || (await a.do('health')).foreign !== 60) miss++; } ok('كلها انكشفت', !miss, miss);
  },
  async 'ج8 قراءة وفيه كتابة ما وصلت، وحذف'() {
    await db.set('saves:1', [1]); const a = inst('A'); await a.wait('open'); a.L.rule = i => isW(i, 'saves:1') || isW(i, 'lead') ? { delay: 300 } : null; await a.do('put', [['saves:1', [1, 2]]]); ok('يقرا الجديد مو اللي بالقاعدة', eq(await a.do('get', 'saves:1'), [1, 2])); await W(80); ok('وهو بالطريق', eq(await a.do('get', 'saves:1'), [1, 2])); await a.do('del', 'saves:1'); ok('والمحذوف محذوف', (await a.do('get', 'saves:1')) === null); await a.do('flush'); ok('ومن القاعدة', (await db.get('saves:1')) === undefined); await a.do('put', [['saves:1', [9]]]); await a.do('flush'); ok('ويرجع ينكتب', eq(await db.get('saves:1'), [9]));
  },
  async 'ج9 فوضى: نسخ تطلع وتطيح وأعطال عشوائية'() {
    const N = 12; for (let i = 0; i < N; i++) await db.set('u:' + i, acc(10000)); const sure = new Map(); let cur = inst('0'), prev = null, seq = 0, trades = 0, torn = 0, on = 1; const noise = I => { I.L.rule = i => Math.random() < .12 ? [{ fail: 1 }, { lose: 1 }, { delay: 250 }, { hang: 1 }][Math.random() * 4 | 0] : null; };
    const spy = (async () => { while (on) { for (const r of await db.all('u:')) if (r.v.bal + r.v.own.length * 10 !== 10000) torn++; await W(30); } })();
    for (let g = 0; g < 7; g++) { noise(cur); if (!await cur.wait('open', 25000)) { ok('فتحت ' + g, false, cur.out.slice(-600)); break; } await cur.do('load', 'u:');
      for (let r = 0; r < 12 && !cur.ev.includes('close'); r++) { const L = []; for (let j = 0; j < 5; j++) { const k = 'u:' + (Math.random() * N | 0), it = 't' + (++seq); if (await cur.do('buy', { k, it, c: 10 }).catch(() => 0)) { L.push([k, it]); trades++; } } if (await cur.do('flush', 2500).catch(() => false)) L.forEach(([k, it]) => sure.set(it, k)); }
      prev = cur; if (g % 3 === 1) await prev.kill('SIGKILL'); cur = inst('' + (g + 1)); }
    cur.L.rule = null; await cur.wait('open', 25000); const o = await cur.do('load', 'u:'), miss = [...sure].filter(([it, k]) => !o[k].own.includes(it)); on = 0; await spy; ok(`${trades} شراء و${sure.size} مؤكد: كل المؤكد موجود`, sure.size > 60 && !miss.length, { miss: miss.length, s: sure.size }); ok('ولا مرة طلع حساب نصه ناقص', !torn && Object.values(o).every(x => x.bal + x.own.length * 10 === 10000), torn);
  }
};
(async () => {
  await start(); const only = process.argv[2];
  for (const [t, f] of Object.entries(T)) { if (only && !t.startsWith(only)) continue; console.log('--', t); await clear(); try { await f(); } catch (e) { ok(t, false, e.stack); } } await clear(); console.log(bad ? `BAD ${bad} من ${n}` : `ALL OK ${n}`); process.exit(bad ? 1 : 0);
})();
