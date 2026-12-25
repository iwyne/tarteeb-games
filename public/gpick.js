// تغيير اللعبة باللوبي: الرف (المضيف يختار على طول)، العجلة (السيرفر يختار والكل يشوفها تلف)، والتصويت (١٠ ثواني للكل).
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const calm = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beep = k => { try { sfx(k); } catch {} };
  const UNO = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#16130f" stroke-width="4"><rect x="14" y="22" width="40" height="58" rx="8" fill="#ffc928" transform="rotate(-16 34 51)"/><rect x="32" y="18" width="40" height="58" rx="8" fill="#2a5bd7"/><rect x="50" y="22" width="40" height="58" rx="8" fill="#1fa35c" transform="rotate(16 70 51)"/></g></svg>';
  const CAT = [['الكل', null], ['كروت وألواح', ['uno', 'flip', 'baloot', 'jackaroo', 'ludo', 'chess', 'bingo', 'deal', 'rich', 'liars', 'auction']], ['كلمات وأسئلة', ['codes', 'hive', 'jwb', 'feud', 'flags', 'phone', 'fib', 'typing', 'emo', 'wrd', 'qfl', 'bwb', 'elim', 'tartayb', 'outside', 'rxg']], ['للشلة', ['heist', 'mafia', 'sus', 'mimic', 'bomb', 'chairs', 'art', 'draw', 'haunt']], ['ثري دي', ['zombie', 'hide', 'cars', 'brawl', 'boxing', 'redlight']]];
  const info = k => { const a = document.querySelector(`#allGames .game[data-game="${k}"]`), lg = a && a.querySelector('svg.logo'); return { k, n: (typeof GNAME !== 'undefined' && GNAME[k]) || k, t: (typeof GINFO !== 'undefined' && GINFO[k]) || '', c: (typeof LBCOL !== 'undefined' && LBCOL[k]) || '#6b5cff', svg: lg ? lg.outerHTML.replace(' class="logo"', '') : UNO }; };
  const all = () => [...document.querySelectorAll('#allGames .game[data-game]')].map(a => a.dataset.game).filter((k, i, A) => A.indexOf(k) === i);
  const fits = k => { try { return !S || !META || !META[k] || !META[k].max || S.players.length <= META[k].max; } catch { return true; } };
  let ov = null;
  const close = () => { if (ov) { const o = ov; ov = null; o.classList.add('out'); setTimeout(() => o.remove(), 260); } };
  const open = html => { close(); const o = document.createElement('div'); o.className = 'gp-ov'; o.innerHTML = html; document.body.appendChild(o); ov = o; return o; };

  // ===== الرف =====
  function shelf() {
    let cur = S.game, cat = 0, mode = 'pick', picked = new Set();
    const o = open(`<div class="gp-scrim"></div><div class="gp-sh" role="dialog" aria-label="غيّر اللعبة"><i class="gp-grab"></i>
      <div class="gp-h"><h2>غيّر اللعبة</h2><div class="gp-modes"><button type="button" data-m="pick" class="on">أختار</button><button type="button" data-m="wheel">لفّ العجلة</button><button type="button" data-m="vote">خلهم يصوّتون</button></div><button type="button" class="gp-x" aria-label="سكّر">✕</button></div>
      <div class="gp-cats">${CAT.map((c, i) => `<button type="button" data-c="${i}" class="${i ? '' : 'on'}">${c[0]}</button>`).join('')}</div>
      <div class="gp-hero"></div><div class="gp-row"></div></div>`);
    const hero = o.querySelector('.gp-hero'), row = o.querySelector('.gp-row');
    o.querySelector('.gp-scrim').onclick = close; o.querySelector('.gp-x').onclick = close;
    function heroDraw() {
      if (mode === 'pick') { const g = info(cur); hero.style.setProperty('--c', g.c); hero.innerHTML = `<span class="ic">${g.svg}</span><div><b>${esc(g.n)}</b><small>${esc(g.t)}</small></div><button type="button" class="btn yellow" data-go>${cur === S.game ? 'هذي اللعبة الحالية' : 'نغيّرها'}</button>`; hero.querySelector('[data-go]').disabled = cur === S.game; hero.querySelector('[data-go]').onclick = () => { send({ t: 'setgame', game: cur }); close(); }; }
      else { const L = [...picked]; const mx = mode === 'vote' ? 3 : 12; hero.style.setProperty('--c', mode === 'vote' ? '#2bb3a3' : '#e8b44a'); hero.innerHTML = `<div class="gp-pk">${L.length ? L.map(k => `<span class="ic" title="${esc(info(k).n)}">${info(k).svg}</span>`).join('') : '<em>اختار من تحت</em>'}</div><div><b>${mode === 'vote' ? 'تصويت' : 'العجلة'}</b><small>${mode === 'vote' ? `اختار ٢ أو ٣ ألعاب (${L.length}/3)، والكل يصوّت ١٠ ثواني` : `اختار ٢ لين ${mx} ألعاب (${L.length})، والعجلة تلف قدام الكل`}</small></div><button type="button" class="btn yellow" data-go ${L.length < 2 ? 'disabled' : ''}>${mode === 'vote' ? 'ابدأ التصويت' : 'لفّها'}</button>`; hero.querySelector('[data-go]').onclick = () => { send({ t: mode === 'vote' ? 'gvote' : 'gwheel', games: L }); close(); }; }
      hero.classList.remove('sw'); void hero.offsetWidth; hero.classList.add('sw');
    }
    function fill() {
      const L = (CAT[cat][1] || all()).filter(k => document.querySelector(`#allGames .game[data-game="${k}"]`));
      row.innerHTML = L.map((k, i) => { const g = info(k), ok = fits(k); return `<button type="button" class="gp-t${k === S.game ? ' cur' : ''}${(mode === 'pick' ? k === cur : picked.has(k)) ? ' on' : ''}" data-k="${k}" style="--c:${g.c};--d:${Math.min(i, 20) * 22}ms" ${ok ? '' : 'disabled title="عددكم أكثر من المسموح"'}><span class="ic">${g.svg}</span><b>${esc(g.n)}</b></button>`; }).join('');
      row.querySelectorAll('.gp-t').forEach(t => t.onclick = () => { const k = t.dataset.k; if (mode === 'pick') { cur = k; row.querySelectorAll('.gp-t').forEach(x => x.classList.toggle('on', x === t)); } else { const mx = mode === 'vote' ? 3 : 12; if (picked.has(k)) picked.delete(k); else if (picked.size < mx) picked.add(k); else return; t.classList.toggle('on', picked.has(k)); } beep('pop'); heroDraw(); });
    }
    o.querySelectorAll('.gp-cats button').forEach(b => b.onclick = () => { o.querySelectorAll('.gp-cats button').forEach(x => x.classList.toggle('on', x === b)); cat = +b.dataset.c; fill(); });
    o.querySelectorAll('.gp-modes button').forEach(b => b.onclick = () => { o.querySelectorAll('.gp-modes button').forEach(x => x.classList.toggle('on', x === b)); mode = b.dataset.m; picked = new Set(mode === 'pick' ? [] : [S.game]); fill(); heroDraw(); });
    fill(); heroDraw();
  }
  document.addEventListener('click', e => { const b = e.target.closest('#lsToggle'); if (!b || !S || S.phase !== 'lobby') return; e.preventDefault(); e.stopImmediatePropagation(); shelf(); }, true);

  // ===== العجلة =====
  function wheel(m) {
    const L = m.games.map(info), n = L.length, R = 50;
    const segs = L.map((g, i) => { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2, p = (a, r) => [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [tx, ty] = p(am, 31); return `<path d="M50 50L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" fill="${g.c}" stroke="#0b0920" stroke-width=".6"/><g transform="translate(${tx} ${ty}) rotate(${am * 180 / Math.PI + 90})"><g transform="translate(-7 -7) scale(.14)">${g.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>`; }).join('');
    const o = open(`<div class="gp-scrim"></div><div class="gp-wh"><p>${esc(m.by)} لفّ العجلة</p><div class="gp-box"><svg class="gp-pin" viewBox="0 0 40 52" aria-hidden="true"><path d="M20 50 4 18a16 16 0 1 1 32 0Z" fill="#e8362d" stroke="#f6ead0" stroke-width="3"/><circle cx="20" cy="17" r="6" fill="#f6ead0"/></svg><div class="gp-w"><svg viewBox="0 0 100 100">${segs}</svg></div><span class="gp-mid">ترتيب</span></div><div class="gp-res"></div></div>`);
    const w = o.querySelector('.gp-w'), pin = o.querySelector('.gp-pin'), seg = 360 / n, rot = 360 * 6 + (360 - (m.win * seg + seg / 2)), dur = calm() ? 300 : 4200;
    requestAnimationFrame(() => { w.style.transition = `transform ${dur}ms cubic-bezier(.12,.8,.12,1)`; w.style.transform = `rotate(${rot}deg)`; });
    let last = 0; const t0 = performance.now(); const tk = t => { if (!o.isConnected) return; const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4), s = Math.floor(e * rot / seg); if (s !== last) { last = s; pin.classList.remove('tick'); void pin.offsetWidth; pin.classList.add('tick'); if (s % 2) beep('tick'); } if (k < 1) requestAnimationFrame(tk); }; requestAnimationFrame(tk);
    setTimeout(() => { if (!o.isConnected) return; const g = L[m.win]; o.querySelector('.gp-res').innerHTML = `<small>طلعت</small><b style="color:${g.c}">${esc(g.n)}</b>`; beep('chime'); if (window.lvlyConfetti) lvlyConfetti(80); setTimeout(close, 900); }, dur + 100);
  }
  // ===== التصويت =====
  let vt = null;
  function vote(m) {
    if (!vt || !vt.isConnected) {
      const L = m.games.map(info);
      vt = open(`<div class="gp-scrim"></div><div class="gp-vt"><h2>وش نلعب بعدها؟</h2><small>${esc(m.by)} يبيكم تختارون</small><div class="gp-time"><i style="animation-duration:${m.left}ms"></i></div><div class="gp-vc">${L.map((g, i) => `<button type="button" class="vc" data-i="${i}" style="--c:${g.c};--d:${i * 110}ms;--r:${(i - 1) * 10}deg"><span class="ic">${g.svg}</span><b>${esc(g.n)}</b><span class="avs"></span><span class="bar"><i></i></span></button>`).join('')}</div></div>`);
      vt.querySelectorAll('.vc').forEach(c => c.onclick = () => { if (S && S.players.some(p => p.id === S.me)) { send({ t: 'gv', i: +c.dataset.i }); vt.querySelectorAll('.vc').forEach(x => x.classList.toggle('mine', x === c)); beep('pop'); } });
    }
    const tot = m.votes.flat().length || 1;
    vt.querySelectorAll('.vc').forEach((c, i) => { c.querySelector('.bar i').style.width = m.votes[i].length / tot * 100 + '%'; c.querySelector('.avs').innerHTML = m.votes[i].map(n => `<span title="${esc(n)}">${esc([...n][0] || '؟')}</span>`).join(''); });
  }
  function vend(m) { if (!vt || !vt.isConnected) return; vt.querySelectorAll('.vc').forEach((c, i) => c.classList.add(i === m.i ? 'win' : 'lose')); beep('chime'); if (window.lvlyConfetti) lvlyConfetti(80); setTimeout(close, 1500); }
  window.gpickNet = m => { if (m.t === 'gwheel') wheel(m); else if (m.t === 'gvote') vote(m); else if (m.t === 'gvend') vend(m); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && ov && ov.querySelector('.gp-sh')) close(); });
})();
