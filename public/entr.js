// الدخلات: تشتغل بكامل الشاشة لما لاعب لابس دخلة يدخل الغرفة (ملفاتها تنحمل وقت الحاجة)
(() => {
  const KEYS = ['meteor', 'portal', 'goldstorm', 'void', 'ice', 'neon', 'king', 'dragon'];
  const NAMES = { meteor: 'النيزك', portal: 'بوابة البرق', goldstorm: 'عاصفة الذهب', void: 'الثقب الأسود', ice: 'عاصفة الجليد', neon: 'النيون', king: 'دخلة الملك', dragon: 'التنين الذهبي' };
  window.ENNM = NAMES;
  // ===== دخلات الفيديو: حط المقطع بمجلد public/vid/ وأضف سطر هنا =====
  // المفتاح = نص الـ id بعد en: (وبدون bx-). لازم المقطع mp4 بترميز H.264. صورة المعاينة نفس الاسم .webp (اختيارية).
  // sub = الكلام تحت الاسم، hold = كم ثانية يبقى الاسم بعد المقطع
  const VID = {
    'tm-trtb': { src: 'vid/trtb.mp4', name: 'تيم ترتيب', sub: 'من تيم ترتيب' },
    'tm-swat': { src: 'vid/swat.mp4', name: 'القوات الخاصة', sub: 'من تيم ترتيب' },
    'clip1': { src: 'vid/bolt.mp4', name: 'صاعقة الغروب' },
    'sakura': { src: 'vid/sakura.mp4', name: 'ساموراي الساكورا' },
    'palace': { src: 'vid/palace.mp4', name: 'قصر السحاب' },
    'heist': { src: 'vid/heist.mp4', name: 'سرقة المتحف' }
  };
  Object.keys(VID).forEach(k => { KEYS.push(k); NAMES[k] = VID[k].name; });
  // دخلتين باس الغوص: ثلاثية أبعاد بملف لحالها (dven.js)
  const DV = { ship: 'السفينة', whale: 'الحوت' }; Object.keys(DV).forEach(k => { KEYS.push(k); NAMES[k] = DV[k]; });
  // للمعرض (me.js): صورة كبيرة لو فيديو
  window.enInfo = id => { const k = String(id).replace(/^en:(bx-)?/, ''); return { k, n: NAMES[k] || '', img: VID[k] ? '/' + VID[k].src.replace('.mp4', '-l.webp') : '', team: /^tm-/.test(k) }; };
  function playVid(k, name, o) {
    const V = VID[k];
    return new Promise(res => {
      o.hidden = false; requestAnimationFrame(() => o.classList.add('on'));
      document.getElementById('enTag').textContent = NAMES[k].startsWith('دخلة') ? NAMES[k] : 'دخلة ' + NAMES[k];
      const c = document.getElementById('enC'); c.style.display = 'none';
      const v = document.createElement('video'); v.className = 'envid'; v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.src = V.src;
      const nm = document.createElement('div'); nm.className = 'envn'; nm.innerHTML = '<b></b><small></small>'; nm.firstChild.textContent = name; nm.lastChild.textContent = V.sub || '';
      o.append(v, nm);
      let fin = false, named = false, tm = 0, last = -1;
      const muted = () => { try { return localStorage.getItem('tarteeb-enmute') === '1'; } catch { return false; } };
      const mu = document.getElementById('enMute'), setMu = () => { mu.textContent = muted() ? 'الصوت: مطفي' : 'الصوت: شغّال'; v.muted = muted(); };
      setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', muted() ? '0' : '1'); } catch {} setMu(); };
      const end = () => { if (fin) return; fin = true; clearTimeout(tm); clearInterval(wd); v.pause(); v.removeAttribute('src'); v.load(); v.remove(); nm.remove(); c.style.display = ''; res(); };
      // نهاية المقطع (أو لو ما اشتغل): سواد، بعدين الاسم
      const showNm = () => { if (fin || named) return; named = true; clearInterval(wd); v.style.opacity = 0; nm.classList.add('on'); tm = setTimeout(end, (V.hold || 1.6) * 1000); };
      // لو النت علّق 8 ثواني بدون تقدم، نطلع الاسم ونكمل
      let idle = 0; const wd = setInterval(() => { if (v.currentTime !== last) { last = v.currentTime; idle = 0; } else if (++idle >= 8) showNm(); }, 1000);
      document.getElementById('enSkip').onclick = end;
      v.onended = showNm; v.onerror = showNm;
      v.play().catch(() => { if (fin || named) return; v.muted = true; mu.textContent = 'شغّل الصوت'; mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', '0'); } catch {} setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', muted() ? '0' : '1'); } catch {} setMu(); }; }; v.play().catch(showNm); });
    });
  }
  const off = () => { try { return localStorage.getItem('tarteeb-enoff') === '1'; } catch { return false; } };
  let ENG = null, busy = false; const Q = [];
  function overlay() {
    let o = document.getElementById('enOv'); if (o) return o;
    o = document.createElement('div'); o.id = 'enOv'; o.hidden = true;
    o.innerHTML = '<canvas id="enC"></canvas><div id="enFlash"></div><div id="enNm"><b></b><small></small></div><div class="enbar"><span id="enTag"></span><button type="button" id="enMute"></button><button type="button" id="enSkip">تخطي</button></div>';
    document.body.appendChild(o); return o;
  }
  // المشاهد في en/scenes.js والمحرك (الإضاءة والانعكاسات والجسيمات) في en/core.js
  async function engine() {
    if (ENG) return ENG;
    overlay();
    const [C, { SC }] = await Promise.all([import('./en/core.js'), import('./en/scenes.js')]);
    const $ = id => document.getElementById(id), nm = $('enNm'), nb = nm.querySelector('b'), ns = nm.querySelector('small'), flashEl = $('enFlash');
    let on = true, live = [];
    const hide = () => { nm.className = ''; nb.style.animation = 'none'; nb.style.opacity = 0; ns.className = ''; flashEl.style.transition = 'none'; flashEl.style.opacity = 0; };
    const ctx = {
      show(cls, name, sub) { nm.className = cls; nb.textContent = name; ns.textContent = sub; nb.style.opacity = ''; nb.style.animation = 'none'; ns.className = ''; void nb.offsetWidth; nb.style.animation = ''; ns.className = 'on'; },
      flash(v = 1, ms = 300) { flashEl.style.transition = 'none'; flashEl.style.opacity = v; requestAnimationFrame(() => { flashEl.style.transition = `opacity ${ms}ms`; flashEl.style.opacity = 0; }); },
      snd(id, gain, o) { if (on) try { const h = sfx.play('k/' + id, Object.assign({ gain }, o)); h && live.push(h); } catch {} }
    };
    const quiet = () => { live.forEach(h => h.stop()); live = []; };
    ENG = { async play(k, name) { hide(); live = []; try { await C.play(SC[k], name, ctx); } catch (e) { C.stop(); throw e; } finally { hide(); } }, stop() { quiet(); C.stop(); }, snd(v) { on = v; if (!v) quiet(); } };
    return ENG;
  }
  async function next() {
    if (busy || !Q.length) return; busy = true;
    const { k, name } = Q.shift(), o = overlay();
    try {
      if (VID[k]) { await playVid(k, name, o); } else if (DV[k]) { await loadGame('_de'); await dvThree(); o.hidden = false; requestAnimationFrame(() => o.classList.add('on')); document.getElementById('enTag').textContent = 'دخلة ' + NAMES[k]; await dvEnter(k, name, o); } else {
      const E = await engine(); o.hidden = false; requestAnimationFrame(() => o.classList.add('on'));
      document.getElementById('enTag').textContent = NAMES[k].startsWith('دخلة') ? NAMES[k] : 'دخلة ' + NAMES[k];
      const mu = document.getElementById('enMute'), setMu = () => { let m = false; try { m = localStorage.getItem('tarteeb-enmute') === '1'; } catch {} mu.textContent = m ? 'الصوت: مطفي' : 'الصوت: شغّال'; E.snd(!m); };
      setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', localStorage.getItem('tarteeb-enmute') === '1' ? '0' : '1'); } catch {} setMu(); };
      document.getElementById('enSkip').onclick = () => E.stop();
      await E.play(k, name);
      }
    } catch (e) { console.error('entr', e); }
    o.classList.remove('on'); setTimeout(() => { o.hidden = true; busy = false; next(); }, 400);
  }
  // en = مفتاح الدخلة، name = اسم اللاعب. force للمعاينة (حتى لو مخفية)
  window.enPlay = (en, name, force) => { if (!KEYS.includes(en) || (!force && off())) return; if (Q.length > 3) return; Q.push({ k: en, name: String(name || '').slice(0, 20) }); next(); };
  // من اللوبي: دخول لاعب جديد (أو أنا أول ما أدخل). مرة وحدة لكل لاعب بالغرفة كل 10 دقايق
  const seen = {}; let lastCode = '', ids = null;
  window.enLobby = S => { // من app.js بكل رسم للوبي
    if (!S) { ids = null; lastCode = ''; return; }
    const now = S.players.map(p => p.id);
    if (S.code !== lastCode || !ids) { lastCode = S.code; ids = now; const me = S.players.find(p => p.id === S.me); if (me) window.enJoin(S.code, me); return; }
    S.players.filter(p => !ids.includes(p.id) && !p.bot).forEach(p => window.enJoin(S.code, p)); ids = now;
  };
  window.enPv = (id, nm) => { const k = String(id).replace(/^en:(bx-)?/, ''); return `<span class="enpv e-${k}${VID[k] ? ' vid' : ''}"${VID[k] ? ` style="background-image:linear-gradient(#0000,#000c),url(/${VID[k].src.replace('.mp4', '.webp')})"` : ''}><b>${NAMES[k] || ''}</b></span>${KEYS.includes(k) ? `<button type="button" class="enplay" data-enp="${k}" data-enn="${String(nm || '').replace(/[<>"&']/g, '')}">شوف</button>` : ''}`; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-enp]'); if (!b) return; e.stopPropagation(); e.preventDefault(); window.enPlay(b.dataset.enp, b.dataset.enn || 'اسمك', true); }, true);
  window.enJoin = (code, p) => { const en = p && p.cs && p.cs.en; if (!en) return; const key = code + ':' + (p.cs.pid || p.id), now = Date.now(); if (seen[key] && now - seen[key] < 6e5) return; seen[key] = now; if (p.cs.lc && p.cs.lc.h) (window._enC = window._enC || {})[String(p.name || '').slice(0, 20)] = p.cs.lc.h; window.enPlay(en, p.name); };
})();
