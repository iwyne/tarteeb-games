// ================= قصة التيم: سرقة المتحف (السيرفر: games/heist.js) =================
// كل دور له شاشته: اللص يمشي بكشافه، المراقب معه الكاميرات، الهكر معه اللوحة، والسائق معه المخطط.
const HTM = { s: null, p: null, at: 0, say: [], fx: [], keys: {}, joy: null, tool: 'ping', code: '', role: '', raf: 0, sent: '', ch: -1, shake: 0, cam: null };
const HSR = {
  thief: ['اللص', 'تتحرك بالمتحف وتاخذ الغنيمة. تشوف اللي حولك بس.', '#ffc928'],
  look: ['المراقب', 'تشوف كل الحراس. علّم مكانهم، وصفّر عشان يلفّون.', '#6fd3ff'],
  hack: ['الهكر', 'تفتح الأبواب وتطفي الكاميرات والليزر، بس طاقتك محدودة.', '#7fe0a8'],
  drive: ['السائق', 'معك المخطط ورموز الخزنة، وتجيب السيارة للبوابة الصح.', '#ff9bb3']
};
const HSST = [
  ['المعرض', 'نص الليل، والمتحف فاضي إلا من الحراس. القطعة الأصلية بين خمس قطع، والباقي مزيّف وعليه حساس. السائق يعرف شكلها.'],
  ['الخزنة', 'وصلتوا للقبو. على الخزنة أربع رموز: اللص يقراها، والسائق يترجمها أرقام، والهكر يكتبها.'],
  ['الهروب', 'الكل درى. اركضوا للبوابة اللي عندها السيارة. الشرطة تبدّل مكانها كل شوي.']
];
const HSP = {
  thief: ['وين الحارس؟', 'أي قطعة؟', 'افتح الباب', 'وين السيارة؟', 'أحد شافني'], look: ['وقف مكانك', 'امشِ الحين', 'وراك حارس', 'يمينك', 'يسارك', 'الطريق فاضي'],
  hack: ['انفتح', 'طاقتي خلصت، اصبر', 'أي باب؟', 'عطوني الرموز', 'الكاميرا طافية'], drive: ['السيارة بالطريق', 'البوابة 1', 'البوابة 2', 'البوابة 3', 'لا تطلع الحين']
};
const HSCOL = ['#e8362d', '#3b7bff', '#2fae78', '#ffc928'], HSCN = ['أحمر', 'أزرق', 'أخضر', 'ذهبي'], HSSN = ['قناع', 'تاج', 'جرة', 'سيف'];
const HSTH = ['#ffc928', '#ff7a45', '#c79bff', '#7fe0a8', '#ffffff'];
// أشكال 24×24
const HSI = {
  s: ['M4 4h16v7c0 5-4 9-8 9s-8-4-8-9zM7 9h3M14 9h3M9 14q3 2 6 0', 'M3 19h18l1-11-6 5-4-8-4 8-6-5z', 'M9 3h6v3q5 3 4 9-1 6-7 6t-7-6q-1-6 4-9z', 'M19 3l-11 11 2 2L21 5V3zM7 13l4 4M5 19l3-3'],
  y: { 'قمر': 'M15 3a9 9 0 1 0 6 12A8 8 0 0 1 15 3z', 'نجمة': 'M12 2l3 7h7l-6 4 3 8-7-5-7 5 3-8-6-4h7z', 'صقر': 'M2 6q6 0 10 6 4-6 10-6-2 8-8 9l-2 6-2-6Q4 14 2 6z', 'نخلة': 'M11 22l1-11M12 11Q7 5 3 9M12 11q5-6 9-2M12 11Q9 3 13 2M12 11q-7 0-7 6M12 11q7 0 7 6', 'سيف': 'M20 3L9 14M6 12l6 6M4 20l4-4', 'دلة': 'M8 7h8l2 13H6zM8 7l4-5 4 5M18 10q4-1 4-5M6 11q-4 1-3 6', 'جمل': 'M3 20v-8q2-5 4 0 2-5 4 0h4l2-7h4M7 20v-5M15 20v-8', 'شمس': 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2' }
};
const hsSym = (n, c = 'currentColor') => `<svg viewBox="0 0 24 24" class="hsic" aria-label="${n}"><path d="${HSI.y[n]}" fill="${/نخلة|سيف|دلة|جمل|شمس/.test(n) ? 'none' : c}" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const hsItem = (c, s) => `<svg viewBox="0 0 24 24" class="hsic" aria-hidden="true"><path d="${HSI.s[s]}" fill="${HSCOL[c]}" stroke="#16130f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const hsG = () => (S && S.game === 'heist' && S.g) || null;
const hsT = n => `${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`;

window.net_heist = m => {
  if (m.k === 's') { HTM.p = HTM.s; HTM.s = m; HTM.pat = HTM.at; HTM.at = performance.now(); hsLive(); return; }
  if (m.k === 'say') { HTM.say.push({ ...m, at: Date.now() }); if (HTM.say.length > 5) HTM.say.shift(); hsFeed(); if (m.who) try { sfx('pop'); } catch {} return; }
  const S2 = { alarm: 'alarm', clear: 'win', win: 'win', take: 'coin', dev: 'gclick', whistle: 'whistle', ping: 'tick', car: 'whoosh', out: 'ding', sym: 'ding' };
  try { sfx(m.k === 'safe' ? (m.ok ? 'win' : 'penalty') : S2[m.k] || 'tick'); } catch {}
  if (m.k === 'alarm') { HTM.shake = performance.now(); try { navigator.vibrate && navigator.vibrate([80, 60, 160]); } catch {} }
  if (m.x != null) HTM.fx.push({ k: m.k, x: m.x, y: m.y, big: m.big, at: performance.now() });
};

function hsFeed() {
  const el = document.getElementById('hsFeed'); if (!el) return;
  el.innerHTML = HTM.say.map(x => `<p class="${x.c || ''}">${x.who ? `<b>${esc(x.who)}</b> ` : ''}${esc(x.text)}</p>`).join('');
}
function hsLive() { // الأرقام اللي تتغير كل لحظة
  const s = HTM.s, g = hsG(); if (!s || !g) return; const q = id => document.getElementById(id);
  const tm = q('hsTime'); if (tm) { tm.textContent = hsT(s.left); tm.classList.toggle('low', s.left <= 30); }
  if (q('hsEn')) { q('hsEn').style.width = s.en + '%'; q('hsEnN').textContent = s.en; }
  if (s.dv) document.querySelectorAll('[data-dev]').forEach(b => { const d = s.dv.find(x => x[0] === b.dataset.dev); if (!d) return; const on = d[1] > 0; b.classList.toggle('off', on); const i = b.querySelector('i'); if (i) i.textContent = on ? d[1].toFixed(0) + ' ثانية' : b.dataset.c; b.disabled = on || (s.en != null && s.en < +b.dataset.cost); });
  if (q('hsLk')) { q('hsLk').textContent = s.lk ? `الخزنة مقفلة ${s.lk} ثواني` : ''; }
  if (s.car != null) document.querySelectorAll('[data-car]').forEach(b => { const n = +b.dataset.car, st = b.querySelector('small'); b.classList.toggle('pol', s.block === n); b.classList.toggle('car', s.car === n); b.classList.toggle('go', s.to === n); st.textContent = s.block === n ? 'عليها شرطة' : s.car === n ? 'السيارة هنا' : s.to === n ? 'السيارة بالطريق' : 'فاضية'; });
  if (q('hsBl')) q('hsBl').textContent = `الشرطة تتحرك بعد ${s.bl} ثانية`;
  const w = q('hsWh'); if (w && s.wh != null) { w.querySelector('small').textContent = s.wh ? s.wh + ' ثانية' : 'جاهزة'; w.classList.toggle('wait', s.wh > 0); }
}

function hsBuild(body) {
  body.dataset.built = 'heist'; HTM.say = (S.g.feed || []).map(x => ({ ...x }));
  body.innerHTML = `<div class="hs" id="hsW"><div class="hstop"><div class="hschs" id="hsChs"></div><b id="hsTime">0:00</b><div id="hsLv"></div></div>
    <div class="hsmain" id="hsMain"></div><div class="hsfeed" id="hsFeed" aria-live="polite"></div>
    <div class="hssay" id="hsSay"></div><div class="hsov" id="hsOv" hidden></div></div>`;
  HTM.role = ''; HTM.ch = -1; hsFeed();
}
const hsSend = o => send({ t: 'hs', ...o });

function hsMain(g) {
  const el = document.getElementById('hsMain'), R = g.role; el.className = 'hsmain r-' + R;
  const cv = '<canvas id="hsCv"></canvas>';
  if (R === 'thief') el.innerHTML = `${cv}<div class="hsgoal" id="hsGoal"></div><div class="hsjoy" id="hsJoy"><i></i></div><div class="hsact"><button type="button" id="hsRun">اركض</button><button type="button" id="hsGrab" class="big">خذ</button></div>`;
  else if (R === 'look' || R === 'all') el.innerHTML = `${cv}${R === 'look' ? `<div class="hstools"><button type="button" data-tool="ping"><b>علّم</b><small>يطلع للص</small></button><button type="button" data-tool="wh" id="hsWh"><b>صفّر</b><small>جاهزة</small></button></div>` : ''}`;
  else if (R === 'hack') {
    const grp = (k, t, c) => { const L = g.dev.filter(d => d.k === k); return L.length ? `<h3>${t}</h3><div class="hsdev">${L.map(d => `<button type="button" data-dev="${d.id}" data-cost="${c}" data-c="طاقة ${c}" class="k-${k}"><b>${d.n}</b><i>طاقة ${c}</i></button>`).join('')}</div>` : ''; };
    el.innerHTML = `<div class="hspanel"><div class="hsen"><span>الطاقة</span><i><em id="hsEn"></em></i><b id="hsEnN">100</b></div>${grp('door', 'الأبواب', 24)}${grp('laser', 'الليزر', 26)}${grp('cam', 'الكاميرات', 18)}<div id="hsPad"></div></div>`;
    el.querySelectorAll('[data-dev]').forEach(b => b.onclick = () => hsSend({ k: 'dev', v: b.dataset.dev }));
  } else el.innerHTML = `<div class="hspanel dr"><div id="hsBrief"></div>${cv}<h3>البوابات <small id="hsBl"></small></h3><div class="hscar">${g.gates.map(q => `<button type="button" data-car="${q.n}"><b>${q.n}</b><small></small></button>`).join('')}</div><p class="hsnote">اضغط بوابة وتروح لها السيارة، تاخذ 5 ثواني.</p></div>`;
  el.querySelectorAll('[data-car]').forEach(b => b.onclick = () => hsSend({ k: 'car', v: +b.dataset.car }));
  el.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { HTM.tool = b.dataset.tool; el.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x === b)); });
  const t0 = el.querySelector('[data-tool]'); if (t0) t0.click();
  const c = document.getElementById('hsCv');
  if (R === 'look') c.addEventListener('pointerdown', e => { const V = HTM.view; if (!V) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left - V.ox) / V.z, y = (e.clientY - b.top - V.oy) / V.z; if (x < 0 || y < 0 || x > 24 || y > 14) return; hsSend({ k: HTM.tool, ...(HTM.tool === 'ping' ? { k: 'mark' } : {}), x: +x.toFixed(1), y: +y.toFixed(1) }); });
  if (R === 'thief') {
    document.getElementById('hsGrab').onclick = () => hsSend({ k: 'grab' });
    const rb = document.getElementById('hsRun'); rb.onclick = () => { HTM.run = !HTM.run; rb.classList.toggle('on', HTM.run); hsMove(); };
    const j = document.getElementById('hsJoy'), k = j.querySelector('i');
    const mv = e => { const b = j.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } k.style.transform = `translate(${x * r * .6}px,${y * r * .6}px)`; HTM.joy = l < .18 ? null : [x, y]; hsMove(); };
    j.onpointerdown = e => { e.preventDefault(); try { j.setPointerCapture(e.pointerId); } catch {} HTM.jid = e.pointerId; mv(e); }; j.onpointermove = e => { if (HTM.jid === e.pointerId) mv(e); };
    j.onpointerup = j.onpointercancel = () => { HTM.jid = null; HTM.joy = null; k.style.transform = ''; hsMove(); };
  }
  document.getElementById('hsSay').innerHTML = R === 'all' ? '' : (HSP[R] || []).map(t => `<button type="button">${t}</button>`).join('');
  document.querySelectorAll('#hsSay button').forEach(b => b.onclick = () => hsSend({ k: 'say', v: b.textContent }));
}
function hsPad(g) {
  const el = document.getElementById('hsPad'); if (!el) return;
  if (!g.code) { el.innerHTML = ''; return; } if (g.code.open) { el.innerHTML = '<p class="hsnote ok">الخزنة مفتوحة</p>'; return; }
  if (!g.code.on) { el.innerHTML = '<h3>الخزنة</h3><p class="hsnote">اللص لازم يوصل للخزنة أول ويقرا الرموز.</p>'; return; }
  const dr = () => { el.innerHTML = `<h3>رمز الخزنة <small id="hsLk"></small></h3><div class="hscode">${[0, 1, 2, 3].map(i => `<b>${HTM.code[i] || ''}</b>`).join('')}</div><div class="hspad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}<button type="button" data-n="x">امسح</button></div>`;
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { if (b.dataset.n === 'x') HTM.code = HTM.code.slice(0, -1); else if (HTM.code.length < 4) HTM.code += b.dataset.n; if (HTM.code.length === 4) { hsSend({ k: 'code', v: HTM.code }); HTM.code = ''; } dr(); }); hsLive(); };
  dr();
}
function hsBrief(g) {
  const el = document.getElementById('hsBrief'); if (!el) return;
  el.innerHTML = (g.real ? `<div class="hsreal">${hsItem(...g.real)}<div><small>القطعة الأصلية</small><b>${HSSN[g.real[1]]} ${HSCN[g.real[0]]}</b></div></div>` : '') + (g.table ? `<h3>رموز الخزنة</h3><div class="hstbl">${g.table.map(([n, d]) => `<span>${hsSym(n)}<small>${n}</small><b>${d}</b></span>`).join('')}</div>` : '') + (g.ci === 2 ? '<p class="hsnote">ما فيه رموز بهالفصل. ركّز على البوابات.</p>' : '');
}
function hsOverlay(g) {
  const o = document.getElementById('hsOv'), me = S.me, over = S.phase === 'over'; o.hidden = g.sub === 'run' || over; if (o.hidden) { o.innerHTML = ''; return; }
  if (g.sub === 'brief') {
    const st = HSST[g.ci], rd = g.ready.includes(me), by = r => S.players.filter(p => g.roles[p.id] === r);
    o.className = 'hsov brief c' + g.ci;
    o.innerHTML = `<div class="hsbx"><small>الفصل ${g.ci + 1} من 3</small><h2>${st[0]}</h2><p>${st[1]}</p>
      <div class="hsrl">${Object.keys(HSR).map(r => { const L = by(r), h = L.filter(p => !p.bot); return `<button type="button" data-r="${r}" class="${g.role === r ? 'on' : ''}" style="--c:${HSR[r][2]}" ${S.spec || (h.length && r !== 'thief' && g.role !== r) ? 'disabled' : ''}><b>${HSR[r][0]}</b><small>${HSR[r][1]}</small><em>${h.length ? h.map(p => esc(p.name) + (g.ready.includes(p.id) ? ' (جاهز)' : '')).join('، ') : 'بوت'}</em></button>`; }).join('')}</div>
      ${S.spec ? '' : `<button type="button" class="hsgo" ${rd ? 'disabled' : ''}>${rd ? 'ننتظر الباقين' : 'جاهز'}</button>`}</div>`;
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => hsSend({ k: 'role', v: b.dataset.r }));
    const go = o.querySelector('.hsgo'); if (go) go.onclick = () => hsSend({ k: 'ready' }); return;
  }
  const bad = g.sub === 'caught' || (g.sub === 'end' && !g.win); o.className = 'hsov ' + (bad ? 'bad' : 'good');
  o.innerHTML = `<div class="hsbx"><h2>${g.sub === 'clear' ? 'عدّيتوا الفصل!' : bad ? 'إنذار!' : 'هربتوا!'}</h2><p>${bad ? esc(g.why) : g.sub === 'clear' ? 'جهّزوا نفسكم للفصل الجاي' : 'الغنيمة معكم والشرطة وراكم'}</p>${bad ? `<p class="hslf">${g.lives ? `باقي ${g.lives === 1 ? 'محاولة وحدة' : g.lives === 2 ? 'محاولتين' : g.lives + ' محاولات'}، والفصل ينعاد` : 'خلصت المحاولات'}</p>` : ''}</div>`;
}

function renderHeist(body) {
  const g = S.g; if (body.dataset.built !== 'heist' || !document.getElementById('hsW')) hsBuild(body);
  document.getElementById('hsChs').innerHTML = g.chs.map((c, i) => `<span class="${i < g.ci || g.win ? 'dn' : i === g.ci ? 'on' : ''}">${c}</span>`).join('');
  document.getElementById('hsLv').innerHTML = `<span class="hslv" aria-label="باقي ${g.lives} محاولات">${Array.from({ length: g.max }, (_, i) => `<i class="${i < g.lives ? 'on' : ''}"></i>`).join('')}</span><span class="hslt">غنيمة ${g.loot}</span>`;
  const key = g.role + ':' + g.ci; if (HTM.role !== key) { HTM.role = key; HTM.code = ''; HTM.s = HTM.p = null; HTM.cam = null; HTM.fx = []; hsMain(g); }
  hsPad(g); hsBrief(g); hsOverlay(g); hsLive();
  const gl = document.getElementById('hsGoal'); if (gl) gl.innerHTML = g.goal === 'exit' || g.ci === 2 ? 'اطلع من البوابة اللي عندها السيارة' : g.ci === 0 ? 'خذ القطعة الأصلية' : g.safe && g.safe.got ? '' : g.safe && g.safe.open ? 'الخزنة مفتوحة، خذ الغنيمة' : g.safe && g.safe.sym ? `الرموز: ${g.safe.sym.map(n => `<span>${hsSym(n)}${n}</span>`).join('')}` : 'روح للخزنة واضغط خذ';
  if (!HTM.raf) HTM.raf = requestAnimationFrame(hsFrame);
}

// ===== حركة اللص =====
function hsMove() {
  const g = hsG(); if (!g || g.role !== 'thief' || g.sub !== 'run') return; const k = HTM.keys; let x = 0, y = 0;
  if (HTM.joy) [x, y] = HTM.joy; else { x = (k.r ? 1 : 0) - (k.l ? 1 : 0); y = (k.d ? 1 : 0) - (k.u ? 1 : 0); }
  const run = !!(HTM.run || k.s), sig = x.toFixed(1) + y.toFixed(1) + run, t = performance.now(); if (sig === HTM.sent && t - (HTM.st || 0) < 900) return; HTM.sent = sig; HTM.st = t; hsSend({ k: 'mv', x: +x.toFixed(2), y: +y.toFixed(2), r: run ? 1 : 0 });
}
const HSK = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 's', ShiftRight: 's' };
const hsTyping = e => /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '');
addEventListener('keydown', e => { const g = hsG(); if (!g || S.phase !== 'play' || hsTyping(e)) return;
  if (g.role === 'thief') { if (HSK[e.code]) { e.preventDefault(); if (!HTM.keys[HSK[e.code]]) { HTM.keys[HSK[e.code]] = 1; hsMove(); } } else if (['Space', 'KeyE', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); hsSend({ k: 'grab' }); } }
  if (g.role === 'hack' && /^[1-9]$/.test(e.key)) { const b = document.querySelector(`#hsPad [data-n="${e.key}"]`); if (b) b.click(); } });
addEventListener('keyup', e => { if (HSK[e.code] && HTM.keys[HSK[e.code]]) { HTM.keys[HSK[e.code]] = 0; hsMove(); } });
addEventListener('blur', () => { HTM.keys = {}; HTM.joy = null; if (hsG()) hsMove(); });

// ===== الرسم =====
const hsP2 = {}; const hsPath = d => hsP2[d] || (hsP2[d] = new Path2D(d));
function hsFrame() {
  const c = document.getElementById('hsCv'), g = hsG(); if (!g || !document.getElementById('hsW')) { HTM.raf = 0; return; } HTM.raf = requestAnimationFrame(hsFrame);
  if (!c || !g.map || document.hidden) return; const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const x = c.getContext('2d'), now = performance.now(), s = HTM.s, p = HTM.p, a = s && p ? Math.min(1.2, (now - HTM.at) / Math.max(60, Math.min(200, HTM.at - HTM.pat))) : 1;
  const lp = (n, L, i, k) => { const o = L && L.find(q => q[0] === n[0]); return o && Math.hypot(n[1] - o[1], n[2] - o[2]) < 2 ? o[i] + (n[i] - o[i]) * a : n[i]; };
  const la = (n, L) => { const o = L && L.find(q => q[0] === n[0]); if (!o) return n[3]; const d = ((n[3] - o[3]) % 6.2832 + 9.4248) % 6.2832 - 3.1416; return o[3] + d * a; };
  const th = ((s && s.th) || []).map(t => ({ id: t[0], x: lp(t, p && p.th, 1), y: lp(t, p && p.th, 2), a: la(t, p && p.th), sus: t[4], i: t[5] })), me = th.find(t => t.id === S.me), T = g.role === 'thief';
  let z = Math.min(w / 24, h / 14), ox = (w - 24 * z) / 2, oy = (h - 14 * z) / 2;
  if (T) { z = Math.max(z, Math.min(58, Math.max(30, Math.min(w, h) / 9.5))); const f = me || HTM.cam || { x: 3, y: 3 }; HTM.cam = { x: f.x, y: f.y }; const cl = (v, vs, n) => n * z <= vs ? (vs - n * z) / 2 : Math.max(vs - n * z - 20, Math.min(20, vs / 2 - v * z)); ox = cl(f.x, w, 24); oy = cl(f.y, h, 14); }
  HTM.view = { z, ox, oy }; const sk = now - HTM.shake < 500 && !matchMedia('(prefers-reduced-motion: reduce)').matches ? (1 - (now - HTM.shake) / 500) * 7 : 0;
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#0c0a18'; x.fillRect(0, 0, w, h); x.translate(ox + (sk ? (Math.random() - .5) * sk : 0), oy + (sk ? (Math.random() - .5) * sk : 0)); x.scale(z, z);
  const M = g.map, at = (i, j) => (M[j] || '')[i] || '#', bp = g.role === 'drive', dv = {}; (s && s.dv || []).forEach(d => dv[d[0]] = d);
  // الأرض
  for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) { const ch = at(i, j); if (ch === '#') continue; x.fillStyle = bp ? '#16306b' : (i + j) % 2 ? '#3a3266' : '#423a72'; x.fillRect(i, j, 1.02, 1.02); }
  if (!bp) { x.fillStyle = '#7a1f2b'; for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) if (at(i, j) !== '#' && at(i, j + 1) !== '#' && at(i, j - 1) !== '#' && at(i - 1, j) !== '#' && at(i + 1, j) !== '#') x.fillRect(i + .06, j + .06, .88, .88); }
  // الجدران: سطح فاتح وواجهة تحته
  for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) { if (at(i, j) !== '#') continue; if (bp) { x.fillStyle = '#9ec2ff'; x.fillRect(i, j, 1.02, 1.02); x.fillStyle = '#0f2354'; x.fillRect(i + (at(i - 1, j) === '#' ? 0 : .08), j + (at(i, j - 1) === '#' ? 0 : .08), 1 - (at(i - 1, j) === '#' ? 0 : .08) - (at(i + 1, j) === '#' ? -.02 : .08), 1 - (at(i, j - 1) === '#' ? 0 : .08) - (at(i, j + 1) === '#' ? -.02 : .08)); } else { x.fillStyle = '#1b1636'; x.fillRect(i, j, 1.02, 1.02); if (j < 13 && at(i, j + 1) !== '#') { x.fillStyle = '#6f5fb0'; x.fillRect(i, j + .55, 1.02, .47); x.fillStyle = '#ffc928'; x.fillRect(i, j + .55, 1.02, .05); } } }
  const txt = (t, X, Y, sz, col, bg) => { x.font = `800 ${sz}px Tajawal,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (bg) { const W = Math.max(sz * 1.5, x.measureText(t).width + sz * .7); x.fillStyle = bg; x.beginPath(); x.roundRect(X - W / 2, Y - sz * .75, W, sz * 1.5, sz * .4); x.fill(); } x.fillStyle = col; x.fillText(t, X, Y + sz * .06); };
  // البوابات
  (g.gates || []).forEach(q => { const here = s && s.car === q.n, pol = s && s.block === q.n; x.fillStyle = pol ? '#e8362d' : here ? '#2fae78' : '#c9a24a'; x.fillRect(q.x - .5, q.y - .5, 1, 1); txt(String(q.n), q.x, q.y, .62, '#fff'); if (bp || g.role === 'all') { if (here) hsCar(x, q.x + (q.x < 2 ? 1.5 : -1.5), q.y); if (pol) { x.fillStyle = Math.sin(now / 120) > 0 ? '#ff4a3a' : '#4a7bff'; x.beginPath(); x.arc(q.x + (q.x < 2 ? .95 : -.95), q.y - .35, .2, 0, 7); x.fill(); } } });
  // الأبواب والليزر
  const lz = {}; for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) { const ch = at(i, j); if ('ABCD'.includes(ch)) { const o = dv[ch] && dv[ch][1] > 0; x.fillStyle = o ? '#2fae7855' : '#8a5a2b'; const v = at(i, j - 1) === '#'; if (o) { x.fillRect(v ? i + .36 : i, v ? j : j + .36, v ? .28 : .16, v ? .16 : .28); } else { x.fillRect(v ? i + .3 : i, v ? j : j + .3, v ? .4 : 1, v ? 1 : .4); x.fillStyle = '#5a3515'; x.fillRect(v ? i + .3 : i + .47, v ? j + .47 : j + .3, v ? .4 : .06, v ? .06 : .4); } if (!bp || 1) txt({ A: 'أ', B: 'ب', C: 'ج', D: 'د' }[ch], i + .5, j + .5, .46, '#16130f', o ? '#7fe0a8' : '#ffc928'); }
    if ('xy'.includes(ch)) { const o = dv[ch] && dv[ch][1] > 0; if (!o) { const f = .75 + Math.sin(now / 90 + j) * .15; x.fillStyle = `rgba(255,50,60,${.22 * f})`; x.fillRect(i + .2, j, .6, 1.02); x.fillStyle = `rgba(255,90,90,${f})`; x.fillRect(i + .46, j, .08, 1.02); } if (!lz[ch]) lz[ch] = [i, j, o]; } }
  Object.entries(lz).forEach(([k, [i, j, o]]) => txt('ليزر ' + ({ x: 1, y: 2 })[k], i + .5, j + .4, .34, '#fff', o ? '#2fae78' : '#c2202c'));
  // القطع والخزنة
  (g.items || []).forEach(([X, Y, c, si, got]) => { x.fillStyle = '#0005'; x.beginPath(); x.ellipse(X, Y + .4, .45, .16, 0, 0, 7); x.fill(); x.fillStyle = '#d8d2ee'; x.beginPath(); x.roundRect(X - .4, Y - .22, .8, .66, .1); x.fill(); x.fillStyle = '#a99fd0'; x.fillRect(X - .4, Y + .2, .8, .24); if (got) return; if (c < 0) { txt('؟', X, Y - .15, .5, '#16130f'); return; } x.save(); x.translate(X - .42, Y - .72 + Math.sin(now / 500 + X) * .03); x.scale(.035, .035); x.fillStyle = HSCOL[c]; x.strokeStyle = '#16130f'; x.lineWidth = 1.8; x.lineJoin = 'round'; const P = hsPath(HSI.s[si]); x.fill(P); x.stroke(P); x.restore(); });
  if (g.safe) { const q = g.safe; x.fillStyle = '#8b93a8'; x.beginPath(); x.roundRect(q.x - .48, q.y - .48, .96, .96, .12); x.fill(); x.fillStyle = q.open ? '#2a2110' : '#59607a'; x.beginPath(); x.roundRect(q.x - .36, q.y - .36, .72, .72, .08); x.fill(); if (q.open) { if (!q.got) { x.fillStyle = '#ffc928'; for (const [a1, b1] of [[-.18, .1], [.02, .12], [.18, .08], [-.06, -.06], [.1, -.05]]) { x.beginPath(); x.arc(q.x + a1, q.y + b1, .11, 0, 7); x.fill(); } } } else { x.strokeStyle = '#e8ecf6'; x.lineWidth = .07; x.beginPath(); x.arc(q.x, q.y, .19, 0, 7); x.moveTo(q.x - .28, q.y); x.lineTo(q.x + .28, q.y); x.moveTo(q.x, q.y - .28); x.lineTo(q.x, q.y + .28); x.stroke(); } }
  // مخاريط النظر
  const cone = (X, Y, A, R, H, col) => { x.beginPath(); x.moveTo(X, Y); for (let k = 0; k <= 22; k++) { const q = A - H + H * 2 * k / 22; let d = 0; for (; d < R; d += .12) { const i = X + Math.cos(q) * d, j = Y + Math.sin(q) * d, ch = at(i | 0, j | 0); if (ch === '#' || ('ABCD'.includes(ch) && !(dv[ch] && dv[ch][1] > 0) && d > .5)) break; } x.lineTo(X + Math.cos(q) * d, Y + Math.sin(q) * d); } x.closePath(); const gr = x.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, col + 'bb'); gr.addColorStop(1, col + '18'); x.fillStyle = gr; x.fill(); };
  (g.dev || []).filter(d => d.k === 'cam' && d.x != null && dv[d.id]).forEach(d => { const q = dv[d.id], off = q[1] > 0; if (!off) cone(d.x, d.y, q[2], 5, .5, '#59d8ff'); x.save(); x.translate(d.x, d.y); x.rotate(q[2]); x.fillStyle = off ? '#5a5a68' : '#e8f6ff'; x.fillRect(-.24, -.15, .42, .3); x.fillStyle = '#16130f'; x.fillRect(.16, -.09, .12, .18); x.restore(); txt(d.n.replace('كاميرا ', ''), d.x, d.y - .42, .32, '#16130f', off ? '#9a9aa8' : '#59d8ff'); });
  const gd = ((s && s.gd) || []).map(q => ({ i: q[0], x: lp(q, p && p.gd, 1), y: lp(q, p && p.gd, 2), a: la(q, p && p.gd), l: q[4] }));
  gd.forEach(q => cone(q.x, q.y, q.a, 4.6, .62, q.l ? '#ff8a3a' : '#ffe27a')); gd.forEach(q => hsMan(x, q.x, q.y, q.a, '#2a4fd0', '#0f1f5a', now, q.l)); th.forEach(q => hsMan(x, q.x, q.y, q.a, HSTH[q.i % 5], '#16130f', now, 0, 1));
  // ظلام اللص
  if (T && me) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const D = HTM.dk || (HTM.dk = document.createElement('canvas')); if (D.width !== c.width || D.height !== c.height) { D.width = c.width; D.height = c.height; } const k = D.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, D.width, D.height); k.fillStyle = 'rgba(6,4,18,.9)'; k.fillRect(0, 0, D.width, D.height); k.globalCompositeOperation = 'destination-out'; const cx = (ox + me.x * z) * dpr, cy = (oy + me.y * z) * dpr, R = 4.6 * z * dpr, gr = k.createRadialGradient(cx, cy, R * .3, cx, cy, R); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#0000'); k.fillStyle = gr; k.fillRect(0, 0, D.width, D.height); x.drawImage(D, 0, 0); x.restore(); }
  // علامات المراقب
  ((s && s.mk) || []).forEach(([X, Y, k]) => { const f = (now / 900) % 1; x.strokeStyle = k === 'warn' ? '#ff5a4a' : '#6fd3ff'; x.lineWidth = .09; x.beginPath(); x.arc(X, Y, .3 + f * .5, 0, 7); x.globalAlpha = 1 - f * .7; x.stroke(); x.globalAlpha = 1; txt(k === 'warn' ? '!' : '•', X, Y, .55, '#fff', k === 'warn' ? '#d3261b' : '#1a78b8'); });
  // تأثيرات
  HTM.fx = HTM.fx.filter(f => now - f.at < 1200); HTM.fx.forEach(f => { const k = (now - f.at) / 1200; x.globalAlpha = 1 - k; if (f.k === 'take') { x.fillStyle = '#ffc928'; for (let i = 0; i < 14; i++) { const q = i * .449; x.beginPath(); x.arc(f.x + Math.cos(q) * k * 2.2, f.y + Math.sin(q) * k * 2.2, .11 * (1 - k * .5), 0, 7); x.fill(); } } else { x.strokeStyle = '#ffffff'; x.lineWidth = .1; for (const r of [0, .3]) { x.beginPath(); x.arc(f.x, f.y, Math.max(0, k - r) * 5, 0, 7); x.stroke(); } } x.globalAlpha = 1; });
  // انتباه الحراس
  th.forEach(q => { if (q.sus > .04) { x.fillStyle = '#0009'; x.fillRect(q.x - .5, q.y - .85, 1, .16); x.fillStyle = q.sus > .6 ? '#ff3a2a' : '#ffc928'; x.fillRect(q.x - .5, q.y - .85, q.sus, .16); } });
  if (T && me && me.sus > .04) { x.setTransform(dpr, 0, 0, dpr, 0, 0); const gr = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .7); gr.addColorStop(0, '#f000'); gr.addColorStop(1, `rgba(255,20,20,${me.sus * .75})`); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
  if (T) { const b = document.getElementById('hsGrab'); if (b && me) { const n = (g.items || []).some(q => !q[4] && Math.hypot(q[0] - me.x, q[1] - me.y) < 1.6) || (g.safe && !g.safe.got && Math.hypot(g.safe.x - me.x, g.safe.y - me.y) < 1.7); b.classList.toggle('hot', !!n); } if (HTM.sent && now - (HTM.st || 0) > 1000) hsMove(); }
}
function hsMan(x, X, Y, A, col, dk, now, al, hood) {
  x.fillStyle = '#0006'; x.beginPath(); x.ellipse(X, Y + .12, .36, .3, 0, 0, 7); x.fill(); x.save(); x.translate(X, Y); x.rotate(A);
  x.fillStyle = dk; x.beginPath(); x.ellipse(0, 0, .24, .38, 0, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.ellipse(-.02, 0, .18, .31, 0, 0, 7); x.fill();
  if (!hood) { x.fillStyle = '#ffe9a0'; x.fillRect(.2, .16, .24, .09); } x.fillStyle = hood ? dk : '#f0c49a'; x.beginPath(); x.arc(.03, 0, .19, 0, 7); x.fill(); x.fillStyle = hood ? col : dk; if (hood) x.fillRect(.09, -.13, .08, .26); else { x.beginPath(); x.arc(-.02, 0, .18, 1.2, 5.1); x.fill(); } x.restore();
  if (al) { x.fillStyle = '#ff8a3a'; x.font = '800 .6px Tajawal,sans-serif'; x.textAlign = 'center'; x.fillText('؟', X, Y - .5); }
}
function hsCar(x, X, Y) { x.fillStyle = '#ff9bb3'; x.beginPath(); x.roundRect(X - .75, Y - .36, 1.5, .72, .22); x.fill(); x.fillStyle = '#16130f'; x.beginPath(); x.roundRect(X - .35, Y - .28, .65, .56, .1); x.fill(); x.fillStyle = '#ffe27a'; x.fillRect(X + .62, Y - .28, .12, .16); x.fillRect(X + .62, Y + .12, .12, .16); }
