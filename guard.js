// حارس العمليات: أي طلب يغيّر رصيد أو أغراض أو أي شي محفوظ يمر من هنا.
//   1) لو الحفظ متعطل نرفضه قبل ما ينلمس شي.
//   2) نشغّل العملية، وما نرد «تم» إلا بعد ما القاعدة تأكد إن كل اللي تغيّر فيها انحفظ (store.js confirm).
//   3) لو تأخر التأكيد نقول «لسا ما تأكدت» ونكمّل لحالنا، ونفس الطلب لو انعاد (نفس X-Rid) يرجع له نفس الجواب بدون ما يتكرر الشراء.
// رقم الطلب X-Rid = وقت إنشائه + رقم عشوائي. القاعدة اللي تمنع التكرار مهما طال الوقت أو كثرت العمليات بعده:
//   أ) ما ينفذ أول مرة إلا خلال LIVE من إنشائه، وبعد ما هالنسخة من السيرفر فتحت. غيره ينرفض للأبد، فطلب قديم متأخر بالشبكة ما يقدر يخصم.
//   ب) خلال عمر السيرفر كل رقم موجود بالذاكرة مدة أطول من LIVE، فالتكرار ينمسك.
//   ج) والجواب ينحفظ بسجل rid:<بصمة> بنفس دفعة العملية (يا الاثنين يا ولا واحد)، فاللي يسأل بعد إعادة التشغيل يعرف إنها تمت.
//   د) أي رفض معه dead يقتل الرقم: لو وصل مرة ثانية ما يتنفذ، والمتصفح يسوي رقم جديد. غيره (الموقع يتجهّز، انقطع النت) ما يعرف وش صار، فالمتصفح يعيد نفس الرقم.
// التفصيل بـ docs/PERSISTENCE.md
const crypto = require('crypto'), { Readable } = require('stream');
const WAIT = +process.env.STORE_HOLD_MS || 8000, LIVE = +process.env.RID_LIVE_MS || 120e3, AHEAD = 60e3, KEEP = LIVE + AHEAD + 5 * 60e3, HOURS = 48, MAX = 60000, BODY = 4096;
const BUSY = { err: 'الحفظ متأخر لحظات، جرّب بعد شوي. ما انخصم منك شي', wait: 1 };
const PEND = { err: 'عمليتك وصلت بس لسا ما تأكد حفظها. لا تعيدها، بتكمل لحالها أول ما يرجع الحفظ', wait: 1, pend: 1 };
const PREV = { err: 'عمليتك اللي قبل لسا ما تأكد حفظها، انتظر شوي', wait: 1 };
const LOST = { err: 'ما تأكد حفظ العملية. حدّث الصفحة وشيّك على رصيدك قبل تعيدها', lost: 1 };
const OLD = { err: 'الصفحة قديمة، حدّثها وجرّب من جديد. ما انخصم منك شي', old: 1 };
const STALE = { err: 'انتهى وقت هالطلب وما تنفذ. ما انخصم منك شي، جرّب من جديد', stale: 1 };
const ASK = { err: 'الحفظ متأخر لحظات وما قدرنا نتأكد من عمليتك. شيّك على رصيدك قبل تعيدها', wait: 1 };
const HELD = { err: 'حسابك فيه مشكلة حفظ وموقفين عليه الشراء لين تنحل، كلّم التيم', held: 1 };
// اللي يقرا بس: يشتغل حتى لو الحفظ متعطل
const READ = {
  '/api/me': 1, '/api/prog': 1, '/api/dive': 1, '/api/recap': 1, '/api/mkroom': 1, '/api/saves': 1, '/api/world/me': 1, '/api/world/realm': 1, '/api/world/fronts': 1,
  '/api/friends': ['list', 'invite', 'ask', 'askno', 'invans'], '/api/gift': ['info', 'inbox', 'thx'], '/api/chal': ['list'], '/api/sched': ['list'], '/api/night': ['list'], '/api/ask': ['view'], '/api/bx': ['view', 'cat'], '/api/zb': ['get'], '/api/diw': ['view', 'home', 'get', 'peek', 'call'], '/api/uname': ['check'],
  '/api/bxs': m => m.kind === 'team' && m.op === 'view', '/api/favs': m => !Array.isArray(m.favs), '/api/beit': m => m.op !== 'wipe', '/api/pl': m => m.op !== 'patch'
};
const isRead = (p, m) => { const r = READ[p]; return r === 1 || (Array.isArray(r) ? (m.op == null || m.op === '' ? p !== '/api/uname' : r.includes(String(m.op))) : typeof r === 'function' ? r(m) : false); };

module.exports = ({ STORE, PTS, keyOf, ipOf }) => {
  const RID = new Map(), OPEN = new Map(); // رقم → العملية · حساب → عملية لسا ما تأكدت
  let O = Date.now(); // متى فتحت هالنسخة
  const now = () => Date.now(), ts = r => { const m = /^([0-9a-z]{8,9})-[\w-]{16,40}$/.exec(r || ''); return m ? parseInt(m[1], 36) : 0; }, rkey = (k, r) => 'rid:' + crypto.createHash('sha256').update((k || '') + '|' + r).digest('base64url').slice(0, 27);
  const J = (res, c, o, h) => { if (res.headersSent || res.destroyed) return; res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(o.wait ? { 'Retry-After': '5' } : {}), ...h }); res.end(JSON.stringify(o)); };
  setInterval(() => { const t = now(); for (const [r, E] of RID) if (t - E.at > KEEP && !E.pend) { RID.delete(r); STORE.forget(r); } }, 60e3).unref();
  setInterval(() => { if (STORE.sure()) STORE.purge('rid:', now() - HOURS * 3600e3).catch(e => console.error('rid purge', e.message)); }, 3600e3).unref(); // الأجوبة القديمة. الأمان ما يعتمد عليها
  const HIT = new Map(), many = req => { const ip = ipOf(req), t = now(), x = HIT.get(ip) || { t, n: 0 }; if (t - x.t > 10e3) { x.t = t; x.n = 0; } x.n++; HIT.set(ip, x); if (HIT.size > 5000) HIT.clear(); return x.n > 60; }; // نفس حد السيرفر، قبل ما نحجز ذاكرة لأي رقم
  const nap = ms => new Promise(y => setTimeout(y, ms, null).unref());

  // يشغّل العملية ويمسك ردها لين يتأكد الحفظ. mark: يسجل رقم الطلب مع الحساب بنفس الدفعة
  function hold(res, run, mark) {
    const wh = res.writeHead, en = res.end, c = STORE.begin(), E = { code: 200, head: null, body: '', p: null, pend: false };
    return new Promise(y => {
      let over = false; const back = () => { res.writeHead = wh; res.end = en; };
      res.writeHead = (code, h) => { E.code = code; E.head = h; return res; };
      res.end = b => {
        if (over) return res; over = true; back(); E.body = b == null ? '' : b;
        const good = E.code >= 200 && E.code < 300; if (good && c.keys.size && mark) STORE.run(c, () => { try { mark(c, E); } catch (e) { console.error('guard mark', e.message); } });
        E.wrote = c.keys.size > 0 || c.bad; E.p = STORE.finish(c); y(E); return res;
      };
      // لو الجوال قطع الاتصال ما نوقف: العملية تكمل وجوابها يبقى لنفس الرقم. وهذا لو علقت ولا ردت أبد
      setTimeout(() => { if (over) return; over = true; back(); E.code = 504; E.head = { 'Content-Type': 'application/json' }; E.body = JSON.stringify(ASK); E.p = STORE.finish(c); y(E); }, 60e3).unref();
      Promise.resolve().then(() => STORE.run(c, run)).catch(e => { console.error('guard', e); if (!over) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end('{"err":"صار خطأ"}'); } });
    });
  }
  // الرد النهائي: خطأ العملية نفسه يرجع على طول، والنجاح ينتظر التأكيد
  async function answer(res, E) {
    if (E.code < 200 || E.code >= 300 || !E.wrote) { if (res.headersSent || res.destroyed) return; res.writeHead(E.code, E.head || {}); return res.end(E.body); }
    const ok = await Promise.race([E.p, nap(WAIT)]);
    if (ok === null) return J(res, 503, PEND); if (!ok) return J(res, 503, LOST);
    if (res.headersSent || res.destroyed) return; res.writeHead(E.code, E.head || {}); res.end(E.body);
  }

  // طلبات JSON: apiRoute، ولوحة الإدارة (who يرجّع صاحب الطلب)
  function json(req, res, next, { max = BODY, who = null } = {}) {
    const url = req.url.split('?')[0], C = [] /* الرقم بالترويسة وبالرابط: وسيط ديسكورد ممكن يشيل الترويسات */; let n = 0, dead = false;
    req.on('data', d => { n += d.length; if (n > max) { dead = true; req.destroy(); } else C.push(d); });
    req.on('end', () => { if (!dead) go(Buffer.concat(C)).catch(e => { console.error('guard', e); J(res, 500, { err: 'صار خطأ' }); }); });
    async function go(buf) {
      const again = () => { const q = Readable.from(buf.length ? [buf] : [], { objectMode: false }); q.url = req.url; q.method = req.method; q.headers = req.headers; q.socket = req.socket; return q; };
      let m = null; try { m = JSON.parse(buf.toString()); } catch {} if (!m || typeof m !== 'object') return next(again(), res);
      const k = who ? who(req) : keyOf(m), uk = k && !who && 'u:' + k;
      if (who && !k) return next(again(), res); // مو داخل: الصفحة نفسها ترفضه
      if (isRead(url, m)) { if (uk && STORE.unsaved(uk) && !STORE.sure()) res.setHeader('X-Unsaved', '1'); return next(again(), res); }
      const X = String(req.headers['x-rid'] || (/[?&]_r=([\w-]+)/.exec(req.url) || [])[1] || ''), t0 = ts(X); if (!t0) return J(res, 400, OLD);
      const rid = rkey(k, X), h = crypto.createHash('sha256').update(url + '\n').update(buf).digest('base64url').slice(0, 16);
      const E0 = RID.get(rid); if (E0) { if (E0.h !== h) return J(res, 409, { err: 'طلب مكرر غلط' }); const R = await E0.run; return R.no ? J(res, R.c, R.no) : answer(res, R); }
      if (many(req)) return J(res, 429, { err: 'شوي شوي' }); if (RID.size >= MAX) return J(res, 503, BUSY);
      if (t0 - now() > 3600e3) return J(res, 409, { ...STALE, now: now(), dead: 1 });
      let give; const E = { h, at: Math.max(now(), t0), pend: true, run: new Promise(y => give = y) }; RID.set(rid, E); // من هنا أي نسخة ثانية من الطلب تنتظر هذي
      const no = (o, c = 503) => { o = { ...o, dead: 1 }; E.pend = false; give({ no: o, c }); return J(res, c, o); }; // الرقم مات: ما يتنفذ أبد
      const late = now() - t0 > LIVE || t0 - now() > AHEAD || t0 < O;
      if (late || t0 < O + AHEAD + 10e3) { // ممكن انطلب من نسخة قبل هذي: نشوف هل تم
        let v; try { v = await STORE.peek(rid); } catch { RID.delete(rid); E.pend = false; give({ no: ASK, c: 503 }); return J(res, 503, ASK); } // ما قدرنا نقرا: ما ندري هل تمت، فالرقم ما يموت
        if (v) { if (v.h !== h) return no({ err: 'طلب مكرر غلط' }, 409); const R = { code: 200, head: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, body: JSON.stringify(PTS.txBack(uk ? k : null, v.b)), wrote: true, p: Promise.resolve(true) }; E.pend = false; give(R); return answer(res, R); }
        if (late) return no({ ...STALE, now: now() }, 409);
      }
      if (!STORE.sure()) { STORE.nudge(); return no(BUSY); }
      if (uk && STORE.held(uk)) { STORE.unstick(5000); return no(HELD); }
      if (k && OPEN.has(k)) return no(PREV);
      if (!await STORE.ready()) return no(BUSY); // ما كتبنا من مدة: نتأكد إن القاعدة تقبل الكتابة، قبل ما نلمس رصيده
      if (now() - t0 > LIVE) return no({ ...STALE, now: now() }, 409);
      const R = await hold(res, () => next(again(), res), (c, r) => { STORE.fresh(rid); STORE.put(rid, { h, b: PTS.txKeep(String(r.body)) }); }); give(R);
      R.p.then(() => { E.pend = false; if (OPEN.get(k) === R) OPEN.delete(k); });
      if (k && R.wrote && R.code < 300) { const ok = await Promise.race([R.p, nap(WAIT)]); if (ok === null) { OPEN.set(k, R); return J(res, 503, PEND); } }
      return answer(res, R);
    }
  }
  // طلبات فيها ملفات، ولوحة الإدارة: نفس الحماية بدون رقم الطلب
  async function raw(req, res, next) { if (!STORE.sure() || !await STORE.ready()) return J(res, 503, BUSY); return answer(res, await hold(res, next)); }
  return { json, raw, isRead, opened() { O = Date.now(); }, BUSY, PEND };
};
