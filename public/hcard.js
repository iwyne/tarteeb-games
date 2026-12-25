// بطاقة اللاعب الهولوقرام: تنفتح من كرت اللوبي والملف، وتنحفظ صورة، وتنشارك بالشات
(() => {
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NN = n => Number(n || 0).toLocaleString('en-US');
  const RN = ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'كوني'], CL = ['plain', 'blue', 'epic', 'gold', '', 'cosmic'];
  const ROLE = { founder: 'مؤسس', dev: 'مطوّر', design: 'مصمم', mod: 'مشرف', creator: 'صانع محتوى', art: 'رسّام', team: 'تيم ترتيب' };
  let raf = 0;
  function close() { const o = document.getElementById('hcOv'); if (!o) return; cancelAnimationFrame(raf); o.classList.remove('on'); setTimeout(() => o.remove(), 300); }
  function look(u) { // اللون: تيم ترتيب ← هولو وردي أزرق، وإلا حسب أندر غرض
    if (u.hct) return { cls: 'team', tier: 'تيم ترتيب' };
    const r = u.top ? u.top.r : 0; return { cls: CL[r], tier: RN[r] };
  }
  async function open(pid) {
    if (!pid) return;
    let u; try { u = await fetch('/api/u/' + encodeURIComponent(pid)).then(r => r.json()); } catch { u = null; }
    if (!u || u.err) return (window.toast ? toast('ما قدرنا نجيب البطاقة') : null);
    close();
    const L = look(u), tt = u.ctt || (window.TTNAME && u.tt ? TTNAME[u.tt] : '') || '', tags = [`مستوى ${u.lvl || 0}`];
    if (u.team) tags.push(ROLE[u.team.role] || 'تيم ترتيب'); if (u.nt) tags.push('بطل السهرة'); if (u.stm) tags.push('ستريمر');
    const pic = /^https:\/\/cdn\.discordapp\.com\//.test(u.a || '') ? `<img src="${E(u.a)}" alt="" onerror="this.remove()">` : '';
    const top = u.top, sn = top && top.r >= 4 && top.sn ? `#${String(top.sn).padStart(3, '0')} / ${top.r === 5 ? 25 : 100}` : '';
    const o = document.createElement('div'); o.id = 'hcOv';
    o.innerHTML = `<div class="hcin"><div class="hc-scene"><div class="hc-card ${L.cls}"><div class="hc-face"><div class="hc-bg"></div></div>
      <div class="hc-ct"><div class="hc-top"><span class="hc-tier">${L.tier}</span><span class="hc-sn">${sn}</span></div>
      <div class="hc-ava">${E([...String(u.n || '؟')][0] || '؟')}${pic}</div>
      <div class="hc-nm">${E(u.n)}</div><div class="hc-tt">${E(tt)}</div>
      <div class="hc-lv">${tags.slice(0, 3).map(t => `<span>${E(t)}</span>`).join('')}</div>
      <div class="hc-stats"><div><b>${NN(u.wins)}</b><small>فوز</small></div><div><b>${NN(u.games)}</b><small>جولة</small></div><div><b>${u.rank && u.rank.all ? '#' + u.rank.all : '-'}</b><small>الترتيب</small></div></div>
      <div class="hc-best${top ? '' : ' none'}"><i></i><div><b>${top ? E(top.t) : 'ما عنده غرض نادر للحين'}</b><small>${top ? RN[top.r] + (top.sn ? ' · نسخة ' + top.sn + (top.r === 5 ? ' من 25' : top.r === 4 ? ' من 100' : '') : '') : 'افتح صناديق الحظ'}</small></div></div>
      <div class="hc-foot">TARTEEB · ${new Date().getFullYear()}${u.un ? ' · @' + E(u.un) : ''}</div></div>
      <div class="hc-holo"></div><div class="hc-sparks"></div><div class="hc-glare"></div></div></div>
      <div class="hcb"><button type="button" class="y" data-h="save">احفظها صورة</button>${typeof S !== 'undefined' && S && window.send ? '<button type="button" data-h="share">شاركها بالشات</button>' : ''}<button type="button" data-h="prof">الملف كامل</button><button type="button" data-h="x">سكّر</button></div></div>`;
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
    const sc = o.querySelector('.hc-scene'), c = o.querySelector('.hc-card'); let user = 0, t = 0;
    const set = (px, py) => { c.style.setProperty('--ry', ((px - .5) * 30) + 'deg'); c.style.setProperty('--rx', ((.5 - py) * 30) + 'deg'); c.style.setProperty('--mx', (px * 100) + '%'); c.style.setProperty('--my', (py * 100) + '%'); };
    sc.addEventListener('pointermove', e => { const r = sc.getBoundingClientRect(); user = performance.now(); set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    const gy = e => { if (e.gamma == null || !document.getElementById('hcOv')) return; user = performance.now(); set(Math.max(0, Math.min(1, .5 + e.gamma / 60)), Math.max(0, Math.min(1, .5 + (e.beta - 45) / 60))); };
    addEventListener('deviceorientation', gy);
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function loop() { raf = requestAnimationFrame(loop); if (RM || (user && performance.now() - user < 2500)) return; t += .012; set(.5 + Math.sin(t) * .35, .5 + Math.cos(t * .8) * .3); })();
    o.onclick = e => { if (e.target === o) close(); };
    o.querySelector('[data-h="x"]').onclick = close;
    o.querySelector('[data-h="prof"]').onclick = () => { close(); window.openProfile && openProfile(pid); };
    o.querySelector('[data-h="save"]').onclick = () => save(u, L);
    const sh = o.querySelector('[data-h="share"]'); if (sh) sh.onclick = () => { send({ t: 'chat', text: `[بطاقة:${u.pid}]` }); close(); };
  }
  // الصورة: نرسمها على كانفس 900×1290
  async function save(u, L) {
    try { await document.fonts.load("800 60px 'Baloo Bhaijaan 2'"); } catch {}
    const W = 900, H = 1290, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const C = { team: ['#d93fa8', '#8a52f0', '#2b9fe6', '#ff6ec7'], '': ['#7a0000', '#0b0610', '#14081a', '#ff2d2d'], gold: ['#5a3a00', '#0b0610', '#14081a', '#ffc928'], epic: ['#2a0a5a', '#0b0610', '#14081a', '#a24bff'], blue: ['#0a2a5a', '#0b0610', '#14081a', '#2a8fff'], plain: ['#22222c', '#0b0610', '#14081a', '#8a8a99'] }[L.cls] || ['#22222c', '#0b0610', '#14081a', '#8a8a99'];
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, C[0]); g.addColorStop(.5, C[1]); g.addColorStop(1, C[2]); rr(0, 0, W, H, 60); x.fillStyle = g; x.fill();
    g = x.createRadialGradient(W / 2, 360, 20, W / 2, 360, 520); g.addColorStop(0, C[3] + '99'); g.addColorStop(1, C[3] + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createLinearGradient(0, 0, W, H); ['#ff3d3d', '#ffe14a', '#3ef07a', '#22d3ee', '#7a5cff', '#ff4fd8'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c)); x.globalAlpha = .12; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    rr(6, 6, W - 12, H - 12, 56); x.lineWidth = 8; x.strokeStyle = C[3]; x.stroke();
    x.textAlign = 'center'; x.direction = 'rtl'; x.fillStyle = '#fff';
    x.font = "800 34px Tajawal"; x.fillStyle = C[3]; x.fillText(L.tier, W / 2, 90);
    x.beginPath(); x.arc(W / 2, 330, 160, 0, 7); g = x.createLinearGradient(0, 170, 0, 490); g.addColorStop(0, C[3]); g.addColorStop(1, C[0]); x.fillStyle = g; x.fill(); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#fff'; x.font = "800 150px 'Baloo Bhaijaan 2', Tajawal"; x.textBaseline = 'middle'; x.fillText([...String(u.n || '؟')][0] || '؟', W / 2, 340); x.textBaseline = 'alphabetic';
    x.shadowColor = C[3]; x.shadowBlur = 30; x.font = "800 110px 'Baloo Bhaijaan 2', Tajawal"; x.fillText(u.n, W / 2, 640); x.shadowBlur = 0;
    const tt = u.ctt || (window.TTNAME && u.tt ? TTNAME[u.tt] : '') || ''; if (tt) { x.font = "800 40px Tajawal"; x.fillStyle = '#ffe9a0'; x.fillText(tt, W / 2, 705); }
    const st = [[NN(u.wins), 'فوز'], [NN(u.games), 'جولة'], [u.rank && u.rank.all ? '#' + u.rank.all : '-', 'الترتيب']];
    st.forEach((s, i) => { const X = W - 90 - i * 250 - 220; rr(X, 770, 220, 150, 28); x.fillStyle = '#00000077'; x.fill(); x.fillStyle = '#fff'; x.font = "800 58px 'Baloo Bhaijaan 2', Tajawal"; x.fillText(s[0], X + 110, 855); x.font = "700 30px Tajawal"; x.globalAlpha = .8; x.fillText(s[1], X + 110, 900); x.globalAlpha = 1; });
    rr(90, 960, W - 180, 150, 28); x.fillStyle = '#00000088'; x.fill(); x.lineWidth = 4; x.strokeStyle = C[3]; x.stroke();
    x.fillStyle = '#fff'; x.font = "800 44px Tajawal"; x.fillText(u.top ? u.top.t : 'ما عنده غرض نادر للحين', W / 2, 1030);
    if (u.top) { x.font = "700 32px Tajawal"; x.fillStyle = C[3]; x.fillText(RN[u.top.r] + (u.top.sn ? ' · نسخة ' + u.top.sn : ''), W / 2, 1080); }
    x.globalAlpha = .6; x.fillStyle = '#fff'; x.font = "700 28px Tajawal"; x.fillText('TARTEEB · ' + new Date().getFullYear() + (u.un ? ' · @' + u.un : ''), W / 2, 1200); x.globalAlpha = 1;
    const a = document.createElement('a'); a.download = `tarteeb-${u.un || u.pid}.png`; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  }
  window.hcOpen = open;
  // بالشات: [بطاقة:pid] تصير زر صغير يفتح البطاقة
  window.hcChat = (text, name) => { const m = /^\[بطاقة:([\w-]{4,24})\]$/.exec(String(text || '').trim()); return m ? `<button type="button" class="hccard" data-hcp="${m[1]}"><i></i>بطاقة ${E(name || '')}</button>` : null; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hcp]'); if (!b) return; e.preventDefault(); open(b.dataset.hcp); });
})();
