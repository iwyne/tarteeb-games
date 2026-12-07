// فريق ترتيب: المؤسس بالنص مثل الشمس والباقي يدورون حوله بمدارين (ثري دي).
// تضغط أي أحد: الشاشة الكبيرة تطلع من صورته دائرة تكبر لين تعبي الشاشة (اسمه ضخم وصورته كبيرة وتتبدل كل 5 ثواني)،
// و«رجوع للمدار» تصغّرها لين ترجع لصورته بمكانه.
(() => {
  const TEAM = [
    { n: 'حميد', img: 'team/m6.webp', c: '#2a5bd7', d: 'المؤسس' },
    { n: 'علي', img: 'team/m7.webp', c: '#2fbf6a', acc: ['wyne'], d: 'المطوّر' },
    { n: 'بشرى', img: 'team/m1.webp', c: '#ff4fa3', acc: ['bushra22'], d: 'المشرف' },
    { n: 'مازن', img: 'team/m2.webp', c: '#e8362d' },
    { n: 'اشجان', img: 'team/m12.webp', c: '#b9a8ff' },
    { n: 'أفراح', img: 'team/m3.webp', c: '#a66bff' },
    { n: 'سلمان', img: 'team/m4.webp', c: '#ff8a1f' },
    { n: 'ايزن', img: 'team/m5.webp', c: '#19c3d6' },
    { n: 'هدهد', img: 'team/m8.webp', c: '#e0524a' },
    { n: 'لافي', img: 'team/m9.webp', c: '#ff8fc0' },
    { n: 'دانية', img: 'team/m10.webp', c: '#7fa6ff' },
    { n: 'بانا', img: 'team/m11.webp', c: '#d99a6c' }
  ];
  const root = document.getElementById('ttTeam'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const roleOf = m => m.rl || m.d || 'تيم ترتيب';

  function draw() {
    const [f, ...rest] = TEAM, inner = rest.slice(0, 4), outer = rest.slice(4), s = innerWidth < 500 ? .4 : innerWidth < 760 ? .62 : 1;
    const pl = (L, R, ring) => L.map((m, i) => `<div class="to-pl" style="--a:${i * 360 / L.length}deg;--r:${R}px;--c:${m.c}"><div class="to-pin ${ring}"><button type="button" class="to-bd" data-i="${TEAM.indexOf(m)}" aria-label="${esc(m.n)}"><span class="to-av"><img src="${m.img}" alt="" loading="lazy" draggable="false"></span><b>${esc(m.n)}</b></button></div></div>`).join('');
    root.innerHTML = `<div class="to"><i class="to-stars"></i><div class="to-head"><span class="tt-tag">TRTB TEAM</span><h2>فريق ترتيب</h2><p>الناس اللي ورا كل لعبة هنا. اضغط على أي واحد</p></div>
      <div class="to-sys"><div class="to-ring r1" style="width:${440 * s}px;height:${440 * s}px">${pl(inner, 220 * s, 'p1')}</div><div class="to-ring r2" style="width:${760 * s}px;height:${760 * s}px">${pl(outer, 380 * s, 'p2')}</div>
      <button type="button" class="to-sun to-bd" data-i="0" aria-label="${esc(f.n)}"><span class="to-av"><img src="${f.img}" alt="" draggable="false"></span><b>${esc(f.n)}</b><small>${esc(roleOf(f))}</small></button></div></div>`;
  }
  draw();
  let rz = 0; addEventListener('resize', () => { if (document.querySelector('.to-cast')) return; clearTimeout(rz); rz = setTimeout(() => { draw(); live(); }, 200); });

  // ===== الشاشة الكبيرة =====
  function cast(host, start, back) {
    let k = 0, tm;
    host.innerHTML = `<div class="cs"><div class="cs-img"></div><div class="cs-glow"></div><div class="cs-big" aria-hidden="true"></div><div class="cs-num"></div><div class="cs-tx"></div>
      <button type="button" class="cs-back">‹ رجوع للمدار</button><div class="cs-strip">${TEAM.map((m, i) => `<button type="button" style="--c:${m.c}" data-i="${i}" aria-label="${esc(m.n)}"><img src="${m.img}" alt=""><i></i></button>`).join('')}</div></div>`;
    const cs = host.querySelector('.cs');
    function show(i) {
      k = (i + TEAM.length) % TEAM.length; const m = TEAM[k]; cs.style.setProperty('--c', m.c);
      cs.querySelector('.cs-img').innerHTML = `<img src="${m.img}" alt="${esc(m.n)}">`;
      const big = cs.querySelector('.cs-big'); big.textContent = m.n; big.style.animation = 'none'; void big.offsetWidth; big.style.animation = '';
      cs.querySelector('.cs-num').innerHTML = `<b>${String(k + 1).padStart(2, '0')}</b> / ${TEAM.length}`;
      cs.querySelector('.cs-tx').innerHTML = `<span class="k">TRTB TEAM</span><h2><span>${esc(m.n)}</span></h2><span class="role"><i></i>${esc(roleOf(m))}</span>`;
      cs.querySelectorAll('.cs-strip button').forEach((b, j) => { b.classList.remove('on'); if (j === k) { void b.offsetWidth; b.classList.add('on'); } });
      clearTimeout(tm); if (!reduce) tm = setTimeout(() => show(k + 1), 5000);
    }
    cs.querySelectorAll('.cs-strip button').forEach(b => b.onclick = () => show(+b.dataset.i));
    cs.querySelector('.cs-back').onclick = () => { clearTimeout(tm); back(k); };
    show(start);
    return () => clearTimeout(tm);
  }
  let ov = null, stopCast = () => {};
  function open(i, btn) {
    if (ov) return;
    const to = root.querySelector('.to'), av = btn.querySelector('.to-av').getBoundingClientRect();
    const x = av.left + av.width / 2, y = av.top + av.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    to.classList.add('pause');
    ov = document.createElement('div'); ov.className = 'to-cast'; document.body.appendChild(ov);
    document.documentElement.classList.add('tt-lock');
    stopCast = cast(ov, i, close);
    try { sfx('whoosh'); } catch {}
    if (!reduce) ov.animate([{ clipPath: `circle(${av.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 750, easing: 'cubic-bezier(.7,0,.3,1)' });
    ov.querySelector('.cs-back').focus({ preventScroll: true });
  }
  function close(k) {
    if (!ov) return; stopCast();
    const o = ov; ov = null;
    const el = root.querySelector(`.to-bd[data-i="${k}"]`), to = root.querySelector('.to');
    const fin = () => { o.remove(); to.classList.remove('pause'); document.documentElement.classList.remove('tt-lock'); if (el) { el.classList.add('land'); setTimeout(() => el.classList.remove('land'), 650); } };
    if (reduce || !el) return fin();
    const a = el.querySelector('.to-av').getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    o.animate([{ clipPath: `circle(${R}px at ${x}px ${y}px)` }, { clipPath: `circle(${a.width / 2}px at ${x}px ${y}px)` }], { duration: 650, easing: 'cubic-bezier(.6,0,.3,1)' }).onfinish = fin;
  }
  root.addEventListener('pointermove', e => { const r = root.getBoundingClientRect(); root.style.setProperty('--mx', e.clientX - r.left + 'px'); root.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
  root.addEventListener('pointerenter', () => { root.classList.add('hit'); setTimeout(() => root.classList.remove('hit'), 900); });
  root.addEventListener('click', e => { const b = e.target.closest('.to-bd'); if (b) open(+b.dataset.i, b); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ov) { const n = ov.querySelector('.cs-strip .on'); close(n ? +n.dataset.i : 0); } });

  // الأدوار وأعضاء التيم بالموقع (اسم الحساب ممكن يختلف عن اسم اللوحة: علي = WYNE، بشرى = Bushra22)
  let DATA = null;
  function live() {
    if (!DATA) return; const d = DATA, L = (d.list || []), R = {};
    L.forEach(x => { R[String(x.n).trim().toLowerCase()] = d.roles[x.role] || ''; });
    TEAM.forEach(m => { m.rl = [m.n, ...(m.acc || [])].map(k => R[k.toLowerCase()]).find(Boolean) || ''; });
    const sun = root.querySelector('.to-sun small'); if (sun) sun.textContent = roleOf(TEAM[0]);
    if (!L.length || root.querySelector('.tt-live')) return;
    const box = document.createElement('div'); box.className = 'tt-live';
    const RC = { founder: '#f5b83d', dev: '#7b5cff', mod: '#2fbf6a', creator: '#ff5c8a', design: '#22d3ee', art: '#ff8a3d' };
    box.innerHTML = `<h4>بالموقع الحين <span>${L.length}</span></h4><div class="ttl-grid">${L.map(x => { const c = RC[x.role] || '#9aa0b4'; return `<button type="button" data-pid="${x.pid}" style="--rc:${c}">${x.a ? `<img src="${esc(x.a)}" alt="">` : `<i>${esc([...String(x.n).trim()][0] || '؟')}</i>`}<span><b>${esc(x.n)}</b><small>${esc(d.roles[x.role] || '')}</small></span></button>`; }).join('')}</div>`;
    root.appendChild(box);
    box.addEventListener('click', e => { const b = e.target.closest('[data-pid]'); if (b && typeof openProfile === 'function') openProfile(b.dataset.pid); });
  }
  fetch('/api/team').then(r => r.json()).then(d => { DATA = d; live(); }).catch(() => {});
})();
