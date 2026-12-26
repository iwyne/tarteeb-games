// حفظ دائم للنقاط والملفات الشخصية والمعرض.
// لو فيه SUPABASE_URL و SUPABASE_KEY (مفتاح service_role) نحفظ بجدول kv (k text, v jsonb, t timestamptz) وبـ Storage (bucket اسمه gallery، عام).
// ولو ما فيه، نحفظ بملفات data/ (تنمسح مع كل نشر بريندر المجاني).
//
// ===== كيف نضمن إن القديم ما يمسح الجديد (التفصيل بـ docs/PERSISTENCE.md) =====
// 1) كاتب واحد: سجل sys:lead فيه مين صاحب الكتابة. ما نقرا بيانات ولا نفتح الموقع إلا بعد ما نستلمه، والنسخة القديمة تقفل وتحفظ وتسلّم أول.
// 2) كل دفعة تنكتب كاملة داخل sys:lead بشرط إن خانة t ما تغيّرت. لو نسخة ثانية استلمت، الشرط يفشل بالقاعدة نفسها وما ينكتب شي.
// 3) بعدها ينتقل كل سجل لمكانه، وبرضه بشرط t السابقة. ولو طاح السيرفر بالنص، اللي يستلم بعده يكمّل آخر دفعة.
// 4) دفعة وحدة كل مرة، والإعادة ترسل نفس الدفعة المجمّدة بالضبط، فما ترجع نسخة قديمة فوق أحدث منها.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SB = String(process.env.SUPABASE_URL || '').trim().replace(/^['"]|['"]$/g, '').replace(/\/(rest\/v1)?\/*$/, ''), KEY = String(process.env.SUPABASE_KEY || '').trim().replace(/^['"]|['"]$/g, ''), BUCKET = process.env.SUPABASE_BUCKET || 'gallery';
const ON = !!(SB && KEY);
const DIR = process.env.STORE_DIR || path.join(__dirname, 'data');
const KVF = path.join(DIR, 'kv.json'), FDIR = path.join(DIR, 'files');
// المفاتيح الجديدة (sb_secret_...) مو JWT فتنرسل بـ apikey بس، والقديمة (service_role eyJ...) بالاثنين
const H = (x = {}) => Object.assign(KEY.startsWith('sb_') ? { apikey: KEY } : { apikey: KEY, Authorization: 'Bearer ' + KEY }, x);

let KV = {}; // نسخة الملفات بالذاكرة (لما ما فيه سوبابيس)
if (!ON) { try { KV = JSON.parse(fs.readFileSync(KVF, 'utf8')) || {}; } catch {} }
let kvT = null; const kvNow = () => { clearTimeout(kvT); kvT = null; try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(KVF, JSON.stringify(KV)); } catch (e) { console.error('store save', e.message); } }, kvSave = () => { clearTimeout(kvT); kvT = setTimeout(kvNow, 1500); };

const num = (k, d) => +process.env[k] || d;
const FLUSH = num('STORE_FLUSH_MS', 2000), TICK = num('STORE_TICK_MS', 5000), TAKE = num('STORE_TAKE_MS', 30000), NET = num('STORE_NET_MS', 20000), MAXB = 3e6;
const LEAD = 'sys:lead', WANT = 'sys:want', RESCUE = 'sys:rescue:', ME = crypto.randomBytes(6).toString('hex'), DEL = Symbol('del');
const nap = ms => new Promise(r => setTimeout(r, ms)), mono = () => performance.now(), ms = t => t == null ? null : Date.parse(t), enc = encodeURIComponent;
// سبب الخطأ الحقيقي (fetch failed لحاله ما يفيد): ENOTFOUND = الرابط غلط أو المشروع انحذف، ECONNREFUSED/TIMEOUT = المشروع موقف
const why = e => { const c = e && e.cause; return (String(e && e.message || e) + (c ? ' (' + (c.code || c.message || c) + ')' : '')).slice(0, 160); };
// نص المحفوظ: القاعدة ترفض نص إيموجي مقطوع أو حرف صفر، وحرف واحد منها كان يوقف حفظ الكل
const clean = s => /[\ud800-\udfff\0]/.test(s) ? s.replace(/\0/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '') : s;
const pack = v => JSON.parse(JSON.stringify(v === undefined ? null : v, (_, x) => typeof x === 'string' ? clean(x) : x));
const copy = v => v == null ? v : JSON.parse(JSON.stringify(v));

// صحة الحفظ للوحة الأدمن و/healthz
const HS = { okAt: 0, errAt: 0, err: '', writes: 0, commits: 0, foreign: 0, refused: 0, rescued: 0, stuck: 0 };
const oops = (w, e) => { HS.errAt = Date.now(); HS.err = why(e); console.error('store', w, why(e)); };

// ===== طلبات القاعدة =====
async function rest(qs, o = {}) {
  const r = await fetch(`${SB}/rest/v1/kv${qs}`, { ...o, headers: H(o.headers), signal: AbortSignal.timeout(NET) }), t = await r.text();
  if (!r.ok) { const e = new Error('store ' + r.status + ' ' + t.slice(0, 200)); e.status = r.status; throw e; }
  return t ? JSON.parse(t) : [];
}
const J = { 'Content-Type': 'application/json' }, REP = { ...J, Prefer: 'return=representation' };
// t = وقت بالمللي + ثلاث خانات تميّز كتابتنا (الكود القديم والتعديل اليدوي ما يحطونها)، عشان ما نحسب كتابة غيرنا حقتنا لو صارت بنفس المللي
const TAG = String(1 + crypto.randomInt(999)).padStart(3, '0'), at = (V, g = TAG) => new Date(V).toISOString().slice(0, -1) + g + 'Z', us = t => ((/\.(\d+)/.exec(t || '') || [])[1] || '').padEnd(6, '0').slice(3, 6), same = (t, V, g) => ms(t) === V && us(t) === g;
const list = ks => ks.map(k => enc('"' + k.replace(/[\\"]/g, m => '\\' + m) + '"')).join(',');
// الكتابة الوحيدة المسموحة: «اكتب لو t لسا مثل ما أعرفها». ترجّع t الجديدة، أو null لو أحد سبقنا
async function cas(k, was, v, V, g) {
  const r = was == null ? await rest('?select=t', { method: 'POST', headers: { ...J, Prefer: 'resolution=ignore-duplicates,return=representation' }, body: JSON.stringify([{ k, v, t: at(V, g) }]) })
    : await rest(`?k=eq.${enc(k)}&t=eq.${enc(was)}&select=t`, { method: 'PATCH', headers: REP, body: JSON.stringify({ v, t: at(V, g) }) });
  return r.length ? r[0].t : null;
}
const casDel = async (k, was) => (await rest(`?k=eq.${enc(k)}&t=eq.${enc(was)}&select=t`, { method: 'DELETE', headers: REP })).length > 0;
const one = async k => (await rest(`?select=v,t&k=eq.${enc(k)}`))[0] || null;
let lastV = 0; const nextV = (...o) => lastV = Math.max(Date.now(), lastV + 1, ...o.map(x => (x || 0) + 1)); // رقم النسخة: وقت يزيد دايم وما يتكرر

// ===== الحالة =====
// wait: ننتظر الاستلام · lead: لنا الكتابة · drain: نحفظ آخر شي ونسلّم · done: سلّمنا · lost: نسخة ثانية استلمت بدون ما نسلّم
let role = ON ? 'wait' : 'solo', L = null, sureAt = 0, opened = !ON, inflight = 0, ledOk; const led = ON ? new Promise(r => ledOk = r) : Promise.resolve();
const dirty = new Map(), ver = new Map(), BAD = new Set(), reading = new Map(), stuck = new Map(), closers = [], lasts = [];
let frozen = null, flushT = null, pumping = null, hurry = 0; // hurry: فيه من ينتظر، لا تتأنى بين الدفعات
const writing = () => role === 'lead' || role === 'drain';

// ===== الاستلام =====
async function take() {
  let seen = null, quiet = 0, okAt = 0, polls = 0, asked = -1e9, bad = 0; // quiet: كم صار ما تحرك صاحب الكتابة، والقاعدة ترد علينا
  for (;;) {
    try {
      const r = (await rest(`?select=t,h:v->h&k=eq.${LEAD}`))[0];
      if (!r) { const h = { e: 1, id: ME, s: 0, at: Date.now() }, t = await cas(LEAD, null, { h, j: null }, nextV()); if (t) return { h, t, j: null }; continue; }
      const h = r.h || {}; let free = !!h.done || !h.id;
      if (h.id === ME && !h.done) { const f = await one(LEAD); return { h, t: f.t, j: f.v.j }; } // استلمنا قبل والرد ضاع بالطريق
      if (!free) {
        if (mono() - asked > TICK) { await rest('', { method: 'POST', headers: { ...J, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ k: WANT, v: { h: { id: ME, at: Date.now() } }, t: at(nextV()) }]) }); asked = mono(); }
        const n = mono(); if (r.t !== seen) { seen = r.t; quiet = 0; polls = 0; } else { polls++; if (okAt) quiet += n - okAt; } okAt = n;
        if (quiet > TAKE && polls >= 5) { free = true; console.log('store: النسخة السابقة ما ترد، نستلم منها'); } // طاحت بدون ما تسلّم
      }
      if (free) {
        const f = await one(LEAD); if (!f || f.t !== r.t) continue;
        const h2 = { e: (h.e | 0) + 1, id: ME, s: h.s | 0, at: Date.now() }, t = await cas(LEAD, f.t, { h: h2, j: f.v.j || null }, nextV(ms(f.t)));
        if (t) return { h: h2, t, j: f.v.j };
        continue;
      }
      bad = 0;
    } catch (e) { if (bad++ % 6 === 0) oops('take', e); okAt = 0; await nap(Math.min(10000, 700 * 2 ** Math.min(bad, 4))); continue; } // وقت العطل ما ينحسب عليه
    await nap(Math.min(1000, TICK));
  }
}
// آخر دفعة انحفظت وما ندري هل كل سجل وصل مكانه: نكمّلها قبل ما نقرا أي شي
async function replay(j) {
  if (!j || !j.rows) return; lastV = Math.max(lastV, j.V);
  for (let n = 0; ; n++) { try { await many(j.rows, r => settle(r, j.V, j.g || TAG, false)); return; } catch (e) { if (n % 6 === 0) oops('replay', e); await nap(Math.min(8000, 400 * 2 ** Math.min(n, 5))); } }
}
async function many(rows, f, n = 8) { let i = 0, err = null; await Promise.all(Array.from({ length: Math.min(n, rows.length) }, async () => { while (i < rows.length && !err) { const r = rows[i++]; try { await f(r); } catch (e) { err = e; } } })); if (err) throw err; }

async function start() {
  for (;;) {
    const g = await take(); await replay(g.j);
    // نمسح الدفعة اللي كملناها، ونتأكد إن أحد ما استلم وإحنا نكمّل
    let ok = false; for (let n = 0; ; n++) { try { const t = await cas(LEAD, g.t, { h: g.h, j: null }, nextV(ms(g.t))); if (t) { L = { h: g.h, t }; ok = true; } else { const r = (await rest(`?select=t,h:v->h&k=eq.${LEAD}`))[0]; if (r && r.h && r.h.id === ME) { L = { h: g.h, t: r.t }; ok = true; } } break; } catch (e) { if (n % 6 === 0) oops('take', e); await nap(1000); } }
    if (ok) break;
  }
  role = 'lead'; sureAt = mono(); console.log('store: استلمنا الكتابة، الدور رقم', L.h.e); ledOk(); setInterval(tick, TICK).unref();
}
// كل شوي نتأكد إن الكتابة لسا لنا، ونشوف هل فيه نسخة جديدة تنتظر
let base, ticking = false;
async function tick() {
  if (ticking) return; ticking = true;
  try {
    const m0 = mono(), R = await rest(`?select=k,t,h:v->h&k=in.(${LEAD},${WANT})`), l = R.find(x => x.k === LEAD), w = R.find(x => x.k === WANT);
    if (role === 'lead' || role === 'drain') {
      if (!l || !l.h || l.h.id !== ME) return lost('نسخة ثانية استلمت');
      sureAt = m0; const wt = w ? w.t : ''; if (base === undefined) base = wt; // طلب قديم من قبل ما نستلم ما نحسبه
      else if (wt !== base) { base = wt; if (w.h && w.h.id !== ME) { if (w.h.probe) alive(); else drain('نسخة جديدة'); } }
    }
  } catch (e) { oops('tick', e); } finally { ticking = false; }
}
let pokeAt = -1e9; const alive = () => { pokeAt = mono(); kick(0); }; // نرد على اللي يسأل «فيه أحد؟» بدفعة فاضية تغيّر t

// ===== الكتابة =====
function kick(d = FLUSH) { if (!flushT && !pumping && writing()) flushT = setTimeout(() => { flushT = null; pump(); }, d); }
function pump() {
  return pumping || (pumping = (async () => {
    let n = 0;
    while (writing() && (frozen || dirty.size || pokeAt > -1e9)) { try { await step(); n = 0; if (!hurry && role === 'lead') break; } catch (e) { oops('flush', e); if (bisect(e)) continue; await nap(Math.min(15000, 500 * 2 ** Math.min(n++, 5))); } }
  })().finally(() => { pumping = null; if (dirty.size || frozen) kick(); }));
}
// نقرا t للسجلات اللي بنكتبها وما قد قريناها
async function learn(ks) { for (let i = 0; i < ks.length; i += 60) { const p = ks.slice(i, i + 60), R = new Map((await rest(`?select=k,t&k=in.(${list(p)})`)).map(x => [x.k, x.t])); for (const k of p) if (!ver.has(k)) ver.set(k, R.get(k) || null); } }
async function step() {
  if (!frozen) {
    for (;;) { const u = [...dirty.keys()].filter(k => !ver.has(k)); if (!u.length) break; await learn(u); }
    // من هنا لين تتجمّد الدفعة ما فيه انتظار: كل اللي تغيّر سوا (الرصيد والغرض والسوق) يدخل بنفس الدفعة
    const rows = []; let size = 0;
    for (const [k, v] of dirty) {
      let p; try { p = v === DEL ? null : pack(v); } catch (e) { dirty.delete(k); hold(k, v, e); continue; }
      const z = v === DEL ? 60 : JSON.stringify(p).length; if (rows.length && size + z > MAXB) break;
      dirty.delete(k); size += z; rows.push(v === DEL ? [k, ver.get(k), null, 1] : [k, ver.get(k), p]);
    }
    if (!rows.length && pokeAt === -1e9) return;
    pokeAt = -1e9; frozen = { V: nextV(ms(L.t), ...rows.map(r => ms(r[1]))), s: L.h.s + 1, rows };
  }
  const F = frozen;
  if (!F.ok) {
    const h = { ...L.h, s: F.s, at: Date.now() }, m0 = mono(), t = await cas(LEAD, L.t, { h, j: F.rows.length ? { V: F.V, g: TAG, rows: F.rows } : null }, nextV(ms(L.t)));
    if (t) L = { h, t };
    else { // الشرط فشل: يا إن محاولتنا السابقة وصلت والرد ضاع، يا إن غيرنا استلم
      const r = (await rest(`?select=t,h:v->h&k=eq.${LEAD}`))[0];
      if (!r || !r.h || r.h.id !== ME) return lost('نسخة ثانية استلمت');
      if (r.h.s !== F.s) { L = { h: L.h, t: r.t }; throw new Error('retry'); } L = { h: r.h, t: r.t };
    }
    F.ok = true; sureAt = m0; HS.okAt = Date.now(); HS.commits++; HS.writes += F.rows.length;
  }
  await many(F.rows, async r => { if (!r.ok) { await settle(r, F.V, TAG, true); r.ok = true; } });
  frozen = null; HS.okAt = Date.now();
}
// ينقل سجل من الدفعة لمكانه
async function settle(row, V, g, live) {
  const [k, was, v, d] = row; let p = was;
  for (let i = 0; i < 6; i++) {
    let t = null;
    if (d) { if (p == null || await casDel(k, p)) { ver.set(k, null); return; } } else t = await cas(k, p, v, V, g);
    if (t) { ver.set(k, t); return; }
    const c = await one(k);
    if (!c) { if (d) { ver.set(k, null); return; } p = null; continue; }
    if (!d && same(c.t, V, g)) { ver.set(k, c.t); return; } // وصل من محاولة سابقة
    if (p != null && ms(c.t) === ms(p) && us(c.t) === us(p)) { p = c.t; continue; }
    // أحد كتب عليه برا النظام (نسخة قديمة من الموقع، أو تعديل يدوي): ما نضيّع اللي كتبه، ينحفظ على جنب
    HS.foreign++; console.error('store: كتابة غريبة على', k.slice(0, 40));
    if (!live) { await rescue('replay', [[k, was, v]]); ver.set(k, c.t); return; }
    await rescue('foreign', [[k, c.t, c.v]]); p = c.t;
  }
  throw new Error('store: ما استقر ' + k.slice(0, 40));
}
// القاعدة رفضت المحتوى نفسه: نعزل السجل الخربان وما نوقف حفظ الباقين
function bisect(e) {
  const F = frozen; if (!F || F.ok || ![400, 413, 422].includes(e.status)) return false;
  const back = rs => rs.forEach(([k, , v, d]) => { if (!dirty.has(k)) dirty.set(k, d ? DEL : v); }); frozen = null;
  if (F.rows.length > 1) { const h = F.rows.length >> 1; frozen = { V: nextV(), s: F.s, rows: F.rows.slice(0, h) }; back(F.rows.slice(h)); return true; }
  if (F.rows.length) { const [k, , v, d] = F.rows[0]; if (!dirty.has(k)) hold(k, d ? DEL : v, e); } return true;
}
function hold(k, v, e) { stuck.set(k, v); HS.stuck = stuck.size; console.error('store: القاعدة رفضت', k.slice(0, 40), why(e)); }
async function rescue(w, rows) { await rest('', { method: 'POST', headers: { ...J, Prefer: 'return=minimal' }, body: JSON.stringify([{ k: RESCUE + Date.now() + '-' + crypto.randomBytes(3).toString('hex'), v: { why: w, e: L ? L.h.e : 0, at: Date.now(), rows: rows.map(([k, p, v]) => ({ k, p, v })) }, t: at(nextV()) }]) }); HS.rescued += rows.length; }

// ===== التسليم =====
let draining = null; const early = w => { opened = true; closers.forEach(f => { try { f(w); } catch (e) { console.error('store close', e.message); } }); }, last = () => lasts.forEach(f => { try { f(); } catch (e) { console.error('store last', e.message); } });
function drain(w) {
  if (!ON) { last(); if (kvT) kvNow(); return Promise.resolve(true); }
  if (role !== 'lead') return draining || Promise.resolve(role === 'done');
  role = 'drain'; console.log('store: نقفل ونسلّم:', w); early(w);
  return draining = (async () => {
    last(); await nap(300); last(); // اللي كان بنص طلب يكمّل
    while (role === 'drain') {
      clearTimeout(flushT); flushT = null; await pump(); if (role !== 'drain') break; if (dirty.size) continue;
      try {
        const t = await cas(LEAD, L.t, { h: { ...L.h, done: 1, at: Date.now() }, j: null }, nextV(ms(L.t)));
        if (!t) { const r = (await rest(`?select=t,h:v->h&k=eq.${LEAD}`))[0]; if (!r || !r.h || r.h.id !== ME) { if (r && r.h && r.h.e > L.h.e) break; lost('نسخة ثانية استلمت'); break; } if (!r.h.done) { L.t = r.t; continue; } }
        role = 'done'; console.log('store: سلّمنا'); watch();
        if (dirty.size) { const R = [...dirty].map(([k, v]) => [k, ver.get(k) || null, v === DEL ? null : pack(v)]); dirty.clear(); await rescue('late', R).catch(e => { HS.refused += R.length; oops('late', e); }); } // تغيّر وإحنا نسلّم: على جنب
        return true;
      } catch (e) { oops('drain', e); await nap(700); }
    }
    return role === 'done';
  })();
}
// انسحبت منا الكتابة بدون ما نسلّم (كنا مقطوعين عن القاعدة): ما نكتب على الجديد، ونحط اللي ما انحفظ على جنب
async function lost(w) {
  if (role === 'lost' || role === 'done') return; const was = role; role = 'lost'; console.error('store: وقفنا الكتابة:', w); if (was === 'lead') { early(w); last0(); }
  const rows = []; if (frozen && !frozen.ok) for (const [k, p, v] of frozen.rows) if (!dirty.has(k)) rows.push([k, p, v]); frozen = null;
  for (const [k, v] of dirty) { try { rows.push([k, ver.get(k) || null, v === DEL ? null : pack(v)]); } catch {} } dirty.clear();
  watch(); if (!rows.length) return;
  for (let n = 0; n < 40; n++) { try { await rescue('lost', rows); console.error('store: حفظنا على جنب', rows.length); return; } catch (e) { if (n % 6 === 0) oops('rescue', e); await nap(Math.min(15000, 700 * 2 ** Math.min(n, 5))); } }
  HS.refused += rows.length; console.error('store: ما قدرنا نحفظ على جنب', rows.map(r => r[0].slice(0, 40)).join(' '));
}
const last0 = () => { const r = role; role = 'drain'; last(); role = r; }; // آخر المؤجّل يدخل مع اللي ينحفظ على جنب
// بعد التسليم: لو النسخة الجديدة ما كملت (فشل النشر) نعيد تشغيل نفسنا عشان نستلم من جديد ببيانات جديدة
let watching = false, onGone = () => {};
async function watch() {
  if (watching) return; watching = true; let seen = null, quiet = 0, okAt = 0, asked = -1e9, ok = 0;
  for (;;) {
    await nap(Math.min(TICK, 5000)).catch(() => {});
    try {
      const r = (await rest(`?select=t,h:v->h&k=eq.${LEAD}`))[0], h = r && r.h || {}, n = mono(); if (!r || r.t !== seen) { seen = r && r.t; quiet = 0; ok = 0; asked = -1e9; } else { ok++; if (okAt) quiet += n - okAt; } okAt = n;
      if (!h.done && h.id !== ME && mono() - asked > TAKE / 3) { asked = mono(); await rest('', { method: 'POST', headers: { ...J, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ k: WANT, v: { h: { id: ME, probe: 1, at: Date.now() } }, t: at(nextV()) }]) }); }
      if (quiet > TAKE * 1.5 && ok >= 5) { console.error('store: ما فيه نسخة شغالة، نعيد التشغيل'); return onGone(); }
    } catch { okAt = 0; }
  }
}

// ===== القراءة =====
// قبل ما يفتح الموقع ما نستسلم أبد. بعده 4 محاولات، ولو فشلت نقفل الكتابة على نفس المفتاح لين ينقرا صح.
async function readPage(prefix, from) {
  const q = `?select=k,v,t&k=like.${enc(prefix.replace(/[%_\\]/g, m => '\\' + m))}*&order=k`;
  for (let n = 0; ; n++) {
    try { return await rest(q, { headers: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } }); }
    catch (e) { oops('read', e); if (n >= 3 && opened) throw e; await nap([400, 1200, 3000][n] || 5000); }
  }
}
const blocked = k => { for (const p of BAD) if (k.startsWith(p)) return true; if (!opened) for (const [p, n] of reading) if (n && k.startsWith(p)) return true; return false; };
async function fetchRows(prefix, exact) { // {مفتاح: قيمة} ومعها اللي لسا ما انكتب، عشان ما نرجّع قديم
  const o = {}, got = [];
  if (exact) { for (let n = 0; ; n++) { try { const r = await one(prefix); if (r) got.push({ k: prefix, ...r }); break; } catch (e) { oops('read', e); if (n >= 3 && opened) throw e; await nap([400, 1200, 3000][n] || 5000); } } }
  else for (let from = 0; ;) { const R = await readPage(prefix, from); got.push(...R); if (R.length < 1000) break; from += 1000; }
  for (const x of got) {
    if (x.k === LEAD || x.k === WANT) continue; let r = x;
    if (ver.has(x.k)) { const w = ver.get(x.k); if (w == null || ms(w) > ms(x.t)) { r = await one(x.k); if (!r) continue; } } // انكتب وإحنا نقرا
    if (!ver.get(x.k) || ms(r.t) > ms(ver.get(x.k))) ver.set(x.k, r.t); o[x.k] = r.v;
  }
  if (exact && !got.length && !ver.has(prefix)) ver.set(prefix, null);
  const hit = k => exact ? k === prefix : k.startsWith(prefix), put = (k, v) => { if (!hit(k)) return; if (v === DEL) delete o[k]; else o[k] = copy(v); };
  if (frozen) for (const [k, , v, d] of frozen.rows) put(k, d ? DEL : v); for (const [k, v] of stuck) put(k, v); for (const [k, v] of dirty) put(k, v);
  return o;
}
async function read(prefix, exact) {
  if (clean(prefix) !== prefix) return {};
  inflight++; reading.set(prefix, (reading.get(prefix) || 0) + 1);
  try { await led; const o = await fetchRows(prefix, exact); BAD.delete(prefix); return o; }
  catch (e) { if (prefix) BAD.add(prefix); throw e; }
  finally { inflight--; const n = reading.get(prefix) - 1; if (n) reading.set(prefix, n); else reading.delete(prefix); }
}
function write(k, v) {
  if (!writing()) { HS.refused++; if (role !== 'wait') console.error('store: وصل بعد التسليم', k.slice(0, 40)); return; }
  if (clean(k) !== k) { HS.refused++; return; } // مفتاح فيه حرف ما تقبله القاعدة
  if (blocked(k)) { HS.refused++; return console.error('store: ما كتبنا', k.slice(0, 40), 'لأن قراءته ما كملت'); }
  if (stuck.delete(k)) HS.stuck = stuck.size; dirty.set(k, v); kick();
}

module.exports = {
  on: ON,
  health() { let host = ''; try { host = ON ? new URL(SB).host : ''; } catch { host = 'رابط غلط'; } return { on: ON, host, keyType: !KEY ? '' : KEY.startsWith('sb_secret') ? 'secret' : KEY.startsWith('sb_publishable') ? 'publishable (غلط، لازم secret)' : KEY.startsWith('eyJ') ? 'jwt' : 'غير معروف', role, epoch: L ? L.h.e : 0, sure: this.sure(), pending: dirty.size + (frozen ? frozen.rows.length : 0), locked: BAD.size, ...HS }; },
  // متأكدين إن الكتابة لنا؟ لو انقطعنا عن القاعدة نوقف الشراء قبل ما يقدر غيرنا يستلم
  sure: () => !ON || (role === 'lead' && mono() - sureAt < Math.max(TICK * 1.5, TAKE * .6)),
  onClose(f) { closers.push(f); }, // f(السبب): وقّف استقبال اللاعبين الحين
  onLast(f) { lasts.push(f); }, // f(): اكتب كل اللي مأجله
  onGone(f) { onGone = f; },
  drain,
  // فحص حي: نكتب مفتاح صغير ونقراه
  async probe() {
    const k = 'health:probe', v = Date.now(); if (!ON) return { ok: true, local: true };
    try { new URL(SB); } catch { return { ok: false, err: 'SUPABASE_URL مو رابط صحيح، لازم يكون مثل https://xxxx.supabase.co' }; }
    try { await rest('?select=k&limit=1'); } catch (e) { const s = e.status; return { ok: false, status: s, err: (s === 401 || s === 403 ? 'المفتاح مرفوض: ' : s === 404 ? 'جدول kv مو موجود: ' : '') + why(e) }; }
    try { this.put(k, v); const done = await this.flushNow(), got = (await one(k) || {}).v; return { ok: got === v, status: 200, err: got === v ? '' : (!done && HS.err) || 'كتبنا وما رجع نفس الشي' }; } catch (e) { return { ok: false, err: why(e) }; }
  },
  // كل المفاتيح اللي تبدأ بـ prefix
  async load(prefix) { if (!ON) { const o = {}; for (const k in KV) if (k.startsWith(prefix)) o[k] = KV[k]; return o; } return read(prefix, false); },
  async get(k) { if (!ON) return KV[k] == null ? null : KV[k]; const o = await read(k, true); return o[k] == null ? null : o[k]; },
  put(k, v) { if (!ON) { KV[k] = v; return kvSave(); } write(k, v); },
  del(k) { if (!ON) { delete KV[k]; return kvSave(); } write(k, DEL); },
  // جاهز = استلمنا الكتابة وكل قراءات التشغيل خلصت
  async settled() { await led; while (inflight) await nap(60); opened = true; },
  // ينتظر لين ينحفظ كل اللي قبله. true = انحفظ
  async flushNow(max = 20000) { if (!ON) { if (kvT) kvNow(); return true; } if (!writing()) return false; clearTimeout(flushT); flushT = null; hurry++; const end = mono() + max; try { while ((dirty.size || frozen) && writing() && mono() < end) await Promise.race([pump(), nap(Math.max(50, end - mono()))]); } finally { hurry--; } return !dirty.size && !frozen; },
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
    if (!writing()) return; // بعد التسليم ما نحذف شي
    try { await fetch(`${SB}/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: H({ 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: list }) }); } catch (e) { console.error('store delFiles', e.message); }
  }
};
if (ON) start();
// نبقي سوبابيس صاحي: المشروع المجاني يوقف لو ما صار عليه نشاط أسبوع، فنكتب مفتاح صغير كل ١٢ ساعة
if (ON) { const ping = () => { if (role === 'lead') module.exports.put('health:alive', Date.now()); }; setTimeout(ping, 60e3).unref(); setInterval(ping, 12 * 3600e3).unref(); }
