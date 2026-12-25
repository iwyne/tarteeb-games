// ===== الدواوين: الحارة (الترتيب)، المجلس (ديوانيتك)، السدو (الراية). السيرفر: diw.js =====
(() => {
  const post = o => fetch('/api/diw', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok, teamTok: window.teamTok ? teamTok() : null }, o)) }).then(r => r.json()).catch(() => ({ err: 'انقطع الاتصال' }));
  const E = s => esc(s == null ? '' : s), en = n => Number(n || 0).toLocaleString('en-US'), T = t => toast(t);
  // لون الديوانية: [الأساسي، الغامق، الثانوي، الفاتح]
  const PAL = [['#c8201a', '#161110', '#ff8a1f', '#ffffff'], ['#1f55dd', '#0d1c4d', '#ffd23f', '#ffffff'], ['#12805a', '#10261d', '#f3b13c', '#ffffff'], ['#7a45d6', '#1d1130', '#ff9bd0', '#ffffff'], ['#e8571a', '#2a1208', '#ffe08a', '#ffffff'], ['#c2256f', '#2b0a1b', '#7fe0d0', '#ffffff']];
  const CN = ['أحمر', 'أزرق', 'أخضر', 'بنفسجي', 'برتقالي', 'وردي'];
  // ----- السدو -----
  // خط واحد: p النقشة، y و h مكانه، W العرض
  function band(p, y, h, W, c) {
    const Z = PAL[c] || PAL[0], sw0 = p > 5, [A, B, C, L] = sw0 ? [Z[2], Z[1], Z[0], Z[3]] : Z, rows = Math.max(1, Math.round(h / 52)), H = h / rows; let o = ''; p %= 6; const f = (d, k) => d && (o += `<path d="${d}" fill="${k}"/>`), n = v => +v.toFixed(1);
    const n0 = [2, 2, 4, 2, 4, 4][p] * Math.max(1, Math.round(W / (Math.max(H, 14) * 2.1))), t = W / n0; f(`M0 ${n(y)}h${W}v${n(h)}H0z`, [A, B, L, C, B, A][p]);
    const a = ['', '', '']; for (let r = 0; r < rows; r++) for (let i = 0; i < n0; i++) {
      const x = i * t, q = y + r * H, m = x + t / 2, z = q + H / 2, dia = s => `M${n(m)} ${n(z - H * s)}L${n(m + t * s)} ${n(z)}L${n(m)} ${n(z + H * s)}L${n(m - t * s)} ${n(z)}z`, zig = (u, v) => `M${n(x)} ${n(q + H * v)}L${n(m)} ${n(q + H * u)}L${n(x + t)} ${n(q + H * v)}`;
      if (p === 0) { a[0] += dia(.44); a[1] += dia(.27); a[2] += dia(.12); }
      else if (p === 1) { a[0] += zig(.1, .92) + 'z'; a[1] += zig(.52, .92) + 'z'; }
      else if (p === 2) a[0] += zig(.12, .62) + `V${n(q + H * .9)}L${n(m)} ${n(q + H * .4)}L${n(x)} ${n(q + H * .9)}z`;
      else if (p === 3) { a[0] += dia(.46); a[1] += dia(.22); }
      else if (p === 4) a[0] += `M${n(x)} ${n(q)}h${n(t / 2)}v${n(H / 2)}h${n(-t / 2)}zM${n(m)} ${n(z)}h${n(t / 2)}v${n(H / 2)}h${n(-t / 2)}z`;
      else a[0] += zig(.14, .9) + 'z';
    }
    [[B, L, A], [C, B], [A], [L, B], [L], [L]][p].forEach((k, i) => f(a[i], k)); return o;
  }
  // عرض كل خط من نقاطه، وأقل عرض mn عشان الكل يبان
  const heights = (s, H, mn) => { const t = s.reduce((a, x) => a + x[1], 0), fr = Math.max(0, H - mn * s.length); return s.map(x => mn + fr * (t ? x[1] / t : 1 / s.length)); };
  function sadu(s, c, W, H, o = {}) {
    if (!s.length) s = [[0, 0]]; const mn = Math.min(o.mn || 8, H / s.length), hs = heights(s, H, mn); let y = 0, b = '', ln = '';
    s.forEach((x, i) => { b += band(x[0], y, hs[i], W, c); y += hs[i]; if (i < s.length - 1) ln += `M0 ${y.toFixed(1)}h${W}`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" class="dwsd" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${b}<path d="${ln || 'M0 0'}" stroke="${PAL[c][1]}" stroke-width="${o.sw || 3}"/></svg>`;
  }
  const flag = (s, c) => `<span class="dwfl">${sadu(s.slice(0, 3), c, 48, 34, { sw: 1.5, mn: 9 })}</span>`;
  window.dwSadu = sadu;

  // ----- الصفحة -----
  let V = null, TAB = 'maj', PG = 'street', O = null, BUSY = false, TM = 0, RW = 0, PLAY = false;
  function page(html, cls) {
    let o = document.getElementById('dwOv'); if (!o) { o = document.createElement('div'); o.id = 'dwOv'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'الدواوين'); document.body.appendChild(o); }
    const y = o.className === 'dwov ' + cls ? o.scrollTop : 0; o.className = 'dwov ' + cls; o.innerHTML = `<div class="dwin">${html}</div>`; o.scrollTop = y; document.body.classList.add('dwopen'); O = o;
    on('[data-x]', shut); on('[data-back]', () => { PG = 'street'; street(); }); return o;
  }
  const on = (s, f) => O && O.querySelectorAll(s).forEach(b => b.onclick = () => f(b));
  function shut() { clearInterval(TM); if (O) O.remove(); O = null; document.body.classList.remove('dwopen'); document.querySelectorAll('.dwsh').forEach(e => e.remove()); }
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !O) return; const s = document.querySelector('.dwsh'), m = document.getElementById('meOv'); if (m && !m.hidden) return; if (s) s.remove(); else shut(); });
  const X = '<button type="button" class="dwx" data-x aria-label="إغلاق">✕</button>', back = '<button type="button" class="dwx" data-back>الحارة</button>';
  const left = ms => { const h = Math.max(1, Math.ceil(ms / 36e5)), d = Math.floor(h / 24); return d >= 2 ? (d === 2 ? 'باقي يومين' : d <= 10 ? `باقي ${d} أيام` : `باقي ${d} يوم`) : d === 1 ? 'باقي يوم' : h === 1 ? 'باقي أقل من ساعة' : h === 2 ? 'باقي ساعتين' : h <= 10 ? `باقي ${h} ساعات` : `باقي ${h} ساعة`; };
  const gap = d => { const e = d.foe; if (!e) return 'بدون خصم للحين'; const x = d.wp - e.wp; return x > 0 ? `متقدمين بـ ${en(x)}` : x < 0 ? `ناقصكم ${en(-x)}` : 'متعادلين'; };
  async function act(o, okMsg) { if (BUSY) return null; BUSY = true; const r = await post(o); BUSY = false; if (r.err) { T(r.err); return null; } if (r.list) V = r; if (okMsg) T(okMsg); return r; }

  // ورقة تطلع من تحت
  function sheet(html) {
    document.querySelectorAll('.dwsh').forEach(e => e.remove()); const s = document.createElement('div'); s.className = 'dwsh'; s.innerHTML = `<div class="dwshb" role="dialog"><button type="button" class="dwx" data-c aria-label="إغلاق">✕</button>${html}</div>`; document.body.appendChild(s);
    const close = () => s.remove(); s.onclick = e => { if (e.target === s || e.target.closest('[data-c]')) close(); }; return { s, close, on: (q, f) => s.querySelectorAll(q).forEach(b => b.onclick = () => f(b)) };
  }
  const sure = (t, sub, yes, f) => { const h = sheet(`<h3>${t}</h3><p>${sub}</p><button type="button" class="dwb red" data-y>${yes}</button><button type="button" class="dwb ln" data-c>رجوع</button>`); h.on('[data-y]', async () => { h.close(); await f(); }); };

  // ===== الحارة =====
  function house(d, i, mx, me) {
    const [A, B] = PAL[d.c], h = Math.round(120 + 200 * Math.sqrt(d.mp / mx)), rows = Math.max(1, Math.floor((h - 118) / 36) + 1), n = Math.min(rows * 2, Math.max(2, d.sz)), w = Array.from({ length: n }, (_, k) => `<i class="${k < d.on ? 'on' : ''}"></i>`).join('');
    return `<button type="button" class="dwh${me ? ' me' : ''}" data-id="${d.id}" style="--a:${A};--b:${B}" aria-label="ديوانية ${E(d.n)}، المركز ${i + 1}"><span class="dwr">${d.fl ? flag(d.s, d.c) : ''}${i + 1}</span><svg class="dwt0" viewBox="0 0 86 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16V0l10.7 12L21.500 0l10.700 12L43 0l10.700 12L64.500 0l10.700 12L86 0v16z" fill="${A}"/></svg><span class="dwbd" style="height:${h}px"><span class="dwst">${sadu(d.s.slice(0, 2), d.c, 100, 26, { sw: 1.5, mn: 10 })}</span><span class="dww">${w}</span><u></u></span><b>${E(d.n)}</b><small>${en(d.mp)}</small></button>`;
  }
  function street() {
    const L = V.list, mx = Math.max(1, ...L.map(d => d.mp)), me = V.me; let foot;
    if (me) foot = `<div class="dwrow"><div><h3>${me.foe ? `ضد ${E(me.foe.n)} هالأسبوع` : `ديوانية ${E(me.n)}`}</h3><p>${me.foe ? `${left(V.end)}، ${gap(me)}` : 'أول ما تنفتح ديوانية ثانية تصير خصمكم'}</p></div>${me.foe ? `<div class="dwsc"><b>${en(me.wp)}</b><i>${en(me.foe.wp)}</i></div>` : ''}</div><button type="button" class="dwb dk" data-in>ادخل ديوانيتك</button>`;
    else foot = `<h3>${V.can ? 'ما عندك ديوانية' : 'ديوانيتك تنتظرك'}</h3><p>${V.can ? (L.length ? 'سوّ وحدة لشلتك، أو اضغط أي بيت واطلب تدخل.' : 'سوّ أول ديوانية بالحارة.') : `تقدر تسوي ديوانية بعد ${V.need} جولات، لعبت ${V.games}.${L.length ? ' أو اضغط أي بيت واطلب تدخل.' : ''}`}</p>${V.can ? '<button type="button" class="dwb dk" data-new>سوّ ديوانية</button>' : '<button type="button" class="dwb dk" data-x>رح للألعاب</button>'}`;
    page(`<header><div><h2>حارة الدواوين</h2><p>البيت يعلى مع نقاط الشهر</p></div>${X}</header>
      ${V.ch ? `<div class="dwch">${flag(V.ch.s, V.ch.c)}<span>راية الأسبوع عند <b>${E(V.ch.n)}</b></span></div>` : ''}
      <div class="dwsky"><div class="dwln">${L.map((d, i) => house(d, i, mx, me && me.id === d.id)).join('')}${L.length < 4 ? Array.from({ length: 4 - L.length }, (_, i) => `<button type="button" class="dwlot" ${me ? 'disabled' : 'data-new'}><span>${i ? '' : me ? 'أرض فاضية' : 'ابنِ بيتك هنا'}</span></button>`).join('') : ''}</div></div>
      <div class="dwft">${foot}</div>`, 'st');
    on('.dwh', b => me && me.id === b.dataset.id ? inside() : look(b.dataset.id)); on('[data-in]', inside); on('[data-new]', () => V.can ? edit() : T(`العب ${V.need} جولات أول، لعبت ${V.games}`));
    const m = O.querySelector('.dwh.me'); if (m) m.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  async function look(id, code) { const r = await post(code ? { op: 'peek', code } : { op: 'get', id }); if (r.err) { T(r.err); if (code) { store.set('tarteeb-dw', null); street(); } return; } PG = 'look'; maj(r.d, code); }

  // ===== المجلس =====
  const col = s => ['#7fb2ff', '#ff9aa8', '#7fd6a4', '#ffd27f', '#c9b3ff', '#ffc3a0', '#9fe3e0'][[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % 7];
  const av = m => /^https:\/\//.test(m.a || '') ? `<img src="${E(m.a)}" alt="">` : `<span style="background:${col(m.n)}">${E([...String(m.n).trim()][0] || '؟')}</span>`;
  const seat = m => m ? `<button type="button" class="dwse" data-pid="${E(m.pid)}"><span class="dwav${m.on ? ' on' : ''}">${av(m)}</span><b>${E(m.n)}</b><small>${en(m.w)}${m.own ? '، الراعي' : ''}</small></button>` : '<button type="button" class="dwse no" data-inv><b>مكان فاضي</b><small>ادعُ أحد</small></button>';
  function maj(d, code) {
    const mine = d.mine, S0 = d.mem.slice(); if (mine && d.sz < V.max) S0.push(null); const top = S0.splice(0, 3), sides = S0.splice(0, 4), R = [], Lf = []; sides.forEach((m, i) => (i % 2 ? Lf : R).push(m)); const e = d.foe, z = '<svg viewBox="0 0 116 18" aria-hidden="true"><path d="M0 18 9.700 0l9.600 18L29 0l9.700 18L48.300 0 58 18 67.700 0l9.600 18L87 0l9.700 18L106.300 0 116 18z"/></svg>';
    let foot = '';
    if (mine) foot = `<div class="dwbs"><button type="button" class="dwb" data-play>العبوا الحين</button><button type="button" class="dwb ln" data-beit>البيت</button><button type="button" class="dwb ln" data-inv>ادعُ أحد</button></div>`;
    else if (code && !V.me) foot = `<button type="button" class="dwb" data-join>ادخل الديوانية</button>`;
    else if (!V.me) foot = d.sz >= V.max ? '<p class="dwct">الديوانية مليانة</p>' : d.asked ? '<p class="dwct">طلبك واصلهم، ننتظر ردهم</p>' : '<button type="button" class="dwb" data-ask>اطلب تدخل</button>';
    page(`<header><div><h2>ديوانية ${E(d.n)}</h2><p>المركز ${d.rank}، فوز ${d.w} وخسارة ${d.l}</p></div><div class="dwhb">${mine ? '<button type="button" class="dwx" data-set>الإعدادات</button>' : ''}${back}</div></header>
      ${mine ? tabs(d) : V.boss ? '<button type="button" class="dwb ln" data-zap>احذف الديوانية (علي)</button>' : ''}
      <div class="dwmj"><div class="dwtp">${top.map(seat).join('')}</div><div class="dwmd"><div>${R.map(seat).join('')}</div><div class="dwcp"><div>${z}<small>${mine ? 'أنتم' : E(d.n)}</small><strong>${en(d.wp)}</strong><small>${e ? E(e.n) : 'بدون خصم'}</small>${e ? `<em>${en(e.wp)}</em>` : ''}${z}</div></div><div>${Lf.map(seat).join('')}</div></div>${S0.length ? `<div class="dwtp">${S0.map(seat).join('')}</div>` : ''}<i class="dwdr"></i></div>
      <div class="dwrow">${`<div><h3>${gap(d)}${e ? ' نقطة'.repeat(d.wp !== e.wp) : ''}</h3><p>${e ? `${left(V.end)}، والفايز ياخذ الراية و${V.prize} رصيد` : 'الخصم يجي أول ما تنفتح ديوانية ثانية'}</p></div>`}${flag(d.s, d.c)}</div>${foot}`, 'mj');
    on('.dwse[data-pid]', b => who(d, d.mem.find(m => m.pid === b.dataset.pid))); on('[data-inv]', () => inv(d)); on('[data-set]', () => sets(d)); wireTabs(); on('[data-play]', play); on('[data-beit]', () => { shut(); loadGame('_bt').then(() => btOpen('dw')); });
    on('[data-ask]', async () => { if (await act({ op: 'ask', id: d.id }, 'وصلهم طلبك')) look(d.id); });
    on('[data-join]', async () => { if (await act({ op: 'join', code }, `حيّاك بديوانية ${d.n}`)) { store.set('tarteeb-dw', null); inside(); } });
    on('[data-zap]', () => sure(`تحذف ديوانية ${E(d.n)}؟`, 'تنحذف نقاطها ويطلعون أعضاءها، وما ترجع.', 'احذفها', async () => { if (await act({ op: 'zap', id: d.id }, 'انحذفت')) { PG = 'street'; street(); } }));
  }
  const tabs = d => `<div class="dwtb" role="tablist">${[['maj', 'المجلس'], ['sadu', 'السدو'], ...(d.own ? [['asks', `الطلبات${d.asks.length ? ` (${d.asks.length})` : ''}`]] : [])].map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === TAB}" data-tab="${k}">${t}</button>`).join('')}</div>`;
  const wireTabs = () => on('[data-tab]', b => { TAB = b.dataset.tab; inside(); });
  function inside() { if (!V.me) { PG = 'street'; return street(); } PG = 'in'; const d = V.me; if (TAB === 'asks' && !d.own) TAB = 'maj'; TAB === 'sadu' ? weave(d) : TAB === 'asks' ? asks(d) : maj(d); }
  function who(d, m) {
    if (!m) return; if (!d.own || m.me) return openProfile(m.pid);
    const h = sheet(`<h3>${E(m.n)}</h3><p>جاب ${en(m.w)} نقطة هالأسبوع</p><button type="button" class="dwb" data-p>ملفه</button><button type="button" class="dwb ln" data-g>خلّه راعي الديوانية</button><button type="button" class="dwb ln" data-k>طلّعه</button>`);
    h.on('[data-p]', () => { h.close(); openProfile(m.pid); }); h.on('[data-g]', () => sure(`${E(m.n)} يصير الراعي؟`, 'هو اللي يقبل ويطلّع ويغيّر الاسم، وأنت تصير عضو.', 'سلّمه', async () => { if (await act({ op: 'give', pid: m.pid }, `${m.n} صار الراعي`)) inside(); }));
    h.on('[data-k]', () => sure(`تطلّع ${E(m.n)}؟`, 'نقاطه تبقى للديوانية.', 'طلّعه', async () => { if (await act({ op: 'kick', pid: m.pid }, 'طلع')) inside(); }));
  }
  function inv(d) {
    const u = `${location.origin}/?dw=${d.code}`, h = sheet(`<h3>ادعُ لديوانية ${E(d.n)}</h3><p>أي أحد يفتح الرابط يدخل على طول، لين ${V.max} عضو.</p><input class="dwin2" readonly dir="ltr" value="${E(u)}" aria-label="رابط الدعوة"><button type="button" class="dwb" data-s>أرسل الرابط</button>${d.own ? '<button type="button" class="dwb ln" data-n>غيّر الرابط</button>' : ''}`);
    h.on('[data-s]', async () => { try { if (navigator.share && isMob()) return await navigator.share({ title: 'ترتيب', text: `ادخل ديوانية ${d.n} بترتيب`, url: u }); await navigator.clipboard.writeText(u); T('انتسخ الرابط'); } catch (e) { if (e && e.name === 'AbortError') return; const i = h.s.querySelector('input'); i.focus(); i.select(); T('انسخ الرابط من الخانة'); } });
    h.on('[data-n]', async () => { if (await act({ op: 'link' }, 'الرابط القديم وقف')) { h.close(); inside(); inv(V.me); } });
  }
  function sets(d) {
    const h = sheet(`<h3>ديوانية ${E(d.n)}</h3>${d.own ? '<button type="button" class="dwb" data-e>الاسم واللون</button>' : ''}<button type="button" class="dwb ln" data-o>اطلع من الديوانية</button>${d.r.length ? `<h4>آخر النتايج</h4><ul class="dwrs">${d.r.map(x => `<li class="${x.x > 0 ? 'w' : x.x < 0 ? 'l' : ''}"><b>${x.x > 0 ? 'فوز' : x.x < 0 ? 'خسارة' : 'تعادل'}</b><span>${E(x.n)}</span><i dir="ltr">${en(x.a)} : ${en(x.b)}</i></li>`).join('')}</ul>` : ''}`);
    h.on('[data-e]', () => edit(d)); h.on('[data-o]', () => sure('تطلع من الديوانية؟', d.sz === 1 ? 'أنت آخر واحد، فتنحذف الديوانية ونقاطها.' : 'نقاطك تبقى لهم، وما تقدر تدخل ديوانية ثانية إلا بعد يوم.', 'اطلع', async () => { if (await act({ op: 'out' }, 'طلعت')) { PG = 'street'; street(); } }));
  }
  function edit(d) {
    let c = d ? d.c : Math.floor(Math.random() * PAL.length); const pv = () => sadu(d ? d.s : [[0, 3], [1, 2], [3, 2]], c, 300, 96, { mn: 10 });
    const h = sheet(`<h3>${d ? 'الاسم واللون' : 'سوّ ديوانية'}</h3><div class="dwpv">${pv()}</div><label class="dwlb">اسم الديوانية<input class="dwin2" maxlength="14" placeholder="السطح" value="${d ? E(d.n) : ''}"></label><div class="dwcs" role="group" aria-label="اللون">${PAL.map((p, i) => `<button type="button" data-c0="${i}" aria-pressed="${i === c}" aria-label="${CN[i]}" style="background:${p[0]}"></button>`).join('')}</div><button type="button" class="dwb" data-ok>${d ? 'احفظ' : 'افتح الديوانية'}</button>`);
    h.on('[data-c0]', b => { c = +b.dataset.c0; h.s.querySelector('.dwpv').innerHTML = pv(); h.s.querySelectorAll('[data-c0]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    h.on('[data-ok]', async () => { const r = await act({ op: d ? 'edit' : 'new', n: h.s.querySelector('input').value, c }, d ? 'انحفظ' : null); if (!r) return; h.close(); TAB = 'maj'; inside(); if (!d) { try { sfx('win'); } catch {} inv(V.me); } });
  }
  // يفتح غرفة لو ما عندك، وينادي الأونلاين من الديوانية
  async function play() { if (PLAY) return; PLAY = true; try { await play0(); } finally { PLAY = false; } }
  async function play0() {
    if (!(S && S.code)) {
      if (!((typeof myName === 'function' && myName()) || store.get('tarteeb-name'))) return T('اكتب اسمك بالرئيسية أول');
      T('نفتح غرفة وننادي ديوانيتك'); newRoomGame(typeof SEL !== 'undefined' ? SEL : 'uno'); for (let i = 0; i < 50 && !(S && S.code); i++) await new Promise(r => setTimeout(r, 150)); if (!(S && S.code)) return T('ما قدرنا نفتح غرفة، جرّب مرة ثانية'); await new Promise(r => setTimeout(r, 300));
    }
    const r = await post({ op: 'call' }); shut(); T(r.err || (r.c === 1 ? 'نادينا واحد من ديوانيتك' : r.c === 2 ? 'نادينا اثنين من ديوانيتك' : `نادينا ${r.c} من ديوانيتك`));
  }

  // ===== السدو =====
  function weave(d) {
    const H = Math.max(380, d.mem.length * 40), s = d.mem.map(m => [m.p, m.w]), hs = heights(s, H, 34);
    page(`<header><div><h2>سدو ${E(d.n)}</h2><p>لكل واحد خط، ويعرض مع نقاطه بالأسبوع</p></div><div class="dwhb">${back}</div></header>${tabs(d)}<div class="dwwv"><div class="dwcl">${sadu(s, d.c, 250, H, { mn: 34, sw: 4 })}<i></i></div><div class="dwnm">${d.mem.map((m, i) => `<button type="button" data-pid="${E(m.pid)}" style="height:${hs[i].toFixed(1)}px"><b>${E(m.n)}</b><span>${en(m.w)}</span></button>`).join('')}</div></div>
      <div class="dwrow"><div class="dwbg"><small>سدوكم</small><b>${en(d.wp)}</b></div>${d.foe ? `<div class="dwbg f"><small>${E(d.foe.n)}</small><b>${en(d.foe.wp)}</b></div>` : ''}</div><p class="dwnt">أقوى ديوانية بالأسبوع ينعلّق سدوها بالرئيسية.</p><button type="button" class="dwb" data-img>شارك السدو</button>`, 'sd');
    wireTabs(); on('.dwnm button', b => who(d, d.mem.find(m => m.pid === b.dataset.pid))); on('[data-img]', () => share(d, s));
  }
  async function share(d, s) {
    try { await Promise.all([document.fonts.load('400 60px Lalezar', 'ترتيب 0'), document.fonts.load('800 60px Tajawal', 'ترتيب 0')]); } catch {}
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), P = PAL[d.c]; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sadu(s, d.c, 700, 880, { mn: 52, sw: 8 })); try { await im.decode(); } catch { return T('ما قدرنا نسوي الصورة'); }
    x.drawImage(im, 380, 210, 700, 880); x.direction = 'rtl'; x.fillStyle = '#161110'; const tx = (t, X, Y, f, mw, a = 'right') => { let z = f[1]; x.textAlign = a; do { x.font = `${f[0]} ${z}px ${f[2]},Tajawal`; z -= 2; } while (x.measureText(t).width > mw && z > 18); x.fillText(t, X, Y); };
    tx(`ديوانية ${d.n}`, 1030, 150, [400, 120, 'Lalezar'], 980); const hs = heights(s, 880, 52); let y = 210; d.mem.forEach((m, i) => { tx(m.n, 355, y + hs[i] / 2 + 13, [800, 38, 'Tajawal'], 210); tx(en(m.w), 40, y + hs[i] / 2 + 12, [700, 34, 'Tajawal'], 100, 'left'); y += hs[i]; x.fillRect(0, y - 2, 380, 4); });
    for (let i = 0; i < 44; i++) x.fillRect(388 + i * 16, 1090, 5, i % 2 ? 34 : 26); x.fillStyle = P[0]; tx(`${en(d.wp)} نقطة هالأسبوع`, 1030, 1270, [400, 84, 'Lalezar'], 700); x.fillStyle = '#161110'; tx('ترتيب', 50, 1270, [400, 64, 'Lalezar'], 240, 'left');
    const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], 'tarteeb-sadu.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); T('نزلت الصورة');
  }
  function asks(d) {
    page(`<header><div><h2>الطلبات</h2><p>${d.sz} من ${V.max} بالديوانية</p></div><div class="dwhb">${back}</div></header>${tabs(d)}<div class="dwas">${d.asks.length ? d.asks.map(m => `<div><button type="button" class="dwpf" data-pid="${E(m.pid)}"><span class="dwav">${av(m)}</span><b>${E(m.n)}</b></button><button type="button" class="dwb sm" data-y="${E(m.pid)}">اقبله</button><button type="button" class="dwb ln sm" data-n="${E(m.pid)}">لا</button></div>`).join('') : '<p class="dwct">ما فيه طلبات الحين. أرسل رابط الدعوة لربعك.</p>'}</div><button type="button" class="dwb" data-inv>ادعُ أحد</button>`, 'mj');
    wireTabs(); on('.dwpf', b => openProfile(b.dataset.pid)); on('[data-inv]', () => inv(d)); on('[data-y]', async b => { if (await act({ op: 'yes', pid: b.dataset.y }, 'حيّاه')) inside(); }); on('[data-n]', async b => { if (await act({ op: 'no', pid: b.dataset.n })) inside(); });
  }

  async function open(code) {
    if (IN_DISCORD) return T('الدواوين تفتح من المتصفح'); page(`<header><h2>حارة الدواوين</h2>${X}</header><p class="dwct">نفتح لك الحارة…</p>`, 'st');
    const rc = () => (typeof S !== 'undefined' && S && S.code) || '', r0 = rc(); clearInterval(RW); RW = setInterval(() => { if (!O) return clearInterval(RW); if (!PLAY && rc() && rc() !== r0) shut(); }, 400); // دخل غرفة
    const r = await post({ op: 'view' }); if (!O) return; if (r.err) { T(r.err); return shut(); } V = r; TAB = 'maj'; PG = 'street'; code = code || store.get('tarteeb-dw'); if (V.me) store.set('tarteeb-dw', null);
    if (code && !V.me) { store.set('tarteeb-dw', code); street(); look(null, code); } else street();
    clearInterval(TM); TM = setInterval(async () => { if (!O || document.hidden || BUSY || document.querySelector('.dwsh') || PG === 'look') return; const v = await post({ op: 'view' }); if (v.err || !O || PG === 'look' || document.querySelector('.dwsh')) return; V = v; const sk = O.querySelector('.dwln'), x = sk && sk.scrollLeft; PG === 'in' ? inside() : street(); const n = O && O.querySelector('.dwln'); if (n && x) n.scrollLeft = x; }, 25e3);
  }
  window.dwOpen = open;
  // بانر الرئيسية: نتيجتكم، أو سدو بطل الأسبوع
  window.dwBan = async () => {
    const b = document.getElementById('dwBan'); if (!b) return; const r = await post({ op: 'home' }); if (r.err) return; const m = r.me, c = r.ch;
    if (m) { b.querySelector('b').textContent = `ديوانية ${m.n}`; b.querySelector(':scope>span:not(.dwbs0)').textContent = m.foe ? (m.wp === m.foe.wp ? `متعادلين مع ${m.foe.n} على ${en(m.wp)}` : `${en(m.wp)} لكم، و${en(m.foe.wp)} لـ${m.foe.n}`) : `${en(m.wp)} نقطة هالأسبوع`; b.querySelector('i').textContent = 'ادخل'; }
    const s = c || m; if (s) { b.querySelector('.dwbs0').innerHTML = sadu(s.s, s.c, 320, 74, { mn: 12 }); b.classList.add('sd'); if (c) { const q = b.querySelector('em'); q.textContent = `سدو ${c.n}، بطل الأسبوع اللي فات`; q.hidden = false; } }
  };
})();
