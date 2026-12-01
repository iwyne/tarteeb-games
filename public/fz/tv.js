// فوازير ترتيب · شاشة العرض (/fz/tv): نفس تصاميم الفوازير، تتحرك من لوحة المقدم. علي يشاركها بالديسكورد.
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = n => String(n); // الأرقام إنجليزية مثل باقي الموقع (الصفر العربي يبان نقطة)
  const arn = n => ar(Math.round(+n || 0));
  const tok = () => { try { return (JSON.parse(localStorage.getItem('tarteeb-staff')) || {}).tok || ''; } catch { return ''; } };
  const B = window.FZB, ST0 = $('#st'), EMBED = /[?&]embed=1/.test(location.search); // embed: داخل صفحة المتسابق، بدون صوت
  if (EMBED) { $('#gate').remove(); document.body.style.background = 'transparent'; }
  let WS, ST = null, skew = 0, SCN = '', root = null, introAt = 0, lastCue = 0;

  // المسرح ١٢٨٠×٧٢٠ يتكبّر على قد النافذة
  const fit = () => { const k = Math.min(innerWidth / 1280, innerHeight / 720); ST0.style.transform = `translate(-50%,-50%) scale(${k})`; };
  addEventListener('resize', fit); fit();

  // ===== الصوت (هنا بس، عشان ما يتكرر عند الناس) =====
  let AC = null; const intro = new Audio('/fz/intro.mp3'), bmus = new Audio('/fz/break.mp3'); bmus.loop = true;
  if ($('#gate')) $('#gate').onclick = () => { try { AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch {} intro.load(); $('#gate').remove(); };
  function tone(f, d = .15, type = 'square', v = .08, at = 0) { if (!AC || EMBED || !VOL().f) return; v *= VOL().f; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); }
  const VOL = () => { const V = (ST && ST.vol) || { mus: 80, fx: 90 }; return V.mute ? { m: 0, f: 0 } : { m: V.mus / 100, f: V.fx / 100 }; };
  const play = a => { if (EMBED || !VOL().m) return; try { a.currentTime = 0; a.volume = VOL().m; a.play().catch(() => {}); } catch {} };
  // مؤثرات رمضانية (دربوكة ورق وقانون على مقام الحجاز، والمدفع لما يخلص الوقت) من public/fz/sfx
  const FX = {}; ['ok', 'no', 'rev', 'q', 'open', 'buzz', 'spin', 'drum', 'win', 'time', 'seg'].forEach(k => { const a = new Audio('/fz/sfx/' + k + '.mp3'); a.preload = 'auto'; FX[k] = a; });
  const fx = (k, alt) => { if (EMBED) return; const a = FX[k]; if (!a) return alt && alt(); try { if (!VOL().f) return; const b = a.cloneNode(); b.volume = (k === 'spin' ? .7 : .9) * VOL().f; b.play().catch(() => alt && alt()); } catch { alt && alt(); } };
  const SFX0 = {
    buzz: () => { tone(220, .35, 'sawtooth', .12); tone(330, .35, 'sawtooth', .08); },
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, .18, 'triangle', .12, i * .09)),
    no: () => { tone(180, .4, 'square', .09); tone(150, .45, 'square', .07, .12); },
    time: () => tone(110, .7, 'sawtooth', .1), open: () => tone(880, .08, 'sine', .1), q: () => tone(660, .12, 'triangle', .08),
    rev: () => [392, 523].forEach((f, i) => tone(f, .2, 'triangle', .1, i * .12)),
    spin: () => { for (let i = 0; i < 30; i++) tone(1200, .03, 'square', .05, 6 * Math.pow(i / 30, 2.2)); },
    drum: () => { for (let i = 0; i < 10; i++) tone(90, .08, 'triangle', .14, i * .07); },
    intro: () => { introAt = Date.now(); play(intro); },
    win: () => { play(intro); [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .12, i * .14)); }
  };
  const SFX = { ...Object.fromEntries(['ok', 'no', 'rev', 'q', 'open', 'buzz', 'spin', 'drum', 'time', 'seg'].map(k => [k, () => fx(k, SFX0[k])])), intro: SFX0.intro, win: () => { fx('win'); setTimeout(() => play(intro), 4200); } };
  function cues() {
    const c = ST.cue; if (!c || c.at <= lastCue) return; const first = lastCue === 0; lastCue = c.at;
    const age = Date.now() + skew - c.at; if (age > 4000 && !(c.c === 'intro' && age < 15000)) return;
    if (c.c === 'intro') { introAt = Date.now() - (first ? age : 0); if (!first || age < 2000) play(intro); return; }
    if (SFX[c.c]) SFX[c.c]();
  }

  // ===== المشاهد =====
  const fill = (h, o) => h.replace(/\{\{(\w+)\}\}/g, (_, k) => o[k] != null ? o[k] : '');
  const photo = (n, big) => ST && ST.phs && ST.phs[(n || '').trim()] ? `<img class="ph" src="${esc(ST.phs[n.trim()])}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : `<span style="font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:${big || 110}px;line-height:1;color:#f1e7c6;opacity:.55">${esc((n || '؟').trim().charAt(0))}</span>`;
  const cs = () => { const c = ST.cs.length ? ST.cs : (ST.next && ST.next.cs || []).map(n => ({ n, s: 0, key: n })); return [c[0] || { n: '؟', s: 0 }, c[1] || { n: '؟', s: 0 }]; };
  const tag = () => { const n = ST.on ? ST.night : ST.next ? ST.next.n : 1, t = ST.on ? ST.title : ST.next && ST.next.t; return `الليلة ${ar(n)}${t ? ' · ' + esc(t) : ''}`; };
  function mount(key, css, html) {
    const old = ST0.querySelector('.sc:not(.old)'); if (old) { old.classList.add('old'); setTimeout(() => old.remove(), 520); }
    const host = document.createElement('div'); host.className = 'sc'; ST0.appendChild(host);
    root = host.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${css}</style>${html}`; SCN = key;
    fixPh(root);
  }
  const q = s => root && root.querySelector(s);
  function fixPh(r) { r.querySelectorAll('img.ph').forEach(i => { const p = i.parentElement; if (p.classList.contains('in')) { p.style.inset = '0'; p.style.border = '0'; p.style.borderRadius = '4px'; p.style.overflow = 'hidden'; } else { if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; p.style.overflow = 'hidden'; } }); }

  function sceneIntro() {
    const [a, b] = cs();
    mount('intro' + introAt, B.intro[0], fill(B.intro[1], { tag: tag(), n1: esc(a.n), n2: esc(b.n), ph1: photo(a.n), ph2: photo(b.n) }));
    const gone = Date.now() - introAt; if (gone > 300) root.querySelectorAll('.L').forEach(e => e.style.animationDelay = `-${gone / 1000}s`); // لو فتحت الشاشة بنص الانترو
  }
  function sceneWait() {
    const [a, b] = cs();
    mount('wait', B.wait[0] + '.clk{font-size:60px!important}', fill(B.wait[1], { tag: tag(), wlbl: '', clock: '', ph1: photo(a.n, 80), ph2: photo(b.n, 80), n1: esc(a.n), n2: esc(b.n), pr1: '', pr2: '', prw: 50, prh: '' }));
    waitUp();
  }
  function waitUp() {
    const [a, b] = cs(), P = ST.pred.n || {}, A = P[a.key] || 0, Bn = P[b.key] || 0, tot = A + Bn;
    const lbl = root.querySelector('span[style*="font-size:20px"]'), clk = root.querySelector('span[style*="Baloo"][style*="font-size:76px"]');
    const at = !ST.on && ST.next && ST.next.at, box = clk && clk.parentElement;
    if (ST.on) { if (lbl) lbl.textContent = 'الحلقة بتبدأ'; if (clk) clk.textContent = 'يلا!'; if (box) box.style.display = ''; }
    else if (at) { const tickW = () => { const x = Math.max(0, Math.round((at - (Date.now() + skew)) / 1000)); if (lbl) lbl.textContent = x ? 'الحلقة تبدأ بعد' : 'الحلقة بتبدأ'; if (clk) clk.textContent = x ? (x >= 3600 ? Math.floor(x / 3600) + ':' : '') + String(Math.floor(x % 3600 / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0') : 'الحين!'; }; tickW(); clearInterval(waitUp.h); waitUp.h = setInterval(() => { if (SCN.startsWith('wait')) tickW(); else clearInterval(waitUp.h); }, 500); if (box) box.style.display = ''; }
    else { clearInterval(waitUp.h); if (lbl) lbl.textContent = ''; if (box) box.style.display = 'none'; }
    const pr = q('.pred'); if (!pr) return; pr.style.display = ST.on && (ST.pred.open || tot) ? 'flex' : 'none';
    const sp = pr.querySelectorAll('span'); const pa = tot ? Math.round(A / tot * 100) : 50;
    if (sp[0]) sp[0].textContent = `توقعات الجمهور: ${ar(pa)}٪ ${a.n}`; if (sp[1]) sp[1].textContent = `${ar(100 - pa)}٪ ${b.n}`;
    if (sp[2]) sp[2].textContent = ST.pred.open ? 'توقّع الفايز من صفحة الفوازير، والتوقع الصح ياخذ نقاط' : 'انقفلت التوقعات';
    const bar = pr.querySelector('div[style*="height:100%"]'); if (bar) bar.style.width = pa + '%';
  }

  // شاشة السؤال: مبنية على لوحة Main
  const MAINCSS = `.fr{height:300px;border:8px solid #f1e7c6;border-radius:12px;background:#4c6330;position:relative;overflow:hidden;box-sizing:border-box;transition:opacity .3s}
.fr.lock{animation:buzz 1.1s ease-out infinite}.fr.out{opacity:.45}
.fr .in{position:absolute;inset:34px 18px 18px;border:3px dashed rgba(241,231,198,.45);border-radius:10px;display:grid;place-items:center}
.fr img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#2e2a1c}
.dots{position:absolute;top:18px;right:14px;left:14px;display:flex;justify-content:space-between}.dots i{width:7px;height:7px;border-radius:50%;background:#f2cf63;animation:blink 1.6s infinite}
.plate{margin:-4px auto 0;width:200px;height:60px;background:#f1e7c6;border-radius:0 0 18px 18px;display:grid;place-items:center;position:relative}
.plate b{font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:40px;line-height:1}
.nm{display:block;text-align:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:24px;color:#f1e7c6;margin-top:6px}
.tg{position:absolute;top:-14px;left:-10px;border:3px solid #2e2a1c;border-radius:8px;padding:2px 12px;font-weight:800;font-size:16px;animation:pop .6s both;z-index:3}
.plus{position:absolute;top:-30px;right:-34px;background:#f2cf63;border:3px solid #2e2a1c;border-radius:999px;padding:0 12px;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:22px;animation:plus 1.8s both}
.plus.neg{background:#e98a3b}
.dbl{position:absolute;bottom:-14px;left:-12px;background:#e98a3b;border:3px solid #2e2a1c;border-radius:8px;padding:0 10px;font-weight:800;font-size:15px;transform:rotate(-6deg)}
.card{position:absolute;left:300px;right:380px;bottom:40px;min-height:186px;max-height:330px;background:#f1e7c6;border-radius:14px;padding:18px 26px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;animation:rise .7s .2s both}
.qt{flex:1;display:flex;align-items:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;line-height:1.25;animation:wipe 1.1s .3s both}
.ops{display:flex;gap:12px;flex-wrap:wrap}.ops span{border:3px solid #2e2a1c;border-radius:10px;padding:0 14px;font-weight:800;font-size:20px;background:#fff8e6}.ops span.ok{background:#f2cf63}
.opl{text-align:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:40px;line-height:1.2;color:#607a3b}.opl span{display:inline-block;white-space:nowrap;animation:chIn .45s both}.opl b{color:#2e2a1c;font-weight:800}
.qt.big{justify-content:center;font-size:52px!important;color:#607a3b;animation:apop2 .6s cubic-bezier(.2,1.4,.4,1) both}@keyframes apop2{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.chs{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}.chs span{display:flex;align-items:center;gap:10px;border:3px solid #2e2a1c;border-radius:12px;padding:2px 12px;background:#fff8e6;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:22px;line-height:1.3;animation:chIn .45s both}.chs span i{font-style:normal;width:30px;height:30px;border-radius:50%;background:#607a3b;color:#f1e7c6;display:grid;place-items:center;font-size:17px;flex:none}
.chs span.ok{background:#f2cf63;animation:chIn .45s both,okp .6s .1s both}.chs span.no{opacity:.4}.chs.one span{grid-column:1/-1}
@keyframes chIn{from{transform:translateY(14px) scale(.9);opacity:0}to{transform:none;opacity:1}}@keyframes okp{50%{transform:scale(1.06)}}
.tb{height:8px;border-radius:6px;background:#dccfa6;overflow:hidden;direction:ltr}.tb i{display:block;height:100%;background:#607a3b;width:0}
.ans{position:absolute;top:-30px;left:50%;transform:translateX(-50%);background:#f2cf63;border:4px solid #2e2a1c;border-radius:12px;padding:2px 24px;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:30px;white-space:nowrap;animation:apop .6s cubic-bezier(.2,1.5,.4,1) both}
@keyframes apop{from{transform:translateX(-50%) scale(0) rotate(-8deg)}to{transform:translateX(-50%) scale(1) rotate(-2deg)}}
@keyframes avbob{0%,100%{transform:translateX(-50%) rotate(-3deg)}50%{transform:translateX(-50%) translateY(-4px) rotate(2deg)}}
.open{position:absolute;top:-16px;right:20px;background:#607a3b;color:#f1e7c6;border:3px solid #2e2a1c;border-radius:999px;padding:0 14px;font-weight:800;font-size:15px;animation:blink 1s infinite}`;
  const AV = { 'علي': '/fz/av-ali.webp' }; // الشخصية الكرتونية تحت إطار المقدم (مثل أبو عمر)
  function sceneMain() {
    const C = B.main, [a, b] = cs();
    const frame = (c, i) => `<div style="position:relative" id="c${i}"><div class="fr"><div class="dots">${'<i></i>'.repeat(6)}</div><div class="in">${photo(c.n)}</div></div><div class="plate"><b>${arn(c.s)}</b></div><span class="nm">${esc(c.n)}</span></div>`;
    const html = `<div dir="rtl" style="width:1280px;height:720px;position:relative;overflow:hidden;background:#607a3b;font-family:Tajawal,sans-serif;color:#2e2a1c">
      <div id="row" style="position:absolute;top:34px;right:40px;left:40px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:34px;transition:grid-template-columns .5s">
        ${frame(a, 0)}
        <div style="position:relative"><svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46" style="position:absolute;top:-26px;left:50%;margin-left:-23px;transform-origin:23px 0;animation:sway 4s ease-in-out infinite;z-index:2"><path d="M30 5C17 6 8 17 10 29c2 11 13 17 24 13-8-1-15-8-15-18 0-9 5-16 11-19z" fill="#f2cf63" stroke="#2e2a1c" stroke-width="2.5" stroke-linejoin="round"></path></svg>
          <div class="fr" id="mid"><div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 46px,rgba(241,231,198,.06) 46px 48px)"></div><div class="in" id="midin"></div></div>
          ${AV[ST.host || 'علي'] ? `<img src="${AV[ST.host || 'علي']}" alt="" style="position:absolute;left:50%;top:222px;height:150px;transform:translateX(-50%) rotate(-3deg);z-index:3;animation:avbob 3.2s ease-in-out infinite">` : `<div style="margin:-22px auto 0;width:160px;height:44px;background:#f1e7c6;border:3px solid #2e2a1c;border-radius:999px;display:grid;place-items:center;position:relative;z-index:2"><span style="font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:20px">${esc(ST.host || 'علي')} يقدّم</span></div>`}</div>
        ${frame(b, 1)}
      </div>
      <div style="position:absolute;right:40px;bottom:40px;width:300px;display:flex;flex-direction:column;align-items:center;gap:6px">
        <span style="font-family:Blaka,sans-serif;font-size:64px;line-height:1.15;color:transparent;background:linear-gradient(105deg,#f2cf63 0 42%,#fffbe8 46% 52%,#f2cf63 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;animation:shine 2.6s ease-in-out infinite;-webkit-text-stroke:2px #2e2a1c;paint-order:stroke fill;white-space:nowrap">فوازير ترتيب</span>
        <span style="background:#f2cf63;border:3px solid #2e2a1c;border-radius:8px;padding:2px 14px;font-weight:800;font-size:16px;transform:rotate(-3deg)">${tag()}</span></div>
      <div class="card" id="card"></div>
      ${C[1].cloud}</div>`;
    mount('main', C[0] + MAINCSS, html); QID = ''; mainUp();
  }
  let QID = '', PLUS = 0;
  function mainUp() {
    const s = ST, b = s.buzz, two = cs();
    two.forEach((c, i) => {
      const el = q('#c' + i); if (!el) return; const fr = el.querySelector('.fr');
      fr.classList.toggle('lock', !!(b && b.lock && b.lock === c.key)); fr.classList.toggle('out', !!(b && b.tried.includes(c.key)) && !s.rev);
      el.querySelector('.plate b').textContent = arn(c.s); el.querySelector('.nm').textContent = c.n;
      let t = el.querySelector('.tg'); const want = b && b.lock === c.key && !s.rev ? ['ضغط الزر', '#e98a3b'] : b && b.tried.includes(c.key) && !s.rev ? ['غلط', '#f1e7c6'] : s.solo && s.solo.key === c.key && !s.rev ? ['سؤاله', '#f2cf63'] : null;
      if (want && (!t || t.textContent !== want[0])) { if (t) t.remove(); el.insertAdjacentHTML('beforeend', `<span class="tg" style="background:${want[1]}">${want[0]}</span>`); } else if (!want && t) t.remove();
      let d = el.querySelector('.dbl'); if (c.dbl && !d) el.querySelector('.plate').insertAdjacentHTML('beforeend', '<span class="dbl">دبل</span>'); else if (!c.dbl && d) d.remove();
      if (s.last && s.last.key === c.key && s.last.at > PLUS && Date.now() + skew - s.last.at < 2500) { const p = el.querySelector('.plate'); p.insertAdjacentHTML('beforeend', `<span class="plus ${s.last.d < 0 ? 'neg' : ''}">${s.last.d > 0 ? '+' : '−'}${arn(Math.abs(s.last.d))}</span>`); setTimeout(() => { const x = p.querySelector('.plus'); if (x) x.remove(); }, 1900); }
    });
    if (s.last) PLUS = Math.max(PLUS, s.last.at);
    const Q = s.q, card = q('#card'), mid = q('#midin'); if (!card) return;
    const want = Q && Q.img ? `<img src="${esc(Q.img)}" alt="">` : photo(s.host || 'علي'); if (mid.dataset.k !== want) { mid.dataset.k = want; mid.innerHTML = want; mid.style.inset = ''; mid.style.border = ''; if (Q && Q.img) { mid.style.inset = '0'; mid.style.border = '0'; } fixPh(root); }
    const row = q('#row'); if (row) row.style.gridTemplateColumns = Q && Q.img ? '.8fr 1.9fr .8fr' : '1fr 1fr 1fr';
    const sig = JSON.stringify([Q && Q.id, s.rev, s.bet, Q && Q.op, s.solo]); const opsOnly = QID && sig !== QID && JSON.parse(QID)[0] === (Q && Q.id);
    if (sig !== QID) {
      const fresh = !opsOnly; QID = sig;
      let body = '';
      if (!Q) body = `<span class="qt" style="font-size:44px">جاهزين؟</span>`;
      else if (s.bet && s.bet.st === 'wager') body = `<span class="qt" style="font-size:38px;animation:none">كل متسابق يحدد كم يراهن قبل ما يشوف السؤال</span>`;
      else { const L = Q.q.length, k = Q.op && Q.op.length ? .85 : 1, fs = Math.round((L > 70 ? 28 : L > 45 ? 34 : 44) * k); body = `<span class="qt" style="font-size:${fs}px;${fresh ? '' : 'animation:none'}">${esc(Q.q)}</span>${Q.op && Q.op.length ? `<div class="opl" dir="${Q.op.every(o => /^[\d\s.,٠-٩]+$/.test(o)) ? 'ltr' : 'rtl'}" style="font-size:${(t => t > 34 ? 26 : t > 24 ? 32 : 40)(Q.op.join('').length + Q.op.length * 3)}px">${Q.op.map((o, i) => `<span style="animation-delay:${i * .15}s">${esc(o)}</span>`).join('<b> - </b>')}</div>` : ''}`; }
      if (Q && s.rev && !s.bet) body = `<span class="qt big">الاجابة: ${esc(Q.a)}</span>`; // نفس طريقة الكشف: السؤال يروح ويطلع الجواب كبير
      const wag = s.bet ? `<div class="ops">${two.map(c => { const w = s.bet.w[c.key], an = s.bet.ans[c.key], mk = s.bet.mk[c.key]; return `<span>${esc(c.n)}: ${w == null ? '...' : w === true ? 'جاهز' : arn(w)}${s.bet.st === 'done' && typeof an === 'string' ? ' · ' + esc(an) + (mk == null ? '' : mk ? ' ✓' : ' ✗') : ''}</span>`; }).join('')}</div>` : '';
      const lbl = Q ? `${esc(Q.sn)} ${ar(s.qi + 1)} / ${ar(s.qn)}${Q.v ? ' · ' + arn(Q.v) : ''}` : '';
      card.innerHTML = `<svg aria-hidden="true" width="30" height="30" viewBox="-17 -17 34 34" style="position:absolute;top:-13px;right:-11px;animation:tw 2.4s .6s ease-in-out infinite"><path d="M0-15C2-3 3-2 15 0C3 2 2 3 0 15C-2 3-3 2-15 0C-3-2-2-3 0-15Z" fill="#f2cf63" stroke="#2e2a1c" stroke-width="2" stroke-linejoin="round"></path></svg>
        <div style="display:flex;justify-content:space-between;align-items:center"><span style="display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px">${Q && Q.by ? `<span style="width:28px;height:28px;border-radius:50%;background:#607a3b;color:#f1e7c6;display:grid;place-items:center;font-size:14px">${esc(Q.by.charAt(0))}</span>من ${esc(Q.by)}` : s.solo ? `سؤال خاص لـ${esc((two.find(c => c.key === s.solo.key) || {}).n || '')}` : ''}</span><span style="font-weight:800;font-size:15px;color:#607a3b">${lbl}</span></div>
        ${body}${wag}<div class="tb"><i id="tb"></i></div>${s.rev && Q && s.bet ? `<span class="ans">${esc(Q.a)}</span>` : ''}<span class="open" id="open" hidden>الزر مفتوح</span>`;
    }
    const op = q('#open'); if (op) op.hidden = !(b && b.open && !b.lock && !s.rev);
  }

  function sceneWheel() {
    const W = ST.wheel, C = B.wheel, c = ST.cs.find(x => x.key === W.key) || { n: '', s: 0 }, N = ST.wheelSegs.length;
    const R = 360 * 4 + ((360 - (22.5 + 45 * W.i)) % 360 + 360) % 360, left = W.at + W.ms - (Date.now() + skew), dur = Math.max(0, left - 200);
    const css = C[0] + `@keyframes spinTo{from{transform:rotate(0)}to{transform:rotate(${R}deg)}}@keyframes resIn{0%{transform:scale(0) rotate(-20deg)}70%{transform:scale(1.25) rotate(4deg)}100%{transform:scale(1) rotate(-3deg)}}@keyframes glowIn{from{opacity:0}to{opacity:1}}`;
    const html = `<div dir="rtl" style="width:1280px;height:720px;position:relative;overflow:hidden;background:#607a3b;font-family:Tajawal,sans-serif;color:#2e2a1c">${C[1].stars}
      <div style="position:absolute;top:44px;right:60px;display:flex;flex-direction:column;align-items:flex-start;gap:16px;width:380px">
        <span style="font-family:Blaka,sans-serif;font-size:54px;line-height:1.15;color:transparent;background:linear-gradient(105deg,#f2cf63 0 42%,#fffbe8 46% 52%,#f2cf63 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;animation:shine 2.6s ease-in-out infinite;-webkit-text-stroke:2px #2e2a1c;paint-order:stroke fill;white-space:nowrap">فوازير ترتيب</span>
        <span style="font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:54px;line-height:1.05;color:#f1e7c6">عجلة الحظ</span>
        <span style="color:#f1e7c6;font-weight:700;font-size:18px;line-height:1.6">نقاط، دبل، سرقة، أو سؤال خاص… العجلة تقرر.</span>
        <div style="margin-top:14px;background:#f1e7c6;border:5px solid #2e2a1c;border-radius:16px;padding:16px 22px;display:flex;flex-direction:column;gap:6px;width:300px">
          <span style="font-weight:800;font-size:16px;color:#607a3b">دور ${esc(c.n)} تدوّر</span>
          <span id="ws" style="font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:56px;line-height:62px">${arn(c.s)}</span></div></div>
      <div style="position:absolute;left:150px;top:70px;width:520px;height:580px">
        <div style="position:absolute;left:0;top:0;width:520px;height:520px;animation:spinTo ${dur}ms cubic-bezier(.12,.7,.18,1) both">${C[1].svg}</div>
        <div style="position:absolute;left:230px;top:-26px;width:60px;height:70px;transform-origin:30px 14px;animation:tick ${Math.max(dur, 1) * 9 / 6.2 / 1000}s both">${C[1].ptr}</div>
        <div style="position:absolute;left:186px;top:-10px;width:148px;height:120px;border-radius:50%;background:radial-gradient(closest-side,rgba(242,207,99,.7),transparent);animation:glowIn .4s ${dur}ms both;pointer-events:none"></div>
        <div style="position:absolute;left:150px;top:206px;width:220px;display:grid;place-items:center;animation:resIn .6s ${dur}ms both"><span style="background:#f2cf63;border:5px solid #2e2a1c;border-radius:14px;padding:6px 26px;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:${ST.wheelSegs[W.i].length > 6 ? 44 : 60}px;line-height:1.1;white-space:nowrap">${esc(ST.wheelSegs[W.i])}</span></div>
      </div></div>`;
    mount('wheel' + W.at, css, html); void N;
  }
  function wheelUp() { const W = ST.wheel, c = ST.cs.find(x => x.key === W.key), e = q('#ws'); if (e && c) e.textContent = arn(c.s); }

  function sceneWin() {
    const t = [...ST.cs].sort((x, y) => y.s - x.s), w = t[0] || { n: '', s: 0 }, l = t[1] || { n: '', s: 0 }, tie = t[1] && w.s === l.s;
    mount('win', B.win[0], fill(B.win[1], { ph1: photo(tie ? '=' : w.n, 200), wtag: tie ? 'نتيجة الليلة' : 'فايز الليلة', wn: tie ? 'تعادل!' : esc(w.n), rib: tag(), n1: esc(w.n), n2: esc(l.n), s1: '٠', s2: arn(l.s) }));
    const el = q('.cnt'); let v = 0; setTimeout(() => { const h = setInterval(() => { v = Math.min(w.s, v + Math.max(10, Math.ceil(w.s / 50))); if (el) el.textContent = arn(v); if (v >= w.s) clearInterval(h); }, 30); }, 2400);
  }

  // ===== جدول البطولة وترتيب الموسم =====
  const BG = (inner, title) => `<div dir="rtl" style="width:1280px;height:720px;position:relative;overflow:hidden;background:#607a3b;font-family:Tajawal,sans-serif;color:#2e2a1c">
    <div style="position:absolute;inset:-60px;background:repeating-conic-gradient(from 0deg at 50% 0%,#6b8743 0 6deg,#607a3b 6deg 12deg);opacity:.55"></div>${B.wheel[1].stars}
    <div style="position:absolute;top:22px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px"><span class="lg">فوازير ترتيب</span><span class="tt">${title}</span></div>${inner}</div>`;
  const BCSS = B.wheel[0] + `.lg{font-family:Blaka,sans-serif;font-size:56px;line-height:1.15;color:transparent;background:linear-gradient(105deg,#f2cf63 0 42%,#fffbe8 46% 52%,#f2cf63 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;animation:shine 2.6s ease-in-out infinite;-webkit-text-stroke:2px #2e2a1c;paint-order:stroke fill;white-space:nowrap}
.tt{font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:40px;color:#2e2a1c;background:#f1e7c6;border:4px solid #2e2a1c;border-radius:12px;padding:0 20px;transform:rotate(-2deg)}
.cols{position:absolute;top:120px;bottom:30px;left:36px;right:36px;display:flex;gap:28px}
.col{flex:1;display:flex;flex-direction:column;min-width:0}.col h4{margin:0 0 6px;text-align:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:22px;color:#f2cf63}
.ms{flex:1;display:flex;flex-direction:column;justify-content:space-around}
.m{background:#f1e7c6;border:4px solid #2e2a1c;border-radius:10px;overflow:hidden;position:relative;animation:mIn .5s both}
.m::after{content:'';position:absolute;left:-32px;top:50%;width:28px;border-top:4px solid #f1e7c6;opacity:.6}.col:last-child .m::after{display:none}
.m div{padding:1px 10px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.m div+div{border-top:2px dashed #b9ad8c}
.m .w{background:#f2cf63}.m .l{opacity:.45;text-decoration:line-through}.m .x{color:#8a8064;font-weight:700}
.champ{align-self:center;background:#f2cf63;border:5px solid #2e2a1c;border-radius:16px;padding:10px 18px;text-align:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;animation:pop .7s .6s both}
@keyframes pop{0%{transform:scale(0) rotate(-8deg)}70%{transform:scale(1.12) rotate(2deg)}100%{transform:scale(1) rotate(-2deg)}}
@keyframes mIn{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
.tb2{position:absolute;top:122px;left:90px;right:90px;bottom:34px;display:grid;gap:10px 30px;align-content:start}
.r{display:grid;grid-template-columns:52px 1fr 90px 90px 120px;align-items:center;background:#f1e7c6;border:4px solid #2e2a1c;border-radius:12px;padding:2px 12px 2px 6px;font-weight:800;animation:mIn .45s both}
.r.h{background:transparent;border-color:transparent;color:#f1e7c6;font-size:17px;padding-top:0;padding-bottom:0}
.r i{font-style:normal;width:40px;height:40px;border-radius:50%;background:#607a3b;color:#f1e7c6;display:grid;place-items:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-size:22px}
.r.g1{background:#f2cf63}.r.g1 i{background:#2e2a1c}.r b{font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;text-align:center}
.r.ph{opacity:.7}`;
  function sceneBr() {
    const T = ST.br; if (!T) return; const R = T.rounds, many = R[0].ms.length > 4, fs = many ? 17 : 23;
    const cols = R.map((r, ci) => `<div class="col"><h4>${esc(r.name)}</h4><div class="ms">${r.ms.map((m, i) => {
      const row = (p, side) => !p ? `<div class="x" style="font-size:${fs}px">يتأهل مباشرة</div>` : `<div class="${m.w ? (m.w === p.label ? 'w' : 'l') : p.tbd ? 'x' : ''}" style="font-size:${fs}px">${esc(p.label)}</div>`;
      return `<div class="m" style="animation-delay:${ci * .35 + i * .06}s">${row(m.a, 'a')}${row(m.b, 'b')}</div>`; }).join('')}</div></div>`).join('');
    const champ = `<div class="col" style="flex:.8;justify-content:center"><h4>البطل</h4><div class="ms"><div class="champ" style="font-size:${T.champ ? 34 : 54}px">${T.champ ? esc(T.champ) : '؟'}</div></div></div>`;
    mount('br', BCSS, BG(`<div class="cols">${cols}${champ}</div>`, 'جدول البطولة'));
  }
  function sceneSt() {
    const L = ST.st || [], two = L.length > 8, half = Math.ceil(L.length / 2);
    const row = (x, i) => `<div class="r ${i === 0 && x.w ? 'g1' : ''} ${x.ph ? 'ph' : ''}" style="animation-delay:${i * .06}s;font-size:${two ? 20 : 24}px"><i>${i + 1}</i><span>${esc(x.n)}</span><b>${x.w}</b><b>${x.p}</b><b>${x.pts}</b></div>`;
    const head = `<div class="r h"><span></span><span>المتسابق</span><b>فوز</b><b>ليالي</b><b>نقاط</b></div>`;
    const body = two ? `<div class="tb2" style="grid-template-columns:1fr 1fr;left:40px;right:40px">${head}${head}${L.map((x, i) => [x, i]).sort((p, q) => (p[1] % half) - (q[1] % half) || p[1] - q[1]).map(([x, i]) => row(x, i)).join('')}</div>` : `<div class="tb2">${head}${L.map(row).join('')}</div>`;
    mount('st', BCSS, BG(body, 'ترتيب الموسم'));
  }

  // ===== الاستراحة (نفس شاشة /fz) =====
  let BK = 0, bclock = null, bfade = null;
  function fadeTo(v, ms, done) { clearInterval(bfade); const v0 = bmus.volume, t0 = performance.now(); bfade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bmus.volume = Math.max(0, Math.min(1, v0 + (v - v0) * k)); if (k >= 1) { clearInterval(bfade); done && done(); } }, 40); }
  const lantern = (x, len, col, dur, del) => `<div class="bklan" style="left:${x}%;animation-duration:${dur}s;animation-delay:${del}s"><svg viewBox="0 0 36 ${len + 56}" style="height:calc(var(--u)*${(len + 56) / 7.2})"><line x1="18" y1="0" x2="18" y2="${len}" stroke="#f1e7c6" stroke-width="2"/><path d="M6 ${len + 2}h24l-4 7v28l4 7h-24l4-7v-28z" fill="${col}" stroke="#2e2a1c" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 ${len + 16}h16M10 ${len + 28}h16" stroke="#2e2a1c" stroke-width="1.5"/><path d="M12 ${len + 2}l6-8l6 8" fill="${col}" stroke="#2e2a1c" stroke-width="2"/></svg></div>`;
  const star = (x, y, sz, col, del) => `<svg class="bkst" viewBox="-17 -17 34 34" style="left:${x}%;top:${y}%;width:calc(var(--u)*${sz});animation-delay:${del}s"><path d="M0-15C2-3 3-2 15 0C3 2 2 3 0 15C-2 3-3 2-15 0C-3-2-2-3 0-15Z" fill="${col}" stroke="#2e2a1c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  function brk() {
    const K = ST.brk; let el = $('#bk');
    if (!K || K.off) { if (el && !el.classList.contains('out')) { el.classList.add('out'); fadeTo(0, 1100, () => bmus.pause()); setTimeout(() => { const e = $('#bk'); if (e && e.classList.contains('out')) e.remove(); }, 1150); } BK = 0; clearInterval(bclock); return; }
    if (BK !== K.at || !el) {
      BK = K.at; if (el) el.remove(); el = document.createElement('div'); el.id = 'bk'; el.className = 'bk'; ST0.appendChild(el);
      el.innerHTML = `<div style="position:absolute;top:0;left:0">${B.bunting}</div>${lantern(6, 90, '#f2cf63', 3.2, 0)}${lantern(14, 50, '#f1e7c6', 4.1, .7)}${lantern(84, 130, '#e98a3b', 3.8, .4)}${lantern(91, 70, '#f2cf63', 4.4, 1.1)}
        <svg class="bkmoon" viewBox="0 0 100 100"><path d="M62 10a40 40 0 1 0 28 62a32 32 0 1 1-28-62z" fill="#f2cf63" stroke="#2e2a1c" stroke-width="3" stroke-linejoin="round"/></svg>
        ${star(18, 34, 3, '#f2cf63', .3)}${star(80, 40, 2.6, '#f1e7c6', 1)}${star(11, 78, 2.4, '#f1e7c6', 1.6)}${star(88, 80, 3.2, '#f2cf63', .8)}${star(28, 88, 2, '#f2cf63', 2.1)}${star(70, 16, 2, '#f1e7c6', 1.3)}
        <div class="bkmain"><span class="bklogo">فوازير ترتيب</span><span class="bkcard">استراحة</span><span class="bksub" id="bksub"></span><div class="bkdots"><i></i><i></i><i></i></div><div class="bkclock" id="bkclock" hidden></div></div><div class="bkscore" id="bkscore"></div>`;
      if (!EMBED) bmus.volume = 0, bmus.play().then(() => fadeTo(.8 * VOL().m, 2500)).catch(() => {});
    }
    $('#bksub').textContent = K.msg || 'ونكمّل بعد شوي';
    $('#bkscore').innerHTML = ST.on && ST.cs.length ? ST.cs.map(c => `<span><b>${esc(c.n)}</b>${arn(c.s)}</span>`).join('') : '';
    clearInterval(bclock); const ck = $('#bkclock');
    const t = () => { if (!K.end) { ck.hidden = true; return; } ck.hidden = false; const x = Math.max(0, Math.ceil((K.end - (Date.now() + skew)) / 1000)); ck.textContent = ar(String(Math.floor(x / 60)).padStart(2, '0')) + ':' + ar(String(x % 60).padStart(2, '0')); ck.classList.toggle('late', x === 0); };
    t(); if (K.end) bclock = setInterval(t, 250);
  }

  // ===== اختيار المشهد =====
  function volNow() { const v = VOL(); if (!intro.paused) intro.volume = v.m; if (!bmus.paused && !bfade) bmus.volume = .8 * v.m; }
  // ===== عنوان الفقرة: دوائر كريمي وأخضر، شخصية المقدم تنط من كبير، والاسم بالذهبي، وبعدين تطلع بفرشاة =====
  let SEGAT = 0;
  function segT() {
    const T = ST.segT; if (!T || T.at === SEGAT) return; SEGAT = T.at; const age = Date.now() + skew - T.at; if (age > 3300) return;
    const old = $('#segov'); if (old) old.remove();
    const av = ST.host === 'بشرى' ? '' : '/fz/av-ali.webp', el = document.createElement('div'); el.id = 'segov'; ST0.appendChild(el);
    const d = -Math.max(0, age) / 1000;
    el.innerHTML = `<style>
#segov{position:absolute;inset:0;z-index:30;overflow:hidden;pointer-events:none}
#segov *{animation-delay:calc(var(--t) + ${d}s)}
#segov .c1,#segov .c2{position:absolute;left:50%;top:50%;width:1600px;height:1600px;margin:-800px;border-radius:50%}
#segov .c1{background:#f1e7c6;animation:sgC1 3.3s cubic-bezier(.3,.8,.3,1) both;--t:0s;background-image:radial-gradient(rgba(46,42,28,.12) 1.5px,transparent 1.5px);background-size:16px 16px}
#segov .c2{background:#607a3b;animation:sgC2 3.3s cubic-bezier(.3,.8,.3,1) both;--t:0s;background-image:radial-gradient(rgba(241,231,198,.08) 1.5px,transparent 1.5px);background-size:16px 16px}
@keyframes sgC1{0%{transform:scale(0);opacity:1}14%{transform:scale(1);opacity:1}84%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}
@keyframes sgC2{0%,8%{transform:scale(0)}26%{transform:scale(1)}74%{transform:scale(1)}86%{transform:scale(0)}100%{transform:scale(0)}}
#segov .av{position:absolute;left:50%;top:50%;height:150px;margin:-150px 0 0 -60px;animation:sgAv 3.3s both;--t:0s;filter:drop-shadow(6px 6px 0 #b8892b)}
@keyframes sgAv{0%{transform:scale(7) rotate(-25deg);filter:blur(6px) drop-shadow(6px 6px 0 #b8892b);opacity:0}6%{opacity:1}22%{transform:scale(1) rotate(-4deg);filter:blur(0) drop-shadow(6px 6px 0 #b8892b)}30%{transform:scale(1.08) rotate(3deg)}36%,72%{transform:scale(1) rotate(-3deg)}88%{transform:scale(7) rotate(20deg);filter:blur(6px) drop-shadow(6px 6px 0 #b8892b);opacity:1}100%{transform:scale(9) rotate(30deg);opacity:0}}
#segov .tt{position:absolute;left:0;right:0;top:${av ? 380 : 300}px;text-align:center;font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:92px;line-height:1.1;color:#f2c14e;text-shadow:0 3px 0 #b8892b,0 6px 0 #8a5a12,0 9px 0 #6b4410;-webkit-text-stroke:1px #6b4410;animation:sgT 3.3s both;--t:0s}
@keyframes sgT{0%,20%{transform:translateY(40px) scale(.6);opacity:0}30%{transform:translateY(-6px) scale(1.06);opacity:1}36%,72%{transform:none;opacity:1}80%,100%{transform:translateY(20px) scale(.8);opacity:0}}
#segov .br{position:absolute;top:-200px;width:900px;height:1200px;border-radius:50%;background:#607a3b;filter:blur(18px);animation:sgBr 3.3s both;--t:0s}
@keyframes sgBr{0%,78%{transform:translateX(1700px) rotate(25deg)}100%{transform:translateX(-1300px) rotate(25deg)}}
</style><div class="c1"></div><div class="c2"></div>${av ? `<img class="av" src="${av}" alt="">` : ''}<div class="tt">${esc(T.t)}</div><div class="br"></div>`;
    setTimeout(() => { if (el.parentNode) el.remove(); }, Math.max(0, 3350 - age));
  }

  function render() {
    const s = ST; let want;
    if (s.show === 'br' && s.br) want = 'br' + JSON.stringify(s.br).length + JSON.stringify(s.br.rounds.map(r => r.ms.map(m => m.w)));
    else if (s.show === 'st' && s.st) want = 'st' + JSON.stringify(s.st);
    else if (s.on && s.ph === 'intro' && Date.now() - introAt < 15000) want = 'intro' + introAt;
    else if (!s.on || s.ph === 'intro') want = 'wait' + JSON.stringify([cs().map(c => c.n), s.phs]).replace(/\d/g, ''); // تتبدل لو تغيرت الأسماء أو الصور
    else if (s.ph === 'wheel' && s.wheel) want = 'wheel' + s.wheel.at;
    else if (s.ph === 'end') want = 'win';
    else want = 'main';
    if (want !== SCN) { ({ intro: sceneIntro, wait: sceneWait, wheel: sceneWheel, win: sceneWin, main: sceneMain, br: sceneBr, st: sceneSt })[want.match(/^[a-z]+/)[0]](); SCN = want; }
    else if (want.startsWith('wait')) waitUp(); else if (want === 'main') mainUp(); else if (want.startsWith('wheel')) wheelUp();
    if (want.startsWith('intro')) { clearTimeout(render.h); render.h = setTimeout(render, 15000 - (Date.now() - introAt) + 50); }
    $('#pz').textContent = s.pause === 'المقدم' ? 'متوقف مؤقتاً' : 'ننتظر ' + s.pause + ' يرجع'; $('#pz').classList.toggle('on', !!(s.pause && s.on));
    brk(); segT(); volNow();
  }
  function tick() { // شريط الوقت
    requestAnimationFrame(tick); if (!ST || !root || !SCN.startsWith('main')) return; const e = q('#tb'), t = ST.tm; if (!e) return;
    const left = !t || t.done ? 0 : t.left != null ? t.left : t.end - (Date.now() + skew); e.style.width = t && t.ms ? Math.max(0, Math.min(100, left / t.ms * 100)) + '%' : '0';
  }
  tick();
  ST0.insertAdjacentHTML('beforeend', '<div id="pz"></div>');

  function connect() {
    WS = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
    WS.onopen = () => WS.send(JSON.stringify({ t: 'fz', k: 'hello', tv: 1, tok: tok() }));
    WS.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t !== 'fz') return;
      if (m.k === 'closed') { ST0.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#f1e7c6;font:800 28px Tajawal;text-align:center">ادخل من صفحة /fz أول بنفس المتصفح</div>'; WS.onclose = null; return; }
      if (m.k === 'st') { ST = m.s; skew = ST.now - Date.now(); cues(); render(); } };
    WS.onclose = () => setTimeout(connect, 1500);
  }
  connect();
})();
