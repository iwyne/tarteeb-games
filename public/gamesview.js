// أشكال عرض الألعاب بالرئيسية: الشبكة (الأصلية)، المعرض، قائمة المنصة، الشبكة الواضحة.
// كل شكل يقرا من كروت #allGames نفسها (الأيقونة، الاسم، الفلتر، المختارة) والضغط يضغط الكرت الأصلي.
(() => {
  const $ = s => document.querySelector(s);
  const KEY = 'tarteeb-gview', SEEN = 'tarteeb-gview-seen';
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const calm = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const UNO = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#16130f" stroke-width="4"><rect x="14" y="22" width="40" height="58" rx="8" fill="#ffc928" transform="rotate(-16 34 51)"/><rect x="32" y="18" width="40" height="58" rx="8" fill="#2a5bd7"/><rect x="50" y="22" width="40" height="58" rx="8" fill="#1fa35c" transform="rotate(16 70 51)"/></g></svg>';
  const CAT = [['كروت وألواح', ['uno', 'flip', 'baloot', 'jackaroo', 'ludo', 'chess', 'bingo', 'deal', 'rich', 'liars', 'auction']], ['كلمات وأسئلة', ['codes', 'hive', 'jwb', 'feud', 'flags', 'phone', 'fib', 'typing', 'emo', 'qfl', 'bwb', 'elim', 'tartayb', 'outside', 'rxg']], ['للشلة الكبيرة', ['mafia', 'sus', 'mimic', 'bomb', 'chairs', 'art', 'draw', 'haunt']], ['ثري دي', ['zombie', 'hide', 'cars', 'brawl', 'boxing', 'redlight']]];
  const catOf = k => (CAT.find(c => c[1].includes(k)) || ['ألعاب ثانية'])[0];
  const FEAT = ['uno', 'zombie', 'mafia', 'hide', 'codes', 'baloot'];

  function games() {
    return [...document.querySelectorAll('#allGames .game[data-game]')].map(a => {
      const k = a.dataset.game, h = a.querySelector('h3'), t = a.querySelector('.tag'), lg = a.querySelector('svg.logo');
      return { k, a, n: (typeof GNAME !== 'undefined' && GNAME[k]) || (h ? h.textContent.trim() : k), t: t ? t.textContent.trim() : '', svg: lg ? lg.outerHTML.replace(' class="logo"', '') : UNO,
        c: (typeof LBCOL !== 'undefined' && LBCOL[k]) || '#6b5cff', d: (typeof LBLURB !== 'undefined' && LBLURB[k]) || (typeof GINFO !== 'undefined' && GINFO[k]) || '', on: !a.hidden, fav: a.classList.contains('fav'), sel: a.classList.contains('sel'), nw: /جديد/.test(a.textContent) };
    });
  }
  const pick = (g, play) => { g.a.click(); if (play) { const c = $('#create'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => c.click(), 350); } } else { const p = document.querySelector('#skinRoot [data-slot=panel], .home-top .panel'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  const pill = g => `<small>${esc(g.t)}</small>`;
  const BM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/></svg>';
  const favB = g => `<span class="gv-fav${g.fav ? ' on' : ''}" role="button" tabindex="0" data-fav="${g.k}" aria-label="${g.fav ? 'شيل من المحفوظة' : 'احفظ اللعبة'}" title="${g.fav ? 'شيل من المحفوظة' : 'احفظ'}">${BM}</span>`;
  const favClick = e => { const f = e.target.closest('[data-fav]'); if (!f) return false; e.stopPropagation(); e.preventDefault(); const a = document.querySelector(`#allGames .game[data-game="${f.dataset.fav}"] .gfav`); if (a) { f.classList.toggle('on'); f.classList.add('pop'); a.click(); } return true; };
  document.addEventListener('click', e => { if (e.target.closest('#gView [data-fav]')) favClick(e); }, true);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#gView [data-fav]')) favClick(e); }, true);

  // ===== المعرض =====
  function gallery(box, L, live) {
    const F = FEAT.map(k => L.find(g => g.k === k)).filter(g => g && g.on);
    const rows = CAT.map(([c, ks]) => [c, ks.map(k => L.find(g => g.k === k)).filter(g => g && g.on)]).filter(r => r[1].length);
    const rest = L.filter(g => g.on && !CAT.some(c => c[1].includes(g.k))); if (rest.length) rows.push(['ألعاب ثانية', rest]);
    const fv = L.filter(g => g.fav && g.on); if (fv.length) rows.unshift(['المحفوظة', fv]);
    box.innerHTML = `${F.length ? `<div class="gv-hero"><div class="gv-hbg"></div><div class="gv-htx"></div><div class="gv-hic"></div><div class="gv-bars">${F.map(() => '<i><b></b></i>').join('')}</div></div>` : ''}
      ${rows.map(([c, gs]) => `<div class="gv-rowt"><h3>${c} <small>${gs.length}</small></h3><div><button type="button" data-d="1" aria-label="اللي قبل">›</button><button type="button" data-d="-1" aria-label="اللي بعد">‹</button></div></div>
      <div class="gv-shelf">${gs.map((g, i) => `<button type="button" class="gv-sc${g.sel ? ' sel' : ''}" data-k="${g.k}" style="--c:${g.c};--d:${Math.min(i, 8) * 45}ms"><span class="tp"><span class="ic">${g.svg}</span>${g.nw ? '<em class="gv-nw">جديد</em>' : ''}${favB(g)}</span><span class="bt"><b>${esc(g.n)}</b>${pill(g)}</span></button>`).join('')}</div>`).join('')}`;
    box.querySelectorAll('.gv-rowt button').forEach(b => b.onclick = () => b.closest('.gv-rowt').nextElementSibling.scrollBy({ left: -b.dataset.d * 420, behavior: 'smooth' }));
    box.querySelectorAll('.gv-sc').forEach(b => b.onclick = () => pick(L.find(g => g.k === b.dataset.k)));
    let k = 0, tm = 0; const hero = box.querySelector('.gv-hero');
    function show(i) {
      if (!hero || !hero.isConnected) return; k = (i + F.length) % F.length; const g = F[k];
      hero.querySelector('.gv-hbg').style.background = `linear-gradient(110deg,${g.c},color-mix(in srgb,${g.c} 55%,#000))`;
      hero.querySelector('.gv-htx').innerHTML = `<span class="gv-cat">${catOf(g.k)}</span><h2>${esc(g.n).split(' ').map((w, j) => `<span style="animation-delay:${j * 90}ms">${w}</span>`).join(' ')}</h2><p>${esc(g.d)}</p><div class="gv-hb"><button type="button" class="btn yellow" data-play>العب ▶</button><span>${esc(g.t)}</span></div>`;
      hero.querySelector('[data-play]').onclick = () => pick(g, live);
      const ic = hero.querySelector('.gv-hic'); ic.innerHTML = `<span class="ic">${g.svg}</span>`; ic.classList.remove('in'); void ic.offsetWidth; ic.classList.add('in');
      const bars = hero.querySelectorAll('.gv-bars i'); bars.forEach((b, j) => b.className = j < k ? 'done' : ''); void bars[k].offsetWidth; bars[k].className = 'on';
      clearTimeout(tm); tm = setTimeout(() => show(k + 1), 4500);
    }
    if (hero) { hero.querySelectorAll('.gv-bars i').forEach((b, j) => b.onclick = () => show(j)); show(0); }
    return () => clearTimeout(tm);
  }

  // ===== قائمة المنصة =====
  function menu(box, L, live) {
    const V = [...L.filter(g => g.on && g.fav), ...L.filter(g => g.on && !g.fav)]; let cur = Math.max(0, V.findIndex(g => g.sel));
    box.innerHTML = `<div class="gv-cm"><div class="gv-cml"><i class="gv-hl"></i><div class="gv-items">${V.map((g, i) => `<button type="button" class="gv-it" data-i="${i}" style="--d:${Math.min(i, 12) * 28}ms"><span class="ic">${g.svg}</span><b>${esc(g.n)}${g.fav ? ' <i class="gv-fv">محفوظة</i>' : ''}</b><small>${esc(g.t.replace(/ لاعب.*/, ''))}</small></button>`).join('')}</div></div>
      <div class="gv-cmr"><div class="gv-cmbg"></div><div class="gv-big"></div><div class="gv-tx"></div></div></div>`;
    if (!V.length) return;
    const items = box.querySelector('.gv-items'), hl = box.querySelector('.gv-hl'), list = box.querySelector('.gv-cml');
    function sel(i, force) {
      if (i === cur && !force) return; cur = Math.max(0, Math.min(V.length - 1, i)); const g = V[cur], it = items.children[cur];
      items.querySelectorAll('.on').forEach(x => x.classList.remove('on')); it.classList.add('on');
      hl.style.transform = `translateY(${it.offsetTop}px)`; hl.style.setProperty('--c', g.c);
      if (live && (it.offsetTop < list.scrollTop || it.offsetTop > list.scrollTop + list.clientHeight - 70)) list.scrollTo({ top: it.offsetTop - list.clientHeight / 2, behavior: 'smooth' });
      box.querySelector('.gv-cmr').style.setProperty('--c', g.c);
      const big = box.querySelector('.gv-big'); big.innerHTML = `<span class="ic">${g.svg}</span>`; big.classList.remove('sw'); void big.offsetWidth; big.classList.add('sw');
      const tx = box.querySelector('.gv-tx'); tx.innerHTML = `<h2>${esc(g.n)}</h2><p>${esc(g.d)}</p><div class="gv-meta"><span>${esc(g.t)}</span><span>${catOf(g.k)}</span>${g.nw ? '<span class="nw">جديد</span>' : ''}</div><button type="button" class="btn yellow" data-play>العب ▶</button> ${favB(g).replace('gv-fav', 'gv-fav gv-favbig')}`; tx.classList.remove('sw'); void tx.offsetWidth; tx.classList.add('sw');
      tx.querySelector('[data-play]').onclick = () => pick(g, live);
    }
    items.querySelectorAll('.gv-it').forEach(b => { b.onmouseenter = () => sel(+b.dataset.i); b.onfocus = () => sel(+b.dataset.i); b.onclick = () => { sel(+b.dataset.i); pick(V[+b.dataset.i]); }; });
    box.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel(cur + 1); items.children[cur].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); sel(cur - 1); items.children[cur].focus(); } };
    requestAnimationFrame(() => sel(cur, true));
    if (!live) { let j = cur; const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); j = (j + 1) % Math.min(V.length, 8); sel(j); }, 1400); return () => clearInterval(iv); }
  }

  // ===== الشبكة الواضحة =====
  function clear(box, L) {
    const secs = CAT.map(([c, ks]) => [c, ks.map(k => L.find(g => g.k === k)).filter(g => g && g.on)]).filter(r => r[1].length);
    const rest = L.filter(g => g.on && !CAT.some(c => c[1].includes(g.k))); if (rest.length) secs.push(['ألعاب ثانية', rest]);
    const fv = L.filter(g => g.fav && g.on); if (fv.length) secs.unshift(['المحفوظة', fv]);
    box.innerHTML = secs.map(([c, gs]) => `<section class="gv-sec"><h3>${c} <small>${gs.length} لعبة</small></h3><div class="gv-grid">${gs.map((g, i) => `<button type="button" class="gv-ct${g.sel ? ' sel' : ''}" data-k="${g.k}" style="--c:${g.c};--d:${(i % 6) * 55}ms">${favB(g)}${g.nw ? '<em class="gv-nw">جديد</em>' : ''}<span class="tp"></span><span class="ic">${g.svg}</span><span class="bt"><b>${esc(g.n)}</b>${pill(g)}</span><span class="go">اختار ▶</span></button>`).join('')}</div></section>`).join('');
    box.querySelectorAll('.gv-ct').forEach(b => b.onclick = () => pick(L.find(g => g.k === b.dataset.k)));
    if (calm() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }));
    box.querySelectorAll('.gv-ct').forEach(t => { t.classList.add('rv'); io.observe(t); });
    return () => io.disconnect();
  }

  const MODES = [
    ['grid', 'الشبكة', 'الشكل الأصلي: كل الألعاب كروت جنب بعض.', null],
    ['gallery', 'المعرض', 'فوق لعبة مميزة تتبدل لحالها بلونها ووصفها، وتحت رفوف لكل قسم تمررها بالجنب.', gallery],
    ['menu', 'قائمة المنصة', 'مثل البلايستيشن: أسماء الألعاب قائمة، وكل ما تأشر على وحدة يتغيّر العرض الكبير. تمشي بالأسهم.', menu],
    ['clear', 'الشبكة الواضحة', 'الألعاب مقسّمة بالأقسام، وكل كرت فيه الأيقونة كبيرة والاسم وعدد اللاعبين.', clear]
  ];
  let mode = LS.get(KEY) || 'grid', stop = () => {}, host = null;
  if (!MODES.some(m => m[0] === mode)) mode = 'grid';

  function render() {
    stop(); stop = () => {};
    const m = MODES.find(x => x[0] === mode);
    document.body.classList.toggle('gv-alt', !!m[3]);
    if (!m[3]) { if (host) host.innerHTML = ''; return; }
    const fa = document.querySelector('.gfilter [data-f=all]'); if (fa && !fa.classList.contains('on')) fa.click();
    if (!host) { host = document.createElement('div'); host.id = 'gView'; const ag = $('#allGames'); ag.after(host); }
    host.className = 'gv gv-' + mode;
    stop = m[3](host, games(), true) || (() => {});
  }
  // الفلتر والبحث والاختيار يغيّرون الكروت الأصلية: نعيد الرسم
  let rt = 0, lastSig = '';
  new MutationObserver(() => {
    if (mode === 'grid') return; clearTimeout(rt);
    rt = setTimeout(() => {
      const L = games(), sig = L.map(g => g.on ? g.k + (g.fav ? '*' : '') : '').join(','), sk = (L.find(g => g.sel) || {}).k;
      if (sig !== lastSig) { lastSig = sig; render(); return; }
      host && host.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('sel', b.dataset.k === sk));
    }, 60);
  }).observe($('#allGames') || document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });

  // ===== نافذة الاختيار: تشوف كل شكل شغّال قبل تعتمده =====
  function chooser() {
    let ch = mode, pstop = () => {};
    const o = document.createElement('div'); o.className = 'overlay gvov';
    o.innerHTML = `<div class="box gvbox"><button type="button" class="gvx" aria-label="إغلاق">✕</button><h2>شكل عرض الألعاب</h2><p class="gvsub">اختار من اليمين وشوف الشكل شغّال قبل ما تعتمده. تقدر تغيّره بأي وقت.</p>
      <div class="gvwrap"><div class="gvlist">${MODES.map(m => `<button type="button" data-m="${m[0]}" class="${m[0] === ch ? 'on' : ''}"><b>${m[1]}</b><small>${m[2]}</small>${m[0] === mode ? '<em>الحالي</em>' : ''}</button>`).join('')}</div>
      <div class="gvprev"><div class="gvstage"></div><span class="gvlive">معاينة حيّة</span></div></div>
      <div class="gvfoot"><button type="button" class="btn" data-x>إلغاء</button><button type="button" class="btn yellow" data-ok>اعتمد هذا الشكل</button></div></div>`;
    document.body.appendChild(o);
    const stg = o.querySelector('.gvstage'), pv = o.querySelector('.gvprev');
    function prev() {
      pstop(); pstop = () => {};
      const m = MODES.find(x => x[0] === ch), W = 1100;
      stg.innerHTML = ''; const inner = document.createElement('div'); inner.className = 'gvinner'; inner.style.width = W + 'px'; stg.appendChild(inner);
      if (m[3]) { const b = document.createElement('div'); b.className = 'gv gv-' + ch; inner.appendChild(b); pstop = m[3](b, games(), false) || (() => {}); }
      else { const g = $('#allGames').cloneNode(true); g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); g.querySelectorAll('[hidden]').forEach(e => e.hidden = false); g.style.display = 'grid'; inner.appendChild(g); }
      const fit = () => { const s = pv.clientWidth / W; inner.style.transform = `scale(${s})`; }; fit();
      stg.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    }
    o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { ch = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); prev(); });
    const close = () => { pstop(); o.remove(); };
    o.querySelector('.gvx').onclick = close; o.querySelector('[data-x]').onclick = close; o.onclick = e => { if (e.target === o) close(); };
    o.querySelector('[data-ok]').onclick = () => {
      close(); const ch0 = mode; mode = ch; LS.set(KEY, mode); LS.set(SEEN, '1'); nudge(false);
      const sec = document.getElementById('allGames').parentElement;
      if (!calm() && ch0 !== mode) sec.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.98)' }], { duration: 160 }).onfinish = () => { render(); sec.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.4,.64,1)' }); };
      else render();
      try { sfx('pop'); } catch {} if (typeof toast === 'function') toast('صار شكل العرض: ' + MODES.find(x => x[0] === mode)[1]);
    };
    requestAnimationFrame(prev);
  }
  function nudge(on) { const b = $('#gvBtn'), m = $('#dkMore'); if (b) b.classList.toggle('nudge', on); if (m) m.classList.toggle('gvdot', on); }

  function searchUp() {
    const lb = document.querySelector('label.gsearch'), inp = $('#gSearch'); if (!lb || !inp || lb.classList.contains('gs2')) return;
    lb.classList.add('gs2'); const old = lb.querySelector('span'); if (old) old.remove();
    lb.insertAdjacentHTML('afterbegin', '<span class="gs-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg></span>');
    inp.placeholder = ''; inp.insertAdjacentHTML('afterend', '<span class="gs-ph" aria-hidden="true"></span><kbd>/</kbd>');
    const ph = lb.querySelector('.gs-ph'), ic = lb.querySelector('.gs-ic');
    const names = games().map(g => g.n).filter(Boolean).sort(() => Math.random() - .5);
    let ni = 0, ci = 0, del = false;
    (function type() { if (!ph.isConnected) return; const w = names[ni % names.length] || ''; if (!del) { ci++; if (ci > w.length) { del = true; return setTimeout(type, 1400); } } else { ci--; if (ci <= 0) { del = false; ni++; } }
      ph.innerHTML = `دوّر على: <b>${esc(w.slice(0, ci))}</b><i></i>`; setTimeout(type, del ? 45 : 95); })();
    const upd = () => { const q = inp.value.trim(); lb.classList.toggle('has', !!q); let n = lb.querySelector('.gs-n'); if (!q) { if (n) n.remove(); return; } const c = games().filter(g => g.on).length; if (!n) { n = document.createElement('span'); n.className = 'gs-n'; inp.after(n); } n.textContent = c ? c + ' لعبة' : 'ولا وحدة'; n.classList.toggle('zero', !c); ic.classList.remove('typing'); void ic.offsetWidth; ic.classList.add('typing'); };
    inp.addEventListener('input', () => setTimeout(upd, 30));
    addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '') && $('#home') && !$('#home').hidden) { e.preventDefault(); inp.focus(); inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  }
  function init() {
    searchUp();
    const ag = $('#allGames'); if (!ag) return;
    window.gvOpen = chooser;
    (function addTile(n = 0) {
      const g = document.querySelector('.dk-grid'); if (!g) { if (n < 60) setTimeout(() => addTile(n + 1), 200); return; }
      if (document.getElementById('gvBtn')) return;
      const b = document.createElement('button'); b.type = 'button'; b.id = 'gvBtn'; b.className = 'dk-tile'; b.style.setProperty('--i', g.children.length);
      b.innerHTML = '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg><span>شكل العرض</span><em class="gvnew">جديد</em>';
      b.onclick = () => setTimeout(chooser, 150); g.insertBefore(b, g.children[2] || null);
      if (!LS.get(SEEN)) nudge(true);
    })();
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
