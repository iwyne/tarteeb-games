// وضع البث (حميد): بنر «مباشر» بالرئيسية، غرفة الستريمر فوق الألعاب، شريط تحكم باللوبي، لوحة البث، وشارة «ستريمر».
// الستريمر لازم يكون داخل مكان التيم (عشان التوكن). السيرفر: stream.js
(() => {
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const GN = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g || '';
  const IC = '<svg class="st-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>';
  const EYE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const LV = { list: [], champs: [], ss: ['حميد'], me: null, peek: false };
  const tst = t => { try { toast(t); } catch {} };
  const snd = o => { try { send(o); } catch {} };

  // مين أنا بمكان التيم (من التوكن)
  const who = () => { try { const t = window.teamTok && teamTok(); if (!t) return null; const b = t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))).who || null; } catch { return null; } };
  const amS = () => { const w = who(); return !!w && LV.ss.includes(w); };
  const myLive = () => LV.list.find(x => x.who === who()) || null;

  // شارة ستريمر (app.js يناديها جنب الاسم باللوبي والشات)
  window.stTag = on => on ? `<span class="stbdg" title="ستريمر">${IC}<span>ستريمر</span></span>` : '';

  const av = (x, cls = '') => { const pic = /^https:\/\/cdn\.discordapp\.com\//.test(x.a || '') ? `<img src="${E(x.a)}" alt="" loading="lazy" onerror="this.remove()">` : ''; return `<span class="st-av ${cls}">${pic}<b>${E([...String(x.n || '؟').trim()][0] || '؟')}</b></span>`; };
  const name = () => { const n = $('#name'); return (n && n.value.trim()) || ''; };
  function joinCode(code) {
    if (!code) return tst('الغرفة تتجهز، جرّب بعد شوي');
    if (!name()) { tst('اكتب اسمك أول'); const n = $('#name'); if (n) { n.scrollIntoView({ behavior: 'smooth', block: 'center' }); n.focus(); } return; }
    const c = $('#code'), j = $('#join'); if (c && j) { c.value = code; j.click(); }
  }
  const watch = url => { if (url) window.open(url, '_blank', 'noopener'); else tst('ما حط رابط البث للحين'); };

  // ===== الرئيسية: البنر + غرفة الستريمر فوق الألعاب =====
  function drawHome() {
    const home = $('#home'); if (!home) return;
    const L = LV.list.filter(x => x.alert);
    let ban = $('#stBan');
    if (!L.length) { if (ban) ban.remove(); } else {
      if (!ban) { ban = document.createElement('div'); ban.id = 'stBan'; ban.className = 'st-ban'; home.insertBefore(ban, home.firstChild); }
      ban.classList.toggle('two', L.length > 1);
      ban.innerHTML = L.map(x => `<div class="st-bn">${av(x, 'ring')}<div class="st-bt"><div class="st-chips"><span class="st-live"><i></i>مباشر</span>${x.x2 ? '<span class="st-x2">نقاط مضاعفة</span>' : ''}${x.night ? '<span class="st-nt">سهرة ترتيب · x2</span>' : ''}</div><b>${x.night ? `سهرة ${E(x.n)} · اللعبة ${x.night.i + 1} من ${x.night.n}` : `${E(x.n)} يبث الحين`}</b><small>${x.night && x.night.next ? `الجاية: ${E(GN(x.night.next))}.${x.max > x.nn ? ` فيه ${x.max - x.nn} مقاعد فاضية، ادخل بين الألعاب` : ''}` : x.code ? `يلعبون ${E(GN(x.game))}، ${x.np} من ${x.max} لاعبين بالغرفة` : 'الغرفة تتجهز'}</small></div>
        <div class="st-bb"><button type="button" class="btn yellow" data-j="${E(x.code || '')}">${x.code && x.nn >= x.max ? 'ادخل تفرّج' : x.night ? 'ادخل السهرة' : 'العب معه'}</button><button type="button" class="btn" data-w="${E(x.who)}">شوف البث</button></div></div>`).join('');
    }
    // غرفة الستريمر: أول شي فوق الألعاب
    const top = L[0]; let sl = $('#stSlide');
    if (!top) { if (sl) sl.remove(); } else {
      const ref = $('#dHero') || $('#allGames');
      if (ref) {
        if (!sl) { sl = document.createElement('section'); sl.id = 'stSlide'; sl.className = 'st-slide'; }
        if (sl.nextElementSibling !== ref) ref.before(sl);
        const full = top.code && top.nn >= top.max, left = Math.max(0, top.max - top.nn);
        sl.innerHTML = `<div class="st-sl-tx"><div class="st-chips"><span class="st-live"><i></i>مباشر الحين</span>${top.x2 ? '<span class="st-x2">نقاط مضاعفة</span>' : ''}${top.tour ? '<span class="st-x2">بطولة إقصائية</span>' : ''}${top.night ? `<span class="st-nt">سهرة ترتيب · اللعبة ${top.night.i + 1} من ${top.night.n}</span>` : ''}</div>
          <h2>غرفة ${E(top.n)}</h2><p>${top.code ? `يلعبون ${E(GN(top.game))}، ${full ? 'الغرفة مليانة' : `باقي ${left} ${left === 1 ? 'مكان' : 'أماكن'}`}` : 'الغرفة تتجهز'}</p>
          <div class="st-sl-b"><button type="button" class="btn yellow big" data-j="${E(top.code || '')}">${full ? 'ادخل تفرّج' : 'العب مع ' + E(top.n)}</button><button type="button" class="btn" data-w="${E(top.who)}">شوف البث</button></div></div>
          <div class="st-sl-av">${av(top, 'ring big')}${stTag(true)}</div>`;
      }
    }
    document.querySelectorAll('#stBan [data-j], #stSlide [data-j]').forEach(b => b.onclick = () => joinCode(b.dataset.j));
    document.querySelectorAll('#stBan [data-w], #stSlide [data-w]').forEach(b => b.onclick = () => { const x = LV.list.find(y => y.who === b.dataset.w); watch(x && x.url); });
  }

  // ===== زر «ابدأ البث» بقايمة المزيد (للستريمر بس) =====
  function addTile() {
    if (!amS()) { const t = $('#stTile'); if (t) t.remove(); return; }
    if ($('#stTile')) { $('#stTile').classList.toggle('on', !!myLive()); return; }
    const b = document.createElement('button'); b.type = 'button'; b.id = 'stTile'; b.onclick = () => panel();
    const g = $('.dk-grid');
    if (g) { b.className = 'dk-tile st-tile'; b.innerHTML = `${IC}<span>${myLive() ? 'لوحة البث' : 'ابدأ البث'}</span>`; g.appendChild(b); }
    else { const hb = $('.hb'); if (!hb) return; b.className = 'btn sm st-hbtn'; b.innerHTML = `${IC} البث`; hb.prepend(b); }
  }

  // ===== لوحة البث =====
  let pov = null;
  function panel() {
    if (!amS()) return tst('ادخل مكان التيم أول');
    if (pov) pov.remove();
    pov = document.createElement('div'); pov.className = 'overlay st-pov'; document.body.appendChild(pov);
    pov.onclick = e => { if (e.target === pov || e.target.closest('[data-x]')) { pov.remove(); pov = null; } };
    pov.innerHTML = '<div class="box st-panel"><p class="st-muted">لحظة…</p></div>';
    snd({ t: 'live', op: 'cfg', teamTok: teamTok() });
  }
  function panelDraw() {
    if (!pov) return; const m = LV.me || {}, on = !!m.on;
    const sw = (k, t, d) => `<label class="st-sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-k="${k}"${m[k] ? ' checked' : ''}><i aria-hidden="true"></i></label>`;
    const x = myLive(), mins = x ? Math.max(1, Math.round((Date.now() - x.since) / 60000)) : 0;
    pov.querySelector('.st-panel').innerHTML = `<button type="button" class="st-x" data-x aria-label="إغلاق">✕</button>
      <div class="st-ph"><h3>لوحة البث</h3>${on ? `<span class="st-live"><i></i>شغّال من ${mins} دقيقة</span>` : ''}</div>
      <label class="st-url">رابط البث<input id="stUrl" dir="ltr" inputmode="url" placeholder="tiktok.com/@name/live" value="${E(m.url || '')}"></label>
      ${sw('hide', 'اخفي الكود والباركود', 'ما يبان بالشاشة، والرابط ينسخ عادي')}
      ${sw('big', 'خط كبير', 'الأسماء والكود أكبر عشان تبان بالبث')}
      ${sw('x2', 'نقاط مضاعفة', 'ضعف النقاط للي يلعبون معك بس')}
      ${sw('alert', 'نبّه الموقع', 'يطلع البنر وغرفتك فوق الألعاب للكل')}
      <div class="st-pb">${on ? '<button type="button" class="btn red big" id="stStop">وقّف البث</button><button type="button" class="btn big" id="stRoom">ادخل غرفتي</button>' : '<button type="button" class="btn red big" id="stGo">ابدأ البث</button>'}</div>
      <small class="st-muted">${on ? 'البطولة الإقصائية تشغلها من إعدادات اللوبي، والبطل ياخذ 50 نقطة بث.' : 'يفتح لك غرفة (أو يستخدم غرفتك الحين) ويطلع البنر للكل.'}</small>`;
    const P = pov.querySelector('.st-panel');
    P.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { m[i.dataset.k] = i.checked; snd({ t: 'live', op: 'set', k: i.dataset.k, v: i.checked, teamTok: teamTok() }); });
    const u = P.querySelector('#stUrl'); u.onchange = () => snd({ t: 'live', op: 'set', k: 'url', v: u.value, teamTok: teamTok() });
    const go = P.querySelector('#stGo'); if (go) go.onclick = () => {
      const nm = name() || who(); if (!nm) return tst('اكتب اسمك أول');
      snd({ t: 'live', op: 'start', url: u.value, name: nm, av: typeof myAv === 'string' ? myAv : '', dev: typeof DEV !== 'undefined' ? DEV : '', game: typeof SEL !== 'undefined' ? SEL : 'uno', teamTok: teamTok(), dtok: typeof DC !== 'undefined' && DC ? DC.tok : undefined });
      pov.remove(); pov = null;
    };
    const st = P.querySelector('#stStop'); if (st) st.onclick = () => { if (confirm('توقف البث؟')) { snd({ t: 'live', op: 'stop', teamTok: teamTok() }); pov.remove(); pov = null; } };
    const rm = P.querySelector('#stRoom'); if (rm) rm.onclick = () => {
      pov.remove(); pov = null; const x2 = myLive();
      if (typeof S !== 'undefined' && S && x2 && S.code === x2.code) return;
      if (x2 && x2.code) return joinCode(x2.code);
      snd({ t: 'create', name: name() || who(), game: typeof SEL !== 'undefined' ? SEL : 'uno', av: typeof myAv === 'string' ? myAv : '', dev: typeof DEV !== 'undefined' ? DEV : '', teamTok: teamTok(), dtok: typeof DC !== 'undefined' && DC ? DC.tok : undefined, live: 1 });
    };
  }

  // ===== داخل الغرفة =====
  let peekT = 0;
  window.streamState = s => {
    const L = s && s.live, B = document.body;
    B.classList.toggle('st-on', !!L); B.classList.toggle('st-big', !!(L && L.big)); B.classList.toggle('st-hide', !!(L && L.hide && !LV.peek));
    let bar = $('#stBar'); const lb = $('#lbanner');
    if (!L || !lb) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'stBar'; bar.className = 'st-bar'; lb.after(bar); }
    const key = JSON.stringify([L.me, L.hide, L.big, L.x2, L.n, LV.peek, s.phase, !!s.night]); if (bar.dataset.k === key) return; bar.dataset.k = key;
    if (L.me) {
      const sw = (k, t) => `<label class="st-mini"><span>${t}</span><input type="checkbox" data-k="${k}"${L[k] ? ' checked' : ''}><i aria-hidden="true"></i></label>`;
      bar.innerHTML = `<b class="st-bh">${IC}تحكم البث</b><span class="st-sp"></span>${L.hide ? `<button type="button" class="st-eye" id="stPeek" aria-label="اظهر الكود لي 5 ثواني">${EYE}<span>${LV.peek ? 'ظاهر لك' : 'اظهر الكود'}</span></button>` : ''}${sw('hide', 'اخفي الكود')}${sw('x2', 'نقاط مضاعفة')}${sw('big', 'خط كبير')}${s && s.phase === 'lobby' && !s.night && window.nightSetup ? '<button type="button" class="btn sm yellow" id="stNight">سهرة بث</button>' : ''}`;
      const sn = bar.querySelector('#stNight'); if (sn) sn.onclick = () => nightSetup();
      bar.querySelectorAll('[data-k]').forEach(i => i.onchange = () => snd({ t: 'live', op: 'set', k: i.dataset.k, v: i.checked, teamTok: teamTok() }));
      const pk = bar.querySelector('#stPeek'); if (pk) pk.onclick = () => { LV.peek = true; clearTimeout(peekT); window.streamState(S); peekT = setTimeout(() => { LV.peek = false; if (typeof S !== 'undefined' && S) window.streamState(S); }, 5000); };
    } else {
      bar.innerHTML = `<b class="st-bh">${IC}أنت بغرفة ${E(L.n)}، البث مباشر</b><span class="st-sp"></span>${L.x2 ? '<span class="st-x2">نقاط مضاعفة</span>' : ''}${L.url ? '<button type="button" class="btn sm" id="stWatch">شوف البث</button>' : ''}`;
      const w = bar.querySelector('#stWatch'); if (w) w.onclick = () => watch(L.url);
    }
  };
  // الباركود مقفل وقت الإخفاء
  document.addEventListener('click', e => { if (document.body.classList.contains('st-hide') && e.target.closest('#qrBtn')) { e.stopImmediatePropagation(); e.preventDefault(); tst('الباركود مقفل وقت البث، انسخ الرابط وارسله بالخاص'); } }, true);

  // ===== من السيرفر =====
  window.liveNet = m => {
    if (m.t === 'live') {
      if (m.list) LV.list = m.list; if (m.me) LV.me = m.me;
      if (m.started) tst('بدأ البث، البنر طلع للكل');
      drawHome(); addTile(); panelDraw(); const t = $('#stTile span'); if (t) t.textContent = myLive() ? 'لوحة البث' : 'ابدأ البث';
    } else if (m.t === 'livechamp') { tst(m.kind === 'night' ? `${m.n} بطل سهرة البث مع ${m.by}!` : `${m.n} بطل بطولة البث مع ${m.by}!`); try { sfx('win'); } catch {} }
  };
  function load() { fetch('/api/live').then(r => r.json()).then(d => { LV.list = d.list || []; LV.champs = d.champs || []; if (Array.isArray(d.ss) && d.ss.length) LV.ss = d.ss; drawHome(); addTile(); }).catch(() => {}); }
  const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();
  ready(() => { load(); setTimeout(drawHome, 2500); setTimeout(addTile, 1500); setTimeout(addTile, 4000); setInterval(() => { if (!document.hidden) load(); }, 30000); });
})();
