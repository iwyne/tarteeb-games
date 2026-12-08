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
  const MIN = { bomb: 5, flags: 4, mafia: 10, chairs: 3, hide: 6, tartayb: 4, baloot: 15, zombie: 8, uno: 8, flip: 8, ludo: 15, chess: 10, sus: 10, haunt: 10, jackaroo: 15, rich: 15, deal: 12, qfl: 10, typing: 2, bingo: 6, elim: 5, emo: 4, rxg: 4, jwb: 5, fib: 6, feud: 6, auction: 8, codes: 8, hive: 6, liars: 5, outside: 6, draw: 8, phone: 8, mimic: 6, bwb: 6, redlight: 3, boxing: 3, brawl: 4, cars: 4 };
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
  async function setup(pre, x2pre) {
    const L = await lim(), n = (S && S.players.length) || 1;
    const all = Object.keys(typeof GNAME !== 'undefined' ? GNAME : {}).filter(g => g !== 'art' && L[g] && n <= L[g][1]);
    let pick = (pre || []).filter(g => all.includes(g)), x2 = x2pre !== false;
    const ov = document.createElement('div'); ov.className = 'nt-ov'; ov.id = 'ntSetup';
    const draw = () => {
      const tot = pick.reduce((a, g) => a + mins(g), 0);
      ov.innerHTML = `<div class="nt-box nt-setup"><button type="button" class="nt-x" data-x aria-label="إغلاق">✕</button>
        <div class="nt-hd"><div><small>سهرة ترتيب</small><h2>جهّز السهرة</h2></div><p>اضغط على اللعبة عشان تضيفها، الرقم هو ترتيبها</p></div>
        <div class="nt-cols"><div class="nt-grid">${all.map(g => { const i = pick.indexOf(g), low = L[g] && n < L[g][0]; return `<button type="button" data-g="${g}" class="${i > -1 ? 'on' : ''}" style="${i > -1 ? `background:${TINT[i % 5]}` : ''}">${i > -1 ? `<span class="nt-n">${i + 1}</span>` : ''}<b>${E(GN(g))}</b><small>${mins(g)} دقايق${low ? ` · تحتاج ${L[g][0]}` : ''}</small></button>`; }).join('')}</div>
        <div class="nt-side"><b class="nt-st">ترتيب السهرة ${pick.length} ${pick.length > 2 ? 'ألعاب' : pick.length === 1 ? 'لعبة' : 'ألعاب'}</b>
          <div class="nt-ord">${pick.length ? pick.map((g, i) => `<div><span>${i + 1}</span><b>${E(GN(g))}</b><small>${mins(g)} د</small><button type="button" data-rm="${g}" aria-label="شيل">✕</button></div>`).join('') : '<p class="nt-empty">ما اخترت ولا لعبة</p>'}</div>
          <div class="nt-row"><span>نقاط المراكز</span><span dir="ltr">10 · 7 · 5 · 3 · 1</span></div>
          <label class="nt-chk"><input type="checkbox" id="ntX2"${x2 ? ' checked' : ''}> آخر لعبة نقاطها x2</label>
          <button type="button" class="nt-start" id="ntOk"${pick.length < 3 ? ' disabled' : ''}>${pick.length < 3 ? `اختر ${3 - pick.length} ${3 - pick.length === 1 ? 'لعبة' : 'ألعاب'} بعد` : `جهّز السهرة · ${tot} دقيقة`}</button></div></div></div>`;
      ov.querySelector('[data-x]').onclick = () => ov.remove();
      ov.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, i = pick.indexOf(g); if (i > -1) pick.splice(i, 1); else if (pick.length < 5) pick.push(g); else return tst('أكثر شي 5 ألعاب'); draw(); });
      ov.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { pick = pick.filter(g => g !== b.dataset.rm); draw(); });
      ov.querySelector('#ntX2').onchange = e => { x2 = e.target.checked; };
      ov.querySelector('#ntOk').onclick = () => { if (pick.length < 3) return; snd({ t: 'night', op: 'set', list: pick, x2 }); ov.remove(); };
    };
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
        <div class="nt-cb">${host ? '<button type="button" class="nt-b1" id="ntAgain">سهرة ثانية</button>' : ''}<button type="button" class="nt-b2" id="ntBack">${host ? 'رجوع للوبي' : 'تمام'}</button></div></div></div>`;
    const a = $('#ntAgain'); if (a) a.onclick = () => snd({ t: 'night', op: 'again' });
    $('#ntBack').onclick = () => { if (host) snd({ t: 'again' }); else { ov.remove(); champGone = key; } };
    if (champSeen !== key) { champSeen = key; try { sfx('win'); } catch {} }
  }

  window.nightState = s => {
    if (!s) { ['#ntBoard', '#ntChamp', '#ntSetup', '#ntCard'].forEach(q => { const e = $(q); if (e) e.remove(); }); clearInterval(tickT); return; }
    try { lobbyCard(); board(); champ(); } catch (e) { console.error('night', e); }
    const sb = $('#ntSetup'); if (sb && (!s || s.phase !== 'lobby' || !amHost())) sb.remove();
  };
  window.nightNet = m => { if (m.t === 'nightchamp') tst(`${m.n} بطل السهرة!`); };
})();
