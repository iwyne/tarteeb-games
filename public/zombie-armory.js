// مخزن زومبي الديرة: الشخصيات، الأسلحة، البيركات، الصناديق، والأبطال. ينفتح من اللوبي أو من شاشة النهاية.
const ZA = { d: null, tab: 'c' };
const ZICON = { abu: '👴', sultan: '🎖️', noura: '🩺', muhannad: '⚽', saleh: '🔨', umsalem: '🍲', captain: '✈️', ghost: '👻', shotgun: '💥', ak: '🔥', sniper: '🎯', fire: '🎆', mg: '⚙️', gold: '🌟', saw: '🪚', tarteeb: '⭐', rail: '⚡', dragon: '🐉', laser: '✴️', sword: '🗡️' };
function zaPost(o) { return fetch('/api/zb', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok, teamTok: window.teamTok && teamTok() }, o)) }).then(r => r.json()); }
function zaStars(lv) { return '<i class="zast">' + Array.from({ length: ZMETA.MAXLV }, (_, i) => i < lv ? '★' : '☆').join('') + '</i>'; }
async function zdArmory(tab) {
  if (tab) ZA.tab = tab;
  let el = document.getElementById('zaOv'); if (!el) { el = document.createElement('div'); el.id = 'zaOv'; el.className = 'zaov'; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el) el.remove(); }); }
  el.innerHTML = '<div class="zabox"><div class="zaload">نفتح المخزن…</div></div>';
  try { ZA.d = await zaPost({ op: 'get' }); } catch { ZA.d = { err: 'ما قدرنا نفتح المخزن' }; }
  zaDraw();
}
function zaDraw(flash) {
  const el = document.getElementById('zaOv'); if (!el) return; const d = ZA.d, Z = ZMETA;
  if (d.err) { el.innerHTML = `<div class="zabox"><button type="button" class="zax">✕</button><div class="zaload">${esc(d.err)}</div></div>`; el.querySelector('.zax').onclick = () => el.remove(); return; }
  const rar = r => `<em class="zar" style="--rc:${Z.RAR[r][1]}">${Z.RAR[r][0]}</em>`;
  let body = '';
  if (ZA.tab === 'c') body = `<div class="zagrid">${Object.entries(Z.CHARS).filter(([, c]) => !c.team || d.staff).map(([id, c]) => { const lv = d.ch[id] || (c.team && d.staff ? Z.MAXLV : 0), sel = d.sel.c === id;
    const act = lv ? (sel ? '<b class="zaon">معك ✓</b>' : `<button type="button" class="zab" data-sel="${id}">اختره</button>`) + (c.team ? '<b class="zaon">ماكس</b>' : lv < Z.MAXLV ? `<button type="button" class="zab g" data-up="${id}" data-k="c" ${d.c < Z.UP_COST[lv] ? 'disabled' : ''}>طوّر 💀${Z.UP_COST[lv]}</button>` : '<b class="zaon">ماكس</b>')
      : c.team ? '<b class="zalock">حصري لفريق ترتيب</b>' : c.pass ? `<b class="zalock">🔒 باس ترتيب مستوى ${c.pass} ${d.pass >= c.pass ? '(تفتح الجولة الجاية)' : `(أنت ${d.pass})`}</b>` : `<button type="button" class="zab g" data-buy="${id}" data-k="c" ${d.c < c.price ? 'disabled' : ''}>افتح 💀${c.price}</button>`;
    return `<div class="zacard ${lv ? '' : 'locked'} ${sel ? 'sel' : ''}" style="--rc:${Z.RAR[c.r][1]};--cc:${c.col}"><div class="zapic">${ZICON[id]}</div><div class="zainf"><b>${c.n}</b>${rar(c.r)}${c.team ? '<small class="zateam">حصري لفريق ترتيب</small>' : lv ? zaStars(lv) : ''}<small>${c.d}</small><p>✦ ${c.pas}</p><p>⚡ <b>${c.ab}:</b> ${c.abd} <span>(${Math.round(Z.stat(id, lv || 1).cd)} ث)</span></p></div><div class="zaact">${act}</div></div>`; }).join('')}</div>`;
  else if (ZA.tab === 'w') body = `<p class="zanote">السلاح اللي تختاره يكون معك من أول الجولة، وكل تطوير +10% ضرر عليه حتى لو اشتريته من البقالة.</p><div class="zagrid">
    <div class="zacard ${!d.sel.w ? 'sel' : ''}" style="--rc:#555"><div class="zapic">🔫</div><div class="zainf"><b>مسدس بس</b><small>تبدأ بالمسدس وتشتري من البقالة</small></div><div class="zaact">${!d.sel.w ? '<b class="zaon">معك ✓</b>' : '<button type="button" class="zab" data-selw="">اختره</button>'}</div></div>
    ${Object.entries(Z.WEAPX).filter(([, w]) => !w.team || d.staff).map(([id, w]) => { const lv = d.w[id] || (w.team && d.staff ? 1 : 0), sel = d.sel.w === id;
    const act = lv ? (sel ? '<b class="zaon">معك ✓</b>' : `<button type="button" class="zab" data-selw="${id}">خذه معك</button>`) + (w.team ? '<b class="zaon">فريق ترتيب</b>' : lv < Z.MAXLV ? `<button type="button" class="zab g" data-up="${id}" data-k="w" ${d.c < Z.UP_COST[lv] ? 'disabled' : ''}>طوّر 💀${Z.UP_COST[lv]}</button>` : '<b class="zaon">ماكس</b>')
      : w.rare ? '<b class="zalock">خرافي: يطلع نادر جداً من الصندوق الذهبي أو من العمدة</b>' : w.pass ? `<b class="zalock">🔒 باس ترتيب مستوى ${w.pass}</b>` : `<button type="button" class="zab g" data-buy="${id}" data-k="w" ${d.c < w.price ? 'disabled' : ''}>افتح 💀${w.price}</button>`;
    return `<div class="zacard ${lv ? '' : 'locked'} ${sel ? 'sel' : ''}" style="--rc:${Z.RAR[w.r][1]}"><div class="zapic">${ZICON[id]}</div><div class="zainf"><b>${w.n}</b>${rar(w.r)}${lv ? zaStars(lv) + `<small>ضرر +${(lv - 1) * 10}%</small>` : ''}</div><div class="zaact">${act}</div></div>`; }).join('')}</div>`;
  else if (ZA.tab === 'p') body = `<p class="zanote">البيركات تبقى معك كل جولة وبأي شخصية.</p><div class="zaperks">${Object.entries(Z.PERKS).map(([id, p]) => { const lv = d.pk[id] || 0;
    return `<div class="zaperk"><span>${p.ic}</span><div><b>${p.n}</b><small>${p.d} لكل مستوى · الحين ${lv}/${Z.MAXLV}</small><i class="zabar"><em style="width:${lv / Z.MAXLV * 100}%"></em></i></div>${lv < Z.MAXLV ? `<button type="button" class="zab g" data-up="${id}" data-k="p" ${d.c < Z.PERK_COST[lv] ? 'disabled' : ''}>💀${Z.PERK_COST[lv]}</button>` : '<b class="zaon">ماكس</b>'}</div>`; }).join('')}</div>`;
  else if (ZA.tab === 'b') body = `<div class="zacrates">${['w', 'g'].map(k => `<div class="zacrate ${k}"><div class="zacr ${flash && flash.kind === k ? 'shake' : ''}">${k === 'g' ? '🎁' : '📦'}</div><b>${Z.CRATE[k].n}</b><small>${k === 'g' ? 'شخصيات وأسلحة أكثر' : 'جماجم، وأحياناً سلاح أو شخصية'}</small><span>عندك ${d.cr[k] || 0}</span>
      <button type="button" class="zab g" data-open="${k}" ${d.cr[k] > 0 ? '' : 'disabled'}>افتح</button><button type="button" class="zab" data-crate="${k}" ${d.c < Z.CRATE[k].price ? 'disabled' : ''}>اشتر 💀${Z.CRATE[k].price}</button></div>`).join('')}</div>
      ${flash && flash.got ? zaGot(flash.got) : ''}<p class="zanote">تاخذ صندوق خشب كل 4 موجات، وصندوق ذهبي لو طيّحت العمدة.</p>`;
  else if (ZA.tab === 'm') body = `<p class="zanote">المهام اليومية تتجدد كل يوم، والأسبوعية كل أحد. تنحسب من جولاتك لحالها.</p><div class="zams">${(d.ms || []).map(m => `<div class="zam ${m.done ? 'done' : ''}"><em>${m.id.startsWith('w:') ? 'أسبوعية' : 'يومية'}</em><b>${esc(m.t)}</b><i class="zabar"><em style="width:${Math.min(100, m.p / m.n * 100)}%"></em></i><small>${m.p}/${m.n}</small><span>${m.done ? 'خلصت ✓' : `💀${m.rw.c}${m.rw.w ? ' + 📦' : ''}${m.rw.g ? ' + 🎁' : ''}`}</span></div>`).join('')}</div>`;
  else if (ZA.tab === 's') body = `<p class="zanote">السكن يلوّن كل أسلحتك بالجولة، وربعك يشوفونه.</p><div class="zagrid">${Object.entries(Z.SKINS).filter(([, k]) => !k.team || d.staff).map(([id, k]) => { const own = id === 'std' || (d.sk || {})[id] || (k.team && d.staff), sel = (d.sel.s || 'std') === id, hex = '#' + k.col.toString(16).padStart(6, '0');
    const act = own ? (sel ? '<b class="zaon">معك ✓</b>' : `<button type="button" class="zab" data-sels="${id}">لبّسه</button>`) : k.wk ? '<b class="zalock">للأول بالليلة الكاملة كل أسبوع</b>' : k.ss ? '<b class="zalock">جايزة آخر درجة بموسمه</b>' : k.rare ? '<b class="zalock">خرافي: من الصندوق الذهبي بس</b>' : `<button type="button" class="zab g" data-buys="${id}" ${d.c < k.price ? 'disabled' : ''}>افتح 💀${k.price}</button>`;
    return `<div class="zacard ${own ? '' : 'locked'} ${sel ? 'sel' : ''}" style="--rc:${hex}"><div class="zapic"><i class="zasw" style="background:${hex};${k.emi ? 'box-shadow:0 0 14px ' + hex : ''}"></i></div><div class="zainf"><b>${k.n}</b>${k.team ? '<small class="zateam">حصري لفريق ترتيب</small>' : ''}</div><div class="zaact">${act}</div></div>`; }).join('')}</div>`;
  else if (ZA.tab === 'x') body = `${d.best.w ? `<p class="zanote">أرسل أفضل رقم لك (الموجة ${d.best.w}) لربعك. اللي يكسره ياخذ 💀150.</p><div class="zafr" id="zaFr">نجيب ربعك…</div>` : '<p class="zanote">العب جولة أول عشان يكون عندك رقم تتحدى فيه ربعك.</p>'}
      <h4 class="zah4">تحديات وصلتك</h4>${(d.inbox || []).length ? `<div class="zams">${d.inbox.slice().reverse().map(e => `<div class="zam ${e.won ? 'done' : ''}"><em>${esc(e.n)}</em><b>اكسر الموجة ${e.w} (${e.k} زومبي)</b><span>${e.won ? 'كسرته ✓' : 'العب وكسره'}</span><button type="button" class="zab" data-chx="${esc(e.id)}">✕</button></div>`).join('')}</div>` : '<p class="zanote">ما وصلك شي للحين.</p>'}`;
  else if (ZA.tab === 'ss') { const S = d.ss, days = Math.max(0, Math.ceil((S.end - Date.now()) / 864e5)), top = S.tiers[S.tiers.length - 1][0], K = Z.SKINS[S.sk], hex = '#' + K.col.toString(16).padStart(6, '0');
    body = `<div class="zass" style="--rc:${hex}"><b>${esc(S.n)}</b><small>باقي ${days} يوم · نقاطك ${S.pts}</small><i class="zabar"><em style="width:${Math.min(100, S.pts / top * 100)}%"></em></i>
      <div class="zatiers">${S.tiers.map(([need, kind, n], i) => `<div class="${S.got.includes(i) ? 'done' : S.pts >= need ? 'done' : ''}"><em>${need}</em><b>${kind === 'w' ? '📦 ×' + n : kind === 'g' ? '🎁 ×' + n : kind === 'c' ? '💀' + n : 'سكن ' + esc(K.n)}</b>${kind === 's' ? `<i class="zasw" style="background:${hex};box-shadow:0 0 12px ${hex}"></i>` : ''}</div>`).join('')}</div>
      <p class="zanote">النقاط: كل موجة نقطة، وكل 20 قتلة نقطة، والفوز 5. الموسم يتجدد أول كل شهر بسكن جديد. وكل جولة تعطيك XP بباس ترتيب بعد.</p></div>`; }
  else if (ZA.tab === 'a') { const have = d.ach || [];
    body = `<p class="zanote">كل إنجاز يعطيك جماجم ولقب. اللقب يطلع جنب اسمك بالجولة.</p><div class="zams">${Z.ACH.map(a => { const on = have.includes(a.id), p = Math.min(a.v, (d.lt || {})[a.k] || 0);
      return `<div class="zam ${on ? 'done' : ''}"><em>«${esc(a.n)}»</em><b>${esc(a.d)}</b><i class="zabar"><em style="width:${p / a.v * 100}%"></em></i><small>${p}/${a.v}</small><span>${on ? (d.title === a.id ? '<b class="zaon">لقبك ✓</b>' : `<button type="button" class="zab" data-ttl="${a.id}">حطه لقبي</button>`) : '💀' + a.c}</span></div>`; }).join('')}</div>${d.title ? '<button type="button" class="zab" data-ttl="" style="margin-top:.6em">شيل اللقب</button>' : ''}`; }
  else if (ZA.tab === 'k') { const c = d.clan;
    body = c ? `<div class="zaclan"><b>[${esc(c.tag)}] ${esc(c.n)}</b><small>كود الدعوة: <code>${esc(c.code)}</code> (عطه ربعك)</small><i class="zabar"><em style="width:${Math.min(100, (c.pts % c.next) / c.next * 100)}%"></em></i><small>مستوى ${c.lvl} · ${c.pts % c.next}/${c.next} للصندوق الذهبي الجاي لكل الأعضاء</small>
      <div class="zafrl">${c.mem.map(x => `<span>${x.own ? '👑 ' : ''}${esc(x.n)}${x.me ? ' (انت)' : ''}</span>`).join('')}</div><button type="button" class="zab" id="zaCLeave">اطلع من العشيرة</button></div>
      <p class="zanote">ربع الجماجم اللي يجمعها كل عضو تنحسب للعشيرة، وكل ما تعبّت العدّاد كل الأعضاء ياخذون صندوق ذهبي. وشعار العشيرة يطلع جنب اسمك.</p>`
      : `<p class="zanote">العشيرة: لين 20 لاعب، ربع جماجمكم تنجمع للعشيرة وتعطيكم صناديق ذهبية مع بعض.</p><div class="zaform"><input id="zaCN" maxlength="20" placeholder="اسم العشيرة"><input id="zaCT" maxlength="4" placeholder="شعار (4 حروف)"><button type="button" class="zab g" id="zaCNew" ${d.c < Z.CLAN_COST ? 'disabled' : ''}>سوّها 💀${Z.CLAN_COST}</button></div>
      <div class="zaform"><input id="zaCC" maxlength="8" placeholder="كود عشيرة ربعك"><button type="button" class="zab" id="zaCJoin">ادخل</button></div>`; }
  else if (ZA.tab === 'adm') body = `<div class="zaadm"><div class="zaform"><input id="zaAq" placeholder="دوّر لاعب بالاسم (فاضي = آخر اللاعبين)"><button type="button" class="zab" id="zaAs">دوّر</button></div><div id="zaAl" class="zafrl"></div>
      <p class="zanote">اللاعب المختار: <b id="zaAw">انت</b></p>
      <div class="zaform"><input id="zaAn" type="number" value="1000" placeholder="العدد"><button type="button" class="zab g" data-ad="coins">+ جماجم</button><button type="button" class="zab" data-ad="coins" data-neg>- جماجم</button><button type="button" class="zab g" data-ad="crw">+ صناديق خشب</button><button type="button" class="zab g" data-ad="crg">+ صناديق ذهب</button><button type="button" class="zab" data-ad="crg" data-neg>- صناديق ذهب</button></div>
      <div class="zaform"><select id="zaAk"><option value="char">شخصية</option><option value="weap">سلاح</option><option value="skin">سكن</option><option value="perk">بيرك</option><option value="ach">إنجاز</option></select><select id="zaAi"></select><select id="zaAv">${[1, 2, 3, 4, 5].map(v => `<option value="${v}">مستوى ${v}</option>`).join('')}</select><button type="button" class="zab g" id="zaAg">أعطه</button><button type="button" class="zab" id="zaAt">شيله</button></div>
      <div class="zaform"><button type="button" class="zab g" data-ad="all">افتح له كل شي ماكس</button><button type="button" class="zab red" data-ad="reset">صفّر حسابه</button></div><pre id="zaAo" class="zaout"></pre></div>`;
  else if (ZA.tab === 'v') body = '<div id="zaClips" class="zaclips">نجيب المقاطع…</div>';
  else body = `<div class="zalb">${(d.night && d.night.top.length) ? `<p class="zanote">🌙 ليلة كاملة: أبطال هالأسبوع (الأول ياخذ سكن «تاج الليل»)</p><table>${d.night.top.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.n)}</td><td>الموجة ${x.w}</td><td>${x.k}</td></tr>`).join('')}</table>` : ''}<p class="zanote">أبطال الحارة: أبعد موجة وصلوها</p>${(d.lb || []).length ? `<table>${d.lb.map((x, i) => `<tr><td>${i + 1}</td><td>${ZICON[x.c] || ''} ${esc(x.n)}</td><td>الموجة ${x.w}</td><td>${x.k} زومبي</td></tr>`).join('')}</table>` : '<p class="zanote">محد سجّل للحين. كن أول واحد!</p>'}
      <div class="zame"><span>أفضل لك: <b>الموجة ${d.best.w}</b> (${d.best.k} زومبي)</span><span>جولاتك: ${d.games}</span><span>قتلت: ${d.kills}</span></div>
      <h4 class="zah4">أوراق الحارة ${(d.nt || []).length}/${Z.NOTES.length}</h4><div class="zanotes">${Z.NOTES.map((t, i) => (d.nt || []).includes(i) ? `<p>${esc(t)}</p>` : '<p class="lk">ورقة ما لقيتها للحين…</p>').join('')}</div></div>`;
  el.innerHTML = `<div class="zabox"><div class="zahd"><b>مخزن الحارة</b><span class="zac">💀 ${d.c} جمجمة</span><span class="zacrn">📦 ${d.cr.w || 0} · 🎁 ${d.cr.g || 0}</span><button type="button" class="zax">✕</button></div>
    <div class="zatabs">${[['c', 'الشخصيات'], ['w', 'الأسلحة'], ['s', 'السكنات'], ['p', 'البيركات'], ['b', 'الصناديق'], ['m', 'المهام'], ['ss', 'الموسم'], ['a', 'الإنجازات'], ['k', 'العشيرة'], ['x', 'التحديات'], ['v', 'مقاطع الأسبوع'], ['l', 'الأبطال']].concat(d.ali ? [['adm', '👑 لوحة علي']] : []).map(([k, t]) => `<button type="button" data-tab="${k}" class="${ZA.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>${window.teamTok && teamTok() && !d.teamOk ? '<p class="zawarn">انت داخل مكان التيم بس السيرفر ما تعرّف عليك. اطلع من مكان التيم وادخل من جديد، وتأكد إن TEAM_PIN وSESSION_SECRET محطوطين بـ Render.</p>' : d.teamOk ? '<p class="zateamok">فريق ترتيب ✓ أسلحتك وشخصيتك الحصرية مفتوحة</p>' : ''}<div class="zabody">${body}</div></div>`;
  const act = async (o, f) => { const r = await zaPost(o).catch(() => ({ err: 'ما ضبط' })); if (r.err) { toast(r.err); return; } ZA.d = r; zaDraw(f && f(r)); };
  el.querySelector('.zax').onclick = () => el.remove();
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { ZA.tab = b.dataset.tab; zaDraw(); });
  el.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => act({ op: 'sel', c: b.dataset.sel }));
  el.querySelectorAll('[data-selw]').forEach(b => b.onclick = () => act({ op: 'sel', w: b.dataset.selw }));
  el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => act({ op: 'up', id: b.dataset.up, kind: b.dataset.k }));
  el.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => act({ op: 'buy', id: b.dataset.buy, kind: b.dataset.k }));
  el.querySelectorAll('[data-sels]').forEach(b => b.onclick = () => act({ op: 'sel', s: b.dataset.sels }));
  el.querySelectorAll('[data-buys]').forEach(b => b.onclick = () => act({ op: 'buy', id: b.dataset.buys, kind: 's' }));
  el.querySelectorAll('[data-chx]').forEach(b => b.onclick = () => act({ op: 'chalx', id: b.dataset.chx }));
  if (ZA.tab === 'x') zaFriends();
  if (ZA.tab === 'v') zaClips();
  if (ZA.tab === 'adm') zaAdmin();
  el.querySelectorAll('[data-ttl]').forEach(b => b.onclick = () => act({ op: 'title', id: b.dataset.ttl }));
  { const q = id => el.querySelector('#' + id); if (q('zaCNew')) q('zaCNew').onclick = () => act({ op: 'clanNew', n: q('zaCN').value, tag: q('zaCT').value }); if (q('zaCJoin')) q('zaCJoin').onclick = () => act({ op: 'clanJoin', code: q('zaCC').value }); if (q('zaCLeave')) q('zaCLeave').onclick = () => { if (confirm('أكيد تطلع من العشيرة؟')) act({ op: 'clanLeave' }); }; }
  el.querySelectorAll('[data-crate]').forEach(b => b.onclick = () => act({ op: 'crate', kind: b.dataset.crate }));
  el.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => { const k = b.dataset.open; zaDraw({ kind: k }); try { sfx('drum'); } catch {} await new Promise(r => setTimeout(r, 900)); act({ op: 'open', kind: k }, r => ({ kind: '', got: r.got })); });
}
const zaWho = () => 'dev=' + encodeURIComponent(DEV || '') + (DC && DC.tok ? '&dtok=' + encodeURIComponent(DC.tok) : '');
function zaAdmin() {
  const $ = id => document.getElementById(id), Z = ZMETA; if (!$('zaAk')) return;
  const ids = () => { const k = $('zaAk').value, L = k === 'char' ? Object.entries(Z.CHARS).map(([i, x]) => [i, x.n]) : k === 'weap' ? Object.entries(Z.WEAPX).map(([i, x]) => [i, x.n]) : k === 'skin' ? Object.entries(Z.SKINS).map(([i, x]) => [i, x.n]) : k === 'perk' ? Object.entries(Z.PERKS).map(([i, x]) => [i, x.n]) : Z.ACH.map(a => [a.id, a.n]); $('zaAi').innerHTML = L.map(([i, n]) => `<option value="${i}">${esc(n)}</option>`).join(''); };
  ids(); $('zaAk').onchange = ids;
  const go = async o => { const r = await zaPost(Object.assign({ op: 'adm', pid: ZA.adm || '' }, o)).catch(() => ({ err: 'ما ضبط' })); if (r.err) return toast(r.err); if (r.players) return r; const t = r.t; $('zaAo').textContent = `${r.who}: ${t.c} جمجمة · خشب ${t.cr.w || 0} · ذهب ${t.cr.g || 0}\nالشخصيات: ${Object.keys(t.ch).map(c => (Z.CHARS[c] || {}).n + ' ' + t.ch[c]).join('، ')}\nالأسلحة: ${Object.keys(t.w).map(w => (Z.WEAPX[w] || {}).n + ' ' + t.w[w]).join('، ') || '-'}\nالسكنات: ${Object.keys(t.sk).map(q => (Z.SKINS[q] || {}).n).join('، ') || '-'}`; toast('تم'); if (!ZA.adm) { ZA.d = await zaPost({ op: 'get' }).catch(() => ZA.d); } return r; };
  const list = async () => { const r = await go({ a: 'list', q: $('zaAq').value }); if (!r || !r.players) return; $('zaAl').innerHTML = `<button type="button" class="zab ${!ZA.adm ? 'g' : ''}" data-ap="">انت</button>` + r.players.map(x => `<button type="button" class="zab ${ZA.adm === x.p ? 'g' : ''}" data-ap="${esc(x.p)}">${esc(x.n)}</button>`).join('');
    $('zaAl').querySelectorAll('[data-ap]').forEach(b => b.onclick = () => { ZA.adm = b.dataset.ap; $('zaAw').textContent = b.textContent; list(); }); };
  $('zaAs').onclick = list; list();
  document.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => { const a = b.dataset.ad; if (a === 'reset' && !confirm('أكيد تصفّر حسابه بالزومبي؟')) return; go({ a, n: (b.hasAttribute('data-neg') ? -1 : 1) * Math.abs(+$('zaAn').value || 0) }); });
  $('zaAg').onclick = () => go({ a: $('zaAk').value, id: $('zaAi').value, n: +$('zaAv').value || 1 });
  $('zaAt').onclick = () => go({ a: $('zaAk').value, id: $('zaAi').value, n: 0 });
}
async function zaClips() {
  const box = document.getElementById('zaClips'); if (!box) return; let o; try { o = await fetch('/api/zclip/list?' + zaWho()).then(r => r.json()); } catch { o = null; }
  if (!document.getElementById('zaClips')) return; if (!o) { box.textContent = 'ما ضبط، جرّب بعدين'; return; }
  const card = (x, rank) => `<div class="zaclipc"><video src="${x.u}" preload="metadata" muted playsinline controls loop></video><div><b>${rank ? rank + '. ' : ''}${esc(x.n)}</b><span>❤️ ${x.v}</span>${x.mine ? `<button type="button" class="zab" data-cdel="${x.id}">احذفه</button>` : rank === 0 ? '' : `<button type="button" class="zab ${x.voted ? '' : 'g'}" data-vote="${x.id}">${x.voted ? 'شيل صوتك' : 'صوّت'}</button>`}</div></div>`;
  box.innerHTML = `<p class="zanote">ارفع «آخر 10 ثواني» من شاشة النهاية، والكل يصوّتون. يتجدد كل أحد.</p>${o.prev.length ? `<h4 class="zah4">أبطال الأسبوع اللي فات</h4><div class="zaclipg">${o.prev.map((x, i) => card(x, 0)).join('')}</div>` : ''}<h4 class="zah4">هالأسبوع</h4>${o.list.length ? `<div class="zaclipg">${o.list.map((x, i) => card(x, i + 1)).join('')}</div>` : '<p class="zanote">ما فيه مقاطع للحين. كن الأول!</p>'}`;
  const post = (path, b) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, b)) }).then(r => r.json());
  box.querySelectorAll('[data-vote]').forEach(b => b.onclick = async () => { const r = await post('/api/zclip/vote', { id: b.dataset.vote }).catch(() => ({ err: 'ما ضبط' })); if (r.err) return toast(r.err); zaClips(); });
  box.querySelectorAll('[data-cdel]').forEach(b => b.onclick = async () => { if (!confirm('تحذف مقطعك؟')) return; const r = await post('/api/zclip/del', { id: b.dataset.cdel }).catch(() => ({ err: 'ما ضبط' })); if (r.err) return toast(r.err); zaClips(); });
}
async function zaUpClip(blob, btn) {
  if (!blob) return; if (blob.size > 10 * 1024 * 1024) return toast('المقطع كبير (أكثر من 10 ميقا)'); btn.disabled = true; btn.textContent = 'يرفع…';
  try { const r = await fetch('/api/zclip/up?' + zaWho() + '&n=' + encodeURIComponent((window.S && S.players && (S.players.find(p => p.id === S.me) || {}).name) || ''), { method: 'POST', headers: { 'Content-Type': blob.type || 'video/webm' }, body: blob }).then(r => r.json());
    if (r.err) { toast(r.err); btn.disabled = false; btn.textContent = 'ارفعه لمقاطع الأسبوع'; return; } btn.textContent = 'انرفع ✓'; toast('انرفع! شوفه بالمخزن ← مقاطع الأسبوع'); } catch { toast('ما ضبط الرفع'); btn.disabled = false; btn.textContent = 'ارفعه لمقاطع الأسبوع'; }
}
window.zaUpClip = zaUpClip;
async function zaFriends() {
  const box = document.getElementById('zaFr'); if (!box) return;
  let L = []; try { const o = await fetch('/api/friends', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'list' }) }).then(r => r.json()); L = (o.list || []).filter(f => f.mut); } catch {}
  if (!document.getElementById('zaFr')) return;
  if (!L.length) { box.innerHTML = '<p class="zanote">ما عندك ربع للحين. ضيفهم من صفحتك (لازم الثنين ضايفين بعض).</p>'; return; }
  box.innerHTML = `<div class="zafrl">${L.map(f => `<label><input type="checkbox" value="${esc(f.pid)}" checked> ${esc(f.n)}${f.on ? ' <i class="zaonl"></i>' : ''}</label>`).join('')}</div><button type="button" class="zab g" id="zaChal">تحدّاهم</button>`;
  box.querySelector('#zaChal').onclick = async () => { const pids = [...box.querySelectorAll('input:checked')].map(i => i.value); if (!pids.length) return toast('اختر أحد'); const r = await zaPost({ op: 'chal', pids }).catch(() => ({ err: 'ما ضبط' })); if (r.err) return toast(r.err); ZA.d = r; toast(`انرسل التحدي لـ ${r.sent}`); zaDraw(); };
}
function zaGot(g) {
  const Z = ZMETA, rc = Z.RAR[g.r] ? Z.RAR[g.r][1] : '#aaa';
  if (g.k === 'skin') { try { sfx('win'); } catch {} return `<div class="zagot" style="--rc:${rc}"><em>${Z.RAR[g.r][0]}</em><b>سكن ${Z.SKINS[g.id].n}<small>سكن خرافي!</small></b></div>`; }
  const t = g.k === 'coins' ? `💀 ${g.n} جمجمة` : g.k === 'char' ? `${ZICON[g.id]} ${Z.CHARS[g.id].n}<small>شخصية جديدة!</small>` : g.k === 'weap' ? `${ZICON[g.id]} ${Z.WEAPX[g.id].n}<small>سلاح جديد!</small>` : g.k === 'charup' ? `${ZICON[g.id]} ${Z.CHARS[g.id].n} مستوى ${g.lv}<small>تطوير مجاني!</small>` : `${ZICON[g.id]} ${Z.WEAPX[g.id].n} مستوى ${g.lv}<small>تطوير مجاني!</small>`;
  try { sfx(g.r === 'l' || g.r === 'e' ? 'win' : 'ding'); } catch {}
  return `<div class="zagot" style="--rc:${rc}"><em>${Z.RAR[g.r] ? Z.RAR[g.r][0] : ''}</em><b>${t}</b></div>`;
}
// ملخص نهاية الجولة
function zombieOverHtml(g) {
  const nm = id => { const p = S.players.find(q => q.id === id); return p ? esc(p.name) : '؟'; }, Z = window.ZMETA;
  const rows = (g.sc || []).slice().sort((a, b) => b[1] - a[1]).map(([id, k, mo, d, c, rv], i) => `<tr class="${id === S.me ? 'me' : ''}"><td>${i === 0 ? '👑' : i + 1}</td><td>${ZICON[c] || ''} ${nm(id)}</td><td>${k} 🧟</td><td>${rv || 0} 🙌</td><td>${d} 😵</td></tr>`).join('');
  const rw = g.rw, me = g.me;
  const reward = rw ? `<div class="zarw"><div><span>💀</span><b>+${rw.coins}</b><small>جمجمة</small></div><div><span>📦</span><b>+${rw.crates.w}</b><small>خشب</small></div><div><span>🎁</span><b>+${rw.crates.g}</b><small>ذهبي</small></div><div><span>🏆</span><b>${rw.rank || '-'}</b><small>ترتيبك</small></div></div>${rw.newBest ? '<p class="zanew">رقم قياسي جديد لك! 🔥</p>' : rw.best ? `<p class="zanote">أفضل لك: الموجة ${rw.best.w}</p>` : ''}${rw.saved ? '' : '<p class="zanote">العب أي جولة بالموقع عشان يصير لك حساب وتنحفظ جماجمك</p>'}`
    : (me ? '<p class="zanote">نحسب جوائزك…</p>' : '');
  return `<div class="zdover zsum"><div class="zsumh"><b>${g.win === 'win' ? (g.mode === 'escape' ? 'هربتوا من الحارة! 🚙' : g.mode === 'stand' ? 'صمد المسجد! 🏆' : 'نجت الحارة! 🏆') : g.mode === 'stand' && g.obj && g.obj[0] <= 0 ? 'انكسر باب المسجد' : 'الزومبي أكلوا الحارة'}</b><span>وصلتوا <em>الموجة ${g.wave}</em></span></div>${reward}
    <table class="zst"><tr><th></th><th>اللاعب</th><th>قتل</th><th>قوّم</th><th>طاح</th></tr>${rows}</table>
    ${(g.lb || []).length ? `<details class="zalbx"><summary>أبطال الحارة</summary><table>${g.lb.map((x, i) => `<tr><td>${i + 1}</td><td>${ZICON[x.c] || ''} ${esc(x.n)}</td><td>الموجة ${x.w}</td></tr>`).join('')}</table></details>` : ''}
    ${rw && ((rw.ms || []).length || rw.myth || (rw.chal || []).length || (rw.ach || []).length || (rw.ssUp || []).length) ? `<div class="zaext">${(rw.ach || []).map(t => `<p>إنجاز جديد: <b>«${esc(t)}»</b> (صار لقب تقدر تحطه)</p>`).join('')}${(rw.ssUp || []).length ? `<p>وصلت درجة جديدة بالموسم <b>(${rw.ssUp.length})</b></p>` : ''}${(rw.ms || []).map(t => `<p>مهمة خلصت: <b>${esc(t)}</b></p>`).join('')}${rw.myth ? `<p class="zamyth">طلع لك سلاح خرافي: <b>${esc(Z.WEAPX[rw.myth].n)}</b></p>` : ''}${(rw.chal || []).map(n => `<p>كسرت تحدي <b>${esc(n)}</b> · 💀150</p>`).join('')}</div>` : ''}
    <div class="zarow2"><button type="button" class="btn red zdarm" onclick="zdArmory()">💀 افتح المخزن</button><button type="button" class="btn" onclick="window.zdClip && zdClip()">🎬 آخر 10 ثواني</button><button type="button" class="btn" onclick="zdArmory('x')">تحدّى ربعك</button></div></div>`;
}
window.zdArmory = zdArmory; window.zombieOverHtml = zombieOverHtml;
