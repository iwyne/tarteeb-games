// ديكور الغرفة: ديكور صاحب الغرفة يطلع للكل باللوبي (rd بـ cs من السيرفر)
(() => {
  const TH = {
    diwan: { n: 'الديوانية', line: 'حيّاك بالديوانية', c: 0, d: 'فوانيس وسدو وجمر', col: ['#ffb02e', '#ffe6b0', '#ff7a1f'], a: '#ffb02e', o: '#2a120c' },
    barr: { n: 'ليلة البر', line: 'نورت الكشتة', c: 1500, d: 'نجوم وطعوس وشبّة نار', col: ['#ff8a3d', '#ffd29a', '#ffffff'], a: '#ff8a3d', o: '#1a0d05' },
    stad: { n: 'الملعب', line: 'نزل الملعب', c: 2000, d: 'كشافات وفلاشات وورق ملوّن', col: ['#e8ff4a', '#ffffff', '#1fa35c', '#e8362d'], a: '#e8ff4a', o: '#0a1a0e' },
    space: { n: 'الفضاء', line: 'هبط من المدار', c: 4000, d: 'نجوم طايرة وكواكب', col: ['#c77dff', '#4cc9f0', '#ffffff'], a: '#c77dff', o: '#12062a' }
  };
  window.RDTH = TH;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, LITE = RM || (navigator.hardwareConcurrency || 8) <= 4;
  const off = () => { try { return localStorage.getItem('tarteeb-rdoff') === '1'; } catch { return false; } };
  let cur = '', seen = null, seenCode = '', bg, cv, cx, dd, W = 0, H = 0, tm = 0, parts = [], run = false, lastS = null;
  const stars = Array.from({ length: LITE ? 110 : 220 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6 }));
  function el() {
    if (bg) return;
    bg = document.createElement('div'); bg.id = 'rdBg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<canvas></canvas><div class="rdd"></div>'; document.body.prepend(bg);
    cv = bg.querySelector('canvas'); cx = cv.getContext('2d'); dd = bg.querySelector('.rdd');
    const t = document.createElement('div'); t.id = 'rdToast'; document.body.appendChild(t);
    const w = document.createElement('div'); w.id = 'rdWipe'; document.body.appendChild(w);
    addEventListener('resize', rs);
  }
  function rs() { if (!cv) return; const r = Math.min(devicePixelRatio || 1, LITE ? 1 : 1.5); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
  function deco(k) {
    let h = '';
    if (k === 'diwan') { h += '<div class="rdsadu" style="top:0"></div><div class="rdsadu" style="bottom:0"></div>'; [6, 22, 78, 94].forEach((x, i) => h += `<div class="rdlant" style="left:${x}%;--h:${[30, 54, 46, 24][i]}px;animation-delay:${-i * .7}s"><i></i><b></b></div>`); }
    if (k === 'barr') h += '<svg class="rddune" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 170 Q180 90 380 160 T760 140 T1000 150 V300 H0Z" fill="#2a1a2e"/><path d="M0 220 Q240 150 520 215 T1000 200 V300 H0Z" fill="#1a0f1c"/></svg>';
    if (k === 'stad') h += '<div class="rdbeam a"></div><div class="rdbeam b"></div>';
    if (k === 'space') h += '<div class="rdplanet a"></div><div class="rdplanet b"></div>';
    dd.innerHTML = h;
  }
  function wipe(k) { const w = document.getElementById('rdWipe'); if (!w || RM) return; w.style.background = k ? TH[k].a : '#f3ead8'; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
  let want = '', wt = 0;
  function set(k) {
    if (k === want) return; want = k;
    el(); clearTimeout(wt); if (k) wipe(k);
    const go = () => {
      cur = k; parts = []; tm = 0;
      if (k) { document.body.dataset.rd = k; deco(k); rs(); const T = document.getElementById('rdToast'); T.style.setProperty('--rdT', TH[k].a); T.style.setProperty('--rdTo', TH[k].o); if (!run && !RM) { run = true; requestAnimationFrame(frame); } }
      else { delete document.body.dataset.rd; dd && (dd.innerHTML = ''); }
      btn();
    };
    RM || !k ? go() : (wt = setTimeout(go, 380));
  }
  let tt = 0;
  function toast(s) { const t = document.getElementById('rdToast'); if (!t) return; t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
  function joinFx(id, name) {
    const li = document.querySelector(`#plist li[data-id="${CSS.escape(id)}"]`); if (!li) return;
    li.classList.remove('rdin'); void li.offsetWidth; li.classList.add('rdin'); const r = document.createElement('span'); r.className = 'rdring'; li.appendChild(r); setTimeout(() => r.remove(), 1100);
    toast(TH[cur].line + ' يا ' + name);
    if (RM) return; const b = li.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + 50, col = TH[cur].col;
    for (let i = 0; i < (LITE ? 35 : 70); i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 6; parts.push({ b: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, c: col[i % col.length], s: 2 + Math.random() * 3 }); }
  }
  // تنادى من app.js مع كل رسم: S لو باللوبي، null لو برّا
  window.rdLobby = S => {
    lastS = S;
    if (!S) { set(''); seen = null; return; }
    const host = S.players.find(p => p.h); let k = (host && host.cs && host.cs.rd) || ''; if (!TH[k] || off()) k = '';
    set(k);
    const ids = S.players.map(p => p.id);
    if (seen && seenCode === S.code && k && cur === k) S.players.filter(p => !seen.includes(p.id) && p.id !== S.me).forEach(p => setTimeout(() => joinFx(p.id, p.name), 60));
    seen = ids; seenCode = S.code; btn();
  };
  function btn() {
    const row = document.querySelector('#lobby .lbar .row'); if (!row) return;
    let b = document.getElementById('rdBtn');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'rdBtn'; b.className = 'btn'; b.onclick = pick; row.insertBefore(b, document.getElementById('start')); }
    b.innerHTML = `<span class="rdsw"></span>${cur ? 'الديكور: ' + TH[cur].n : 'الديكور'}`;
  }
  const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: typeof DEV !== 'undefined' ? DEV : '', dtok: typeof DC !== 'undefined' && DC ? DC.tok : undefined }, o)) }).then(r => r.json()).catch(() => ({ err: 'صار خطأ بالاتصال' }));
  const say = m => (typeof window.toast === 'function' ? window.toast(m) : toast(m));
  async function pick() {
    const S = lastS; if (!S) return; const host = S.players.find(p => p.h), amHost = !!host && host.id === S.me && !S.spec;
    const u = amHost ? await post('/api/me', {}) : null; if (amHost && (!u || u.none)) return say('العب جولة أول عشان يصير عندك ديكور');
    const own = new Set([...(u && u.own) || [], 'rd:diwan']), eq = (u && u.eq && u.eq.rd) || '', hostK = (host && host.cs && host.cs.rd) || '';
    const card = (k, t) => { const id = k ? 'rd:' + k : '', o = !k || own.has(id), on = amHost ? eq === id : hostK === k;
      const st = !amHost ? (on ? 'شغّال الحين' : '') : on ? 'شغّال' : o ? 'اختره' : `${t.c} رصيد`;
      return `<button type="button" class="rdc${on ? ' on' : ''}" data-k="${k}" data-o="${o ? 1 : 0}"${amHost ? '' : ' disabled'}><span class="rdv v-${k || 'none'}"></span><b>${t.n}</b><small>${t.d}</small>${st ? `<span class="rdst">${st}</span>` : ''}</button>`; };
    const w = document.createElement('div'); w.id = 'rdPick';
    w.innerHTML = `<div class="rdbox" role="dialog" aria-label="ديكور الغرفة"><h3>ديكور الغرفة</h3><p>${amHost ? 'اختار ديكور غرفتك، والكل اللي داخلها يشوفه.' : `الديكور يختاره صاحب الغرفة${host ? ' (' + esc2(host.name) + ')' : ''}.`}</p>
      <div class="rdgrid">${Object.entries(TH).map(([k, t]) => card(k, t)).join('')}${card('', { n: 'بدون ديكور', d: 'الشكل العادي' })}</div>
      <div class="rdrow"><label><input type="checkbox" id="rdOff"${off() ? ' checked' : ''}> اخفي الديكور عندي</label>${amHost ? `<small>رصيدك ${(u.bal || 0)}</small>` : ''}<button type="button" class="rdx" id="rdClose">تمام</button></div></div>`;
    document.body.appendChild(w);
    const close = () => w.remove();
    w.onclick = e => { if (e.target === w) close(); };
    w.querySelector('#rdClose').onclick = close;
    w.querySelector('#rdOff').onchange = e => { try { localStorage.setItem('tarteeb-rdoff', e.target.checked ? '1' : '0'); } catch {} window.rdLobby(lastS); };
    w.querySelectorAll('.rdc:not([disabled])').forEach(b => b.onclick = async () => {
      const k = b.dataset.k, id = k ? 'rd:' + k : null;
      if (k && b.dataset.o !== '1') { if (!confirm(`تشتري ديكور «${TH[k].n}» بـ ${TH[k].c} رصيد؟`)) return; const r = await post('/api/buy', { id }); if (r.err) return say(r.err); try { sfx('coin'); } catch {} }
      const r = await post('/api/equip', { id, kind: 'rd' }); if (r.err) return say(r.err);
      if (off() && k) { try { localStorage.setItem('tarteeb-rdoff', '0'); } catch {} }
      close();
    });
  }
  const esc2 = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function frame() {
    if (!cur) { run = false; cx && cx.clearRect(0, 0, W, H); return; }
    requestAnimationFrame(frame); if (document.hidden) return; tm++;
    if (LITE && tm % 2) return; const sp = LITE ? 2 : 1;
    cx.clearRect(0, 0, W, H); const k = cur;
    if (k === 'diwan') {
      if (tm % (3 * sp) === 0) parts.push({ x: W * (.05 + Math.random() * .9), y: H + 10, vx: (Math.random() - .5) * .3, vy: -.4 - Math.random() * .6, l: 1, c: '#ffb02e', s: 1 + Math.random() * 2.5, em: 1 });
      if (tm % (6 * sp) === 0) parts.push({ x: W * Math.random(), y: H, vx: 0, vy: -.6, l: 1, sm: 1, s: 30 + Math.random() * 30 });
    }
    if (k === 'barr') {
      for (const s of stars) { if (s.y > .6) continue; const a = .4 + .6 * Math.abs(Math.sin(tm / 40 + s.p)); cx.fillStyle = `rgba(255,255,255,${a * .9})`; cx.fillRect(s.x * W, s.y * H, s.z * 2 + .5, s.z * 2 + .5); }
      if (tm % 260 === 10) parts.push({ x: W * (.3 + Math.random() * .6), y: H * .08, vx: -9, vy: 4, l: 1, shoot: 1 });
      const fx = W * .5, fy = H * .97, g = cx.createRadialGradient(fx, fy, 4, fx, fy, 220); g.addColorStop(0, 'rgba(255,140,60,.5)'); g.addColorStop(1, 'rgba(255,140,60,0)'); cx.fillStyle = g; cx.fillRect(0, H * .6, W, H * .4);
      for (let i = 0; i < 3 / sp; i++) parts.push({ x: fx + (Math.random() - .5) * 40, y: fy, vx: (Math.random() - .5) * .8, vy: -1.5 - Math.random() * 2.5, l: 1, c: Math.random() < .5 ? '#ff8a3d' : '#ffd29a', s: 1 + Math.random() * 2.5, em: 1 });
    }
    if (k === 'stad') {
      for (let i = 0; i < 4 / sp; i++) if (Math.random() < .5) { const x = Math.random() * W, y = H * (.04 + Math.random() * .22), g = cx.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(x - 14, y - 14, 28, 28); }
      if (tm % (5 * sp) === 0) parts.push({ x: Math.random() * W, y: -10, vx: Math.random() - .5, vy: 1 + Math.random() * 1.5, l: 1, cf: 1, c: ['#e8ff4a', '#fff', '#e8362d', '#2a5bd7'][tm % 4], s: 4, r: Math.random() * 6 });
    }
    if (k === 'space') for (const s of stars) { s.z -= .004 * sp; if (s.z <= .02) { s.z = 1; s.x = Math.random(); s.y = Math.random(); } const px = W / 2 + (s.x - .5) * W / s.z * .5, py = H / 2 + (s.y - .5) * H / s.z * .5, z = (1 - s.z) * 3; cx.fillStyle = `rgba(${200 + 55 * s.p / 6 | 0},220,255,${1 - s.z})`; cx.fillRect(px, py, z, z); }
    if (k === 'space' && tm % 180 === 5) parts.push({ x: W + 20, y: H * Math.random() * .5, vx: -7, vy: 3, l: 1, shoot: 1 });
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    parts = parts.filter(p => p.l > 0);
    for (const p of parts) {
      p.x += p.vx * sp; p.y += p.vy * sp;
      if (p.b) { p.vy += .12 * sp; p.l -= .018 * sp; cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); }
      else if (p.em) { p.l -= .006 * sp; cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x + Math.sin(p.y / 30) * 6, p.y, p.s, 0, 7); cx.fill(); }
      else if (p.sm) { p.l -= .004 * sp; p.s += .25 * sp; cx.globalAlpha = Math.max(0, p.l) * .06; cx.fillStyle = '#e6c79a'; cx.beginPath(); cx.arc(p.x + Math.sin(p.y / 60) * 20, p.y, p.s, 0, 7); cx.fill(); }
      else if (p.shoot) { p.l -= .02 * sp; cx.globalAlpha = Math.max(0, p.l); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 10, p.y - p.vy * 10); cx.stroke(); }
      else if (p.cf) { p.r += .1 * sp; if (p.y > H) p.l = 0; cx.globalAlpha = .85; cx.fillStyle = p.c; cx.save(); cx.translate(p.x + Math.sin(p.r) * 10, p.y); cx.rotate(p.r); cx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); cx.restore(); }
    }
    cx.globalAlpha = 1;
  }
})();
