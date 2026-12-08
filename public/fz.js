// فوازير ترتيب: الواجهة (شكل بسيط مؤقت لين توصل تصاميم علي)
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => (+n || 0).toLocaleString('en-US');
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(^|\s)ال/g, '$1').replace(/[^\p{L}\p{N}]+/gu, '');
  const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 2600); };
  let DEV = ls.get('tarteeb-dev'); if (!DEV || typeof DEV !== 'string') { DEV = Math.random().toString(36).slice(2) + Date.now().toString(36); ls.set('tarteeb-dev', DEV); }
  const tok = () => (ls.get('tarteeb-staff') || {}).tok || '';

  let WS = null, ME = null, ST = null, SEG = {}, TAB = 'studio', BANK = null, EPS = null, skew = 0, members = [];
  const send = o => WS && WS.readyState === 1 && WS.send(JSON.stringify({ ...o, t: 'fz' })); // t نوع الرسالة، لا تستخدمه كحقل
  const hs = (op, o = {}) => send({ k: 'h', op, ...o });
  function connect() {
    WS = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
    WS.onopen = () => send({ k: 'hello', tok: tok(), dev: DEV, name: ls.get('tarteeb-name') || '' });
    WS.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'fz') onMsg(m); else if (m.t === 'staff') onStaff(m); };
    WS.onclose = () => { setTimeout(connect, 1500); };
  }
  function onStaff(m) {
    if (m.k === 'info') { members = m.members || []; loginUI(); }
    if (m.k === 'bad') { const e = $('#lerr'); if (e) e.textContent = m.msg; }
    if (m.k === 'ok') { ls.set('tarteeb-staff', { tok: m.tok, who: m.who }); WS.send(JSON.stringify({ t: 'staff', k: 'bye' })); send({ k: 'hello', tok: m.tok, dev: DEV }); }
  }
  function onMsg(m) {
    if (m.k === 'closed') { WS.send(JSON.stringify({ t: 'staff', k: 'info' })); return; }
    if (m.k === 'name') return nameUI();
    if (m.k === 'hi') { ME = m; SEG = m.seg || {}; document.body.classList.toggle('rm', m.role !== 'boss'); $('#who').textContent = m.n + (m.role === 'boss' ? ' · المقدم' : ''); tabs(); if (ME.role === 'boss') send({ k: 'bank' }); return; }
    if (m.k === 'st') { const first = !ST; ST = m.s; skew = ST.now - Date.now(); cues(); brk(); if (TAB === 'studio') studio(first); return; }
    if (m.k === 'msg') return toast(m.msg);
    if (m.k === 'bank') { BANK = m; if (TAB === 'bank') bank(); if (TAB === 'nights') nights(); if (TAB === 'set') settings(); if (TAB === 'cup') cup(); if (TAB === 'studio') { delete SIG.hp; studio(); } return; }
    if (m.k === 'eps') { EPS = m.eps; if (TAB === 'log') logs(); return; }
    if (m.k === 'img') { const f = IMGWAIT[m.tag]; if (f) { delete IMGWAIT[m.tag]; f(m.id); } return; }
    if (m.k === 'sent') { toast('وصل سؤالك، شكراً'); sendUI(); return; }
    if (m.k === 'board') { const L = m.list; $('#root').innerHTML = `<div class="b grid"><h2>ترتيب الجمهور</h2>${L.length ? L.map((a, i) => `<div class="row" style="justify-content:space-between"><b>${i + 1}. ${esc(a.n)}</b><span>${num(a.p)} نقطة · ${a.c} صح</span></div>`).join('') : '<div class="mut">ما فيه نقاط للحين</div>'}</div>`; }
  }

  function loginUI() {
    $('#tabs').innerHTML = ''; $('#who').textContent = '';
    $('#root').innerHTML = `<div class="login"><div class="b"><h2>الفوازير للتيم بس حالياً</h2><div class="mut">ادخل باسمك ورمز التيم</div>
      <label>اسمك<select id="lw">${members.map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
      <label>الرمز<input type="password" id="lp" autocomplete="current-password"></label><button class="btn k" id="lgo">دخول</button><div class="err" id="lerr"></div></div></div>`;
    const go = () => WS.send(JSON.stringify({ t: 'staff', k: 'login', who: $('#lw').value, pin: $('#lp').value }));
    $('#lgo').onclick = go; $('#lp').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function nameUI() {
    $('#root').innerHTML = `<div class="login"><div class="b"><h2>وش اسمك؟</h2><input type="text" id="nm" maxlength="20"><button class="btn k" id="ngo">ادخل</button></div></div>`;
    $('#ngo').onclick = () => { const n = $('#nm').value.trim(); if (!n) return; ls.set('tarteeb-name', n); send({ k: 'hello', tok: tok(), dev: DEV, name: n }); };
  }
  function tabs() {
    const T = ME.role === 'boss' ? [['studio', 'الاستوديو'], ['bank', 'بنك الأسئلة'], ['nights', 'الليالي'], ['cup', 'البطولة'], ['log', 'السجل'], ['set', 'الإعدادات']] : [['studio', 'الاستوديو']];
    $('#tabs').innerHTML = T.map(([k, n]) => `<button data-t="${k}" class="${TAB === k ? 'on' : ''}">${n}</button>`).join('');
    $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.t));
  }
  function go(t) {
    TAB = t; tabs(); for (const k in SIG) delete SIG[k];
    if (t === 'studio') return studio(true);
    if (t === 'bank') { if (BANK) bank(); return send({ k: 'bank' }); }
    if (t === 'nights') { if (BANK) nights(); return send({ k: 'bank' }); }
    if (t === 'set') { if (BANK) settings(); return send({ k: 'bank' }); }
    if (t === 'cup') { if (BANK) cup(); return send({ k: 'bank' }); }
    if (t === 'log') { $('#root').innerHTML = '<div class="mut">يحمّل…</div>'; return send({ k: 'eps' }); }
    if (t === 'send') return sendUI();
    if (t === 'board') { $('#root').innerHTML = '<div class="mut">يحمّل…</div>'; return send({ k: 'board' }); }
  }

  // ===== الأصوات: موسيقى الافتتاح ملف، والباقي نغمات بسيطة لين نركّب المؤثرات =====
  let AC = null, lastCue = 0; const intro = new Audio('/fz/intro.mp3'); intro.preload = 'auto';
  const unlock = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} if (AC && AC.state === 'suspended') { const r = AC.resume(); if (r && r.catch) r.catch(() => {}); } };
  addEventListener('pointerdown', unlock, { passive: true }); addEventListener('keydown', unlock);
  function tone(f, d = .15, type = 'square', v = .08, at = 0) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); }
  const SFX = {
    buzz: () => { tone(220, .35, 'sawtooth', .12); tone(330, .35, 'sawtooth', .08); },
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, .18, 'triangle', .12, i * .09)),
    no: () => { tone(180, .4, 'square', .09); tone(150, .45, 'square', .07, .12); },
    time: () => tone(110, .7, 'sawtooth', .1),
    open: () => tone(880, .08, 'sine', .1),
    q: () => tone(660, .12, 'triangle', .08),
    rev: () => [392, 523].forEach((f, i) => tone(f, .2, 'triangle', .1, i * .12)),
    spin: () => { for (let i = 0; i < 26; i++) tone(1200, .03, 'square', .04, 6 * Math.pow(i / 26, 2.2)); },
    drum: () => { for (let i = 0; i < 10; i++) tone(90, .08, 'triangle', .14, i * .07); },
    intro: () => { try { intro.currentTime = 0; intro.play().catch(() => {}); } catch {} },
    win: () => { try { intro.currentTime = 0; intro.play().catch(() => {}); } catch {} [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .12, i * .14)); }
  };
  function cues() { return; const c = ST.cue; if (!c || c.at <= lastCue) return; const fresh = lastCue !== 0 && Date.now() + skew - c.at < 4000; lastCue = c.at; if (fresh && SFX[c.c]) SFX[c.c](); }

  // ===== الاستراحة: شاشة بستايل الفوازير + موسيقى تدخل وتطلع بهدوء =====
  const bmus = new Audio('/fz/break.mp3'); bmus.loop = true; bmus.preload = 'none'; let bfade = null, BK = 0, bmin = false, bclock = null;
  function fadeTo(v, ms, done) { clearInterval(bfade); const v0 = bmus.volume, t0 = performance.now(); bfade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bmus.volume = Math.max(0, Math.min(1, v0 + (v - v0) * k)); if (k >= 1) { clearInterval(bfade); done && done(); } }, 40); }
  function musOn() { return; bmus.volume = 0; const p = bmus.play(); if (p) p.then(() => { fadeTo(.8, 2500); const x = $('#bkplay'); if (x) x.remove(); }).catch(() => { const x = $('#bkplay'); if (x) x.hidden = false; }); }
  const ar = n => String(n);
  const bunting = () => { let p = ''; const C = ['#f2cf63', '#f1e7c6', '#e98a3b', '#f1e7c6']; for (let i = 0; i < 40; i++) p += `<path d="M${i * 58 + 4} 36 L${i * 58 + 54} 36 L${i * 58 + 29} 70z" fill="${C[i % 4]}" stroke="#2e2a1c" stroke-width="2" stroke-linejoin="round"/>`; return `<svg class="bkbun" viewBox="0 0 2320 74" preserveAspectRatio="xMinYMin slice"><path d="M0 30 Q1160 54 2320 30" stroke="#2e2a1c" stroke-width="2.5" fill="none"/>${p}</svg>`; };
  const lantern = (x, len, col, dur, del) => `<div class="bklan" style="left:${x}%;animation-duration:${dur}s;animation-delay:${del}s"><svg viewBox="0 0 36 ${len + 56}" style="height:calc(var(--u)*${(len + 56) / 7.2})"><line x1="18" y1="0" x2="18" y2="${len}" stroke="#f1e7c6" stroke-width="2"/><path d="M6 ${len + 2}h24l-4 7v28l4 7h-24l4-7v-28z" fill="${col}" stroke="#2e2a1c" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 ${len + 16}h16M10 ${len + 28}h16" stroke="#2e2a1c" stroke-width="1.5"/><path d="M12 ${len + 2}l6-8l6 8" fill="${col}" stroke="#2e2a1c" stroke-width="2"/></svg></div>`;
  const star = (x, y, sz, col, del) => `<svg class="bkst" viewBox="-17 -17 34 34" style="left:${x}%;top:${y}%;width:calc(var(--u)*${sz});animation-delay:${del}s"><path d="M0-15C2-3 3-2 15 0C3 2 2 3 0 15C-2 3-3 2-15 0C-3-2-2-3 0-15Z" fill="${col}" stroke="#2e2a1c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  function brk() {
    const B = ST && ST.brk; let el = $('#bk');
    if (!B) { if (el) { el.remove(); } if (BK) { BK = 0; fadeTo(0, 300, () => bmus.pause()); } clearInterval(bclock); return; }
    if (B.off) { if (el && !el.classList.contains('out')) { el.classList.add('out'); fadeTo(0, 1100, () => bmus.pause()); setTimeout(() => { const e = $('#bk'); if (e) e.remove(); }, 1150); } BK = 0; clearInterval(bclock); return; }
    if (BK !== B.at || !el) {
      BK = B.at; if (el) el.remove(); el = document.createElement('div'); el.id = 'bk'; el.className = 'bk'; document.body.appendChild(el);
      el.innerHTML = `${bunting()}${lantern(6, 90, '#f2cf63', 3.2, 0)}${lantern(14, 50, '#f1e7c6', 4.1, .7)}${lantern(84, 130, '#e98a3b', 3.8, .4)}${lantern(91, 70, '#f2cf63', 4.4, 1.1)}
        <svg class="bkmoon" viewBox="0 0 100 100"><path d="M62 10a40 40 0 1 0 28 62a32 32 0 1 1-28-62z" fill="#f2cf63" stroke="#2e2a1c" stroke-width="3" stroke-linejoin="round"/></svg>
        ${star(18, 34, 3, '#f2cf63', .3)}${star(80, 40, 2.6, '#f1e7c6', 1)}${star(11, 78, 2.4, '#f1e7c6', 1.6)}${star(88, 80, 3.2, '#f2cf63', .8)}${star(28, 88, 2, '#f2cf63', 2.1)}${star(70, 16, 2, '#f1e7c6', 1.3)}
        <div class="bkmain"><span class="bklogo">فوازير ترتيب</span><span class="bkcard">استراحة</span><span class="bksub" id="bksub"></span><div class="bkdots"><i></i><i></i><i></i></div><div class="bkclock" id="bkclock" hidden></div></div>
        <div class="bkscore" id="bkscore"></div>
        
        ${ME && ME.role === 'boss' ? `<div class="bkhost"><select id="bkm">${[[0, 'بدون عداد'], [1, 'دقيقة'], [3, '٣ دقايق'], [5, '٥ دقايق'], [10, '١٠ دقايق']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button id="bkmin">غيّر العداد</button><button id="bkmini">صغّر</button><button data-h="brk" data-on="0" class="go">كمّل الحلقة</button></div>` : ''}`;
      const mi = el.querySelector('#bkmini'); if (mi) mi.onclick = () => { bmin = !bmin; el.classList.toggle('mini', bmin); mi.textContent = bmin ? 'كبّر' : 'صغّر'; };
      if (bmin) el.classList.add('mini');
      musOn();
    }
    $('#bksub').textContent = B.msg || 'ونكمّل بعد شوي';
    $('#bkscore').innerHTML = ST.on && ST.cs.length ? ST.cs.map(c => `<span><b>${esc(c.n)}</b>${num(c.s)}</span>`).join('') : '';
    clearInterval(bclock); const ck = $('#bkclock');
    const t = () => { const left = B.end - (Date.now() + skew); if (!B.end) { ck.hidden = true; return; } ck.hidden = false; const x = Math.max(0, Math.ceil(left / 1000)); ck.textContent = ar(String(Math.floor(x / 60)).padStart(2, '0')) + ':' + ar(String(x % 60).padStart(2, '0')); ck.classList.toggle('late', x === 0); };
    t(); if (B.end) bclock = setInterval(t, 250);
  }

  // ===== الاستوديو =====
  const SIG = {};
  const put = (el, html, sig) => { if (!el) return false; if (SIG[el.id] === sig) return false; SIG[el.id] = sig; el.innerHTML = html; return true; };
  let buzzOpenAt = 0, wasOpen = false;
  function studio(first) {
    if (!ST) return;
    const boss = ME.role === 'boss';
    if (first || !$('#stg')) { for (const k in SIG) delete SIG[k]; $('#root').innerHTML = `<div class="studio ${boss ? 'host' : ''}"><div class="grid">${boss ? '' : '<div class="tvf"><iframe src="/fz/tv?embed=1" title="شاشة الفوازير"></iframe></div>'}<div class="score ${boss ? '' : 'hide'}" id="sc"></div><div class="b stage ${boss ? '' : 'hide'}" id="stg"></div><div id="act"></div></div>${boss ? '<div class="hp" id="hp"></div>' : ''}</div><div id="pz"></div>`; }
    const s = ST, b = s.buzz;
    const open = !!(b && b.open && !b.lock);
    if (open && !wasOpen) buzzOpenAt = performance.now(); wasOpen = open;
    // النتيجة
    put($('#sc'), s.cs.map(c => `<div class="cs ${b && b.lock === c.key ? 'lock' : ''} ${b && b.tried.includes(c.key) ? 'out' : ''}"><i class="dot ${c.on ? '' : 'off'}"></i>${c.dbl ? '<span class="chip tag">دبل</span>' : ''}<div class="n">${esc(c.n)}</div><div class="s">${num(c.s)}</div></div>`).join(''), JSON.stringify([s.cs, b && b.lock, b && b.tried]));
    // المسرح
    let h = '', sig = JSON.stringify([s.q && s.q.op, s.q && s.q.opsOn, s.ph, s.q && s.q.id, s.rev, s.q && s.q.a, s.wheel && s.wheel.at, s.wheel && s.wheel.res, s.bet, s.pred, s.solo, s.on, s.aa.ok, s.night]);
    if (!s.on) h = `<div><h2>ما فيه حلقة شغالة</h2><div class="mut">${boss ? 'ابدأ الحلقة من لوحة المقدم' : 'انتظر المقدم يبدأ'}</div></div>`;
    else if (s.ph === 'intro') h = `<div class="grid"><div class="seg">الليلة ${s.night}${s.title ? ' · ' + esc(s.title) : ''}</div><h2 style="font-size:2.4rem">${s.cs.map(c => esc(c.n)).join(' ضد ')}</h2>${predUI(s)}</div>`;
    else if (s.ph === 'wheel' && s.wheel) h = wheelUI(s);
    else if (s.ph === 'end') { const t = [...s.cs].sort((a, b) => b.s - a.s); h = `<div class="grid"><div class="seg">انتهت الليلة ${s.night}</div><div class="win">${t[1] && t[0].s === t[1].s ? 'تعادل!' : 'الفايز: ' + esc(t[0] ? t[0].n : '')}</div><div>${t.map(c => esc(c.n) + ' ' + num(c.s)).join(' · ')}</div></div>`; }
    else if (s.q) {
      const q = s.q, tot = q.op && q.op.length && (q.opsOn || s.rev);
      h = `<div class="grid" style="justify-items:center"><div class="seg">${esc(q.sn)}${q.v ? ' · ' + num(q.v) : ''}${s.solo ? ' · لـ' + esc((s.cs.find(c => c.key === s.solo.key) || {}).n || '') + ' بس' : ''}</div>`;
      if (s.ph === 'bet' && s.bet && s.bet.st === 'wager') h += `<div class="qt">المراهنة: كل متسابق يحدد كم يراهن قبل ما يشوف السؤال</div><div class="row" style="justify-content:center">${s.cs.map(c => `<span class="chip">${esc(c.n)}: ${s.bet.w[c.key] == null ? '...' : s.bet.w[c.key] === true ? 'جاهز' : num(s.bet.w[c.key])}</span>`).join('')}</div>`;
      else {
        h += `${q.img ? `<img class="qi" src="${esc(q.img)}" alt="">` : ''}<div class="qt">${esc(q.q)}</div>`;
        if (tot) h += `<div class="ops">${q.op.map(o => `<span class="${s.rev && q.a === o ? 'ok' : ''}" ${!s.rev && !s.me.cs && ME.role !== 'boss' ? `data-pick="${esc(o)}" style="cursor:pointer"` : ''}>${esc(o)}</span>`).join('')}</div>${!q.opsOn ? '<div class="mut">(الخيارات مخفية عن الناس)</div>' : ''}`;
        if (s.bet) h += `<div class="row" style="justify-content:center">${s.cs.map(c => { const a = s.bet.ans[c.key], mk = s.bet.mk[c.key]; return `<span class="chip">${esc(c.n)} (${num(s.bet.w[c.key])}): ${a == null ? '...' : a === true ? 'جاوب' : esc(a)}${mk == null ? '' : mk ? ' ✓' : ' ✗'}</span>`; }).join('')}</div>`;
        if (s.rev) h += `<div class="ans">${esc(q.a)}</div>${s.aa.ok != null ? `<div class="mut">${s.aa.ok} من الجمهور جابوها</div>` : ''}`;
      }
      h += `<div class="tbar hide" id="tb"><i></i></div><div class="tnum hide" id="tn"></div></div>`;
    } else h = `<div class="mut">جاهزين…</div>`;
    if (put($('#stg'), h, sig) && s.ph === 'wheel') spinWheel(s);
    // تحت المسرح: الزر للمتسابق، والجواب للجمهور
    actUI(s);
    if (boss) hostUI(s);
    $('#pz').innerHTML = s.pause && s.on && boss ? `<div class="pause"><div>متوقف مؤقتاً<br><small style="font-size:1.1rem">${s.pause === 'المقدم' ? 'المقدم وقّف الحلقة' : 'ننتظر ' + esc(s.pause) + ' يرجع'}</small>${boss ? '<br><button class="btn" id="pzr">كمّل</button>' : ''}</div></div>` : '';
    const pz = $('#pzr'); if (pz) pz.onclick = () => hs('resume');
    tick();
  }
  function predUI(s) {
    if (!s.pred.open && !Object.keys(s.pred.n).length) return '';
    const me = s.me.cs; return `<div class="grid" style="justify-items:center"><div class="mut">${s.pred.open ? 'مين بيفوز الليلة؟' : 'توقعات الجمهور'}</div><div class="row">${s.cs.map(c => `<button class="btn ${s.pred.mine === c.key ? 'k' : ''}" data-pv="${esc(c.key)}" ${!s.pred.open || me ? 'disabled' : ''}>${esc(c.n)} · ${s.pred.n[c.key] || 0}</button>`).join('')}</div></div>`;
  }
  document.addEventListener('click', e => { const p = e.target.closest('[data-pv]'); if (p) send({ k: 'pvote', key: p.dataset.pv }); const o = e.target.closest('[data-pick]'); if (o && ST && !ST.rev) { send({ k: 'aans', text: o.dataset.pick }); const i = $('#aa'); if (i) i.value = o.dataset.pick; const n = $('#aan'); if (n) n.textContent = 'محفوظ: ' + o.dataset.pick; } });
  function wheelUI(s) {
    const N = s.wheelSegs.length, R = 150, cols = ['#f0dcae', '#cfe3f3', '#dbeed2', '#f4d2cc', '#e5d8f0', '#f6e7b8', '#d6ebe6', '#f0cfe0'];
    let p = ''; for (let i = 0; i < N; i++) { const a0 = (i / N) * 2 * Math.PI - Math.PI / 2 - Math.PI / N, a1 = a0 + 2 * Math.PI / N, x0 = 160 + R * Math.cos(a0), y0 = 160 + R * Math.sin(a0), x1 = 160 + R * Math.cos(a1), y1 = 160 + R * Math.sin(a1), am = (a0 + a1) / 2;
      p += `<path d="M160 160L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" fill="${cols[i % 8]}" stroke="#1d1a16" stroke-width="2"/><text x="${160 + 98 * Math.cos(am)}" y="${160 + 98 * Math.sin(am)}" font-family="Lalezar,Tajawal" font-size="17" text-anchor="middle" dominant-baseline="middle" transform="rotate(${am * 180 / Math.PI + 90} ${160 + 98 * Math.cos(am)} ${160 + 98 * Math.sin(am)})">${esc(s.wheelSegs[i])}</text>`; }
    const who = (s.cs.find(c => c.key === s.wheel.key) || {}).n || '';
    return `<div class="grid" style="justify-items:center"><div class="seg">العجلة · ${esc(who)}</div><div class="wheel"><div class="ptr"></div><svg id="wsv" viewBox="0 0 320 320"><g>${p}</g><circle cx="160" cy="160" r="16" fill="#1d1a16"/></svg></div><div class="wres" id="wres">${s.wheel.res && Date.now() + skew - s.wheel.at >= s.wheel.ms ? esc(s.wheel.res) : ''}</div></div>`;
  }
  function spinWheel(s) {
    const W = s.wheel, el = $('#wsv'); if (!el) return;
    const N = s.wheelSegs.length, target = 360 * 6 - W.i * (360 / N), gone = Date.now() + skew - W.at, left = W.ms - gone;
    if (left <= 300) { el.style.transition = 'none'; el.style.transform = `rotate(${target}deg)`; return; }
    el.style.transition = 'none'; el.style.transform = 'rotate(0deg)'; el.getBoundingClientRect();
    el.style.transition = `transform ${(left - 300) / 1000}s cubic-bezier(.12,.75,.12,1)`; el.style.transform = `rotate(${target}deg)`;
    clearTimeout(spinWheel.h); spinWheel.h = setTimeout(() => { delete SIG.stg; studio(); }, left + 80);
  }
  // سطر السؤال والخيارات تحت شاشة العرض (للجوال، لأن الشاشة تصغر)
  const qline = (s, cs) => s.q ? `<div class="mq">${esc(s.q.q)}</div>${s.q.op && s.q.op.length ? `<div class="ops">${s.q.op.map(o => `<span class="${s.rev && s.q.a === o ? 'ok' : ''}" ${!s.rev && !cs ? `data-pick="${esc(o)}" style="cursor:pointer"` : ''}>${esc(o)}</span>`).join('')}</div>` : ''}` : '';
  function actUI(s) {
    const el = $('#act'), me = s.me, c = s.cs.find(x => x.key === me.key), b = s.buzz;
    if (!s.on || s.ph === 'end' || s.ph === 'intro' || s.ph === 'wheel') return put(el, '', 'x' + s.ph);
    if (c) { // متسابق
      if (s.ph === 'bet' && s.bet) {
        if (s.bet.st === 'wager') { const v = s.bet.w[me.key]; return put(el, `<div class="b aud"><b>كم تراهن؟ (لين ${num(Math.max(c.s, 500))})</b><input type="number" id="wg" min="0" step="100" value="${v === true || v == null ? '' : v}"><button class="btn k" id="wgo">ثبّت</button></div>`, 'wg' + s.q.id); }
        if (s.bet.st === 'q') { const a = s.bet.ans[me.key]; return put(el, `<div class="b aud"><b>جوابك</b><input type="text" id="ba" maxlength="80" value="${esc(typeof a === 'string' ? a : '')}"><button class="btn k" id="bgo">أرسل</button></div>`, 'ba' + s.q.id); }
        return put(el, '', 'bd');
      }
      if (!s.buzzOn) return put(el, `<div class="b aud">${qline(s, 1)}<b>${b && b.lock === me.key && s.rev ? 'جبتها!' : b && b.tried.includes(me.key) && !s.rev ? 'غلط، انتظر السؤال الجاي' : 'اللي يقولها أول بالديسكورد ياخذ النقاط'}</b></div>`, JSON.stringify(['say', s.q && s.q.id, s.q && s.q.op, b, s.rev]));
      const can = b && b.open && !b.lock && !b.mine && !s.pause && (!s.solo || s.solo.key === me.key);
      if (s.rev || s.ph !== 'q') return put(el, `<div class="grid" style="justify-items:center"><button class="buzzer" id="bz" disabled>انتظر</button></div>`, 'bzw' + (s.q && s.q.id));
      return put(el, `<div class="grid" style="justify-items:center"><button class="buzzer ${b && b.lock === me.key ? 'mine' : ''}" id="bz" ${can ? '' : 'disabled'}>${b && b.lock === me.key ? 'جاوب!' : b && b.lock ? 'سبقك' : can ? 'عندي الجواب' : 'انتظر'}</button><div class="mut">أو اضغط مسافة</div></div>`, JSON.stringify(['bz', can, b && b.lock, s.q && s.q.id]));
    }
    // جمهور
    put(el, '<div class="b aud"><b>تابع الحلقة بالديسكورد، الفوازير بين المتسابقين الاثنين</b></div>', 'watch'); return;

    put(el, '', 'n' + s.ph);
  }
  function buzz() { const b = ST && ST.buzz; if (!b || !b.open || b.lock) return; send({ k: 'buzz', rt: Math.round(performance.now() - buzzOpenAt) }); const e = $('#bz'); if (e) { e.disabled = true; e.textContent = '...'; } }
  document.addEventListener('pointerdown', e => { if (e.target.id === 'bz') { e.preventDefault(); buzz(); } });
  document.addEventListener('keydown', e => { if (e.code === 'Space' && TAB === 'studio' && ST && ST.me.cs && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); buzz(); } });
  document.addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'ago') { send({ k: 'aans', text: $('#aa').value }); $('#aan').textContent = 'محفوظ'; }
    if (id === 'wgo') { send({ k: 'wager', n: +$('#wg').value || 0 }); toast('ثبّتنا مراهنتك'); }
    if (id === 'bgo') { send({ k: 'bans', text: $('#ba').value }); toast('وصل جوابك'); }
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const id = document.activeElement && document.activeElement.id; if (id === 'aa') $('#ago').click(); if (id === 'wg') $('#wgo').click(); if (id === 'ba') $('#bgo').click(); });
  // المؤقت
  function tick() {
    cancelAnimationFrame(tick.h); const tb = $('#tb'), tn = $('#tn'), t = ST && ST.tm; if (!tb) return;
    if (!t || t.done) { tb.classList.add('hide'); tn.classList.toggle('hide', !t); if (t) tn.textContent = 'خلص الوقت'; return; }
    const left = t.left != null ? t.left : t.end - (Date.now() + skew); tb.classList.remove('hide'); tn.classList.remove('hide');
    tb.firstChild.style.width = Math.max(0, left / t.ms * 100) + '%'; tn.textContent = Math.max(0, Math.ceil(left / 1000));
    if (left > 0 && t.left == null) tick.h = requestAnimationFrame(tick);
  }

  // ===== لوحة المقدم =====
  function hostUI(s) {
    const el = $('#hp'), b = s.buzz;
    const sig = JSON.stringify([s.vol, s.show, s.q && s.q.a, s.q && s.q.alt, s.buzzOn, s.q && s.q.op, s.q && s.q.opsOn, s.brk && !s.brk.off, s.on, s.ph, s.qi, s.list, b, s.bet, s.wheel && s.wheel.at, s.pred.open, s.ppl, s.cs.map(c => [c.key, c.n]), s.rev, !!s.pause, BANK && BANK.nn, s.tm && !!s.tm.end, s.solo]);
    if (!s.on) {
      const nn = BANK ? BANK.nn : 30, N = BANK ? BANK.nights : {};
      put(el, `<div class="sec"><h3>ابدأ حلقة</h3><label>الليلة<select id="hn">${Array.from({ length: nn }, (_, i) => { const n = N[i + 1] || {}; return `<option value="${i + 1}">الليلة ${i + 1}${n.t ? ' · ' + esc(n.t) : ''} (${(n.ord || []).length} سؤال)${n.done ? ' · انعرضت' : ''}</option>`; }).join('')}</select></label>
        <div class="row"><label style="flex:1">وقت البداية <span class="mut">(العداد بشاشة الانتظار)</span><input type="datetime-local" id="hat"></label><button class="btn sm" id="hats">احفظ الوقت</button><button class="btn sm" id="hatx">شيل العداد</button></div>
        <div><b>المتسابقين</b> <span class="mut">(الموجودين بالصفحة الحين)</span></div><div class="grid" id="hcs">${(s.ppl || []).map(p => `<label class="row" style="font-weight:700"><input type="checkbox" value="${esc(p.key)}"> ${esc(p.n)}</label>`).join('') || '<div class="mut">ما فيه أحد</div>'}</div>
        <button class="btn k" id="hgo">ابدأ الحلقة</button></div>${segCtl(s)}${brkCtl(s)}${sndCtl(s)}${tvCtl()}`, sig);
      return;
    }
    const csBtns = (op, lbl) => s.cs.map(c => `<button class="btn sm" data-h="${op}" data-key="${esc(c.key)}">${lbl} ${esc(c.n)}</button>`).join('');
    let h = `<div class="sec"><div class="row"><h3 style="margin-inline-end:auto">الليلة ${s.night}</h3><button class="btn sm" data-h="${s.pause ? 'resume' : 'pause'}">${s.pause ? 'كمّل' : 'وقّف مؤقت'}</button></div>
      ${brkCtl(s, true)}</div>${segCtl(s)}${sndCtl(s)}<div class="sec"><div class="row"><button class="btn sm" data-h="cue" data-c="intro">موسيقى الافتتاح</button></div></div>`;
    // السؤال الحالي
    const cur = s.qi >= 0 && s.list[s.qi];
    h += `<div class="sec"><h3>السؤال ${s.qi + 1 > 0 ? s.qi + 1 : '-'} من ${s.list.length}</h3>${s.q ? `<div><b>${esc(s.q.q)}</b><br>الجواب: <b style="color:var(--ok)">${esc(s.q.a)}</b>${s.q.alt && s.q.alt.length ? ` <span class="mut">(${esc(s.q.alt.join('، '))})</span>` : ''} <button class="btn sm" id="aed">عدّل الجواب</button></div>
      <div class="grid hide" id="aedf"><input type="text" id="aedA" value="${esc(s.q.a)}" placeholder="الجواب الصح"><input type="text" id="aedL" value="${esc((s.q.alt || []).join('، '))}" placeholder="أجوبة ثانية تنقبل (افصل بفاصلة)"><div class="row"><button class="btn k sm" id="aeds">احفظ</button><span class="mut">ينحفظ بالبنك بعد</span></div></div>` : ''}
      <div class="row"><button class="btn k" data-h="go" data-i="next">السؤال اللي بعده</button>${s.q && !s.rev ? '<button class="btn" data-h="reveal">اكشف الجواب</button>' : ''}</div>`;
    if (s.ph === 'q' && s.q && !s.rev && !s.buzzOn) {
      h += `<div class="grid"><b>مين قالها أول؟</b>${s.cs.map(c => `<div class="row"><b style="min-width:70px">${esc(c.n)}</b><button class="btn g sm" data-h="say" data-key="${esc(c.key)}" data-ok="1" ${b && b.tried.includes(c.key) ? 'disabled' : ''}>صح</button><button class="btn r sm" data-h="say" data-key="${esc(c.key)}" data-ok="0" ${b && b.tried.includes(c.key) ? 'disabled' : ''}>غلط</button></div>`).join('')}</div>`;
    }
    if (s.q && !s.rev && s.ph === 'q') h += opsEd(s);
    if (s.ph === 'q' && s.q && !s.rev && s.buzzOn) {
      if (b && b.lock) { const c = s.cs.find(x => x.key === b.lock); h += `<div class="row"><b>${esc(c ? c.n : '')} ضغط</b><button class="btn g" data-h="judge" data-ok="1">صح</button><button class="btn r" data-h="judge" data-ok="0">غلط</button></div>`; }
      else if (b && b.open) h += `<div class="row"><span class="chip">الزر مفتوح</span><button class="btn sm" data-h="buzz" data-open="0">قفّل الزر</button></div>`;
      else h += `<div class="row"><button class="btn g" data-h="buzz" data-open="1">افتح الزر</button><button class="btn" data-h="buzz" data-open="1" data-s="10">افتح + ١٠ ثواني</button>${b && b.tried.length ? '<button class="btn sm" data-h="buzz" data-open="1" data-reset="1">افتح للكل من جديد</button>' : ''}</div>`;
    }
    if (s.ph === 'bet' && s.bet) {
      if (s.bet.st === 'wager') h += `<div class="row">${s.cs.map(c => `<span class="chip">${esc(c.n)}: ${s.bet.w[c.key] == null ? 'ما حدد' : num(s.bet.w[c.key])}</span>`).join('')}<button class="btn k" data-h="bet" data-st="q" data-s="30">اعرض السؤال + ٣٠ ثانية</button></div>`;
      else if (s.bet.st === 'q') h += `<div class="grid">${s.cs.map(c => `<div class="row"><b>${esc(c.n)}</b>: ${esc(typeof s.bet.ans[c.key] === 'string' ? s.bet.ans[c.key] : '...')} <button class="btn sm ${s.bet.mk[c.key] === true ? 'g' : ''}" data-h="bet" data-st="mark" data-key="${esc(c.key)}" data-ok="1">صح</button><button class="btn sm ${s.bet.mk[c.key] === false ? 'r' : ''}" data-h="bet" data-st="mark" data-key="${esc(c.key)}" data-ok="0">غلط</button></div>`).join('')}<button class="btn k" data-h="bet" data-st="done">احسب المراهنة واكشف</button></div>`;
    }
    h += `<div class="row"><b>المؤقت</b>${[10, 15, 30].map(x => `<button class="btn sm" data-h="timer" data-s="${x}">${x}</button>`).join('')}<button class="btn sm" data-h="timer" data-s="0">وقّف</button></div></div>`;
    // قائمة الليلة
    h += `<div class="sec"><h3>أسئلة الليلة</h3><div class="ql">${s.list.map((q, i) => `<button data-h="go" data-i="${i}" class="${i === s.qi ? 'cur' : i < s.qi ? 'done' : ''}"><span class="chip ${q.seg}">${esc((SEG[q.seg] || {}).n || '')}</span> ${esc(q.q)} <b>${esc(q.a)}</b></button>`).join('') || '<div class="mut">ما فيه أسئلة لهالليلة، حطها من «الليالي»</div>'}</div>
      <div class="row"><input type="text" id="xq" placeholder="دوّر بالبنك على سؤال احتياط"></div><div class="ql" id="xr"></div></div>`;
    // العجلة والنقاط
    h += `<div class="sec"><h3>العجلة</h3><div class="row">${csBtns('spin', 'لفّ لـ')}</div>${s.wheel ? `<div>طلعت: <b>${esc(s.wheel.res || '')}</b></div>` : ''}</div>
      <div class="sec"><h3>النقاط يدوي</h3>${s.cs.map(c => `<div class="row"><b style="min-width:70px">${esc(c.n)}</b>${[-1000, -500, 500, 1000].map(d => `<button class="btn sm" data-h="pts" data-key="${esc(c.key)}" data-d="${d}">${d > 0 ? '+' : ''}${d}</button>`).join('')}</div>`).join('')}</div>
      ${tvCtl()}<div class="sec row"><button class="btn k" data-h="end">خلّص الحلقة وأعلن الفايز</button><button class="btn r sm" data-h="reset">صفّر الغرفة</button></div>`;
    if (put(el, h, sig)) { const xi = $('#xq'); if (xi) xi.oninput = () => extraSearch(xi.value); }
  }
  function opsEd(s) {
    const o = s.q.op || [], A = s.q.a;
    return `<div class="grid" id="opsed" style="border-top:1.5px dashed #cfc5b3;padding-top:8px"><div class="row"><b style="margin-inline-end:auto">الخيارات</b>${o.length ? `<button class="btn sm ${s.q.opsOn ? '' : 'k'}" data-h="opsOn" data-on="${s.q.opsOn ? 0 : 1}">${s.q.opsOn ? 'خبّ الخيارات' : 'اكشف الخيارات'}</button>` : ''}</div>
      ${o.map((x, i) => `<div class="row"><input type="text" class="opi" value="${esc(x)}" style="flex:1${x === A ? ';border-color:var(--ok)' : ''}"${x === A ? ' readonly' : ''}>${x === A ? '<span class="chip" style="background:#dbeed2">الصح</span>' : `<button class="btn sm" data-opdel="${i}">شيل</button>`}</div>`).join('')}
      <div class="row"><input type="text" id="opnew" placeholder="ضيف خيار (مثلاً جواب أحد غلط عشان تشتته)" style="flex:1"><button class="btn sm" id="opadd">ضيف</button></div>
      <div class="row"><button class="btn sm" id="opsave">احفظ التعديل</button><button class="btn sm" id="opmix">رتّبها عشوائي</button>${o.length ? '' : '<span class="mut">هالسؤال ما له خيارات، تقدر تضيف</span>'}</div></div>`;
  }
  const opsList = () => [...document.querySelectorAll('#opsed .opi')].map(x => x.value.trim()).filter(Boolean);
  document.addEventListener('click', e => {
    const id = e.target.id; if (!ST || !ME || ME.role !== 'boss') return;
    if (id === 'opadd') { const v = $('#opnew').value.trim(); if (!v) return; hs('ops', { list: [...opsList(), v] }); }
    if (id === 'opsave') hs('ops', { list: opsList() });
    if (id === 'aed') $('#aedf').classList.toggle('hide');
    if (id === 'aeds') hs('ans', { a: $('#aedA').value, alt: $('#aedL').value });
    if (id === 'opmix') hs('ops', { list: opsList().sort(() => Math.random() - .5) });
    const d = e.target.closest('[data-opdel]'); if (d) { const L = opsList(); L.splice(+d.dataset.opdel, 1); hs('ops', { list: L }); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'opnew') $('#opadd').click(); });
  // عنوان الفقرة: انتقال بشاشة العرض فيه شخصيتك واسم الفقرة
  const SEGN = ['فوازير', 'تحدي الصور', 'رياضيات', 'هذا أو هذا', 'المراهنة', 'عجلة الحظ', 'السؤال الأخير'];
  const segCtl = s => `<div class="sec"><h3>عنوان فقرة</h3><div class="row" style="flex-wrap:wrap;gap:6px">${SEGN.map(n => `<button class="btn sm" data-segt="${esc(n)}">${esc(n)}</button>`).join('')}</div><div class="row"><input type="text" id="segtx" maxlength="40" placeholder="أو اكتب اسم الفقرة" style="flex:1"><button class="btn k sm" id="segtgo">اعرض</button></div></div>`;
  const sndCtl = s => { const V = s.vol || { mus: 80, fx: 90 }; return `<div class="sec"><div class="row"><h3 style="margin-inline-end:auto">الصوت بشاشة العرض</h3><button class="btn sm ${V.mute ? 'r' : ''}" data-h="vol" data-mute="${V.mute ? 0 : 1}">${V.mute ? 'الصوت مطفي، شغّله' : 'اطفي الصوت'}</button></div>
    <label class="row" style="font-weight:700">الموسيقى <input type="range" min="0" max="100" value="${V.mus}" data-vol="mus" style="flex:1"> <span>${V.mus}</span></label>
    <label class="row" style="font-weight:700">المؤثرات <input type="range" min="0" max="100" value="${V.fx}" data-vol="fx" style="flex:1"> <span>${V.fx}</span></label></div>`; };
  document.addEventListener('input', e => { const r = e.target.closest('[data-vol]'); if (r) r.nextElementSibling.textContent = r.value; });
  document.addEventListener('change', e => { const r = e.target.closest('[data-vol]'); if (r) hs('vol', { [r.dataset.vol]: +r.value }); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-segt]'); if (b) hs('segt', { tx: b.dataset.segt }); if (e.target.id === 'segtgo') { const v = $('#segtx').value.trim(); if (v) hs('segt', { tx: v }); } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'segtx') $('#segtgo').click(); });
  const tvCtl = () => `<div class="sec"><div class="row"><b style="margin-inline-end:auto">شاشة العرض</b><a class="btn sm" href="/fz/tv" target="fztv" rel="opener">افتحها</a></div><div class="row"><button class="btn sm ${ST && ST.show === 'br' ? 'k' : ''}" data-h="show" data-v="br">اعرض الجدول</button><button class="btn sm ${ST && ST.show === 'st' ? 'k' : ''}" data-h="show" data-v="st">اعرض الترتيب</button>${ST && ST.show ? '<button class="btn sm g" data-h="show" data-v="">رجّع الشاشة</button>' : ''}</div><div class="mut" style="font-size:.85rem">افتحها بنافذة ثانية، اضغط عليها مرة عشان الصوت، وشاركها بالديسكورد. هي اللي فيها التصاميم والموسيقى.</div></div>`;
  function brkCtl(s, inner) {
    const on = s.brk && !s.brk.off;
    const h = `<div class="row"><b>استراحة</b><select id="bmin" style="width:auto">${[[0, 'بدون عداد'], [1, 'دقيقة'], [3, '٣ دقايق'], [5, '٥ دقايق'], [10, '١٠ دقايق']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button class="btn ${on ? '' : 'k'} sm" id="bgo2">${on ? 'غيّر العداد' : 'ابدأ الاستراحة'}</button>${on ? '<button class="btn g sm" data-h="brk" data-on="0">كمّل الحلقة</button>' : ''}</div>`;
    return inner ? h : `<div class="sec">${h}</div>`;
  }
  document.addEventListener('click', e => { if (e.target.id === 'bgo2' || e.target.id === 'bkmin') { const m = $(e.target.id === 'bkmin' ? '#bkm' : '#bmin'); hs('brk', { on: 1, min: +m.value }); } });
  function extraSearch(t) {
    const r = $('#xr'); if (!BANK || !t.trim()) return r.innerHTML = '';
    const n = norm(t), L = BANK.Q.filter(q => q.st === 'ok' && (norm(q.q).includes(n) || norm(q.a).includes(n))).slice(0, 12);
    r.innerHTML = L.map(q => `<button data-h="extra" data-id="${q.id}"><span class="chip ${q.seg}">${esc(SEG[q.seg].n)}</span> ${esc(q.q)} <b>${esc(q.a)}</b>${q.used ? ' <span class="mut">(انعرض)</span>' : ''}</button>`).join('') || '<div class="mut">ما لقينا</div>';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-h]'); if (t && ME && ME.role === 'boss') {
      const d = t.dataset, op = d.h, o = {};
      if (op === 'go') o.i = d.i === 'next' ? 'next' : +d.i;
      if (op === 'buzz') { o.open = d.open === '1'; if (d.s) o.s = +d.s; if (d.reset) o.reset = 1; }
      if (op === 'judge') o.ok = d.ok === '1';
      if (op === 'pts') { o.key = d.key; o.d = +d.d; }
      if (op === 'spin') o.key = d.key;
      if (op === 'timer') o.s = +d.s;
      if (op === 'pred') o.open = d.open === '1';
      if (op === 'cue') o.c = d.c;
      if (op === 'extra') o.id = d.id;
      if (op === 'brk') o.on = d.on === '1';
      if (op === 'opsOn') o.on = d.on === '1';
      if (op === 'show') o.v = d.v;
      if (op === 'vol') o.mute = d.mute === '1';
      if (op === 'say') { o.key = d.key; o.ok = d.ok === '1'; }
      if (op === 'bet') { o.st = d.st; if (d.key) o.key = d.key; if (d.ok) o.ok = d.ok === '1'; if (d.s) o.s = +d.s; }
      if ((op === 'end' && !confirm('تخلّص الحلقة وتعلن الفايز؟')) || (op === 'reset' && !confirm('تصفّر الغرفة؟ الحلقة الحالية ما تنحفظ'))) return;
      return hs(op, o);
    }
    if (e.target.id === 'hats' || e.target.id === 'hatx') { const at = e.target.id === 'hatx' ? 0 : fromRiy($('#hat').value); if (e.target.id === 'hats' && !at) return toast('اختر الوقت'); send({ k: 'night', n: +$('#hn').value, at }); toast(at ? 'انحفظ الوقت' : 'انشال العداد'); }
    if (e.target.id === 'hgo') { const cs = [...document.querySelectorAll('#hcs input:checked')].map(x => x.value); hs('start', { night: +$('#hn').value, cs }); }
  });

  // ===== بنك الأسئلة =====
  const F = { seg: '', src: '', st: '', night: '', txt: '', used: '1' };
  const IMGWAIT = {};
  function upImg(file, cb) { // نصغّر الصورة بالمتصفح قبل الرفع
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const tag = Math.random().toString(36).slice(2); IMGWAIT[tag] = cb; send({ k: 'img', data: c.toDataURL('image/jpeg', .85), tag }); toast('يرفع الصورة…'); };
    img.onerror = () => toast('الصورة ما انفتحت'); img.src = u;
  }
  function qForm(q, nightSel) {
    q = q || { seg: 'fz', q: '', a: '', alt: [], op: [], v: '', img: '' };
    return `<div class="grid" data-form="${q.id || ''}"><div class="row"><label style="flex:1">الفقرة<select name="seg">${Object.entries(SEG).map(([k, v]) => `<option value="${k}" ${q.seg === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select></label>${nightSel ? `<label style="width:110px">النقاط<input type="number" name="v" value="${esc(q.v)}" placeholder="تلقائي"></label><label style="width:110px">الليلة<input type="number" name="night" min="0" value="${q.night || ''}" placeholder="بدون"></label>` : ''}</div>
      <label>السؤال<textarea name="q" maxlength="400">${esc(q.q)}</textarea></label>
      <div class="grid"><b style="font-size:.9rem">خيارات <span class="mut">(${q.seg === 'tot' ? 'لازم ثنتين' : 'اختياري، لين ٤، والجواب الصح ينضاف لحاله لو مو منها'})</span></b><div class="row">${[0, 1, 2, 3].map(i => `<input type="text" name="o${i + 1}" value="${esc(q.op[i] || '')}" placeholder="خيار ${i + 1}" style="flex:1;min-width:120px">`).join('')}</div></div>
      <label>الجواب الصح<input type="text" name="a" maxlength="120" value="${esc(q.a)}"></label>
      <label>أجوبة ثانية تنقبل <span class="mut">(افصل بفاصلة)</span><input type="text" name="alt" value="${esc((q.alt || []).join('، '))}"></label>
      <div class="row imgr"><label>صورة <span class="mut">(لازم لتحدي الصور، واختيارية لأي سؤال)</span><input type="file" name="file" accept="image/*"></label>${q.img ? '<button type="button" class="btn sm" data-imgdel>شيل الصورة</button>' : ''}<input type="hidden" name="img" value="${esc(q.img || '')}"><span class="pv">${q.img ? `<img src="/fzimg/${esc(q.img)}" style="max-height:70px">` : ''}</span></div></div>`;
  }
  function readForm(el) {
    const g = n => el.querySelector(`[name="${n}"]`), o = { seg: g('seg').value, q: g('q').value, a: g('a').value, alt: g('alt').value, img: g('img').value };
    o.op = [1, 2, 3, 4].map(i => g('o' + i).value.trim()).filter(Boolean);
    if (g('v')) o.v = g('v').value === '' ? 0 : +g('v').value; if (g('night')) o.night = +g('night').value || 0; return o;
  }
  function wireForm(el) {
    const g = n => el.querySelector(`[name="${n}"]`);
    g('seg').onchange = () => { void el.querySelector('.imgr').classList.toggle('hide', g('seg').value !== 'img'); };
    const dl = el.querySelector('[data-imgdel]'); if (dl) dl.onclick = () => { g('img').value = ''; el.querySelector('.pv').innerHTML = ''; dl.remove(); };
    g('file').onchange = () => { const f = g('file').files[0]; if (f) upImg(f, id => { g('img').value = id; el.querySelector('.pv').innerHTML = `<img src="/fzimg/${id}" style="max-height:70px">`; toast('انرفعت الصورة'); }); };
  }
  function bank() {
    const B = BANK, Q = B.Q, src = { bank: 'البنك الجاهز', host: 'منك', aud: 'الجمهور' };
    const cnt = {}; Q.forEach(q => { if (q.st === 'ok') cnt[q.seg] = (cnt[q.seg] || 0) + 1; });
    const pend = Q.filter(q => q.st === 'pend').length;
    const n = norm(F.txt);
    const L = Q.filter(q => (!F.seg || q.seg === F.seg) && (!F.src || q.src === F.src) && (F.st ? q.st === F.st : q.st !== 'rej') && (F.night === '' ? true : F.night === '0' ? !q.night : q.night === +F.night) && (F.used === '1' || !q.used) && (!n || norm(q.q + ' ' + q.a + ' ' + q.by).includes(n)));
    $('#root').innerHTML = `<div class="grid bank">
      <div class="b grid"><div class="row"><h2 style="margin-inline-end:auto">بنك الأسئلة</h2><div class="cnt">${Object.entries(SEG).map(([k, v]) => `<span class="chip ${k}">${v.n}: ${cnt[k] || 0}</span>`).join('')}${pend ? `<span class="chip aud">تنتظر المراجعة: ${pend}</span>` : ''}</div></div>
        <details><summary class="btn" style="display:inline-block">+ أضف سؤال</summary><div class="b" style="margin-top:8px" id="addf">${qForm(null, true)}<div class="row" style="margin-top:8px"><button class="btn k" id="qadd">أضف</button></div></div></details></div>
      <div class="b row">
        <select id="fseg"><option value="">كل الفقرات</option>${Object.entries(SEG).map(([k, v]) => `<option value="${k}" ${F.seg === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
        <select id="fsrc"><option value="">كل المصادر</option>${Object.entries(src).map(([k, v]) => `<option value="${k}" ${F.src === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <select id="fst"><option value="">المقبولة والمعلقة</option><option value="pend" ${F.st === 'pend' ? 'selected' : ''}>تنتظر المراجعة</option><option value="ok" ${F.st === 'ok' ? 'selected' : ''}>المقبولة</option><option value="rej" ${F.st === 'rej' ? 'selected' : ''}>المرفوضة</option></select>
        <select id="fn"><option value="">كل الليالي</option><option value="0" ${F.night === '0' ? 'selected' : ''}>بدون ليلة</option>${Array.from({ length: B.nn }, (_, i) => `<option value="${i + 1}" ${F.night === String(i + 1) ? 'selected' : ''}>الليلة ${i + 1}</option>`).join('')}</select>
        <select id="fu"><option value="1">مع اللي انعرضت</option><option value="0" ${F.used === '0' ? 'selected' : ''}>بدون اللي انعرضت</option></select>
        <input type="text" id="ftx" placeholder="بحث" value="${esc(F.txt)}" style="flex:1;min-width:150px"><span class="mut">${L.length} سؤال</span></div>
      <div class="b" id="ql">${L.slice(0, 300).map(qRow).join('') || '<div class="mut">ما فيه</div>'}${L.length > 300 ? '<div class="mut">أول ٣٠٠ بس، ضيّق البحث</div>' : ''}</div></div>`;
    wireForm($('#addf [data-form]'));
    $('#qadd').onclick = () => send({ k: 'qadd', ...readForm($('#addf [data-form]')) });
    [['fseg', 'seg'], ['fsrc', 'src'], ['fst', 'st'], ['fn', 'night'], ['fu', 'used']].forEach(([i, k]) => $('#' + i).onchange = e => { F[k] = e.target.value; bank(); });
    $('#ftx').oninput = e => { F.txt = e.target.value; clearTimeout(bank.h); bank.h = setTimeout(() => { bank(); const x = $('#ftx'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 350); };
  }
  function qRow(q) {
    const nn = BANK.nn;
    return `<div class="q ${q.used ? 'used' : ''} ${q.st === 'pend' ? 'pend' : ''}" data-q="${q.id}"><div><span class="chip ${q.seg}">${esc(SEG[q.seg].n)}</span> ${q.src === 'aud' ? `<span class="chip aud">من ${esc(q.by)}</span>` : q.src === 'host' ? `<span class="chip">من ${esc(q.by)}</span>` : ''} ${q.used ? '<span class="chip">انعرض</span>' : ''} ${q.st === 'rej' ? '<span class="chip">مرفوض</span>' : ''}
      <div class="t">${q.img ? `<img src="/fzimg/${esc(q.img)}" alt=""> ` : ''}${esc(q.q)}</div>${q.op && q.op.length ? `<div class="mut">${q.op.map(esc).join(' / ')}</div>` : ''}<div class="a">${esc(q.a)}${q.alt && q.alt.length ? ` <span class="mut">(${esc(q.alt.join('، '))})</span>` : ''} <span class="mut">· ${num(q.v)}</span></div></div>
      <div class="grid" style="align-content:start;justify-items:end">${q.st === 'pend' ? `<div class="row"><button class="btn sm g" data-qa="ok">قبول</button><button class="btn sm r" data-qa="rej">رفض</button></div>` : q.st === 'rej' ? '<button class="btn sm" data-qa="ok">رجّعه</button>' : `<select data-qn style="width:120px"><option value="0">بدون ليلة</option>${Array.from({ length: nn }, (_, i) => `<option value="${i + 1}" ${q.night === i + 1 ? 'selected' : ''}>الليلة ${i + 1}</option>`).join('')}</select>`}
        <div class="row"><button class="btn sm" data-qa="edit">تعديل</button>${q.used ? '<button class="btn sm" data-qa="unuse">رجّعه جديد</button>' : ''}<button class="btn sm" data-qa="del">حذف</button></div></div></div>`;
  }
  document.addEventListener('change', e => { const s = e.target.closest('[data-qn]'); if (s) send({ k: 'qnight', id: s.closest('[data-q]').dataset.q, night: +s.value }); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qa]'); if (!b) return; const row = b.closest('[data-q]'), id = row.dataset.q, a = b.dataset.qa;
    if (a === 'ok' || a === 'rej') return send({ k: 'qst', id, st: a });
    if (a === 'unuse') return send({ k: 'qunuse', id });
    if (a === 'del') { if (confirm('تحذف السؤال؟')) send({ k: 'qdel', id }); return; }
    if (a === 'edit') { const q = BANK.Q.find(x => x.id === id); row.innerHTML = `<div class="b" style="grid-column:1/-1">${qForm(q, false)}<div class="row" style="margin-top:8px"><button class="btn k" data-qa="save">حفظ</button><button class="btn" data-qa="cancel">إلغاء</button></div></div>`; wireForm(row.querySelector('[data-form]')); return; }
    if (a === 'save') return send({ k: 'qedit', id, ...readForm(row.querySelector('[data-form]')) });
    if (a === 'cancel') return TAB === 'bank' ? bank() : nights();
  });

  // ===== الليالي =====
  let OPEN_N = 0;
  const toRiy = ms => ms ? new Date(ms + 3 * 3600e3).toISOString().slice(0, 16) : '';
  const fromRiy = v => { if (!v) return 0; const [d, t] = v.split('T'), [y, mo, da] = d.split('-').map(Number), [h, mi] = t.split(':').map(Number); return Date.UTC(y, mo - 1, da, h, mi) - 3 * 3600e3; };
  const showAt = ms => ms ? new Date(ms).toLocaleString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  function nights() {
    const B = BANK, N = B.nights, qs = i => B.Q.find(q => q.id === i);
    const per = ls.get('fz-per') || { fz: 4, img: 1, math: 2, tot: 2, bet: 1 };
    let h = `<div class="grid"><div class="b grid"><div class="row"><h2 style="margin-inline-end:auto">الليالي</h2><label class="row">عدد الليالي <input type="number" id="nn" value="${B.nn}" min="1" max="60" style="width:80px"></label></div>
      <div class="row"><b>وزّع الأسئلة اللي بدون ليلة:</b>${Object.entries(SEG).map(([k, v]) => `<label class="row" style="font-weight:500">${v.n}<input type="number" data-per="${k}" value="${per[k] || 0}" min="0" max="20" style="width:62px"></label>`).join('')}
        <label class="row" style="font-weight:500">من<input type="number" id="af" value="1" min="1" style="width:62px"></label><label class="row" style="font-weight:500">لين<input type="number" id="at" value="${B.nn}" min="1" style="width:62px"></label><button class="btn k" id="auto">وزّع</button></div>
      <div class="mut">التوزيع يكمّل كل ليلة لين توصل العدد، وما يحط سؤال كاتبه واحد من متسابقين الليلة.</div></div><div class="nights">`;
    for (let n = 1; n <= B.nn; n++) {
      const x = N[n] || { t: '', cs: [], ord: [] }, c = {}; x.ord.forEach(i => { const q = qs(i); if (q) c[q.seg] = (c[q.seg] || 0) + 1; });
      h += `<div class="nt ${x.done ? 'done' : ''}" data-n="${n}"><h3>الليلة ${n}${x.t ? ' · ' + esc(x.t) : ''}</h3><div class="mut">${x.cs && x.cs.length ? esc(x.cs.join(' ضد ')) : 'المتسابقين بعدين'}${x.done ? ' · انعرضت' : ''}${x.at ? '<br>' + esc(showAt(x.at)) : ''}</div><div class="cnt">${Object.keys(SEG).map(k => c[k] ? `<span class="chip ${k}">${SEG[k].n} ${c[k]}</span>` : '').join('') || '<span class="mut">فاضية</span>'}</div></div>`;
    }
    h += `</div></div>`;
    if (OPEN_N) {
      const x = N[OPEN_N] || { t: '', cs: [], ord: [] };
      h += `<div class="pause" style="font:inherit;align-items:start;overflow:auto;padding:20px" id="nov"><div class="b grid" style="width:min(760px,96vw);color:var(--ink);text-align:start"><div class="row"><h2 style="margin-inline-end:auto">الليلة ${OPEN_N}</h2><button class="btn" id="nclose">سكّر</button></div>
        <div class="row"><label style="flex:1">عنوان<input type="text" id="nt" value="${esc(x.t)}" maxlength="60" placeholder="اختياري"></label><label style="flex:1">المتسابقين <span class="mut">(افصل بفاصلة)</span><input type="text" id="ncs" value="${esc((x.cs || []).join('، '))}"></label><label style="flex:1">وقت البداية <span class="mut">(بتوقيت الرياض، للعداد)</span><input type="datetime-local" id="nat" value="${toRiy(x.at)}"></label><button class="btn k" id="nsave">حفظ</button>${x.done ? '<button class="btn sm" id="nredo">رجّعها ما انعرضت</button>' : ''}</div>
        <div class="grid">${x.ord.map((i, j) => { const q = qs(i); if (!q) return ''; const mine = q.by && (x.cs || []).some(c => norm(c) === norm(q.by)); return `<div class="row" style="border-bottom:1.5px dashed #cfc5b3;padding:4px 0"><b>${j + 1}</b><span class="chip ${q.seg}">${SEG[q.seg].n}</span><span style="flex:1">${esc(q.q)} <b style="color:var(--ok)">${esc(q.a)}</b>${mine ? ' <span class="chip" style="background:#f4d2cc">كاتبه متسابق الليلة!</span>' : ''}</span><button class="btn sm" data-mv="-1" data-id="${i}">فوق</button><button class="btn sm" data-mv="1" data-id="${i}">تحت</button><button class="btn sm" data-rm="${i}">شيل</button></div>`; }).join('') || '<div class="mut">فاضية. حط أسئلة من البنك أو بالتوزيع</div>'}</div></div></div>`;
    }
    $('#root').innerHTML = h;
    $('#nn').onchange = e => send({ k: 'nn', n: +e.target.value });
    document.querySelectorAll('[data-per]').forEach(i => i.onchange = () => { const p = {}; document.querySelectorAll('[data-per]').forEach(x => p[x.dataset.per] = +x.value || 0); ls.set('fz-per', p); });
    $('#auto').onclick = () => { const p = {}; document.querySelectorAll('[data-per]').forEach(x => p[x.dataset.per] = +x.value || 0); ls.set('fz-per', p); send({ k: 'auto', per: p, from: +$('#af').value, to: +$('#at').value }); };
    document.querySelectorAll('.nt').forEach(e => e.onclick = () => { OPEN_N = +e.dataset.n; nights(); });
    if (OPEN_N) {
      $('#nclose').onclick = () => { OPEN_N = 0; nights(); };
      $('#nsave').onclick = () => send({ k: 'night', n: OPEN_N, tt: $('#nt').value, cs: $('#ncs').value.split(/[،,]/), at: fromRiy($('#nat').value) });
      const r = $('#nredo'); if (r) r.onclick = () => send({ k: 'night', n: OPEN_N, redo: 1 });
      document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => send({ k: 'qmove', night: OPEN_N, id: b.dataset.id, dir: +b.dataset.mv }));
      document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => send({ k: 'qnight', id: b.dataset.rm, night: 0 }));
    }
  }

  // ===== البطولة: عدد المتسابقين والأسماء (بعدين)، والجدول ينحسم من السجل أو يدوي =====
  function cup() {
    const B = BANK, br = B.br || { n: 8, names: [] }, T = B.bracket, St = B.standings || [];
    $('#root').innerHTML = `<div class="grid"><div class="b grid"><div class="row"><h2 style="margin-inline-end:auto">جدول البطولة</h2><label class="row">عدد المتسابقين <input type="number" id="cn" min="2" max="16" value="${br.n}" style="width:80px"></label></div>
      <div class="mut">الأسماء اختيارية، والفاضي يطلع «متسابق ١، ٢…». لو العدد ما يمشي (مثلاً ٦)، الأوائل يتأهلون للدور الثاني بدون نزال. والفايز يتحدد لحاله من السجل (آخر حلقة بينهم)، أو تحدده أنت.</div>
      <div class="phs">${Array.from({ length: br.n }, (_, i) => `<label>متسابق ${i + 1}<input type="text" class="cnm" value="${esc((br.names || [])[i] || '')}" maxlength="24"></label>`).join('')}</div>
      <div class="row"><button class="btn k" id="csave">احفظ</button><button class="btn" data-h="show" data-v="br">اعرضه بشاشة العرض</button><button class="btn" data-h="show" data-v="st">اعرض الترتيب</button><button class="btn" data-h="show" data-v="">رجّع الشاشة</button></div></div>
      <div class="b grid">${T.rounds.map(r => `<div><h3>${r.name}</h3>${r.ms.map(m => `<div class="row" style="border-bottom:1.5px dashed #cfc5b3;padding:4px 0"><span style="flex:1">${m.a ? esc(m.a.label) : '<span class="mut">يتأهل مباشرة</span>'} <b>ضد</b> ${m.b ? esc(m.b.label) : '<span class="mut">يتأهل مباشرة</span>'}</span>${m.w ? `<span class="chip" style="background:#dbeed2">الفايز: ${esc(m.w)}</span>` : ''}${!m.bye && m.a && m.b && !m.a.tbd && !m.b.tbd ? `<button class="btn sm" data-bw="${m.id}" data-side="a">فاز ${esc(m.a.label)}</button><button class="btn sm" data-bw="${m.id}" data-side="b">فاز ${esc(m.b.label)}</button><button class="btn sm" data-bw="${m.id}" data-side="">تلقائي</button>` : ''}</div>`).join('')}</div>`).join('')}${T.champ ? `<h3>البطل: ${esc(T.champ)}</h3>` : ''}</div>
      <div class="b grid"><h2>ترتيب الموسم</h2>${St.map((x, i) => `<div class="row" style="justify-content:space-between"><b>${i + 1}. ${esc(x.n)}</b><span class="mut">${x.w} فوز · ${x.p} ليلة · ${num(x.pts)} نقطة</span></div>`).join('')}</div></div>`;
    $('#cn').onchange = () => send({ k: 'br', n: +$('#cn').value });
    $('#csave').onclick = () => send({ k: 'br', n: +$('#cn').value, names: [...document.querySelectorAll('.cnm')].map(x => x.value) });
    document.querySelectorAll('[data-bw]').forEach(b => b.onclick = () => send({ k: 'br', id: b.dataset.bw, side: b.dataset.side }));
  }

  // ===== صورة ملخص الليلة (canvas، تنزل PNG) =====
  const loadImg = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  async function epCard(ep, noPh) {
    await Promise.all(['96px Blaka', '800 60px BalooB', '800 30px Tajawal', '700 24px Tajawal'].map(f => document.fonts.load(f, 'فوازير ترتيب 123')));
    const W = 1280, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.direction = 'rtl';
    const INK = '#2e2a1c', CR = '#f1e7c6', GD = '#f2cf63', GR = '#607a3b';
    x.fillStyle = GR; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(W / 2, -40); const a0 = Math.PI * i / 15, a1 = a0 + Math.PI / 30; x.lineTo(W / 2 + 2000 * Math.cos(a0), -40 + 2000 * Math.sin(a0)); x.lineTo(W / 2 + 2000 * Math.cos(a1), -40 + 2000 * Math.sin(a1)); x.closePath(); x.fillStyle = 'rgba(107,135,67,.55)'; x.fill(); }
    const cols = [GD, CR, '#e98a3b', CR]; x.lineWidth = 2.5; x.strokeStyle = INK; x.beginPath(); x.moveTo(0, 22); x.quadraticCurveTo(W / 2, 44, W, 22); x.stroke();
    for (let i = 0; i * 58 < W; i++) { const px = i * 58 + 4, py = 22 + 22 * Math.sin(Math.PI * (px + 25) / W); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 50, py); x.lineTo(px + 25, py + 34); x.closePath(); x.fillStyle = cols[i % 4]; x.fill(); x.lineWidth = 2; x.stroke(); }
    const star = (sx, sy, r, col) => { x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * .28 : r; x.lineTo(sx + rr * Math.cos(a), sy + rr * Math.sin(a)); } x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); };
    [[90, 120, 16, GD], [1210, 660, 14, CR], [620, 680, 10, GD], [1190, 120, 12, CR], [470, 110, 9, CR]].forEach(a => star(...a));
    const t = [...(ep.cs || [])].sort((a, b) => b.s - a.s), w = t[0] || { n: '', s: 0 }, l = t[1] || { n: '', s: 0 }, tie = !ep.win || ep.win === 'تعادل';
    // الإطار
    const fx = 70, fy = 120, fw = 400, fh = 470; x.fillStyle = CR; x.beginPath(); x.roundRect(fx - 14, fy - 14, fw + 28, fh + 28, 18); x.fill(); x.fillStyle = '#4c6330'; x.fillRect(fx, fy, fw, fh);
    const ph = !noPh && BANK && BANK.ph && BANK.ph[(tie ? '' : w.n).trim()], im = await loadImg(ph ? '/fzimg/' + ph : null);
    if (im) { const k = Math.max(fw / im.width, fh / im.height), iw = im.width * k, ih = im.height * k; x.save(); x.beginPath(); x.rect(fx, fy, fw, fh); x.clip(); x.drawImage(im, fx + (fw - iw) / 2, fy + (fh - ih) / 2, iw, ih); x.restore(); }
    else { x.fillStyle = 'rgba(241,231,198,.55)'; x.font = '800 230px BalooB, Tajawal'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tie ? '=' : (w.n || '؟').charAt(0), fx + fw / 2, fy + fh / 2 + 10); }
    x.save(); x.translate(fx + fw / 2, fy + fh + 8); x.rotate(-.03); x.fillStyle = GD; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.roundRect(-130, -26, 260, 56, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.font = '800 30px BalooB, Tajawal'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tie ? 'نتيجة الليلة' : 'فايز الليلة', 0, 3); x.restore();
    // النص
    const R0 = W - 70; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    const g = x.createLinearGradient(R0 - 520, 0, R0, 0); g.addColorStop(0, GD); g.addColorStop(.5, '#fffbe8'); g.addColorStop(1, GD);
    x.font = '96px Blaka'; x.lineWidth = 6; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText('فوازير ترتيب', R0, 190); x.fillStyle = g; x.fillText('فوازير ترتيب', R0, 190);
    const tag = `الليلة ${ep.night}` + (BANK && BANK.nights && BANK.nights[ep.night] && BANK.nights[ep.night].t ? ' · ' + BANK.nights[ep.night].t : '');
    x.font = '800 30px Tajawal'; const tw = x.measureText(tag).width + 40; x.save(); x.translate(R0 - tw / 2, 238); x.rotate(-.03); x.fillStyle = GD; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.roundRect(-tw / 2, -26, tw, 52, 10); x.fill(); x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tag, 0, 3); x.restore();
    x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    const big = tie ? 'تعادل!' : w.n; let fs = 130; x.font = `800 ${fs}px BalooB, Tajawal`; while (x.measureText(big).width > 640 && fs > 60) { fs -= 6; x.font = `800 ${fs}px BalooB, Tajawal`; }
    x.lineWidth = 8; x.strokeStyle = INK; x.strokeText(big, R0, 420); x.fillStyle = CR; x.fillText(big, R0, 420);
    const pill = (txt, y, bg, fg) => { x.font = '800 34px BalooB, Tajawal'; const pw = x.measureText(txt).width + 44; x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.roundRect(R0 - pw, y - 40, pw, 56, 12); x.fill(); x.stroke(); x.fillStyle = fg; x.fillText(txt, R0 - 22, y); return pw; };
    pill(`${esc0(w.n)}  ${w.s}`, 500, GD, INK); pill(`${esc0(l.n)}  ${l.s}`, 572, CR, INK);
    const d = new Date(ep.end || ep.at).toLocaleDateString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' });
    x.font = '700 24px Tajawal'; x.fillStyle = CR; x.fillText(d, R0, 650);
    const av = ep.by === 'علي' ? await loadImg('/fz/av-ali.webp') : null; if (av) { const h = 120, ww = av.width * h / av.height; x.drawImage(av, 520, H - h - 26, ww, h); }
    return c;
  }
  const esc0 = s => String(s || '');
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-epcard]'); if (!b) return; const ep = (EPS || []).find(x => x.id === b.dataset.epcard); if (!ep) return;
    if (!BANK) send({ k: 'bank' }); toast('يجهز الصورة…'); let c = await epCard(ep), url;
    try { url = c.toDataURL('image/png'); } catch { c = await epCard(ep, true); url = c.toDataURL('image/png'); }
    const ov = document.createElement('div'); ov.className = 'pause'; ov.style.font = 'inherit';
    ov.innerHTML = `<div class="b grid" style="width:min(900px,94vw);color:var(--ink)"><img src="${url}" style="width:100%;border-radius:10px;border:2px solid var(--line)"><div class="row"><a class="btn k" download="fawazeer-night-${ep.night}.png" href="${url}">نزّل الصورة</a><button class="btn" id="cardx">سكّر</button></div></div>`;
    document.body.appendChild(ov); ov.querySelector('#cardx').onclick = () => ov.remove();
  });

  // ===== السجل =====
  const EVN = { start: e => `بدت الحلقة: ${e.cs}`, q: e => `سؤال: ${e.q}`, buzz: e => `${e.n} ضغط (${e.rt}ms)`, wrong: e => `${e.n} غلط`, pts: e => `${e.n} ${e.d > 0 ? '+' : ''}${e.d} (${e.why})`, rev: e => `الجواب: ${e.a} · الجمهور ${e.aud}`, wheel: e => `العجلة لـ${e.n}: ${e.res}`, dbl: e => `${e.n} استخدم الدبل`, dblset: e => `${e.n} معه دبل`, solo: e => `سؤال ١٥٠٠ لـ${e.n}`, wagers: e => `المراهنات: ${e.w}`, pause: e => `توقف: ${e.n}`, back: e => `رجع ${e.n}`, resume: () => 'كمّلت', end: e => `الفايز: ${e.win}`, ops: e => `الخيارات: ${e.ops}`, opsOn: () => 'انكشفت الخيارات', ans: e => `تعدّل الجواب: ${e.from} ← ${e.to}` };
  document.addEventListener('click', e => { const b = e.target.closest('[data-epdel]'); if (!b) return; if (!confirm('تحذف هالحلقة من السجل؟ ما تقدر ترجعها')) return; send({ k: 'epdel', id: b.dataset.epdel }); });
  function logs() {
    const t = x => new Date(x).toLocaleString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' });
    $('#root').innerHTML = `<div class="grid">${(EPS || []).map(ep => `<details class="b"><summary><b>الليلة ${ep.night}</b> · ${t(ep.at)} · ${esc((ep.cs || []).map(c => c.n + ' ' + num(c.s)).join(' / '))} · الفايز: ${esc(ep.win || '')}</summary><div class="row" style="margin:8px 0"><button class="btn k sm" data-epcard="${esc(ep.id)}">صورة ملخص الليلة</button><button class="btn r sm" data-epdel="${esc(ep.id)}">احذف الحلقة</button><span class="mut">أسئلتها ترجع جديدة والليلة ترجع ما انعرضت</span></div>${ep.ev.map(e => `<div class="ev"><span class="mut">${new Date(e.at).toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh' })}</span> ${esc((EVN[e.e] || (() => e.e))(e))}</div>`).join('')}</details>`).join('') || '<div class="b mut">ما فيه حلقات للحين</div>'}</div>`;
  }

  // ===== الإعدادات =====
  const phNames = () => { const B = BANK, S = new Set(B.members || []); Object.values(B.nights || {}).forEach(n => (n.cs || []).forEach(x => S.add(x))); Object.keys(B.ph || {}).forEach(x => S.add(x)); return [...S]; };
  function settings() {
    const B = BANK;
    $('#root').innerHTML = `<div class="grid"><div class="b grid"><h2>الإعدادات</h2>
      <label class="row"><input type="checkbox" id="sbuzz" ${B.buzz ? 'checked' : ''}> زر «عندي الجواب» للمتسابقين <span class="mut">(مطفي = اللي يقولها أول بالديسكورد وأنت تحدد)</span></label>
      <div class="mut">الفوازير لك ولبشرى والمتسابقين بس. المشاهدين يتابعون شاشة العرض بالديسكورد.</div>
      <div class="mut">الرابط: ${esc(location.origin)}/fz</div></div>
      <div class="b grid"><h2>الصور</h2><div class="mut">صورة كل متسابق وصورتك تطلع بشاشة العرض مكان الحرف. الاسم لازم يكون نفس الاسم اللي يدخل فيه.</div>
        <div class="phs">${phNames().map(n => `<div class="ph"><div class="pi">${B.ph[n] ? `<img src="/fzimg/${esc(B.ph[n])}" alt="">` : esc(n.charAt(0))}</div><b>${esc(n)}</b><label class="btn sm">${B.ph[n] ? 'غيّر' : 'ارفع'}<input type="file" accept="image/*" data-phn="${esc(n)}" hidden></label>${B.ph[n] ? `<button class="btn sm" data-phx="${esc(n)}">شيل</button>` : ''}</div>`).join('')}</div>
        <div class="row"><input type="text" id="phnew" placeholder="اسم ثاني (لو مو من التيم)" style="flex:1"><label class="btn sm">ارفع صورته<input type="file" accept="image/*" id="phnewf" hidden></label></div></div>
      <div class="b grid"><h2>إعلان بالديسكورد</h2>${B.dc ? '' : '<div class="err">لازم تحط DISCORD_WEBHOOK بريندر أول</div>'}<textarea id="dct" maxlength="400" placeholder="مثال: الليلة ٧ من فوازير ترتيب: مازن ضد بشرى، الساعة ١٠ بعد التراويح"></textarea><button class="btn k" id="dcs" ${B.dc ? '' : 'disabled'}>أرسل</button></div>
</div>`;
    document.querySelectorAll('[data-phn]').forEach(i => i.onchange = () => { const f = i.files[0]; if (f) upImg(f, id => send({ k: 'photo', n: i.dataset.phn, img: id })); });
    document.querySelectorAll('[data-phx]').forEach(b => b.onclick = () => send({ k: 'photo', n: b.dataset.phx, img: '' }));
    $('#phnewf').onchange = e => { const n = $('#phnew').value.trim(), f = e.target.files[0]; if (!n) return toast('اكتب الاسم أول'); if (f) upImg(f, id => send({ k: 'photo', n, img: id })); };
    $('#sbuzz').onchange = e => send({ k: 'set', buzz: e.target.checked });
    $('#dcs').onclick = () => { if (confirm('ينرسل لروم الديسكورد ويشوفه السيرفر كامل. أكيد؟')) send({ k: 'dc', text: $('#dct').value }); };
  }

  // ===== أرسل فزورة =====
  function sendUI() {
    const segs = Object.entries(SEG).filter(([k]) => k !== 'bet');
    $('#root').innerHTML = `<div class="b grid" style="max-width:640px;margin:auto"><h2>أرسل فزورة</h2><div class="mut">سؤالك يروح للمراجعة، ولو انقبل يطلع بإحدى الليالي (بس مو بليلتك لو كنت متسابق).</div>
      ${qForm({ seg: 'fz', q: '', a: '', alt: [], op: [], img: '' }, false).replace(/<option value="bet"[^>]*>[^<]*<\/option>/, '')}<button class="btn k" id="sgo">أرسل</button></div>`;
    const f = $('[data-form]'); wireForm(f); void segs;
    $('#sgo').onclick = () => send({ k: 'send', ...readForm(f) });
  }

  connect();
})();
