// الرف الطاير: بدل أزرار الشريط فوق. نفس الأزرار الأصلية (نفس id والأوامر) تنقل لرف تحت فيه حركة.
(() => {
  const $ = s => document.querySelector(s);
  const I = {
    lb: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    fr: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M15.5 14.2c2.6-.3 4.6 1.3 5 4.3"/>',
    me: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
    more: '<circle class="d1" cx="6" cy="12" r="1.7"/><circle class="d2" cx="12" cy="12" r="1.7"/><circle class="d3" cx="18" cy="12" r="1.7"/><path class="x" d="M7 7l10 10M17 7 7 17"/>',
    orb: '<circle cx="12" cy="12" r="6.5"/><path d="M5.6 10.6c2.8 1.6 9.6 1.6 12.8 0M7 15.6c3 .9 7 .9 10 0"/><ellipse class="ring" cx="12" cy="12" rx="10.5" ry="3.4" transform="rotate(-18 12 12)"/>',
    beit: '<path d="M3 20.500V10h7.500V4H21v16.500z"/><path d="M3 15h18M10.500 10H21M10.500 10v5M12 20.500v-2.800"/>',
    dallah: '<path d="M9 7.5h6l-.6 2.2c2.4 1 3.6 3.6 3.1 6.3l-.5 2.5H7l-.5-2.5c-.5-2.7.7-5.3 3.1-6.3L9 7.5Z"/><path d="M12 4.2v3.3"/><circle cx="12" cy="3.6" r=".9"/><path d="M7.6 11.5C5 10.4 3.4 8.6 2.8 6.8"/><path d="M17 12.3c1.8.4 3 1.7 3 3.4 0 1.3-.7 2.2-1.7 2.6"/><path class="steam" d="M3 4.4c.4-.7.4-1.4 0-2"/>',
    live: '<circle cx="12" cy="12" r="2.3"/><path class="w1" d="M8.4 8.4a5 5 0 0 0 0 7.2M15.6 8.4a5 5 0 0 1 0 7.2"/><path class="w2" d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    sea: '<path d="M6 21V4M6 4.5c3-1.6 5.5 1.6 8.5 0s3.5-.5 3.5-.5v8.5s-.6-.6-3.5.5-5.5-1.6-8.5 0"/>',
    news: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9L12 3.5Z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9Z"/>',
    ask: '<path d="M5 5.5h14v10h-7l-4 3.5v-3.5H5Z"/><path d="M10 9a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1M12 13.6v.1"/>',
    theme: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-1 1.4-2-.5-1.2.2-2.5 1.6-2.5h2a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9Z"/><circle cx="7.8" cy="11" r="1.2"/><circle cx="10.5" cy="7.4" r="1.2"/><circle cx="15" cy="7.6" r="1.2"/>',
    atm: '<circle cx="8.5" cy="9" r="3"/><path d="M8.5 3v1.4M3 9h1.4M4.6 5.1l1 1M12.4 5.1l-1 1"/><path d="M9 19.5h8.5a3.2 3.2 0 0 0 .3-6.4 4.6 4.6 0 0 0-8.8 1.1A2.7 2.7 0 0 0 9 19.5Z"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.8M12 16.6v.1"/>',
    sup: '<path d="M12 20s-7.5-4.4-7.5-10a4.3 4.3 0 0 1 7.5-2.9A4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',
    dc: '<path d="M7.5 6.5c3-1.3 6-1.3 9 0 1.6 2.4 2.4 5 2.2 8-1.4 1.2-2.8 1.9-4.2 2.3l-.9-1.6M7.5 6.5c-1.6 2.4-2.4 5-2.2 8 1.4 1.2 2.8 1.9 4.2 2.3l.9-1.6M8 15c2.6 1.1 5.4 1.1 8 0"/><circle cx="9.7" cy="11.6" r="1"/><circle cx="14.3" cy="11.6" r="1"/>'
  };
  const svg = k => `<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const orbIc = () => ({ majlis: 'dallah', live: 'live' })[document.documentElement.dataset.theme] || 'orb';
  const lowfx = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function item(el, ic, label, cls = '') {
    if (!el) return null;
    el.className = 'dk-it ' + cls; el.removeAttribute('style');
    el.innerHTML = `<span class="dk-bub">${svg(ic)}</span><span class="dk-lb">${label}</span>`;
    return el;
  }
  function tile(el, ic, label) {
    if (!el) return null;
    el.classList.remove('btn', 'sm'); el.classList.add('dk-tile');
    if (el.id === 'langBtn') { el.dataset.dk = 1; return el; } // نصّه يتغيّر EN/ع من i18n
    el.innerHTML = `${svg(ic)}<span>${label}</span>`;
    return el;
  }

  function build() {
    const hb = $('.top .hb'); if (!hb || $('#dock')) return;
    const d = document.createElement('nav'); d.id = 'dock'; d.className = 'dock'; d.setAttribute('aria-label', 'القائمة');
    d.innerHTML = '<span class="dk-blob" aria-hidden="true"></span><div class="dk-row"></div>';
    const row = d.querySelector('.dk-row');
    const orb = $('#wldBtn'); const isNew = orb && orb.querySelector('em');
    const more = document.createElement('button'); more.type = 'button'; more.id = 'dkMore'; more.setAttribute('aria-expanded', 'false');
    const list = [
      item($('#lbBtn'), 'lb', 'الترتيب'),
      item($('#frBtn'), 'fr', 'ربعي'),
      orb && (() => { orb.className = 'dk-it dk-orbit'; orb.removeAttribute('style'); orb.innerHTML = `<span class="dk-orb"><i class="dk-sp s1"></i><i class="dk-sp s2"></i><i class="dk-sp s3"></i><span class="dk-oi">${svg(orbIc())}</span></span><span class="dk-lb">عالم ترتيب</span>${isNew ? '<em class="dk-new">جديد</em>' : ''}`; return orb; })(),
      item($('#meBtn'), 'me', 'ملفي'),
      item(more, 'more', 'المزيد', 'dk-more')
    ].filter(Boolean);
    list.forEach((e, i) => { e.style.setProperty('--i', i); row.appendChild(e); });

    // لوحة المزيد
    const sh = document.createElement('div'); sh.className = 'dk-sheet'; sh.hidden = true; sh.setAttribute('role', 'menu');
    sh.innerHTML = '<div class="dk-grid"></div>';
    const g = sh.querySelector('.dk-grid');
    [[$('#seaBtn'), 'sea', 'الموسم'], [$('#btBtn'), 'beit', 'البيت'], [$('#dwBtn'), 'dallah', 'الدواوين'], [$('#newsBtn'), 'news', 'وش الجديد'], [$('#askBtn'), 'ask', 'ورشة الأسئلة'], [$('#themeTop'), 'theme', 'الثيمات'], [$('#worldBtn'), 'atm', 'جو الموقع'], [$('#langBtn'), '', ''], [$('#hlpBtn'), 'help', 'المساعدة'], [hb.querySelector('[data-support]'), 'sup', 'الدعم'], [hb.querySelector('[data-discord]'), 'dc', 'ديسكورد']]
      .forEach(([e, ic, l], i) => { const t = tile(e, ic, l); if (t) { t.style.setProperty('--i', i); g.appendChild(t); } });
    const scrim = document.createElement('div'); scrim.className = 'dk-scrim'; scrim.hidden = true;
    document.body.append(scrim, sh, d); document.body.classList.add('hasdock');

    const open = o => {
      if (o === !sh.hidden) return;
      more.setAttribute('aria-expanded', o); d.classList.toggle('sheet-on', o);
      if (o) { sh.hidden = scrim.hidden = false; requestAnimationFrame(() => { sh.classList.add('on'); scrim.classList.add('on'); }); }
      else { sh.classList.remove('on'); scrim.classList.remove('on'); setTimeout(() => { if (!sh.classList.contains('on')) sh.hidden = scrim.hidden = true; }, 260); }
    };
    more.onclick = e => { e.stopPropagation(); open(sh.hidden); blob.classList.remove('on'); };
    scrim.onclick = () => open(false);
    sh.addEventListener('click', e => { const t = e.target.closest('.dk-tile'); if (t && t.id !== 'langBtn') setTimeout(() => open(false), 120); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });

    // تكبير مثل الماك + الفقاعة اللي تلحق المؤشر
    const blob = d.querySelector('.dk-blob');
    const moveBlob = el => { if (!el) { blob.classList.remove('on'); return; } const r = el.getBoundingClientRect(), b = d.getBoundingClientRect(); blob.style.width = r.width + 'px'; blob.style.transform = `translateX(${r.left - b.left}px)`; blob.classList.add('on'); };
    d.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      moveBlob(e.target.closest('.dk-it:not(.dk-orbit)'));
      if (lowfx()) return;
      list.forEach(el => { const r = el.getBoundingClientRect(), dx = Math.abs(e.clientX - (r.left + r.width / 2)); el.style.setProperty('--m', Math.max(0, 1 - dx / 130).toFixed(3)); });
    });
    d.addEventListener('pointerleave', () => { moveBlob(null); list.forEach(el => el.style.setProperty('--m', 0)); });

    // ضغطة: نطة + موجة
    d.addEventListener('click', e => {
      const el = e.target.closest('.dk-it'); if (!el) return;
      el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      if (lowfx()) return;
      const w = document.createElement('i'); w.className = 'dk-wave'; (el.querySelector('.dk-bub,.dk-orb') || el).appendChild(w); setTimeout(() => w.remove(), 650);
    });
    // أيقونة الكرة تتغيّر مع الثيم (دلّة بالمجلس، بث بمباشر)
    let lastIc = orbIc();
    new MutationObserver(() => { const k = orbIc(), oi = d.querySelector('.dk-oi'); if (!oi || k === lastIc) return; lastIc = k; oi.classList.add('swap'); setTimeout(() => { oi.innerHTML = svg(k); oi.classList.remove('swap'); }, 220); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // دخلة الرف
    requestAnimationFrame(() => d.classList.add('in'));
  }

  let n = 0;
  (function wait() { if ($('#newsBtn') || n++ > 30) build(); else setTimeout(wait, 100); })();
})();
