// شكل القنبلة الجديد: فتيل يحترق حول الطاولة على قد الحرارة، شرارة تمشي عليه، القنبلة تتحرك صوب اللي عليه الدور وتحمر، والانفجار يومّض.
(() => {
  if (typeof renderBomb !== 'function') return;
  const $ = s => document.querySelector(s);
  const calm = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ensure() {
    const ring = $('#bmRing'); if (!ring || ring.querySelector('.bfx-fuse')) return ring;
    ring.insertAdjacentHTML('afterbegin', '<div class="bfx-floor"></div><svg class="bfx-fuse" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><ellipse class="rope" cx="50" cy="40" rx="47" ry="37"/><ellipse class="burn" cx="50" cy="40" rx="47" ry="37" pathLength="100" stroke-dasharray="0 100"/></svg><i class="bfx-spark"></i>');
    $('.bmw') && $('.bmw').classList.add('bfx');
    return ring;
  }
  let heat = 0;
  function fuse() {
    const ring = $('#bmRing'); if (!ring) return; const burn = ring.querySelector('.burn'), sp = ring.querySelector('.bfx-spark'); if (!burn) return;
    const g = S && S.g, live = g && g.sub === 'play' && S.phase === 'play';
    const k = live ? Math.min(1, (g.heat || 0) + (Date.now() - S.t0) / 28000) : 0; heat = k;
    const L = burn.__L || (burn.__L = burn.getTotalLength()); burn.removeAttribute('pathLength'); burn.setAttribute('stroke-dasharray', `${(k * L).toFixed(2)} ${L.toFixed(2)}`);
    const a = k * Math.PI * 2; sp.style.left = 50 + Math.cos(a) * 47 + '%'; sp.style.top = 50 + Math.sin(a) * 46.25 + '%'; sp.hidden = !live;
    ring.classList.toggle('hot', k > .75);
    if (live && !calm() && Math.random() < .45) { const e = document.createElement('i'); e.className = 'bfx-ember'; e.style.left = sp.style.left; e.style.top = sp.style.top; ring.appendChild(e); e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 36}px,${-8 - Math.random() * 26}px)`, opacity: 0 }], { duration: 500 }).onfinish = () => e.remove(); }
  }
  const r0 = renderBomb;
  window.renderBomb = function (body) {
    const r = r0.apply(this, arguments);
    try {
      const ring = ensure(), g = S.g, core = ring && ring.querySelector('.bmcore');
      if (core && g) { const ord = g.order, k = ord.indexOf(g.turn); if (k >= 0 && typeof bmSeatXY === 'function') { const [x, y] = bmSeatXY(k, ord.length); core.style.transform = `translate(${((x - 50) * .32).toFixed(1)}cqw,${((y - 50) * .32).toFixed(1)}cqh)`; } else core.style.transform = ''; }
      fuse();
    } catch (e) { console.error(e); }
    return r;
  };
  if (typeof bmTick === 'function') { const t0 = bmTick; window.bmTick = function () { t0.apply(this, arguments); try { fuse(); } catch {} }; if (window.BM) { clearInterval(BM.tickT); } }
  setInterval(() => { if (S && S.game === 'bomb' && $('#bmRing')) fuse(); }, 120);
  if (typeof bmEvent === 'function') {
    const e0 = bmEvent;
    window.bmEvent = function (ev) {
      const r = e0.apply(this, arguments);
      if (ev.k === 'boom' && !calm()) { const f = document.createElement('i'); f.className = 'bfx-flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 450); const ring = $('#bmRing'); if (ring) { const w = document.createElement('i'); w.className = 'bfx-wave'; const c = ring.querySelector('.bmcore'); w.style.transform = c ? c.style.transform : ''; ring.appendChild(w); setTimeout(() => w.remove(), 750); } }
      return r;
    };
  }
})();
