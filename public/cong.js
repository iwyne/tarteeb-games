// الرسالة الجانبية: Lavi جابت الدرجة اللي ترضيها بالقدرات + زر «مبروك» بتأثيرات وعداد.
(() => {
  const DK = 'tarteeb-cdev', MK = 'tarteeb-cong-min', EM = 'tarteeb-enmute';
  const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  let dev = ls.get(DK); if (!dev || !/^[a-z0-9]{8,40}$/.test(dev)) { dev = Array.from(crypto.getRandomValues(new Uint8Array(14)), b => (b % 36).toString(36)).join(''); ls.set(DK, dev); }
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let people = 0, total = 0, mine = 0, pend = 0, st = null;
  const box = document.createElement('aside'); box.id = 'cgBox'; box.setAttribute('aria-label', 'رسالة');
  box.innerHTML = '<button id="cgMin" type="button" aria-label="تصغير">&minus;</button><span class="cgTag">رسالة</span><h3><span>Lavi</span> جابت الدرجة اللي ترضيها</h3><p>باختبار القدرات</p><button id="cgBtn" type="button">مبروك</button><div class="cgSt"><div><b id="cgP">0</b><small>شخص بارك</small></div><div><b id="cgT">0</b><small>مرة</small></div></div>';
  const tab = document.createElement('button'); tab.id = 'cgTab'; tab.type = 'button'; tab.textContent = 'مبروك لـ Lavi';
  const cv = document.createElement('canvas'); cv.id = 'cgFx'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(box, tab, cv);
  const $ = s => box.querySelector(s), setMin = m => { box.classList.toggle('min', m); tab.hidden = !m; ls.set(MK, m ? '1' : '0'); };
  setMin(ls.get(MK) === '1');
  $('#cgMin').onclick = () => setMin(true); tab.onclick = () => setMin(false);
  const home = document.getElementById('home'), vis = () => { const on = !home || !home.hidden; box.style.visibility = on ? '' : 'hidden'; tab.style.visibility = on ? '' : 'hidden'; };
  if (home) new MutationObserver(vis).observe(home, { attributes: true, attributeFilter: ['hidden'] }); vis();
  const show = (el, v, bump) => { const t = String(v); if (el.textContent !== t) { el.textContent = t; if (bump) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } } };
  const draw = bump => { show($('#cgP'), people, bump); show($('#cgT'), total, bump); };
  const apply = o => { if (!o) return; people = Math.max(people, o.people | 0); total = Math.max(total, o.total | 0); mine = Math.max(mine, o.mine | 0); draw(); };
  const load = () => fetch('/api/cong?dev=' + dev).then(r => r.json()).then(apply).catch(() => {});
  load(); setInterval(() => { if (!document.hidden && !pend) load(); }, 25000);
  const flush = () => { const n = pend; pend = 0; st = null; if (!n) return; fetch('/api/cong', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev, n }) }).then(r => r.json()).then(apply).catch(() => {}); };
  addEventListener('pagehide', () => { if (pend) try { navigator.sendBeacon('/api/cong', new Blob([JSON.stringify({ dev, n: pend })], { type: 'application/json' })); } catch {} });
  // ===== الصوت =====
  let AC = null; const chime = big => {
    if (ls.get(EM) === '1') return; try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const c = AC, t0 = c.currentTime + .01; if (c.state === 'suspended') c.resume();
      (big ? [523, 659, 784, 1047, 1319, 1568] : [784, 1047, 1319]).forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + i * .07); g.gain.linearRampToValueAtTime(.16, t0 + i * .07 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + i * .07 + .55); o.connect(g).connect(c.destination); o.start(t0 + i * .07); o.stop(t0 + i * .07 + .6); });
      const b = c.createBuffer(1, c.sampleRate * .35, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 3000; g.gain.value = big ? .35 : .2; s.connect(f).connect(g).connect(c.destination); s.start(t0);
    } catch {}
  };
  // ===== التأثيرات =====
  const COL = ['#ffc928', '#ffe27a', '#ffffff', '#7048e8', '#b59cff', '#e8362d', '#2a5bd7', '#1fa35c'];
  let P = [], raf = 0, ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const burst = (x, y, n, power) => {
    n = RM ? Math.min(n, 24) : n;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (.35 + Math.random()) * power; P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * .45, g: .22 + Math.random() * .12, w: 5 + Math.random() * 7, h: 3 + Math.random() * 5, r: Math.random() * 6.283, vr: (Math.random() - .5) * .5, c: COL[i % COL.length], life: 1, d: .008 + Math.random() * .008, k: Math.random() < .3 ? 1 : 0 }); }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    P = P.filter(p => p.life > 0 && p.y < H + 40);
    for (const p of P) { p.vx *= .985; p.vy = p.vy * .985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.d; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; if (p.k) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1); ctx.restore(); }
    raf = P.length ? requestAnimationFrame(tick) : 0; if (!raf) ctx.clearRect(0, 0, W, H);
  };
  const el = (cls, css, txt) => { const d = document.createElement('div'); d.className = cls; if (css) d.style.cssText = css; if (txt) d.innerHTML = txt; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); return d; };
  const boom = (x, y, big) => {
    burst(x, y, big ? 170 : 90, big ? 15 : 11);
    el('cgRing', `left:${x}px;top:${y}px`); if (big) setTimeout(() => el('cgRing', `left:${x}px;top:${y}px;border-color:#b59cff`), 120);
    if (!RM) { el('cgFlash'); }
    el('cgBig', '', 'مبروك<small>' + (big ? 'يا Lavi، ما شاء الله عليك' : 'يا Lavi') + '</small>');
    if (big) [.15, .3, .45].forEach(t => setTimeout(() => burst(W * (.2 + Math.random() * .6), H * (.18 + Math.random() * .3), 80, 12), t * 1000));
    chime(big); try { navigator.vibrate && navigator.vibrate(big ? [30, 40, 60] : 25); } catch {}
  };
  // ===== الزر =====
  const btn = $('#cgBtn'); let lastT = 0;
  btn.addEventListener('click', () => {
    const now = Date.now(); if (now - lastT < 120) return; lastT = now;
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!mine) people++; mine++; total++; draw(true); pend++; clearTimeout(st); st = setTimeout(flush, 700); if (pend >= 15) flush();
    btn.classList.add('p'); setTimeout(() => btn.classList.remove('p'), 120);
    boom(x, y, mine % 10 === 0);
  });
    // ===== أول زيارة v2: رسالة كبيرة بالنص مع حماس =====
  try {
    if (!ls.get('tarteeb-cong-seen')) {
      const ov = document.createElement('div'); ov.id = 'cgIntro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      const words = 'لحظة واحدة!'.split(' ');
      ov.innerHTML = '<div class="cgIn"><div class="cgRays"></div><div class="cgTop">' + words.map((w, i) => '<span style="animation-delay:' + (i * .18) + 's">' + w + '</span>').join(' ') + '</div>'
        + '<h2 class="cgH"><span>Lavi</span> حابة تعرفون</h2>'
        + '<p class="cgP">درجتها باختبار القدرات <b>ترضيها</b>!<br>يلا، بارك لها وخلها تحس بالفرحة</p>'
        + '<button class="cgGo" type="button">أبارك لـ Lavi</button></div>';
      document.body.appendChild(ov);
      const done = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 450); ls.set('tarteeb-cong-seen', '1'); box.classList.remove('cgNudge'); };
      ov.querySelector('.cgGo').onclick = () => { done(); setMin(false); box.classList.add('cgNudge'); setTimeout(() => box.classList.remove('cgNudge'), 4000); try { btn.scrollIntoView({ block: 'nearest' }); } catch {} };
      ov.onclick = e => { if (e.target === ov) done(); };
      setTimeout(() => { if (document.getElementById('cgIntro')) { setMin(false); } }, 600);
    }
  } catch {}
})();
