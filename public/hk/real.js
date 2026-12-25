// حدث الموسم فوق نسخة من الصفحة المفتوحة. كله تمثيل وما يطلع شي من الجهاز
const HK = parent.__hk, FR = HK.fr;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const site = document.getElementById('site'), dark = document.getElementById('dark'), q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rnd = a => a[Math.random() * a.length | 0];
let you = HK.you, run = 0; const R = {};
const A = window.__n, snd = A.snd, hush = A.hush;
class Stop extends Error {}
const wait = ms => { const r = run; return new Promise((ok, no) => setTimeout(() => r === run ? ok() : no(new Stop()), ms)); };
const tap = (el, ev = 'click') => { const r = run; return new Promise((ok, no) => el.addEventListener(ev, e => r === run ? ok(e) : no(new Stop()), { once: true })); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
const hhmm = (d = new Date()) => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
const TT = { set t(v) { HK.setTitle(v); } };
const DEV = (() => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Linux'; })();
const SCR = () => Math.round(screen.width) + 'x' + Math.round(screen.height);

const LOOK = HK.clone(), SHEETS = HK.css().map(c => { const e = document.createElement(c.h ? 'link' : 'style'); if (c.h) { e.rel = 'stylesheet'; e.href = c.h; } else e.textContent = c.t; document.head.insertBefore(e, document.getElementById('storyCss')); return e; });
function show() { document.body.className = HK.cls; for (const [k, v] of HK.html) document.documentElement.setAttribute(k, v); site.replaceChildren(...[...document.importNode(LOOK, true).childNodes]); scrollTo(0, HK.y); }
let tt; const toast = (t, ms = 2400) => { const e = q('#toast'); if (!e) return; e.textContent = t; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('show'), ms); };
const jolt = () => { if (calm) return; site.classList.remove('jolt'); void site.offsetWidth; site.classList.add('jolt'); };
const black = h => { dark.hidden = false; dark.className = ''; dark.innerHTML = h || ''; return dark; }, unblack = () => { dark.hidden = true; dark.innerHTML = ''; };

// ---------- السوالف، بنفس شكلها بالموقع ----------
const COL = { 'فهد': '#7b3fc7', 'سارة': '#1c5fd0', 'نورة': '#1f8f52' };
function msg(n, t) { const b = q('#msgs'); if (!b) return; const me = n === you && !R.notMe, c = n ? (COL[n] || '#c62828') : '#050505'; b.insertAdjacentHTML('beforeend', `<div class="msg${me ? ' me' : ''}"><span class="mav" style="background:${me ? '#2fbf6a' : c}">${esc([...n][0] || '')}</span><div class="mtx"><b style="color:${me ? '#ffc928' : c}">${esc(n) || '&nbsp;'}</b><span class="nt">${esc(t)}</span></div></div>`); b.scrollTop = 1e6; snd(n ? 'keyboard-letter-soft' : 'impact-deep-soft', n ? .5 : .5); }
const openChat = () => { const c = q('#chatbox'); c.hidden = false; const x = q('.chx', c); if (x) x.onclick = () => { if (R.lock) { toast('مو الحين'); jolt(); snd('digital-denied', .4); } else c.hidden = true; }; };
const chips = L => new Promise((ok, no) => { const r = run, k = q('#quick'); k.innerHTML = L.map(t => `<button type="button">${esc(t)}</button>`).join(''); qa('button', k).forEach(b => b.onclick = () => { k.innerHTML = ''; r === run ? ok(b.textContent) : no(new Stop()); }); });
async function typing(t, sp = 95) { const i = q('#chatin'); i.value = ''; for (const c of t) { i.value += c; snd('keyboard-letter-soft', .45); await wait(sp + Math.random() * 90); } }

// ---------- نصوص الصفحة ----------
const texts = f => { const L = [], w = document.createTreeWalker(site, 4); for (let n; (n = w.nextNode());) { const e = n.parentElement, b = e.getBoundingClientRect(); if (n.data.trim() && b.width && b.bottom > 0 && b.top < innerHeight && !e.closest('#chatbox,#toast,svg') && f(n.data.trim(), e)) L.push(n); } return L; };
const HELP = FR[2] || FR[1] || FR[0] || 'ترتيب';
// ---------- الصفحة نفسها تخترب ----------
async function haunt() {
  show(); let k = 0; const dead = e => { if (e.target.closest('#chatbox')) return; e.preventDefault(); if (++k < 3) return; const b = e.target.closest('button,a,.btn'); jolt(); snd('digital-denied', .4); if (b && b.textContent.trim().length < 30) b.textContent = 'لا'; }; site.onclick = dead;
  await wait(1900); toast('انقطع الاتصال'); await wait(1700); toast('رجع الاتصال'); await wait(1300);
  snd('bass-rumble-long', .28, { loop: 1, rate: .8 });
  const cards = qa('#hand .card'); for (const [i, c] of cards.entries()) { c.style.transition = 'transform .35s,opacity .35s'; c.style.transform = 'translateY(-46vh) rotate(' + (i * 37 % 60 - 30) + 'deg)'; c.style.opacity = 0; snd('card1', .7); await wait(Math.max(110, 420 - i * 50)); c.remove(); }
  const nums = texts(t => /^[0-9٠-٩]{1,5}$/.test(t)).slice(0, 14).map(n => [n, +n.data.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))]);
  if (nums.length) for (let i = 1; i <= 9; i++) { nums.forEach(([n, v]) => { n.data = Math.round(v * (1 - i / 9)); }); snd('keyboard-letter-soft', .35); await wait(170); }
  const nm = texts(t => FR.some(f => t.includes(f))); if (nm.length) { const old = nm.map(n => n.data); nm.forEach(n => { FR.forEach(f => { n.data = n.data.replace(f, you); }); }); snd('digital-glitch-subtle', .6); jolt(); await wait(1500); nm.forEach((n, i) => { n.data = old[i]; }); }
  else { const h = qa('h1,h2', site).find(e => { const b = e.getBoundingClientRect(); return b.width && b.top < innerHeight && b.bottom > 0; }); if (h) { h.textContent = you + '، شايفك'; snd('digital-glitch-subtle', .6); jolt(); } }
  await wait(1300); const bt = qa('button,.btn', site).filter(b => { const c = b.getBoundingClientRect(); return b.textContent.trim().length > 2 && b.textContent.trim().length < 28 && c.width && c.top > 0 && c.bottom < innerHeight && !b.closest('#chatbox'); }).slice(0, 5);
  for (const b of bt) { b.textContent = 'لا'; snd('digital-denied', .3); await wait(330); } await wait(900);
}
// ---------- ياخذ حسابك قدامك ----------
async function taken() {
  if (q('#chatbox')) {
    R.lock = 1; const inp = q('#chatin'), LIE = 'ساعدوني'; let k = 0; q('#quick').innerHTML = ''; openChat(); const cc = q('#chatCount'), say0 = HK.code ? 'شكراً على الغرفة' : 'شكراً على الدخول';
    if (inp) inp.oninput = () => { k++; inp.value = LIE.slice(0, k); if (k >= LIE.length) { msg(you, LIE); inp.value = ''; k = 0; } };   // لو كتب بنفسه تطلع كلمة ثانية
    if (FR.length) {
      if (cc) cc.textContent = `${FR.length + 2} بالغرفة`; await wait(900); await typing(say0); await wait(350); inp.value = ''; msg(you, say0); await wait(1300);
      msg(FR[0], 'مين اللي قاعد يكتب؟'); await wait(900); msg(FR[1] || FR[0], `العداد يقول ${FR.length + 2} وإحنا ${FR.length + 1}`);
      await chips(['مو أنا اللي أكتب!', 'اطلعوا من الغرفة']); snd('digital-glitch-subtle', .6); msg(you, 'إيه أنا. لا تطلعون'); jolt(); await wait(1700);
      await chips(['والله مو أنا!']); msg(you, 'والله مو أنا!'); await wait(700); q('#msgs .msg:last-child .nt').textContent = `${FR[0]} أول واحد`; snd('digital-corrupt', .5); buzz(60); await wait(1400);
      q('#chatbox').hidden = true; await wait(500);
      for (const n of FR.slice(0, 4)) { const L = texts((t, e) => t.includes(n)), s = new Set(L.map(x => x.parentElement.closest('.seat,li,[data-id]') || x.parentElement)); s.forEach(e => { e.style.outline = '4px solid #e8362d'; }); await wait(620); s.forEach(e => e.remove()); toast(`${you} طرد ${n}`, 1500); snd('impact-deep-hard', .8); buzz(80); await wait(1000); }
      hush(); await wait(2300); const o = q('#opps'); if (o) o.innerHTML = `<div class="seat" style="left:50%;top:12%"><div class="avatar" style="background:#000;color:#000">.</div><div class="nm" style="min-width:52px">&nbsp;</div><span class="cnt">0</span></div>`;
      toast('دخل  '); snd('impact-deep-soft', .9); snd('breath_1', .5, { at: .5 }); await wait(1900);
    }
    q('#msgs').innerHTML = ''; if (cc) cc.textContent = '2 بالغرفة'; openChat(); q('#quick').innerHTML = ''; if (inp) { inp.readOnly = true; inp.value = ''; } await wait(900);
    const say = async (t, d = 1500) => { await wait(600 + t.length * 35); msg('', t); await wait(d); };
    await say(`هلا ${you}`); await say(`الساعة عندك ${hhmm()}`); await say(`وتلعب من ${DEV}، شاشته ${SCR()}`); snd('breath_3', .5);
    const a = await chips(['مين أنت؟', 'كيف دخلت؟', 'برا']); msg(you, a); await say(a[0] === 'م' ? 'اللي كان يلعب معكم من أسبوع' : a[0] === 'ك' ? 'أنت اللي فتحت لي' : 'هذا موقعي الحين'); await say('شف وش بيصير لموقعكم', 1000);
    q('#chatbox').hidden = true;
  }
}
// ---------- الموقع يطيح: التنسيق ينقلع، بعدها صفحة عطل، بعدها ينمسح كل شي ----------
const css = on => SHEETS.forEach(e => { e.media = on ? 'all' : 'not all'; });
async function fall() {
  site.onclick = null; await wait(500); snd('digital-power-down', .9); jolt(); buzz([60, 40, 120]); css(0); show(); document.body.classList.add('raw'); await wait(2600);
  black('<div class="e502"><h1>502 Bad Gateway</h1><hr><p>tarteeb-games</p></div>').className = 'white'; hush(); TT.t = '502 Bad Gateway'; await wait(3000);
  const p = q('.e502 p'); p.dir = 'rtl'; p.textContent = ''; for (const c of 'مو عطل. أنا.') { p.textContent += c; snd('keyboard-letter-soft', .5); await wait(130); } TT.t = you; await wait(1500);
  black('<pre class="zz-tl" id="tl" dir="ltr"></pre>'); css(1); document.body.classList.remove('raw'); snd('digital-breach', .7); snd('bass-rumble-long', .3, { loop: 1, rate: .7 }); const tl = q('#tl'), add = (h, c = '') => { tl.insertAdjacentHTML('beforeend', `<div class="${c}">${h}</div>`); while (tl.children.length > 60) tl.firstChild.remove(); tl.scrollTop = 1e6; };
  const d = new Date(); for (const l of [`last login: ${d.toDateString()} ${hhmm(d)}`, '$ whoami', 'host', '$ ls data', 'players  teams  seasons  rooms  backup', '$ rm -r backup']) { add(l, l[0] === '$' ? 'c' : ''); await wait(l[0] === '$' ? 620 : 380); } add('backup: deleted', 'r'); snd('impact-deep-hard', .7); await wait(1000); add('$ rm -r players', 'c'); await wait(700);
  const nm = ['nasser', 'reem', 'abdullah', 'lama', 'turki', 'joud', 'saud', 'hessa', 'majed', 'raghad', 'faisal', 'deem', 'khaled', 'shahad']; for (let i = 1; i <= 34; i++) { add(`players/${rnd(nm)}_${100 + Math.random() * 899 | 0}.json  ${200 + Math.random() * 6000 | 0} pts  deleted`); if (i % 3 === 0) snd('keyboard-letter-soft', .3); await wait(Math.max(28, 150 - i * 6)); }
  for (const [n, v] of FR.map((n, i) => [esc(n), 5210 - i * 635])) { add(`players/<bdi>${n}</bdi>.json  ${v} pts  deleted`, 'r'); snd('impact-deep-soft', .7); await wait(650); }
  add(`players/<bdi>${esc(you)}</bdi>.json  <b id="mp">4820</b> pts`, 'r'); await wait(900); for (let v = 4820; v > 0; v -= 241) { q('#mp').textContent = v; await wait(75); } q('#mp').textContent = 0; snd('impact-deep-hard', 1); buzz(150); await wait(1500);
}
// ---------- تقاوم: جلستين باسمك، وحدة منهم هو ----------
const panel = (t, p, h, pc) => { const d = black(`<div class="zz-rp"><div class="zz-rh"><b>${t}</b><span id="rc" dir="ltr">${pc}%</span></div><i class="zz-rb"><em style="width:${pc}%"></em></i><p id="rm">${p}</p>${h}<div class="zz-rs" id="rs" aria-live="polite"></div></div>`); return d; };
const sms = (n, t) => { const e = q('#rs'); if (!e) return; e.innerHTML = `<b>${esc(n)}</b> ${esc(t)}`; snd('notification-success-clear', .25); };
const creep = (a, b, s) => { const r = run, t0 = performance.now(); clearInterval(R.cr); R.cr = setInterval(() => { if (r !== run || !q('#rc')) return clearInterval(R.cr); const v = Math.min(b, a + (b - a) * (performance.now() - t0) / 1000 / s) | 0; q('#rc').textContent = v + '%'; q('.zz-rb em').style.width = v + '%'; }, 250); };
async function sessions() {
  TT.t = 'لوحة الاسترداد'; const now = Date.now(), at = m => hhmm(new Date(now - m * 6e4)); let again = 0;
  for (;;) { const L = [...(FR.length ? FR.slice(0, 3) : ['زائر', 'زائر']).map((n, i) => [n, ['iPhone', 'Android', 'iPhone'][i], ['390x844', '412x915', '430x932'][i], at(13 - i % 2)]), [you, DEV, SCR(), at(14), 1], [you, DEV, screen.width + 1 + 'x' + screen.height, '3:33', 2]].sort(() => Math.random() - .5);
    panel('مسح السيرفر شغّال', again ? 'رجعت. فيه جلستين باسمك، اطرد اللي مو أنت.' : 'فتحنا لك لوحة الاسترداد. فيه جلستين باسمك، ووحدة منهم هو. اطردها.', `<div class="zz-rl">${L.map((s, i) => `<button data-i="${i}"><b>${esc(s[0])}</b><span dir="ltr">${s[1]} ${s[2]}</span><small>دخل ${s[3]}</small></button>`).join('')}</div>`, 41); creep(41, 58, 50); setTimeout(() => sms(HELP, 'شف وقت الدخول'), 1500);
    const b = await new Promise((ok, no) => { const r = run; qa('.zz-rl button').forEach(b => b.onclick = () => r !== run ? no(new Stop()) : L[b.dataset.i][4] ? ok(b) : sms(HELP, `${L[b.dataset.i][0]} ما له دخل`)); }), w = L[b.dataset.i][4];
    if (w === 1) { again = 1; b.classList.add('x'); snd('digital-denied', .7); await wait(500); hush(); black('<p class="zz-one">طردت نفسك.</p>'); buzz(200); await wait(2600); q('.zz-one').textContent = `أنا ${you} الحين.`; snd('laugh_0', .5); await wait(2600); snd('bass-rumble-long', .3, { loop: 1, rate: .7 }); continue; }
    // يغير اسمه قبل ما ينطرد
    snd('digital-glitch-clear', .6); q('b', b).textContent = FR.length ? HELP : 'زائر'; q('small', b).textContent = 'دخل الحين'; await wait(900); sms(HELP, FR.length ? 'هذا مو أنا!! اطرده' : 'غيّر اسمه! اطرده'); await tap(b); b.classList.add('x'); snd('mechanical-latch-light', .9); await wait(900); snd('digital-power-down', 1); return; }
}
// ---------- الظلام: طاولتكم المكسورة، والكود متخبي فيها ----------
const eyes = document.createElement('div'); eyes.className = 'eyes'; eyes.innerHTML = '<i></i><i></i>';
async function gloom() {
  show(); hush(); css(1); TT.t = '';
  const pos = [[.2, .2], [.74, .34], [.24, .52], [.7, .68]].map(([a, b]) => [a + (Math.random() - .5) * .12, b + (Math.random() - .5) * .08]);
  const d = black(`<div class="zz-gt"><p>انقطع كل شي. حرّك إصبعك وشف.</p><p>دوّر الحروف والمسها بالترتيب: <bdi dir="ltr">${[...R.code].join(' ')}</bdi></p><b id="gc" dir="ltr">_ _ _ _</b></div>${pos.map((p, i) => `<button class="zz-gl" data-i="${i}" style="left:${p[0] * 100}%;top:${p[1] * 100}%" aria-label="حرف">${R.code[i]}</button>`).join('')}`); d.className = 'gloom'; d.append(eyes);
  const at = (X, Y) => { d.style.setProperty('--x', X + 'px'); d.style.setProperty('--y', Y + 'px'); qa('.zz-gl', d).forEach(b => { b.style.opacity = Math.max(0, Math.min(1, 1.5 - Math.hypot(b.offsetLeft + 28 - X, b.offsetTop + 32 - Y) / 95)); }); }; at(innerWidth / 2, innerHeight * .5); d.onpointermove = d.onpointerdown = e => at(e.clientX, e.clientY);
  let n = 0; const mv = () => { eyes.style.left = 15 + Math.random() * 60 + '%'; eyes.style.top = 22 + Math.random() * 55 + '%'; eyes.style.transform = `scale(${1 + n * .55})`; }; mv(); const r = run, hb = setInterval(() => { if (r !== run || dark.className !== 'gloom') return clearInterval(hb); snd('impact-deep-soft', .55, { rate: .75 }); snd('impact-deep-soft', .35, { rate: .7, at: .2 }); if (Math.random() < .35) mv(); }, 1150);
  await new Promise((ok, no) => qa('.zz-gl', d).forEach(b => b.onclick = () => { if (r !== run) return no(new Stop()); if (+b.dataset.i !== n) { q('.zz-gt p').textContent = 'مو هذا، الترتيب تحت'; snd('digital-denied', .4); return; } b.remove(); n++; q('#gc').textContent = [...R.code].map((c, i) => i < n ? c : '_').join(' '); snd('mechanical-latch-light', .9); mv(); if (n === 2) { snd('breath_1', .8); q('.zz-gt p').textContent = 'وراك.'; } if (n === 3) { snd('moan_1', .5); q('.zz-gt p').textContent = 'لا ترفع الضوء.'; } if (n === 4) ok(); }));
  clearInterval(hb); d.innerHTML = ''; d.className = ''; hush(); await wait(2100); await face(1300, 'js_1'); d.innerHTML = ''; await wait(900);
}
// وجه واحد ملء الشاشة بدون وميض
async function face(ms, s) { const c = document.createElement('canvas'); c.className = 'zz-fc'; c.width = innerWidth; c.height = innerHeight; dark.append(c); snd(s, .9); snd('cinematic-slam-massive', .9); buzz([90, 40, 160]); const t0 = performance.now(), r = run; await new Promise(ok => { const f = () => { const u = (performance.now() - t0) / 1000; if (u * 1000 > ms || r !== run) return ok(); A.face(c, u); requestAnimationFrame(f); }; f(); }); c.remove(); if (r !== run) throw new Stop(); }
// ---------- القطع ----------
async function cut() {
  TT.t = 'لوحة الاسترداد'; panel('الكود صحيح', 'اضغط ولا ترفع إصبعك لين ينقطع اتصاله.', '<button class="zz-hd" id="hd"><i></i><span>اقطع اتصاله</span></button>', 79); creep(79, 96, 40); snd('bass-rumble-long', .35, { loop: 1, rate: .7 }); const b = q('#hd'), r = run; let on = 0, v = 0, last = performance.now(), m = 0;
  const dn = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!on) { on = 1; snd('riser-4s-strong', .7); } }, up = () => { on = 0; }; b.onpointerdown = b.onkeydown = dn; b.onpointerup = b.onpointercancel = b.onpointerleave = b.onkeyup = up; b.oncontextmenu = e => e.preventDefault();
  await new Promise((ok, no) => { const f = () => { if (r !== run) return no(new Stop()); const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; v = Math.max(0, Math.min(1, v + (on ? dt / 6.5 : -dt / 2))); b.firstChild.style.transform = `scaleX(${v})`;
    if (v > .2 && m < 1) { m = 1; sms(FR[0] || 'السيرفر', FR.length ? 'وقف! أنت قاعد تمسح حساباتنا' : 'توقف! الحذف بيكمل'); jolt(); } if (v > .42 && m < 2) { m = 2; sms(HELP, 'لا تسمع له، هذا هو يكتب'); } if (v > .64 && m < 3) { m = 3; sms(you, 'ارفع إصبعك'); snd('breath_3', .8); buzz(60); } if (v > .84 && m < 4) { m = 4; q('span', b).textContent = 'ارفع إصبعك'; snd('digital-static', .5); buzz(90); }
    if (v >= 1) return ok(); requestAnimationFrame(f); }; f(); });
  clearInterval(R.cr); hush(); black('<p class="zz-one">انقطع الاتصال.</p>'); await wait(2400); q('.zz-one').textContent = ''; await wait(1500); await face(1200, 'js_3'); await wait(1200);
}
const SCN = [['الصفحة تخترب', haunt], ['ياخذ حسابك', taken], ['الموقع يطيح', fall], ['جلستين باسمك', sessions], ['الظلام', gloom], ['القطع', cut]], OUT = document.getElementById('out');
const LET = [...'ACDEFHJKLMNPRTUVWXY'], CD = [...String(HK.code || '')]; R.code = CD.length === 4 && new Set(CD).size === 4 ? CD.join('') : LET.sort(() => Math.random() - .5).slice(0, 4).join('');
const last = k => { A.fin = 1; run++; hush(); clearInterval(R.cr); J.hidden = OUT.hidden = true; unblack(); document.body.classList.remove('raw'); site.hidden = true; site.innerHTML = ''; css(0); TT.t = HK.title; HK.stage(9); A.wake(); A.you(you); A.story(k); };
async function play(i = 0) { run++; hush(); clearInterval(R.cr); J.hidden = OUT.hidden = true; A.off(); A.you(you); A.wake(); css(1); document.body.classList.remove('raw'); unblack(); site.hidden = false; const r = run; if (i > 0) show();
  try { for (; i < SCN.length; i++) { HK.stage(i); OUT.hidden = i < 3; await SCN[i][1](); if (r !== run) return; } last('المصدر'); } catch (e) { if (!(e instanceof Stop)) { console.error('hk', e); last('المصدر'); } } } // أي خطأ يوديه للنهاية، ما يعلق
// مخرج دايم: ضغطة مطولة على أعلى الشاشة أو Esc، وزر «اطلع» من بعد ما يطيح الموقع
const J = document.getElementById('jump'); J.innerHTML = `<div><b>هذا حدث من ترتيب، مو اختراق</b><p>ما انمسح شي، ونقاطك وأغراضك مثل ما هي.</p>${HK.trial ? SCN.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('') : ''}<button data-e="1" class="cl">خلّصها الحين</button><button class="cl" data-c="1">كمّل</button></div>`;
J.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) return J.hidden = true; if (b.dataset.e) last('الموسم الثاني'); else play(+b.dataset.i); };
OUT.onclick = () => { J.hidden = false; }; let lp; addEventListener('pointerdown', e => { A.wake(); clearTimeout(lp); if (e.clientY < 90) lp = setTimeout(() => J.hidden = false, 900); }, true); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => clearTimeout(lp), true)); addEventListener('keydown', e => { if (e.key === 'Escape') J.hidden = !J.hidden; });
window.hkEnd = () => { if (!A.fin) last('الموسم الثاني'); }; window.realStart = () => { A.fin = 0; play(0); }; window.__r = { play, R };
await Promise.race([Promise.all(SHEETS.filter(e => e.href && !e.sheet).map(e => new Promise(ok => { e.onload = e.onerror = ok; }))), new Promise(ok => setTimeout(ok, 4000))]);
if (HK.at > 8) last('الموسم الثاني'); else play(HK.at); HK.ready(); focus();
