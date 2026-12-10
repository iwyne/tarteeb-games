
// ================= وردل جماعي =================
const WD = { k: -1, shown: 0, cur: [], kst: {}, en: 0, endT: 0, tm: 0, total: 120000, lastSub: '', hintOn: false };
const wdRows = [['ض','ص','ث','ق','ف','غ','ع','ه','خ','ح','ج'],['ش','س','ي','ب','ل','ا','ت','ن','م','ك','ط'],['ENT','ئ','ء','ؤ','ر','ى','ة','و','ز','ظ','د','ذ','DEL']];
const WDL = new Set(wdRows.flat().filter(k => k.length === 1));
const wdCols = ['#2a5bd7', '#d6336c', '#0c9c8a', '#e8590c', '#7048e8', '#c2367a', '#1f8f52', '#8a5a1c'];
const wdCol = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return wdCols[Math.abs(h) % wdCols.length]; };
const wdN = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const wdAv = p => `<span class="wd-av" style="background:${wdCol(p.id)}">${esc([...(p.name || '؟')][0])}</span>`;
function wdBuild(body) {
  body.dataset.built = 'wrd';
  body.innerHTML = `<div class="wd"><div class="wd-hd"><span class="wd-logo">وردل</span><span class="wd-chip">جماعي</span><span class="wd-chip" id="wdRnd"></span>
    <span class="wd-hint" id="wdHint"></span>
    <div class="wd-tm" id="wdTm"><svg viewBox="0 0 62 62"><circle class="tr" cx="31" cy="31" r="27"/><circle class="tv" id="wdTv" cx="31" cy="31" r="27" stroke-dasharray="169.6" stroke-dashoffset="0"/></svg><span id="wdTt">2:00</span></div></div>
    <div class="wd-main"><div class="wd-mid"><div class="wd-board" id="wdBoard"></div></div><aside class="wd-side" id="wdSide"></aside></div>
    <div class="wd-kb" id="wdKb"></div><div class="wd-toasts" id="wdToasts"></div><div id="wdOv"></div></div>${logHtml()}`;
  $('#wdKb').innerHTML = wdRows.map(r => '<div class="wd-kr">' + r.map(k => k === 'ENT' ? '<button class="wd-k wide" data-k="ENT" type="button">إدخال</button>' : k === 'DEL' ? '<button class="wd-k" data-k="DEL" type="button" aria-label="مسح">⌫</button>' : `<button class="wd-k" data-k="${k}" type="button">${k}</button>`).join('') + '</div>').join('');
  $('#wdKb').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) wdType(b.dataset.k); });
}
if (!window.__wdKey) {
  window.__wdKey = 1;
  addEventListener('keydown', e => {
    if (!S || S.game !== 'wrd' || !$('#wdBoard') || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    let k = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' }[e.key] || e.key;
    if (e.key === 'Enter') k = 'ENT'; else if (e.key === 'Backspace') k = 'DEL'; else if (!WDL.has(k)) return;
    e.preventDefault(); wdType(k);
  });
}
function wdMine() { const g = S.g; return (g && g.mine) || []; }
function wdCanType() { const g = S.g; if (!g || g.sub !== 'q' || S.spec) return false; const m = g.pl[S.me]; return !(m && (m.done || m.out)) && wdMine().length < 6; }
function wdType(k) {
  if (!wdCanType()) return; const row = $('#wdBoard').children[wdMine().length]; if (!row) return;
  if (k === 'DEL') { if (!WD.cur.length) return; WD.cur.pop(); const t = row.children[WD.cur.length]; t.textContent = ''; t.classList.remove('full'); return; }
  if (k === 'ENT') { if (WD.cur.length < 5) { wdShake(); wdToast(null, 'لازم خمس حروف', '', 1); return; } send({ t: 'wg', w: WD.cur.join('') }); return; }
  if (WD.cur.length >= 5) return; sfx('gclick', { gain: .5 }); WD.cur.push(k); const t = row.children[WD.cur.length - 1]; t.textContent = k; t.classList.add('full');
}
function wdShake() { const r = $('#wdBoard') && $('#wdBoard').children[wdMine().length]; if (!r) return; r.classList.remove('shk'); void r.offsetWidth; r.classList.add('shk'); }
function wdToast(p, txt, b, bad) { const box = $('#wdToasts'); if (!box) return; const d = document.createElement('div'); d.className = 'wd-toast' + (bad ? ' bad' : ''); d.innerHTML = (p ? wdAv(p) : '') + '<span>' + esc(txt) + '</span>' + (b ? '<b>' + esc(b) + '</b>' : ''); box.prepend(d); setTimeout(() => { d.classList.add('go'); setTimeout(() => d.remove(), 400); }, 2600); }
window.net_wrd = m => { if (m.k === 'bad' && S && S.game === 'wrd') { wdShake(); wdToast(null, m.why === 'dict' ? 'الكلمة مو معروفة' : 'لازم خمس حروف عربية', '', 1); sfx('pop'); } };
function wdMini(rows, n, cur) { let h = '<div class="wd-mg">'; for (let i = 0; i < 6; i++) { const r = rows[i]; h += '<div class="wd-mr' + (!r && cur && i === rows.length ? ' cur' : '') + '">' + [0, 1, 2, 3, 4].map(j => `<i${r ? ` data-s="${r[j]}"` : ''}></i>`).join('') + '</div>'; } return h + '</div>'; }
function renderWrd(body) {
  if (body.dataset.built !== 'wrd' || !$('#wdBoard')) wdBuild(body);
  const g = S.g, over = S.phase === 'over', mine = wdMine();
  if (WD.k !== g.k) { WD.k = g.k; WD.shown = 0; WD.cur = []; WD.kst = {}; WD.en = 0; WD.hintOn = false; }
  $('#wdRnd').textContent = over ? 'انتهت اللعبة' : g.k ? `الجولة ${wdN(g.k)} من ${wdN(g.count)}` : 'استعدوا…';
  // لوحتي: الصفوف المعتمدة + الصف الحالي
  const board = $('#wdBoard');
  if (board.children.length !== 6) board.innerHTML = Array.from({ length: 6 }, () => '<div class="wd-row">' + '<div class="wd-tile"></div>'.repeat(5) + '</div>').join('');
  mine.forEach((m, i) => {
    const row = board.children[i], fresh = i >= WD.shown;
    [...row.children].forEach((t, j) => {
      const ch = [...m.w][j]; t.textContent = ch; t.classList.remove('full');
      if (fresh) { t.dataset.s = ''; t.classList.remove('flip'); void t.offsetWidth; t.style.animationDelay = (j * .28) + 's'; t.classList.add('flip'); setTimeout(() => { t.dataset.s = m.res[j]; }, 260 + j * 280); }
      else t.dataset.s = m.res[j];
    });
    if (fresh) { sfx('pop'); const rr = m.res === 'ggggg'; if (rr) [...row.children].forEach((t, j) => setTimeout(() => t.classList.add('win'), 1500 + j * 90)); }
    m.w.split('').forEach((ch, j) => { const o = WD.kst[ch], n = m.res[j]; if (o === 'g' || (o === 'y' && n === 'b')) return; WD.kst[ch] = n; });
  });
  if (mine.length > WD.shown) { WD.shown = mine.length; WD.cur = []; setTimeout(() => $$('#wdKb [data-k]').forEach(b => { const s = WD.kst[b.dataset.k]; if (s) b.dataset.s = s; }), 1700); }
  else $$('#wdKb [data-k]').forEach(b => { const s = WD.kst[b.dataset.k]; if (s) b.dataset.s = s; else b.removeAttribute('data-s'); });
  for (let i = mine.length; i < 6; i++) { const row = board.children[i]; if (i === mine.length && wdCanType()) continue; [...row.children].forEach(t => { t.textContent = ''; t.removeAttribute('data-s'); t.classList.remove('full', 'flip', 'win'); }); }
  if (wdCanType()) { const row = board.children[mine.length]; [...row.children].forEach((t, j) => { t.removeAttribute('data-s'); t.textContent = WD.cur[j] || ''; t.classList.toggle('full', !!WD.cur[j]); }); }
  $$('#wdKb .wd-k').forEach(b => b.disabled = !wdCanType());
  // اللاعبين
  const ps = S.players.filter(p => !p.spec || g.pl[p.id]);
  $('#wdSide').innerHTML = '<h4>اللاعبين</h4>' + ps.map(p => { const s = g.pl[p.id] || { rows: [] }, me = p.id === S.me;
    const st = s.done ? `حلّها ${s.n === 1 ? 'من أول محاولة' : s.n === 2 ? 'بمحاولتين' : 'بـ ' + wdN(s.n) + ' محاولات'}` : s.out ? 'خلصت محاولاته' : g.sub === 'q' ? `المحاولة ${wdN(Math.min(s.rows.length + 1, 6))}` : '';
    return `<div class="wd-pc${me ? ' me' : ''}${s.done ? ' done' : ''}${s.out ? ' out' : ''}" data-id="${esc(p.id)}">${wdAv(p)}<div class="wd-inf"><div class="wd-pn">${esc(p.name)}${me ? ' (أنت)' : ''}</div><div class="wd-ps">${st}</div></div>${wdMini(s.rows, s.n, g.sub === 'q' && !s.done && !s.out)}${s.done ? `<div class="wd-pl">المركز ${wdN(s.place)} · <bdi dir="ltr">+${s.pts}</bdi></div>` : s.out ? '<div class="wd-pl" style="color:#b9add6">ما لحق</div>' : ''}</div>`; }).join('');
  // أحداث الحل
  (g.ev || []).filter(e => e.n > WD.en).forEach(e => { WD.en = e.n; const p = S.players.find(q => q.id === e.id); if (!p) return; wdToast(p, e.id === S.me ? 'حلّيتها! المركز ' + wdN(e.place) : 'حلّها! المركز ' + wdN(e.place), '+' + e.pts); if (e.id === S.me) sfx('win'); else sfx('chime', { gain: .5 });
    const pc = $(`#wdSide [data-id="${CSS.escape(e.id)}"]`); if (pc) pc.classList.add('bump'); });
  // التلميح والمؤقت
  const h = $('#wdHint');
  if (g.sub === 'q') { if (g.hint) { h.textContent = 'تلميح: ' + g.hint; h.classList.add('on'); } else { h.textContent = 'التلميح بعد ' + wdN(Math.ceil(g.hintIn / 1000)) + ' ث'; h.classList.remove('on'); } } else { h.textContent = ''; h.classList.remove('on'); }
  WD.endT = g.sub === 'q' ? performance.now() + g.left : 0; WD.total = g.total || 120000;
  if (!WD.tm) WD.tm = setInterval(() => { const tt = $('#wdTt'); if (!tt) { clearInterval(WD.tm); WD.tm = 0; return; } const left = WD.endT ? Math.max(0, WD.endT - performance.now()) : 0, l = Math.ceil(left / 1000); tt.textContent = WD.endT ? Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0') : '--'; $('#wdTv').style.strokeDashoffset = 169.6 * (1 - left / WD.total); $('#wdTm').classList.toggle('low', !!WD.endT && l <= 20); }, 250);
  // لوحة النتائج
  const ov = $('#wdOv');
  if (g.sub === 'show' || g.sub === 'over') {
    const key = g.k + g.sub; if (ov.dataset.k !== key) { ov.dataset.k = key;
      const order = ps.slice().sort((a, c) => ((g.scores[c.id] || 0) - (g.scores[a.id] || 0))), top = Math.max(1, ...order.map(p => g.scores[p.id] || 0));
      ov.innerHTML = `<div class="wd-ov"><div class="wd-pop"><h2>${g.sub === 'over' ? 'الفايز: ' + esc(S.winner || 'محد') : 'خلصت الجولة'}</h2><p>الكلمة كانت</p><div class="wd-secret">${[...(g.secret || '')].map((c, i) => `<div class="wd-tile flip" style="animation-delay:${i * .2}s" data-s="g">${c}</div>`).join('')}</div>
      <div class="wd-lb">${order.map((p, i) => { const s = g.pl[p.id] || {}; return `<div class="wd-lr${p.id === S.me ? ' me' : ''}" style="animation-delay:${.5 + i * .12}s"><span class="rk">${wdN(i + 1)}</span>${wdAv(p)}<div><b>${esc(p.name)}</b><small>${s.done ? 'هذي الجولة +' + s.pts + ' · ' + s.t + ' ث' : 'ما حلّها هذي الجولة'}</small><div class="wd-bar"><i style="width:${Math.round((g.scores[p.id] || 0) / top * 100)}%"></i></div></div><span class="sc">${wdN(g.scores[p.id] || 0)}</span></div>`; }).join('')}</div>
      <p class="wd-note">${g.sub === 'over' ? '' : g.k >= g.count ? 'آخر جولة خلصت، تنحسب النتيجة…' : 'الجولة الجاية بعد شوي…'}</p></div></div>`;
      if (S.players.some(p => p.id === S.me)) sfx(g.sub === 'over' ? 'win' : 'chime', { gain: .6 }); }
  } else if (ov.innerHTML) { ov.innerHTML = ''; ov.dataset.k = ''; }
}
/* wrd: تنحمّل مع اللعبة (loadGame) */
