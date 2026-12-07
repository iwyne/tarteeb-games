// أعلام ودول: سؤال سريع بأربع خيارات (أسماء أو أعلام)
const FL = { k: 0, sub: '' };
const flImg = (c, cls = '') => `<img class="flimg ${cls}" src="flags/${c}.svg" alt="" draggable="false">`;
const FL_PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5Z"/></svg>';
const flFlap = t => String(t).split(' ').map((w, i) => `<span class="go" style="--n:${8 + i * 3}">${esc(w)}</span>`).join('');
// شكل لوحة المطار: السؤال على لوحة رحلات، الخيارات تذاكر، والوقت طيارة تمشي للخط
function renderFlags(body) {
  const g = S.g, over = S.phase === 'over', q = g.q, sh = g.sub === 'show';
  if (body.dataset.built !== 'flags') {
    body.dataset.built = 'flags';
    body.innerHTML = `<div class="flw fla"><div class="fla-board"><div class="fla-hd">${FL_PLANE}<span>رحلات ترتيب</span><span class="fltop" id="flTop"></span></div><div class="flq" id="flQ"></div></div>
      <div class="fla-time"><i class="trk"></i><span class="pl" id="flPlane">${FL_PLANE}</span><span class="dst"></span><i id="flBar" hidden></i></div>
      <div class="flopts" id="flOpts"></div><div class="flppl" id="flPpl"></div></div>`;
    body.querySelector('.flw').addEventListener('click', e => { const b = e.target.closest('.flo'); if (b && !b.disabled && S.g.sub === 'q' && S.g.my == null) { send({ t: 'fans', i: +b.dataset.i }); b.classList.add('sel'); sfx('gclick'); } });
  }
  const st = g.streak[S.me] || 0;
  $('#flTop').innerHTML = over ? '<b>وصلنا! النتيجة</b>' : g.sub === 'intro' ? '<b>استعدوا للإقلاع</b>' : `<span>رحلة <b>${g.k}</b> من ${g.count}</span>${st >= 2 ? `<em class="flstreak">${st} ورا بعض</em>` : ''}<span class="flme">${(g.scores[S.me] || 0).toLocaleString('en-US')}</span>`;
  const sig = [g.k, g.sub, over].join('|');
  if ($('#flQ').dataset.sig !== sig) {
    $('#flQ').dataset.sig = sig;
    // الطيارة تمشي على قد الوقت الباقي
    const pl = $('#flPlane'); pl.style.transition = 'none';
    if (g.sub === 'q') { const left = Math.max(0, S.left - (Date.now() - S.t0)), done = 1 - left / 12000; pl.style.right = `calc(${(done * 100).toFixed(1)}% - ${(done * 40).toFixed(1)}px)`; void pl.offsetWidth; requestAnimationFrame(() => { pl.style.transition = `right ${left}ms linear`; pl.style.right = 'calc(100% - 40px)'; }); }
    else pl.style.right = sh ? 'calc(100% - 40px)' : '0';
    if (!q || over) { $('#flQ').innerHTML = over ? '<div class="fla-ask">هبطنا بالسلامة</div>' : '<div class="fla-ask">البوابة تفتح بعد شوي…</div>'; $('#flOpts').innerHTML = ''; }
    else {
      $('#flQ').innerHTML = q.kind === 'f2n' ? `<div class="fla-flag">${flImg(q.c)}</div><div class="fla-ask">وش هذي الدولة؟</div>`
        : q.kind === 'cap' ? `<div class="fla-flag sm">${flImg(q.c)}</div><div class="fla-ask">وش عاصمة</div><div class="fla-flap nt">${flFlap(q.n)}</div>`
        : `<div class="fla-ask">وين علم</div><div class="fla-flap nt">${flFlap(q.n)}</div>`;
      $('#flOpts').className = 'flopts' + (q.kind === 'n2f' ? ' pics' : '');
      $('#flOpts').innerHTML = q.opts.map((o, k) => `<button type="button" class="flo" data-i="${o.i}" style="--d:${k * 70}ms"><i class="fla-l">${'أبجد'[k]}</i>${o.c ? flImg(o.c) : `<span class="nt">${esc(o.t)}</span>`}<div class="flwho"></div></button>`).join('');
    }
  }
  if (q && !over) {
    $$('#flOpts .flo').forEach(b => {
      const i = +b.dataset.i;
      b.disabled = S.spec || g.my != null || g.sub !== 'q';
      b.classList.toggle('sel', g.my === i);
      b.classList.toggle('ok', sh && g.ok === i); b.classList.toggle('bad', sh && g.my === i && g.ok !== i);
      const who = sh && g.picks ? Object.keys(g.picks).filter(id => g.picks[id] === i) : [];
      b.querySelector('.flwho').innerHTML = who.map(id => `<i>${bmFace(id)}</i>`).join('');
    });
  }
  // جدول الرحلات: الترتيب
  const list = [...S.players].sort((a, b) => (g.scores[b.id] || 0) - (g.scores[a.id] || 0));
  $('#flPpl').innerHTML = list.map((p, k) => `<div class="flp${g.ans.includes(p.id) && g.sub === 'q' ? ' done' : ''}${p.id === S.me ? ' me' : ''}"><em class="fla-n">${k + 1}</em><span class="bmav">${bmFace(p.id)}</span><b class="nt">${esc(p.name)}</b><span class="fla-st">${g.sub === 'q' ? (g.ans.includes(p.id) ? 'جاوب' : 'ينتظر') : ''}</span>${sh && g.gain && g.gain[p.id] ? `<em class="fla-g">+${g.gain[p.id]}</em>` : ''}<i>${String(g.scores[p.id] || 0).padStart(4, '0')}</i></div>`).join('');
  if (g.sub !== FL.sub || g.k !== FL.k) {
    if (g.sub === 'q') sfx('pop');
    else if (sh) sfx(g.my == null ? 'nope' : g.my === g.ok ? 'ding' : 'nope');
    FL.sub = g.sub; FL.k = g.k;
  }
}
