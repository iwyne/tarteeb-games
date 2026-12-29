// أشياء عامة للموقع كله (ديسمبر ٢٠٢٦):
// وضع التوفير، شاشة «نصحّي السيرفر» وشريط الانقطاع، حدث النقاط المضاعفة، مكافأة الدخول اليومي،
// الغرف العامة المفتوحة، الداعمين، كتم وبلاغ بالشات، تنبيهات الربع، صوت الأزرار، انتقالات الصفحات، وتسجيل آخر ١٠ ثواني بكل لعبة فيها رسم.
(() => {
  // ===== وضع التوفير: لازم يشتغل قبل ما أي لعبة تسوي الرسم =====
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const realDPR = window.devicePixelRatio || 1;
  const autoLow = () => { const c = navigator.connection || {}, mob = matchMedia('(pointer:coarse)').matches; return !!(c.saveData || (mob && navigator.deviceMemory && navigator.deviceMemory <= 1)); };
  let low = LS.get('tarteeb-low') === '1' || (LS.get('tarteeb-low') === null && autoLow());
  function applyLow() {
    document.documentElement.classList.toggle('lowfx', low); window.LOWFX = low;
    try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => low ? 1 : realDPR }); } catch {}
    const b = document.getElementById('lowFab'); if (b) { b.classList.toggle('on', low); b.title = low ? 'وضع التوفير شغّال' : 'وضع التوفير'; }
  }
  applyLow();
  // البطارية تحت ٢٠٪ وما هي على الشاحن: نشغّل التوفير (لو اللاعب ما اختار بنفسه)
  if (navigator.getBattery && LS.get('tarteeb-low') === null) navigator.getBattery().then(b => { const ck = () => { if (!b.charging && b.level < .2 && !low) { low = true; applyLow(); try { toast('البطارية قليلة، شغّلنا وضع التوفير'); } catch {} } }; ck(); b.addEventListener('levelchange', ck); }).catch(() => {});
  window.setLowFx = v => { low = !!v; LS.set('tarteeb-low', low ? '1' : '0'); applyLow(); };

  const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();
  ready(init);

  function init() {
    const $$ = s => document.querySelector(s), E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const N = n => String(n);
    const splash = () => { const sp = $$('#splash'); return !!(sp && !sp.hidden && !sp.classList.contains('out') && !document.documentElement.classList.contains('nosplash') && getComputedStyle(sp).display !== 'none'); };
    const home = () => { const h = $$('#home'); return h && !h.hidden && !splash(); };
    const gn = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
    const auth = () => ({ dev: DEV, dtok: typeof DC !== 'undefined' && DC && DC.tok });
    const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...auth(), ...o }) }).then(r => r.json());

    // ----- زر التوفير بالرف -----
    const dock = $$('#chatfab'), th = $$('#themeFab');
    if (dock && th && !$$('#lowFab')) { const b = document.createElement('button'); b.id = 'lowFab'; b.className = 'fab'; b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="7" width="16" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="19" y="10" width="2" height="4" fill="currentColor"/><path d="M11 8.5 8 12.5h3l-1 3 3-4h-3z" fill="currentColor"/></svg>'; th.after(b);
      b.onclick = () => { setLowFx(!low); toast(low ? 'وضع التوفير: رسم أخف وحركات أقل (يطبّق كامل لما تفتح لعبة جديدة)' : 'رجعنا الرسم الكامل'); }; applyLow(); }

    // ----- شاشة «نصحّي السيرفر» وشريط الانقطاع -----
    const wake = document.createElement('div'); wake.id = 'wakeOv'; wake.hidden = true; wake.innerHTML = '<div class="wkbox"><span class="ld3" aria-hidden="true"><i></i><i></i><i></i></span><b>ترتيب</b><p>نصحّي السيرفر… ثواني بس</p><i><s></s></i><small>لو طوّل، السيرفر كان نايم وياخذ أقل من دقيقة</small></div>'; document.body.appendChild(wake);
    const bar = document.createElement('div'); bar.id = 'netBar'; bar.hidden = true; document.body.appendChild(bar);
    let downAt = 0, everUp = false, barT = 0;
    setInterval(() => {
      const up = typeof ws !== 'undefined' && ws && ws.readyState === 1;
      if (up) { if (!everUp) everUp = true; wake.hidden = true; if (downAt && !bar.hidden) { bar.textContent = 'رجع الاتصال'; bar.className = 'ok'; clearTimeout(barT); barT = setTimeout(() => bar.hidden = true, 1500); } downAt = 0; return; }
      if (!downAt) downAt = Date.now();
      const t = Date.now() - downAt;
      if (!everUp && t > 2500) wake.hidden = false;
      else if (everUp && t > 1200 && typeof S !== 'undefined' && S) { bar.hidden = false; bar.className = ''; bar.textContent = 'انقطع الاتصال، نرجعك لنفس مكانك…'; }
    }, 500);

    // ----- حدث النقاط المضاعفة -----
    let EV = null; const evb = document.createElement('div'); evb.id = 'evPill'; evb.hidden = true; document.body.appendChild(evb);
    const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
    const evDraw = () => {
      const t = Date.now(), show = EV && EV.until > t && !splash() && (typeof S === 'undefined' || !S || S.phase !== 'play');
      evb.hidden = !show; if (!show) return;
      evb.innerHTML = EV.from > t ? `<b>${E(EV.n)}</b> يبدأ بعد ${mmss(EV.from - t)}` : `<b>${E(EV.n)}</b> نقاط ×${EV.m} · باقي ${mmss(EV.until - t)}`;
    };
    setInterval(evDraw, 1000);
    const loadSite = () => fetch('/api/site').then(r => r.json()).then(d => { EV = d.ev; evDraw(); supDraw(d.sup || []); }).catch(() => {});

    // ----- الداعمين -----
    const supSec = document.createElement('section'); supSec.id = 'supSec'; supSec.className = 'supsec';
    const tt = $$('#ttTeam'); if (tt) tt.before(supSec);
    function supDraw(L) {
      supSec.innerHTML = `<div class="suphd"><h2 class="sect">داعمين ترتيب</h2><a class="btn yellow sm" href="https://creators.sa/17mw" target="_blank" rel="noopener">ادعم ترتيب</a></div>
        ${L.length ? `<div class="suplist">${L.map(x => `<button type="button" class="supchip" data-pid="${E(x.pid)}">${x.a ? `<img src="${E(x.a)}" alt="" width="28" height="28" loading="lazy">` : `<span class="supav">${E([...String(x.n || '؟')][0])}</span>`}<b>${E(x.n)}</b></button>`).join('')}</div>`
        : '<p class="supnone">كل اللي يدعم الموقع يطلع اسمه هنا وياخذ شارة «داعم ترتيب» بملفه. الدعم ما يعطي أي أفضلية باللعب.</p>'}`;
      supSec.querySelectorAll('[data-pid]').forEach(b => b.onclick = () => { if (typeof loadGame === 'function') loadGame('_me').then(() => window.meProfile && meProfile(b.dataset.pid)); });
    }

    // ----- الغرف العامة المفتوحة -----
    const pubSec = document.createElement('section'); pubSec.id = 'pubSec'; pubSec.hidden = true;
    const dc = $$('#dcCard'); if (dc) dc.after(pubSec);
    let pubT = 0;
    async function pubLoad() {
      clearTimeout(pubT); pubT = setTimeout(pubLoad, 15000);
      if (!home() || document.hidden) return;
      let d; try { d = await fetch('/api/rooms').then(r => r.json()); } catch { return; }
      const L = d.list || []; pubSec.hidden = !L.length; if (!L.length) return;
      pubSec.innerHTML = `<h2 class="sect">غرف مفتوحة الحين <small>${N(L.length)}</small></h2><div class="publist">${L.map(x => `<div class="pubrow"><div><b>${E(gn(x.game))}</b><small>${E(x.host)} · ${N(x.n)}/${N(x.max)}</small></div><button type="button" class="btn sm red" data-pj="${E(x.code)}">ادخل</button></div>`).join('')}</div>`;
      pubSec.querySelectorAll('[data-pj]').forEach(b => b.onclick = () => { const c = $$('#code'), j = $$('#join'); if (!c || !j) return; c.value = b.dataset.pj; j.click(); });
    }

    // ----- مكافأة الدخول اليومي -----
    const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
    async function loginDay(n = 0) {
      if (LS.get('tarteeb-ld') === today()) return;
      if (!home() || window.__hk || Date.now() < (window.NWAT || 0) || document.querySelector('.overlay:not([hidden]),#dvOv')) { if (n < 200) setTimeout(() => loginDay(n + 1), 1500); return; }
      let d; try { d = await post('/api/login-day', {}); } catch { return; }
      if (d.need) return; LS.set('tarteeb-ld', today()); if (!d.got) return;
      const L = d.LD || [10, 15, 20, 25, 30, 40, 75], cur = (d.run - 1) % 7;
      if (d.box && typeof loadGame === 'function') try { await loadGame('_me'); } catch {} // صندوق اليوم: نحتاج رسمة الصندوق من lbox.js
      const bxc = id => window.bxChest ? bxChest(id) : '';
      const ov = document.createElement('div'); ov.className = 'overlay ldov';
      ov.innerHTML = `<div class="box sk2"><div class="sk2-flame" aria-hidden="true"><i class="a"></i><i class="b"></i><b>${N(d.run)}</b></div>
        <h3>${d.run > 1 ? `${N(d.run)} أيام ورا بعض!` : 'أول يوم بالسلسلة!'}</h3><p class="muted">ارجع بكرا عشان تكمل. اليوم السابع فيه جائزة كبيرة، ولو فوّت يوم ترجع من الأول.</p>
        <div class="sk2-days">${L.map((v, i) => `<div class="sk2-d${i < cur ? ' got' : i === cur ? ' now' : ''}${i === 6 ? ' big' : ''}" style="--i:${i}"><small>يوم ${N(i + 1)}</small><span class="co"></span><b>${N(v)}</b>${d.box ? `<span class="sk2-mb">${bxc(i === 6 ? 'gold' : 'hara')}</span>` : ''}</div>`).join('')}</div>
        ${d.box ? `<div class="sk2-bx${d.box.b === 'gold' ? ' g' : ''}"><span class="sk2-bxc">${bxc(d.box.b)}</span><div><b>+ ${E(d.box.t)}</b><small>ينفتح ببلاش بعد ما تلعب جولة وحدة اليوم${d.box.b === 'gold' ? '. جائزة اليوم السابع' : `. باقي ${N(7 - cur - 1)} أيام على صندوق الذهب`}</small></div></div>` : ''}
        <button type="button" class="btn yellow sk2-go">استلم ${N(d.got)} نقطة${d.box ? ' + الصندوق' : ''}</button></div>`;
      document.body.appendChild(ov);
      ov.querySelector('.sk2-go').onclick = e => {
        const bt = e.currentTarget, r = bt.getBoundingClientRect();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (let i = 0; i < 12; i++) { const c = document.createElement('i'); c.className = 'sk2-coin'; c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + 'px'; document.body.appendChild(c); c.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 220}px,${-80 - Math.random() * 120}px) scale(.7)` }, { transform: `translate(${(Math.random() - .5) * 60}px,${-r.top - 40}px) scale(.3)`, opacity: 0 }], { duration: 900 + i * 40, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => c.remove(); }
        try { sfx('coin'); } catch {}
        const now = ov.querySelector('.sk2-d.now'); if (now) now.classList.replace('now', 'got');
        if (d.box && window.bxPage) { bt.textContent = 'شوف صندوقك'; const bx = ov.querySelector('.sk2-bx'); if (bx) bx.classList.add('got'); bt.onclick = () => { ov.remove(); bxPage('box'); }; const x = document.createElement('button'); x.type = 'button'; x.className = 'btn sk2-later'; x.textContent = 'بعدين'; x.onclick = () => ov.remove(); bt.after(x); return; }
        bt.textContent = 'انستلمت!'; bt.disabled = true; setTimeout(() => ov.remove(), 1100);
      };
      try { sfx('coin'); } catch {}
    }

    // ----- كتم وبلاغ بالشات -----
    let MU = []; try { MU = JSON.parse(LS.get('tarteeb-muted') || '[]'); } catch {}
    const pOf = id => typeof S !== 'undefined' && S && (S.players || []).concat(S.specs || []).find(p => p.id === id);
    const mkey = (id, name) => { const p = pOf(id); return p && p.cs && p.cs.pid ? 'p:' + p.cs.pid : 'n:' + name; };
    const muted = m => MU.includes(mkey(m.from, m.name));
    if (typeof drawMsgs === 'function') {
      const orig = drawMsgs;
      drawMsgs = function () {
        const all = chatLog, shown = all.filter(m => !muted(m)); chatLog = shown;
        try { orig(); } finally { chatLog = all; }
        const rows = document.querySelectorAll('#msgs .msg');
        rows.forEach((el, i) => { const m = shown[i]; if (!m || el.classList.contains('me')) return; const b = el.querySelector('.mtx b'); if (b) { b.classList.add('mname'); b.title = 'كتم أو بلاغ'; b.onclick = e => { e.stopPropagation(); chatMenu(m, b); }; } });
      };
    }
    if (typeof showBubble === 'function') { const ob = showBubble; showBubble = function (id, text) { const p = pOf(id); if (p && muted({ from: id, name: p.name })) return; return ob.apply(this, arguments); }; }
    function chatMenu(m, at) {
      document.querySelectorAll('.cmenu').forEach(x => x.remove());
      const k = mkey(m.from, m.name), isM = MU.includes(k), d = document.createElement('div'); d.className = 'cmenu';
      d.innerHTML = `<b>${E(m.name)}</b><button type="button" data-a="mute">${isM ? 'فك الكتم' : 'اكتمه (ما تشوف كلامه)'}</button><button type="button" data-a="rep">بلّغ عليه</button>`;
      const r = at.getBoundingClientRect(); d.style.top = Math.min(innerHeight - 130, r.bottom + 4) + 'px'; d.style.right = Math.max(8, innerWidth - r.right) + 'px'; document.body.appendChild(d);
      d.querySelector('[data-a=mute]').onclick = () => { MU = isM ? MU.filter(x => x !== k) : MU.concat(k).slice(-200); LS.set('tarteeb-muted', JSON.stringify(MU)); d.remove(); drawMsgs(); toast(isM ? 'فكّيت الكتم' : 'انكتم، ما بتشوف كلامه'); };
      d.querySelector('[data-a=rep]').onclick = () => {
        d.innerHTML = `<b>ليش تبلّغ على ${E(m.name)}؟</b>${['سب وكلام بذيء', 'سبام', 'يخرّب اللعب', 'غش', 'شي ثاني'].map(w => `<button type="button" data-w="${E(w)}">${E(w)}</button>`).join('')}`;
        d.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { send({ t: 'report', id: m.from, why: b.dataset.w }); d.remove(); });
      };
      setTimeout(() => document.addEventListener('click', function cl(e) { if (!d.contains(e.target)) { d.remove(); document.removeEventListener('click', cl); } }), 0);
    }

    // ----- رسايل السيرفر الخاصة بهالملف -----
    const notify = (title, body, tag) => { try { if (document.hidden && typeof notifyOn !== 'undefined' && notifyOn) new Notification(title, { body, tag, icon: 'icons/icon-192.png' }); } catch {} };
    window.siteNet = m => {
      if (m.t === 'siteev') { EV = m.ev; evDraw(); if (EV && EV.from <= Date.now()) toast(`بدأ ${EV.n}: كل النقاط ×${EV.m}`); }
      else if (m.t === 'fron') { toast(`${m.n} من ربعك صار أونلاين`); try { sfx('chime'); } catch {} notify('ترتيب', `${m.n} من ربعك صار أونلاين`, 'fron'); }
      else if (m.t === 'reported') toast(m.muted ? `وصل البلاغ، و${m.n} انكتم بالغرفة` : 'وصل البلاغ، شكراً');
    };
    if (typeof frPop === 'function') { const of = frPop; frPop = function (m) { if (m.t === 'finv') notify('ترتيب | دعوة', `${m.n} يدعوك تلعب ${gn(m.game)}`, 'finv'); return of.apply(this, arguments); }; }

    // ----- صوت الأزرار (برا اللعب بس) -----
    document.addEventListener('pointerdown', e => {
      if (typeof S !== 'undefined' && S && S.phase === 'play') return;
      const b = e.target.closest && e.target.closest('button, .btn, article.game, .gfilter button'); if (!b || b.disabled) return;
      try { sfx('gclick'); } catch {}
    }, true);

    // ----- شاشة تحميل موحّدة للألعاب -----
    if (typeof loadGame === 'function') {
      const ol = loadGame; const lov = document.createElement('div'); lov.id = 'gLoad'; lov.hidden = true; lov.innerHTML = '<div><span class="ld3" aria-hidden="true"><i></i><i></i><i></i></span><small></small><em class="ldtip"></em></div>'; const TIPS = ['تدري؟ تقدر تنغز ربعك باللوبي', 'اضغط / عشان تدور على لعبة', 'كمّل 7 أيام ورا بعض وتاخذ 75 نقطة', 'البنرات تطلع ورا مكانك باللوبي', 'المضيف يقدر يلف عجلة الألعاب', 'احفظ ألعابك المفضلة من علامة الحفظ']; let tipT = 0; const tip = () => { const e = lov.querySelector('.ldtip'); e.textContent = TIPS[Math.floor(Math.random() * TIPS.length)]; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }; document.body.appendChild(lov);
      loadGame = function (game) {
        const p = ol(game); if (!p || !p.then || game === '_me') return p;
        lov.dataset.g = game; let done = false; const t = setTimeout(() => { if (!done) { lov.querySelector('small').textContent = 'نجهّز ' + gn(game) + '…'; tip(); clearInterval(tipT); tipT = setInterval(tip, 2400); lov.hidden = false; } }, 300);
        const fin = () => { done = true; clearTimeout(t); clearInterval(tipT); lov.hidden = true; };
        p.then(fin, fin); return p;
      };
    }

    // ----- آخر ١٠ ثواني بأي لعبة فيها رسم (زومبي الديرة له تسجيله الخاص) -----
    const CL = { recs: [], iv: 0, cv: null, mime: '', blob: null, game: '' };
    const clipMime = () => { if (!window.MediaRecorder) return ''; for (const t of ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4']) try { if (MediaRecorder.isTypeSupported(t)) return t; } catch {} return ''; };
    const bigCanvas = () => { let best = null, ba = 0; document.querySelectorAll('#game2 canvas, #game canvas').forEach(c => { const r = c.getBoundingClientRect(), a = r.width * r.height; if (a > ba && r.width > 0 && c.captureStream) { best = c; ba = a; } }); return ba > innerWidth * innerHeight * .3 ? best : null; };
    const clipStop = () => { clearInterval(CL.iv); CL.iv = 0; CL.recs.forEach(o => { try { o.mr.ondataavailable = null; o.mr.stop(); } catch {} }); CL.recs = []; CL.cv = null; };
    function clipStart(cv) {
      CL.mime = clipMime(); if (!CL.mime) return; let st; try { st = cv.captureStream(matchMedia('(pointer:coarse)').matches ? 24 : 30); } catch { return; }
      CL.cv = cv; CL.blob = null;
      const one = () => { try { const mr = new MediaRecorder(st, { mimeType: CL.mime, videoBitsPerSecond: 2e6 }), o = { mr, ch: [], t0: performance.now() }; mr.ondataavailable = e => { if (e.data && e.data.size) o.ch.push(e.data); }; mr.start(1000); CL.recs.push(o); while (CL.recs.length > 2) { const x = CL.recs.shift(); try { x.mr.ondataavailable = null; x.mr.stop(); } catch {} } } catch {} };
      one(); CL.iv = setInterval(one, 10000);
    }
    const clipCut = () => { const o = CL.recs.slice().sort((a, b) => a.t0 - b.t0)[0]; if (!o) return Promise.resolve(null); CL.recs = CL.recs.filter(x => x !== o);
      return new Promise(res => { const done = () => res(o.ch.length ? new Blob(o.ch, { type: CL.mime.split(';')[0] }) : null); try { o.mr.onstop = done; o.mr.ondataavailable = e => { if (e.data && e.data.size) o.ch.push(e.data); }; o.mr.stop(); } catch { done(); } }); };
    setInterval(() => {
      const s = typeof S !== 'undefined' ? S : null, g = s && s.game;
      if (!s || g === 'zombie' || low) { if (CL.iv) clipStop(); return; }
      if (s.phase === 'play') { const cv = bigCanvas(); if (cv && cv !== CL.cv) { clipStop(); CL.game = g; clipStart(cv); } else if (!cv && CL.iv) clipStop(); return; }
      if (s.phase === 'over' && CL.iv) { clearInterval(CL.iv); CL.iv = 0; const p = clipCut(); CL.recs.forEach(o => { try { o.mr.ondataavailable = null; o.mr.stop(); } catch {} }); CL.recs = []; CL.cv = null; CL.blob = p; }
      const o = $$('#over2'); let b = $$('#clipBtn');
      if (s.phase === 'over' && CL.blob && o) { if (!b) { b = document.createElement('button'); b.id = 'clipBtn'; b.type = 'button'; b.className = 'btn yellow'; b.textContent = 'آخر ١٠ ثواني (فيديو)'; b.onclick = clipShow; } if (b.parentNode !== o) o.prepend(b); }
      else { if (b) b.remove(); if (s.phase !== 'over') CL.blob = null; }
    }, 700);
    async function clipShow() {
      const blob = await CL.blob; if (!blob) return toast('التسجيل ما اشتغل على متصفحك');
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', name = 'tarteeb-' + (CL.game || 'clip') + '-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.' + ext, url = URL.createObjectURL(blob);
      const ov = document.createElement('div'); ov.className = 'overlay clipov';
      ov.innerHTML = `<div class="box clipbox"><h3>آخر لحظات ${E(gn(CL.game))}</h3><video src="${url}" controls autoplay muted playsinline loop></video><div class="cliprow"><a class="btn red" href="${url}" download="${name}">تحميل</a>${navigator.canShare ? '<button type="button" class="btn" data-a="sh">مشاركة</button>' : ''}<button type="button" class="btn" data-a="x">سكّر</button></div></div>`;
      document.body.appendChild(ov); ov.querySelector('[data-a=x]').onclick = () => { ov.remove(); URL.revokeObjectURL(url); };
      const sh = ov.querySelector('[data-a=sh]'); if (sh) sh.onclick = () => { const f = new File([blob], name, { type: blob.type }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'ترتيب' }).catch(() => {}); else toast('متصفحك ما يشارك فيديو، حمّله'); };
    }

    // ----- ملخص السنة: يطلع بالرئيسية من 20 ديسمبر إلى 15 يناير (للي لعب من قبل) -----
    { const d = new Date(), b = $$('#rcBan'), m = d.getMonth(), dd = d.getDate(); if (b && LS.get('tarteeb-name') && !/frame_id/.test(location.search) && (m === 11 && dd >= 20 || m === 0 && dd <= 15)) b.hidden = false; }

    // الدواوين: البانر، ورابط الدعوة ?dw=
    if (!/frame_id/.test(location.search)) { const dc = new URLSearchParams(location.search).get('dw'); if (dc && /^[a-f0-9]{10}$/.test(dc)) { LS.set('tarteeb-dw', JSON.stringify(dc)); history.replaceState(null, '', location.pathname); loadGame('_dw').then(() => dwOpen(dc)); } setTimeout(() => { if (!(typeof S !== 'undefined' && S && S.code)) loadGame('_dw').then(() => dwBan()).catch(() => {}); }, 2500); } else { const b = $$('#dwBan'); if (b) b.hidden = true; }

    // ----- وش الجديد: تطلع مرة بعد كل تحديث (أحدث نسخة فوق) -----
    // كل إضافة جديدة بالموقع تنكتب هنا وبـ public/new.html
    const NEWS = [
      { v: '2026-12-29', d: '29 ديسمبر', items: [['أرلكينو حي', 'دمية بخيوط تتصرف كأنها حية: اسحب أطرافه، سولف معه، وتحدّه. من الرئيسية أو من المزيد.'], ['ثيمات أرلكينو', 'بعد بداية الموسم الثاني: المسرح، الثوب، الشاشة، والخلطة. غيّرها من الثيمات، والقديمة باقية.'], ['الباس يطلع لحاله', 'لو خلصت الحدث وأنت بغرفة، تطلع لك الثيمات والباس أول ما ترجع للرئيسية.']] },
      { v: '2026-12-28c', d: '28 ديسمبر', items: [['مدينة ترتيب من جديد', 'خريطة ثانية بالكامل: ميدان بالنص، وسبع طرق كل وحدة توصلك لمكان تشوفه من أولها.'], ['كل جسر يقول وين يودي', '25 جسر أعرض من قبل، وعلى كل طرف لوحة باسم المكان اللي بعده.'], ['السوق صار شارع', '24 دكان وجه لوجه تحت المظلات، وبنصهم قاعة بقبة تمشي من تحتها.'], ['شوارع بالعوالم الأربعة', 'المحلات صارت بشارع عند دخلة كل عالم، والقصر أو القلعة قدامك من أول خطوة.'], ['المدينة أسلس', 'التحميل صار بالخلفية، والدقة تتعدل لحالها عشان الفريمات تثبت. ومن الإعدادات تقدر تختار 30 فريم ثابتة.'], ['اليوم بالأحياء', 'كل حي له شي واحد يتبدل كل يوم: غرض ضايع، لغز من فارس، سمكة اليوم، ووقت تكسره بمسار الريح.'], ['أهل المدينة لهم يوم كامل', 'الصياد بالمرفأ الفجر، والسوق يزحم العصر، والحكاية بالليل. ويعلقون على فوزك ولبسك ورفيقك.'], ['الخريطة حية', 'تشوف وين الناس متجمعين ووين فيه لعب، وليلها ونهارها مع المدينة.'], ['راشد يستقبل الجدد', 'يمشي معهم أول ثلاث دقايق، ويعطيهم رفيقهم الأول.'], ['خريطة مرسومة', 'المدينة والعوالم مرسومة بمبانيها، والمس أي مكان يوديك له. الأماكن المقفولة تحت الغيوم لين تفتحها.'], ['لفّة حول المدينة', 'جسور جديدة تربط الأحياء ببعض، فما ترجع للميدان كل مرة.']] },
      { v: '2026-12-28b', d: '28 ديسمبر', items: [['أليورا، ملكة التاج الأبيض', 'تاجها ناقص أربع أحجار. رجّعها من الجسور، وعدّ اختبار العرش، وتنضم لك ببلاش.'], ['آزر، درع الفجر', 'فارس بسيفه ودرعه. ثلاث تدريبات بعالم الفجر، وبعدها توقف قدامه.'], ['نيرون، حارس الخسوف', 'سبع شظايا نجمة مخبية بعالم الشفق، ولغز ينتظرك بالشرفة.'], ['قدرات لكل بطل', 'تاج نور، ودرع يقفل حولك، وكسوف فوق راسك. تشوفها أنت واللي حولك.'], ['قرمز بشعر أسود', 'شكل ثاني بأطراف قرمزية، مجاني للي عنده قرمز.'], ['عالم التاج بحلة جديدة', 'أبيض وفضة وبنفسجي، وقاعة عرش جديدة، وتاج فوق القبة.'], ['وش الجديد بشكل جديد', 'صور من اللعبة لكل خبر، وتدخل المكان من نفس النافذة.']] },
      { v: '2026-12-28', d: '28 ديسمبر', items: [['العوالم الأربعة', 'بوابة جديدة بمرسى الوصول تطلّعك لساحة الجسور، ومنها أربع عوالم: التاج، والظل، والفجر، والشفق. كلها مفتوحة من أول يوم.'], ['قرمز، ناسجة الجسور', 'بطلة سابعة تسكن قلعة الظل. ما تنباع: لقّ الاكتشافات الخمسة بعالمها وتنضم لك ببلاش.'], ['16 محل', 'أربع محلات بكل عالم، وقطعها ما تتكرر بعالم ثاني: أزياء، أجنحة وتيجان، أثاث، ومقتنيات. التجربة ببلاش.'], ['20 اكتشاف', 'نفق تحت القلعة، لغز بالمرصد، تحدي بساحة التدريب، وبرج ينطلع لفوقه. كل اكتشاف برصيد.'], ['العبّارة', 'اركبها من مرفأ الفجر تلف بك حول العوالم كلها.']] },
      { v: '2026-12-27b', d: '27 ديسمبر', items: [['الأبطال من جديد', 'وجوه بملامح وتعابير، عيون حية، وشعر ينشاف من كل جهة. نفس الأبطال ونفس أزياءك كلها.'], ['يتحركون مثل البشر', 'مشية وجري وقفزة وهبوط لكل بطل، ويلف ويميل ويرجع ورا. وإذا طولت واقف يسوي حركة من عنده.'], ['أهل المدينة بعد', '21 شخص بوجوه جديدة، ولحى وشيب حقيقي.'], ['إيماءات جديدة', 'إيه، لا، محتار، ومتكتّف. ببلاش من قائمة الحركات.'], ['شاشة الأبطال', 'إضاءة وكاميرا جديدة: تبدأ من عيونه وترجع لين تشوفه كامل.']] },
      { v: '2026-12-27', d: '27 ديسمبر', items: [['الضفة الجديدة', '12 جزيرة ورا جسر حي البيوت: ساحة الحكاوي، قاعة الأبطال، حي الأزياء، معرض الأثاث، ملاذ الرفقاء، المرفأ، النقابة، ورشة نورة، وأماكن تنفتح مع القصة.'], ['أهل المدينة', '21 شخص لهم بيوت وأشغال ومشاوير. قرّب من أحد وسولف معه، وكل ما ساعدته عرفك أكثر.'], ['قلب ترتيب', 'قصة من 5 فصول، ومعها 11 حكاية جانبية. ابدأ من راشد عند بوابة الضفة، والمكافآت ما تنشرى.'], ['أنشطة تلعبونها سوا', 'غميضة، مسار الريح، كورة صد، سباق زوارق، نقوش متزامنة، والحارس الحجري. لحالك أو مع ربعك.'], ['صيد وربع وتحديات', 'خمس أماكن صيد وتسع أنواع. وسوّ ربع لين 6، وكفّك، وحجرة ورقة مقص.'], ['محلات فيها ناس', 'ادخل المحل وكلّم صاحبه، جرّب قبل ما تشتري، وأكّد وأنت متطمن.']] },
      { v: '2026-12-26d', d: '26 ديسمبر', items: [['أول دخلة أسهل', 'اللي يفتح ترتيب أول مرة تطلع له شاشة وحدة وزرين، والمدينة تعلمه يمشي ويلف ويوصل البوابة سطر سطر، ويقدر يتخطاه.'], ['صفحة المساعدة', 'أسئلة شائعة، وقوانين، وبلاغ عن مشكلة ياخذ رقم. تلقاها من «المزيد» ومن إعدادات المدينة.'], ['وش هي ترتيب؟', 'صفحة تعرّف بالمدينة والأبطال والرفقاء والألعاب، ترسلها لأي أحد.'], ['المدينة أخف', 'الزحمة صارت أخف على الجوال وعلى باقة النت.']] },
      { v: '2026-12-26c', d: '26 ديسمبر', items: [['الرفقاء التسعة من جديد', 'فرو وريش وحراشف منحوتة، وعيون تغمض وتبتسم. كل واحد له طبع: القطة تتغلى، والبومة تلف راسها، والتنين ينزل يمشي على الأرض ويطوي جناحه.'], ['ينامون ويلعبون', 'إذا طولت واقف ينامون جنبك. نادهم يجونك ركض، والعب معهم، وطبطب عليهم أو على رفيق غيرك.'], ['شوفه قبل ما تشتريه', 'المس أي رفيق بالسوق: تلفّه، تقرّب على وجهه، وتشوف كل حركاته. المعاينة ببلاش والأسعار ما تغيرت.'], ['رفيقك واسمه مكانهم', 'اللي عندك من قبل هو نفسه بشكله الجديد، وباسمه.']] },
      { v: '2026-12-26b', d: '26 ديسمبر', items: [['الأبطال الستة من جديد', 'نجود وسديم وراكان وسلطان ودانة وغسق: كل واحد بوجه وجسم وشعر ومشية غير الثاني. وكل اللاعبين صاروا منهم، وتغيّر بطلك متى ما تبي ببلاش.'], ['12 زي بالسوق', 'لبسين جديدين لكل بطل. تجربها على البطل نفسه وتلفّه وتشوفه يمشي ويركض، وما ينخصم شي إلا إذا أكدت الشراء.'], ['شاشة الأبطال', 'كل بطل له مسرح وظهور ولقطة خاصة فيه.'], ['مشترياتك مكانها', 'رصيدك وأجنحتك وهالاتك ورفقاؤك ما تغيروا. وقطع الشكل القديم محفوظة بحسابك، وتطلع بالساحة القديمة.']] },
      { v: '2026-12-26', d: '26 ديسمبر', items: [['شخصيات جديدة', 'كل شخصيات المدينة انرسمت من جديد: وجوه ترمش وتبتسم وتلتفت، وملابس تتحرك. وست أبطال جاهزين: نجود وسديم وراكان وسلطان ودانة وغسق. شكلك القديم محفوظ.'], ['رفقاء جدد', 'التسعة صاروا أحياء: يقعدون ويتمددون ويردون عليك. المس رفيقك تسميه وتطبطب عليه. وانضم الفنك.'], ['المشغل من جديد', 'غرفة عرض لحالها بصورة لكل قطعة، ومقارنة قبل وبعد، وتراجع.'], ['مركب المدينة', 'يلف حول المدينة كل دقيقتين من رصيف مرسى الوصول. اركب أنت وربعك.'], ['عشر أماكن تكتشفها', 'جرس ومزولة ومنظار ومرجيحة وبلاط يغني. وفوانيس أمنيات تطير ويشوفها الكل.'], ['سجل المدينة', 'مهام أسبوعية، و11 إنجاز بثلاث درجات، وكل اكتشاف له مكافأة.'], ['المدينة صار لها صوت', 'بحر وشلالات وطيور ومطر، وخطوتك تفرق بين الحجر والعشب والخشب. كلها تسجيلات حقيقية.'], ['المشي أنعم', 'تسارع ووقفة طبيعية، والنطة تسامحك لو تأخرت شوي.']] },
      { v: '2026-12-25i', d: '25 ديسمبر', items: [['مدينة ترتيب', 'عالم ترتيب انبنى من جديد: ثمان جزر على البحر، ليل ونهار ومطر، وكاميرا من ورا أو من عينك.'], ['البوابة الكبيرة', 'كل الألعاب من بوابة وحدة قدام البرج. اختر اللعبة وادعُ اللي حولك.'], ['المشغل والسوق', 'غيّر شكلك على المنصة وجرّب الأجنحة والهالات والرفقاء قبل ما تشتريها.'], ['بيتك', 'صالة وتراس على البحر، ومحرر أثاث فيه تراجع وثلاث حفظات، وأنت تختار مين يدخل.'], ['أسرار', '12 جوهرة مخفية، ولغز بالحديقة، وجزيرة ما تطلع بالخريطة.']] },
      { v: '2026-12-25h', d: '25 ديسمبر', items: [['شمس وحدة للكل', 'القمر برئيسية «ليلة ترتيب» صار ينسحب. اسحبه وتطلع الشمس، والموقع يصير نهار عند كل اللي فاتحينه. وكل ما كثرتوا ثقلت عليكم.'], ['الزجاج بينكم', 'إذا فتحت صفحة وواحد من ربعك فاتحها معك، يطلع لك اسمه على الطرف. ارسم له على الزجاج، وحط كفك على كفه.'], ['الزولية تميل', 'صاحب الغرفة يضغط «ميّلوا واختاروا اللعبة»، وكل واحد يسحب نفسه للعبة اللي يبيها، والكورة تختار.']] },
      { v: '2026-12-25g', d: '25 ديسمبر', items: [['اللعبة تصغر وما تسكّر', 'زر جديد فوق كل لعبة، أو اسحب الشريط لتحت، وتصير جولتك نافذة صغيرة تمشي معك وأنت تتصفح. تهتز إذا جا دورك، وتلمسها ترجع.'], ['زر واحد يعرفك', 'أول زر بالرئيسية يتغيّر حسب وضعك: يدخلك على ربعك، أو يكمّل جولتك المحفوظة، أو يعطيك لعبة مع بوت. والسهم جنبه يعطيك غيره.'], ['الانتظار ينلعب', 'وأنتم تنتظرون بالغرفة، اسحب نفسك واجلس جنب اللي تبيه، والمس أي واحد وارمِ عليه.'], ['الجوال صار أرتب', 'الشطرنج صارت رقعته كاملة، والسوالف ما عاد تغطي اللعبة، والغرفة والرئيسية أقصر.']] },
      { v: '2026-12-25f', d: '25 ديسمبر', items: [['المد والجزر', 'رئيسية «ليلة ترتيب» صارت بحر. كل ما زاد الموجودين ارتفع الماء ووصل أماكن فوق، وإذا هدا الموقع نزل وبانت السفينة وباب القاع.'], ['باب القاع', '3 أبواب ما تنفتح إلا إذا حطيتوا كفوفكم أنت وواحد ثاني بنفس اللحظة. غرفة لاثنين، وحديقة فيها ثمرة لكل اثنين، وقارب يوديكم للعبة ما لعبتوها سوا.'], ['لونك يختلط', 'لك لون، وبعد كل جولة ياخذ من لون اللي لعبت معه. يطلع على صورتك بالغرفة والسوالف، وبملفك تشوف مين داخل فيه.'], ['يتشكل', 'شكل جديد من «المزيد» ثم «شكل العرض»: اللي تلعبها أكثر تكبر، واللي تتركها تصغر.']] },
      { v: '2026-12-25e', d: '25 ديسمبر', items: [['البيت الحي', 'بيت ثلاثي الأبعاد ينبني من جولاتكم. كل لعبة تلعبونها 5 مرات تنفتح لها غرفة، واللي تهجرونها تغبّر وتمسحها بأصبعك. اسحب الشريط وترجع بالزمن. لك بيت، ولديوانيتكم بيت.'], ['الطاولة تتذكر', 'خدوش وحروق وآثار من جولاتكم الحقيقية. المس أي أثر ويطلع لك مين سواه ومتى، وتشوفها على طاولة الأونو وأنتم تلعبون.'], ['الورق يتذكر', 'ورقة الـ+4 اللي خرّبت على واحد يبقى عليها الحرق. وفيه خيار جديد بغرفة الأونو اسمه «ورق قديم»: الآثار تبان من ظهر الورقة.'], ['أرضكم', 'كل واحد جزيرة. اللعب سوا يبني جسر، والمنافسة القوية تطلع بركان، والغياب يبعّد.']] },
      { v: '2026-12-25d', d: '25 ديسمبر', items: [['ملفك صار صحن', 'صورتك بنص صحن. اللي يهزمك 3 مرات ورا بعض يكسره، وإذا فزت عليه يتعبّى الشرخ ذهب.'], ['حلقة ربعك', 'حول الصحن اللي لعبت معهم هالشهر، وكل ما طوّلتوا ما لعبتوا يبعدون.'], ['سدو أيامك', 'كل يوم تلعب ينحاك بنقشة لعبتك. واليوم اللي تغيب فيه يقدر واحد من ربعك يرقّعه من ملفك، وكل واحد له رقعتين بالأسبوع.']] },
      { v: '2026-12-25c', d: '25 ديسمبر', items: [['ملفك صار مرتب', 'الملف الشخصي مقسوم الحين تبويبات: نظرة عامة، واللعب، والشارات. رصيدك والمتجر والصناديق أول شي قدامك، والشارات اللي عندك مفصولة عن الباقي.']] },
      { v: '2026-12-25b', d: '25 ديسمبر', items: [['الدخلات من جديد', 'سوينا الثمان دخلات من الصفر بإضاءة وانعكاسات وأصوات جديدة: النيزك، بوابة البرق، عاصفة الذهب، الثقب الأسود، عاصفة الجليد، النيون، دخلة الملك، والتنين الذهبي. اللي عنده دخلة تتحدث له بنفسها.']] },
      { v: '2026-12-25', d: '25 ديسمبر', items: [['أصوات جديدة', 'بدّلنا أصوات الموقع: الأزرار والدور والفوز والخسارة والدخلات والهدايا، كل حركة صار لها صوت أوضح.'], ['بيتهوفن بالكراسي', 'الكراسي الموسيقية صارت على معزوفات بيتهوفن. 6 معزوفات، وكل جولة وحدة عشوائية.']] },
      { v: '2026-12-24c', d: '24 ديسمبر', items: [['الدواوين', 'سوّ ديوانية لشلتك لين 12 عضو. نقاطكم تنجمع، وكل أسبوع ضد ديوانية ثانية والفايز ياخذ الراية. تلقاها بالرئيسية ومن «المزيد».'], ['قصة التيم', 'لعبة تعاونية جديدة: تسرقون متحف على ثلاث فصول. لص ومراقب وهكر وسائق، وكل واحد يشوف شي غيره، فلازم تتكلمون. من 1 إلى 8، والبوتات تكمّل.'], ['ملخص سنتك', 'كم لعبت، وأكثر لعبة، ومين ضحيتك، وأندر غرض عندك، بصور تنشرها. من الرئيسية أو ملفك.'], ['ورشة الأسئلة', 'اكتب أسئلة للعائلة وجوابك وصدّقني والإقصاء. إذا انقبل سؤالك يدخل اللعبة واسمك معه. من «المزيد».']] },
      { v: '2026-12-24', d: '24 ديسمبر', items: [['ليلة ترتيب', 'الصفحة الرئيسية بشكل جديد: سهرة بالديرة والشلة تنتظرك. تبي القديم؟ غيّره من «الثيمات».'], ['دخلات فيديو', 'أربع دخلات جديدة من صناديق الحظ: صاعقة الغروب، ساموراي الساكورا، قصر السحاب، وسرقة المتحف. ودخلتين لتيم ترتيب.'], ['ندرة كوني', 'أندر ندرة بالموقع. تطلع من صندوق الذهب والأسطورة، و25 نسخة بس من كل دخلة، وإذا طلعت لك الكل يدري.'], ['معرض الدخلات', 'من ملفك: شوف كل الدخلات، شغّلها، والبس اللي يعجبك.'], ['أسرع', 'الصفحة الرئيسية تفتح أخف من قبل.']] },
      { v: '2026-12-07', d: '7 ديسمبر', items: [['تغيير اللعبة صار فعالية', 'المضيف يختار من الرف، أو يلف العجلة قدام الكل، أو يخليكم تصوّتون ١٠ ثواني.'], ['القنبلة بشكل جديد', 'فتيل يحترق حول الطاولة، والقنبلة تروح للي عليه الدور وتحمر قبل تنفجر.'], ['الغميضة بالجوال', 'أزرار الرمي والتصفير والتنكر صارت تشتغل باللمس.'], ['الاتصال', 'الموقع صار يكتشف لو الخط علّق ويرجع يتصل لحاله.']] },
      { v: '2026-12-06g', d: '6 ديسمبر', items: [['شكل عرض الألعاب', 'تقدر تختار كيف تنعرض الألعاب: الشبكة، المعرض، قائمة المنصة، أو الشبكة الواضحة. زر «شكل العرض» يوريك كل شكل شغّال قبل تختاره.'], ['اللوبي الجديد', 'كل لاعب له لوحة طويلة، والأماكن الفاضية تنتظر ربعك. الإعدادات صارت كروت تضيء لما تشغلها.'], ['البنرات', 'بنرات تطلع ورا مكانك باللوبي، تشتريها من المتجر بنقاطك. وتيم ترتيب لهم لوحة مميزة.']] },
      { v: '2026-12-06f', d: '6 ديسمبر', items: [['اللوبي صار حي', 'اضغط صورة أي لاعب باللوبي وانغزه، واللاعبين يدخلون ويطلعون بحركة.'], ['عدّ قبل اللعبة', '3، 2، 1، يلا! قبل كل جولة.'], ['لحظة الفوز', 'قصاصات ملونة لما تفوز، والنقاط تعد قدامك، وشاشة كاملة لما يطلع مستواك.']] },
      { v: '2026-12-06e', d: '6 ديسمبر', items: [['قائمة جديدة', 'الأزرار نزلت تحت برف طاير يتحرك، وعالم ترتيب صار كرة بالنص. الباقي بزر «المزيد».']] },
      { v: '2026-12-06d', d: '6 ديسمبر', items: [['ستايلين كاملين', 'المجلس ومباشر: مو بس ألوان، الصفحة الرئيسية كلها تتغيّر. المجلس فيه زولية وأماكن لربعك، ومباشر يوريك الغرف المفتوحة وآخر الفايزين.']] },
      { v: '2026-12-06c', d: '6 ديسمبر', items: [['ثيمات جديدة', 'ست ثيمات جديدة من زر الألوان: لوبي كرتوني، تكتيكي، متجر أسطوري، منصة ألعاب، ديوانية الليل، وطاولة الورق.']] },
      { v: '2026-12-06b', d: '6 ديسمبر', items: [
        ['أونو', 'قوانين بيت يختارها المضيف: 7 و 0 (تبديل الأوراق)، القفز بورقة مثلها بغير دورك، وطرق السحب (تلعب المسحوبة أو تسحب لين تلقى).'],
        ['زومبي الديرة', 'شخصيات وزومبي وأسلحة جديدة، كلب يفزع لك من البقالة، وكلاب زومبي سريعة. وأسلحة ضرب قريب (فاس ومضرب ورمح) وجيب مدرّع للهروب.'],
        ['عالم ترتيب', 'بوابات ألعاب بالعالم: وقف عند البوابة مع ربعك وتدخلون غرفة اللعبة سوا.']] },
      { v: '2026-12-06', d: '6 ديسمبر', items: [
        ['الموقع', 'مكافأة دخول يومي، غرف مفتوحة بالرئيسية، كتم وبلاغ بالشات، وضع التوفير، وفيديو آخر 10 ثواني بالألعاب اللي فيها رسم.'],
        ['زومبي الديرة', 'ترقيات بعد كل موجة، زومبي ذهبي، أحداث بالموجات، غارة جوية، تحدي الأسبوع، ولوحة العشاير.']] }
    ];
    function newsShow(force) {
      const seen = LS.get('tarteeb-news'), old = !!LS.get('tarteeb-name'), fresh = seen ? NEWS.filter(n => n.v > seen) : NEWS.slice(0, 1);
      if (!force && (!fresh.length || (!seen && !old))) { LS.set('tarteeb-news', NEWS[0].v); return false; } // لاعب جديد: ما نزعجه
      const L = force ? NEWS : fresh; LS.set('tarteeb-news', NEWS[0].v);
      loadGame('_nw').then(() => newsView(L, { arl: !!window.S2ON || force === 'arl' })).catch(() => { window.open('/new.html', '_self'); }); // بعد حدث الموسم تنفتح بشكل أرلكينو
      return true;
    }
    window.openNews = k => newsShow(k === 'arl' ? 'arl' : true);
    // باس الموسم 2: ينكتب هنا من يوم ما يتفعّل الحدث
    const s2News = () => { const at = window.S2ON; if (!at || NEWS.some(n => n.s2)) return; const d = new Date(at + 108e5); NEWS.push({ s2: 1, v: d.toISOString().slice(0, 10) + 'z', d: d.toLocaleDateString('ar-SA-u-nu-latn', { day: 'numeric', month: 'long', calendar: 'gregory', timeZone: 'UTC' }), items: [['تريلر الموسم الثاني', 'دقيقة ونص مع الأبطال الستة: وجوههم وحركتهم والمدينة وجزيرة القلب. تعيده متى ما تبي من «الموسم والمهام» بملفك.'], ['باس الغوص', 'الموسم الثاني صار غوصة. كل مستوى ينزّل حبلك متر، وكل متر محارة تفتحها، وتشوف ربعك وين وصلوا. تلقاه بـ«الموسم والمهام» من ملفك.'], ['هدايا تشتغل', 'سلطعون ترميه على ربعك، وعوامة ببحر الرئيسية، وقنديل يتبعك، وموية داخل صورتك، ودخلة السفينة والحوت، والدانة بالقاع.'], ['هدايا الموسم الأول', 'كل اللي أخذته من الباس الأول باقي عندك.']] }); NEWS.sort((a, b) => a.v < b.v ? 1 : a.v > b.v ? -1 : 0); setTimeout(newsAuto, 9000); }; addEventListener('s2on', s2News); s2News();
    const hb = $$('.hb'), lb = $$('#langBtn'); if (hb && lb && !$$('#newsBtn')) { const b = document.createElement('button'); b.id = 'newsBtn'; b.className = 'btn sm'; b.type = 'button'; b.textContent = 'وش الجديد'; b.onclick = () => openNews(); lb.before(b); }
    function newsAuto(n = 0) { if (!home() || window.__hk || Date.now() < (window.NWAT || 0) || document.querySelector('.overlay:not([hidden]),#dvOv')) { if (n < 200) setTimeout(() => newsAuto(n + 1), 1500); return; } newsShow(false); }
    setTimeout(newsAuto, 800);

    // ----- البداية -----
    loadSite(); pubLoad(); setTimeout(loginDay, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { pubLoad(); loadSite(); } });
    new MutationObserver(() => { if (home()) { pubLoad(); } }).observe($$('#home'), { attributes: true, attributeFilter: ['hidden'] });
  }
})();
