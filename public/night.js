// ===== سهرة ترتيب (الواجهة) =====
// المضيف باللوبي: «جهّز سهرة» ← يختار 3 إلى 5 ألعاب بالترتيب ← «ابدأ السهرة».
// بين الألعاب: لوحة النقاط (S.night.st === 'board')، وآخر شي شاشة بطل السهرة (st === 'done').
// السيرفر: night.js. الأرقام هنا إنجليزية.
(() => {
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GN = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
  const snd = o => { try { send(o); } catch {} };
  const tst = t => { try { toast(t); } catch {} };
  // كم دقيقة تقريباً كل لعبة (للتقدير بس)
  const MIN = { bomb: 5, flags: 4, mafia: 10, chairs: 3, hide: 6, tartayb: 4, baloot: 15, zombie: 8, uno: 8, flip: 8, ludo: 15, chess: 10, sus: 10, haunt: 10, jackaroo: 15, rich: 15, deal: 12, qfl: 10, typing: 2, bingo: 6, elim: 5, emo: 4, wrd: 2, rxg: 4, jwb: 5, fib: 6, feud: 6, auction: 8, codes: 8, hive: 6, liars: 5, outside: 6, draw: 8, phone: 8, mimic: 6, bwb: 6, redlight: 3, boxing: 3, brawl: 4, cars: 4 };
  const mins = g => MIN[g] || 5;
  const TINT = ['#ffe0de', '#dfe9ff', '#e8ddff', '#fff1c2', '#d9f7e5'];
  const AVC = ['#1f8f52', '#e8362d', '#2f6fe0', '#c9962f', '#6b2fe0', '#0f8b8d', '#c2185b', '#6b5634'];
  const avc = s => AVC[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];
  const first = n => [...String(n || '؟').trim()][0] || '؟';
  const amHost = () => { if (typeof S === 'undefined' || !S) return false; const h = S.players.find(p => p.h); return !!h && h.id === S.me && !S.spec; };
  let LIM = null; const lim = () => LIM || (LIM = fetch('/api/glim').then(r => r.json()).catch(() => ({})));

  // ===== كرت السهرة باللوبي =====
  function lobbyCard() {
    const lob = $('#lobby'); if (!lob || typeof S === 'undefined' || !S) return;
    let c = $('#ntCard'); const N = S.night, host = amHost();
    const show = S.phase === 'lobby' && (N ? N.st !== 'done' : host && !(S.tour && S.opts && S.opts.tour));
    if (!show) { if (c) c.remove(); syncStart(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'ntCard'; c.className = 'nt-card'; const ref = $('#tourBox') || $('#plist'); ref.after(c); }
    if (!N) {
      c.className = 'nt-card';
      c.innerHTML = `<div class="nt-tx"><b>سهرة ترتيب</b><small>اختار 3 إلى 5 ألعاب ورا بعض، النقاط تتجمع، وآخر الليل يطلع بطل السهرة</small></div><button type="button" class="nt-go" id="ntSet">جهّز سهرة</button>`;
      $('#ntSet').onclick = () => setup();
    } else {
      const cur = N.st === 'ready' ? -1 : N.i;
      c.className = 'nt-card on';
      c.innerHTML = `<div class="nt-tx"><b>${N.st === 'ready' ? 'السهرة جاهزة' : `السهرة: اللعبة ${N.i + 1} من ${N.list.length}`}</b><small>${N.st === 'ready' ? (host ? 'اضغط «ابدأ السهرة» تحت' : 'ننتظر المضيف يبدأ السهرة') : N.st === 'wait' ? 'نحتاج لاعبين أكثر لهاللعبة، أول ما يكتمل العدد المضيف يبدأ' : 'كمّلوا اللعبة'}</small>
        <div class="nt-chips">${N.list.map((g, i) => `<span class="${i < cur ? 'done' : i === cur ? 'cur' : ''}">${E(GN(g))}${i === N.list.length - 1 && N.x2 ? ' x2' : ''}</span>`).join('')}</div></div>
        ${host ? `<div class="nt-acts">${N.st === 'ready' ? '<button type="button" class="btn sm" id="ntEdit">عدّل</button>' : ''}<button type="button" class="btn sm" id="ntCancel">ألغِ السهرة</button></div>` : ''}`;
      const ed = $('#ntEdit'); if (ed) ed.onclick = () => setup(N.list, N.x2);
      const cn = $('#ntCancel'); if (cn) cn.onclick = () => { if (confirm('تلغي السهرة؟ النقاط اللي تجمعت تروح')) snd({ t: 'night', op: 'cancel' }); };
    }
    syncStart();
  }
  // زر البدء يصير «ابدأ السهرة» لما السهرة جاهزة
  function syncStart() {
    const b = $('#start'); if (!b || typeof S === 'undefined' || !S) return;
    const N = S.night;
    if (N && N.st === 'ready') { const t = N.list.reduce((a, g) => a + mins(g), 0); b.textContent = `ابدأ السهرة · ${t} دقيقة`; b.dataset.nt = 1; b.disabled = false; }
    else if (b.dataset.nt) { delete b.dataset.nt; if (!b.dataset.tour) b.textContent = 'ابدأ اللعبة ▶'; }
  }

  // ===== تجهيز السهرة =====
  // قوالب جاهزة (اللي ما ينفع لعددكم ينشال منها)
  const READY = [
    { n: 'سهرة سريعة', d: '3 ألعاب', list: ['bomb', 'flags', 'chairs'] },
    { n: 'سهرة الذكاء', d: '4 ألعاب', list: ['hive', 'flags', 'auction', 'fib'] },
    { n: 'سهرة الفوضى', d: '5 ألعاب', list: ['chairs', 'bomb', 'uno', 'sus', 'outside'] },
    { n: 'سهرة البث', d: 'تمشي حلو مع الجمهور', list: ['bomb', 'chairs', 'redlight', 'flags'], v: 1 }
  ];
  const api = (path, o) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: typeof DEV !== 'undefined' ? DEV : '', dtok: typeof DC !== 'undefined' && DC ? DC.tok : undefined, ...o }) }).then(r => r.json()).catch(() => ({ err: 'ما ضبط' }));
  window.ntApi = api;
  const pad = n => String(n).padStart(2, '0');
  // home = true: من الرئيسية (موعد بس، بدون غرفة)
  async function setup(pre, x2pre, home) {
    const L = await lim(), n = (!home && S && S.players.length) || 1;
    const all = Object.keys(typeof GNAME !== 'undefined' ? GNAME : {}).filter(g => g !== 'art' && L[g] && n <= L[g][1]);
    let pick = (pre || []).filter(g => all.includes(g)), x2 = x2pre !== false, when = home ? 'later' : 'now', day = 0, tm = '21:00', invs = new Set(), saving = false;
    let MY = (await api('/api/night', { op: 'list' })).list || [], FR = null;
    const id = home ? 'ntSched' : 'ntSetup'; const old = $('#' + id); if (old) old.remove();
    const ov = document.createElement('div'); ov.className = 'nt-ov'; ov.id = id;
    const atMs = () => { if (when === 'hour') return Date.now() + 3600e3; const [h, m] = tm.split(':').map(Number), d = new Date(); d.setDate(d.getDate() + day); d.setHours(h || 0, m || 0, 0, 0); return d.getTime(); };
    const draw = () => {
      const tot = pick.reduce((a, g) => a + mins(g), 0), later = when !== 'now';
      const fit = t => t.list.filter(g => all.includes(g));
      ov.innerHTML = `<div class="nt-box nt-setup"><button type="button" class="nt-x" data-x aria-label="إغلاق">✕</button>
        <div class="nt-hd"><div><small>سهرة ترتيب</small><h2>${home ? 'حدد موعد سهرة' : 'جهّز السهرة'}</h2></div><p>اختر قالب أو اضغط على الألعاب، الرقم هو ترتيبها</p></div>
        <div class="nt-tpl"><b>قوالب جاهزة</b><div class="nt-tpls">${READY.map((t, i) => { const f = fit(t); return `<button type="button" data-rt="${i}" class="${t.v ? 'v' : ''}"${f.length < 3 ? ' disabled' : ''}><b>${E(t.n)}</b><small>${E(t.d)} · ${f.reduce((a, g) => a + mins(g), 0)} دقيقة</small><span>${f.map(g => E(GN(g))).join(' · ')}</span></button>`; }).join('')}</div>
          <b>قوالبي</b><div class="nt-my">${MY.map((t, i) => `<span class="nt-mt"><button type="button" data-mt="${i}">${E(t.n)} · ${t.list.length}</button><button type="button" class="nt-mx" data-mx="${i}" aria-label="احذف ${E(t.n)}">✕</button></span>`).join('')}${saving ? `<span class="nt-sv"><input id="ntTn" maxlength="24" placeholder="اسم القالب" aria-label="اسم القالب"><button type="button" class="btn sm yellow" id="ntTs">احفظ</button></span>` : `<button type="button" class="nt-add" id="ntTa"${pick.length < 3 ? ' disabled' : ''}>+ احفظ الحالية</button>`}</div></div>
        <div class="nt-cols"><div class="nt-grid">${all.map(g => { const i = pick.indexOf(g), low = L[g] && n < L[g][0]; return `<button type="button" data-g="${g}" class="${i > -1 ? 'on' : ''}" style="${i > -1 ? `background:${TINT[i % 5]}` : ''}">${i > -1 ? `<span class="nt-n">${i + 1}</span>` : ''}<b>${E(GN(g))}</b><small>${mins(g)} دقايق${low && !home ? ` · تحتاج ${L[g][0]}` : ''}</small></button>`; }).join('')}</div>
        <div class="nt-side"><b class="nt-st">ترتيب السهرة ${pick.length} ${pick.length > 2 ? 'ألعاب' : pick.length === 1 ? 'لعبة' : 'ألعاب'}</b>
          <div class="nt-ord">${pick.length ? pick.map((g, i) => `<div><span>${i + 1}</span><b>${E(GN(g))}</b><small>${mins(g)} د</small><button type="button" data-rm="${g}" aria-label="شيل">✕</button></div>`).join('') : '<p class="nt-empty">ما اخترت ولا لعبة</p>'}</div>
          <div class="nt-row"><span>نقاط المراكز</span><span dir="ltr">10 · 7 · 5 · 3 · 1</span></div>
          <label class="nt-chk"><input type="checkbox" id="ntX2"${x2 ? ' checked' : ''}> آخر لعبة نقاطها x2</label>
          <b class="nt-st">متى؟</b>
          <div class="nt-when">${home ? '' : `<button type="button" data-w="now" class="${when === 'now' ? 'on' : ''}">الحين</button>`}<button type="button" data-w="hour" class="${when === 'hour' ? 'on' : ''}">بعد ساعة</button><button type="button" data-w="later" class="${when === 'later' ? 'on' : ''}">وقت ثاني</button></div>
          ${when === 'later' ? `<div class="nt-at"><select id="ntDay" aria-label="اليوم"><option value="0"${day === 0 ? ' selected' : ''}>الليلة</option><option value="1"${day === 1 ? ' selected' : ''}>بكرا</option></select><input type="time" id="ntTm" value="${tm}" aria-label="الساعة"></div>` : ''}
          ${later ? `<b class="nt-st">اعزم ربعك</b><div class="nt-inv">${FR === null ? '<small class="nt-empty">نحمّل ربعك…</small>' : FR.length ? FR.map(f => `<label><input type="checkbox" data-f="${E(f.pid)}"${invs.has(f.pid) ? ' checked' : ''}><span class="nt-av" style="background:${avc(f.n)}">${E(first(f.n))}</span>${E(f.n)}</label>`).join('') : '<small class="nt-empty">ما عندك ربع ضايفينك للحين</small>'}</div>` : ''}
          <button type="button" class="nt-start" id="ntOk"${pick.length < 3 ? ' disabled' : ''}>${pick.length < 3 ? `اختر ${3 - pick.length} ${3 - pick.length === 1 ? 'لعبة' : 'ألعاب'} بعد` : later ? 'ثبّت الموعد وأرسل العزايم' : `جهّز السهرة · ${tot} دقيقة`}</button></div></div></div>`;
      const q = s => ov.querySelector(s), qa = s => ov.querySelectorAll(s);
      q('[data-x]').onclick = () => ov.remove();
      qa('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, i = pick.indexOf(g); if (i > -1) pick.splice(i, 1); else if (pick.length < 5) pick.push(g); else return tst('أكثر شي 5 ألعاب'); draw(); });
      qa('[data-rm]').forEach(b => b.onclick = () => { pick = pick.filter(g => g !== b.dataset.rm); draw(); });
      qa('[data-rt]').forEach(b => b.onclick = () => { pick = fit(READY[+b.dataset.rt]).slice(0, 5); draw(); });
      qa('[data-mt]').forEach(b => b.onclick = () => { const t = MY[+b.dataset.mt]; pick = fit(t).slice(0, 5); x2 = t.x2 !== false; draw(); });
      qa('[data-mx]').forEach(b => b.onclick = async () => { const t = MY[+b.dataset.mx]; if (!confirm(`تحذف قالب «${t.n}»؟`)) return; MY = (await api('/api/night', { op: 'del', n: t.n })).list || []; draw(); });
      const ta = q('#ntTa'); if (ta) ta.onclick = () => { saving = true; draw(); const i = q('#ntTn'); if (i) i.focus(); };
      const ts = q('#ntTs'); if (ts) ts.onclick = async () => { const nm = q('#ntTn').value.trim(); if (!nm) return tst('اكتب اسم القالب'); const r = await api('/api/night', { op: 'save', n: nm, list: pick, x2 }); if (r.err) return tst(r.err); MY = r.list; saving = false; tst('انحفظ القالب'); draw(); };
      q('#ntX2').onchange = e => { x2 = e.target.checked; };
      qa('[data-w]').forEach(b => b.onclick = () => { when = b.dataset.w; if (when !== 'now' && FR === null) loadFr(); draw(); });
      const dd = q('#ntDay'); if (dd) dd.onchange = e => { day = +e.target.value; };
      const tt = q('#ntTm'); if (tt) tt.onchange = e => { tm = e.target.value || tm; };
      qa('[data-f]').forEach(c => c.onchange = () => { if (c.checked) { if (invs.size >= 12) { c.checked = false; return tst('أكثر شي 12'); } invs.add(c.dataset.f); } else invs.delete(c.dataset.f); });
      q('#ntOk').onclick = async () => {
        if (pick.length < 3) return;
        if (when === 'now') { snd({ t: 'night', op: 'set', list: pick, x2 }); ov.remove(); return; }
        const r = await api('/api/sched', { op: 'make', at: atMs(), list: pick, x2, pids: [...invs] });
        if (r.err) return tst(r.err);
        tst('انثبت الموعد ووصلت العزايم'); ov.remove(); homeLoad();
      };
    };
    const loadFr = async () => { const r = await api('/api/friends', { op: 'list' }); FR = (r.list || []).filter(f => f.mut); if (ov.isConnected) draw(); };
    if (home) loadFr();
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    draw(); document.body.appendChild(ov);
  }
  window.nightSetup = setup;

  // ===== لوحة النقاط بين الألعاب =====
  let tickT = null;
  function board() {
    const N = S.night; let ov = $('#ntBoard');
    if (!N || N.st !== 'board' || S.phase !== 'over') { if (ov) ov.remove(); clearInterval(tickT); tickT = null; return; }
    if (!ov) { ov = document.createElement('div'); ov.id = 'ntBoard'; ov.className = 'nt-ov nttop'; document.body.appendChild(ov); }
    const last = N.res[N.res.length - 1] || { add: {} }, nextG = N.list[N.i + 1], host = amHost(), end = Date.now() + N.left;
    const key = JSON.stringify([N.i, N.rows, host, Math.round(N.left / 1000) > 20]); if (ov.dataset.k === key) return; ov.dataset.k = key;
    ov.innerHTML = `<div class="nt-box nt-board"><div class="nt-hd"><div><small>سهرة ترتيب · خلصت اللعبة ${N.i + 1} من ${N.list.length}</small><h2>ترتيب السهرة لين الحين</h2></div>
      <div class="nt-chips">${N.list.map((g, i) => `<span class="${i <= N.i ? 'done' : i === N.i + 1 ? 'cur' : ''}">${E(GN(g))}${i === N.list.length - 1 && N.x2 ? ' x2' : ''}</span>`).join('')}</div></div>
      <div class="nt-tbl"><div class="nt-th"><span>#</span><span></span><span>اللاعب</span><span>هاللعبة</span><span>المجموع</span></div>
      ${N.rows.map((x, i) => `<div class="nt-tr${i === 0 ? ' gold' : ''}${typeof S !== 'undefined' && x.id === S.me ? ' me' : ''}"><b class="nt-rk">${i + 1}</b><span class="nt-av" style="background:${avc(x.n)}">${E(first(x.n))}</span><b class="nt-nm">${E(x.n)}</b><span class="nt-add" dir="ltr">+${last.add[x.id] || 0}</span><b class="nt-tot" dir="ltr">${x.pts}</b></div>`).join('')}</div>
      <div class="nt-next"><div class="nt-cd" dir="ltr" id="ntCd">${Math.ceil(N.left / 1000)}</div><div class="nt-nx"><small>اللعبة الجاية تبدأ بعد <span id="ntCd2">${Math.ceil(N.left / 1000)}</span> ثانية</small><b>${E(GN(nextG))}${N.i + 1 === N.list.length - 1 && N.x2 ? ' x2' : ''}</b></div>
        ${host ? '<button type="button" class="nt-b2" id="ntPause">استراحة دقيقة</button><button type="button" class="nt-b1" id="ntNow">ابدأ الحين</button>' : ''}</div>
      <small class="nt-foot">بالتعادل يتقدم اللي فاز بألعاب أكثر في السهرة.${host ? '' : ' المضيف بس يقدر يوقف أو يبدأ.'}</small></div>`;
    const p = $('#ntPause'); if (p) p.onclick = () => snd({ t: 'night', op: 'pause' });
    const nw = $('#ntNow'); if (nw) nw.onclick = () => snd({ t: 'night', op: 'now' });
    clearInterval(tickT); tickT = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); const a = $('#ntCd'), b = $('#ntCd2'); if (a) a.textContent = s; if (b) b.textContent = s; }, 250);
  }

  // ===== بطل السهرة =====
  const CROWN = '<svg width="84" height="60" viewBox="0 0 84 60" aria-hidden="true"><path d="M6 52 L12 12 L28 30 L42 4 L56 30 L72 12 L78 52 Z" fill="#ffc928" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>';
  const MOON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16130f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  let champSeen = null, champGone = null;
  function champ() {
    const N = S.night; let ov = $('#ntChamp');
    if (!N || N.st !== 'done' || !N.champ || S.phase !== 'over') { if (ov) ov.remove(); return; }
    const key = N.champ.id + N.champ.pts + amHost(); if (champGone === key || (ov && ov.dataset.k === key)) return;
    if (!ov) { ov = document.createElement('div'); ov.id = 'ntChamp'; ov.className = 'nt-ov nttop'; document.body.appendChild(ov); }
    ov.dataset.k = key;
    const c = N.champ, R = N.rows, pod = [R[1], R[0], R[2]], host = amHost();
    ov.innerHTML = `<div class="nt-box nt-champ"><div class="nt-cl"><small>سهرة ترتيب خلصت · ${N.list.length} ألعاب · ${c.mins} دقيقة</small>${CROWN}
        <div class="nt-cav" style="background:${avc(c.n)}">${E(first(c.n))}</div><h2>${E(c.n)}</h2><b class="nt-cpts">بطل السهرة · <span dir="ltr">${c.pts}</span> نقطة</b>
        ${c.prize ? `<div class="nt-prize"><span>${MOON}</span><div><b>شارة: بطل السهرة</b><small>تطلع جنب الاسم لمدة 7 أيام + 100 نقطة</small></div></div>` : '<small class="nt-np">الجايزة تنحسب لما يلعب 2 أو أكثر (مو بوتات)</small>'}</div>
      <div class="nt-cr"><div class="nt-pod">${pod.map((x, j) => x ? `<div class="p${j}"><span class="nt-av" style="background:${avc(x.n)}">${E(first(x.n))}</span><b>${E(x.n)}</b><div class="nt-step"><b dir="ltr">${R.indexOf(x) + 1}</b><small dir="ltr">${x.pts} pts</small></div></div>` : '<div></div>').join('')}</div>
        <div class="nt-wins"><b>مين فاز بكل لعبة</b>${N.res.map(x => `<div><span>${E(GN(x.g))}${x.x2 ? ' x2' : ''}</span><span>${E(x.w.join('، ') || 'محد')}</span></div>`).join('')}</div>
        <div class="nt-cb">${host ? '<button type="button" class="nt-b1" id="ntAgain">سهرة ثانية</button>' : ''}${host ? '<button type="button" class="nt-b2" id="ntSave">احفظ كقالب</button>' : ''}<button type="button" class="nt-b2" id="ntBack">${host ? 'رجوع للوبي' : 'تمام'}</button></div></div></div>`;
    const a = $('#ntAgain'); if (a) a.onclick = () => snd({ t: 'night', op: 'again' });
    const sv = $('#ntSave'); if (sv) sv.onclick = () => { sv.outerHTML = `<span class="nt-sv"><input id="ntTn" maxlength="24" placeholder="اسم القالب" aria-label="اسم القالب"><button type="button" class="btn sm yellow" id="ntTs">احفظ</button></span>`; const i = $('#ntTn'); i.focus(); $('#ntTs').onclick = async () => { const nm = i.value.trim(); if (!nm) return tst('اكتب اسم القالب'); const r = await api('/api/night', { op: 'save', n: nm, list: N.list, x2: N.x2 }); if (r.err) return tst(r.err); tst('انحفظ القالب، تلقاه بتجهيز السهرة'); i.parentNode.innerHTML = '<small class="nt-np">انحفظ القالب</small>'; }; };
    $('#ntBack').onclick = () => { if (host) snd({ t: 'again' }); else { ov.remove(); champGone = key; } };
    if (champSeen !== key) { champSeen = key; try { sfx('win'); } catch {} }
  }

  // ===== سوّها مرة ثانية (من سجل السهرات) وفتح غرفة الموعد =====
  let PEND = null;
  window.nightAgain = (list, x2) => {
    if (typeof S !== 'undefined' && S && S.code && amHost() && S.phase === 'lobby' && !S.night) return setup(list, x2);
    PEND = { list, x2, at: Date.now() };
    if (typeof newRoomGame === 'function') newRoomGame(list[0]);
  };

  // ===== مواعيد السهرات بالرئيسية =====
  let HS = [], cdT = null;
  const tmS = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dayW = t => { const d = new Date(t), n = new Date(); const a = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), b = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); return b === a ? 'الليلة' : b - a === 864e5 ? 'بكرا' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const mmss = ms => { const x = Math.max(0, Math.round(ms / 1000)); return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };
  async function homeLoad() { if (typeof IN_DISCORD !== 'undefined' && IN_DISCORD) return; const r = await api('/api/sched', { op: 'list' }); HS = r.list || []; homeDraw(); }
  window.ntHomeLoad = homeLoad;
  function cardH(c) {
    const left = c.at - Date.now(), soon = left <= 10 * 60e3, started = left <= 0;
    const acts = c.mine
      ? `${soon && !c.code ? '<button type="button" class="btn sm yellow" data-open="' + c.id + '">افتح الغرفة</button>' : ''}${c.code ? '<button type="button" class="btn sm yellow" data-go="' + c.code + '">ارجع للغرفة</button>' : ''}<button type="button" class="btn sm" data-cx="${c.id}">ألغِ الموعد</button>`
      : c.code && soon ? `<button type="button" class="btn sm yellow" data-go="${c.code}">ادخل الغرفة</button>`
      : [['y', 'جاي'], ['m', 'يمكن'], ['n', 'ما أقدر']].map(([a, t]) => `<button type="button" class="btn sm${c.me === a ? (a === 'y' ? ' green' : ' on') : ''}" data-rs="${a}" data-id="${c.id}">${t}</button>`).join('');
    return `<div class="nt-hc${soon ? ' soon' : ''}${c.pub ? ' pub' : ''}">
      <div class="nt-hh"><span class="nt-av" style="background:${avc(c.hn)}">${E(first(c.hn))}</span><b>${c.mine ? 'سهرتك' : c.pub ? 'سهرة بث مع ' + E(c.hn) : E(c.hn) + ' عازمك على سهرة'}</b></div>
      ${soon ? `<div class="nt-hcd"><span>${started ? 'وقتها الحين' : 'تبدأ بعد'}</span><b class="nt-hcdn" data-at="${c.at}" dir="ltr">${started ? tmS(c.at) : mmss(left)}</b></div>` : `<div class="nt-hw"><span>${dayW(c.at)}</span><b dir="ltr">${tmS(c.at)}</b></div>`}
      <small>${c.list.length} ألعاب · جاي: ${c.yes.map(E).join('، ')}${c.nm ? ` · يمكن ${c.nm}` : ''}</small>
      <div class="nt-ha">${acts}</div></div>`;
  }
  function homeDraw() {
    const home = $('#home'); if (!home) return; let box = $('#ntHome');
    if (!box) { box = document.createElement('div'); box.id = 'ntHome'; box.className = 'nt-home'; const top = home.querySelector('.home-top'); if (top) top.after(box); else home.prepend(box); }
    const L = HS.filter(c => c.at > Date.now() - 15 * 60e3);
    box.innerHTML = `${L.length ? `<div class="nt-hl">${L.map(cardH).join('')}</div>` : ''}<button type="button" class="nt-hnew" id="ntHNew"><span>${MOON}</span><b>حدد موعد سهرة مع ربعك</b><small>توصلهم عزيمة وتذكير قبلها بـ10 دقايق</small></button>`;
    $('#ntHNew').onclick = () => setup([], true, true);
    box.querySelectorAll('[data-rs]').forEach(b => b.onclick = async () => { const r = await api('/api/sched', { op: 'rsvp', id: b.dataset.id, a: b.dataset.rs }); if (r.err) return tst(r.err); const i = HS.findIndex(x => x.id === r.c.id); if (i > -1) HS[i] = r.c; homeDraw(); if (b.dataset.rs === 'y') tst('تمام، بنذكرك قبلها بـ10 دقايق'); });
    box.querySelectorAll('[data-cx]').forEach(b => b.onclick = async () => { if (!confirm('تلغي موعد السهرة؟ بيوصل خبر لربعك')) return; await api('/api/sched', { op: 'cancel', id: b.dataset.cx }); homeLoad(); });
    box.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const c = HS.find(x => x.id === b.dataset.open); if (c) window.nightAgain(c.list, c.x2); });
    box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { if (typeof goRoom === 'function') goRoom(b.dataset.go); });
    clearInterval(cdT); if (L.some(c => c.at - Date.now() < 11 * 60e3)) cdT = setInterval(() => { document.querySelectorAll(".nt-hcdn").forEach(e => { const l = +e.dataset.at - Date.now(); e.textContent = l > 0 ? mmss(l) : tmS(+e.dataset.at); }); }, 1000);
  }
  // تذكير قبل الموعد
  function remind(c) {
    const old = $('#ntRem'); if (old) old.remove();
    const ov = document.createElement('div'); ov.className = 'nt-ov'; ov.id = 'ntRem';
    ov.innerHTML = `<div class="nt-box nt-rem"><small>تذكير</small><h2>${c.mine ? 'سهرتك' : 'سهرة ' + E(c.hn)} تبدأ بعد 10 دقايق</h2><p>${c.list.map(g => E(GN(g))).join(' · ')}</p><small>جاي: ${c.yes.map(E).join('، ')}</small>
      <div class="nt-cb">${c.mine ? '<button type="button" class="nt-b1" id="ntRo">افتح الغرفة</button>' : c.code ? '<button type="button" class="nt-b1" id="ntRo">ادخل الغرفة</button>' : ''}<button type="button" class="nt-b2" id="ntRx">تمام</button></div></div>`;
    document.body.appendChild(ov);
    $('#ntRx').onclick = () => ov.remove();
    const o = $('#ntRo'); if (o) o.onclick = () => { ov.remove(); if (c.mine) window.nightAgain(c.list, c.x2); else if (typeof goRoom === 'function') goRoom(c.code); };
    try { sfx('ding'); } catch {}
  }
  setTimeout(homeLoad, 1800);
  setInterval(() => { const h = $('#home'); if (h && !h.hidden && document.visibilityState === 'visible') homeLoad(); }, 60e3);

  window.nightState = s => {
    if (PEND && s && s.phase === 'lobby' && amHost() && !s.night) { if (Date.now() - PEND.at < 20000) snd({ t: 'night', op: 'set', list: PEND.list, x2: PEND.x2 }); PEND = null; }
    if (!s) { ['#ntBoard', '#ntChamp', '#ntSetup', '#ntCard'].forEach(q => { const e = $(q); if (e) e.remove(); }); clearInterval(tickT); return; }
    try { lobbyCard(); board(); champ(); } catch (e) { console.error('night', e); }
    const sb = $('#ntSetup'); if (sb && (!s || s.phase !== 'lobby' || !amHost())) sb.remove();
  };
  window.nightNet = m => {
    if (m.t === 'nightchamp') return tst(`${m.n} بطل السهرة!`);
    if (m.t === 'nsched') { tst(`${m.c.hn} عازمك على سهرة ${dayW(m.c.at)} ${tmS(m.c.at)}`); try { sfx('ding'); } catch {} return homeLoad(); }
    if (m.t === 'nschedy') return tst(`${m.n} جاي لسهرتك`);
    if (m.t === 'nschedx') { tst(m.late ? `انلغت سهرة ${m.n}، ما فتح الغرفة` : `${m.n} لغى موعد السهرة`); return homeLoad(); }
    if (m.t === 'nremind') { remind(m.c); return homeLoad(); }
  };
})();
