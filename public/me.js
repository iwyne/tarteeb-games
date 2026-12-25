// ===== الملف الشخصي، الترتيب، الشارات، متجر التجميل، وشرح أول مرة لكل لعبة =====
// ينحمّل بس لما تفتح وحدة منها (GAME_JS._me بـ app.js). البيانات من /api/* بالسيرفر (points.js).
(() => {
  const N = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const NN = n => N(Number(n || 0).toLocaleString('en-US').replace(/,/g, '٬'));
  const ME = { meta: null };
  const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, o)) }).then(r => r.json());
  const meta = () => ME.meta || (ME.meta = fetch('/api/shop').then(r => r.json()));
  const avCol = s => ['#7fb2ff', '#ff9aa8', '#7fd6a4', '#ffd27f', '#c9b3ff', '#ffc3a0', '#9fe3e0'][[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % 7];
  const av = (u, sz = '') => u.a ? `<img class="meav${sz}" src="${esc(u.a)}" alt="">` : `<span class="meav${sz}" style="background:${avCol(u.n)}">${esc([...String(u.n || '؟').trim()][0] || '؟')}</span>`;
  const nm = u => { const f = u.eq && u.eq.fr, b = u.eq && u.eq.tb ? tmBadge((u.team && u.team.role) || 'team') : ''; return b + (f ? `<span class="nf nf-${f.slice(3)}">${esc(u.n)}</span>` : esc(u.n)); };
  const gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;

  function ov(html, cls = '') {
    let o = document.getElementById('meOv'); if (!o) { o = document.createElement('div'); o.id = 'meOv'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o) close(); }); }
    o.className = 'meov ' + cls; o.innerHTML = `<div class="mebox"><button class="mex" aria-label="إغلاق">✕</button>${html}</div>`; o.hidden = false;
    o.querySelector('.mex').onclick = close; document.body.classList.add('meopen'); return o;
  }
  function close() { const o = document.getElementById('meOv'); if (o) o.hidden = true; document.body.classList.remove('meopen'); }
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const loading = t => ov(`<div class="meload">${t || 'نحمّل…'}</div>`);
  window.meOv = ov; window.meLoading = loading;
  const TTN = window.TTNAME || {};
  // علي بس (من مكان التيم): نقرا اسمه من التوكن، والسيرفر يتأكد
  const staffWho = () => { try { const t = window.teamTok && teamTok(); return t ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))).who : null; } catch { return null; } };
  const isBoss = () => staffWho() === 'علي';
  const TMI = { 'tb:team': 'شارة تيم ترتيب', 'en:tm-trtb': 'دخلة تيم ترتيب', 'en:tm-swat': 'دخلة القوات الخاصة', 'bn:tm-team': 'بنر تيم ترتيب', 'fr:tm-aurora': 'إطار الشفق', 'fr:tm-holo': 'إطار الهولو', 'fr:tm-plasma': 'إطار البلازما', 'nc:tm-aurora': 'اسم الشفق', 'nc:tm-sunset': 'اسم الغروب', 'nc:tm-holo': 'اسم الهولو', 'cb:tm-aurora': 'بطاقة الشفق', 'cb:tm-night': 'بطاقة الليل' };

  // ===== الملف =====
  // واجهة الخزنة: أقوى ٣ أغراض من الصناديق على منصّات (الوسط أكبر)
  function caseHtml(u, mine) {
    const L = u.bxsc || []; if (!L.length && !mine) return '';
    if (!L.length) return '<div class="mecase empty"><b>واجهة الخزنة</b><small>ثبّت أقوى 3 أغراض عندك وتطلع هنا للكل</small><button type="button" class="btn sm" data-case="1">اختر من خزنتي</button></div>';
    const RC = window.bxRC || [], RN = window.bxRN || [], o = L.length === 3 ? [L[1], L[0], L[2]] : L.length === 2 ? [L[1], L[0]] : L;
    const tot = L.reduce((a, x) => a + x.v, 0);
    return `<div class="mecase"><div class="mecah"><b>واجهة الخزنة</b><small>قيمتها ${en(tot)}</small>${mine ? '<button type="button" data-case="1">عدّلها</button>' : ''}</div><div class="mecap">${o.map((x, i) => `<div class="meped${x === L[0] ? ' mid' : ''} r${x.r}" style="--rc:${RC[x.r]};animation-delay:${i * .15}s">${x.sn ? `<span class="mesn">#${x.sn}</span>` : ''}<div class="megl">${window.bxPv ? bxPv(x.id, x.t, u.n) : ''}</div><i class="mebase"></i><b>${esc(x.t)}</b><small>${RN[x.r] || ''} · ${en(x.v)}</small></div>`).join('')}</div></div>`;
  }
  // الملف مقسوم تبويبات: نظرة عامة، اللعب، الشارات، ولوحة التيم (لعلي بس). آخر تبويب ينحفظ لنفس اللاعب
  const PF = { pid: '', tab: 'home' };
  const PI = { shop: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>', box: '<path d="M4 10h16v9H4zM4 10l2-5h12l2 5M12 9v5"/>', en: '<path d="M12 3l2.4 6.2L21 10l-5 4.3L17.5 21 12 17.3 6.5 21 8 14.3 3 10l6.6-.8z"/>', mk: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M10 20v-6h4v6"/>' };
  const pfRow = L => `<div class="pf-ls">${L.map(([id, t, d]) => `<button type="button" id="${id}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
  async function profile(pid, admTab) {
    loading();
    let u, mine = false;
    try {
      if (pid === 'me') {
        mine = true;
        if (IN_DISCORD) { const q = S && S.players.find(x => x.id === S.me); if (!q || !q.cs) return ov('<div class="meload">افتح ملفك من داخل غرفة</div>'); pid = q.cs.pid; u = await fetch('/api/u/' + pid).then(r => r.ok ? r.json() : null); }
        else u = await post('/api/me', {});
        if (!u || u.none) return ov(`<div class="meempty"><b>ما عندك ملف للحين</b><p>العب جولة وحدة وتطلع نقاطك وملفك هنا.</p>${DC ? '' : '<p>ادخل بحساب ديسكورد عشان ملفك يمشي معك بكل الأجهزة.</p>'}</div>`);
      } else u = await fetch('/api/u/' + encodeURIComponent(pid)).then(r => r.ok ? r.json() : null);
    } catch { return ov('<div class="meload">ما قدرنا نجيب الملف</div>'); }
    if (!u) return ov('<div class="meempty"><b>هذا اللاعب ما لعب للحين</b><p>أول ما يخلّص جولة يطلع ملفه.</p></div>');
    const M = await meta().catch(() => ({ badges: [] })), have = new Set(u.b.map(x => x.id));
    const winp = u.games ? Math.round(u.wins / u.games * 100) : 0;
    const top = Object.entries(u.g).sort((a, b) => b[1].p - a[1].p).slice(0, 6);
    const since = u.since ? new Date(u.since).toLocaleDateString('ar-SA-u-nu-latn', { month: 'long', year: 'numeric', calendar: 'gregory' }) : '';
    const tm = u.team, cb = tm && u.eq && u.eq.cb;
    const tmSince = tm ? new Date(tm.at).toLocaleDateString('ar-SA-u-nu-latn', { month: 'long', year: 'numeric', calendar: 'gregory' }) : '';
    const dg = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), boss = isBoss(), tier = (x, z) => typeof tierSvg === 'function' ? tierSvg(x.tid, (/\s(I{1,3})$/.exec(x.tier) || ['', ''])[1].length, z) : '';
    const own = mine && !IN_DISCORD, who = mine ? 'me' : u.pid; if (PF.pid !== who) { PF.pid = who; PF.tab = 'home'; } if (admTab && boss) PF.tab = 'team'; if (PF.tab === 'team' && !boss) PF.tab = 'home'; u.mine = mine;
    const got = M.badges.filter(b => have.has(b.id)), left = M.badges.filter(b => !have.has(b.id)), nCb = (u.cb || []).length;
    const TB = [['home', 'نظرة عامة'], ['play', 'اللعب'], ['bdg', 'الشارات'], ...(boss ? [['team', 'التيم']] : [])], pg = (k, h) => `<section class="pf-pg" data-pg="${k}"${PF.tab === k ? '' : ' hidden'}>${h}</section>`;
    const tt = u.tt ? `<span class="mett${u.tt.startsWith('tt:tm-') ? ' tmt' : u.tt.startsWith('tt:bx-') ? ' bxt-' + u.tt.slice(6) : u.tt === 'tt:custom' ? ' ctt' : u.tt === 'tt:ghais' ? ' ghs' : u.tt === 'tt:dana' ? ' dna' : ''}"><span>${esc(u.tt === 'tt:custom' ? u.ctt || '' : TTN[u.tt] || '')}</span></span>` : '';
    const chips = (tm ? `<span class="metmst">${tmBadge(tm.role)}عضو رسمي بتيم ترتيب</span>` : '') + (u.dw ? `<button type="button" class="medw" onclick="loadGame('_dw').then(()=>dwOpen())"><i class="dwt dwt${u.dw.c}${u.dw.fl ? ' fl' : ''}"></i>ديوانية ${esc(u.dw.n)}</button>` : '');
    ov(`<div class="mepf pc2 pf${cb ? ' tmcard ' + cb.replace(':', '-') : ''}">
      <div class="pf-top"><div class="pc2-bn${u.eq && u.eq.bn ? ' bn-' + esc(String(u.eq.bn).slice(3)) : ''}"></div>
        <div class="mehd"><div class="pf-n"><div class="menm">${nm(u)}${u.stm && window.stTag ? stTag(true) : ''}${u.best ? `<span class="mebest" title="${esc(u.best.tier)} بـ${esc(gname(u.best.g))}">${tier(u.best, 28)}</span>` : ''}${tt}</div>${unLine(u, mine)}</div>
          <div class="ph" id="plH"><div class="ph-st"><canvas class="ph-2d"></canvas><canvas class="ph-gl"></canvas></div><canvas class="ph-lm" aria-label="سدو آخر 28 يوم"></canvas><div class="ph-dt"><span>اليوم</span><span>قبل 28 يوم</span></div><div class="ph-say" aria-live="polite"></div><div class="ph-ls" hidden></div></div>${window.lonBox ? lonBox(u, mine) : ''}
          <div class="pf-lv"><b>مستوى ${en(u.lvl)}</b><span>باقي ${en(u.need - u.into)} للمستوى ${en(u.lvl + 1)}</span></div><div class="melvbar"><i style="width:${Math.round(u.into / u.need * 100)}%"></i></div></div></div>
      ${mine ? '' : `<div class="mebtns pf-act">${window.hcOpen && u.pid ? '<button type="button" class="btn" id="meHc">بطاقته</button>' : ''}</div>`}
      <div class="pf-tb" role="tablist">${TB.map(([k, t]) => `<button type="button" role="tab" data-pt="${k}" aria-selected="${PF.tab === k}">${t}</button>`).join('')}</div>
      ${pg('home', `${own ? `<div class="pf-bal"><span>رصيدك للمتجر</span><b>${en(u.bal)}</b></div><div class="pf-q">${[['meShop', 'المتجر', 'shop'], ['meBox', 'صناديق الحظ', 'box'], ['meEnG', 'الدخلات', 'en'], ['meMk', 'السوق', 'mk']].map(([id, t, i]) => `<button type="button" id="${id}" class="q-${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${PI[i]}</svg>${t}</button>`).join('')}</div>` : ''}
        <div class="pf-st"><div><b>${en(u.pts)}</b>نقطة</div><div><b>${en(u.games)}</b>جولة</div><div><b>${en(u.wins)}</b>فوز</div><div><b>${en(winp)}%</b>نسبة الفوز</div></div>
        ${caseHtml(u, mine)}
        ${mine ? `<div class="mesec">أشيائي</div>${pfRow([...(window.hcOpen && u.pid ? [['meHc', 'بطاقتي', 'شاركها مع ربعك']] : []), ...(own ? [['meFr', 'ربعي', 'مين موجود الحين']] : []), ['meNt', 'سهراتي', 'مين لعب معك'], ['meArt', 'رسوماتي', 'اللي بالمعرض']])}
        <div class="mesec">تقدّمي</div>${pfRow([...(own ? [['meSea', 'الموسم والمهام', `باس ${en(u.pass || 0)}`]] : []), ['meAch', 'إنجازاتي', `خلّصت ${en(u.acn || 0)}`], ['meLb', 'الترتيب', u.rank.week ? `أنت ${en(u.rank.week)} هالأسبوع` : 'الأسبوع والشهر'], ...(own ? [['meRc', 'ملخص سنتي', 'سنتك بالصور']] : [])])}`
        : `<div class="mesec">المزيد</div>${pfRow([['meAch', 'الرانك', 'رانكه بكل لعبة'], ['meNt', 'سهراته', 'مين لعب معه'], ['meArt', 'رسوماته', 'اللي بالمعرض'], ['meLb', 'الترتيب', 'الأسبوع والشهر']])}`}
        ${chips || since || tm ? `<div class="mesec">عن اللاعب</div>${chips ? `<div class="pf-ch">${chips}</div>` : ''}<div class="memut pf-mt">${[u.rank.week ? `المركز ${en(u.rank.week)} بالأسبوع` : '', since ? `عضو من ${since}` : '', tm ? `بالتيم من ${esc(tmSince)}` : '', u.run > 1 ? `يلعب ${en(u.run)} أيام ورا بعض` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</div>` : ''}`)}
      ${pg('play', `${u.season ? `<div class="pf-st s3"><div><b>${en(u.pass || 0)}</b>باس الموسم ${en(u.season)}</div><div><b>${u.best ? esc(u.best.tier) : 'ما تحدد'}</b>أعلى رانك</div><div><b>${en(u.acn || 0)}</b>إنجاز</div></div>` : ''}
        ${(u.rk || []).length ? `<div class="mesec">الرانك</div><div class="pf-rk">${u.rk.map(x => `<div>${tier(x, 34)}<b>${esc(gname(x.g))}</b><small>${esc(x.tier)}</small></div>`).join('')}</div>` : ''}
        ${top.length ? `<div class="mesec">${mine ? 'ألعابي' : 'ألعابه'}</div><div class="pf-gm">${top.map(([g, x]) => { const p = x.p ? Math.round(x.w / x.p * 100) : 0; return `<div><b>${esc(gname(g))}</b><span>${en(x.w)} فوز من ${en(x.p)}</span><em>${p}%</em><div class="mebar"><i style="width:${p}%"></i></div></div>`; }).join('')}</div>` : '<div class="meempty"><p>ما فيه جولات للحين</p></div>'}`)}
      ${pg('bdg', `${nCb ? `<div class="mesec">شارات خاصة <small>من تيم ترتيب</small></div><div class="pf-bd">${u.cb.map(b => `<div><span class="rib rib-c" style="--rc:${esc(b.c)}">${esc(b.t)}</span><small>${esc(b.d || '')}</small></div>`).join('')}</div>` : ''}
        <div class="mesec">${mine ? 'عندي' : 'عنده'} <small>${en(got.length)} من ${en(M.badges.length)}</small></div>${got.length ? `<div class="pf-bd">${got.map(b => `<div><span class="rib rib-${b.id}">${esc(b.t)}</span><small>${esc(dg(b.d))}</small></div>`).join('')}</div>` : '<small class="memut">ما فيه شارات للحين</small>'}
        ${left.length ? `<div class="mesec">الباقي <small>${en(left.length)}</small></div><div class="pf-lk">${left.map(b => `<div><b>${esc(dg(b.t))}</b><small>${esc(dg(b.d))}</small></div>`).join('')}</div>` : ''}`)}
      ${boss ? pg('team', '<div class="metmadm" id="tmAdm"></div>') : ''}
    </div>`, 'mepro');
    if (window.plHero) plHero(document.getElementById('plH'), u, { mine, gname, open: p => profile(p), patch: i => post('/api/pl', { op: 'patch', pid: u.pid, i }).catch(() => ({ err: 'ما ضبط، جرب مرة ثانية' })) }).catch(e => console.warn('plate', e));
    document.querySelectorAll('#meOv [data-pt]').forEach(b => b.onclick = () => { PF.tab = b.dataset.pt; document.querySelectorAll('#meOv [data-pt]').forEach(x => x.setAttribute('aria-selected', x === b)); document.querySelectorAll('#meOv [data-pg]').forEach(x => x.hidden = x.dataset.pg !== PF.tab); const bx = document.querySelector('#meOv .mebox'), ac = document.querySelector('#meOv .pf-act'), y = document.querySelector('#meOv .pf-top').offsetHeight + (ac ? ac.offsetHeight + 14 : 0); if (bx.scrollTop > y) bx.scrollTop = y; });
    if (!mine && !IN_DISCORD) frBtn(u);
    { const ue = document.getElementById('unEd'); if (ue) ue.onclick = () => unEdit(u.un || '', v => { u.un = v; const l = document.querySelector('#meOv .meun'); if (l) { l.outerHTML = unLine(u, true); const n2 = document.getElementById('unEd'); if (n2) n2.onclick = ue.onclick; } }); }
    const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
    on('meShop', () => shop()); on('meBox', () => window.bxPage('box')); on('meEnG', () => enGal()); on('meRc', () => recapOpen()); on('meFr', () => friends()); on('meHc', () => hcOpen(u.pid)); on('meNt', () => nights(u, mine));
    on('meSea', () => window.progOpen('season')); on('meMk', () => window.progOpen('mkt')); on('meAch', () => window.progOpen(mine ? 'ach' : 'rank')); on('meLb', () => board());
    on('meArt', () => window.open('/gallery.html?pid=' + encodeURIComponent(u.pid), '_blank'));
    document.querySelectorAll('#meOv [data-case]').forEach(b => b.onclick = () => window.bxPage('inv'));
    if (boss) await admPanel(u, admTab || 'team');
  }

  // ===== الترتيب =====
  const LB = { per: 'week', g: 'all', kind: 'all', lper: 'week', by: 'p' };
  const KTAB = () => `<div class="st-lbk"><button data-kind="all" class="${LB.kind === 'all' ? 'on' : ''}">العام</button><button data-kind="live" class="stk ${LB.kind === 'live' ? 'on' : ''}">بطولة البث</button></div>`;
  const kindWire = () => document.querySelectorAll('#meOv [data-kind]').forEach(b => b.onclick = () => { LB.kind = b.dataset.kind; board(); });
  async function board(g0) {
    if (typeof g0 === "string") { LB.g = g0; LB.kind = 'all'; }
    if (LB.kind === 'live') return liveBoard();
    loading();
    let d; try { d = await fetch(`/api/lb?per=${LB.per}&g=${LB.g}`).then(r => r.json()); } catch { return ov('<div class="meload">ما قدرنا نجيب الترتيب</div>'); }
    const L = d.list, top3 = L.slice(0, 3), rest = L.slice(3);
    const games = typeof GNAME !== 'undefined' ? Object.keys(GNAME) : [];
    const pd = (x, k) => x ? `<div class="mepd p${k}" data-pid="${x.pid}">${av(x, k === 1 ? ' big' : '')}<b>${nm(x)}</b><small>${NN(x.v)}</small><div class="meblk">${N(k)}</div></div>` : `<div class="mepd p${k} empty"><div class="meblk">${N(k)}</div></div>`;
    ov(`<div class="melb"><h2>الترتيب</h2>${KTAB()}
      <div class="metabs">${[['week', 'الأسبوع'], ['month', 'الشهر'], ['all', 'الكل']].map(([k, t]) => `<button data-per="${k}" class="${LB.per === k ? 'on' : ''}">${t}</button>`).join('')}
        <select id="meG"><option value="all">كل الألعاب</option>${games.map(g => `<option value="${g}"${LB.g === g ? ' selected' : ''}>${esc(gname(g))}</option>`).join('')}</select></div>
      ${L.length ? `<div class="mepod">${pd(top3[1], 2)}${pd(top3[0], 1)}${pd(top3[2], 3)}</div>
      <div class="melist">${rest.map((x, i) => `<button class="melr" data-pid="${x.pid}"><span class="mern">${N(i + 4)}</span>${av(x)}<b>${nm(x)}</b>${x.d ? `<span class="${x.d > 0 ? 'meup' : 'medn'}">${x.d > 0 ? '▲' : '▼'} ${N(Math.abs(x.d))}</span>` : ''}<small>مستوى ${N(x.lvl)}</small><span class="mesc">${NN(x.v)}</span></button>`).join('')}</div>` : '<div class="meempty"><p>محد لعب بهالفترة للحين، العب وكن الأول</p></div>'}
      <small class="memut">${LB.per === 'week' ? 'الأسبوع يبدأ السبت وينقفل الجمعة ١٢ بالليل، والنتيجة تنزل بروم الديسكورد' : LB.per === 'month' ? 'الشهر ينقفل آخر يوم ١٢ بالليل' : 'كل النقاط من أول ما بدأ الموقع'}</small></div>`, 'mewide');
    kindWire();
    document.querySelectorAll('#meOv [data-per]').forEach(b => b.onclick = () => { LB.per = b.dataset.per; board(); });
    document.getElementById('meG').onchange = e => { LB.g = e.target.value; board(); };
    document.querySelectorAll('#meOv [data-pid]').forEach(b => b.onclick = () => profile(b.dataset.pid));
  }

  // ===== بطولة البث: نقاط البث والفوزات وقت البث (يومي، أسبوعي، شهري) =====
  async function liveBoard() {
    loading();
    let d; try { d = await fetch(`/api/lb?kind=live&per=${LB.lper}&by=${LB.by}`).then(r => r.json()); } catch { return ov('<div class="meload">ما قدرنا نجيب الترتيب</div>'); }
    const L = d.list || [], W = d.win, C = d.champs || [], unit = LB.by === 'w' ? 'فوز' : 'نقطة';
    const wc = (x, t) => x ? `<div class="st-win">${av(x, ' big')}<div><small>${t}</small><b>${esc(x.n)}</b><small>${x.v} ${t.includes('الفوزات') ? 'فوز' : 'نقطة بث'}</small></div></div>` : '';
    ov(`<div class="melb"><h2>الترتيب</h2>${KTAB()}
      ${W && (W.p || W.w) ? `<div class="st-wins">${wc(W.p, 'بطل البث، الأسبوع اللي فات') + wc(W.w, 'ملك الفوزات، الأسبوع اللي فات')}</div>` : ''}
      <div class="st-lbk">${[['p', 'النقاط'], ['w', 'الفوزات']].map(([k, t]) => `<button data-by="${k}" class="${LB.by === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="metabs">${[['day', 'اليوم'], ['week', 'الأسبوع'], ['month', 'الشهر']].map(([k, t]) => `<button data-lper="${k}" class="${LB.lper === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${L.length ? `<div class="melist">${L.map((x, i) => `<button class="melr" data-pid="${x.pid}"><span class="mern">${i + 1}</span>${av(x)}<b>${nm(x)}</b><small>مستوى ${x.lvl}</small><span class="mesc">${x.v} ${unit}</span></button>`).join('')}</div>` : '<div class="meempty"><p>محد لعب مع الستريمر بهالفترة للحين. أول ما يبدأ البث ادخل غرفته من البنر.</p></div>'}
      ${C.length ? `<div class="mesec">أبطال البطولة الإقصائية بالبث</div><div class="st-chl">${C.slice(0, 6).map(c => `<span><b>${esc(c.n)}</b><small>مع ${esc(c.by)}، ${esc(gname(c.g))}</small></span>`).join('')}</div>` : ''}
      <small class="memut">نقاط البث تنحسب للي يلعبون بغرفة الستريمر وقت البث بس، وما تدخل بالترتيب العام ولا الرصيد. الأسبوع يبدأ السبت وينقفل الجمعة 12 بالليل، والأول بالنقاط ياخذ شارة «بطل البث» والأول بالفوزات ياخذ «ملك الفوزات»، والنتيجة تنزل بالديسكورد.</small></div>`, 'mewide');
    kindWire();
    document.querySelectorAll('#meOv [data-by]').forEach(b => b.onclick = () => { LB.by = b.dataset.by; liveBoard(); });
    document.querySelectorAll('#meOv [data-lper]').forEach(b => b.onclick = () => { LB.lper = b.dataset.lper; liveBoard(); });
    document.querySelectorAll('#meOv [data-pid]').forEach(b => b.onclick = () => profile(b.dataset.pid));
  }

  // ===== معرض الدخلات: صورة كبيرة، تشغّلها وتلبسها من نفس المكان. اللي ما عندك مكتوب كيف تجيبها =====
  async function enGal(pick) {
    loading();
    const [M, u, V] = await Promise.all([meta(), post('/api/me', {}), post('/api/bx', { op: 'view' }).catch(() => null)]).catch(() => [null, null, null]);
    if (!M || !u || u.none) return ov('<div class="meempty"><b>العب جولة أول</b><p>بعدها تقدر تشوف دخلاتك وتلبسها.</p></div>');
    const own = new Set([...(u.own || []), ...(u.extra || []), ...Object.keys(u.bx || {}).filter(x => u.bx[x] > 0)]), on = (u.eq || {}).en || '';
    const bx = ((V && V.items) || []).filter(x => x.k === 'en'), ids = [...new Set([...Object.keys(TMI).filter(x => /^en:/.test(x)), ...bx.sort((a, b) => b.r - a.r).map(x => x.id), ...[...own].filter(x => /^en:/.test(x))])];
    const RN = window.bxRN || ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'كوني'], sn = (V && V.me && V.me.bxs) || {};
    const L = ids.map(id => { const b = bx.find(x => x.id === id), i = enInfo(id), has = own.has(id); return { id, ...i, has, r: b ? b.r : -1, tag: i.team ? 'للتيم بس' : b ? RN[b.r] : 'خاصة', d: has ? (b && sn[id] && sn[id].length ? `نسخة ${sn[id][0]} من ${b.max || 100}` : 'عندك') : i.team ? 'لأعضاء تيم ترتيب بس' : b ? `من صناديق الحظ، باقي ${b.left} نسخة` : '' }; }).filter(x => x.n).sort((a, b) => b.has - a.has);
    if (!L.length) return ov('<div class="meempty"><b>ما فيه دخلات</b></div>');
    let c = L.find(x => x.id === (pick || on)) || L[0];
    const art = (x, cls) => x.img ? `<img class="${cls}" src="${x.img}" alt="" decoding="async">` : `<span class="${cls} enpv e-${esc(x.k)}"></span>`;
    const draw = () => {
      ov(`<div class="eg"><div class="eg-top">${art(c, 'eg-big')}<div class="eg-hd"><h2>الدخلات</h2><span class="eg-tag${c.r === 5 ? ' cos' : ''}">${c.tag}</span></div><div class="eg-nm"><b>${esc(c.n)}</b><small>${esc(c.d)}</small></div></div>
        <div class="eg-bt">${c.has ? `<button type="button" class="eg-w" data-g="wear">${on && c.id === on ? 'شيلها' : 'البسها'}</button>` : c.team ? '<button type="button" class="eg-w" disabled>للتيم بس</button>' : '<button type="button" class="eg-w" data-g="box">افتح الصناديق</button>'}<button type="button" class="eg-p" data-g="play">شغّلها</button></div>
        <div class="eg-l">${L.map(x => `<button type="button" class="eg-i${x.id === c.id ? ' on' : ''}${x.has ? '' : ' no'}" data-id="${esc(x.id)}">${art(x, 'eg-s')}<span>${esc(x.n)}</span>${x.id === on ? '<em>لابسها</em>' : ''}</button>`).join('')}</div>
        <div class="mebtns"><button class="btn" id="meBack">ملفي</button></div></div>`, 'mewide egov');
      const R = document.getElementById('meOv'); R.querySelector('#meBack').onclick = () => profile('me');
      R.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { c = L.find(x => x.id === b.dataset.id); const l = R.querySelector('.eg-l').scrollTop; draw(); const q = document.querySelector('#meOv .eg-l'); if (q) q.scrollTop = l; });
      R.querySelector('[data-g=play]').onclick = () => enPlay(c.k, u.n, true);
      const w = R.querySelector('[data-g=wear]'); if (w) w.onclick = async () => { const r = await post('/api/equip', { id: c.id === on ? null : c.id, kind: 'en' }); if (r.err) return toast(r.err); toast(c.id === on ? 'شلتها' : 'لبستها'); enGal(c.id); };
      const g = R.querySelector('[data-g=box]'); if (g) g.onclick = () => window.bxPage('box');
    };
    draw();
  }
  window.enGal = enGal;

  // ===== المتجر =====
  let SHOPM = 'me'; // تبويب المتجر: لي / أهدِ صديق
  async function shop(mode) {
    if (mode) SHOPM = mode;
    loading();
    const [M, u] = await Promise.all([meta(), post('/api/me', {})]).catch(() => [null, null]);
    if (!M || !u || u.none) return ov('<div class="meempty"><b>العب جولة أول</b><p>النقاط اللي تجمعها تصير رصيد تشتري فيه.</p></div>');
    { let st = null; try { st = JSON.parse(localStorage.getItem('tarteeb-staff') || 'null'); } catch {} // تضبيط علي: هالة الأسطورة جاهزة له
      if (st && st.who === 'علي' && st.tok && u.pid && !['au:legend', 'en:dragon'].every(x => (u.own || []).includes(x))) { const r = await post('/api/team/edit', { op: 'alikit', teamTok: st.tok, pid: u.pid }); if (r.ok) { u.own = [...new Set([...(u.own || []), 'au:legend', 'en:dragon'])]; u.eq = Object.assign({}, u.eq, { au: 'au:legend', en: 'en:dragon' }); } } }
    const own = new Set([...u.own, ...(u.extra || []), 'rd:diwan']), eq = u.eq || {}, haveB = new Set(u.b.map(x => x.id));
    const PI = (await (window.progMeta ? window.progMeta() : Promise.resolve({})).catch(() => ({}))).passItems || {};
    for (const id of u.extra || []) { const k = id.split(':')[0]; if (['fr', 'nc', 'tt', 'tb', 'cb', 'bn', 'au', 'en', ...(window.S2KINDS || [])].includes(k) && !M.items.some(x => x.id === id)) M.items.push({ id, t: id === 'tt:custom' ? u.ctt || 'لقب خاص' : TMI[id] || TTN[id] || PI[id] || (u.xn || {})[id] || (u.bxn || {})[id] || id, c: 0, k, prize: 1 }); }
    const isOwn = it => own.has(it.id) || (it.only && haveB.has(it.only));
    const prev = it => it.k === 'en' && window.enPv ? enPv(it.id, u.n) : it.k === 'au' && window.auPv ? auPv(it.id, u.n) : it.k === 'fr' ? `<span class="nf nf-${it.id.slice(3)}">${esc(u.n)}</span>` : it.k === 'nc' ? `<span class="menc" ${ncAttr(it.id)}>${esc(u.n)}</span>` : it.k === 'tb' ? tmBadge('team') : it.k === 'cb' ? `<span class="mecbp ${it.id.replace(':', '-')}"></span>` : it.k === 'bn' ? `<span class="mebn bn-${it.id.slice(3)}"><i>${esc([...String(u.n)][0] || '؟')}</i></span>` : it.k === 'bsk' ? `<span class="mebsk k-${it.id.slice(4)}"></span>` : it.k === 'bfx' ? `<span class="mebfx k-${it.id.slice(4)}"></span>` : it.k === 'unot' ? `<span class="meunot ut-${it.id.slice(5)}"></span>` : it.k === 'rd' ? `<span class="merd rdv v-${it.id.slice(3)}"></span>` : `<span class="meludo ml-${it.id.slice(5)}"></span>`;
    const sec = (k, t, hint) => { const its = M.items.filter(x => x.k === k && !((x.only === 'aulg' || x.only === 'endr') && !isOwn(x))); return `<div class="mesec">${t} <small>${hint}</small></div><div class="meshop">
      <div class="meit${!eq[k] ? ' on' : ''}" data-eq="" data-k="${k}">${k === 'fr' ? `<span class="nf0">${esc(u.n)}</span>` : k === 'nc' ? `<span class="menc">${esc(u.n)}</span>` : k === 'tb' || k === 'cb' || k === 'bn' || k === 'rd' || k === 'au' || k === 'en' ? '<span class="mett">بدون</span>' : (k === 'bsk' ? '<span class="mebsk"></span>' : k === 'bfx' ? '<span class="mebsk" style="opacity:.4"></span>' : k === 'unot' ? '<span class="meunot"></span>' : '<span class="meludo ml-sadu"></span>')}<b>${k === 'bsk' || k === 'unot' ? 'الأصلي' : k === 'bfx' ? 'عادي' : k === 'ludo' ? 'سدو' : k === 'tb' || k === 'cb' || k === 'bn' || k === 'rd' || k === 'au' || k === 'en' ? 'بدون' : 'عادي'}</b><span class="mepr">${!eq[k] ? 'لابسه' : 'البس'}</span></div>
      ${its.map(it => { const o = isOwn(it); return `<div class="meit${eq[k] === it.id ? ' on' : ''}${!o && it.only ? ' lock' : ''}" ${o ? `data-eq="${it.id}" data-k="${k}"` : it.only ? '' : `data-buy="${it.id}"`}>${prev(it)}<b>${esc(it.t.replace(/^إطار |^اسم |^لودو |^بنر /, ''))}</b><span class="mepr">${eq[k] === it.id ? 'لابسه' : o ? 'البس' : it.only ? 'بالبطولة بس' : NN(it.c) + ' نقطة'}</span></div>`; }).join('')}</div>`; };
    const ttSec = () => { const its = M.items.filter(x => x.k === 'tt'); return its.length ? `<div class="mesec">اللقب <small>يطلع تحت اسمك بالملف (من الباس والمواسم)</small></div><div class="meshop"><div class="meit${!eq.tt ? ' on' : ''}" data-eq="" data-k="tt"><span class="mett">بدون</span><b>بدون لقب</b><span class="mepr">${!eq.tt ? 'لابسه' : 'البس'}</span></div>${its.map(it => `<div class="meit${eq.tt === it.id ? ' on' : ''}" data-eq="${it.id}" data-k="tt"><span class="mett${it.id.startsWith('tt:tm-') ? ' tmt' : it.id.startsWith('tt:bx-') ? ' bxt-' + it.id.slice(6) : ''}"><span>${esc(it.t)}</span></span><b>${esc(it.t)}</b><span class="mepr">${eq.tt === it.id ? 'لابسه' : 'البس'}</span></div>`).join('')}</div>` : ''; };
    const giftable = it => !it.only && !it.prize && it.c > 0 && !TMI[it.id];
    const gsec = (k, t) => { const its = M.items.filter(x => x.k === k && giftable(x)); return its.length ? `<div class="mesec">${t}</div><div class="meshop">${its.map(it => `<div class="meit gf">${prev(it)}<b>${esc(it.t.replace(/^إطار |^اسم |^لودو |^بنر /, ''))}</b><span class="mepr">${en(it.c)} نقطة</span><button type="button" class="gfb" data-gift="${it.id}">أهدِ</button></div>`).join('')}</div>` : ''; };
    const tabs = `<div class="gf-tabs" role="tablist"><button type="button" data-sm="me" class="${SHOPM === 'me' ? 'on' : ''}">لي</button><button type="button" data-sm="gift" class="${SHOPM === 'gift' ? 'on' : ''}">أهدِ صديق</button></div>`;
    if (SHOPM === 'gift') {
      ov(`<div class="meshp"><h2>متجر التجميل</h2>${tabs}<div class="mebal big">رصيدك <b>${en(u.bal)}</b> نقطة <small>(الإهداء ما ينقص ترتيبك)</small></div>
        <small class="memut gf-note">حتى الغرض اللي عندك تقدر تهديه، تنشري نسخة ثانية لصديقك. الإهداء بس للربع اللي ضايفين بعض.</small>
        ${gsec('fr', 'إطار الاسم')}${gsec('nc', 'لون اسمك بالشات')}${gsec('bn', 'بنر اللوبي')}${gsec('rd', 'ديكور الغرفة')}${gsec('au', 'الهالة')}${gsec('bsk', 'شكل القنبلة')}${gsec('bfx', 'انفجار القنبلة')}${gsec('unot', 'طاولة أونو')}${gsec('ludo', 'شكل رقعة اللودو')}
        <div class="mebtns"><button class="btn" id="meBack">ملفي</button></div></div>`, 'mewide');
      document.getElementById('meBack').onclick = () => profile('me');
      document.querySelectorAll('#meOv [data-sm]').forEach(b => b.onclick = () => shop(b.dataset.sm));
      document.querySelectorAll('#meOv [data-gift]').forEach(b => b.onclick = () => giftDlg({ item: M.items.find(x => x.id === b.dataset.gift) }));
      return;
    }
    ov(`<div class="meshp"><h2>متجر التجميل</h2>${IN_DISCORD ? '' : tabs}<div class="mebal big">رصيدك <b>${NN(u.bal)}</b> نقطة <small>(الشراء ما ينقص ترتيبك)</small></div>
      ${u.team ? `${sec('tb', 'شارة تيم ترتيب', 'جنب اسمك بكل مكان، وهالة تحتك بالعالم')}${sec('cb', 'بطاقة ملفك', 'خلفية راس ملفك')}` : ''}${window.s2Shop ? s2Shop(M, u, eq) : ''}<div class="mesec">الدخلة <small>تشتغل بكامل الشاشة للكل لما تدخل الغرفة</small></div><button type="button" class="eg-open" id="meEn"><b>معرض الدخلات</b><span>${eq.en && window.enInfo ? 'لابس: ' + esc(enInfo(eq.en).n) : 'اختر دخلتك'}</span></button>${sec('au', 'الهالة', 'تلف حول كرتك باللوبي وتلوّن اسمك بالشات. الأسطورية والخرافية من صناديق الحظ')}${sec('rd', 'ديكور الغرفة', 'لما تكون صاحب الغرفة، الكل يشوفه باللوبي')}${sec('bn', 'بنر اللوبي', 'يطلع ورا مكانك باللوبي، والكل يشوفه')}${sec('unot', 'طاولة أونو', 'شكل الطاولة عندك وانت تلعب أونو')}${sec('bsk', 'شكل القنبلة', 'لمن تكون القنبلة معك، الكل يشوفها بشكلك')}${sec('bfx', 'انفجار القنبلة', 'لمن تنفجر عندك يطلع مؤثرك')}${sec('fr', 'إطار الاسم', 'يطلع باللوبي والملف والترتيب')}${sec('nc', 'لون اسمك بالشات', '')}${sec('ludo', 'شكل رقعة اللودو', 'يتغيّر عندك أنت')}${ttSec()}
      <div class="mebtns"><button class="btn" id="meBack">ملفي</button><button class="btn" id="meMk2">السوق</button></div></div>`, 'mewide');
    document.getElementById('meMk2').onclick = () => window.progOpen('mkt');
    document.getElementById('meEn').onclick = () => enGal();
    document.getElementById('meBack').onclick = () => profile('me');
    document.querySelectorAll('#meOv [data-sm]').forEach(b => b.onclick = () => shop(b.dataset.sm));
    document.querySelectorAll('#meOv [data-buy]').forEach(b => b.onclick = async () => {
      const it = M.items.find(x => x.id === b.dataset.buy); if (!confirm(`تشتري «${it.t}» بـ ${it.c} نقطة؟`)) return;
      const r = await post('/api/buy', { id: it.id }); if (r.err) return toast(r.err); try { sfx('coin'); } catch {} toast('صار عندك ' + it.t); shop();
    });
    document.querySelectorAll('#meOv [data-eq]').forEach(b => b.onclick = async () => {
      const r = await post('/api/equip', { id: b.dataset.eq || null, kind: b.dataset.k }); if (r.err) return toast(r.err);
      if (b.dataset.k === 'unot') { try { localStorage.setItem('tuno-tbl', (b.dataset.eq || '').slice(5)); } catch {} window.unoTbl && unoTbl(); }
      if (b.dataset.k === 'ludo') { try { localStorage.setItem('tludo-skin', (b.dataset.eq || 'ludo:sadu').slice(5)); } catch {} }
      shop();
    });
  }

  // ===== شرح أول مرة (بطاقات) =====
  function tut(game, force) {
    const key = 'tarteeb-tut'; let seen = {}; try { seen = JSON.parse(localStorage.getItem(key) || '{}'); } catch {}
    if (seen[game] && !force) return; const txt = typeof GHELP !== 'undefined' && GHELP[game]; if (!txt) return;
    seen[game] = 1; try { localStorage.setItem(key, JSON.stringify(seen)); } catch {}
    // نقسم الشرح لجمل ونجمعها بثلاث أو أربع بطاقات
    const sents = txt.split(/(?<=[.؟!])\s+/).map(x => x.trim()).filter(Boolean), n = Math.min(4, Math.max(1, Math.ceil(sents.length / 2))), per = Math.ceil(sents.length / n);
    const cards = Array.from({ length: n }, (_, i) => sents.slice(i * per, i * per + per).join(' ')).filter(Boolean);
    const col = (typeof LBCOL !== 'undefined' && LBCOL[game]) || '#8a5a2b';
    // بطاقة تعريف اللعبة: رأس بلون اللعبة والخطوات تطلع ورا بعض
    const logo = (() => { const a = document.querySelector(`#allGames .game[data-game="${game}"] svg.logo`); return a ? a.outerHTML.replace(' class="logo"', ' class="gi2-ic"') : ''; })();
    ov(`<div class="gi2" data-g="${game}" style="--c:${col}"><div class="gi2-hd">${logo}<div><small>كيف تلعب</small><h2>${esc(gname(game))}</h2></div></div>
      <div class="gi2-steps">${cards.map((c, k) => `<div class="gi2-st" style="--i:${k}"><i>${k + 1}</i><p>${esc(c)}</p></div>`).join('')}</div>
      <div class="gi2-ft">${typeof tutHas === 'function' && tutHas(game) ? '<button class="btn" id="mtVid">الشرح بالفيديو</button>' : ''}<button class="btn yellow" id="mtGo">فهمت، يلا نلعب</button></div></div>`, 'metutov gi2ov');
    const $b = id => document.getElementById(id);
    if ($b('mtGo')) $b('mtGo').onclick = close;
    if ($b('mtVid')) $b('mtVid').onclick = () => { close(); tutOpen(game); };
  }

  // ===== لوحة علي بملف أي لاعب: التيم، الشارات، الفوزات والنقاط، الأغراض، اللقب =====
  async function admPanel(u, tab) {
    const box = document.getElementById('tmAdm'); if (!box) return;
    const tpost = (path, o) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ teamTok: teamTok(), pid: u.pid, ...o }) }).then(r => r.json()).catch(() => ({ err: 'صار خطأ' }));
    box.innerHTML = '<small class="memut">نحمّل…</small>';
    const [M, TD, PM, pk] = await Promise.all([meta().catch(() => ({ badges: [], items: [] })), fetch('/api/team').then(r => r.json()).catch(() => ({ cb: {}, cbcol: [] })), fetch('/api/prog/meta').then(r => r.json()).catch(() => ({})), tpost('/api/team/edit', { op: 'peek' })]);
    if (pk.err) { box.innerHTML = `<small class="memut">${esc(pk.err)}</small>`; return; }
    const me = pk.me || {}, haveB = new Set((me.b || []).map(x => x.id).concat((me.cb || []).map(x => x.id))), own = new Set([...(me.own || []), ...(me.extra || [])]), tm = me.team;
    const TABS = [['team', 'التيم'], ['gift', 'إهداء مجاني'], ['badge', 'الشارات'], ['stat', 'الفوزات والنقاط'], ['item', 'الأغراض'], ['title', 'لقب خاص']];
    const done = async (r, msg) => { if (r.err) return toast(r.err); try { sfx('pop'); } catch {} if (msg) toast(msg); const mb = box.closest('.mebox'), sc = mb ? mb.scrollTop : 0; await profile(u.mine ? 'me' : u.pid, tab); const mb2 = document.querySelector('#meOv .mebox'); if (mb2) mb2.scrollTop = sc; };
    const head = `<div class="tmtabs">${TABS.map(([k, t]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    let body = '';
    if (tab === 'team') body = `<small class="memut">${tm ? 'بالتيم، تقدر تغيّر دوره أو تسحب منه' : 'اختر دوره وأعطه، توصله الأغراض على طول وتتركب'}</small><div class="roles">${Object.entries(window.TMROLE || {}).map(([k, v]) => `<button type="button" data-role="${k}" class="${tm && tm.role === k ? 'on' : ''}">${esc(v)}</button>`).join('')}</div><div class="acts"><button class="btn yellow" id="tmGive">${tm ? 'غيّر الدور' : 'أعطه'}</button>${tm ? '<button class="btn" id="tmTake">اسحب منه</button>' : ''}</div>`;
    if (tab === 'badge') {
      const cb = Object.entries(TD.cb || {});
      body = `<small class="memut">اضغط على الشارة تعطيه أو تسحبها منه</small><div class="tmchips">${M.badges.map(b => `<button type="button" data-bd="${b.id}" class="${haveB.has(b.id) ? 'on' : ''}"><span class="rib rib-${b.id}">${esc(b.t)}</span></button>`).join('')}</div>
        <div class="mesec" style="font-size:1rem">شارات خاصة</div>${cb.length ? `<div class="tmchips">${cb.map(([id, b]) => `<button type="button" data-bd="${id}" class="${haveB.has(id) ? 'on' : ''}" title="${esc(b.d || '')}"><span class="rib rib-c" style="--rc:${esc(b.c)}">${esc(b.t)}</span><i data-cbdel="${id}" title="احذفها من الكل">✕</i></button>`).join('')}</div>` : '<small class="memut">ما سويت شارات خاصة للحين</small>'}
        <div class="tmform"><input id="cbT" maxlength="24" placeholder="اسم الشارة (مثل: أسطورة السيرفر)"><input id="cbD" maxlength="60" placeholder="وصف قصير (اختياري)"><div class="tmcols">${(TD.cbcol || []).map((c, i) => `<button type="button" data-col="${c}" class="${i ? '' : 'on'}" style="background:${c}"></button>`).join('')}</div><button class="btn yellow" id="cbNew">سوّ الشارة</button></div>`;
    }
    if (tab === 'stat') {
      const gs = typeof GNAME !== 'undefined' ? Object.keys(GNAME) : [];
      body = `<small class="memut">زيادة أو نقص (اكتب بالسالب للنقص). الحالي: ${N(me.wins || 0)} فوز · ${NN(me.pts || 0)} نقطة</small>
        <div class="tmform"><select id="stG"><option value="all">كل الألعاب (العام)</option>${gs.map(g => `<option value="${g}">${esc(gname(g))}${me.g && me.g[g] ? ` (${N(me.g[g].w)} فوز)` : ''}</option>`).join('')}</select>
        <label>فوزات <input id="stW" type="number" inputmode="numeric" placeholder="مثلاً 1 أو -1"></label><label>نقاط <input id="stP" type="number" inputmode="numeric" placeholder="مثلاً 50"></label>
        <label class="tmchk"><input type="checkbox" id="stLb"> النقاط تدخل بترتيب الأسبوع والشهر</label><input id="stWhy" maxlength="80" placeholder="السبب (ينكتب بسجل التيم)"><button class="btn yellow" id="stGo">طبّق</button></div>`;
    }
    if (tab === 'item') {
      const PI = PM.passItems || {}, shopIt = (M.items || []).filter(x => !x.only && x.k !== 'ludo');
      const chip = (id, t) => `<button type="button" data-it="${id}" class="${own.has(id) ? 'on' : ''}">${esc(t)}</button>`;
      body = `<small class="memut">اضغط تعطيه أو تسحب. اللي عنده الحين ملوّن</small><div class="mesec" style="font-size:1rem">أغراض الباس والمواسم</div><div class="tmchips txt">${Object.entries(PI).map(([id, t]) => chip(id, t)).join('')}</div>
        <div class="mesec" style="font-size:1rem">أغراض المتجر (مجاناً)</div><div class="tmchips txt">${shopIt.map(x => chip(x.id, x.t)).join('')}</div>`;
    }
    if (tab === 'gift') {
      const GK = window.GAKIND || 'bal', allIt = (M.items || []).filter(x => x.k !== 'ludo'), PI = PM.passItems || {}, cb = Object.entries(TD.cb || {});
      if ((GK === 'item' || GK === 'box') && !window.GACAT) { const c = await post('/api/bx', { op: 'cat' }).catch(() => null); if (c && c.items) window.GACAT = c; }
      const CAT = window.GACAT || { boxes: [], items: [] }, GB = window.GABX || (window.GABX = { b: 'hara', n: 1 });
      const seg = [['bal', 'رصيد'], ['item', 'غرض'], ['box', 'صناديق'], ['badge', 'شارة'], ['title', 'لقب']].map(([k, t]) => `<button type="button" data-gk="${k}" class="${GK === k ? 'on' : ''}">${t}</button>`).join('');
      const opt = (id, t, has) => `<option value="${esc(id)}"${has ? ' disabled' : ''}>${esc(t)}${has ? ' (عنده)' : ''}</option>`;
      const pick = GK === 'bal' ? `<div class="gf-amts">${[100, 250, 500, 1000, 5000].map(a => `<button type="button" data-ga="${a}">${en(a)}</button>`).join('')}</div><label>أو اكتب المبلغ <input id="gaN" type="number" inputmode="numeric" min="1" max="100000" placeholder="مثلاً 750"></label>`
        : GK === 'item' ? `<div class="gapk"><input type="search" id="gaQ" placeholder="دوّر باسم الغرض" value="${esc(window.GAQ || '')}"><div class="gapf" id="gaF"></div><div class="gapf" id="gaR"></div><div class="gasel" id="gaSel"></div><div class="gagrid" id="gaGrid"></div></div>`
        : GK === 'box' ? `<div class="gabox">${CAT.boxes.map(b => `<button type="button" data-gb="${b.id}" class="${GB.b === b.id ? 'on' : ''}">${window.bxChest ? bxChest(b.id) : ''}${esc(b.t.replace('صندوق ', ''))}</button>`).join('')}</div><div class="gf-amts">${[1, 3, 5, 10, 25].map(a => `<button type="button" data-gbn="${a}" class="${GB.n === a ? 'on' : ''}">${a}</button>`).join('')}</div><label>أو اكتب العدد <input id="gbN" type="number" inputmode="numeric" min="1" max="50" value="${GB.n}"></label><small class="memut">تنفتح له ببلاش وما تنحسب من حد اليوم. لين 50 بالمرة.</small>`
        : GK === 'badge' ? `<select id="gaIt"><option value="">اختر شارة</option><optgroup label="الشارات">${(M.badges || []).map(x => opt(x.id, x.t, haveB.has(x.id))).join('')}</optgroup>${cb.length ? `<optgroup label="شاراتك الخاصة">${cb.map(([id, x]) => opt(id, x.t, haveB.has(id))).join('')}</optgroup>` : ''}</select>`
        : `<input id="gaTt" maxlength="24" placeholder="اللقب، مثلاً: صاحب أسرع إيد">`;
      const GM = window.GAMODE || 'one', GT = window.GATO || 'room', curCode = typeof S !== 'undefined' && S && S.code ? S.code : '';
      const many = GM === 'many' ? `<div class="gf-seg">${[['room', 'اللي بغرفة'], ['top', 'أول بالترتيب'], ['uns', 'يوزرات']].map(([k, t]) => `<button type="button" data-gt="${k}" class="${GT === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        ${GT === 'room' ? `<label>كود الغرفة <input id="gmCode" maxlength="4" dir="ltr" value="${esc(curCode)}" placeholder="XXXX"></label>` : GT === 'top' ? `<div class="tmform" style="grid-template-columns:1fr 1fr;display:grid"><select id="gmPer" aria-label="الفترة"><option value="week">الأسبوع</option><option value="month">الشهر</option><option value="all">الكل</option></select><input id="gmN" type="number" min="1" max="50" value="10" aria-label="كم واحد"></div>` : '<label>اليوزرات <textarea id="gmUns" rows="2" dir="ltr" placeholder="@bushra @hamid"></textarea></label>'}
        <small class="memut">لين 50 واحد بالمرة. اللي عنده الغرض من قبل ينتخطى.</small>` : '';
      body = `<small class="memut">${GM === 'many' ? 'هدية وحدة لمجموعة مرة وحدة، بنفس رسالتك. مجانية وما لها حد، وتنكتب بسجل التيم.' : `هدية منك له، مجانية وما لها حد. توصله نافذة «وصلتك هدية» فيها رسالتك، وتنكتب بسجل التيم. رصيده الحين ${en(me.bal || 0)}`}</small>
        <div class="tmform"><div class="gf-seg">${[['one', 'له بس'], ['many', 'مجموعة']].map(([k, t]) => `<button type="button" data-gmd="${k}" class="${GM === k ? 'on' : ''}">${t}</button>`).join('')}</div>${many}<div class="gf-seg gf-seg5">${seg}</div>${pick}
        <label for="gaTxt">رسالتك له <small class="memut">تطلع له بنافذة الهدية</small></label><textarea id="gaTxt" maxlength="200" rows="3" placeholder="اكتب له اللي تبيه…"></textarea>
        <div class="gf-msgs">${['مبروك الفوز', 'على الجولة الحلوة', 'هدية من القلب', 'شكراً إنك معنا'].map(t => `<button type="button" data-gm="${t}">${t}</button>`).join('')}</div>
        <button class="btn yellow" id="gaGo">أهدِه</button></div>`;
    }
    if (tab === 'title') body = `<small class="memut">لقب له بس، يطلع تحت اسمه بالملف وبالعالم ويتلبس على طول</small><div class="tmform"><input id="ttT" maxlength="24" value="${esc(me.ctt || '')}" placeholder="مثلاً: صاحب أسرع إيد"><div class="acts"><button class="btn yellow" id="ttGo">حطه</button>${me.ctt ? '<button class="btn" id="ttDel">شيله</button>' : ''}</div></div>`;
    box.innerHTML = `${head}<div class="tmbody">${body}</div>`;
    const $ = id => document.getElementById(id), Q = sel => box.querySelectorAll(sel);
    Q('[data-tab]').forEach(b => b.onclick = () => admPanel(u, b.dataset.tab));
    if (tab === 'team') {
      let role = tm ? tm.role : null; const R = Q('[data-role]');
      R.forEach(b => b.onclick = () => { role = b.dataset.role; R.forEach(x => x.classList.toggle('on', x === b)); });
      $('tmGive').onclick = async () => { if (!role) return toast('اختر دوره أول'); const r = await tpost('/api/team/grant', { role }); if (!r.err) try { sfx('win'); } catch {} done(r, tm ? 'تغيّر دوره' : 'انضم للتيم ووصلته أغراضه'); };
      if ($('tmTake')) $('tmTake').onclick = async () => { if (!confirm(`تسحب أغراض التيم من ${u.n}؟`)) return; done(await tpost('/api/team/revoke', {}), 'انسحبت منه'); };
    }
    if (tab === 'badge') {
      Q('[data-bd]').forEach(b => b.onclick = async e => { if (e.target.dataset.cbdel) return; done(await tpost('/api/team/edit', { op: 'badge', id: b.dataset.bd, on: !b.classList.contains('on') })); });
      Q('[data-cbdel]').forEach(x => x.onclick = async e => { e.stopPropagation(); if (!confirm('تحذف هالشارة من الكل؟')) return; done(await tpost('/api/team/edit', { op: 'cbdel', id: x.dataset.cbdel }), 'انحذفت'); });
      let col = (TD.cbcol || [])[0]; const C = Q('[data-col]'); C.forEach(b => b.onclick = () => { col = b.dataset.col; C.forEach(x => x.classList.toggle('on', x === b)); });
      $('cbNew').onclick = async () => { const t = $('cbT').value.trim(); if (!t) return toast('اكتب اسم الشارة'); done(await tpost('/api/team/edit', { op: 'cbnew', t, d: $('cbD').value, c: col }), 'انسوت، اضغط عليها تعطيه'); };
    }
    if (tab === 'stat') $('stGo').onclick = async () => {
      const w = +$('stW').value || 0, p = +$('stP').value || 0; if (!w && !p) return toast('اكتب رقم');
      if (!confirm(`متأكد؟ ${w ? (w > 0 ? '+' : '') + w + ' فوز ' : ''}${p ? (p > 0 ? '+' : '') + p + ' نقطة' : ''} لـ${u.n}`)) return;
      done(await tpost('/api/team/edit', { op: 'stat', g: $('stG').value, w, pts: p, lb: $('stLb').checked, why: $('stWhy').value }), 'تعدّل');
    };
    if (tab === 'gift') {
      const GK = window.GAKIND || 'bal';
      const redraw = () => { const t = $('gaTxt').value; admPanel(u, 'gift').then(() => { const x = document.getElementById('gaTxt'); if (x) x.value = t; }); };
      Q('[data-gk]').forEach(b => b.onclick = () => { window.GAKIND = b.dataset.gk; redraw(); });
      Q('[data-gmd]').forEach(b => b.onclick = () => { window.GAMODE = b.dataset.gmd; redraw(); });
      Q('[data-gt]').forEach(b => b.onclick = () => { window.GATO = b.dataset.gt; redraw(); });
      Q('[data-ga]').forEach(b => b.onclick = () => { $('gaN').value = b.dataset.ga; });
      Q('[data-gm]').forEach(b => b.onclick = () => { $('gaTxt').value = b.dataset.gm; });
      if (GK === 'box') {
        const GB = window.GABX;
        Q('[data-gb]').forEach(b => b.onclick = () => { GB.b = b.dataset.gb; Q('[data-gb]').forEach(x => x.classList.toggle('on', x === b)); });
        Q('[data-gbn]').forEach(b => b.onclick = () => { GB.n = +b.dataset.gbn; $('gbN').value = GB.n; Q('[data-gbn]').forEach(x => x.classList.toggle('on', x === b)); });
        $('gbN').oninput = () => { GB.n = Math.round(+$('gbN').value || 0); Q('[data-gbn]').forEach(x => x.classList.toggle('on', +x.dataset.gbn === GB.n)); };
      }
      if (GK === 'item') { // اختيار الغرض بصورته: المتجر + الباس + كل أغراض الصناديق
        const CAT = window.GACAT || { items: [] }, RC = window.bxRC || [], RN = window.bxRN || [], nm = u.n || 'اسمك';
        const L = (M.items || []).filter(x => x.k !== 'ludo').map(x => ({ id: x.id, t: x.t + (x.only ? ' (خاص)' : ''), k: x.k, g: 'shop', has: own.has(x.id) }))
          .concat(Object.entries(PM.passItems || {}).map(([id, t]) => ({ id, t, k: id.split(':')[0], g: 'pass', has: own.has(id) })))
          .concat(CAT.items.map(x => ({ id: x.id, t: x.t, k: x.k, g: 'bx', r: x.r, v: x.v, left: x.left, has: x.left === 0, mine: own.has(x.id) })));
        const KF = [['all', 'الكل'], ['fr', 'إطارات'], ['nc', 'ألوان أسماء'], ['bn', 'بنرات'], ['tt', 'ألقاب'], ['au', 'هالات'], ['en', 'دخلات'], ['oth', 'غيرها'], ['pass', 'الباس'], ['bx', 'الصناديق']];
        const pvOf = x => { if (x.k === 'en' && window.enPv) return enPv(x.id, nm); if (x.k === 'au' && window.auPv) return auPv(x.id, nm); if (x.g === 'bx' && window.bxPv) return bxPv(x.id, x.t, nm); const v = x.id.slice(x.k.length + 1);
          return x.k === 'fr' ? `<span class="nf nf-${v}">${esc(nm)}</span>` : x.k === 'nc' ? `<span class="menc"><span ${ncAttr(x.id)}>${esc(nm)}</span></span>` : x.k === 'bn' ? `<span class="mebn bn-${v}"><i>${esc([...String(nm)][0] || '؟')}</i></span>` : x.k === 'bsk' ? `<span class="mebsk k-${v}"></span>` : x.k === 'bfx' ? `<span class="mebfx k-${v}"></span>` : x.k === 'unot' ? `<span class="meunot ut-${v}"></span>` : x.k === 'rd' ? `<span class="merd rdv v-${v}"></span>` : x.k === 'tb' ? tmBadge('team') : x.k === 'cb' ? `<span class="mecbp ${x.id.replace(':', '-')}"></span>` : x.k === 'tt' ? `<span class="mett">${esc(x.t)}</span>` : `<span class="meludo ml-${v}"></span>`; };
        let lim = 60;
        const draw = () => {
          const F = window.GAF || 'all', R = window.GAR == null ? -1 : window.GAR, q = (window.GAQ || '').trim(), sel = window.GAIT;
          $('gaF').innerHTML = KF.map(([k, t]) => `<button type="button" data-gf="${k}" class="${F === k ? 'on' : ''}">${t}</button>`).join('');
          $('gaR').innerHTML = F === 'all' || F === 'bx' || ['fr', 'nc', 'bn', 'tt'].includes(F) ? [-1, 0, 1, 2, 3, 4, 5].map(r => `<button type="button" data-gr="${r}" class="${R === r ? 'on' : ''}"${r >= 0 ? ` style="border-color:${RC[r]};${R === r ? `background:${RC[r]}` : `color:${RC[r]}`}"` : ''}>${r < 0 ? 'كل الندرات' : RN[r]}</button>`).join('') : '';
          const A = L.filter(x => (F === 'all' || (F === 'pass' ? x.g === 'pass' : F === 'bx' ? x.g === 'bx' : F === 'oth' ? !['fr', 'nc', 'bn', 'tt', 'au', 'en'].includes(x.k) && x.g !== 'bx' : x.k === F)) && (R < 0 || x.r === R) && (!q || x.t.includes(q)));
          $('gaGrid').innerHTML = A.slice(0, lim).map(x => `<button type="button" class="gatile${sel && sel.id === x.id ? ' on' : ''}${x.has ? ' has' : ''}" data-gi="${esc(x.id)}"${x.g === 'bx' ? ` style="--rc:${RC[x.r]}"` : ''}><span class="gapv">${pvOf(x)}</span>${esc(x.t)}<i>${x.g === 'bx' ? `${RN[x.r]} · ${en(x.v)}${x.left != null ? ` · باقي ${en(x.left)}` : ''}${x.mine ? ' · عنده' : ''}` : x.has ? 'عنده' : x.g === 'pass' ? 'الباس' : 'المتجر'}</i></button>`).join('') + (A.length > lim ? `<button type="button" class="gamore" id="gaMore">المزيد (${en(A.length - lim)})</button>` : '') || '<small class="memut">ما فيه شي بهالفلتر</small>';
          $('gaSel').textContent = sel ? `المختار: ${sel.t}` : `${en(A.length)} غرض، اضغط على واحد`;
          box.querySelectorAll('[data-gf]').forEach(b => b.onclick = () => { window.GAF = b.dataset.gf; if (!['all', 'bx', 'fr', 'nc', 'bn', 'tt'].includes(window.GAF)) window.GAR = -1; lim = 60; draw(); });
          box.querySelectorAll('[data-gr]').forEach(b => b.onclick = () => { window.GAR = +b.dataset.gr; lim = 60; draw(); });
          box.querySelectorAll('[data-gi]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.gi); if (!x) return; if (x.has) return toast(x.g === 'bx' ? 'خلصت نسخه بالموسم' : 'عنده هالغرض من قبل'); window.GAIT = { id: x.id, t: x.t }; draw(); });
          const mo = $('gaMore'); if (mo) mo.onclick = () => { lim += 60; draw(); };
        };
        let qt; $('gaQ').oninput = () => { clearTimeout(qt); qt = setTimeout(() => { window.GAQ = $('gaQ').value; lim = 60; draw(); }, 200); };
        draw();
      }
      $('gaGo').onclick = async () => {
        const txt = $('gaTxt').value.trim(), o = { op: 'gift', kind: GK, txt, msg: -1 }; let what;
        if (GK === 'bal') { o.amt = Math.round(+$('gaN').value || 0); if (!o.amt) return toast('اختر المبلغ'); what = `${en(o.amt)} رصيد`; }
        else if (GK === 'title') { o.t = $('gaTt').value.trim(); if (!o.t) return toast('اكتب اللقب'); what = `لقب «${o.t}»`; }
        else if (GK === 'box') { const GB = window.GABX || {}; o.box = GB.b; o.bn = Math.round(+GB.n || 0); if (!o.box) return toast('اختر الصندوق'); if (o.bn < 1 || o.bn > 50) return toast('العدد من 1 إلى 50'); const b = ((window.GACAT || {}).boxes || []).find(x => x.id === o.box); what = `${en(o.bn)} × ${b ? b.t : 'صندوق'}`; }
        else if (GK === 'item') { const it = window.GAIT; if (!it) return toast('اختر الغرض'); o.id = it.id; what = `«${it.t}»`; }
        else { o.id = $('gaIt').value; if (!o.id) return toast('اختر الشارة'); what = `«${$('gaIt').selectedOptions[0].textContent}»`; }
        if ((window.GAMODE || 'one') === 'many') {
          const to = window.GATO || 'room', g = { ...o, op: 'giftmany', to };
          if (to === 'room') { g.code = ($('gmCode').value || '').trim(); if (g.code.length !== 4) return toast('اكتب كود الغرفة'); }
          else if (to === 'top') { g.per = $('gmPer').value; g.n = +$('gmN').value || 10; }
          else { g.uns = ($('gmUns').value || '').split(/[\s,،]+/).filter(Boolean); if (!g.uns.length) return toast('اكتب اليوزرات'); }
          const who = to === 'room' ? `كل اللي بغرفة ${g.code.toUpperCase()}` : to === 'top' ? `أول ${g.n} بترتيب ${({ week: 'الأسبوع', month: 'الشهر', all: 'الكل' })[g.per]}` : `${g.uns.length} يوزر`;
          if (!confirm(`تهدي ${who} ${what} مجاناً؟`)) return;
          const r = await tpost('/api/team/edit', g); if (r.err) return toast(r.err);
          if (window.ggSum) return ggSum(r); try { sfx('coin'); } catch {} return toast(`وصلت الهدية لـ${r.n}${r.skip ? `، وانتخطى ${r.skip} عندهم من قبل` : ''}`);
        }
        if (!confirm(`تهدي ${u.n} ${what} مجاناً؟`)) return;
        done(await tpost('/api/team/edit', o), 'وصلته الهدية');
      };
    }
    if (tab === 'item') Q('[data-it]').forEach(b => b.onclick = async () => done(await tpost('/api/team/edit', { op: 'item', id: b.dataset.it, on: !b.classList.contains('on') })));
    if (tab === 'title') { $('ttGo').onclick = async () => done(await tpost('/api/team/edit', { op: 'title', t: $('ttT').value }), 'انحط اللقب'); if ($('ttDel')) $('ttDel').onclick = async () => done(await tpost('/api/team/edit', { op: 'title', t: '' }), 'انشال'); }
  }
  // وصلته هدية التيم
  window.teamGift = m => {
    const R = (window.TMROLE || {})[m.role] || 'تيم ترتيب';
    if (!m.fresh) { toast(`${m.by} غيّر دورك بالتيم: ${R}`); return; }
    const me = (S && S.players && S.players.find(x => x.id === S.me)) || {}, n = esc(me.name || (typeof store !== 'undefined' && store.get('tarteeb-name')) || 'اسمك');
    try { sfx('win'); } catch {}
    ov(`<div class="tmg"><i class="tmb big"></i><h2>صرت من تيم ترتيب</h2><p>${esc(m.by)} ضمّك للتيم بدور <b>${esc(R)}</b>، وهذي أغراضك لابسها الحين:</p>
      <ul><li>${tmBadge(m.role)} شارة التيم جنب اسمك بكل مكان</li><li><span class="nf nf-tm-aurora">${n}</span> إطار الشفق</li><li><span class="nct nct-aurora">${n}</span> لون اسمك بالشات</li><li><span class="mett tmt"><span>${esc(R)}</span></span> لقبك تحت اسمك</li><li>بشت التيم وتاج الكريستال لشخصيتك بالعالم</li></ul>
      <div class="mebtns"><button class="btn yellow" id="tmgMe">شوف ملفي</button><button class="btn" id="tmgShop">غيّر أغراضي</button></div></div>`, 'tmgift');
    document.getElementById('tmgMe').onclick = () => profile('me'); document.getElementById('tmgShop').onclick = () => shop();
  };
  // ===== اليوزر: @اسم ثابت ربعك يضيفونك فيه =====
  const unLine = (u, mine) => u.un ? `<div class="meun"><bdi dir="ltr">@${esc(u.un)}</bdi>${mine ? '<button type="button" id="unEd" class="meunb">تعديل</button>' : `<button type="button" class="meunb" data-uncp="${esc(u.un)}" onclick="navigator.clipboard&&navigator.clipboard.writeText('@'+this.dataset.uncp).then(()=>toast('انتسخ اليوزر'))">نسخ</button>`}</div>` : mine && !IN_DISCORD ? '<div class="meun"><button type="button" id="unEd" class="meunb new">اختر يوزر عشان ربعك يضيفونك</button></div>' : '';
  function unEdit(cur, done) {
    const m = document.createElement('div'); m.className = 'overlay unmodal';
    m.innerHTML = `<form class="unbox"><h3>${cur ? 'غيّر يوزرك' : 'اختر يوزرك'}</h3><p>اسمك يقدر يتكرر، بس اليوزر لك بروحك. ربعك يكتبونه ويضيفونك.</p>
      <label class="unin"><span dir="ltr">@</span><input dir="ltr" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ali" value="${esc(cur)}"></label>
      <small class="unmsg">من 3 إلى 15، يبدأ بحرف إنجليزي، وفيه حروف وأرقام و _ و .${cur ? '<br>تقدر تغيّره مرة كل 7 أيام' : ''}</small>
      <div class="unact"><button type="submit" class="btn yellow">احفظ</button><button type="button" class="btn" data-x>إلغاء</button></div></form>`;
    const inp = m.querySelector('input'), msg = m.querySelector('.unmsg'), f = m.querySelector('form'), x = () => { m.remove(); };
    m.querySelector('[data-x]').onclick = x; m.onclick = e => { if (e.target === m) x(); };
    let t; inp.oninput = () => { inp.value = inp.value.replace(/[^A-Za-z0-9_.]/g, ''); clearTimeout(t); const v = inp.value; if (v.length < 3) { msg.className = 'unmsg'; return; } t = setTimeout(async () => { const r = await post('/api/uname', { op: 'check', un: v }).catch(e => ({ err: 'ما ضبط' })); if (inp.value !== v) return; msg.textContent = r.err || (v.toLowerCase() === cur.toLowerCase() ? 'هذا يوزرك الحالي' : 'متاح'); msg.className = 'unmsg ' + (r.err ? 'bad' : 'ok'); }, 350); };
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('[type=submit]'); b.disabled = true; const r = await post('/api/uname', { op: 'set', un: inp.value }).catch(() => ({ err: 'ما ضبط' })); b.disabled = false; if (r.err) { msg.textContent = r.err; msg.className = 'unmsg bad'; return; } toast('صار يوزرك @' + r.un); x(); done && done(r.un); };
    document.body.appendChild(m); setTimeout(() => inp.focus(), 50);
  }
  window.meUnEdit = unEdit;
  // ===== الأصدقاء (ربعي) =====
  const FAPI = o => post('/api/friends', o);
  async function frBtn(u) {
    const mb = document.querySelector('#meOv .mebtns'); if (!mb) return;
    const b = document.createElement('button'); b.className = 'btn yellow'; b.textContent = '…'; mb.prepend(b);
    let on = false; try { const d = await FAPI({ op: 'list' }); on = (d.list || []).some(x => x.pid === u.pid); } catch {}
    const paint = () => { b.textContent = on ? 'من ربعك ✓' : 'ضيفه لربعك'; b.className = 'btn ' + (on ? '' : 'yellow'); };
    paint(); b.onclick = async () => { const r = await FAPI({ op: on ? 'del' : 'add', pid: u.pid }).catch(() => ({ err: 'ما ضبط' })); if (r.err) return toast(r.err); on = !on; paint(); toast(on ? 'انضاف لربعك، لو ضافك بعد تشوفون بعض أونلاين' : 'انشال من ربعك'); };
  }
  // ربعي: عمود صور على الجنب، وتضغط أي صورة تطلع بطاقته
  const FRU = {}; // كاش أرقام الملفات
  const gIcon = g => { const l = document.querySelector(`#allGames .game[data-game="${g}"] svg.logo`); return l ? l.outerHTML.replace(' class="logo"', '') : ''; };
  const en = n => Number(n || 0).toLocaleString('en-US');
  async function friends() {
    loading();
    let d; try { d = await FAPI({ op: 'list' }); } catch { return ov('<div class="meload">ما قدرنا نجيب ربعك</div>'); }
    if (d.err) return ov(`<div class="meempty"><b>${esc(d.err)}</b><p>العب جولة وحدة عشان يصير لك ملف.</p></div>`);
    const L = [...(d.list || [])].sort((a, b) => (b.on && b.mut) - (a.on && a.mut) || (b.mut - a.mut) || a.n.localeCompare(b.n, 'ar'));
    const onN = L.filter(x => x.on && x.mut).length;

    const live = x => x.on && x.mut;
    const rail = L.map((x, i) => `${i > 0 && live(L[i - 1]) && !live(x) ? '<hr>' : ''}<button type="button" class="fr3-p${live(x) ? ' on' : ''}${x.mut ? '' : ' wait'}" data-i="${i}" title="${esc(x.n)}" aria-label="${esc(x.n)}">${av(x)}<i></i></button>`).join('');
    const o = ov(`<div class="fr3"><div class="fr3-rail" role="tablist">${rail}<button type="button" class="fr3-add" data-i="add" aria-label="أضف صديق">+</button></div>
      <div class="fr3-main"><div class="fr3-hd"><h2>ربعي</h2><span class="fr3-pill${onN ? '' : ' z'}">${en(onN)} أونلاين</span></div><div class="fr3-card" id="fr3Card"></div></div></div>`, 'mepro fr3ov');
    const card = o.querySelector('#fr3Card');
    const now = x => {
      if (!x.mut) return { ic: '', t: 'ما ضافك للحين', s: 'مايبان لك وين هو إلا لو ضايفك بعد' };
      if (!x.on) return { ic: '', t: 'أوفلاين', s: 'أول ما يدخل تشوفه هنا' };
      const w = x.w || {};
      if (w.world) return { ic: '', t: 'بعالم ترتيب', s: 'يتمشى بالعالم', on: 1 };
      if (w.game) return { ic: gIcon(w.game), t: `${w.phase === 'lobby' ? 'باللوبي' : 'يلعب'} ${gname(w.game)}`, s: [w.rc && !w.pass ? `غرفة ${w.rc}` : '', w.max ? `${w.n} / ${w.max}` : '', w.phase !== 'lobby' ? 'بنص جولة' : ''].filter(Boolean).join(' · '), on: 1 };
      return { ic: '', t: 'أونلاين', s: 'بالرئيسية', on: 1 };
    };
    const play = '<svg viewBox="0 0 20 20" width="20" height="20"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg>';
    function addPane() {
      card.innerHTML = `<div class="fr3-tip"><b>${L.length ? 'ضيف واحد من ربعك' : 'ما عندك ربع للحين'}</b><p>اكتب يوزره، ولما يضيفك هو بعد تشوفون بعض أونلاين وتقدرون تدعون بعض.</p>
        <form class="fr3-addf"><label class="unin"><span dir="ltr">@</span><input dir="ltr" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ali"></label><button class="btn yellow" type="submit">أضف</button></form>
        <div class="fr3-me">${d.myUn ? `<span>يوزرك: <bdi dir="ltr">@${esc(d.myUn)}</bdi></span><button type="button" class="btn sm" id="fr3Cp">انسخه</button>` : `<span>ما عندك يوزر للحين، ربعك ما يقدرون يضيفونك فيه</span><button type="button" class="btn sm yellow" id="fr3Un">اختر يوزر</button>`}</div>
        <p class="fr3-or">أو افتح ملف أي لاعب واضغط «ضيفه لربعك».</p><button type="button" class="btn" id="fr3Lb">افتح الترتيب</button></div><div id="invBox"></div>`;
      invBox(card.querySelector('#invBox'), d.myUn, v => { d.myUn = v; addPane(); });
      card.classList.remove('sw'); void card.offsetWidth; card.classList.add('sw');
      card.querySelector('#fr3Lb').onclick = () => board();
      const cp = card.querySelector('#fr3Cp'); if (cp) cp.onclick = () => navigator.clipboard.writeText('@' + d.myUn).then(() => toast('انتسخ يوزرك، ارسله لربعك'), () => toast('@' + d.myUn));
      const ue = card.querySelector('#fr3Un'); if (ue) ue.onclick = () => unEdit('', v => { d.myUn = v; addPane(); });
      const f = card.querySelector('.fr3-addf'), inp = f.querySelector('input'); inp.oninput = () => { inp.value = inp.value.replace(/[^A-Za-z0-9_.@]/g, ''); };
      f.onsubmit = async e => { e.preventDefault(); const v = inp.value.replace(/^@/, '').trim(); if (!v) return inp.focus(); const b = f.querySelector('button'); b.disabled = true;
        const r = await FAPI({ op: 'add', un: v }).catch(() => ({ err: 'ما ضبط' })); b.disabled = false; if (r.err) return toast(r.err);
        toast('انضاف لربعك، لو ضافك بعد تشوفون بعض أونلاين'); friends(); };
      if (!matchMedia('(pointer:coarse)').matches) inp.focus();
    }
    async function show(i) {
      o.querySelectorAll('.fr3-rail button').forEach(b => b.classList.toggle('sel', b.dataset.i === String(i)));
      if (i === 'add') return addPane();
      const x = L[i], n = now(x), w = x.w || {};
      const inMine = typeof S !== 'undefined' && S && w.rc && S.code === w.rc, canInv = live(x) && !inMine, canJoin = live(x) && w.rc && !w.pass && !inMine && (w.code || !w.lock), jl = w.code ? 'ادخل معه' : 'تفرّج وادخل الجولة الجاية', canAsk = live(x) && w.rc && !inMine && !canJoin;
      card.innerHTML = `<div class="fr3-who">${av(x, ' big')}<div><b>${esc(x.n)}</b>${x.un ? `<bdi class="fr3-un" dir="ltr">@${esc(x.un)}</bdi>` : ''}<small class="${n.on ? 'on' : ''}">${live(x) ? 'أونلاين' : x.mut ? 'أوفلاين' : 'ينتظر يضيفك'}</small></div></div>
        <div class="fr3-now${n.on ? ' on' : ''}"><span class="fr3-ic">${n.ic || (n.on ? play : '')}</span><div><b>${esc(n.t)}</b>${n.s ? `<small>${esc(n.s)}</small>` : ''}</div></div>
        <div class="fr3-st" id="fr3St"><span><b>…</b>نقطة</span><span><b>…</b>فوز</span><span><b>…</b>المستوى</span></div>
        <div class="fr3-acts">${canInv ? `<button class="btn yellow fi-shine" data-fi="${esc(x.pid)}">${d.inRoom ? 'ادعه لغرفتي' : 'سوّ غرفة وادعه'}</button>` : ''}${canJoin ? `<button class="btn red" data-fj="${esc(w.rc)}">${jl}</button>` : ''}${canAsk ? `<button class="btn red" data-fa="${esc(x.pid)}">اطلب يدخلني</button>` : ''}${x.mut ? `<button class="btn gfbtn" data-fg="${esc(x.pid)}">أهدِه</button><button class="btn chbtn" data-fc="${esc(x.pid)}">تحداه</button>` : ''}${x.mut && live(x) && !IN_DISCORD ? `<button class="btn trbtn" data-ft="${esc(x.pid)}">تبادل</button>` : ''}<button class="btn" data-fp="${esc(x.pid)}">الملف</button></div>`;
      card.classList.remove('sw'); void card.offsetWidth; card.classList.add('sw');
      card.querySelector('[data-fp]').onclick = () => profile(x.pid);
      const fg = card.querySelector('[data-fg]'); if (fg) fg.onclick = () => giftDlg({ to: x });
      const fc = card.querySelector('[data-fc]'); if (fc) fc.onclick = () => chalDlg(x);
      const ft = card.querySelector('[data-ft]'); if (ft) ft.onclick = () => { close(); window.bxTrade && bxTrade(x.pid); };
      const fi = card.querySelector('[data-fi]'); if (fi) fi.onclick = async () => { fi.disabled = true; const r = window.frInvite ? await frInvite(x.pid) : await FAPI({ op: 'invite', pid: x.pid }).catch(() => ({ err: 'ما ضبط' })); if (r.quiet) { fi.disabled = false; return; } toast(r.err || 'انرسلت الدعوة، ننتظر رده'); if (!r.err) { fi.textContent = 'انرسلت...'; fi.classList.add('sent'); d.inRoom = true; } else fi.disabled = false; };
      const fa = card.querySelector('[data-fa]'); if (fa) fa.onclick = async () => { fa.disabled = true; const r = await frAsk(x.pid); toast(r.err || 'انرسل طلبك، أول ما يقبل تدخل على طول'); if (!r.err) { fa.textContent = 'انرسل الطلب...'; fa.classList.add('sent'); } else fa.disabled = false; };
      const fj = card.querySelector('[data-fj]'); if (fj) fj.onclick = () => { close(); const name = myName(); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); } if (S && S.code) send({ t: 'leave' }); session = {}; lastJoin = { t: 'join', name, code: fj.dataset.fj, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin); };
      let u = FRU[x.pid]; if (!u) { try { u = FRU[x.pid] = await fetch('/api/u/' + encodeURIComponent(x.pid)).then(r => r.ok ? r.json() : null); } catch {} }
      const st = card.querySelector('#fr3St'); if (!st) return;
      if (!u) { st.remove(); return; }
      st.innerHTML = `<span><b>${en(u.pts)}</b>نقطة</span><span><b>${en(u.wins)}</b>فوز</span><span><b>${en(u.lvl)}</b>المستوى</span>`;
    }
    o.querySelectorAll('.fr3-rail button').forEach(b => b.onclick = () => show(b.dataset.i === 'add' ? 'add' : +b.dataset.i));
    show(L.length ? 0 : 'add');
  }
  window.meFriends = friends;

  // ===== سجل السهرات =====
  const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const nTitle = x => x.live ? 'سهرة بث' : 'سهرة ' + WD[new Date(x.t).getDay()];
  const nDate = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  async function nights(u, mine) {
    loading();
    let d = null; try { d = await fetch('/api/nh/' + encodeURIComponent(u.pid)).then(r => r.ok ? r.json() : null); } catch {}
    if (!d) return ov('<div class="meload">ما قدرنا نجيب السهرات</div>');
    ov(`<div class="melb nh"><div class="nh-top"><h2>${mine ? 'سهراتي' : 'سهرات ' + esc(u.n)}</h2><button type="button" class="btn sm" id="nhBack">رجوع للملف</button></div>
      <div class="nh-st"><div class="k"><b>${d.n}</b><small>سهرة ${mine ? 'لعبتها' : 'لعبها'}</small></div><div class="y"><b>${d.champ}</b><small>بطل السهرة</small></div><div><b class="sm">${d.best ? esc(gname(d.best)) : '-'}</b><small>${mine ? 'أقوى لعبة لك' : 'أقوى لعبة له'}</small></div></div>
      ${d.list.length ? `<div class="nh-list">${d.list.map((x, i) => `<button type="button" class="nh-row${x.pl === 1 ? ' w' : ''}" data-ni="${i}"><b class="nh-pl" dir="ltr">${x.pl}</b><span class="nh-tx"><b>${nTitle(x)}</b><small dir="ltr">${nDate(x.t)} · ${x.g.length} games · ${x.mins} min</small></span>${x.pl === 1 ? '<i class="nh-tag y">بطل</i>' : x.live ? '<i class="nh-tag v">بث</i>' : ''}<b class="nh-pts" dir="ltr">${x.pts}</b></button>`).join('')}</div><small class="memut">الرقم على اليمين ${mine ? 'مركزك' : 'مركزه'}، وعلى اليسار النقاط بالسهرة. ينحفظ آخر 30 سهرة.</small>`
        : `<div class="meempty"><b>ما فيه سهرات للحين</b><p>${mine ? 'جهّز سهرة من لوبي أي غرفة، وتنحفظ هنا أول ما تخلص.' : 'أول ما يلعب سهرة تطلع هنا.'}</p></div>`}</div>`, 'mepro');
    document.getElementById('nhBack').onclick = () => profile(mine ? 'me' : u.pid);
    document.querySelectorAll('#meOv [data-ni]').forEach(b => b.onclick = () => nightOne(u, mine, d.list[+b.dataset.ni]));
  }
  function nightOne(u, mine, x) {
    const c = x.champ || { n: '؟', pts: 0 }, cw = x.rows[0] || { gw: 0 }, me = mine ? 'أنت' : esc(u.n);
    ov(`<div class="nh-one"><small>${nTitle(x)} · <span dir="ltr">${nDate(x.t)} · ${x.mins} min</span></small>
      <div class="nh-ch"><span class="meav big" style="background:${avCol(c.n)}">${esc([...String(c.n)][0] || '؟')}</span><div><b>${esc(c.n)} ${x.pl === 1 ? '(' + me + ')' : ''}</b><small>بطل السهرة · <span dir="ltr">${c.pts}</span> نقطة · فاز بـ<span dir="ltr">${cw.gw}</span> ${cw.gw === 1 ? 'لعبة' : 'ألعاب'}</small></div></div>
      <div class="nh-box">${x.rows.map((r, i) => `<div class="${r.n === u.n ? 'me' : ''}"><span><span dir="ltr">${i + 1}.</span> ${esc(r.n)}${r.n === u.n ? ' (' + me + ')' : ''}</span><b dir="ltr">${r.pts}</b></div>`).join('')}</div>
      <div class="nh-box"><small>مين فاز بكل لعبة</small>${x.res.map(r => `<div><span>${esc(gname(r.g))}${r.x2 ? ' x2' : ''}</span><span>${esc((r.w || []).join('، ') || 'محد')}</span></div>`).join('')}</div>
      <div class="mebtns"><button type="button" class="btn green" id="nhAgain">سوّها مرة ثانية</button><button type="button" class="btn" id="nhBk">ارجع</button></div>
      <small class="memut">«سوّها مرة ثانية» تفتح غرفة جديدة فيها نفس الألعاب بنفس الترتيب.</small></div>`, 'mepro');
    document.getElementById('nhBk').onclick = () => nights(u, mine);
    document.getElementById('nhAgain').onclick = () => { close(); if (window.nightAgain) nightAgain(x.g, x.x2 !== false); };
  }

  // ===== تحدي صديق على رصيد =====
  let CI = null; // آخر معلومات التحدي
  const chalInfo = async () => (CI = await post('/api/chal', { op: 'list' }).catch(() => ({ err: 'ما ضبط' })));
  async function chalDlg(x) {
    const I = await chalInfo(); if (I.err) return toast(I.err);
    const pref = ['bomb', 'chess', 'flags', 'typing', 'ludo', 'baloot', 'uno', 'hive', 'boxing'], G = [...pref.filter(g => I.games.includes(g)), ...I.games.filter(g => !pref.includes(g))];
    let g = G[0], amt = 250, all = false; const h = (I.list.find(c => c.n === x.n) || {}).h2h;
    const m = document.createElement('div'); m.className = 'overlay gf-ov';
    const draw = () => {
      const show = all ? G : G.slice(0, 6);
      m.innerHTML = `<div class="gf-box ch-box"><button type="button" class="gf-x" data-x aria-label="إغلاق">✕</button>
        <div class="gf-to">${av(x)}<div><small>تتحدى</small><b>${esc(x.n)}</b></div><span class="ch-h2h" id="chH">${h ? `بينكم: <span dir="ltr">${h.w}</span> لك · <span dir="ltr">${h.l}</span> له` : ''}</span></div>
        <div class="gf-lbl">باي لعبة؟</div><div class="ch-gs">${show.map(k => `<button type="button" data-g="${k}" class="${k === g ? 'on' : ''}">${esc(gname(k))}</button>`).join('')}${all ? '' : '<button type="button" data-all class="ch-more">ألعاب ثانية</button>'}</div>
        <div class="gf-lbl">على كم؟ <small>كل واحد يحط نفس المبلغ</small></div><div class="gf-amts">${I.amts.map(a => `<button type="button" data-a="${a}" class="${a === amt ? 'on' : ''}">${a}</button>`).join('')}</div>
        <div class="ch-pot"><span>اللي يفوز ياخذ</span><b dir="ltr">${amt * 2}</b></div>
        <button type="button" class="btn green gf-send" id="chGo"${!I.left ? ' disabled' : ''}>${I.left ? 'أرسل التحدي' : 'خلصت تحديات اليوم'}</button>
        <small class="memut">المبلغ ينحجز من رصيدك لين يرد. إذا رفض أو ما رد خلال 10 دقايق يرجع لك. باقي لك اليوم <span dir="ltr">${I.left}</span> من 3. رصيد بس، الترتيب ما يتأثر.</small></div>`;
      m.querySelector('[data-x]').onclick = () => m.remove();
      m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { g = b.dataset.g; draw(); });
      const ma = m.querySelector('[data-all]'); if (ma) ma.onclick = () => { all = true; draw(); };
      m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { amt = +b.dataset.a; draw(); });
      m.querySelector('#chGo').onclick = async e => {
        e.target.disabled = true; const r = await post('/api/chal', { op: 'send', pid: x.pid, amt, g }).catch(() => ({ err: 'ما ضبط' }));
        if (r.err) { e.target.disabled = false; return toast(r.err); }
        try { sfx('coin'); } catch {} toast(`وصل التحدي لـ${x.n}، ننتظر رده`); m.remove();
      };
    };
    m.onclick = e => { if (e.target === m) m.remove(); };
    draw(); document.body.appendChild(m);
  }
  window.chalDlg = chalDlg;
  function chalPop(c) {
    const h = c.h2h || { w: 0, l: 0 };
    ov(`<div class="tmg ch-got"><small class="memut">وصلك تحدي</small><h2>${esc(c.n)} يتحداك بـ${esc(gname(c.g))}</h2><div class="ch-pot"><span>كل واحد يحط</span><b dir="ltr">${c.amt}</b></div>
      <small class="memut">اللي يفوز ياخذ <span dir="ltr">${c.amt * 2}</span>. بينكم: <span dir="ltr">${h.w}</span> لك · <span dir="ltr">${h.l}</span> له</small>
      <div class="mebtns"><button class="btn green" id="chYes">قبلت، يلا</button><button class="btn" id="chNo">مو الحين</button></div></div>`, 'tmgift');
    try { sfx('ding'); } catch {}
    document.getElementById('chNo').onclick = async () => { await post('/api/chal', { op: 'no', id: c.id }).catch(() => {}); close(); };
    document.getElementById('chYes').onclick = async e => {
      e.target.disabled = true; const r = await post('/api/chal', { op: 'yes', id: c.id }).catch(() => ({ err: 'ما ضبط' }));
      if (r.err) { e.target.disabled = false; return toast(r.err); }
      close(); if (window.goRoom) goRoom(r.code); toast('دخلت غرفة التحدي، ننتظر ربعك');
    };
  }
  function chalRes(m) {
    const h = m.h2h;
    ov(`<div class="tmg ch-got"><small class="memut">بعد التحدي</small><h2>${m.draw ? 'رجع المبلغ' : m.win ? 'فزت التحدي' : 'خسرت التحدي'}</h2>
      <p>${m.draw ? `${esc(m.why || 'ما انحسم')}، رجع لك <b dir="ltr">${m.amt}</b>` : m.win ? `أخذت <b dir="ltr">${m.amt}</b> رصيد من تحديك مع ${esc(m.n)}` : `راح <b dir="ltr">${m.amt}</b> لـ${esc(m.n)}`}</p>
      ${h ? `<span class="ch-h2h">بينكم: <span dir="ltr">${h.w}</span> لك · <span dir="ltr">${h.l}</span> له</span>` : ''}
      <div class="mebtns"><button class="btn yellow" id="chAgain">${m.win || m.draw ? 'تحدى مرة ثانية' : 'ثأر؟ تحدى مرة ثانية'}</button><button class="btn" id="chOk">تمام</button></div></div>`, 'tmgift');
    try { sfx(m.win ? 'win' : 'pop'); } catch {}
    document.getElementById('chOk').onclick = () => close();
    document.getElementById('chAgain').onclick = async () => { const F = await FAPI({ op: 'list' }).catch(() => ({ list: [] })); const x = (F.list || []).find(f => f.n === m.n && f.mut); close(); if (x) chalDlg(x); else toast('افتح ربعي وتحداه من هناك'); };
  }
  window.chalNet = m => {
    if (m.t === 'chal') return chalPop(m.c);
    if (m.t === 'chalno') return toast(m.late ? `${m.n} ما رد على التحدي، رجع لك ${m.back}` : m.back ? `${m.n} رفض التحدي، رجع لك ${m.back}` : `${m.n} سحب التحدي`);
    if (m.t === 'chalgo') { toast(`${m.n} قبل التحدي، ندخلك الغرفة`); if (window.goRoom) setTimeout(() => goRoom(m.code), 600); return; }
    if (m.t === 'chalres') return chalRes(m);
  };

  // ===== الإهداء =====
  let GI = null; // آخر معلومات الإهداء (الحدود والرصيد)
  const giftInfo = () => post('/api/gift', { op: 'info' }).catch(() => ({ err: 'ما ضبط' }));
  // نافذة الإهداء: o.to = صديق (من ربعي)، o.item = غرض من المتجر
  async function giftDlg(o) {
    const [I, F] = await Promise.all([giftInfo(), FAPI({ op: 'list' }).catch(() => ({ list: [] }))]); GI = I;
    if (I.err) return toast(I.err);
    const fr = (F.list || []).filter(x => x.mut);
    let to = o.to ? o.to.pid : null, kind = o.item ? 'item' : 'bal', amt = 250, msg = 0, item = o.item || null;
    const m = document.createElement('div'); m.className = 'overlay gf-ov';
    const draw = () => {
      const T = fr.find(x => x.pid === to) || o.to, cost = kind === 'bal' ? amt : item ? item.c : 0, after = (I.bal || 0) - cost;
      m.innerHTML = `<div class="gf-box"><button type="button" class="gf-x" data-x aria-label="إغلاق">✕</button>
        ${o.item ? `<h3>أهدِ ${esc(o.item.t)}</h3>` : `<div class="gf-to">${T ? av(T) : ''}<div><small>هدية لـ</small><b>${esc(T ? T.n : 'اختر صديق')}</b></div></div>`}
        ${I.why ? `<p class="gf-why">${esc(I.why)}</p>` : ''}
        ${o.item ? `<div class="gf-lbl">لمين؟ <small>ربعك اللي ضايفينك بس</small></div><div class="gf-frs">${fr.length ? fr.map(x => `<button type="button" data-to="${esc(x.pid)}" class="${x.pid === to ? 'on' : ''}">${av(x)}<b>${esc(x.n)}</b></button>`).join('') : '<small class="memut">ما عندك ربع ضايفينك للحين</small>'}</div>`
          : `<div class="gf-seg"><button type="button" data-k="bal" class="${kind === 'bal' ? 'on' : ''}">رصيد</button><button type="button" data-k="item" class="${kind === 'item' ? 'on' : ''}">غرض من المتجر</button></div>
          ${kind === 'bal' ? `<div class="gf-lbl">كم؟</div><div class="gf-amts">${(I.amts || [100, 250, 500, 1000]).map(a => `<button type="button" data-a="${a}" class="${a === amt ? 'on' : ''}">${en(a)}</button>`).join('')}</div>` : `<p class="memut">افتح المتجر واضغط «أهدِ» على الغرض اللي تبيه.</p><button type="button" class="btn" data-shop>افتح المتجر</button>`}`}
        <div class="gf-lbl">كلمة معها <small>تختار وحدة</small></div><div class="gf-msgs">${(I.msgs || []).map((t, i) => `<button type="button" data-m="${i}" class="${i === msg ? 'on' : ''}">${esc(t || 'بدون كلمة')}</button>`).join('')}</div>
        <div class="gf-sum"><span><small>رصيدك بعدها</small><b class="${after < 0 ? 'bad' : ''}">${en(after)}</b></span><span><small>هدايا اليوم</small><b dir="ltr">${3 - I.left} / 3</b></span>${kind === 'bal' && !o.item ? `<span><small>باقي لك اليوم</small><b>${en(I.sentMax - I.sent)}</b></span>` : ''}<span><small>${o.item ? 'ترتيبك' : 'ترتيبه'}</small><b>ما يتأثر</b></span></div>
        ${kind === 'bal' && !o.item ? '<small class="memut">الرصيد يروح له يشتري فيه، بس نقاط الترتيب حقته ما تزيد.</small>' : ''}
        ${kind === 'bal' || o.item ? `<button type="button" class="btn yellow gf-send" id="gfGo"${!to || I.why || after < 0 || !I.left ? ' disabled' : ''}>${!I.left ? 'خلصت هدايا اليوم' : `أرسل ${o.item ? 'الهدية' : en(amt)}${T ? ' لـ' + esc(T.n) : ''}`}</button>` : ''}</div>`;
      m.querySelector('[data-x]').onclick = () => m.remove();
      m.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { to = b.dataset.to; draw(); });
      m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; draw(); });
      m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { amt = +b.dataset.a; draw(); });
      m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { msg = +b.dataset.m; draw(); });
      const sh = m.querySelector('[data-shop]'); if (sh) sh.onclick = () => { m.remove(); shop('gift'); };
      const go = m.querySelector('#gfGo'); if (go) go.onclick = async () => {
        go.disabled = true; const r = await post('/api/gift', { op: 'send', pid: to, kind: o.item ? 'item' : 'bal', amt, id: item && item.id, msg }).catch(() => ({ err: 'ما ضبط' }));
        if (r.err) { go.disabled = false; return toast(r.err); }
        try { sfx('coin'); } catch {} toast('وصلته الهدية'); m.remove(); if (o.item) shop('gift');
      };
    };
    m.onclick = e => { if (e.target === m) m.remove(); };
    draw(); document.body.appendChild(m);
  }
  window.giftDlg = giftDlg;
  // وصلتك هدية (أونلاين، أو أول ما تفتح الموقع)
  const GIC = '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S9 8 12 8zm0 0c2-4 6-4 6-1.5S15 8 12 8z"/></svg>';
  const gfBox = () => window.bxPage ? bxPage('box') : shop('me');
  function giftPop(e, more) {
    if (e.grp && window.ggShow) { post('/api/gift', { op: 'seen', id: e.id }).catch(() => {}); return ggShow(e, { more, main: e.kind === 'box' ? 'افتح صناديقك' : e.kind === 'item' ? 'البسه' : e.kind === 'badge' || e.kind === 'title' ? 'شوف ملفك' : 'افتح المتجر', onMain: () => e.kind === 'box' ? gfBox() : e.kind === 'badge' || e.kind === 'title' ? profile('me') : shop('me') }); } // هدية جماعية: عرض بكامل الشاشة
    try { sfx('win'); } catch {}
    const what = e.kind === 'bal' ? `<b class="gf-big">${en(e.amt)} نقطة رصيد</b>` : `<b class="gf-big">${e.kind === 'badge' ? 'شارة ' : e.kind === 'title' ? 'لقب ' : ''}${esc(e.it || 'غرض')}</b>`;
    ov(`<div class="tmg gf-got"><span class="gf-ic">${GIC}</span><h2>وصلتك هدية من ${esc(e.by)}</h2>${what}${e.msg ? `<p class="gf-q">«${esc(e.msg)}»</p>` : ''}${e.adm && e.msg ? `<small class="memut">— ${esc(e.by)}</small>` : ''}${more ? `<small class="memut">و${en(more)} ${more === 1 ? 'هدية ثانية' : 'هدايا ثانية'} تنتظرك</small>` : ''}
      <div class="mebtns"><button class="btn yellow" id="gfShop">${e.kind === 'box' ? 'افتح صناديقك' : e.kind === 'item' ? 'البسه' : e.kind === 'badge' || e.kind === 'title' ? 'شوف ملفك' : 'افتح المتجر'}</button>${e.bpid ? '<button class="btn" id="gfThx">قول له شكرا</button>' : ''}</div></div>`, 'tmgift');
    post('/api/gift', { op: 'seen', id: e.id }).catch(() => {});
    document.getElementById('gfShop').onclick = () => e.kind === 'box' ? gfBox() : e.kind === 'badge' || e.kind === 'title' ? profile('me') : shop('me');
    const t = document.getElementById('gfThx'); if (t) t.onclick = async () => { t.disabled = true; await post('/api/gift', { op: 'thx', id: e.id }).catch(() => {}); t.textContent = 'انرسلت'; toast('وصله شكرك'); };
  }
  window.giftNet = m => {
    if (m.t === 'gift') return giftPop(m.e, m.more || 0);
    if (m.t === 'giftthx') { toast(`${m.n} يقول لك شكرا على الهدية`); try { sfx('ding'); } catch {} return; }
    if (m.t === 'refok') { toast(m.me ? `صرت من ربع ${m.n}، وصلتك 150 نقطة هدية` : m.st === 'ok' ? `${m.n} دخل من رابطك ولعب، وصلتك 300 نقطة` : m.st === 'same' ? `${m.n} من نفس جهازك أو شبكتك، ما ينحسب` : `${m.n} دخل من رابطك، بس وصلت حد الأسبوع`); try { sfx('coin'); } catch {} }
  };
  // ===== الدعوة: رابط خاص لك ومكافأة =====
  async function invBox(el, un, onUn) {
    if (!el) return;
    if (!un) { el.innerHTML = `<div class="inv-card"><b>ادعُ واحد جديد</b><p>اختر يوزر عشان يصير لك رابط دعوة. لما أحد يدخل منه ويكمل أول جولة: لك 300 وله 150.</p><button type="button" class="btn yellow" id="invUn">اختر يوزر</button></div>`; el.querySelector('#invUn').onclick = () => unEdit('', onUn); return; }
    const I = await giftInfo(), V = (I && I.inv) || { list: [], n: 0, earned: 0, wk: 0, wkMax: 10 }, url = location.origin + '/i/' + un;
    const ST = { ok: ['لعب أول جولة', '+300', 'ok'], same: ['حساب من نفس جهازك أو شبكتك', 'ما ينحسب', 'no'], full: ['وصلت حد الأسبوع', 'ما ينحسب', 'no'] };
    el.innerHTML = `<div class="inv-card"><div class="inv-hd"><b>ادعُ واحد جديد</b><span>لك <b>300</b> وله <b>150</b></span></div>
      <div class="inv-link"><bdi dir="ltr">${esc(url.replace(/^https?:\/\//, ''))}</bdi><button type="button" class="btn sm" id="invCp">انسخ</button>${navigator.share ? '<button type="button" class="btn sm yellow" id="invSh">شارك</button>' : ''}</div>
      <div class="inv-st"><span><b>${en(V.n)}</b>لعبوا</span><span><b>${en(V.earned)}</b>كسبت</span><span class="${V.frame ? 'got' : ''}"><b dir="ltr">${Math.min(5, V.n)} / 5</b>إطار الداعي</span></div>
      ${V.list.length ? `<div class="inv-list">${V.list.slice(0, 8).map(x => { const s = ST[x.st] || ST.ok; return `<div><span class="meav" style="background:${avCol(x.n)}">${esc([...String(x.n || '؟')][0])}</span><b>${esc(x.n)}</b><small>${s[0]}</small><em class="${s[2]}">${s[1]}</em></div>`; }).join('')}</div>` : ''}
      <small class="memut">${en(V.wkMax)} دعوات تنحسب بالأسبوع (باقي ${en(Math.max(0, V.wkMax - V.wk))}). الحساب الجديد من نفس الجهاز أو نفس الشبكة ما ينحسب.</small></div>`;
    el.querySelector('#invCp').onclick = () => navigator.clipboard.writeText(url).then(() => toast('انتسخ رابطك، ارسله لربعك'), () => toast(url));
    const sh = el.querySelector('#invSh'); if (sh) sh.onclick = () => navigator.share({ title: 'ترتيب', text: 'تعال العب معي بترتيب', url }).catch(() => {});
  }
  // اللي جا من رابط دعوة: ترحيب مرة وحدة فوق الرئيسية
  window.invWelcome = async un => {
    let u = null; try { u = await fetch('/api/inv/' + encodeURIComponent(un)).then(r => r.ok ? r.json() : null); } catch {}
    try { localStorage.setItem('tarteeb-refshown', '1'); } catch {}
    if (!u) return;
    ov(`<div class="tmg inv-wel">${av(u, ' big')}<h2>${esc(u.n)} عازمك على ترتيب</h2><p>العب أول جولة كاملة وتاخذ <b>150</b> نقطة هدية، وتنضافون لربع بعض على طول.</p><div class="mebtns"><button class="btn yellow" id="invGo">يلا نلعب</button></div></div>`, 'tmgift');
    document.getElementById('invGo').onclick = () => { close(); const q = document.getElementById('playNow'); if (q) q.click(); };
  };
  window.meProfile = profile; window.meBoard = board; window.meShop = shop; window.meTut = tut;
})();
