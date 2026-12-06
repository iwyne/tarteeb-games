// حركات الموقع: الانتقال بين الشاشات، اللوبي الحي (دخول/طلوع/نغزة)، العد قبل اللعبة، لحظة الفوز، طلعة النوافذ.
(() => {
  const $ = s => document.querySelector(s);
  const calm = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const beep = k => { try { sfx(k); } catch {} };
  const gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || '';

  // ========== ستارة الانتقال ==========
  let cur = null, curT = 0;
  function curtain(html, hold, cls = '') {
    if (calm()) return;
    if (!cur) { cur = document.createElement('div'); cur.id = 'scrCur'; cur.setAttribute('aria-hidden', 'true'); document.body.appendChild(cur); }
    clearTimeout(curT);
    cur.className = 'sc ' + cls; cur.innerHTML = `<i class="sc-band b1"></i><i class="sc-band b2"></i><div class="sc-in">${html || ''}</div>`;
    void cur.offsetWidth; cur.classList.add('on');
    curT = setTimeout(() => { cur.classList.add('off'); curT = setTimeout(() => { cur.className = 'sc'; cur.innerHTML = ''; }, 650); }, hold);
  }
  function countdown(g) {
    if (calm()) return;
    curtain(`<small>${esc(gname(g))}</small><b class="cd" data-n="3">3</b>`, 1500, 'go');
    const b = cur.querySelector('.cd'); beep('tick');
    ['2', '1', 'يلا!'].forEach((t, i) => setTimeout(() => { if (!b.isConnected) return; b.textContent = t; b.dataset.n = t; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); beep(i === 2 ? 'chime' : 'tick'); }, 360 * (i + 1)));
  }

  let lastPh = null, lastTurn = null;
  const phNow = () => ['home', 'lobby', 'game', 'game2'].find(id => { const e = document.getElementById(id); return e && !e.hidden; }) || null;
  if (typeof render === 'function') {
    const orig = render;
    window.render = function () {
      const r = orig.apply(this, arguments);
      try {
        const ph = phNow();
        if (lastPh && ph && ph !== lastPh) {
          const sec = document.getElementById(ph);
          if (sec) { sec.classList.remove('scr-in'); void sec.offsetWidth; sec.classList.add('scr-in'); }
          if (ph === 'lobby' && lastPh === 'home') { /* شاشة تعريف اللعبة تسوي الدخلة */ }
          else if ((ph === 'game' || ph === 'game2') && lastPh === 'lobby') countdown(S.game);
          else curtain('', 180, 'quick');
        }
        // دورك (الأونو): شارة تطلع وتروح
        if (ph === 'game' && S && S.phase === 'play' && S.turn === S.me && lastTurn !== S.me && lastPh === 'game') turnFlash();
        lastTurn = S && S.turn; lastPh = ph;
      } catch (e) { console.error(e); }
      return r;
    };
  }
  function turnFlash() {
    if (calm()) return;
    let t = $('#turnFlash'); if (t) t.remove();
    t = document.createElement('div'); t.id = 'turnFlash'; t.innerHTML = '<span>دورك</span>';
    document.body.appendChild(t); setTimeout(() => t.remove(), 1500);
  }

  // ========== اللوبي الحي ==========
  if (typeof renderLobby === 'function') {
    const orig = renderLobby;
    let first = true;
    window.renderLobby = function () {
      const list = $('#plist'), lob = $('#lobby');
      const old = new Map(); if (list) list.querySelectorAll('li[data-id]').forEach(li => old.set(li.dataset.id, { el: li, r: li.getBoundingClientRect() }));
      const wasHidden = !lob || lob.hidden || !old.size;
      const r = orig.apply(this, arguments);
      try {
        if (list) dressSlots(list);
        if (!list || calm()) return r;
        const now = new Set();
        list.querySelectorAll('li[data-id]').forEach((li, i) => {
          const id = li.dataset.id; now.add(id);
          const pav = li.querySelector('.pav'); if (pav && !pav.dataset.pk) { pav.dataset.pk = 1; pav.title = 'انغزه'; }
          const o = old.get(id);
          if (!o || wasHidden || first) { li.classList.add('lj'); li.style.setProperty('--d', (wasHidden || first ? i * 70 : 0) + 'ms'); if (!first && !wasHidden) beep('pop'); return; }
          const n = li.getBoundingClientRect(), dx = o.r.left - n.left, dy = o.r.top - n.top;
          if (dx || dy) li.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.4,.64,1)' });
        });
        if (!wasHidden) old.forEach((o, id) => {
          if (now.has(id)) return;
          const g = o.el; g.classList.add('lghost'); Object.assign(g.style, { left: o.r.left + 'px', top: o.r.top + 'px', width: o.r.width + 'px', height: o.r.height + 'px' });
          document.body.appendChild(g); setTimeout(() => g.remove(), 520);
        });
        first = false;
        const st = $('#start'); if (st) st.classList.toggle('ready', !st.disabled && !st.hidden);
      } catch (e) { console.error(e); }
      return r;
    };
  }
  // شكل «اختيار اللاعبين»: كل لاعب لوحة طويلة، ورا كل واحد البنر اللي لابسه، وتيم ترتيب لهم لوحة مميزة، والأماكن الفاضية تنتظر
  const ROLE = { founder: 'المؤسس', dev: 'المطوّر', design: 'المصمم', mod: 'المشرف', creator: 'صانع المحتوى', art: 'الرسّام', team: 'تيم ترتيب' };
  function dressSlots(list) {
    list.classList.add('slots');
    list.querySelectorAll('li[data-id]').forEach(li => {
      const p = S && S.players.find(q => q.id === li.dataset.id); if (!p) return;
      const cs = p.cs || {};
      [...li.classList].filter(c => c.startsWith('bn-')).forEach(c => li.classList.remove(c));
      li.classList.toggle('bnr', !!cs.bn); if (cs.bn) li.classList.add('bn-' + cs.bn);
      li.classList.toggle('tmm', !!cs.tm);
      if (cs.tm && !li.querySelector('.tmrib')) li.insertAdjacentHTML('beforeend', `<span class="tmrib"><i></i>${cs.tm === 'team' ? 'تيم ترتيب' : 'تيم ترتيب · ' + (ROLE[cs.tm] || '')}</span>`);
      if (!li.querySelector('.slv') && cs.lvl) li.insertAdjacentHTML('beforeend', `<small class="slv">مستوى ${cs.lvl}</small>`);
    });
    list.querySelectorAll('li.pslot-empty').forEach(e => e.remove());
    const n = list.querySelectorAll('li[data-id]').length + list.querySelectorAll('li.addchip').length, cap = Math.min((S && S.max) || 8, 8);
    for (let i = n; i < cap; i++) list.insertAdjacentHTML('beforeend', `<li class="pslot-empty" style="--dl:${(i * .3).toFixed(1)}s" aria-hidden="true"><span class="pav">+</span><b>ينتظر<i>.</i><i>.</i><i>.</i></b></li>`);
  }
  // النغزة: اضغط صورة أي لاعب
  document.addEventListener('click', e => {
    const pav = e.target.closest('#plist li[data-id] .pav'); if (!pav) return;
    e.stopPropagation(); e.preventDefault();
    const id = pav.closest('li').dataset.id;
    if (typeof send === 'function') send({ t: 'poke', id });
    pav.classList.remove('tap'); void pav.offsetWidth; pav.classList.add('tap');
  }, true);
  window.lvlyPoke = m => {
    const to = document.querySelector(`#plist li[data-id="${m.to}"] .pav`), fr = document.querySelector(`#plist li[data-id="${m.f}"] .pav`);
    if (!to) return;
    const hit = () => {
      to.classList.remove('poked'); void to.offsetWidth; to.classList.add('poked');
      const w = document.createElement('i'); w.className = 'pkwave'; to.appendChild(w); setTimeout(() => w.remove(), 700);
      const t = document.createElement('div'); t.className = 'pktxt'; const tr = to.getBoundingClientRect();
      const toName = (S && S.players.find(p => p.id === m.to) || {}).name || '';
      t.textContent = m.f === m.to ? `${m.fn} يسلّم عليكم` : m.to === (S && S.me) ? `${m.fn} نغزك` : `${m.fn} نغز ${toName}`;
      t.style.left = tr.left + tr.width / 2 + 'px'; t.style.top = tr.top + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 1400);
      if (m.to === (S && S.me)) { try { navigator.vibrate && navigator.vibrate(60); } catch {} }
      beep('pop');
    };
    if (calm() || !fr || fr === to) return hit();
    const a = fr.getBoundingClientRect(), b = to.getBoundingClientRect();
    const dot = document.createElement('i'); dot.className = 'pkdot'; document.body.appendChild(dot);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 70;
    const fr8 = []; for (let k = 0; k <= 12; k++) { const t = k / 12, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1; fr8.push({ transform: `translate(${x}px,${y}px) scale(${1 + Math.sin(t * Math.PI) * .6})` }); }
    dot.animate(fr8, { duration: 480, easing: 'ease-in' }).onfinish = () => { dot.remove(); hit(); };
  };

  // ========== لحظة الفوز ==========
  function confetti(n = 160) {
    if (calm()) n = 40;
    const c = document.createElement('canvas'); c.className = 'confetti'; const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; document.body.appendChild(c);
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement), col = ['--yellow', '--red', '--blue', '--green', '--acc', '--acc2'].map(v => cs.getPropertyValue(v).trim() || '#ffc928');
    const P = Array.from({ length: n }, (_, i) => { const side = i % 2, a = (side ? -1 : 1) * (Math.PI / 2 - .35 - Math.random() * .6); return { x: side ? innerWidth + 10 : -10, y: innerHeight * .75, vx: Math.sin(a) * (9 + Math.random() * 9) * (side ? 1 : 1), vy: -Math.cos(Math.abs(a)) * (14 + Math.random() * 10), w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: col[i % col.length], s: Math.random() < .3 }; });
    const t0 = performance.now();
    (function f(t) {
      const k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(p => { p.vy += .42; p.vx *= .985; p.vy *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - Math.max(0, k - 2.2)); x.fillStyle = p.c; if (p.s) { x.beginPath(); x.arc(0, 0, p.w / 2, 0, 7); x.fill(); } else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); x.restore(); });
      if (k < 3.3) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  window.lvlyConfetti = confetti;
  function countUp(el, to, ms = 900) {
    if (!el) return; const fmt = typeof lvNum === 'function' ? lvNum : String, t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / ms), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = '+' + fmt(v); if (k < 1) requestAnimationFrame(f); else { el.classList.add('done'); } })(t0);
  }
  function levelUp(lv) {
    const o = document.createElement('div'); o.className = 'lvup';
    const fmt = String;
    o.innerHTML = `<i class="lv-rays"></i><div class="lv-box"><small>طلعت مستوى</small><b class="lv-n"><span class="old">${fmt(lv - 1)}</span><span class="new">${fmt(lv)}</span></b><p>كمّل كذا</p></div>`;
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on')); beep('chime'); confetti(120);
    const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 450); };
    o.onclick = close; setTimeout(() => o.isConnected && close(), 3200);
  }
  if (typeof showPts === 'function') {
    const orig = showPts;
    window.showPts = function (m) {
      const r = orig.apply(this, arguments);
      setTimeout(() => {
        const c = $('#ptsCard');
        if (c) { if (m.won) { c.classList.add('won'); c.insertAdjacentHTML('afterbegin', '<div class="ptsstamp">فزت!</div>'); } if (!calm()) countUp(c.querySelector('.ptsbig'), m.add); }
        if (m.won) confetti();
        if (m.up) setTimeout(() => levelUp(m.lvl), m.won ? 1900 : 900);
      }, 1360);
      return r;
    };
  }

  // ========== النوافذ تطلع بحركة ==========
  const outFx = (el, rect) => {
    if (calm() || !rect || !rect.width) return;
    const g = el.cloneNode(true); g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    g.classList.add('ovout'); g.hidden = false; g.style.pointerEvents = 'none'; document.body.appendChild(g); setTimeout(() => g.remove(), 380);
  };
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'attributes' && m.target.classList && m.target.classList.contains('overlay') && m.target.hidden && m.oldValue === null) outFx(m.target, { width: 1 });
      if (m.type === 'childList') m.removedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('overlay') && !n.classList.contains('ovout') && !n.hidden) outFx(n, { width: 1 }); });
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: true, childList: true });

  // ========== الرئيسية: كروت الألعاب ==========
  function cards() {
    const gs = document.querySelectorAll('#allGames .game:not([data-rv])'); if (!gs.length) return;
    const io = 'IntersectionObserver' in window && !calm() ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' }) : null;
    gs.forEach((g, i) => { g.dataset.rv = 1; if (io) { g.classList.add('rv'); g.style.setProperty('--rd', (i % 4) * 60 + 'ms'); io.observe(g); } });
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calm()) return;
    const g = e.target.closest && e.target.closest('#allGames .game'); if (!g) return;
    const r = g.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    g.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg'); g.style.setProperty('--ry', (px * 12).toFixed(2) + 'deg'); g.style.setProperty('--gx', (px + .5) * 100 + '%'); g.style.setProperty('--gy', (py + .5) * 100 + '%'); g.classList.add('tilt');
  }, { passive: true });
  document.addEventListener('pointerout', e => { const g = e.target.closest && e.target.closest('#allGames .game'); if (g && !g.contains(e.relatedTarget)) { g.classList.remove('tilt'); g.style.removeProperty('--rx'); g.style.removeProperty('--ry'); } });
  setTimeout(cards, 300); setTimeout(cards, 1500);
  setTimeout(() => { lastPh = phNow(); }, 0);
})();
