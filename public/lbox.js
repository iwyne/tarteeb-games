// ===== صناديق الحظ (ينحمّل مع me.js) =====
// الصفحة: /api/bx op:view. الفتح: op:open (السيرفر يقرر وش يطلع، وبعدين نشغّل الانميشن على حسب الندرة). البيع الفوري: op:quick.
// أي أحد يطلع له أسطوري أو خرافي يوصل للكل رسالة bxdrop ← bxDrop() تطلع بنر فوق.
(() => {
  const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, o)) }).then(r => r.json());
  const E = s => (window.esc ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]));
  const en = n => Number(n || 0).toLocaleString('en-US');
  const T = t => { try { toast(t); } catch {} };
  const S = n => { try { sfx(n); } catch {} };
  const RC = ['#8a8478', '#2a5bd7', '#8f4ae0', '#f5a300', '#e8362d', '#00a9c7']; // لون كل ندرة
  const RN = ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'كوني'];
  const BOXC = { hara: ['#c27c3f', '#7a4520', '#e8bf7a', '#f6e2c4'], dira: ['#2a5bd7', '#1c3f94', '#ffc928', '#d6e2ff'], gold: ['#ffc928', '#c98900', '#fff3c4', '#fff1c0'], myth: ['#3b2a63', '#1a1130', '#ffc928', '#241a3d'], wint: ['#8fd3ff', '#1b4f8a', '#ffffff', '#0e2a4d'] };
  const boss = () => { try { const t = window.teamTok && teamTok(); return t && JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))).who === 'علي'; } catch { return false; } };
  const snow = n => Array.from({ length: n }, (_, i) => `<i style="left:${i * 37 % 100}%;animation-duration:${3.5 + i % 5 * .7}s;animation-delay:-${i % 7 * .6}s;width:${3 + i % 4}px;height:${3 + i % 4}px"></i>`).join('');
  const cdTxt = end => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)); return [[Math.floor(s / 86400), 'يوم'], [Math.floor(s % 86400 / 3600), 'ساعة'], [Math.floor(s % 3600 / 60), 'دقيقة'], [s % 60, 'ثانية']].map(([v, l]) => `<span><b>${String(v).padStart(2, '0')}</b><small>${l}</small></span>`).join(''); };
  let cdT = null;
  let V = null, TAB = 'box';

  const chest = (b, cls = '') => { const c = BOXC[b] || BOXC.hara; return `<svg class="bxch ${cls}" viewBox="0 0 140 120" aria-hidden="true"><ellipse cx="70" cy="113" rx="48" ry="6" fill="#00000030"/><rect x="18" y="52" width="104" height="56" rx="8" fill="${c[0]}" stroke="#16130f" stroke-width="4"/><g class="bxlid"><path d="M18 56 V40 Q18 16 70 16 Q122 16 122 40 V56 Z" fill="${c[0]}" stroke="#16130f" stroke-width="4"/><rect x="62" y="16" width="16" height="40" fill="${c[2]}" stroke="#16130f" stroke-width="3"/></g><rect x="62" y="56" width="16" height="52" fill="${c[2]}" stroke="#16130f" stroke-width="3"/><rect x="18" y="50" width="104" height="9" fill="${c[1]}" stroke="#16130f" stroke-width="3"/><rect x="59" y="57" width="22" height="19" rx="4" fill="${c[2]}" stroke="#16130f" stroke-width="3"/><circle cx="70" cy="66" r="3" fill="#16130f"/><path d="M28 36 Q40 25 54 23" stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`; };
  // شكل الغرض: إطار/اسم/بنر/لقب
  const pv = (id, t, nm) => { const k = id.split(':')[0], n = E(nm || (V && V.me && V.me.n) || 'اسمك');
    if (k === 'au' && window.auPv) return auPv(id, nm || (V && V.me && V.me.n));
    if (k === 'en' && window.enPv) return enPv(id, nm || (V && V.me && V.me.n));
    return k === 'fr' ? `<span class="nf nf-${id.slice(3)}">${n}</span>` : k === 'nc' ? `<span class="menc bxnc"><span ${window.ncAttr ? ncAttr(id) : ''}>${n}</span></span>` : k === 'bn' ? `<span class="mebn bn-${id.slice(3)}"><i>${E([...String(nm || (V && V.me && V.me.n) || '؟')][0] || '؟')}</i></span>` : `<span class="mett bxt-${id.slice(6)}"><span>${E(t)}</span></span>`; };
  const KN = { fr: 'إطار', nc: 'لون اسم', bn: 'بنر لوبي', tt: 'لقب' };
  const item = id => (V && V.items.find(x => x.id === id)) || null;

  function head() {
    const m = V.me;
    return `<div class="bxtabs"><button type="button" data-bt="box" class="${TAB === 'box' ? 'on' : ''}">الصناديق</button><button type="button" data-bt="inv" class="${TAB === 'inv' ? 'on' : ''}">خزنتي${m ? ` <small>${en(Object.values(m.bx).reduce((a, b) => a + b, 0))}</small>` : ''}</button><button type="button" data-bt="log" class="${TAB === 'log' ? 'on' : ''}">سجل الحظ</button><button type="button" data-bt="mkt">السوق</button></div>
      <div class="bxhd"><div><h2>صناديق الحظ</h2><small>كل صندوق يطلع لك غرض واحد. النسب مكتوبة قدامك، وكل غرض له قيمة.</small></div>
      ${m ? `<div class="bxstats"><div class="bxst"><span>رصيدك</span><b>${en(m.bal)}</b></div><div class="bxst"><span>فتحت اليوم</span><b>${m.day} / ${m.max}</b></div>
      <div class="bxst dk"><span>ملحمي مضمون بعد ${m.pe}</span><i><em style="width:${Math.round((10 - m.pe) / 10 * 100)}%"></em></i><span>أسطوري مضمون بعد ${m.pl}</span><i><em class="g" style="width:${Math.round((60 - m.pl) / 60 * 100)}%"></em></i></div></div>` : ''}</div>`;
  }
  function dailyHtml() {
    if (!V.me || !V.dy.length) return '';
    return `<div class="bxdy">${V.dy.map(x => { const b = V.boxes.find(y => y.id === x.b) || { t: x.b === 'gold' ? 'صندوق الذهب' : 'صندوق الحارة' };
      return `<div class="bxdyc"><div class="bxdych">${chest(x.b)}</div><div><b>صندوقك اليوم: ${E(b.t)}</b><small>من مكافأة الدخول اليومي. ينفتح ببلاش وما ينحسب من حد اليوم${x.b === 'gold' ? '. جائزة اليوم السابع' : ''}</small>
        ${V.played ? `<button type="button" class="bxgo free" data-dy="${x.b}">افتحه</button>` : `<div class="bxdylk"><span>العب جولة وحدة اليوم ويفتح</span><i><em></em></i></div>`}</div></div>`; }).join('')}</div>`;
  }
  function countHtml() { // عداد النسخ الخرافية
    const L = V.items.filter(x => x.r >= 4 && x.left != null).sort((a, z) => z.r - a.r); if (!L.length) return '';
    const row = L.map(x => `<span class="${x.left <= (x.max || 100) / 5 ? 'low' : ''}${x.r === 5 ? ' cos' : ''}"><i class="bxcdot"></i>باقي <b>${en(x.left)}</b> نسخة من ${E(x.t)}<em><u style="width:${x.left / (x.max || 100) * 100}%"></u></em></span>`).join('');
    return `<div class="bxcnt"><b class="bxcnth">النادر جداً</b><div class="bxcntw"><div class="bxcntk">${row}${row}</div></div></div>`;
  }
  function wintHtml(b) {
    const m = V.me, lock = !m || m.day >= m.max || b.used >= b.cap, poor = m && m.bal < b.c, gf = (m && m.bxk && m.bxk[b.id]) || 0;
    return `<div class="bxwin"><div class="bxsnow">${snow(28)}</div><div class="bxwl"><span class="bxwtag">لفترة محدودة · ${E(b.ss)}</span><div class="bxwch">${chest('wint', 'glow')}</div>${gf ? `<span class="bxgf">هدية ×${gf}</span>` : ''}</div>
      <div class="bxwr"><h3>${E(b.t)}</h3><small>أغراض كريسمس ما تطلع إلا منه، ولما يخلص الموسم ما ترجع أبد</small><div class="bxcd" data-end="${b.end}">${cdTxt(b.end)}</div>
      <div class="bxodds w">${b.odds.map((p, r) => `<div class="bxod${p ? '' : ' z'}"><span style="color:${RC[r]}">${RN[r]}</span><i><em style="width:${Math.min(100, p)}%;background:${RC[r]}"></em></i><span>${p}%</span></div>`).join('')}</div>
      <small class="bxev">متوسط قيمة اللي يطلع: ${en(b.ev)} · حدك اليوم ${b.used}/${b.cap}</small>
      ${gf ? `<button type="button" class="bxgo free" data-free="${b.id}">افتح ببلاش (${gf})</button>` : ''}<button type="button" class="bxgo${gf ? ' sec' : ''}" data-open="${b.id}" ${lock ? 'disabled' : ''}>${!m ? 'العب جولة أول' : lock ? 'خلصت حد اليوم' : poor ? `رصيدك ما يكفي (${en(b.c)})` : `افتح بـ ${en(b.c)}`}</button></div>
      <div class="bxwits">${(b.its || []).sort((a, z) => z.r - a.r).map((x, i) => `<div class="bxwit r${x.r}" style="--rc:${RC[x.r]};animation-delay:${i * .05}s"><div class="bxpv">${pv(x.id, x.t)}</div><b>${E(x.t)}</b><small>${RN[x.r]} · ${en(x.v)}</small></div>`).join('')}</div></div>`;
  }
  function seasCtl() {
    if (!boss()) return ''; const S = V.seas, f = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
    return `<div class="bxctl"><b>صندوق الشتاء (لك بس)</b><small>${S.on ? 'شغّال' : 'مو شغّال'} · من ${f(S.start)} لين ${f(S.end)} بتوقيت الرياض</small><div><button type="button" data-sea="now">ابدأه الحين</button><button type="button" data-sea="day">مدده يوم</button><button type="button" data-sea="stop">وقّفه</button></div></div>`;
  }
  function boxesHtml() {
    const m = V.me, W = V.boxes.find(b => b.ss);
    return `${seasCtl()}${dailyHtml()}${countHtml()}${W ? wintHtml(W) : ''}<div class="bxgrid">${V.boxes.filter(b => !b.ss).map(b => { const lock = !m || m.day >= m.max || b.used >= b.cap, poor = m && m.bal < b.c, gf = (m && m.bxk && m.bxk[b.id]) || 0;
      return `<div class="bxcard bx-${b.id}"><div class="bxstage">${gf ? `<span class="bxgf">هدية ×${gf}</span>` : ''}${b.id === 'myth' ? '<i class="bxsp"></i><i class="bxsp"></i><i class="bxsp"></i>' : ''}<span class="bxshine"></span>${chest(b.id, b.id === 'gold' || b.id === 'myth' ? 'glow' : '')}</div>
        <div class="bxbody"><div class="bxnm"><b>${E(b.t)}</b><span>${E(b.tag)}</span></div>
        <div class="bxodds">${b.odds.map((p, r) => `<div class="bxod${p ? '' : ' z'}"><span style="color:${RC[r]}">${RN[r]}</span><i><em style="width:${Math.min(100, p)}%;background:${RC[r]}"></em></i><span>${p}%</span></div>`).join('')}</div>
        <small class="bxev">متوسط قيمة اللي يطلع: ${en(b.ev)} · حدك اليوم ${b.used}/${b.cap}</small>
        ${gf ? `<button type="button" class="bxgo free" data-free="${b.id}">افتح ببلاش (${gf})</button>` : ''}<button type="button" class="bxgo${gf ? ' sec' : ''}" data-open="${b.id}" ${lock ? 'disabled' : ''}>${!m ? 'العب جولة أول' : lock ? 'خلصت حد اليوم' : poor ? `رصيدك ما يكفي (${en(b.c)})` : `افتح بـ ${en(b.c)}`}</button></div></div>`; }).join('')}</div>
      ${V.feed.length ? `<div class="bxfeed"><div class="bxtk">${[...V.feed, ...V.feed].map(f => `<span class="r${f.r}"><b>${E(f.n)}</b> طلع له ${E(f.t)}${f.sn ? ' #' + f.sn : ''}</span>`).join('')}</div></div>` : ''}
      <div class="bxcol">مجموعتك: <b>${en(V.sum.reduce((a, x) => a + x.got, 0))}</b> من <b>${en(V.total)}</b> غرض</div>
      <div class="bxrar">${RN.map((n, r) => { const S = V.sum[r], its = V.items.filter(x => x.r === r && !x.ss), lo = S.lo, hi = S.hi;
        return `<div class="bxr r${r}"><div><b>${n} <small>${S.n} غرض</small></b><span>${en(lo)}${hi > lo ? ' - ' + en(hi) : ''}</span></div><small>${r >= 4 ? its.map(x => E(x.t)).join('، ') : 'منها: ' + S.ex.map(E).join('، ') + '...'}</small><i class="bxpg"><em style="width:${Math.round(S.got / S.n * 100)}%"></em></i><small>جمعت ${S.got} من ${S.n}</small>${r >= 4 ? `<small class="bxleft">${r === 5 ? 'يطلع من صندوق الذهب والأسطورة بس. ' : ''}كل غرض ${r === 5 ? 25 : 100} نسخة مرقّمة بالموسم. باقي ${its.reduce((q, x) => q + (x.left || 0), 0)} من ${its.length * 100}</small>` : ''}</div>`; }).join('')}</div>`;
  }
  function invHtml() {
    const m = V.me; if (!m) return '<div class="meempty"><p>العب جولة أول</p></div>';
    const ids = Object.keys(m.bx).filter(id => m.bx[id] > 0).sort((a, b) => (item(b) || {}).r - (item(a) || {}).r);
    if (!ids.length) return '<div class="meempty"><b>خزنتك فاضية</b><p>افتح صندوق وأغراضك تنحفظ هنا.</p></div>';
    const tot = ids.reduce((a, id) => a + (item(id) || { v: 0 }).v * m.bx[id], 0);
    const sc = m.sc || [];
    return `<div class="bxinvhd"><b>${en(ids.reduce((a, id) => a + m.bx[id], 0))} غرض</b><span>قيمتها ${en(tot)}</span></div>
      <div class="bxsc"><b>واجهة الخزنة</b><small>3 أغراض تطلع بملفك للكل. الأول يطلع بالوسط وأكبر</small><div class="bxscs">${[0, 1, 2].map(i => { const id = sc[i], x = id && item(id); return x ? `<div class="bxscs1 r${x.r}" style="--rc:${RC[x.r]}"><div class="bxpv">${pv(id, x.t)}</div><span>${E(x.t)}</span><button type="button" data-unc="${id}" aria-label="شيله من الواجهة">×</button></div>` : `<div class="bxscs1 e">مكان ${i + 1}</div>`; }).join('')}</div></div>${m.sell ? `<small class="memut">${E(m.sell)}</small>` : ''}
      <div class="bxinv">${ids.map(id => { const x = item(id); if (!x) return ''; const on = Object.values(m.eq).includes(id), sn = (m.bxs[id] || []);
        return `<div class="bxit r${x.r}${on ? ' on' : ''}">${m.bx[id] > 1 ? `<em class="bxn">×${m.bx[id]}</em>` : ''}<span class="bxrc">${RN[x.r]}</span><div class="bxpv">${pv(id, x.t)}</div><b>${E(x.t)}</b><small>${KN[x.k] || ''} · القيمة ${en(x.v)}${sn.length ? ` · #${sn.join(' #')}` : ''}</small>${x.ss ? `<span class="bxss">${E(x.ss)}</span>` : ''}
          <div class="bxbt"><button type="button" data-eq="${id}" data-k="${x.k}">${on ? 'شيله' : 'البسه'}</button><button type="button" data-sc="${id}" class="${sc.includes(id) ? 'on' : ''}">${sc.includes(id) ? 'بالواجهة' : 'ثبّته بالواجهة'}</button><button type="button" data-q="${id}">بيع فوري ${en(x.q)}</button><button type="button" data-ls="${id}">اعرضه بالسوق</button></div></div>`; }).join('')}</div>`;
  }
  function logHtml() {
    const L = V.log || { l: [] }, ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); return m < 60 ? `قبل ${en(m)} دقيقة` : m < 1440 ? `قبل ${en(Math.round(m / 60))} ساعة` : `قبل ${en(Math.round(m / 1440))} يوم`; };
    const lk = L.lucky, sd = L.sad, ls = L.last || {};
    return `<div class="bxlg"><div class="bxlk"><b>أسعد واحد هالأسبوع</b>${lk ? `<span class="bxlkn" data-pp="${E(lk.pid)}">${E(lk.n)}</span><small>${E(lk.t)} بقيمة ${en(lk.v)} من ${E(lk.bt)} بـ ${en(lk.c)} (×${lk.x})</small>` : '<small>ما أحد للحين</small>'}<em>الجائزة: إطار محظوظ الأسبوع</em></div>
      <div class="bxsd"><b>أتعس حظ</b>${sd ? `<span class="bxlkn" data-pp="${E(sd.pid)}">${E(sd.n)}</span><small>${en(sd.v)} صندوق ورا بعض بدون أسطوري</small>` : '<small>ما أحد للحين (من 15 صندوق وفوق)</small>'}<em>الجائزة: صندوق ذهب مواساة</em></div></div>
      ${ls.lucky || ls.sad ? `<small class="memut">الأسبوع اللي راح: ${ls.lucky ? `أسعد واحد ${E(ls.lucky.n)}` : ''}${ls.lucky && ls.sad ? '، ' : ''}${ls.sad ? `أتعس حظ ${E(ls.sad.n)}` : ''}</small>` : ''}
      <div class="bxlgl">${L.l.length ? L.l.map((x, i) => `<div class="bxlr r${x.r}" style="--rc:${RC[x.r]};animation-delay:${Math.min(i, 12) * .06}s"><span class="bxlav" data-pp="${E(x.pid)}">${E([...String(x.n)][0] || '؟')}</span><div><b>${E(x.t)}${x.sn ? ' #' + x.sn : ''}</b><small>${E(x.n)} · ${E(x.bt)} · ${en(x.v)} · ${ago(x.at)}</small></div><button type="button" data-rp="${i}">شوف الفتحة</button></div>`).join('') : '<div class="meempty"><b>ما طلع أسطوري ولا خرافي هالأسبوع للحين</b><p>أول واحد يطلع له ينكتب هنا.</p></div>'}</div>`;
  }
  async function page(tab) {
    if (tab) TAB = tab;
    if (window.meLoading) meLoading();
    V = await post('/api/bx', { op: 'view' }).catch(() => null);
    if (!V || !V.boxes) return window.meOv('<div class="meempty"><p>ما قدرنا نفتح الصناديق، جرّب بعد شوي</p></div>');
    window.meOv(`<div class="bxw">${head()}${TAB === 'inv' ? invHtml() : TAB === 'log' ? logHtml() : boxesHtml()}</div>`, 'mewide bxov');
    const R = document.getElementById('meOv');
    clearInterval(cdT); cdT = setInterval(() => { const c = R.querySelector('.bxcd'); if (!c || !c.isConnected) return clearInterval(cdT); c.innerHTML = cdTxt(+c.dataset.end); }, 1000);
    const setCase = async ids => { const r = await post('/api/bx', { op: 'case', ids }); if (r.err) return T(r.err); S('pop'); page('inv'); };
    R.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const sc = V.me.sc || [], id = b.dataset.sc; if (sc.includes(id)) return setCase(sc.filter(x => x !== id)); if (sc.length >= 3) return T('الواجهة فيها 3، شيل واحد أول'); setCase([...sc, id]); });
    R.querySelectorAll('[data-unc]').forEach(b => b.onclick = () => setCase((V.me.sc || []).filter(x => x !== b.dataset.unc)));
    R.querySelectorAll('[data-dy]').forEach(b => b.onclick = () => open(b.dataset.dy, 'day'));
    R.querySelectorAll('[data-sea]').forEach(b => b.onclick = async () => { const r = await post('/api/bx', { op: 'seas', act: b.dataset.sea, teamTok: teamTok() }); if (r.err) return T(r.err); T('تم'); page(); });
    R.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { const x = V.log.l[+b.dataset.rp]; if (!x) return; const it = { ...(item(x.id) || {}), id: x.id, t: x.t, r: x.r, v: x.v, k: x.id.split(':')[0], sn: x.sn }; play(x.b, { it, replay: x }); });
    R.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => window.openProfile && openProfile(b.dataset.pp));
    R.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => b.dataset.bt === 'mkt' ? window.progOpen('mkt') : page(b.dataset.bt));
    R.querySelectorAll('[data-open]').forEach(b => b.onclick = () => open(b.dataset.open));
    R.querySelectorAll('[data-free]').forEach(b => b.onclick = () => open(b.dataset.free, true));
    R.querySelectorAll('[data-eq]').forEach(b => b.onclick = async () => { const on = Object.values(V.me.eq).includes(b.dataset.eq); const r = await post('/api/equip', { id: on ? null : b.dataset.eq, kind: b.dataset.k }); if (r.err) return T(r.err); T(on ? 'شلته' : 'لبسته'); page(); });
    R.querySelectorAll('[data-q]').forEach(b => b.onclick = () => quick(b.dataset.q, () => page()));
    R.querySelectorAll('[data-ls]').forEach(b => b.onclick = () => { window.bxSellPick = b.dataset.ls; window.progOpen('mkt'); });
  }
  function quick(id, done) {
    const x = item(id); if (!x) return;
    confirmBox(`تبيع «${x.t}» للموقع بـ ${en(x.q)}؟`, 'بيع', async () => { const r = await post('/api/bx', { op: 'quick', id }); if (r.err) return T(r.err); S('coin'); T(`بعته بـ ${en(r.got)}`); done && done(); });
  }
  function confirmBox(msg, yes, f) { // بدل confirm(): كرت صغير
    let el = document.getElementById('bxCf'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'bxCf'; el.className = 'bxcf'; el.innerHTML = `<div><p>${E(msg)}</p><div><button type="button" class="y">${E(yes)}</button><button type="button" class="n">لا</button></div></div>`;
    document.body.appendChild(el); el.querySelector('.n').onclick = () => el.remove(); el.querySelector('.y').onclick = () => { el.remove(); f(); };
  }

  // ===== الفتح والانميشن =====
  const DUR = [900, 1300, 1700, 2200, 3000, 4200];
  let busy = false, skipT = null;
  async function open(bid, free) {
    if (busy) return; busy = true;
    const o = await post('/api/bx', { op: 'open', box: bid, free: free === 'day' ? 'day' : !!free }).catch(() => ({ err: 'صار خطأ، جرّب ثاني' }));
    if (o.err) { busy = false; return T(o.err); }
    play(bid, o);
  }
  function play(bid, o) {
    const r = o.it.r; let ov = document.getElementById('bxOv'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'bxOv'; ov.className = `bxov r${r}`; ov.style.setProperty('--rc', RC[r]);
    ov.innerHTML = `<div class="bxbg"></div>${r === 4 ? '<div class="bxflk"></div><div class="bxhb"></div>' : r === 5 ? '<div class="bxcosg"></div>' : ''}${r >= 2 ? '<div class="bxleak"></div>' : ''}<div class="bxshk" style="--d:${DUR[r]}ms"><div class="bxwob">${chest(bid)}</div></div>
      <p class="bxtease">${r === 5 ? 'لحظة... هذا شي ما ينشاف كل يوم' : r === 4 ? 'الشاشة تطفي... نبض أحمر...' : r === 3 ? 'شي ذهبي يلمع من داخل...' : r === 2 ? 'ضو بنفسجي...' : 'يفتح...'}</p><small class="bxskip">اضغط عشان تتخطى</small>`;
    document.body.appendChild(ov); S('ding');
    const go = () => { if (!ov.isConnected || ov.dataset.st) return; ov.dataset.st = 1; clearTimeout(skipT); burst(ov, bid, o); };
    ov.onclick = go; skipT = setTimeout(go, DUR[r]);
  }
  function burst(ov, bid, o) {
    const r = o.it.r; ov.onclick = null;
    ov.innerHTML = `<div class="bxbg"></div><div class="bxbst"></div>${r >= 2 ? '<div class="bxfsh"></div>' : ''}`;
    setTimeout(() => card(ov, bid, o), 480);
  }
  function card(ov, bid, o) {
    const r = o.it.r, it = o.it, b = V && V.boxes.find(x => x.id === bid);
    const conf = r === 3 ? Array.from({ length: 22 }, (_, i) => `<i class="bxcf3" style="left:${i * 37 % 100}%;width:${8 + i % 3 * 4}px;background:${['#ffc928', '#e8362d', '#2a5bd7', '#1fa35c', '#ef6fae', '#fff'][i % 6]};animation-duration:${2.2 + i % 5 * .35}s;animation-delay:${i % 7 * .25}s"></i>`).join('') : '';
    const emb = r === 4 ? Array.from({ length: 26 }, (_, i) => `<i class="bxemb" style="left:${i * 41 % 100}%;width:${5 + i % 4 * 3}px;height:${5 + i % 4 * 3}px;background:${['#ff2a2a', '#ff7a45', '#ffc928', '#ffd0d0'][i % 4]};animation-duration:${2 + i % 5 * .4}s;animation-delay:${i % 8 * .2}s"></i>`).join('') : '';
    ov.className = `bxov r${r} done${r >= 3 ? ' qk' : ''}`;
    ov.innerHTML = `<div class="bxbg"></div>${r >= 2 ? '<div class="bxrays"></div>' : ''}${r >= 1 ? '<div class="bxring"></div><div class="bxring b"></div>' : ''}${conf}${emb}
      <div class="bxcard2" role="dialog" aria-label="اللي طلع لك"><span class="bxchip">${RN[r]}</span><div class="bxart">${pv(it.id, it.t)}</div><b>${E(it.t)}</b>
      ${it.sn ? `<span class="bxsn">نسخة رقم ${String(it.sn).padStart(2, '0')} من ${it.max || 100}</span>` : ''}
      ${it.ss ? `<span class="bxss">${E(it.ss)}</span>` : ''}
      ${o.replay ? `<span class="bxval">فتحة ${E(o.replay.n)} من ${E(o.replay.bt)} · القيمة ${en(it.v)}</span><div class="bxact"><button type="button" data-a="x">سكّر</button></div>` : `<span class="bxval">${KN[it.k] || ''} · القيمة ${en(it.v)} · ${o.dup ? `مكرر، صار عندك ×${o.n}` : 'جديد عندك'}${o.pity ? ' · من الضمان' : ''}</span>
      <div class="bxact"><button type="button" class="w" data-a="eq">البسه الحين</button><button type="button" data-a="q">بيع فوري ${en(it.q)}</button><button type="button" data-a="again" ${o.gleft || !(b && b.used + 1 >= b.cap) ? '' : 'disabled'}>${o.gleft ? `افتح ثاني ببلاش (${o.gleft})` : 'افتح ثاني'}</button><button type="button" data-a="x">سكّر</button></div>`}</div>`;
    S(r >= 3 ? 'win' : 'coin');
    if (r === 5 && !o.replay && it.k === 'en' && window.enPlay) setTimeout(() => { if (ov.isConnected) enPlay(it.id.replace(/^en:(bx-)?/, ''), (V && V.me && V.me.n) || '', true); }, 1600); // الكوني: الدخلة تشتغل على طول
    const fin = re => { ov.remove(); busy = false; if (o.team) return; if (re !== false) page(o.replay ? 'log' : TAB === 'log' ? 'box' : TAB); };
    ov.querySelector('[data-a="x"]').onclick = () => fin();
    if (o.replay) return;
    ov.querySelector('[data-a="eq"]').onclick = async () => { const x = await post('/api/equip', { id: it.id, kind: it.k }); if (x.err) return T(x.err); T('لبسته'); fin(); };
    ov.querySelector('[data-a="q"]').onclick = async () => { const x = await post('/api/bx', { op: 'quick', id: it.id }); if (x.err) return T(x.err); S('coin'); T(`بعته بـ ${en(x.got)}`); fin(); };
    ov.querySelector('[data-a="again"]').onclick = () => { ov.remove(); busy = false; open(bid, o.gleft > 0); };
  }

  // ===== أحد طلع له أسطوري أو خرافي: بنر فوق للكل =====
  function drop(m) {
    const show = () => {
      let el = document.getElementById('bxDropT'); if (el) el.remove();
      el = document.createElement('div'); el.id = 'bxDropT'; el.className = `bxdrop r${m.r}`;
      el.innerHTML = m.r === 5 ? `<i>كوني</i><b>${E(m.n)}</b><em>${E(m.it)}${m.sn ? ' #' + m.sn : ''}</em><small>من ${E(m.b)}${m.left != null ? ` · باقي ${en(m.left)} نسخة` : ''}</small>` : m.r === 4 ? `<b>خرافي!</b> ${E(m.n)} طلع له <em>${E(m.it)}${m.sn ? ' #' + m.sn : ''}</em> من ${E(m.b)}${m.left != null ? ` <small>باقي ${en(m.left)} نسخة</small>` : ''}` : `<b>أسطوري!</b> ${E(m.n)} طلع له <em>${E(m.it)}</em> من ${E(m.b)}`;
      el.onclick = () => { el.remove(); window.openProfile && openProfile(m.pid); };
      document.body.appendChild(el); setTimeout(() => el.remove(), m.r === 5 ? 11000 : m.r === 4 ? 8000 : 6000); if (m.r === 5) S('win');
    };
    document.getElementById('bxOv') ? setTimeout(show, 5000) : show();
  }
  window.bxPage = page; window.bxDrop = drop; window.bxPlay = play; window.bxChest = chest; window.bxPv = pv; window.bxRC = RC; window.bxRN = RN;
})();
