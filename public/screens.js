// الشاشات الأساسية (٧ ديسمبر): التنبيهات الموحدة، التحميل والأخطاء، الشات، نهاية الجولة، المتفرج.
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  // ===== التنبيهات: شكل واحد، لون وأيقونة حسب النوع، تتراص وتختفي بخط وقت =====
  const TY = [
    [/انقطع|نتصل|الاتصال|النت/, 'net', '#e8a21e', '<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>'],
    [/غلط|خطأ|ما تقدر|ما يصير|ممنوع|مو مسموح|لازم|فشل|ما لقينا|مو موجود/, 'err', '#e8362d', '<path d="M6 6l12 12M18 6 6 18"/>'],
    [/^\+|\+\d|نقطة|رصيد|عملة/, 'pts', '#e8b44a', '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>'],
    [/انحفظ|تم |تمّ|✓|انسخ|انرسل|انضاف|صار/, 'ok', '#2bb3a3', '<path d="M6 12l4 4 8-8"/>'],
    [/دخل|أونلاين|نغز|يبيك|دعاك|طلب/, 'fr', '#6b7dff', '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>']
  ];
  let zone = null;
  window.toast = function (msg, ms) {
    msg = String(msg == null ? '' : msg); if (!msg) return;
    if (!zone || !zone.isConnected) { zone = document.createElement('div'); zone.className = 'tz2'; zone.setAttribute('role', 'status'); zone.setAttribute('aria-live', 'polite'); document.body.appendChild(zone); }
    const [, k, c, ic] = TY.find(t => t[0].test(msg)) || [0, 'info', '#7b6fd6', '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>'];
    const same = [...zone.children].find(x => x.dataset.m === msg && !x.classList.contains('out')); if (same) same.remove();
    const t = document.createElement('div'); t.className = 'tt2 t-' + k; t.dataset.m = msg; t.style.setProperty('--c', c); const d = ms || Math.min(5000, 2200 + msg.length * 35); t.style.setProperty('--d', d + 'ms');
    t.innerHTML = `<span class="ti">${I(ic)}</span><b>${esc(msg)}</b>`;
    zone.prepend(t); while (zone.children.length > 4) zone.lastChild.remove();
    const bye = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); };
    t.onclick = bye; setTimeout(bye, d);
  };
})();
// ===== نهاية الجولة: منصة تتويج فوق كرت النقاط =====
(() => {
  if (typeof showPts !== 'function') return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const COL = ['#e8b44a', '#ef6fae', '#2bb3a3', '#6b7dff', '#e8362d'];
  const s0 = showPts;
  window.showPts = function (m) {
    const r = s0.apply(this, arguments);
    if (m && Array.isArray(m.pod) && m.pod.length >= 2) setTimeout(() => {
      const c = document.getElementById('ptsCard'); if (!c || c.querySelector('.pod2')) return;
      const L = m.pod, me = typeof S !== 'undefined' && S && S.me;
      const col = (x, k, cls, d) => x ? `<div class="pcol ${cls}${x.id === me ? ' me' : ''}" style="--d:${d}s"><span class="pav2" style="background:${COL[k]}">${esc([...x.n][0] || '؟')}</span><b>${esc(x.n)}</b><small>+${x.add}</small><i class="blk">${k + 1}</i>${k === 0 ? '<i class="crown"></i>' : ''}</div>` : '<div class="pcol"></div>';
      const h = `<div class="pod2">${col(L[1], 1, 'p2', .2)}${col(L[0], 0, 'p1', 0)}${col(L[2], 2, 'p3', .35)}</div>${L.length > 3 ? `<div class="pod2r">${L.slice(3).map((x, i) => `<span${x.id === me ? ' class="me"' : ''}><em>${i + 4}</em>${esc(x.n)} <b>+${x.add}</b></span>`).join('')}</div>` : ''}`;
      const h3 = c.querySelector('h3'); (h3 || c.firstChild).insertAdjacentHTML('afterend', h);
    }, 1380);
    return r;
  };
})();
// ===== المتجر: معاينة حيّة للبنر =====
(() => {
  const add = () => {
    const sh = [...document.querySelectorAll('.meshop')].find(x => x.querySelector('.mebn') && !x.previousElementSibling?.classList.contains('bnprev')); if (!sh) return;
    const nm = ((window.S && S.myName) || localStorage.getItem('tarteeb-name') || '"؟"').replace(/"/g, '').trim().charAt(0) || '؟';
    const on = sh.querySelector('.meit.on .mebn'), cls = on ? [...on.classList].find(c => c.startsWith('bn-')) || '' : '';
    sh.insertAdjacentHTML('beforebegin', `<div class="bnprev"><div class="bnslot ${cls}"><span class="bnav">${nm}</span><b>كذا تطلع باللوبي</b></div><small>أشّر على أي بنر وتشوفه هنا</small></div>`);
    const slot = sh.previousElementSibling.querySelector('.bnslot');
    const show = it => { const b = it.querySelector('.mebn'); const c = b ? [...b.classList].find(x => x.startsWith('bn-')) || '' : ''; if (slot.className === 'bnslot ' + c) return; slot.className = 'bnslot ' + c; slot.animate([{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.34,1.8,.64,1)' }); };
    sh.querySelectorAll('.meit').forEach(it => ['pointerenter', 'focus', 'pointerdown'].forEach(ev => it.addEventListener(ev, () => show(it))));
  };
  new MutationObserver(() => add()).observe(document.documentElement, { childList: true, subtree: true });
})();
// ===== المتفرج: شارة واضحة «تتفرّج» وعدد المتفرجين =====
(() => {
  if (typeof render !== 'function') return;
  const r0 = render; let el = null;
  window.render = function () {
    const r = r0.apply(this, arguments);
    try {
      const on = typeof S !== 'undefined' && S && S.spec && S.phase !== 'lobby';
      document.body.classList.toggle('spec2', !!on);
      if (on) { if (!el) { el = document.createElement('div'); el.className = 'spec2-tag'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.innerHTML = `<i></i>تتفرّج${S.specs && S.specs.length > 1 ? ` · ${S.specs.length} متفرجين` : ''}`; }
      else if (el) { el.remove(); el = null; }
    } catch {}
    return r;
  };
})();

// ===== شريط الغرفة: الكود حروف تنضغط وتنسخ، والأزرار أيقونات، وصور اللي دخلوا =====
(() => {
  const ICO = {
    copy: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 12l4-4M7 9l-2 2a3 3 0 004 4l2-2M13 11l2-2a3 3 0 00-4-4l-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    qrBtn: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h2v2h-2zM15 15h2v2h-2z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    frInv: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 17c.8-3 2.6-4.5 5-4.5s4.2 1.5 5 4.5M15 6v6M12 9h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const TXT = { copy: 'الرابط', qrBtn: 'باركود', frInv: 'ادع ربعك' };
  const chips = () => {
    const tk = document.querySelector('#lbanner .ticket'); if (!tk || tk.dataset.r3) return; tk.dataset.r3 = 1; tk.classList.add('r3');
    const sm = tk.querySelector(':scope > small'); if (sm) sm.textContent = 'اضغط الكود ينسخ الرابط';
    Object.keys(ICO).forEach(id => { const b = document.getElementById(id); if (b) { b.classList.add('r3chip'); b.innerHTML = ICO[id] + `<span>${TXT[id]}</span>`; } });
    const rc = document.getElementById('roomcode'); if (rc) { rc.tabIndex = 0; rc.setAttribute('role', 'button'); rc.setAttribute('aria-label', 'انسخ رابط الدعوة');
      const go = () => { const c = document.getElementById('copy'); if (c) c.click(); rc.classList.remove('ok'); void rc.offsetWidth; rc.classList.add('ok'); };
      rc.onclick = go; rc.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }
  };
  const paint = () => {
    if (typeof S === 'undefined' || !S || !S.code) return;
    chips();
    const rc = document.getElementById('roomcode');
    if (rc && !rc.querySelector('i')) rc.innerHTML = [...S.code].map(ch => `<i>${ch.replace(/[<>&]/g, '')}</i>`).join('');
    const tx = document.querySelector('#lbanner .lb-tx'); if (!tx) return;
    let pp = tx.querySelector('.r3ppl'); if (!pp) { pp = document.createElement('div'); pp.className = 'r3ppl'; tx.appendChild(pp); }
    const avs = [...document.querySelectorAll('#plist li[data-id]:not(.off) .pav')].slice(0, 5).map(a => { const c = a.cloneNode(true); c.removeAttribute('id'); c.className = 'r3av'; return c.outerHTML; }).join('');
    const key = S.players.length + '/' + S.max + avs.length; if (pp.dataset.k === key) return; pp.dataset.k = key;
    pp.innerHTML = `<span class="r3stack">${avs}</span><em>${S.players.length} / ${S.max}</em>`;
  };
  const wrap = () => {
    if (typeof renderLobby !== 'function' || renderLobby.r3) return;
    const o = renderLobby; window.renderLobby = renderLobby = function () { const r = o.apply(this, arguments); try { paint(); } catch {} return r; }; renderLobby.r3 = 1;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrap); else wrap();
})();

// الشات: زر ✕ واضح، ويتسكّر لو ضغطت برا (مهم بالجوال)
(() => {
  const box = document.getElementById('chatbox'), btn = document.getElementById('chatBtn'), bar = document.getElementById('emojiBar'), fab = document.getElementById('chatfab'); if (!box || !btn) return;
  const hd = box.querySelector('.chhead'); if (hd && !hd.querySelector('.chx')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'chx'; x.setAttribute('aria-label', 'سكّر الشات'); x.textContent = '✕'; x.onclick = e => { e.stopPropagation(); box.hidden = true; }; hd.appendChild(x); }
  new MutationObserver(() => btn.classList.toggle('on', !box.hidden)).observe(box, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('pointerdown', e => {
    if (!box.hidden && !box.contains(e.target) && !btn.contains(e.target)) box.hidden = true;
    if (bar && !bar.hidden && !bar.contains(e.target) && !(fab && fab.contains(e.target))) bar.hidden = true;
  }, true);
})();
