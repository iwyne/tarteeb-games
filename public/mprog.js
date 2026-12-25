// ===== التقدّم: الموسم (الباس + المهام)، الرانك، الإنجازات، السوق =====
// ينحمّل مع me.js (GAME_JS._me). البيانات: /api/prog (لي) و/api/prog/meta (ثابت) و/api/rank و/api/mkt.
(() => {
  const N = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const NN = n => N(Number(n || 0).toLocaleString('en-US').replace(/,/g, '٬'));
  const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, o)) }).then(r => r.json());
  const P = { meta: null };
  const meta = () => P.meta || (P.meta = fetch('/api/prog/meta').then(r => r.json()));
  const gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
  const TC = { un: '#b9b0a2', br: '#c98a55', si: '#b8c2cc', go: '#ffc928', pl: '#5fd0c0', di: '#7fb2ff', le: '#ff5a7a' };
  // شعار الرانك: درع بلون الفئة وعليه رقم القسم
  window.tierSvg = (tid, div, sz = 34) => {
    const c = TC[tid] || TC.un, roman = ['', 'I', 'II', 'III'][div || 0] || '';
    const gem = tid === 'le' ? '<path d="M20 11l4 6-4 9-4-9z" fill="#fff"/>' : tid === 'di' ? '<path d="M14 15h12l-6 10z" fill="#fff" opacity=".9"/>' : '';
    return `<svg class="tsvg" width="${sz}" height="${sz}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l14 5v11c0 9-6 15-14 18C12 34 6 28 6 19V8z" fill="${c}" stroke="#16130f" stroke-width="3" stroke-linejoin="round"/>${gem}${roman ? `<text x="20" y="${gem ? 34 : 26}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${gem ? 8 : 12}" fill="#16130f">${roman}</text>` : ''}</svg>`;
  };
  const divOf = s => { const m = /\s(I{1,3})$/.exec(s || ''); return m ? m[1].length : 0; };
  const left = ms => { const h = Math.max(0, Math.floor(ms / 3600e3)); return h >= 48 ? `${N(Math.floor(h / 24))} يوم` : h >= 1 ? `${N(h)} ساعة` : `${N(Math.max(1, Math.ceil(ms / 60e3)))} دقيقة`; };
  const itemName = (M, id) => (M.passItems && M.passItems[id]) || id;
  const reward = (M, r) => {
    if (!r.id) return `<span class="pvbal">+${N(r.bal)}</span>`;
    const k = r.id.split(':')[0];
    const ic = k === 'av' ? '<i class="pvic av"></i>' : k === 'fr' ? '<i class="pvic fr"></i>' : k === 'nc' ? '<i class="pvic nc"></i>' : '<i class="pvic tt"></i>';
    return `${ic}<span class="pvt">${esc(itemName(M, r.id))}</span>`;
  };
  const tabs = on => `<div class="pgtabs">${[['season', 'الموسم'], ['rank', 'الرانك'], ['ach', 'الإنجازات'], ['mkt', 'السوق'], ...(IN_DISCORD ? [] : [['box', 'الصناديق']])].map(([k, t]) => `<button data-pg="${k}" class="${on === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const bindTabs = () => document.querySelectorAll('#meOv [data-pg]').forEach(b => b.onclick = () => window.progOpen(b.dataset.pg));
  const need = async () => {
    if (IN_DISCORD) return null;
    let [M, v] = await Promise.all([meta(), post('/api/prog', {})]).catch(() => [null, null]);
    if (M && v && v.season && M.s !== v.season.s) { P.meta = null; M = await meta().catch(() => null); } // تبدّل الموسم والصفحة مفتوحة
    return M && v && !v.none ? { M, v } : { M, v: null };
  };
  const empty = (t) => window.meOv(`${tabs(t)}<div class="meempty"><b>ما عندك تقدّم للحين</b><p>العب جولة وحدة ويبدأ موسمك ورانكك.</p></div>`, 'mewide');

  // ===== الموسم: الباس + المهام =====
  async function season() {
    window.meLoading(); const d = await need(); if (!d || !d.v) { empty('season'); return bindTabs(); }
    const { M, v } = d, p = v.pass, cur = Math.min(p.max, p.lv), into = p.xp - p.lv * p.per;
    const node = r => { const got = r.l <= p.lv; return `<div class="pvn${got ? ' got' : ''}${r.l === p.lv + 1 ? ' next' : ''}${r.id ? ' big' : ''}" data-l="${r.l}"><b>${N(r.l)}</b><div class="pvr">${reward(M, r)}</div></div>`; };
    const mrow = m => `<div class="msr${m.done ? ' done' : ''}"><div class="msc"></div><div class="mst"><b>${esc(N(m.t))}</b><div class="msbar"><i style="width:${Math.round(m.p / m.n * 100)}%"></i></div></div><span class="msp">${N(m.p)}/${N(m.n)}</span><span class="msx">+${N(m.xp)}</span></div>`;
    window.meOv(`${tabs('season')}<div class="pvs">
      <div class="pvhd"><div><h2>الموسم ${N(v.season.s)}</h2><small class="memut">${v.season.end > Date.now() ? `ينتهي بعد ${left(v.season.end - Date.now())}` : 'ينتهي قريب'}</small></div>
        <div class="pvlv"><span>مستوى الباس</span><b>${N(cur)}</b><small>من ${N(p.max)}</small></div></div>
      ${p.lv < p.max ? `<div class="pvxp"><div class="melvbar"><i style="width:${Math.round(into / p.per * 100)}%"></i></div><small class="memut">${N(into)} / ${N(p.per)} خبرة للمستوى ${N(p.lv + 1)}</small></div>` : '<div class="ptschip">خلّصت الباس كامل!</div>'}
      ${v.season.s >= 2 && window.s2Hero ? s2Hero(M, v) : `<div class="pvtrack" id="pvTrack">${M.pass.map(node).join('')}</div>`}
      <small class="memut">الخبرة: كل جولة +٢٥، والفوز +٢٥ زيادة (ضد البوتات أقل)، والمهام والإنجازات تعطي أكثر. كل الجوائز مجانية.</small>
      <div class="mssec"><div class="mesec">مهام اليوم <small>تتجدد بعد ${left(v.ms.dLeft)}</small></div>${v.ms.d.map(mrow).join('')}</div>
      <div class="mssec"><div class="mesec">مهام الأسبوع <small>تتجدد بعد ${left(v.ms.wLeft)}</small></div>${v.ms.w.map(mrow).join('')}</div>
    </div>`, 'mewide');
    bindTabs();
    const tr = document.getElementById('pvTrack'), at = tr && (tr.querySelector('.next') || tr.querySelector('.got:last-of-type'));
    if (at) requestAnimationFrame(() => { tr.scrollLeft = at.offsetLeft - tr.clientWidth / 2 + at.clientWidth / 2; });
  }

  // ===== الرانك =====
  const RK = { g: null };
  async function rank() {
    window.meLoading(); const d = await need(); const M = d && d.M || await meta();
    const mine = d && d.v ? d.v.rk : [];
    if (!RK.g) RK.g = (mine[0] && mine[0].g) || 'uno';
    let L = []; try { L = (await fetch('/api/rank?g=' + RK.g).then(r => r.json())).list; } catch {}
    const games = Object.keys(M.gn || {});
    const tierRow = x => `<button class="rkm${x.g === RK.g ? ' on' : ''}" data-g="${x.g}">${tierSvg(x.tid, divOf(x.tier), 38)}<div><b>${esc(gname(x.g))}</b><small>${x.tid === 'un' ? `باقي ${N(x.left)} جولات لتحديد مستواك` : `${esc(x.tier)} · ${N(x.e)}`}</small>${x.tid !== 'un' && x.tid !== 'le' ? `<div class="msbar"><i style="width:${x.into || 0}%"></i></div>` : ''}</div></button>`;
    window.meOv(`${tabs('rank')}<div class="rkw">
      <div class="rkhd"><h2>الرانك</h2><small class="memut">كل لعبة لها رانك. تفوز على أقوى منك ترتفع أكثر. أول ${N(M.place)} جولات تحديد مستوى، والجولات ضد بوتات بس ما تنحسب. آخر الموسم الرانك يرجع للنص، واللي وصل ماسي أو أسطوري ياخذ جوائز ما تنشرى.</small></div>
      <div class="rktiers">${M.tiers.map(t => `<div>${tierSvg(t.id, t.id === 'le' ? 0 : 0, 30)}<small>${esc(t.t)}</small></div>`).join('')}</div>
      ${mine.length ? `<div class="mesec">رانكاتي</div><div class="rkmine">${mine.map(tierRow).join('')}</div>` : '<div class="meempty"><p>العب جولة مع ناس (مو بوتات) ويطلع رانكك.</p></div>'}
      <div class="mesec rklbh">ترتيب الرانك <select id="rkG">${games.map(g => `<option value="${g}"${g === RK.g ? ' selected' : ''}>${esc(gname(g))}</option>`).join('')}</select></div>
      ${L.length ? `<div class="melist">${L.map((x, i) => `<button class="melr" data-pid="${x.pid}"><span class="mern">${N(i + 1)}</span>${tierSvg(x.tid, divOf(x.tier), 28)}<b>${esc(x.n)}</b><small>${esc(x.tier)} · ${N(x.w)} فوز من ${N(x.p)}</small><span class="mesc">${N(x.e)}</span></button>`).join('')}</div>` : '<div class="meempty"><p>محد خلّص تحديد المستوى بهاللعبة للحين</p></div>'}
    </div>`, 'mewide');
    bindTabs();
    document.getElementById('rkG').onchange = e => { RK.g = e.target.value; rank(); };
    document.querySelectorAll('#meOv .rkm').forEach(b => b.onclick = () => { RK.g = b.dataset.g; rank(); });
    document.querySelectorAll('#meOv [data-pid]').forEach(b => b.onclick = () => window.meProfile(b.dataset.pid));
  }

  // ===== الإنجازات (شجرة: كل فرع سلسلة تفتح وحدة ورا الثانية) =====
  const AC = { cat: 'gen' };
  async function ach() {
    window.meLoading(); const d = await need(); const M = d && d.M || await meta(); const have = d && d.v ? d.v.ac : {};
    const all = M.ach, done = all.filter(a => have[a.id]).length;
    const cats = [['gen', 'عامة'], ['rank', 'الرانك'], ['pass', 'الموسم'], ['soc', 'الناس والسوق'], ['games', 'الألعاب']];
    const lvC = ['', '#c98a55', '#b8c2cc', '#ffc928', '#ff5a7a'];
    const nodeH = a => `<div class="acn${have[a.id] ? ' got' : ''}" title="${esc(a.d)}"><i style="--c:${lvC[a.lv]}"></i><b>${esc(a.t)}</b><small>${esc(N(a.d))}</small>${a.xp ? `<em>+${N(a.xp)} خبرة</em>` : ''}</div>`;
    let body;
    if (AC.cat === 'games') {
      const byG = {}; all.filter(a => a.id.includes(':')).forEach(a => (byG[a.cat] = byG[a.cat] || []).push(a));
      body = Object.entries(byG).map(([g, l]) => { const n = l.filter(a => have[a.id]).length; return `<div class="acbr${n ? '' : ' dim'}"><div class="acbh"><b>${esc(gname(g))}</b><small>${N(n)}/${N(l.length)}</small></div><div class="acch">${l.map(nodeH).join('<span class="acln"></span>')}</div></div>`; }).sort((a, b) => b.includes('dim') - a.includes('dim')).reverse().join('');
    } else {
      const l = all.filter(a => a.cat === AC.cat);
      // نقسّمها فروع حسب البادئة (r10,r100… فرع وحد)
      const br = {}; l.forEach(a => { const k = a.id.replace(/\d+$/, ''); (br[k] = br[k] || []).push(a); });
      body = Object.values(br).map(b => `<div class="acbr"><div class="acch">${b.sort((x, y) => x.lv - y.lv).map(nodeH).join('<span class="acln"></span>')}</div></div>`).join('');
    }
    window.meOv(`${tabs('ach')}<div class="acw"><div class="rkhd"><h2>الإنجازات</h2><span class="acct"><b>${N(done)}</b> من ${N(all.length)}</span></div>
      <div class="melvbar"><i style="width:${Math.round(done / all.length * 100)}%"></i></div>
      <div class="metabs" style="margin-top:12px">${cats.map(([k, t]) => `<button data-ac="${k}" class="${AC.cat === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="actree">${body}</div></div>`, 'mewide');
    bindTabs();
    document.querySelectorAll('#meOv [data-ac]').forEach(b => b.onclick = () => { AC.cat = b.dataset.ac; ach(); });
  }

  // ===== السوق =====
  let MKF = -1; // فلتر الندرة بالسوق (-1 الكل، -2 أغراض المتجر)
  async function market() {
    window.meLoading();
    const [L, me] = await Promise.all([fetch('/api/mkt').then(r => r.json()).then(x => x.list).catch(() => []), IN_DISCORD ? null : post('/api/me', {}).catch(() => null)]);
    const mine = new Set(me && !me.none ? (await post('/api/prog', {}).catch(() => ({ mk: [] }))).mk || [] : []);
    const [shopM, BV] = await Promise.all([fetch('/api/shop').then(r => r.json()).catch(() => ({ items: [] })), IN_DISCORD ? null : post('/api/bx', { op: 'view' }).catch(() => null)]);
    const BI = Object.fromEntries(((BV && BV.items) || []).map(x => [x.id, x])), RN = ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'كوني'];
    const en = n => Number(n || 0).toLocaleString('en-US');
    const sellShop = me && !me.none ? me.own.filter(id => { const it = shopM.items.find(x => x.id === id); return it && !it.only && it.c > 0; }) : [];
    const sellBx = me && !me.none ? Object.keys(me.bx || {}).filter(id => me.bx[id] > 0 && BI[id]).sort((a, b) => BI[b].r - BI[a].r) : [];
    const prev = (id, n, t) => { if (/^au:/.test(id) && window.auPv) return auPv(id, n); if (/^en:/.test(id) && window.enPv) return enPv(id, n); if (/^(fr|nc|bn|tt):bx-/.test(id) && window.bxPv) return bxPv(id, t, n); const k = id.split(':')[0], v = id.slice(k.length + 1); return k === 'fr' ? `<span class="nf nf-${v}">${esc(n || 'اسمك')}</span>` : k === 'nc' ? `<span class="menc"><span ${window.ncAttr ? ncAttr(id) : ''}>${esc(n || 'اسمك')}</span></span>` : k === 'bn' ? `<span class="mebn bn-${v}"><i>${esc([...String(n || '؟')][0])}</i></span>` : `<span class="meludo ml-${v}"></span>`; };
    const shown = L.filter(x => MKF === -1 || (MKF === -2 ? x.r == null : x.r === MKF));
    const card = x => { const bx = x.r != null, d = bx && x.v ? Math.round((x.c - x.v) / x.v * 100) : 0;
      return `<div class="meit mkit${bx ? ` mkbx r${x.r}` : ''}">${bx ? `<span class="mkrc">${RN[x.r]}</span>` : ''}${prev(x.it, me && me.n, x.t)}<b>${esc(x.t)}${x.sn ? ` #${x.sn}` : ''}</b>${bx ? `<small class="mkv">القيمة ${en(x.v)} · <em class="${d < 0 ? 'lo' : d > 0 ? 'hi' : ''}">${d < 0 ? `أرخص ${-d}%` : d > 0 ? `أغلى ${d}%` : 'بقيمته'}</em></small>` : ''}<small class="memut">من ${esc(x.by)}</small>${mine.has(x.id) ? `<button class="btn sm" data-cancel="${x.id}">شيله</button>` : `<button class="btn sm yellow" data-mbuy="${x.id}" data-c="${x.c}" data-t="${esc(x.t)}">${en(x.c)}</button>`}</div>`; };
    const opt = id => { if (BI[id]) { const x = BI[id]; return `<option value="${id}" data-lo="${Math.ceil(x.v * .4)}" data-hi="${x.v * 5}" data-v="${x.v}">${esc(x.t)} (${RN[x.r]})${me.bx[id] > 1 ? ' ×' + me.bx[id] : ''}</option>`; } return `<option value="${id}" data-lo="50" data-hi="100000">${esc((shopM.items.find(x => x.id === id) || {}).t || id)}</option>`; };
    const chips = [[-1, 'الكل'], [-2, 'المتجر'], ...RN.map((t, i) => [i, t])].map(([v, t]) => `<button type="button" class="mkf${MKF === v ? ' on' : ''}${v >= 0 ? ' r' + v : ''}" data-mkf="${v}">${t}</button>`).join('');
    window.meOv(`${tabs('mkt')}<div class="mkw"><div class="rkhd"><h2>السوق</h2><small class="memut">بيع واشترِ أغراض المتجر وأغراض الصناديق من بعض. الغرض ينحجز وقت ما هو معروض، وتقدر تشيله. على كل بيعة 5% رسوم. أغراض الصناديق سعرها بين 40% وخمس أضعاف قيمتها.</small></div>
      ${me && !me.none ? `<div class="mebal big">رصيدك <b>${en(me.bal)}</b></div>` : ''}
      <div class="mkfs">${chips}</div>
      <div class="mesec">المعروض <small>${en(shown.length)}</small></div>
      ${shown.length ? `<div class="meshop">${shown.map(card).join('')}</div>` : '<div class="meempty"><p>ما فيه شي هنا، كن أول واحد يعرض</p></div>'}
      ${me && !me.none ? `<div class="mesec">اعرض غرض</div>${sellShop.length || sellBx.length ? `<div class="mksell"><select id="mkIt">${sellBx.length ? `<optgroup label="من الصناديق">${sellBx.map(opt).join('')}</optgroup>` : ''}${sellShop.length ? `<optgroup label="من المتجر">${sellShop.map(opt).join('')}</optgroup>` : ''}</select><input id="mkC" type="number" min="50" max="100000" step="10" placeholder="السعر"><button class="btn yellow" id="mkGo">اعرض</button></div><small class="memut" id="mkHint"></small>` : '<small class="memut">ما عندك أغراض تنباع. اشترِ من المتجر أو افتح صندوق.</small>'}` : ''}
    </div>`, 'mewide');
    bindTabs();
    document.querySelectorAll('#meOv [data-mkf]').forEach(b => b.onclick = () => { MKF = +b.dataset.mkf; market(); });
    document.querySelectorAll('#meOv [data-mbuy]').forEach(b => b.onclick = async () => { if (!confirm(`تشتري «${b.dataset.t}» بـ ${b.dataset.c}؟`)) return; const r = await post('/api/mkt/buy', { id: b.dataset.mbuy }); if (r.err) return toast(r.err); try { sfx('coin'); } catch {} toast('صار لك! البسه من المتجر أو خزنتك'); market(); });
    document.querySelectorAll('#meOv [data-cancel]').forEach(b => b.onclick = async () => { const r = await post('/api/mkt/cancel', { id: b.dataset.cancel }); if (r.err) return toast(r.err); market(); });
    const sel = document.getElementById('mkIt'), inp = document.getElementById('mkC'), hint = document.getElementById('mkHint');
    const upd = () => { const o = sel.selectedOptions[0]; if (!o) return; const lo = +o.dataset.lo, hi = +o.dataset.hi, c = +inp.value; inp.min = lo; inp.max = hi; hint.textContent = `السعر بين ${en(lo)} و ${en(hi)}${o.dataset.v ? ` · القيمة ${en(o.dataset.v)}` : ''}${c >= lo ? ` · توصلك ${en(Math.floor(c * .95))} بعد الرسوم` : ''}`; };
    if (sel) { if (window.bxSellPick && [...sel.options].some(o => o.value === window.bxSellPick)) { sel.value = window.bxSellPick; const o = sel.selectedOptions[0]; if (o.dataset.v) inp.value = o.dataset.v; } window.bxSellPick = null; sel.onchange = upd; inp.oninput = upd; upd(); }
    const g = document.getElementById('mkGo'); if (g) g.onclick = async () => { const c = +inp.value; const r = await post('/api/mkt/sell', { it: sel.value, c }); if (r.err) return toast(r.err); toast('انعرض بالسوق'); market(); };
  }

  window.progOpen = t => t === 'box' ? window.bxPage('box') : ({ season, rank, ach, mkt: market })[t]();
  window.progMeta = meta;
})();
