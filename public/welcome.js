// أول زيارة: شاشة وحدة تعرّف باللعبة، وزرين. ما نسأل اللاعب الجديد عن شكل الموقع قبل ما يشوفه
(() => {
  const html = document.documentElement;
  if (/[?&]go=city/.test(location.search)) { // من صفحة التعريف: على المدينة على طول
    try { history.replaceState(null, '', location.pathname); sessionStorage.setItem('tarteeb-splash', '1'); if (!localStorage.getItem('tarteeb-skinask')) localStorage.setItem('tarteeb-skinask', '"1"'); } catch {}
    window.NWAT = Date.now() + 6e5; return openWorld();
  }
  if (!html.classList.contains('newv')) return;
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, W = document.getElementById('wel'); if (!W) return html.classList.remove('newv');
  window.NWAT = Date.now() + 9e7; if (window.tev) tev('new'); // ما يطلع فوقها شي (وش الجديد، المكافأة اليومية)
  const nm = document.getElementById('name'), wn = document.getElementById('welN');
  const done = (city) => {
    const v = (wn.value || '').trim(); if (v && nm) { nm.value = v; if (typeof myName === 'function') myName(); }
    set('tarteeb-skinask', '1'); set('tarteeb-seen', 1); try { sessionStorage.setItem('tarteeb-splash', '1'); } catch {}
    html.classList.add('nosplash'); const sp = document.getElementById('splash'); if (sp) sp.hidden = true;
    if (window.tev) tev(city ? 'go_city' : 'go_play');
    if (city) openWorld(); // شاشة تحميل المدينة تغطي، وبعدها نشيل الترحيب
    W.classList.add('out'); setTimeout(() => { W.hidden = true; html.classList.remove('newv'); }, city ? 900 : 450);
    window.NWAT = Date.now() + (city ? 6e5 : 9e4); // أول شوي لعب، والنوافذ بعدين
    if (!city) { scrollTo(0, 0); if (nm && !nm.value && !('ontouchstart' in window)) nm.focus({ preventScroll: true }); }
  };
  W.querySelector('.wc').onclick = () => done(true); W.querySelector('.wp').onclick = () => done(false);
  const lg = document.getElementById('welL'), sl = document.getElementById('spLang'); if (lg) { lg.textContent = html.lang === 'en' ? 'ع' : 'EN'; lg.onclick = () => sl && sl.click(); }
  W.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === wn) done(true); });
  // الملفات الثقيلة للمدينة تبدأ تنزل وهو يقرا (لو نته مو مقيّد)
  const c = navigator.connection; if (!(c && (c.saveData || /2g/.test(c.effectiveType || '')))) setTimeout(() => { import('./realm/main.js').catch(() => {}); }, 1200);
})();
