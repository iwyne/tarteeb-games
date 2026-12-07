// أونو: ورق خاص مميز، دولاب الألوان، لحظة «أونو!»، ورق يطير، طاولات المتجر + شرح القنبلة الجديد
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $1 = s => document.querySelector(s);
  // ===== الطاولات =====
  window.unoTbl = () => { let t = ''; try { t = localStorage.getItem('tuno-tbl') || ''; } catch {} if (t) document.body.dataset.unot = t; else delete document.body.dataset.unot; };
  unoTbl();
  // ===== الورق الخاص =====
  if (typeof cardEl === 'function') { const c0 = cardEl; window.cardEl = function (c) { const el = c0.apply(this, arguments); try { if (c && c.color !== 'power' && !/^\d$/.test(c.v)) el.classList.add('sp2'); } catch {} return el; }; }
  // ===== دولاب الألوان: موجة لون على الطاولة =====
  const wave = (col, x, y) => { if (rm) return; const w = document.createElement('i'); w.className = 'u2wave'; w.style.background = col; w.style.left = x + 'px'; w.style.top = y + 'px'; document.body.appendChild(w); setTimeout(() => w.remove(), 900); };
  document.addEventListener('click', e => { const b = e.target.closest('#colorModal [data-c]'); if (b) wave(getComputedStyle(b).getPropertyValue('--b') || '#fff', e.clientX, e.clientY); }, true);
  // ===== متابعة الطاولة: أونو! و +2/+4 =====
  let last = {}, lastMe = -1, lastCode = '';
  const fly = (to, n) => {
    if (rm) return; const d = $1('#deck') || $1('#discard'); if (!d || !to) return;
    const a = d.getBoundingClientRect(), b = to.getBoundingClientRect();
    const big = document.createElement('div'); big.className = 'u2big'; big.textContent = '+' + n; big.style.left = b.left + b.width / 2 + 'px'; big.style.top = (b.top < 120 ? b.bottom + 10 : b.top - 70) + 'px'; document.body.appendChild(big); setTimeout(() => big.remove(), 1300);
    for (let i = 0; i < Math.min(n, 6); i++) setTimeout(() => { const f = document.createElement('i'); f.className = 'u2fly'; f.style.left = a.left + a.width / 2 - 22 + 'px'; f.style.top = a.top + a.height / 2 - 32 + 'px'; f.style.setProperty('--x', (b.left + b.width / 2 - a.left - a.width / 2 + (i * 8 - 16)) + 'px'); f.style.setProperty('--y', (b.top + b.height / 2 - a.top - a.height / 2) + 'px'); f.style.setProperty('--r', (i * 18 - 40) + 'deg'); document.body.appendChild(f); setTimeout(() => f.remove(), 650); }, i * 140);
  };
  const tick = () => {
    if (typeof S === 'undefined' || !S || !S.players || !(S.game === 'uno' || S.game === 'flip') || S.phase !== 'play') { last = {}; lastMe = -1; return; }
    if (S.code !== lastCode) { lastCode = S.code; last = {}; lastMe = -1; }
    S.players.forEach(p => {
      if (p.id === S.me) return; const seat = document.querySelector(`#opps .seat[data-id="${CSS.escape(p.id)}"]`); if (!seat) return;
      const was = last[p.id]; last[p.id] = p.n;
      if (was != null && p.n - was >= 2) fly(seat.querySelector('.avatar') || seat, p.n - was);
      let bub = seat.querySelector('.u2bub');
      if (p.n === 1) { if (!bub) { bub = document.createElement('div'); bub.className = 'u2bub'; bub.textContent = 'أونو!'; seat.appendChild(bub); } }
      else if (bub) bub.remove();
    });
    const me = S.hand ? S.hand.length : -1;
    if (lastMe >= 0 && me - lastMe >= 2) fly($1('#hand'), me - lastMe);
    lastMe = me;
  };
  setInterval(() => { try { tick(); } catch (e) {} }, 250);

  // ===== شرح القنبلة الجديد =====
  const P = [['ع', 'علي', '#e8362d', 50, 16], ['ب', 'بشرى', '#2a5bd7', 88, 50], ['خ', 'خالد', '#1fa35c', 50, 84], ['س', 'سارة', '#7b3fe4', 12, 50]];
  const T = ['القنبلة تلف بينكم، واللي معه القنبلة يطلع له مقطع حرفين', 'اكتب كلمة فيها المقطع وترمي القنبلة للي بعدك', 'القنبلة تنفجر بوقت عشوائي، واللي تنفجر بيده يخسر قلب', 'آخر واحد يبقى معه قلوب يفوز'];
  let tm = [];
  const close = () => { tm.forEach(x => { clearTimeout(x); clearInterval(x); }); tm = []; const o = $1('#bx2'); if (o) o.remove(); };
  const play = () => {
    tm.forEach(x => { clearTimeout(x); clearInterval(x); }); tm = [];
    const o = $1('#bx2'), ar = o.querySelector('.bx2-ar'); ar.querySelectorAll('.bx2-pl').forEach(e => e.remove());
    P.forEach((p, i) => ar.insertAdjacentHTML('beforeend', `<div class="bx2-pl" id="bxp${i}" style="right:${p[3]}%;top:${p[4]}%"><div class="bx2-cd" style="background:${p[2]}"><i>${p[0]}</i><b>${p[1]}</b></div><div class="bx2-hp">♥♥♥</div><div class="bx2-ty"></div></div>`));
    const bb = o.querySelector('.bx2-bb'), fb = o.querySelector('.bx2-fb i');
    const say = k => { o.querySelector('.bx2-n').textContent = k + 1; const t = o.querySelector('.bx2-tp'); t.textContent = T[k]; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; };
    const to = i => { ar.querySelectorAll('.bx2-pl').forEach(e => e.classList.remove('on')); $1('#bxp' + i).classList.add('on'); const p = P[i]; bb.style.transform = `translate(${((100 - p[3]) - 50) * 0.55 * ar.offsetWidth / 100}px,${(p[4] - 50) * 0.55 * ar.offsetHeight / 100}px) scale(.8)`; };
    const type = (i, w, cb) => { const el = $1('#bxp' + i + ' .bx2-ty'); el.textContent = ''; [...w].forEach((c, k) => tm.push(setTimeout(() => el.textContent += c, k * 180))); tm.push(setTimeout(cb, w.length * 180 + 400)); };
    const st = Date.now(); tm.push(setInterval(() => { fb.style.width = Math.max(0, 100 - (Date.now() - st) / 90) + '%'; }, 100));
    say(0); bb.textContent = 'ست'; bb.style.transform = ''; to(0);
    tm.push(setTimeout(() => { say(1); type(0, 'ستارة', () => { to(1); bb.textContent = 'بر'; type(1, 'برتقال', () => { to(2); bb.textContent = 'ما'; }); }); }, 1500));
    tm.push(setTimeout(() => { say(2); const b = o.querySelector('.bx2-boom'), r = $1('#bxp2').getBoundingClientRect(), a = ar.getBoundingClientRect(); b.style.left = (r.left - a.left + r.width / 2) + 'px'; b.style.top = (r.top - a.top + 30) + 'px'; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); $1('#bxp2 .bx2-hp').textContent = '♥♥♡'; $1('#bxp2').classList.add('dead'); bb.style.transform = 'scale(0)'; try { sfx('bang'); } catch {} }, 6600));
    tm.push(setTimeout(() => { say(3); bb.style.transform = ''; bb.textContent = '؟'; $1('#bxp2').classList.remove('dead'); to(0); }, 8600));
  };
  window.bombTut2 = function () {
    close();
    const o = document.createElement('div'); o.id = 'bx2'; o.className = 'bx2'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'شرح القنبلة');
    o.innerHTML = `<div class="bx2-box"><div class="bx2-top"><b>شرح القنبلة</b><button type="button" class="bx2-x" aria-label="سكّر">✕</button></div><div class="bx2-ar"><svg class="bx2-fz" viewBox="0 0 100 100" preserveAspectRatio="none"><ellipse cx="50" cy="50" rx="34" ry="34"/></svg><div class="bx2-bb">ست</div><div class="bx2-boom"></div></div><div class="bx2-fb"><i></i></div><div class="bx2-tk"><span class="bx2-n">1</span><p class="bx2-tp"></p><button type="button" class="bx2-rp">إعادة</button></div></div>`;
    document.body.appendChild(o);
    o.querySelector('.bx2-x').onclick = close; o.onclick = e => { if (e.target === o) close(); }; o.querySelector('.bx2-rp').onclick = play;
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    requestAnimationFrame(play);
  };
})();
