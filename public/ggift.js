// الإهداء الجماعي: عرض بكامل الشاشة للي وصلتهم، إشعار للباقين بالموقع، وملخص لعلي بعد ما يرسل
(() => {
  const COL = ['#ffc928', '#ff4f8b', '#7ee3d6', '#ffffff', '#7b5cff', '#ff9f43', '#2ec26b'];
  const AVC = ['#c21d5d', '#c9952f', '#3f6fd8', '#1f8f52', '#6b2fe0', '#e8362d', '#0f8b8d', '#ff7a45', '#2a5bd7'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const colOf = n => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AVC[h % AVC.length]; };
  const GIC = s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S9 8 12 8zm0 0c2-4 6-4 6-1.5S15 8 12 8z"/></svg>`;
  const OK = '<i><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#16130f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg></i>';
  const BOX = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="gg-glow" cx="100" cy="110" r="40" fill="#ffc928" opacity="0" style="filter:blur(18px)"/><rect x="30" y="86" width="140" height="100" rx="14" fill="#ffc928" stroke="#16130f" stroke-width="6"/><rect x="30" y="86" width="140" height="22" fill="#e0a800" stroke="#16130f" stroke-width="6"/><rect x="88" y="86" width="24" height="100" fill="#ff4f8b" stroke="#16130f" stroke-width="6"/><g><rect x="20" y="58" width="160" height="34" rx="10" fill="#ffd84f" stroke="#16130f" stroke-width="6"/><rect x="88" y="58" width="24" height="34" fill="#ff4f8b" stroke="#16130f" stroke-width="6"/><path d="M100 58c-14-30-50-34-50-12s36 14 50 12zm0 0c14-30 50-34 50-12s-36 14-50 12z" fill="#ff4f8b" stroke="#16130f" stroke-width="6" stroke-linejoin="round"/></g></svg>`;

  // ===== صوت (يحترم كتم الصوت ومستواه بالموقع) =====
  let AC = null;
  const vol = () => { try { if (localStorage.getItem('tarteeb-mute') === '1') return 0; const v = parseFloat(localStorage.getItem('tarteeb-vol')); return v >= 0 && v <= 1 ? v : 1; } catch { return 1; } };
  const ac = () => { if (!vol()) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume().catch(() => {}); } catch { AC = null; } return AC; };
  function tone(f, d, type, v, slide) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime((v || .2) * vol(), t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); }
  function boom() { const c = ac(); if (!c) return; const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .6, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5); n.buffer = b; const g = c.createGain(); g.gain.value = .5 * vol(); n.connect(g).connect(c.destination); n.start(); tone(90, .6, 'sine', .5, 40); }

  // ===== قصاصات وشرار على canvas =====
  function fx(cv) {
    const cx = cv.getContext('2d'); let P = [], W = 0, H = 0, rain = false, live = true, idle = 0;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener('resize', fit);
    const F = {
      burst(x, y, n, pow) { if (RM()) n = Math.min(n, 20); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (Math.random() * .8 + .4) * pow; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .35, r: Math.random() * 3, vr: (Math.random() - .5) * .4, w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, c: COL[i % COL.length], life: 1, sp: Math.random() < .25 }); } idle = 0; },
      rain(on) { rain = on && !RM(); },
      get W() { return W; }, get H() { return H; },
      stop() { live = false; removeEventListener('resize', fit); }
    };
    (function frame() {
      if (!live || !cv.isConnected) return F.stop();
      cx.clearRect(0, 0, W, H);
      if (rain && Math.random() < .5) P.push({ x: Math.random() * W, y: -20, vx: (Math.random() - .5) * 1.5, vy: 2 + Math.random() * 2, r: 0, vr: (Math.random() - .5) * .2, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, c: COL[(Math.random() * COL.length) | 0], life: 1, sp: false });
      for (const p of P) {
        p.vy += .18; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (p.y > H + 40) p.life = 0; else if (p.sp) p.life -= .02;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.max(0, p.life);
        if (p.sp) { cx.fillStyle = '#fff6c8'; cx.shadowColor = '#ffc928'; cx.shadowBlur = 12; cx.beginPath(); cx.arc(0, 0, 2.5, 0, 7); cx.fill(); }
        else { cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); }
        cx.restore();
      }
      P = P.filter(p => p.life > 0).slice(-900);
      if (cv.classList.contains('gg-fx') && !P.length && !rain && ++idle > 30) { cv.remove(); return F.stop(); }
      requestAnimationFrame(frame);
    })();
    return F;
  }
  // canvas فوق الموقع للإشعار (يختفي لحاله لما تخلص القصاصات)
  const topFx = () => { const cv = document.createElement('canvas'); cv.className = 'gg-fx'; document.body.appendChild(cv); return fx(cv); };

  const cls = (el, c) => { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const whatOf = e => e.kind === 'bal' ? `${e.amt} رصيد` : `${e.kind === 'badge' ? 'شارة ' : e.kind === 'title' ? 'لقب ' : ''}«${e.it || 'غرض'}»`;

  // ===== 1) اللي وصلته الهدية =====
  window.ggShow = (e, opt = {}) => {
    document.querySelectorAll('.gg-st').forEach(x => x.remove());
    const g = e.grp || { n: 1, names: [] }, n = Math.max(1, +g.n || 1), by = e.by || 'تيم ترتيب';
    const words = [by, 'أهداك'].concat(n > 1 ? ['أنت', 'و' + (n - 1), n - 1 === 1 ? 'غيرك' : 'غيرك'] : []);
    const names = (g.names || []).slice(0, 5), rest = n - names.length;
    const st = document.createElement('div'); st.className = 'gg-st'; st.setAttribute('role', 'dialog'); st.setAttribute('aria-modal', 'true'); st.setAttribute('aria-label', 'هدية جماعية');
    st.innerHTML = `<div class="gg-rays"></div><div class="gg-ring"></div><canvas></canvas><div class="gg-flash"></div>
      <button type="button" class="gg-skip">تخطّي</button>
      <section class="gg-scene"><div class="gg-box">${BOX}</div>
      <div class="gg-card gg-hide">
        <div class="gg-rib">${n > 1 ? 'هدية جماعية' : 'هدية'}</div>
        <h2 class="gg-h1">${words.map(w => `<span class="gg-w">${esc(w)}</span>`).join(' ')}</h2>
        ${g.lbl ? `<div class="gg-chip">${esc(g.lbl)}</div>` : ''}
        <div class="gg-amt">${e.kind === 'bal' ? `<b dir="ltr">0</b><span>رصيد</span>` : `<b class="gg-txt">${esc(e.it || 'غرض')}</b>${e.kind === 'badge' ? '<span>شارة</span>' : e.kind === 'title' ? '<span>لقب</span>' : ''}`}</div>
        ${n > 1 && names.length ? '<div class="gg-avs"></div>' : ''}
        ${e.msg ? `<div class="gg-msg"><p></p><small>${esc(by)}</small></div>` : ''}
        ${opt.more ? `<small style="color:#d8cdf0">و${opt.more} ${opt.more === 1 ? 'هدية ثانية' : 'هدايا ثانية'} تنتظرك</small>` : ''}
        <div class="gg-btns"><button type="button" class="gg-b gg-y" data-gg="main">${esc(opt.main || 'افتح المتجر')}</button><button type="button" class="gg-b" data-gg="ok">تمام</button></div>
      </div></section>`;
    document.body.appendChild(st);
    const $ = s => st.querySelector(s), F = fx($('canvas')), T = [], later = (ms, f) => T.push(setTimeout(f, ms));
    const box = $('.gg-box'), card = $('.gg-card'), amt = $('.gg-amt'), num = amt.querySelector('b'), msgP = $('.gg-msg p');
    let typed = false, counted = false;
    const close = () => { T.forEach(clearTimeout); F.rain(false); st.classList.add('gg-out'); setTimeout(() => { F.stop(); st.remove(); }, 380); document.removeEventListener('keydown', key); };
    const key = ev => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    const avs = () => { const A = $('.gg-avs'); if (!A || A.childNodes.length) return; names.forEach((nm, i) => { const s = document.createElement('span'); s.className = 'gg-av'; s.style.background = colOf(nm); s.style.setProperty('--fx', (i % 2 ? 1 : -1) * (200 + i * 40) + 'px'); s.style.setProperty('--fy', -(120 + i * 30) + 'px'); s.textContent = [...String(nm)][0] || '?'; s.title = nm; A.appendChild(s); later(i * 130, () => { s.classList.add('gg-in'); tone(500 + i * 90, .1, 'triangle', .08); }); }); if (rest > 0) { const s = document.createElement('span'); s.className = 'gg-av gg-more'; s.dir = 'ltr'; s.textContent = '+' + rest; s.style.setProperty('--fx', '260px'); s.style.setProperty('--fy', '-200px'); A.appendChild(s); later(names.length * 130, () => { s.classList.add('gg-in'); tone(1000, .12, 'triangle', .08); }); } };
    const reveal = () => { // يطلع كل شي مرة وحدة (لما يضغط تخطّي)
      T.forEach(clearTimeout); T.length = 0; box.classList.add('gg-boom'); card.classList.remove('gg-hide'); st.classList.add('gg-go');
      st.querySelectorAll('.gg-rib,.gg-w,.gg-chip,.gg-amt,.gg-msg,.gg-btns').forEach(x => x.classList.add('gg-in'));
      if (e.kind === 'bal') num.textContent = e.amt; counted = true; avs(); st.querySelectorAll('.gg-av').forEach(x => x.classList.add('gg-in'));
      if (msgP) msgP.textContent = '«' + e.msg + '»'; typed = true; $('.gg-skip').remove(); $('[data-gg="main"]').focus();
    };
    $('.gg-skip').onclick = reveal;
    $('[data-gg="ok"]').onclick = close;
    $('[data-gg="main"]').onclick = () => { close(); opt.onMain && opt.onMain(); };
    if (RM()) { reveal(); return; }
    later(150, () => { st.classList.add('gg-go'); tone(200, 1.2, 'sawtooth', .05, 900); });
    later(450, () => { cls(box, 'gg-drop'); tone(520, .35, 'square', .06, 140); });
    later(1300, () => { F.burst(F.W / 2, F.H * .44 + 70, 30, 6); tone(120, .2, 'sine', .3); });
    later(1650, () => { box.classList.remove('gg-drop'); cls(box, 'gg-charge'); for (let i = 0; i < 10; i++) later(i * 105, () => tone(300 + i * 70, .09, 'square', .05)); });
    later(2800, () => { box.classList.add('gg-boom'); cls($('.gg-flash'), 'gg-on'); cls(st, 'gg-shake'); cls($('.gg-ring'), 'gg-on'); boom(); F.burst(F.W / 2, F.H * .44, 260, 16); F.rain(true); card.classList.remove('gg-hide'); });
    later(3000, () => { cls($('.gg-rib'), 'gg-in'); tone(660, .3, 'triangle', .15); });
    st.querySelectorAll('.gg-w').forEach((w, i) => later(3350 + i * 140, () => { w.classList.add('gg-in'); tone(440 + i * 60, .12, 'triangle', .08); }));
    later(4150, () => cls($('.gg-chip'), 'gg-in'));
    later(4450, () => {
      cls(amt, 'gg-in');
      const done = () => { counted = true; cls(amt, 'gg-pump'); [0, 90, 180, 300].forEach((t, i) => later(t, () => tone([784, 988, 1175, 1568][i], .5, 'triangle', .15))); F.burst(F.W / 2, F.H * .5, 90, 10); };
      if (e.kind !== 'bal') return done();
      const end = +e.amt || 0, t0 = performance.now();
      const step = now => { if (counted) return; const k = Math.min(1, (now - t0) / 1100); num.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) { if (Math.random() < .35) tone(900 + k * 600, .04, 'square', .03); requestAnimationFrame(step); } else done(); };
      requestAnimationFrame(step);
    });
    later(5750, avs);
    if (msgP) later(6700, () => { cls($('.gg-msg'), 'gg-in'); const ch = [...('«' + e.msg + '»')]; let i = 0; const ty = () => { if (typed || !st.isConnected) return; msgP.textContent = ch.slice(0, ++i).join(''); if (i % 3 === 0) tone(1200, .02, 'square', .02); if (i < ch.length) later(38, ty); else typed = true; }; ty(); });
    later(msgP ? 8300 : 6900, () => { cls($('.gg-btns'), 'gg-in'); const s = $('.gg-skip'); if (s) s.remove(); $('[data-gg="main"]').focus(); });
    later(11000, () => F.rain(false));
  };

  // ===== 2) الباقين بالموقع: إشعار ينزل من فوق =====
  const whoList = (title, names, n) => {
    const w = document.createElement('div'); w.className = 'gg-who';
    w.innerHTML = `<div class="gg-sum gg-in"><h2 style="font-size:30px">${esc(title)}</h2><div class="gg-names">${names.map(x => `<span class="gg-in">${OK}${esc(x)}</span>`).join('')}</div>${n > names.length ? `<div class="gg-sub">و${n - names.length} غيرهم</div>` : ''}<button type="button" class="gg-b gg-y">تمام</button></div>`;
    w.onclick = ev => { if (ev.target === w || ev.target.closest('.gg-b')) w.remove(); };
    document.body.appendChild(w); w.querySelector('.gg-b').focus();
  };
  window.ggAll = m => {
    if (document.querySelector('.gg-st')) return; // اللي وصلته يشوف العرض الكبير
    document.querySelectorAll('.gg-toast').forEach(x => x.remove());
    const t = document.createElement('div'); t.className = 'gg-toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span class="gg-ic">${GIC(30)}</span><div class="gg-tx"><b>${esc(m.by)} أهدى ${esc(m.lbl || m.n + ' لاعبين')}</b><small>${esc(m.what)} لكل واحد</small></div>${(m.names || []).length ? '<button type="button" class="gg-b gg-y">مين؟</button>' : ''}`;
    document.body.appendChild(t);
    tone(300, .4, 'sawtooth', .06, 1200);
    setTimeout(() => { [0, 90, 180, 300].forEach((d, i) => setTimeout(() => tone([784, 988, 1175, 1568][i], .5, 'triangle', .12), d)); if (!t.isConnected) return; const r = t.getBoundingClientRect(); topFx().burst(r.left + 40, r.top + r.height / 2, 60, 7); }, 450);
    const b = t.querySelector('.gg-b'); if (b) b.onclick = () => { whoList(`وصلت لـ${m.n}`, m.names || [], m.n); hide(); };
    let tm = setTimeout(hide, 7000);
    t.onmouseenter = () => clearTimeout(tm); t.onmouseleave = () => { tm = setTimeout(hide, 2500); };
    function hide() { clearTimeout(tm); t.classList.add('gg-out'); setTimeout(() => t.remove(), 420); }
  };

  // ===== 3) ملخص علي بعد ما يرسل =====
  window.ggSum = r => {
    document.querySelectorAll('.gg-st').forEach(x => x.remove());
    const names = (r.names || []).slice(0, 12), n = +r.n || 0;
    const st = document.createElement('div'); st.className = 'gg-st gg-go'; st.setAttribute('role', 'dialog'); st.setAttribute('aria-modal', 'true'); st.setAttribute('aria-label', 'وصلت الهدية');
    st.innerHTML = `<div class="gg-rays"></div><canvas></canvas><section class="gg-scene"><div class="gg-sum"><span class="gg-stamp">وصلت</span>
      <h2>وصلت الهدية لـ<span dir="ltr" class="gg-n">0</span></h2>
      <div class="gg-sub">${esc(r.lbl || '')}${r.lbl ? ' · ' : ''}${esc(r.what || '')}</div>
      <div class="gg-names"></div>${n > names.length ? `<div class="gg-sub">و${n - names.length} غيرهم</div>` : ''}
      <div class="gg-row"><span>أونلاين الحين، شافوها على طول</span><b dir="ltr">${+r.on || 0}</b></div>
      <div class="gg-row"><span>تطلع لهم أول ما يفتحون</span><b dir="ltr">${+r.off || 0}</b></div>
      <div class="gg-row gg-bad"><span>انتخطوا، عندهم الغرض</span><b dir="ltr">${+r.skip || 0}</b></div>
      <button type="button" class="gg-b gg-y">تمام</button></div></section>`;
    document.body.appendChild(st);
    const $ = s => st.querySelector(s), F = fx($('canvas')), T = [], later = (ms, f) => T.push(setTimeout(f, ms)), N = $('.gg-names'), cnt = $('.gg-n');
    const close = () => { T.forEach(clearTimeout); st.classList.add('gg-out'); setTimeout(() => { F.stop(); st.remove(); }, 380); };
    $('.gg-b').onclick = close; st.onclick = ev => { if (ev.target === st || ev.target.classList.contains('gg-scene')) close(); };
    names.forEach(x => { const s = document.createElement('span'); s.innerHTML = OK; s.appendChild(document.createTextNode(x)); N.appendChild(s); });
    if (RM()) { st.querySelectorAll('.gg-sum,.gg-stamp,.gg-names span').forEach(x => x.classList.add('gg-in')); cnt.textContent = n; return; }
    later(200, () => { cls($('.gg-sum'), 'gg-in'); tone(220, .25, 'sine', .2); });
    later(750, () => { cls($('.gg-stamp'), 'gg-in'); boom(); cls(st, 'gg-shake'); const b = $('.gg-stamp').getBoundingClientRect(); F.burst(b.left + b.width / 2, b.top + b.height / 2, 120, 10); });
    later(1050, () => { const S = [...N.children]; S.forEach((s, i) => later(i * 110, () => { s.classList.add('gg-in'); cnt.textContent = Math.round(n * (i + 1) / Math.max(1, S.length)); tone(500 + i * 50, .08, 'triangle', .08); })); later(S.length * 110 + 150, () => { cnt.textContent = n; [0, 90, 180, 300].forEach((t, i) => later(t, () => tone([784, 988, 1175, 1568][i], .5, 'triangle', .15))); F.burst(F.W / 2, F.H * .3, 80, 9); }); });
  };
})();
