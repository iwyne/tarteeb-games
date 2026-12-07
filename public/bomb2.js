// القنبلة ٢: أوضاع (فئات، سرعة، فرق، قنبلتين)، قدرات، مقطع ذهبي، خطر آخر ٣ ثواني، ألقاب وإحصائيات، اعتراض، سكنات، والكيبورد بالجوال
(() => {
  if (typeof renderBomb !== 'function') return;
  const $ = s => document.querySelector(s);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = { freeze: ['تجميد', 'يوقف الفتيل 3 ثواني'], back: ['رد', 'ترجع القنبلة للي قبلك'], hard: ['مقطع صعب', 'اللي بعدك ياخذ مقطع صعب'] };
  const PWI = { freeze: '<svg viewBox="0 0 24 24"><path d="M12 2v20M3 7l18 10M21 7L3 17" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="M9 5L3 11l6 6M3 11h11a6 6 0 010 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>', hard: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>' };
  const nm = id => { const p = S.players.find(x => x.id === id); return p ? esc(p.name) : '؟'; };
  const look = id => { const p = S.players.find(x => x.id === id); return (p && p.cs) || {}; };
  let swapped = null;
  const r0 = renderBomb;
  window.renderBomb = function (body) {
    const g = S.g; swapped = null;
    // لو القنبلة الثانية معي، نعرضها كأنها الأساسية
    if (g && g.B && g.B[1] && g.B[1].turn === S.me) { const b = g.B[1]; swapped = { turn: g.turn, syl: g.syl, sylN: g.sylN, typed: g.typed }; Object.assign(g, { turn: b.turn, syl: b.syl, sylN: b.sylN, typed: b.typed }); }
    const r = r0.apply(this, arguments);
    try { post(g); } catch (e) { console.error(e); }
    if (swapped) Object.assign(g, swapped);
    return r;
  };
  function myB(g) { return g.B ? g.B.find(b => b.turn === S.me) || g.B[0] : null; }
  function post(g) {
    const w = $('.bmw'); if (!w || !g.B) return;
    const over = S.phase === 'over', live = g.sub === 'play' && !over, mb = myB(g), mine = live && mb && mb.turn === S.me;
    w.dataset.mode = g.mode || 'syl';
    // القنبلة: ذهبي، تجميد، خطر، سكن اللي ماسكها
    const bomb = $('#bmBomb'), shown = g.B.find(b => b.turn === g.turn) || g.B[0];
    if (bomb) {
      bomb.classList.toggle('gold', !!(live && shown.gold)); bomb.classList.toggle('frz', !!(live && shown.frz)); bomb.classList.toggle('cat', !!shown.cat);
      const sk = look(shown.turn).bsk; bomb.dataset.sk = sk || '';
    }
    const fm = $('#bmForm'); if (fm && mb) fm.dataset.syl = mb.syl || '';
    document.body.classList.toggle('bmdz', !!(live && g.B.some(b => b.dz && b.turn === S.me)));
    w.classList.toggle('dz', !!(live && g.B.some(b => b.dz)));
    // القنبلة الثانية
    const ring = $('#bmRing'); let b2 = ring.querySelector('.bm2');
    const other = g.B[1] ? (swapped ? { ...g.B[0], turn: swapped.turn } : g.B[1]) : null;
    if (other && live) {
      if (!b2) { b2 = document.createElement('div'); b2.className = 'bm2'; b2.innerHTML = '<b></b><i class="spark"></i>'; ring.appendChild(b2); }
      b2.querySelector('b').textContent = other.syl; b2.classList.toggle('dz', !!other.dz); b2.classList.toggle('gold', !!other.gold); b2.dataset.sk = look(other.turn).bsk || '';
      const k = g.order.indexOf(other.turn); if (k >= 0) { const [x, y] = bmSeatXY(k, g.order.length); b2.style.left = (50 + (x - 50) * .55) + '%'; b2.style.top = (50 + (y - 50) * .55) + '%'; }
      const s2 = ring.querySelector(`.bmseat[data-id="${other.turn}"]`); if (s2) s2.classList.add('on');
    } else if (b2) b2.remove();
    // المقاعد: فرق، ألقاب، قدرات جاهزة
    g.order.forEach(id => {
      const d = ring.querySelector(`.bmseat[data-id="${id}"]`), P = g.P[id]; if (!d || !P) return;
      d.classList.toggle('tA', g.mode === 'team' && P.tm === 0); d.classList.toggle('tB', g.mode === 'team' && P.tm === 1);
      let t = d.querySelector('.bmtt'); const tt = g.titles && g.titles[id];
      if (tt) { if (!t) { t = document.createElement('span'); t.className = 'bmtt'; d.querySelector('.nt').after(t); } t.textContent = tt; t.dataset.t = tt; } else if (t) t.remove();
      d.classList.toggle('haspw', !!P.pw);
    });
    // العنوان بوضع الفئات
    if (g.mode === 'cat' && live) { const top = $('#bmTop'); if (mine) top.innerHTML = `<b class="bmyou">دورك! اكتب <span class="bmsyl nt">${esc(mb.syl)}</span></b>`; }
    if (live && mine && mb.gold) { const y = $('#bmTop .bmyou'); if (y && !y.querySelector('.gtag')) y.insertAdjacentHTML('beforeend', ' <span class="gtag">ذهبي: قلب زيادة</span>'); }
    if (g.mode === 'team' && live && !mine) { const s = $('#bmTop small'); if (s) s.textContent = 'فرق: ' + ['أ', 'ب'].map(t => g.order.filter(id => g.P[id].tm === (t === 'أ' ? 0 : 1) && g.P[id].lives > 0).length).join(' ضد '); }
    // القدرات
    let pb = $('#bmPow'); const me = g.P[S.me];
    if (!pb) { pb = document.createElement('div'); pb.id = 'bmPow'; pb.className = 'bmpow'; $('#bmForm').after(pb); }
    if (me && !S.spec && !over) {
      const pw = me.pw;
      pb.innerHTML = pw ? `<button type="button" class="bmpw-b" data-pw="${pw}" ${mine ? '' : 'disabled'} title="${PW[pw][1]}">${PWI[pw]}<span><b>${PW[pw][0]}</b><small>${mine ? PW[pw][1] : 'تستخدمها بدورك'}</small></span></button>`
        : `<div class="bmch"><small>قدرة كل 3 كلمات</small>${[0, 1, 2].map(i => `<i class="${i < (me.ch || 0) ? 'on' : ''}"></i>`).join('')}</div>`;
      const bt = pb.querySelector('.bmpw-b'); if (bt) bt.onclick = () => { send({ t: 'bpow' }); bt.disabled = true; };
    } else pb.innerHTML = '';
    // الاعتراض للهوست
    let ob = $('#bmObj');
    if (g.obj && live && S.players.find(p => p.h && p.id === S.me)) {
      if (!ob) { ob = document.createElement('div'); ob.id = 'bmObj'; ob.className = 'bmobj'; w.appendChild(ob); }
      ob.innerHTML = `<span><b>${nm(g.obj.id)}</b> يعترض: «<b class="nt">${esc(g.obj.v)}</b>» كلمة صح؟</span><button type="button" class="btn sm green">اقبلها</button><button type="button" class="btn sm" data-x>تجاهل</button>`;
      ob.querySelector('.green').onclick = () => { send({ t: 'bacc', v: g.obj.v }); ob.remove(); };
      ob.querySelector('[data-x]').onclick = () => ob.remove();
    } else if (ob && !g.obj) ob.remove();
    // نهاية: إحصائيات وألقاب
    let st = $('#bmStats');
    if (over && g.stats) {
      if (!st) {
        st = document.createElement('div'); st.id = 'bmStats'; st.className = 'bmstats';
        const s = g.stats, by = (f, ok) => s.filter(ok).sort(f)[0];
        const lw = by((a, b) => (b.best || '').length - (a.best || '').length, x => x.best), fs = by((a, b) => a.fast - b.fast, x => x.fast), sv = by((a, b) => b.w - a.w, x => x.w), bm = by((a, b) => b.bm - a.bm, x => x.bm);
        const card = (t, who, v, c) => who ? `<div class="bms-c" style="--c:${c}"><small>${t}</small><b>${nm(who.id)}</b><span class="nt">${v}</span></div>` : '';
        st.innerHTML = `<h3>أرقام الجولة</h3><div class="bms-g">${card('أطول كلمة', lw, lw && esc(lw.best), '#2a5bd7')}${card('أسرع إجابة', fs, fs && Math.max(.1, fs.fast / 1000).toFixed(1) + ' ث', '#1fa35c')}${card('أكثر كلمات', sv, sv && sv.w + ' كلمة', '#e8b44a')}${card('انفجرت عنده', bm, bm && bm.bm + ' مرات', '#e8362d')}</div>${Object.keys(g.titles || {}).length ? `<div class="bms-t">${Object.entries(g.titles).map(([id, t]) => `<span data-t="${t}"><b>${t}</b> ${nm(id)}</span>`).join('')}</div><small class="bms-n">الألقاب تطلع جنب أسمائكم الجولة الجاية</small>` : ''}<button type="button" class="btn sm" id="bmBoard">ترتيب القنبلة</button>`;
        const a2 = document.getElementById('again2'), host = a2 && a2.parentNode && a2.parentNode.parentNode; if (host) host.insertBefore(st, a2.parentNode.previousElementSibling && a2.parentNode.previousElementSibling.classList.contains('ag2') ? a2.parentNode.previousElementSibling : a2.parentNode); else w.appendChild(st); st.querySelector('#bmBoard').onclick = () => { try { meApi().then(() => meBoard('bomb')); } catch {} };
      }
    } else if (st) st.remove();
  }
  // الأحداث: قدرة، ذهبي، انفجار بمؤثر اللاعب
  if (typeof bmEvent === 'function') {
    const e0 = bmEvent;
    window.bmEvent = function (ev) {
      if (ev.k === 'pow') { const d = $(`#bmRing .bmseat[data-id="${ev.id}"]`); pop(d, PW[ev.pw][0], 'pw-' + ev.pw); try { sfx('ding'); } catch {} if (ev.pw === 'freeze') { const b = $('#bmBomb'); b && b.classList.add('frz'); } return; }
      const r = e0.apply(this, arguments);
      if (ev.k === 'ok' && ev.gold) { pop($(`#bmRing .bmseat[data-id="${ev.id}"]`), 'ذهبي!', 'pw-gold'); try { sfx('win'); } catch {} }
      if (ev.k === 'ok' && ev.pw && ev.id === S.me) toast('جتك قدرة: ' + PW[ev.pw][0]);
      if (ev.k === 'boom') { const fx = look(ev.id).bfx; if (fx && !calm()) burst(fx); }
      return r;
    };
  }
  function pop(d, t, c) { if (!d) return; const e = document.createElement('span'); e.className = 'bmpop ' + c; e.textContent = t; d.appendChild(e); setTimeout(() => e.remove(), 1400); }
  function burst(fx) {
    const ring = $('#bmRing'); if (!ring) return; const n = fx === 'smoke' ? 10 : 26;
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'bmb-' + fx; const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 160; e.style.setProperty('--x', Math.cos(a) * d + 'px'); e.style.setProperty('--y', Math.sin(a) * d + 'px'); e.style.setProperty('--h', (Math.random() * 360 | 0)); e.style.animationDelay = (fx === 'fireworks' ? (i % 3) * .18 : 0) + 's'; ring.appendChild(e); setTimeout(() => e.remove(), 1600); }
  }
  // الشبكة: اعتراض
  if (typeof net_bomb === 'function') {
    const n0 = net_bomb;
    window.net_bomb = function (m) {
      if (m.k === 'obj') { toast(`${nm(m.id)} يعترض على «${m.v}»`); return; }
      if (m.k === 'acc') { toast(`انقبلت «${m.v}» بهالغرفة، اكتبها مرة ثانية`); return; }
      const r = n0.apply(this, arguments);
      if (m.k === 'bad' && m.dict && m.id === S.me) {
        let b = $('#bmObjBtn'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'bmObjBtn'; b.className = 'btn sm bmobjb'; $('#bmForm').appendChild(b); }
        b.textContent = 'اعترض: الكلمة صح'; b.disabled = false; b.onclick = () => { send({ t: 'bobj', v: m.v }); b.textContent = 'انرسل للهوست'; b.disabled = true; setTimeout(() => b.remove(), 2500); };
        clearTimeout(b._t); b._t = setTimeout(() => b.remove(), 6000);
      }
      return r;
    };
  }
  // الجوال: الكيبورد ما يغطي القنبلة
  const vv = window.visualViewport;
  if (vv) {
    const fit = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty('--kb', kb + 'px');
      document.body.classList.toggle('bmkb', kb > 120 && S && S.game === 'bomb' && document.activeElement && document.activeElement.id === 'bmIn');
    };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
    document.addEventListener('focusin', fit); document.addEventListener('focusout', () => setTimeout(fit, 100));
  }
  // خطر: تكتكة أسرع وهزّة لما تكون آخر ٣ ثواني بيدي
  setInterval(() => { try { if (document.body.classList.contains('bmdz') && !calm()) { navigator.vibrate && navigator.vibrate(30); } } catch {} }, 700);
})();
