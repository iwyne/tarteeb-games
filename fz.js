// فوازير ترتيب: غرفة وحدة للحلقة، المقدم علي أو بشرى.
// مقفولة على التيم (توكن TEAM_PIN) لين يفتحونها من الإعدادات. بنك الأسئلة والليالي لعلي وبشرى بس.
// كل شي بالويب سوكت: {t:'fz', k:...}. الصور بـ STORE.putFile('fz/<id>.img') وتنخدم من /fzimg/<id>
const crypto = require('crypto');
const BOSS = ['علي', 'بشرى'];
const SEG = { fz: { n: 'فزورة', v: 1000 }, img: { n: 'تحدي الصور', v: 1000 }, math: { n: 'رياضيات', v: 500 }, tot: { n: 'هذا أو هذا', v: 500 }, bet: { n: 'المراهنة', v: 0 } };
// العجلة: نفس خانات التصميم. w = الوزن (احتمال الطلعة)
const WHEEL = [
  { k: 'p1000', n: '+١٠٠٠', w: 16 }, { k: 'zero', n: 'تصفير', w: 5 }, { k: 'dbl', n: 'دبل!', w: 14 }, { k: 'm1000', n: '−١٠٠٠', w: 10 },
  { k: 'steal', n: 'اسرق ١٠٠٠', w: 12 }, { k: 'p2000', n: '+٢٠٠٠', w: 9 }, { k: 'pass', n: 'تمرير', w: 17 }, { k: 'q1500', n: 'سؤال ١٥٠٠', w: 17 }
];
const SPIN_MS = 6500, BUZZ_WIN = 220, AUD_PTS = 100, PRED_PTS = 300;
const id = () => crypto.randomBytes(5).toString('hex');
const clean = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
// مطابقة الأجوبة: بدون تشكيل وهمزات وتاء مربوطة و«ال» والمسافات، والأرقام العربية تصير إنجليزية
const norm = s => String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(^|\s)ال/g, '$1').replace(/[^\p{L}\p{N}]+/gu, '');
const matches = (txt, q) => { const t = norm(txt); return !!t && [q.a, ...(q.alt || [])].some(x => norm(x) === t); };

module.exports = S => {
  let D = { open: false, sub: false, buzz: false, vol: { mus: 80, fx: 90, mute: false }, ph: {}, br: { n: 8, names: [], w: {} }, nn: 30, Q: [], nights: {}, aud: {}, eps: [], seeded: 0 };
  let ready = false, saveT = null;
  const now_ = () => { if (saveT) { clearTimeout(saveT); saveT = null; S.STORE.put('fz', D); } }, save = () => { clearTimeout(saveT); saveT = setTimeout(now_, 1500); }; if (S.STORE.onLast) S.STORE.onLast(now_);
  const seed = () => { // بنك الأسئلة الجاهز يدخل مرة وحدة
    let B = []; try { B = require('./games/fz-bank'); } catch {}
    if ((D.seeded || 0) >= B.length) return;
    const kk = q => q.q + '|' + q.a, have = new Set(D.Q.filter(q => q.src === 'bank').map(kk));
    B.forEach(b => { if (!have.has(kk(b))) D.Q.push({ id: id(), seg: b.seg, q: b.q, a: b.a, alt: b.alt || [], op: b.op || [], img: '', v: b.v || SEG[b.seg].v, src: 'bank', by: '', st: 'ok', night: 0, used: '', at: Date.now() }); });
    D.seeded = B.length; save();
  };
  S.STORE.get('fz').then(j => { if (j && typeof j === 'object') D = { ...D, ...j }; }).catch(e => console.error('fz load', e.message)).finally(() => { ready = true; seed(); });

  const subs = new Set();
  const out = (ws, o) => S.send(ws, { t: 'fz', ...o });
  // ===== الحلقة الحية =====
  let L = null; const fresh = () => ({ on: false, night: 0, ph: 'idle', cs: [], list: [], qi: -1, q: null, rev: false, buzz: null, tm: null, wheel: null, bet: null, solo: null, pause: '', pred: { open: false, v: {} }, aa: {}, aok: 0, ep: null, cue: null, brk: null, ops: [], opsOn: false, show: '', segT: null });
  L = fresh();
  const night = n => D.nights[n] || (D.nights[n] = { t: '', cs: [], ord: [], done: 0 });
  const qById = i => D.Q.find(q => q.id === i);
  const csOf = key => L.cs.find(c => c.key === key);
  const online = () => { const m = new Map(); subs.forEach(w => { if (w.fz && w.fz.role !== 'tv' && w.readyState === 1) m.set(w.fz.key, w.fz.n); }); return m; };
  const log = (e, o = {}) => { if (!L.ep) return; L.ep.ev.push({ at: Date.now(), e, ...o }); if (L.ep.ev.length > 500) L.ep.ev.shift(); };
  const qPub = (q, full) => q && { id: q.id, seg: q.seg, sn: SEG[q.seg] ? SEG[q.seg].n : '', q: q.q, op: full === 'boss' || L.opsOn ? L.ops : [], opsOn: L.opsOn, img: q.img ? '/fzimg/' + q.img : '', v: L.solo ? L.solo.v : q.v, by: q.src === 'aud' ? q.by : '', ...(full ? { a: q.a, alt: q.alt || [] } : {}) };

  function view(w) {
    const me = w.fz, boss = me.role === 'boss', full = boss ? 'boss' : L.rev, my = csOf(me.key);
    const b = L.buzz, bt = L.bet;
    const v = {
      now: Date.now(), buzzOn: !!D.buzz, on: L.on, night: L.night, title: L.on ? night(L.night).t : '', ph: L.ph, pause: L.pause, rev: L.rev, cue: L.cue,
      me: { key: me.key, n: me.n, role: me.role, cs: !!my },
      cs: L.cs.map(c => ({ key: c.key, n: c.n, s: c.s, dbl: !!c.dbl, on: online().has(c.key) })),
      q: qPub(L.q, full), qi: L.qi, qn: L.list.length,
      buzz: b && { open: b.open, lock: b.lock, tried: b.tried, mine: my ? b.tried.includes(me.key) : false },
      tm: tmPub(), wheel: L.wheel && { key: L.wheel.key, at: L.wheel.at, res: Date.now() - L.wheel.at >= SPIN_MS || boss ? L.wheel.res : null, i: L.wheel.i, ms: SPIN_MS },
      solo: L.solo,
      bet: bt && { st: bt.st, w: bt.st === 'wager' ? Object.fromEntries(Object.keys(bt.w).map(k => [k, boss || k === me.key ? bt.w[k] : true])) : bt.w,
        ans: bt.st === 'done' || boss ? bt.ans : Object.fromEntries(Object.keys(bt.ans).map(k => [k, k === me.key ? bt.ans[k] : true])), mk: bt.mk },
      pred: { open: false, mine: null, n: {} }, // بدون جمهور: الفوازير للمقدم والمتسابقين بس (المشاهدين بالديسكورد)
      aa: { mine: '', n: 0, ok: null },
      wheelSegs: WHEEL.map(x => x.n),
      last: L.last, host: L.ep ? L.ep.by : '', phs: Object.fromEntries(Object.entries(D.ph || {}).map(([n, i]) => [n, '/fzimg/' + i])),
      vol: D.vol || { mus: 80, fx: 90, mute: false }, segT: L.segT,
      show: L.show, br: L.show === 'br' || me.role === 'boss' ? bracket() : null, st: L.show === 'st' ? standings() : null,
      brk: L.brk && { at: L.brk.at, end: L.brk.end, msg: L.brk.msg, off: L.brk.off || 0 }
    };
    if (me.role === 'tv') { const n = L.on ? L.night : (() => { for (let i = 1; i <= D.nn; i++) if (!night(i).done) return i; return 1; })(); v.next = { n, t: night(n).t, cs: night(n).cs, at: night(n).at || 0 }; }
    if (boss) {
      v.list = L.list.map(i => { const q = qById(i); return q ? { id: q.id, seg: q.seg, q: q.q.slice(0, 80), a: q.a } : { id: i, seg: '', q: '(انحذف)', a: '' }; });
      v.ppl = [...online()].map(([key, n]) => ({ key, n }));
      v.aans = [];
    }
    return v;
  }
  const audName = k => { for (const w of subs) if (w.fz && w.fz.key === k) return w.fz.n; return D.aud[k] && D.aud[k].n; };
  let castT = null;
  const cast = () => { if (castT) return; castT = setTimeout(() => { castT = null; subs.forEach(w => { if (w.readyState !== 1) return subs.delete(w); if (w.fz) out(w, { k: 'st', s: view(w) }); }); }, 30); };
  const cue = c => { L.cue = { c, at: Date.now() }; };

  function award(key, d, why) { const c = csOf(key); if (!c) return; d = Math.max(d, -c.s); if (!d) return; c.s += d; L.last = { key, d, at: Date.now() }; /* النتيجة ما تنزل تحت الصفر */ log('pts', { n: c.n, d, why }); }
  function closeBuzz() { if (L.buzz) { clearTimeout(L.buzz.win); L.buzz.open = false; } }
  function pickBuzz() { // اللي ضغطوا بنفس اللحظة تقريباً: الأسرع بزمن الرد عنده (عشان النت البطيء ما يظلم أحد)
    const b = L.buzz; if (!b || !b.pend.length || b.lock) return;
    b.pend.sort((x, y) => x.rt - y.rt || x.at - y.at); const w = b.pend[0];
    b.lock = w.key; b.open = false; b.pend = []; stopTimer();
    log('buzz', { n: csOf(w.key).n, rt: w.rt }); cue('buzz'); cast();
  }
  function stopTimer() { if (L.tm) { clearTimeout(L.tm.h); L.tm = null; } }
  function startTimer(s) { stopTimer(); const ms = Math.max(3, Math.min(120, +s || 15)) * 1000; L.tm = { end: Date.now() + ms, ms }; L.tm.h = setTimeout(() => { if (L.tm && !L.tm.left) { L.tm = { done: true }; cue('time'); closeBuzz(); cast(); } }, ms); }
  const tmPub = () => L.tm && { end: L.tm.end, ms: L.tm.ms, left: L.tm.left, done: L.tm.done };
  function setQ(i) {
    const q = qById(L.list[i]); if (!q) return false;
    closeBuzz(); stopTimer(); L.qi = i; L.q = q; L.rev = false; L.buzz = null; L.aa = {}; L.aok = 0; L.wheel = null;
    L.ops = [...(q.op || [])]; L.opsOn = q.seg === 'tot' && L.ops.length > 0;
    L.bet = q.seg === 'bet' ? { st: 'wager', w: {}, ans: {}, mk: {} } : null;
    L.ph = q.seg === 'bet' ? 'bet' : 'q'; log('q', { qid: q.id, q: q.q.slice(0, 120) }); cue('q'); return true;
  }
  function reveal() {
    if (!L.q || L.rev) return; L.rev = true; closeBuzz(); stopTimer();
    const ok = 0;
    L.aok = ok; L.solo = null; log('rev', { a: L.q.a, aud: ok }); cue('rev'); save();
  }
  function endEp() {
    if (!L.on) return; closeBuzz(); stopTimer();
    const top = [...L.cs].sort((a, b) => b.s - a.s), win = top[0] && (!top[1] || top[0].s > top[1].s) ? top[0] : null;

    L.ph = 'end'; L.pred.open = false; cue('win');
    const ep = L.ep; ep.end = Date.now(); ep.cs = L.cs.map(c => ({ n: c.n, s: c.s })); ep.win = win ? win.n : 'تعادل'; log('end', { win: ep.win });
    L.list.forEach((i, x) => { if (x <= L.qi) { const q = qById(i); if (q) q.used = ep.id; } });
    night(L.night).done = Date.now();
    D.eps.unshift(ep); D.eps = D.eps.slice(0, 60); save();
  }
  // المتسابق قطع نته: نوقف كل شي لين المقدم يكمّل
  function onClose(ws) {
    subs.delete(ws); const k = ws.fz && ws.fz.key; if (!k) return;
    const still = [...subs].some(w => w.fz && w.fz.key === k && w.readyState === 1);
    const c = csOf(k); if (c && !still && L.on && L.ph !== 'end' && !L.pause) { L.pause = c.n; if (L.tm && L.tm.end) { L.tm.left = Math.max(0, L.tm.end - Date.now()); clearTimeout(L.tm.h); } closeBuzz(); log('pause', { n: c.n }); }
    cast();
  }

  function hostOp(w, m) {
    const op = m.op;
    if (op === 'start') {
      const n = Math.max(1, Math.min(60, +m.night || 1)), N = night(n), on = online();
      const keys = (Array.isArray(m.cs) ? m.cs : []).map(String).filter(k => on.has(k)).slice(0, 6);
      if (keys.length < 1) return out(w, { k: 'msg', msg: 'اختر المتسابقين (لازم يكونون داخلين الصفحة)' });
      L = fresh(); L.on = true; L.night = n; L.ph = 'intro'; L.list = N.ord.filter(i => { const q = qById(i); return q && q.st === 'ok'; });
      L.cs = keys.map(k => ({ key: k, n: on.get(k), s: 0, dbl: false }));
      L.ep = { id: id(), night: n, at: Date.now(), by: w.fz.n, cs: L.cs.map(c => ({ n: c.n, s: 0 })), ev: [] };
      log('start', { cs: L.cs.map(c => c.n).join(' ضد ') }); cue('intro'); return cast();
    }
    if (op === 'reset') { closeBuzz(); stopTimer(); L = fresh(); return cast(); }
    if (op === 'segt') { const t = clean(m.tx, 40); if (!t) return; L.segT = { t, at: Date.now() }; cue('seg'); return cast(); } // عنوان فقرة بشاشة العرض (نفس انتقال أبو عمر)
    if (op === 'vol') { const V = D.vol || (D.vol = { mus: 80, fx: 90, mute: false }); if (m.mus != null) V.mus = Math.max(0, Math.min(100, +m.mus || 0)); if (m.fx != null) V.fx = Math.max(0, Math.min(100, +m.fx || 0)); if (m.mute != null) V.mute = !!m.mute; save(); return cast(); }
    if (op === 'show') { L.show = ['br', 'st'].includes(m.v) ? m.v : ''; if (L.show) cue('drum'); return cast(); }
    if (op === 'brk') { // استراحة: شاشة وموسيقى للكل، وكل شي يوقف لين نكمّل
      if (m.on) {
        if (L.brk && !L.brk.off) { const mn = Math.max(0, Math.min(30, +m.min || 0)); L.brk.end = mn ? Date.now() + mn * 60e3 : 0; if (m.msg != null) L.brk.msg = clean(m.msg, 60); return cast(); }
        const mn = Math.max(0, Math.min(30, +m.min || 0)); closeBuzz(); if (L.tm && L.tm.end) { L.tm.left = Math.max(0, L.tm.end - Date.now()); clearTimeout(L.tm.h); }
        L.brk = { at: Date.now(), end: mn ? Date.now() + mn * 60e3 : 0, msg: clean(m.msg, 60) }; log('brk', { min: mn });
      } else if (L.brk && !L.brk.off) {
        const B = L.brk; B.off = Date.now(); log('brkend');
        setTimeout(() => { if (L.brk === B) { L.brk = null; if (L.tm && L.tm.left && !L.pause) startTimer(L.tm.left / 1000); cast(); } }, 1200);
      }
      return cast();
    }
    if (!L.on) return;

    if (op === 'go') { const i = m.i === 'next' ? L.qi + 1 : +m.i; if (!setQ(i)) out(w, { k: 'msg', msg: 'ما فيه سؤال بعد بهالليلة، أضف من البنك' }); return cast(); }
    if (op === 'extra') { const q = qById(String(m.id)); if (!q) return; if (!L.list.includes(q.id)) L.list.splice(L.qi + 1, 0, q.id); setQ(L.list.indexOf(q.id)); return cast(); }
    if (op === 'buzz') {
      if (m.open) { if (!L.q || L.rev || L.ph !== 'q') return; closeBuzz(); const tried = L.buzz && !m.reset ? L.buzz.tried : []; L.buzz = { open: true, lock: null, tried, pend: [], t0: Date.now() }; cue('open'); if (m.s) startTimer(m.s); }
      else closeBuzz();
      return cast();
    }
    if (op === 'judge') {
      const b = L.buzz; if (!b || !b.lock || !L.q) return; const c = csOf(b.lock);
      if (m.ok) {
        const v = (L.solo ? L.solo.v : L.q.v) * (c.dbl ? 2 : 1); if (c.dbl) { c.dbl = false; log('dbl', { n: c.n }); }
        award(c.key, v, 'صح'); cue('ok'); reveal();
      } else {
        b.tried.push(b.lock); log('wrong', { n: c.n }); b.lock = null; cue('no');
        const left = L.cs.filter(x => !b.tried.includes(x.key) && (!L.solo || x.key === L.solo.key));
        if (left.length && m.reopen !== false) { b.open = true; b.pend = []; } else b.open = false;
      }
      return cast();
    }
    if (op === 'reveal') { L.opsOn = L.opsOn || false; reveal(); return cast(); }
    if (op === 'ops') { if (!L.q) return; let a = (Array.isArray(m.list) ? m.list : []).map(x => clean(x, 80)).filter(Boolean); a = [...new Set(a)].slice(0, 6); if (a.length && !a.some(x => norm(x) === norm(L.q.a))) a.splice(Math.floor(Math.random() * (a.length + 1)), 0, L.q.a); L.ops = a; if (!a.length) L.opsOn = false; log('ops', { ops: a.join(' / ') }); return cast(); }
    if (op === 'ans') { // تعديل الجواب وسط الحلقة: ينحفظ بالبنك بعد، والخيارات تتبدل معه
      if (!L.q) return; const na = clean(m.a, 120); if (!na) return; const old = L.q.a;
      L.q.a = na; if (m.alt != null) L.q.alt = String(m.alt).split(/[،,\n]/).map(x => clean(x, 80)).filter(Boolean).slice(0, 12);
      const swap = A => { const r = []; A.map(x => norm(x) === norm(old) ? na : x).forEach(x => { if (!r.some(y => norm(y) === norm(x))) r.push(x); }); if (A.length && !r.some(x => norm(x) === norm(na))) r.push(na); return r; };
      L.ops = swap(L.ops); if (L.q.op && L.q.op.length) L.q.op = swap(L.q.op);
      log('ans', { from: old, to: na }); save(); return cast();
    }
    if (op === 'opsOn') { if (!L.q || !L.ops.length) return; L.opsOn = !!m.on; if (L.opsOn) { log('opsOn'); cue('q'); } return cast(); }
    if (op === 'say') { // بدون زر: المقدم يحدد مين قالها أول
      const c = csOf(String(m.key)); if (!c || !L.q || L.rev || L.ph !== 'q') return;
      if (!L.buzz) L.buzz = { open: false, lock: null, tried: [], pend: [] };
      if (m.ok) { L.buzz.lock = c.key; const v = (L.solo ? L.solo.v : L.q.v) * (c.dbl ? 2 : 1); if (c.dbl) { c.dbl = false; log('dbl', { n: c.n }); } award(c.key, v, 'صح'); cue('ok'); reveal(); }
      else { if (!L.buzz.tried.includes(c.key)) L.buzz.tried.push(c.key); log('wrong', { n: c.n }); cue('no'); }
      return cast();
    }
    if (op === 'pts') { const c = csOf(String(m.key)); const d = Math.max(-10000, Math.min(10000, Math.round(+m.d || 0))); if (c && d) { award(c.key, d, 'يدوي'); cue(d > 0 ? 'ok' : 'no'); } return cast(); }
    if (op === 'timer') { if (+m.s > 0) startTimer(m.s); else stopTimer(); return cast(); }
    if (op === 'spin') {
      const c = csOf(String(m.key)); if (!c || (L.wheel && Date.now() - L.wheel.at < SPIN_MS)) return;
      closeBuzz(); stopTimer(); let r = Math.random() * WHEEL.reduce((s, x) => s + x.w, 0), i = 0; while ((r -= WHEEL[i].w) > 0) i++;
      L.wheel = { key: c.key, i, res: WHEEL[i].n, k: WHEEL[i].k, at: Date.now(), done: false }; L.ph = 'wheel'; L.q = null; L.rev = false; L.buzz = null; L.bet = null; cue('spin');
      const W = L.wheel; setTimeout(() => { if (L.wheel !== W || W.done) return; W.done = true; spinFx(c, W.k); cast(); }, SPIN_MS);
      return cast();
    }
    if (op === 'bet') {
      const B = L.bet; if (!B) return;
      if (m.st === 'q' && B.st === 'wager') { L.cs.forEach(c => { if (B.w[c.key] == null) B.w[c.key] = 0; }); B.st = 'q'; log('wagers', { w: L.cs.map(c => c.n + ':' + B.w[c.key]).join('، ') }); cue('q'); if (m.s) startTimer(m.s); }
      else if (m.st === 'mark' && B.st !== 'wager') { const c = csOf(String(m.key)); if (c) B.mk[c.key] = !!m.ok; }
      else if (m.st === 'done' && B.st !== 'done') { L.cs.forEach(c => { if (B.mk[c.key] == null) return; const w = B.w[c.key] || 0; award(c.key, B.mk[c.key] ? w : -w, 'مراهنة'); }); B.st = 'done'; reveal(); }
      return cast();
    }
    if (op === 'pause') { if (!L.pause) { L.pause = 'المقدم'; if (L.tm && L.tm.end) { L.tm.left = Math.max(0, L.tm.end - Date.now()); clearTimeout(L.tm.h); } closeBuzz(); log('pause', { n: 'المقدم' }); } return cast(); }
    if (op === 'resume') { if (L.pause) { L.pause = ''; if (L.tm && L.tm.left && !L.brk) { const s = L.tm.left / 1000; startTimer(s); } log('resume'); } return cast(); }
    if (op === 'cue') { if (['intro', 'win', 'drum', 'ok', 'no'].includes(m.c)) cue(m.c); return cast(); }
    if (op === 'end') { endEp(); return cast(); }
  }
  function spinFx(c, k) {
    const o = L.cs.find(x => x !== c);
    if (k === 'p1000') award(c.key, 1000, 'العجلة');
    else if (k === 'p2000') award(c.key, 2000, 'العجلة');
    else if (k === 'm1000') award(c.key, -1000, 'العجلة');
    else if (k === 'zero') { if (c.s) award(c.key, -c.s, 'تصفير'); }
    else if (k === 'dbl') { c.dbl = true; log('dblset', { n: c.n }); }
    else if (k === 'steal' && o) { const t = Math.min(1000, Math.max(0, o.s)); if (t) { award(o.key, -t, 'انسرق'); award(c.key, t, 'سرقة'); } }
    else if (k === 'q1500') { L.solo = { key: c.key, v: 1500 }; log('solo', { n: c.n }); }
    log('wheel', { n: c.n, res: WHEEL.find(x => x.k === k).n }); cue(['m1000', 'zero'].includes(k) ? 'no' : k === 'pass' ? 'drum' : 'ok');
  }

  // ===== جدول البطولة والترتيب =====
  // البذور: ترتيب قياسي عشان الـ bye تروح للأوائل. المباراة تنحسم من السجل (آخر حلقة بين الاثنين) أو يدوي من المقدم (br.w)
  const seedOrder = size => { let o = [1]; while (o.length < size) { const m = o.length * 2 + 1; o = o.flatMap(x => [x, m - x]); } return o; };
  const RN = { 1: 'النهائي', 2: 'نصف النهائي', 4: 'ربع النهائي', 8: 'دور الـ16' };
  function bracket() {
    const B = D.br || (D.br = { n: 8, names: [], w: {} }), n = Math.max(2, Math.min(16, B.n || 8)); let size = 2; while (size < n) size *= 2;
    const P = i => ({ n: (B.names[i] || '').trim(), label: (B.names[i] || '').trim() || `متسابق ${i + 1}`, seed: i + 1 }), TBD = { tbd: 1, n: '', label: '؟' };
    let cur = seedOrder(size).map(sd => sd <= n ? P(sd - 1) : null); const rounds = [];
    for (let r = 0; cur.length > 1; r++) {
      const ms = [], next = [];
      for (let i = 0; i < cur.length; i += 2) {
        const a = cur[i], b = cur[i + 1], id = r + '-' + i / 2; let w = null;
        if (!a || !b) w = a || b;
        else if (a.tbd || b.tbd) w = TBD;
        else {
          const man = B.w && B.w[id];
          if (man === 'a') w = a; else if (man === 'b') w = b;
          else if (a.n && b.n) { const ep = D.eps.find(e => { const ns = (e.cs || []).map(c => norm(c.n)); return ns.length === 2 && ns.includes(norm(a.n)) && ns.includes(norm(b.n)); }); if (ep && ep.win) w = norm(ep.win) === norm(a.n) ? a : norm(ep.win) === norm(b.n) ? b : null; }
          if (!w) w = TBD;
        }
        ms.push({ id, a: a && { label: a.label, tbd: !!a.tbd }, b: b && { label: b.label, tbd: !!b.tbd }, w: w && !w.tbd ? w.label : null, bye: !a || !b });
        next.push(w);
      }
      rounds.push({ name: RN[ms.length] || 'الدور الأول', ms }); cur = next;
    }
    return { n, rounds, champ: cur[0] && !cur[0].tbd ? cur[0].label : null };
  }
  function standings() {
    const T = {}, add = n => T[norm(n)] || (T[norm(n)] = { n, p: 0, w: 0, pts: 0 });
    (D.br.names || []).filter(x => x && x.trim()).forEach(x => add(x.trim()));
    D.eps.forEach(e => (e.cs || []).forEach(c => { const t = add(c.n); t.p++; t.pts += c.s || 0; if (e.win && norm(e.win) === norm(c.n)) t.w++; }));
    const L = Object.values(T).sort((a, b) => b.w - a.w || b.pts - a.pts || a.p - b.p);
    if (!L.length) for (let i = 0; i < Math.max(2, Math.min(16, D.br.n || 8)); i++) L.push({ n: `متسابق ${i + 1}`, p: 0, w: 0, pts: 0, ph: 1 });
    return L;
  }

  // ===== البنك والليالي (علي وبشرى) =====
  const qFields = (q, m, boss) => {
    if (m.seg && SEG[m.seg]) q.seg = m.seg;
    if (m.q != null) q.q = clean(m.q, 400);
    if (m.a != null) q.a = clean(m.a, 120);
    if (m.alt != null) q.alt = (Array.isArray(m.alt) ? m.alt : String(m.alt).split(/[،,\n]/)).map(x => clean(x, 80)).filter(Boolean).slice(0, 12);
    if (m.op != null) q.op = (Array.isArray(m.op) ? m.op : []).map(x => clean(x, 80)).filter(Boolean).slice(0, 4);
    if (m.img != null && /^[a-f0-9]{0,10}$/.test(m.img)) q.img = m.img;
    if (boss && m.v != null) q.v = Math.max(0, Math.min(5000, Math.round(+m.v || 0)));
    if (q.seg === 'tot' && q.op.length === 2 && !q.op.includes(q.a)) q.a = q.op[0];
    else if (q.op.length && q.a && !q.op.some(x => norm(x) === norm(q.a))) { if (q.op.length >= 4) q.op[3] = q.a; else q.op.push(q.a); }
    return q;
  };
  function setNight(q, n) {
    n = Math.max(0, Math.min(60, +n || 0));
    if (q.night) { const N = night(q.night); N.ord = N.ord.filter(i => i !== q.id); }
    q.night = n; if (n) night(n).ord.push(q.id);
  }
  function bankOp(w, m) {
    const k = m.k, who = w.fz.n;
    if (k === 'bank') return out(w, { k: 'bank', Q: D.Q, nights: D.nights, nn: D.nn, br: D.br, bracket: bracket(), standings: standings(), buzz: !!D.buzz, ph: D.ph || {}, members: (S.STAFF && S.STAFF.members) || [], seg: SEG, aud: Object.entries(D.aud).map(([key, a]) => ({ key, ...a })).sort((a, b) => b.p - a.p).slice(0, 100), dc: !!process.env.DISCORD_WEBHOOK });
    if (k === 'eps') return out(w, { k: 'eps', eps: D.eps });
    if (k === 'epdel') { // حذف حلقة (تجريبية مثلاً): أسئلتها ترجع جديدة، والليلة ترجع ما انعرضت
      const ep = D.eps.find(e => e.id === String(m.id)); if (!ep) return;
      D.eps = D.eps.filter(e => e !== ep); let n = 0; D.Q.forEach(q => { if (q.used === ep.id) { q.used = ''; n++; } });
      if (!D.eps.some(e => e.night === ep.night)) night(ep.night).done = 0;
      if (m.aud) D.aud = {}; save(); out(w, { k: 'msg', msg: `انحذفت الحلقة، ورجع ${n} سؤال جديد` }); return out(w, { k: 'eps', eps: D.eps });
    }
    if (k === 'qadd') { const q = qFields({ id: id(), seg: 'fz', q: '', a: '', alt: [], op: [], img: '', v: 0, src: 'host', by: who, st: 'ok', night: 0, used: '', at: Date.now() }, m, true); if (!m.v) q.v = SEG[q.seg].v; if (!q.q || (!q.a && q.seg !== 'img')) return out(w, { k: 'msg', msg: 'اكتب السؤال والجواب' }); D.Q.push(q); if (m.night) setNight(q, m.night); save(); return bankOp(w, { k: 'bank' }); }
    const q = m.id && qById(String(m.id));
    if (k === 'qedit' && q) { qFields(q, m, true); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'qdel' && q) { setNight(q, 0); D.Q = D.Q.filter(x => x !== q); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'qst' && q) { q.st = m.st === 'ok' ? 'ok' : m.st === 'rej' ? 'rej' : 'pend'; if (q.st !== 'ok') setNight(q, 0); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'qnight' && q) { setNight(q, m.night); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'qunuse' && q) { q.used = ''; save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'qmove') { const N = night(+m.night), i = N.ord.indexOf(String(m.id)), j = i + (m.dir > 0 ? 1 : -1); if (i < 0 || j < 0 || j >= N.ord.length) return; [N.ord[i], N.ord[j]] = [N.ord[j], N.ord[i]]; save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'night') { const N = night(Math.max(1, Math.min(60, +m.n || 1))); if (m.tt != null) N.t = clean(m.tt, 60); /* tt مو t لأن t نوع الرسالة */ if (Array.isArray(m.cs)) N.cs = m.cs.map(x => clean(x, 24)).filter(Boolean).slice(0, 6); if (m.redo) N.done = 0; if (m.at != null) N.at = Math.max(0, Math.round(+m.at || 0)); if (m.at != null) cast(); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'nn') { D.nn = Math.max(1, Math.min(60, +m.n || 30)); save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'auto') { // يوزّع الأسئلة اللي بدون ليلة على الليالي حسب العدد المطلوب من كل فقرة
      const per = m.per || {}, from = Math.max(1, +m.from || 1), to = Math.min(D.nn, +m.to || D.nn); let moved = 0;
      const pool = {}; D.Q.filter(q => q.st === 'ok' && !q.night && !q.used).forEach(q => (pool[q.seg] = pool[q.seg] || []).push(q));
      Object.values(pool).forEach(a => a.sort(() => Math.random() - .5));
      for (let n = from; n <= to; n++) {
        const N = night(n), have = s => N.ord.filter(i => { const q = qById(i); return q && q.seg === s; }).length, csN = N.cs.map(norm);
        for (const s of Object.keys(SEG)) { let need = Math.max(0, Math.min(20, +per[s] || 0) - have(s)); const P = pool[s] || []; for (let i = 0; i < P.length && need > 0;) { if (P[i].by && csN.includes(norm(P[i].by))) { i++; continue; } setNight(P[i], n); P.splice(i, 1); need--; moved++; } }
      }
      save(); out(w, { k: 'msg', msg: `توزّع ${moved} سؤال` }); return bankOp(w, { k: 'bank' });
    }
    if (k === 'set') { if (m.buzz != null) { D.buzz = !!m.buzz; save(); cast(); return bankOp(w, { k: 'bank' }); } if (m.open != null) D.open = !!m.open; if (m.sub != null) D.sub = !!m.sub; save(); S.STAFF && S.STAFF.log && S.STAFF.log(who, `الفوازير: ${D.open ? 'مفتوحة للكل' : 'للتيم بس'}، استقبال الأسئلة ${D.sub ? 'مفتوح' : 'مقفول'}`); return bankOp(w, { k: 'bank' }); }
    if (k === 'photo') { const n = clean(m.n, 24); if (!n) return; D.ph = D.ph || {}; if (m.img && /^[a-f0-9]{10}$/.test(m.img)) D.ph[n] = m.img; else delete D.ph[n]; save(); cast(); return bankOp(w, { k: 'bank' }); }
    if (k === 'br') { const B = D.br; if (m.n != null) B.n = Math.max(2, Math.min(16, +m.n || 8)); if (Array.isArray(m.names)) B.names = m.names.slice(0, 16).map(x => clean(x, 24)); if (m.id) { B.w = B.w || {}; if (m.side === 'a' || m.side === 'b') B.w[String(m.id)] = m.side; else delete B.w[String(m.id)]; } save(); cast(); return bankOp(w, { k: 'bank' }); }
    if (k === 'audreset') { D.aud = {}; save(); return bankOp(w, { k: 'bank' }); }
    if (k === 'dc') {
      const url = String(process.env.DISCORD_WEBHOOK || '').trim(), text = clean(m.text, 400);
      if (!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(url)) return out(w, { k: 'msg', msg: 'DISCORD_WEBHOOK مو محطوط بريندر' });
      if (!text || !S.rate(w, 'fzdc', 15000)) return out(w, { k: 'msg', msg: 'انتظر شوي بين الإعلانات' });
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'فوازير ترتيب', content: text, allowed_mentions: { parse: [] } }) }).then(r => out(w, { k: 'msg', msg: r.ok ? 'انرسل للديسكورد' : 'الديسكورد رفض (' + r.status + ')' })).catch(() => out(w, { k: 'msg', msg: 'ما وصل للديسكورد' }));
      return;
    }
  }

  async function img(w, m) { // رفع صورة (لتحدي الصور): base64 بعد ما تصغر بالمتصفح
    const ok = w.fz.role === 'boss';
    if (!ok) return out(w, { k: 'msg', msg: 'انتظر شوي' });
    const b = Buffer.from(String(m.data || '').replace(/^data:[^,]*,/, ''), 'base64');
    if (b.length < 100 || b.length > 1.6e6 || !((b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50) || b.slice(8, 12).toString() === 'WEBP')) return out(w, { k: 'msg', msg: 'الصورة غلط أو كبيرة' });
    const i = id();
    try { await S.STORE.putFile(`fz/${i}.img`, b, b[0] === 0xff ? 'image/jpeg' : b[0] === 0x89 ? 'image/png' : 'image/webp'); out(w, { k: 'img', id: i, tag: m.tag }); }
    catch (e) { console.error('fz img', e.message); out(w, { k: 'msg', msg: 'ما قدرنا نرفع الصورة' }); }
  }

  function handle(ws, m) {
    const k = m.k;
    if (k === 'hello') {
      if (!ready) return setTimeout(() => handle(ws, m), 500);
      const who = S.STAFF && S.STAFF.check(m.tok);
      if (m.tv) { if (!who) return out(ws, { k: 'closed' }); /* شاشة العرض: للمقدم، وتنحط بصفحة المتسابقين والجمهور بعد */ ws.fz = { key: 'tv:' + (who || 'pub') + ':' + id(), n: who || '', role: 'tv' }; subs.add(ws); out(ws, { k: 'hi', role: 'tv', n: who, seg: SEG }); return cast(); }
      if (who) ws.fz = { key: 'st:' + who, n: who, role: BOSS.includes(who) ? 'boss' : 'team' };
      else return out(ws, { k: 'closed' });
      subs.add(ws); out(ws, { k: 'hi', role: ws.fz.role, n: ws.fz.n, sub: false, seg: SEG });
      const c = csOf(ws.fz.key); if (c && L.pause === c.n) log('back', { n: c.n });
      return cast();
    }
    const me = ws.fz; if (!me) return out(ws, { k: 'closed' }); if (me.role === 'tv') return;
    if (k === 'bye') return onClose(ws);
    if (me.role === 'boss') {
      if (k === 'h') return hostOp(ws, m);
      if (['bank', 'eps', 'qadd', 'qedit', 'qdel', 'qst', 'qnight', 'qunuse', 'qmove', 'night', 'nn', 'auto', 'set', 'audreset', 'dc', 'photo', 'epdel', 'br'].includes(k)) return bankOp(ws, m);
    }
    if (k === 'img') return img(ws, m);
    if (k === 'send') return; /* إرسال الأسئلة من غير المقدم انلغى */
    if (k === '_send_off') {
      if (me.role === 'pub' && !D.sub) return out(ws, { k: 'msg', msg: 'استقبال الأسئلة مقفول حالياً' });
      if (me.role !== 'boss' && !S.rate(ws, 'fzsend', 15000)) return out(ws, { k: 'msg', msg: 'انتظر شوي قبل ما ترسل ثاني' });
      if (D.Q.filter(q => q.st === 'pend' && q.key === me.key).length >= 30) return out(ws, { k: 'msg', msg: 'عندك أسئلة كثير تنتظر المراجعة' });
      const q = qFields({ id: id(), seg: 'fz', q: '', a: '', alt: [], op: [], img: '', v: 0, src: 'aud', by: me.n, key: me.key, st: 'pend', night: 0, used: '', at: Date.now() }, m, false);
      q.v = SEG[q.seg].v; if (q.q.length < 4 || !q.a) return out(ws, { k: 'msg', msg: 'اكتب السؤال وجوابه' });
      if (q.seg === 'img' && !q.img) return out(ws, { k: 'msg', msg: 'ارفع الصورة' });
      D.Q.push(q); save(); subs.forEach(w => { if (w.fz && w.fz.role === 'boss' && w !== ws) bankOp(w, { k: 'bank' }); }); return out(ws, { k: 'sent' });
    }
    const c = csOf(me.key);
    if (k === 'buzz') {
      const b = L.buzz; if (!D.buzz || !c || !b || !b.open || b.lock || L.pause || L.brk || b.tried.includes(c.key) || (L.solo && L.solo.key !== c.key) || b.pend.some(x => x.key === c.key)) return;
      b.pend.push({ key: c.key, rt: Math.max(80, Math.min(30000, +m.rt || 30000)), at: Date.now() });
      if (b.pend.length === 1) b.win = setTimeout(pickBuzz, BUZZ_WIN);
      return;
    }
    if (k === 'wager') { const B = L.bet; if (!c || !B || B.st !== 'wager') return; B.w[c.key] = Math.max(0, Math.min(Math.max(c.s, 500), Math.round(+m.n || 0))); return cast(); }
    if (k === 'bans') { const B = L.bet; if (!c || !B || B.st !== 'q') return; B.ans[c.key] = clean(m.text, 80); return cast(); }



  }
  // الصور: /fzimg/<id>
  function http(req, res) {
    const i = /^\/fzimg\/([a-f0-9]{10})$/.exec(req.url.split('?')[0]); if (!i) { res.writeHead(404); return res.end(); }
    const ext = S.STORE.fileUrl(`fz/${i[1]}.img`); if (ext) { res.writeHead(302, { Location: ext, 'Cache-Control': 'public, max-age=86400' }); return res.end(); }
    const b = S.STORE.getFileLocal(`fz/${i[1]}.img`); if (!b) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': b[0] === 0xff ? 'image/jpeg' : b[0] === 0x89 ? 'image/png' : 'image/webp', 'Cache-Control': 'public, max-age=86400' }); res.end(b);
  }
  return { handle, onClose, http, _t: { norm, matches, L: () => L, D: () => D } };
};
