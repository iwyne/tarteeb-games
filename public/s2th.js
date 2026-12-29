// ثيمات أرلكينو (الموسم الثاني): المسرح s2a، الثوب s2b، الشاشة s2c، الخلطة s2d.
// تنفتح للكل أول ما يبدأ الموسم الثاني. الرئيسية يركّبها homeskin.js، والألوان والبطاقات في s2th.css.
(() => {
  const IDS = ['s2a', 's2b', 's2c', 's2d'], $ = s => document.querySelector(s), R = document.documentElement;
  const th = () => R.dataset.theme || '';
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,CR='#f3e7cd',calm=matchMedia("(prefers-reduced-motion:reduce)").matches;let x=null,ptr=[.5,.5];
  const DM = ['#c3272b', '#17110d', '#e0a12c', '#1f6f57'];
  const diamonds = (a, b, c, d, z) => { for (let j = Math.floor(b / z) - 1; j * z < d + z; j++) for (let i = Math.floor(a / z) - 1; i * z < c + z; i++) { const X = i * z + (j & 1 ? z / 2 : 0), Y = j * z; x.fillStyle = DM[((i * 3 + j * 5 + (j >> 1)) % 4 + 4) % 4]; x.beginPath(); x.moveTo(X, Y - z); x.lineTo(X + z / 2, Y); x.lineTo(X, Y + z); x.lineTo(X - z / 2, Y); x.fill(); x.strokeStyle = '#f0c14b66'; x.lineWidth = z * .05; x.stroke(); } };
  function arl(X, Y, s, t, o = {}) { // s = نصف عرض الراس. o: a شفافية، kind وجه طيب، jug كم كورة يلعب فيها
    const m = calm ? 0 : t, sw = Math.sin(m * 1.2) * .05, bl = Math.sin(m * .9) > .975 ? .1 : 1; x.save(); x.globalAlpha = o.a ?? 1; x.translate(X, Y); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; const hand = [];
    for (const q of [-1, 1]) { const hx = q * (2.05 + Math.sin(m * 2 + q) * .12), hy = 1.75 + Math.sin(m * 3.1 + q * 1.5) * .28; hand.push([hx, hy]); x.strokeStyle = q < 0 ? '#c3272b' : '#1f6f57'; x.lineWidth = .62; x.beginPath(); x.moveTo(q * 1.15, 2.1); x.quadraticCurveTo(q * 2.35, 3.5, hx, hy + .25); x.stroke(); x.strokeStyle = '#0003'; x.lineWidth = .2; x.beginPath(); x.moveTo(q * 1.15, 2.32); x.quadraticCurveTo(q * 2.35, 3.72, hx, hy + .45); x.stroke(); x.fillStyle = '#e0a12c'; x.beginPath(); x.ellipse(hx, hy + .3, .38, .16, 0, 0, TAU); x.fill(); x.fillStyle = CR; x.beginPath(); x.arc(hx, hy, .3, 0, TAU); x.fill(); x.lineWidth = .17; x.strokeStyle = CR; for (const a of [-.7, -.15, .4]) { x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + Math.sin(a) * .46, hy - Math.cos(a) * .46); x.stroke(); } }
    x.save(); x.beginPath(); x.moveTo(-1.25, 1.65); x.quadraticCurveTo(0, 1.2, 1.25, 1.65); x.quadraticCurveTo(1.05, 3.4, 1.45, 5.2); x.lineTo(-1.45, 5.2); x.quadraticCurveTo(-1.05, 3.4, -1.25, 1.65); x.clip(); diamonds(-1.6, 1, 1.6, 5.3, .56); x.fillStyle = '#0000003d'; x.fillRect(.15, 1, 2, 5); x.restore();
    for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI, u = -Math.cos(a); x.fillStyle = i & 1 ? '#d9c9a6' : CR; x.beginPath(); x.ellipse(u * 1.18, 1.38 + Math.sin(a) * .34, .26, .4, u * -.55, 0, TAU); x.fill(); }
    x.rotate(sw); for (const q of [-1, 1]) { x.fillStyle = q < 0 ? '#c3272b' : '#1f6f57'; x.beginPath(); x.moveTo(q * -.06, -.55); x.bezierCurveTo(q * .05, -2.3, q * 1.7, -2.5, q * (2.05 + sw), -1.02); x.bezierCurveTo(q * 1.6, -1.55, q * 1.15, -1.35, q * 1.0, -.38); x.fill(); x.fillStyle = '#0002'; x.beginPath(); x.moveTo(q * .3, -.5); x.bezierCurveTo(q * .5, -1.5, q * 1.6, -2, q * (2.05 + sw), -1.02); x.bezierCurveTo(q * 1.6, -1.55, q * 1.15, -1.35, q * 1.0, -.38); x.fill(); const bx = q * (2.08 + sw), by = -.86 + Math.sin(m * 2.4 + q) * .05; x.fillStyle = '#f0c14b'; x.beginPath(); x.arc(bx, by, .23, 0, TAU); x.fill(); x.fillStyle = '#6a4512'; x.fillRect(bx - .15, by + .03, .3, .05); x.fillStyle = '#fff6'; x.beginPath(); x.arc(bx - .08, by - .09, .06, 0, TAU); x.fill(); }
    x.fillStyle = CR; x.beginPath(); x.moveTo(-.95, -.35); x.bezierCurveTo(-1.02, .7, -.5, 1.42, 0, 1.46); x.bezierCurveTo(.5, 1.42, 1.02, .7, .95, -.35); x.fill(); x.save(); x.clip(); x.fillStyle = '#00000022'; x.fillRect(.12, -1, 2, 3); x.restore();
    x.fillStyle = '#17110d'; x.beginPath(); x.moveTo(-1.02, -.46); x.quadraticCurveTo(0, -.8, 1.02, -.46); x.bezierCurveTo(1.12, .3, .72, .52, .34, .36); x.quadraticCurveTo(.16, .3, .1, .62); x.lineTo(-.1, .62); x.quadraticCurveTo(-.16, .3, -.34, .36); x.bezierCurveTo(-.72, .52, -1.12, .3, -1.02, -.46); x.fill(); x.strokeStyle = '#f0c14b'; x.lineWidth = .05; x.stroke();
    const px = (ptr[0] - .5) * .14, py = (ptr[1] - .5) * .12; for (const q of [-1, 1]) { x.save(); x.translate(q * .48, -.06); x.rotate(q * (o.kind ? .1 : -.22)); x.fillStyle = '#fff6dc'; x.beginPath(); x.ellipse(0, 0, .29, .21 * bl, 0, 0, TAU); x.fill(); x.fillStyle = o.kind ? '#1f6f57' : '#a8160f'; x.beginPath(); x.arc(px, py * bl, .12 * Math.max(.3, bl), 0, TAU); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(px, py * bl, .055, 0, TAU); x.fill(); x.restore(); }
    x.fillStyle = '#c3272b'; x.beginPath(); x.moveTo(.5, .52); x.lineTo(.6, .7); x.lineTo(.5, .9); x.lineTo(.4, .7); x.fill(); x.strokeStyle = '#8f1512'; x.lineWidth = .085; x.beginPath(); x.moveTo(-.55, .82); x.quadraticCurveTo(0, 1.42, .55, .82); x.stroke(); x.lineWidth = .05; for (const q of [-1, 1]) { x.beginPath(); x.arc(q * .57, .8, .1, q < 0 ? 1.6 : -.6, q < 0 ? 4.6 : 1.6); x.stroke(); }
    x.save(); x.beginPath(); x.moveTo(-1.08, -.42); x.quadraticCurveTo(0, -.78, 1.08, -.42); x.lineTo(1.02, -.72); x.quadraticCurveTo(0, -1.1, -1.02, -.72); x.closePath(); x.fillStyle = '#f0c14b'; x.fill(); x.clip(); x.fillStyle = '#17110d'; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(i * .26, -.96 + i * i * .015); x.lineTo(i * .26 + .1, -.77 + i * i * .015); x.lineTo(i * .26, -.58 + i * i * .015); x.lineTo(i * .26 - .1, -.77 + i * i * .015); x.fill(); } x.restore(); x.rotate(-sw);
    for (let i = 0; i < (o.jug || 0); i++) { const u = (m * .42 + i / o.jug) % 1, a = Math.PI * (u < .75 ? u / .75 : 1), R = u < .75; const jx = R ? -Math.cos(a) * 2.05 : mix(2.05, -2.05, (u - .75) / .25), jy = R ? 1.5 - Math.sin(a) * 4.1 : 1.6 + Math.sin((u - .75) * 4 * Math.PI) * .5; x.fillStyle = '#0a0605'; x.beginPath(); x.arc(jx, jy, .4, 0, TAU); x.fill(); x.fillStyle = ['#c3272b', '#e0a12c', '#2a5bd7'][i % 3]; x.beginPath(); x.arc(jx, jy, .35, 0, TAU); x.fill(); x.fillStyle = '#17110d'; x.beginPath(); x.arc(jx, jy - .06, .1, 0, TAU); x.fill(); x.fillRect(jx - .045, jy - .04, .09, .22); }
    x.restore(); x.globalAlpha = 1;
  }

  // ===== الرسم: صغير ثم يتكبّر بكسلات =====
  const DPAL = ['#c3272b', '#1a0d10', '#e0a12c', '#1f6f57'];
  function scene(c, t) { // خلفية ثابتة، تنرسم مرة وحدة
    const W = c.width, H = c.height, g = c.getContext('2d');
    if (t === 's2b') { const z = W / 6; for (let j = -1; j * z < H + z; j++) for (let i = -1; i < 8; i++) { const X = i * z + (j & 1 ? z / 2 : 0), Y = j * z; g.fillStyle = ['#d8332f', '#fffaf0', '#1f7f5c', '#f0a51e', '#2b4fb8'][((i * 2 + j * 3) % 5 + 5) % 5]; g.strokeStyle = '#17110d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y - z); g.lineTo(X + z / 2, Y); g.lineTo(X, Y + z); g.lineTo(X - z / 2, Y); g.closePath(); g.fill(); g.stroke(); } return; }
    if (t === 's2c') { g.fillStyle = '#0c0f07'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8ff3e'; for (let j = 0; j < H; j += 2) for (let i = (j / 2) % 2; i < W; i += 4) { if (Math.hypot(i - W / 2, j - H * .45) < H * .55) g.fillRect(i, j, 1, 1); } return; }
    g.fillStyle = '#1a0d10'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(247,236,210,.09)'; for (const k of [.3, .7]) { g.beginPath(); g.moveTo(W * k - 4, 0); g.lineTo(W * k + 4, 0); g.lineTo(W / 2 + W * .22, H * .82); g.lineTo(W / 2 - W * .22, H * .82); g.fill(); }
    for (let j = 0; j < 8; j++) for (let i = -10; i < 10; i++) { const y0 = H * .78 + j * j * H * .004 + j * H * .01, y1 = H * .78 + (j + 1) * (j + 1) * H * .004 + (j + 1) * H * .01, a = W * .05 * (1 + j * .28), b = W * .05 * (1 + (j + 1) * .28); g.fillStyle = DPAL[((i + j * 2) % 4 + 4) % 4]; g.beginPath(); g.moveTo(W / 2 + i * a, y0); g.lineTo(W / 2 + (i + 1) * a, y0); g.lineTo(W / 2 + (i + 1) * b, y1); g.lineTo(W / 2 + i * b, y1); g.fill(); }
    const FO = ['#a81c2c', '#a81c2c', '#8f1625', '#6b0f1c', '#8f1625', '#a81c2c'];
    for (let j = 0; j < H; j++) { const w = Math.max(3, W * .15 + Math.cos(j / 30) * W * .04 - j * .03); for (let i = 0; i < w; i++) { g.fillStyle = i > w - 2 ? '#eaa92b' : FO[((i + Math.sin(j / 14) * 2 + 12) | 0) % 6]; g.fillRect(i, j, 1, 1); g.fillRect(W - 1 - i, j, 1, 1); } }
    for (let i = 0; i < W; i++) { const v = H * .07 + H * .035 * Math.abs(Math.sin(i / W * Math.PI * 5)); g.fillStyle = (i + 2) % 8 < 2 ? '#7d1220' : '#a81c2c'; g.fillRect(i, 0, 1, v); g.fillStyle = '#eaa92b'; g.fillRect(i, v - 2, 1, 3); }
  }
  function puppet(c, t, time) {
    const W = c.width, H = c.height, g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); x = g; arl(W / 2, H * .42, W * .172, time, {});
    const d = g.getImageData(0, 0, W, H), q = d.data;
    for (let i = 0; i < q.length; i += 4) {
      q[i + 3] = q[i + 3] > 120 ? 255 : 0;
      if (t === 's2c' && q[i + 3]) { const k = i / 4, px = k % W, py = k / W | 0, l = (q[i] * .4 + q[i + 1] * .5 + q[i + 2] * .1) / 255, on = l * 1.25 > ((px & 1) * 2 + (py & 1) * 3) % 4 / 4 + .12; q[i] = on ? 200 : 39; q[i + 1] = on ? 255 : 51; q[i + 2] = on ? 62 : 13; }
    }
    g.putImageData(d, 0, 0);
  }
  let live = [], timer = 0;
  const still = () => calm || R.classList.contains('lowfx');
  function animate() {
    clearInterval(timer); if (still()) return;
    timer = setInterval(() => { // 10 لقطات بالثانية، وبس وهي ظاهرة
      if (document.hidden) return; live = live.filter(l => l.c.isConnected); if (!live.length) return clearInterval(timer);
      for (const l of live) { const r = l.c.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) puppet(l.c, l.t, performance.now() / 1000); }
    }, 100);
  }
  function art(box, t) {
    const look = t === 's2d' ? 's2a' : t;
    const bg = document.createElement('canvas'), fg = document.createElement('canvas');
    bg.className = 's2-bg'; fg.className = 's2-fg'; bg.width = 130; bg.height = 150; fg.width = 96; fg.height = 120;
    box.append(bg, fg); scene(bg, look); puppet(fg, look, 1); live.push({ c: fg, t: look }); animate();
  }

  // homeskin.js يناديها عشان يبني الرئيسية
  window.s2HomeHTML = () => `<div class="s2-hero" aria-hidden="true"><h1>ترتيب</h1></div><div class="s2-body"><div data-slot="panel"></div><button type="button" class="s2-go" data-act="games">كل الألعاب</button><button type="button" class="s2-go s2-live" onclick="arlOpen()">أرلكينو حي</button></div>`;
  window.s2HomeMount = (root, t) => art(root.querySelector('.s2-hero'), t);

  // ===== أرلكينو حي: صفحة فوق الموقع، ما تطلعك منه =====
  window.arlOpen = () => {
    if ($('#arlOv')) return;
    const f = document.createElement('iframe'); f.id = 'arlOv'; f.src = 'arl/index.html'; f.title = 'أرلكينو حي';
    document.body.appendChild(f);
  };
  addEventListener('message', e => { const f = $('#arlOv'); if (f && e.origin === location.origin && e.data === 'arl-close') f.remove(); });
  function tile() {
    const g = $('.dk-sheet .dk-grid'); if (!g || $('#arlTile')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'arlTile'; b.className = 'dk-tile';
    b.innerHTML = '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l6 9-6 9-6-9z"/></svg><span>أرلكينو حي</span>';
    b.onclick = () => window.arlOpen(); g.appendChild(b);
  }

  // ===== اختيار الثيم =====
  const NAMES = [['s2a', 'المسرح', 'ستارة وأضواء وإعلانات معلقة'], ['s2b', 'الثوب', 'معينات ملونة مثل ثوبه'], ['s2c', 'الشاشة', 'أخضر بكسلات من بعد الاختراق'], ['s2d', 'الخلطة', 'مسرح وثوب مع بعض']];
  function pick(after) {
    if ($('#s2pick')) return;
    const ov = document.createElement('div'); ov.className = 'overlay s2pick'; ov.id = 's2pick';
    ov.innerHTML = `<div class="box"><h3>أرلكينو غيّر الديرة</h3><p>اختر ثيمك. تغيّره بأي وقت من الثيمات، والقديمة باقية.</p><div class="s2-opts">${NAMES.map(([id, n, d]) => `<button type="button" data-t="${id}" aria-pressed="${th() === id}"><span class="s2-prev"></span><b>${n}</b><small>${d}</small></button>`).join('')}</div><button type="button" class="s2-ok">تمام</button></div>`;
    document.body.appendChild(ov);
    ov.querySelectorAll('[data-t]').forEach(b => { art(b.querySelector('.s2-prev'), b.dataset.t); b.onclick = () => { setTheme(b.dataset.t); ov.querySelectorAll('[data-t]').forEach(o => o.setAttribute('aria-pressed', o === b)); }; });
    ov.querySelector('.s2-ok').onclick = () => { ov.remove(); if (after) after(); };
  }

  // ===== أول دخول بعد بداية الموسم: الثيم يتغيّر، وتطلع الخلطة، وبعدها باس الغوص =====
  const shown = e => e && !e.hidden && !e.classList.contains('out') && getComputedStyle(e).display !== 'none';
  const busy = () => window.__hk || (typeof S !== 'undefined' && S && S.code) || !shown($('#home')) || shown($('#splash')) || shown($('#wel'))
    || document.querySelector('.overlay:not([hidden]),#trOv,#dvOv,#arlOv,iframe[src^="hk/"]');
  let waiting = 0;
  window.s2Intro = () => {
    if (!window.S2ON || waiting || LS.get('tarteeb-s2intro')) return;
    let calmFor = 0;
    waiting = setInterval(() => {
      calmFor = document.hidden || busy() ? 0 : calmFor + 1; if (calmFor < 3) return; // هدوء 3 ثواني عشان ما نقطع أحد
      clearInterval(waiting); waiting = 0; LS.set('tarteeb-s2intro', '1'); LS.set('tarteeb-skinask', '1');
      window.NWAT = Date.now() + 15e3; if (!IDS.includes(th())) setTheme('s2a');
      pick(() => { window.NWAT = Date.now() + 15e3; loadGame('_dv').then(() => diveOpen({})).catch(() => {}); });
    }, 1000);
  };

  // ===== ترتيب معينات الثوب =====
  let qt = 0;
  function quilt() {
    const g = $('#allGames'); if (!g) return; const on = th() === 's2b' || th() === 's2d', cols = innerWidth < 700 ? 3 : 6;
    [...g.children].filter(e => e.offsetParent).forEach((e, i) => e.classList.toggle('s2off', on && (i % cols) % 2 === 1));
  }
  const later = () => { clearTimeout(qt); qt = setTimeout(quilt, 120); };

  const season = () => { if (window.S2ON) { R.classList.add('s2on'); tile(); window.s2Intro(); } };
  addEventListener('s2on', season);
  addEventListener('resize', later);
  document.addEventListener('DOMContentLoaded', () => {
    if (IDS.includes(th())) R.classList.add('s2on');
    season(); later(); setTimeout(() => window.S2ON && tile(), 1500);
    const g = $('#allGames'); if (g) new MutationObserver(later).observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style'] });
    new MutationObserver(later).observe(R, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
