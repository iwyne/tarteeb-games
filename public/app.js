// ====== غيّر هذا الرابط لرابط دعوة ديسكورد ترتيب ======
// ====== رابط موقع الدعم (اتركه فاضي لين تجهز الموقع) ======
const SUPPORT_URL = 'https://creators.sa/17mw';
const DISCORD_URL = 'https://discord.gg/xxVUG2ZdFP';
// =====================================================

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const HEX = { red: '#e8362d', yellow: '#ffc928', green: '#1fa35c', blue: '#2a5bd7', pink: '#ef6fae', teal: '#18a7a0', orange: '#f28a1c', purple: '#7b3fc7' };
const SYM = { skip: '⊘', reverse: '⇄', draw2: '+2', wild: '', wild4: '+4', draw1: '+1', draw5: '+5', skipall: '⊗', flip: '⟳', wd2: '+2', wdc: '+🎨' };
const CORDER = { red: 0, yellow: 1, green: 2, blue: 3, pink: 0, teal: 1, orange: 2, purple: 3, wild: 4, power: 5 };
// قدرات الأونو
const PWR = { spy: ['👀', 'تجسّس', 'شوف أوراق لاعب ٥ ثواني'], steal: ['🫳', 'سرقة', 'خذ ورقة عشوائية من لاعب'], rain: ['🌧️', 'مطر أوراق', 'كل الباقين يسحبون ٢'], swap: ['🔄', 'بدّل اليد', 'بدّل أوراقك كلها مع لاعب'], shield: ['🛡️', 'درع', 'يرد +٢ و+٤ تلقائياً على اللي رماها'], freeze: ['🧊', 'تجميد', 'لاعب يفوّت دورين'], gift: ['🎁', 'هدية', 'أعط ورقتين عشوائية من يدك لأحد'], bomb: ['💣', 'قنبلة', 'كل الباقين يسحبون ورقة'] };
const PTGT = ['spy', 'steal', 'swap', 'freeze', 'gift'];

// ملفات كل لعبة تنحمّل بس لما تدخل غرفتها (أخف وأسرع على الجوال). السيرفر يضيف ?v= من GV عشان الكاش
const GAME_JS = { _nw: ['news.css', 'news.js'], _dv: ['g-_dv.css', 'dvkit.js', 'dive.js'], _de: ['dvkit.js', 'dven.js'], _bs: ['bscar.js'], _bt: ['g-_bt.css', 'bscar.js', 'beit.js'], _dr: ['g-_dr.css', 'gate.js'], _hk: ['hkc.js'], _tr: ['trl.js'], _dw: ['g-_dw.css', 'diw.js'], heist: ['g-heist.css', 'heist.js'], zombie: ['g-zombie.css', 'zombie-map.js', 'zombie-meta.js', 'zombie.js', 'zombie-armory.js'], hide: ['g-hide.css', 'hide-map.js', 'hide.js'], _me: ['g-_me.css', 'lbox.css', 'plate.js', 's2.js', 'me.js', 'mprog.js', 'lbox.js', 'recap.js', 'ask.js'], rxg: ['g-rxg.css', 'rxg.js'], art: ['g-art.css', 'art.js'], sus: ['g-sus.css', 'sus-map.js', 'sus.js'], haunt: ['g-haunt.css', 'haunt-map.js', 'haunt.js', 'haunt-ext.js'], mafia: ['g-mafia.css', 'mafia.js'], fib: ['g-fib.css', 'fib.js'], phone: ['g-phone.css', 'phone.js'], auction: ['g-auction.css', 'auction.js'], feud: ['g-feud.css', 'feud.js'], jwb: ['g-jwb.css', 'jwb.js'], baloot: ['g-baloot.css', 'baloot.js'], cars: ['g-cars.css', 'cars-map.js', 'cars.js', 'replay.js'], rich: ['g-rich.css', 'rich-board.js', 'rich.js'], boxing: ['g-boxing.css', 'box.js', 'replay.js'], brawl: ['g-brawl.css', 'brawl-chars.js', 'brawl.js', 'replay.js'], tartayb: ['g-tartayb.css', 'tartayb.js'], bingo: ['g-bingo.css', 'bingo.js'], ludo: ['g-ludo.css', 'ludo.js'], qfl: ['g-qfl.css', 'qfl.js'], deal: ['g-deal.css', 'deal.js'], chairs: ['g-chairs.css', 'chairs.js'], emo: ['g-emo.css', 'emo.js'], wrd: ['g-wrd.css', 'wrd.js'], elim: ['g-elim.css', 'elim.js'], bwb: ['g-bwb.css', 'bwb.js'], redlight: ['g-redlight.css', 'redlight.js', 'replay.js'], flags: ['g-flags.css', 'flags.js'], mimic: ['g-mimic.css', 'mimic.js'], chess: ['g-chess.css', 'chess.js'] };
const GLOADED = {}; let msgQ = Promise.resolve();
var isMob = () => matchMedia('(pointer:coarse)').matches; // تستخدمها أكثر من لعبة
function loadGame(game) {
  const fs = GAME_JS[game]; if (!fs) return null;
  return GLOADED[game] || (GLOADED[game] = Promise.all(fs.map(f => new Promise((ok, no) => {
    if (f.endsWith('.css')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + (window.GV && GV[f] ? '?v=' + GV[f] : ''); l.onload = ok; l.onerror = () => { delete GLOADED[game]; no(new Error('load ' + f)); }; return document.head.appendChild(l); } // ستايل اللعبة ينحمّل معها
    const sc = document.createElement('script'); sc.async = false; // بالترتيب (الماب قبل اللعبة)
    sc.src = f + (window.GV && GV[f] ? '?v=' + GV[f] : ''); sc.onload = ok;
    sc.onerror = () => { delete GLOADED[game]; no(new Error('load ' + f)); };
    document.body.appendChild(sc);
  }))));
}
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const IN_DISCORD = new URLSearchParams(location.search).has('frame_id'); // ديسكورد يضيف frame_id لما تفتح اللعبة داخله
// جا من رابط دعوة (/i/<يوزر>): نحفظ اليوزر، وأول جولة كاملة يلعبها تجيب له ولصاحب الرابط نقاط
const INV_FROM = (() => { const i = new URLSearchParams(location.search).get('i'); if (!i || !/^[A-Za-z0-9_.]{3,15}$/.test(i)) return null; if (!store.get('tarteeb-ref')) store.set('tarteeb-ref', i); try { history.replaceState(null, '', location.pathname); } catch {} return i; })();
// الموقع مفتوح داخل نفسه ورا لعبة مصغّرة (mini.js): ما ندخل الغرفة من هنا، والطلب يروح للصفحة الأم
window.PEEK = !IN_DISCORD && window.parent !== window && new URLSearchParams(location.search).has('peek') ? o => window.parent.postMessage({ t: 'peek', o }, location.origin) : null;
let session = IN_DISCORD || window.PEEK ? {} : (store.get('tarteeb-session') || {});
let activityHello = null;
let lastJoin = null, S = null, prevS = null, ws, queue = [], wildId = null;

$$('[data-discord]').forEach(a => a.href = DISCORD_URL);
$$('[data-support]').forEach(a => {
  if (SUPPORT_URL) a.href = SUPPORT_URL;
  else a.onclick = e => { e.preventDefault(); toast('رابط الدعم ما انضاف بعد'); };
});
const T = s => window.I18N ? I18N.t(s) : s;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// عدّاد عربي: ١ مفرد، ٢ مثنى، ٣ لين ١٠ جمع، ١١ وفوق مفرد. مثال: ar(n, 'لاعب', 'لاعبين') أو ar(n, 'غرفة', 'غرفتين', 'غرف')
const ar = (n, one, two, many = two) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${many}` : `${n} ${one}`;
let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); }

// ---------- الاتصال ----------
// معرّف ثابت للجهاز (للطرد بس، بدال حظر الـIP اللي كان يطرد كل اللي على نفس الشبكة)
const DEV = (() => { let d = store.get('tarteeb-dev'); if (!d || typeof d !== 'string') { d = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('tarteeb-dev', d); } return d; })();
function connect() {
  ws = new WebSocket(IN_DISCORD ? `wss://${location.host}/.proxy/ws` : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => {
    if (window._lost) { window._lost = 0; if (window.tev) tev('back', 1); }
    if (activityHello) ws.send(JSON.stringify(activityHello));
    else if (session.code && session.token) ws.send(JSON.stringify({ t: 'join', ...session, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }));
    if (!IN_DISCORD) ws.send(JSON.stringify({ t: 'hi', dev: DEV, dtok: DC && DC.tok, ref: store.get('tarteeb-ref') || undefined })); // ربعك يشوفونك أونلاين
    while (queue.length) ws.send(JSON.stringify(queue.shift()));
  };
  ws.binaryType = 'arraybuffer';
  ws.onmessage = e => { lastRx = Date.now(); if (typeof e.data !== 'string') { if (window.worldBin) worldBin(e.data); return; } const m = JSON.parse(e.data); if (m.t === 'hb') return; msgQ = msgQ.then(() => m.t === 'state' ? Promise.race([loadGame(m.game), new Promise(r => setTimeout(r, 15000))]) : null).then(() => on(m), err => { console.error(err); on(m); }); };
  const me = ws;
  ws.onclose = () => { if (me !== ws) return; if (!window._lost) { window._lost = 1; if (window.tev) tev('lost', 1); } if (S) toast('انقطع الاتصال… نرجع نتصل'); clearTimeout(window.__rc); window.__rc = setTimeout(connect, 1500); };
}
// نبضة كل 20 ثانية: لو ما وصلنا شي من السيرفر 45 ثانية والصفحة قدامه، الخط ميت بصمت (يصير بالجوال لما يتنقل بين الواي فاي والبيانات) فنفتح اتصال جديد بدل ما يعلّق
let lastRx = Date.now();
setInterval(() => {
  if (!ws || ws.readyState !== 1) return;
  try { ws.send('{"t":"hb"}'); } catch {}
  if (document.visibilityState === 'visible' && Date.now() - lastRx > 45000) { lastRx = Date.now(); try { ws.close(); } catch {} clearTimeout(window.__rc); connect(); }
}, 20000);
addEventListener('online', () => { if (ws && ws.readyState !== 1) { clearTimeout(window.__rc); connect(); } });
// لما يرجع للتطبيق من الخلفية (بالجوال) نتأكد إن الاتصال شغّال ونرجع نتصل على طول
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ws && ws.readyState > 1) { clearTimeout(window.__rc); connect(); } });
function send(o) { if (window.PEEK && ['create', 'join', 'quick'].includes(o.t)) return PEEK(o); ws && ws.readyState === 1 ? ws.send(JSON.stringify(o)) : queue.push(o); }

function on(m) {
  if (/^w(st|add|del|p|say|lk|home|likes|liked|err|g|go|gb|gt|goal|caught|souq|pgo|q|inv|sync|blk|pos|hst|hpv|hsl|fx|e|4)$/.test(m.t)) { if (window.worldNet) worldNet(m); return; } // عالم ترتيب (world.js)
  if (m.t === 'joined') {
    if (IN_DISCORD) return;
    session = { code: m.code, token: m.token, name: m.name };
    if (m.quickNew) toast('ما فيه غرفة مفتوحة الحين، سوينا لك غرفة عامة وأي أحد يضغط «العب الحين» بيدخل عليك');
    store.set('tarteeb-session', session);
    history.replaceState(null, '', location.pathname);
  } else if (m.t === 'err') {
    toast(m.msg);
    if (m.needpass && lastJoin) { const pw = prompt(T('كلمة سر الغرفة:')); if (pw) send({ ...lastJoin, pass: pw }); }
    if (m.reset) reset();
  } else if (m.t === 'modinfo') { modRender(m); if (m.msg) toast(m.msg);
  } else if (m.t === 'saves') { renderSaves(m.list || []);
  } else if (m.t === 'saved') { toast('انحفظت اللعبة، تلقاها بالرئيسية تحت «المحفوظة»'); renderSaves(m.list || []);
  } else if (m.t === 'saveAsk') { if (confirm(`${m.extra.join('، ')} ${m.extra.length > 1 ? 'مو موجودين' : 'مو موجود'} باللعبة المحفوظة، بيصيرون متفرجين.${m.missing.length ? ' وبوت ياخذ مكان: ' + m.missing.join('، ') + '.' : ''} نكمّل؟`)) send({ t: 'gload', sid: m.sid, force: true });
  } else if (m.t === 'staff') {
    if (window.onStaff) onStaff(m);
  } else if (m.t === 'zchal') { toast(`${m.n} يتحداك بزومبي الديرة: اكسر الموجة ${m.w}`); try { sfx('ding'); } catch {}
  } else if (m.t === 'gwheel' || m.t === 'gvote' || m.t === 'gvend') { if (window.gpickNet) gpickNet(m);
  } else if (m.t === 'agv') { if (window.agvNet) agvNet(m);
  } else if (m.t === 'poke') { if (window.lvlyPoke) lvlyPoke(m);
  } else if (m.t === 'siteev' || m.t === 'fron' || m.t === 'reported') { if (window.siteNet) siteNet(m);
  } else if (m.t === 'live' || m.t === 'livechamp') { if (window.liveNet) liveNet(m); // وضع البث (stream.js)
  } else if (m.t === 'finv' || m.t === 'fradd') { frPop(m);
  } else if (m.t === 'finvr') { window.finvRes && finvRes(m); // رد صديقك على دعوتك (finv.js)
  } else if (m.t === 'fask') { window.faskShow && faskShow(m); // صديقك يطلب يدخل غرفتك (finv.js)
  } else if (m.t === 'faskr') { window.faskRes && faskRes(m);
  } else if (['nightchamp', 'nsched', 'nschedy', 'nschedx', 'nremind'].includes(m.t)) { if (window.nightNet) nightNet(m); // السهرة ومواعيدها (night.js)
  } else if (['chal', 'chalno', 'chalgo', 'chalres'].includes(m.t)) { loadGame('_me').then(() => window.chalNet && chalNet(m)); // تحدي صديق (me.js)
  } else if (m.t === 'bxtr' || m.t === 'bxtm') { window.bxSoc && bxSoc(m); // التبادل وصندوق الفريق (bxsoc.js)
  } else if (m.t === 'bxdrop') { loadGame('_me').then(() => window.bxDrop && bxDrop(m)); // أحد طلع له أسطوري أو خرافي (lbox.js)
  } else if (m.t === 'giftall') { window.ggAll && ggAll(m); // إهداء جماعي لغيرك (ggift.js)
  } else if (m.t === 'asknote') { toast(m.msg); // انقبل سؤالك (ورشة الأسئلة)
  } else if (m.t === 'gift' || m.t === 'giftthx' || m.t === 'refok') { loadGame('_me').then(() => window.giftNet && giftNet(m)); // الإهداء والدعوة (me.js)
  } else if (m.t === 'teamgift') { if (window.teamGift) teamGift(m); else loadGame('_me').then(() => window.teamGift && teamGift(m));
  } else if (m.t === 'hk') { const p = loadGame('_hk'); p && p.then(() => hkNet(m)).catch(() => {});
  } else if (m.t === 'sea') { if (window.seaNet) seaNet(m); // المد (sea.js)
  } else if (m.t === 's2') { window.S2ON = m.at; dispatchEvent(new Event('s2on')); // بدأ الموسم 2 (hk.js)
  } else if (m.t === 'sn') { if (window.sunNet) sunNet(m); // الشمس (sun.js)
  } else if (m.t === 'gl') { if (window.glNet) glNet(m); // الزجاج (glass.js)
  } else if (m.t === 'wt') { if (window.sitNet) sitNet(m); // الجلسة باللوبي (sit.js)
  } else if (m.t === 'dr') { if (window.drNet) drNet(m); // باب القاع (gate.js)
  } else if (m.t === 'announce') {
    if (window.onAnnounce) onAnnounce(m);
  } else if (m.t === 'left') {
    reset(); window._wvSent = 0; window.svPend = null; if (typeof svLoad === 'function') svLoad();
  } else if (m.t === 'kicked') {
    toast('طردك المضيف من الغرفة'); reset();
  } else if (m.t === 'chathist') {
    chatLog = m.list || []; if (!$('#chatbox').hidden) drawMsgs();
  } else if (m.t === 'chat') {
    chatLog.push(m); if (chatLog.length > 30) chatLog.shift();
    showBubble(m.from, /^\[بطاقة:[\w-]{4,24}\]$/.test(String(m.text || '').trim()) ? 'شاركت بطاقتي' : m.text);
    if (!$('#chatbox').hidden) drawMsgs();
    else if (S && m.from !== S.me) { unread++; badge(); sfx('pop'); }
  } else if (m.t === 'stroke' || m.t === 'strokes') {
    if (typeof drawNet === 'function') drawNet(m);
  } else if (m.t === 'pos' || m.t === 'snap' || m.t === 'sus') {
    if (typeof susNet === 'function') susNet(m);
  } else if (m.t === 'hpos' || m.t === 'hsnap' || m.t === 'hev') {
    if (typeof hauntNet === 'function') hauntNet(m);
  } else if (m.t === 'gnet') {
    if (window.rpNet && rpNet(m)) return; // وقت الإعادة
    const f = window['net_' + m.g]; if (typeof f === 'function') f(m);
  } else if (m.t === 'peek') {
    showPeek(m);
  } else if (m.t === 'pfx') {
    if (m.k === 'got') toast('🫳 سرقت ورقة!'); else powerFx(m);
  } else if (m.t === 'react') {
    showReact(m.from, m.e, m.c);
  } else if (m.t === 'tourchamp') {
    toast(`${m.name} بطل البطولة!`); try { sfx('win'); } catch {}
  } else if (m.t === 'sv') { if (window.svNet) svNet(m.ok); // حالة الحفظ (save.js)
  } else if (m.t === 'pts') {
    showPts(m);
  } else if (m.t === 'state') {
    if (window.rpHook && rpHook(m)) return; // وقت إعادة آخر لحظة
    m.t0 = Date.now(); flipAdapt(m); prevS = S; S = m; renderSoon(); notifyTurn(); lvUpdate(); if (window.streamState) streamState(m);
    { const mi = m.players.find(q => q.id === m.me); if (mi && !mi.wv && !m.spec && !window._wvSent) { window._wvSent = 1; try { const v = JSON.parse(localStorage.getItem('tarteeb-wav') || 'null'); if (v && typeof v === 'object') send({ t: 'wav', v }); } catch {} } } // شكلك بعالم ترتيب للألعاب الثري دي
    const mine = m.players.find(q => q.id === m.me); if (mine && mine.cs) { try { localStorage.setItem('tludo-skin', mine.cs.ld || 'sadu'); } catch {} } // شكل اللودو اللي شراه
    if (m.phase !== 'lobby') { const t = document.querySelector('#meOv.metutov:not([hidden])'); if (t) { t.hidden = true; document.body.classList.remove('meopen'); } }
    else if (!m.spec && (!prevS || prevS.game !== m.game || prevS.phase !== 'lobby') && !(store.get('tarteeb-tut') || {})[m.game]) setTimeout(() => { if (S && S.phase === 'lobby' && S.game === m.game) meApi().then(() => window.meTut(m.game)); }, 700); // شرح أول مرة
  }
}
// لو اللاعب ضاغط بإصبعه على زر، نأجل إعادة الرسم لين يرفع إصبعه (أقصى شي ٦٠٠ms)
// قبل: لو وصل تحديث وسط الضغطة ينبني الزر من جديد وتضيع الضغطة (خصوصاً بالجوال)
let PDOWN = 0, RPEND = false;
const flushR = () => { if (RPEND) { RPEND = false; render(); } };
addEventListener('pointerdown', () => { PDOWN = Date.now(); }, true);
addEventListener('pointerup', () => { PDOWN = 0; setTimeout(flushR, 0); }, true);
addEventListener('pointercancel', () => { PDOWN = 0; setTimeout(flushR, 0); }, true);
function renderSoon() {
  if (PDOWN && Date.now() - PDOWN < 600) {
    if (!RPEND) { RPEND = true; setTimeout(() => { if (RPEND) flushR(); }, 650 - (Date.now() - PDOWN)); }
    return;
  }
  RPEND = false; render();
}
function reset() { if (window.streamState) streamState(null); session = {}; if (!window.PEEK) store.set('tarteeb-session', {}); S = null; prevS = null; render(); lvUpdate(); }

// ---------- الرئيسية ----------
const nameEl = $('#name'), codeEl = $('#code');
nameEl.value = store.get('tarteeb-name') || '';
const urlRoom = new URLSearchParams(location.search).get('room');
if (urlRoom) codeEl.value = urlRoom.slice(0, 4).toUpperCase();
// جاي من الباركود أو رابط الدعوة: لو اسمه محفوظ يدخل الروم على طول
if (urlRoom && !IN_DISCORD && session.code && session.code !== codeEl.value) session = {};

const AVS = ['😎', '🦁', '🐪', '🦅', '🐺', '🦊', '🐯', '🐼', '🦄', '🐸', '👑', '🔥', '⚡', '🌙', '🎩', '🤠'];
let myAv = store.get('tarteeb-av') || '';
const drawAv = () => { $('#avBtn').textContent = myAv || '🙂'; $$('#avPick button').forEach(b => b.classList.toggle('on', b.dataset.a === myAv)); };
$('#avPick').innerHTML = AVS.map(a => `<button type="button" data-a="${a}">${a}</button>`).join('');
$('#avBtn').onclick = () => { $('#avPick').hidden = !$('#avPick').hidden; };
$$('#avPick button').forEach(b => b.onclick = () => { myAv = myAv === b.dataset.a ? '' : b.dataset.a; store.set('tarteeb-av', myAv); drawAv(); $('#avPick').hidden = true; sfx('pop'); });
drawAv();
const face = p => p.av ? esc(p.av) : esc([...p.name][0] || '?');
function myName() { if (DC) return DC.n; const n = nameEl.value.trim(); if (n) store.set('tarteeb-name', n); return n; }
// الدخول بحساب ديسكورد: الاسم من ديسكورد (ما ينغيّر)، والنقاط تنحفظ على حسابك
let DC = IN_DISCORD ? null : store.get('tarteeb-dc');
function dcUI() {
  const box = $('#dcBox'); if (!box) return; box.hidden = IN_DISCORD;
  document.querySelector('.panel').classList.toggle('dcon', !!DC);
  const row = document.querySelector('.avrow'); if (DC) row.appendChild(box); else row.after(box); // وأنت داخل: البطاقة جنب صورتك
  if (DC) { nameEl.value = DC.n; nameEl.readOnly = true; box.innerHTML = `<div class="dcme">${DC.a ? `<img src="${esc(DC.a)}" alt="">` : '<i></i>'}<span><small>داخل بحساب ديسكورد</small><b>${esc(DC.n)}</b></span><button type="button" class="btn sm" id="dcOut">اطلع من حسابك</button></div>`; $('#dcOut').onclick = () => { store.set('tarteeb-dc', null); try { localStorage.removeItem('tarteeb-dc'); } catch {} DC = null; nameEl.readOnly = false; nameEl.value = store.get('tarteeb-name') || ''; dcUI(); }; }
  else box.innerHTML = `<a class="dcbtn" href="/auth/discord">ادخل بحساب ديسكورد</a><small class="dcwhy">عشان نقاطك تنحفظ وما أحد ياخذ اسمك</small>`;
}
dcUI();
// فتح غرفة بكود، أو غرفة جديدة بلعبة (للسهرة والتحدي)
window.goRoom = code => {
  if (S && S.code === code) return;
  const name = myName() || (store.get('tarteeb-name') || ''); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
  if (S && S.code) send({ t: 'leave' });
  session = {}; lastJoin = { t: 'join', name, code, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin);
};
window.newRoomGame = game => {
  const name = myName() || (store.get('tarteeb-name') || ''); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
  if (S && S.code) send({ t: 'leave' });
  session = {}; lastJoin = null; send({ t: 'create', name, game, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok });
};
$('#create').onclick = () => {
  const name = myName(); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
  session = {}; lastJoin = null; send({ t: 'create', name, game: SEL, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok });
};
// العب الحين: ادخل أي غرفة عامة مفتوحة باللعبة المختارة (أو أي لعبة)، ولو ما فيه نسوي لك وحدة عامة
$('#playNow').onclick = () => {
  const name = myName(); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
  session = {}; lastJoin = null; send({ t: 'quick', name, av: myAv, dev: DEV, dtok: DC && DC.tok });
};
(function quickN() { // كم غرفة عامة مفتوحة الحين
  const el = $('#quickN'); if (IN_DISCORD) { $('#playNow').hidden = true; return; } if (!el) return;
  const go = () => { if (document.hidden || !$('#home') || $('#home').hidden) return; fetch('/api/pub').then(r => r.json()).then(d => { el.textContent = d.rooms ? `${ar(d.players, 'لاعب', 'لاعبين')} ${d.players > 1 ? 'ينتظرون' : 'ينتظر'} بـ ${ar(d.rooms, 'غرفة', 'غرفتين', 'غرف')}` : 'مع ناس من السيرفر'; }).catch(() => {}); };
  go(); setInterval(go, 20000);
})();
$('#join').onclick = () => {
  const name = myName(); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
  const code = codeEl.value.trim().toUpperCase();
  if (code.length !== 4) { toast('الكود أربع خانات'); return codeEl.focus(); }
  session = {}; lastJoin = { t: 'join', name, code, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin);
};
codeEl.addEventListener('keydown', e => e.key === 'Enter' && $('#join').click());
nameEl.addEventListener('keydown', e => e.key === 'Enter' && (codeEl.value.trim() ? $('#join') : $('#create')).click());

// ---------- اللوبي ----------
$('#copy').onclick = async () => {
  const link = `${location.origin}/?room=${S.code}`;
  try { await navigator.clipboard.writeText(link); toast('اننسخ الرابط، ارسله في الديسكورد'); }
  catch { toast('الكود: ' + S.code); }
};
// باركود الدعوة: نافذة فيها باركود كبير للرابط والكود (المكتبة تنحمل أول ما تضغط)
if (IN_DISCORD) ['frInv', 'frBtn'].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; });
$('#qrBtn').onclick = async () => {
  if (!window.qrcode) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/qrcode.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }).catch(() => {});
  if (!window.qrcode || !S) return toast('ما قدرت أطلع الباركود، جرّب مرة ثانية');
  const q = qrcode(0, 'M'); q.addData(`${location.origin}/?room=${S.code}`); q.make();
  const m = document.createElement('div'); m.className = 'overlay qrmodal';
  const gc = (typeof LBCOL !== 'undefined' && LBCOL[S.game]) || '#5d3a8c', gi = ($('#lbIc') || {}).innerHTML || '', gn = (typeof GNAME !== 'undefined' && GNAME[S.game]) || ($('#lobbyTitle') || {}).textContent || '';
  m.innerHTML = `<div class="qrbox qrtk" style="--gc:${esc(gc)}"><div class="qrtk-top"><span class="qrtk-ic">${gi}</span><div><small>تذكرة دخول</small><h3>${esc(gn)}</h3></div></div><div class="qrtk-body"><div class="qrimg">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><b class="qrcode">${[...S.code].map((ch, i) => `<i style="--i:${i}">${esc(ch)}</i>`).join('')}</b><small>صوّر الباركود بكاميرا جوالك، أو اكتب الكود بالموقع</small><div class="qrtk-act"><button type="button" class="btn yellow" data-qcopy>انسخ الرابط</button><button type="button" class="btn">تم</button></div></div></div>`;
  m.querySelector('[data-qcopy]').onclick = e => { e.stopPropagation(); $('#copy').click(); };
  m.onclick = e => { if (e.target === m || e.target.closest('button')) { m.classList.add('out'); setTimeout(() => m.remove(), 250); } };
  document.body.appendChild(m); sfx('pop');
};
$('#start').onclick = () => send({ t: 'start' });
$('#teamBtn').onclick = () => send({ t: 'teams', on: !S.teams });
$('#shuffleBtn').onclick = () => send({ t: 'shuffle' });
$('#leave').onclick = $('#leave2').onclick = () => send({ t: 'leave' });
let ovDis1 = false; $('#ovx').onclick = () => { const h = S.players.find(p => p.h); if (!S.spec && h && h.id === S.me) return send({ t: 'again' }); ovDis1 = true; $('#over').hidden = true; }; // الهوست: يرجع اللوبي، غيره: يقفل النتيجة ويبقى بالغرفة
$('#again').onclick = () => send({ t: 'again' });

function renderLobby() {
  const host = S.players.find(p => p.h);
  const amHost = !!host && host.id === S.me;
  $('#roomcode').textContent = S.code;
  if (window.frStrip) frStrip(); // ربعك الأونلاين (finv.js)
  $('#pcount').textContent = `(${S.players.length}/${S.max})`;
  $('#lobbyTitle').textContent = GNAME[S.game];
  $('#lbIc').textContent = (typeof GEMO !== 'undefined' && GEMO[S.game]) || '🎲';
  $('#lbDesc').innerHTML = [(typeof LBLURB !== 'undefined' && LBLURB[S.game]) || '', (GINFO[S.game] || '').replace(/ \(.*\)$/, '')].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('<i> · </i>');
  $('#lbanner').style.setProperty('--gc', (typeof LBCOL !== 'undefined' && LBCOL[S.game]) || '#8a5a2b');
  const plist = S.teams ? [...S.players].sort((a, b) => a.tm - b.tm) : S.players;
  const canBot = amHost && !S.spec && typeof BOTGAMES !== 'undefined' && BOTGAMES.includes(S.game) && S.players.length < S.max;
  const thr = window.thrOf ? thrOf(S) : null; // عرش الغرفة (aura.js)
  $('#plist').innerHTML = plist.map(p =>
    `<li data-id="${p.id}" class="${p.on ? '' : 'off'}${S.teams ? ' t' + p.tm : ''}${p.id === S.me ? ' me' : ''}${window.auCls ? auCls(p) : ''}${p.id === thr ? ' thr' : ''}">${window.auIn ? auIn(p) : ''}${p.id === thr ? '<i class="thr-bg" aria-hidden="true"></i><span class="thr-tag">صاحب العرش</span>' : ''}<span class="pav"${window.lonAt ? lonAt(p) : ''}>${(() => { const pic = p.pic || (p.cs && p.cs.a) || ''; return /^https:\/\/cdn\.discordapp\.com\//.test(pic) ? `<img class="pavimg" src="${esc(pic)}" alt="" loading="lazy" onerror="this.remove()">` : ''; })()}${esc(p.av || (p.bot ? '🤖' : [...String(p.name).trim()][0] || '؟'))}</span>${nmTag(p)}${p.bot ? ' <span class="botx">بوت</span>' : ''}${p.w ? `<span class="wins">🏆 ${p.w}</span>` : ''}${S.teams ? `<span class="tag">فريق ${['أ', 'ب'][p.tm]}</span>` : ''}${p.id === S.me ? ' <em>(أنت)</em>' : ''}${p.h ? '<span class="crown">المضيف</span>' : ''}${amHost && !p.h && p.id !== S.me ? `<button class="kick" data-id="${p.id}" title="طرد">✕</button>` : ''}</li>`
  ).join('') + (canBot ? '<li class="addchip"><button type="button" id="addBot2">+ أضف بوت</button></li>' : '');
  const ab = $('#addBot2'); if (ab) ab.onclick = () => send({ t: 'addbot' });
  if (window.thrAfter) thrAfter(S, thr);
  if (window.lonAfter) lonAfter(S); // لونك يختلط (lon.js)
  $$('#plist li[data-id]').forEach(li => li.onclick = e => { if (e.target.closest('button')) return; const q = S.players.find(x => x.id === li.dataset.id); if (q && q.cs && q.cs.pid) (window.hcOpen ? hcOpen(q.cs.pid) : openProfile(q.cs.pid)); });
  const isHost = host && host.id === S.me, enough = S.players.length >= S.min;
  $('#specwrap').hidden = !S.specs.length;
  $('#scount').textContent = `(${S.specs.length})`;
  $('#slist').innerHTML = S.specs.map(p => `<li data-id="${p.id}">${esc(p.name)}${p.id === S.me ? ' <em>(أنت)</em>' : ''}${isHost ? `<button class="kick" data-id="${p.id}" title="طرد">✕</button>` : ''}</li>`).join('');
  $('#start').hidden = !isHost;
  $('#savesBtn').hidden = !isHost || S.spec;
  const sb = $('#svBanner'), sp = window.svPend; sb.hidden = !(sp && isHost && !S.spec);
  if (!sb.hidden) {
    const here = S.players.filter(p => !p.bot).map(p => p.name), miss = sp.names.filter(n => !here.includes(n));
    sb.innerHTML = `<div><b>تكمّلون «${esc(GNAME[sp.game] || sp.game)}» المحفوظة</b><small>${esc(sp.info || '')}</small><small>${miss.length ? `ننتظر: ${esc(miss.join('، '))}، اللي ما يجي ياخذ مكانه بوت` : 'الكل موجود، جاهزين'}</small></div><div class="row"><button type="button" class="btn green" id="svGoNow">كمّل اللعبة</button><button type="button" class="btn sm" id="svCancel">لا، لعبة جديدة</button></div>`;
    $('#svGoNow').onclick = () => { send({ t: 'gload', sid: sp.sid }); window.svPend = null; };
    $('#svCancel').onclick = () => { window.svPend = null; renderLobby(); };
  }
  $('#start').disabled = !enough;
  $('#hint').textContent = !enough ? `نحتاج ${ar(S.min, 'لاعب', 'لاعبين')} على الأقل، انتظر ناس يدخلون`
    : isHost ? 'كل شي جاهز، ابدأ متى ما تبي' : 'ننتظر المضيف يبدأ اللعبة';
  if (S.spec) $('#hint').textContent = S.game === 'art' ? 'أنت متفرّج بالمرسم، تتابع الرسامين وتصوّت لو كنت حكم' : 'الغرفة ممتلئة، أنت متفرّج وتنضم أول ما ينفضى مكان';
  renderLobbySet(isHost);
  renderTour(isHost);
  renderTeams(isHost);
}
function renderTeams(isHost) {
  if (S.spec) { $('#teamrow').hidden = true; return; }
  if (S.game !== 'uno') return renderTeamsOther(isHost);
  $('#teamBtn').hidden = false;
  const can = S.players.length >= 4 && S.players.length % 2 === 0;
  $('#teamrow').hidden = !isHost;
  const tb = $('#teamBtn');
  tb.textContent = S.teams ? 'وضع الفرق: مفعّل ✓' : can ? 'وضع الفرق: مطفي' : 'وضع الفرق (يحتاج عدد زوجي، ٤ أو أكثر)';
  tb.disabled = !S.teams && !can;
  $('#shuffleBtn').hidden = !S.teams;
  const sl = $('#scoreline');
  sl.hidden = !(S.teams && S.score[0] + S.score[1] > 0);
  sl.textContent = `النتيجة، فريق أ ${S.score[0]} : ${S.score[1]} فريق ب`;
  if (S.teams) $('#hint').textContent += '، الفرق تتناوب بالجلوس: لاعب منكم ولاعب منهم';
}

// ---------- الكروت ----------
function cardEl(c, tag = 'div') {
  const el = document.createElement(tag);
  if (c.color === 'power') { const w = PWR[c.v] || ['✨', 'قدرة', '']; el.className = 'card power p-' + c.v; el.title = w[1] + '، ' + w[2]; el.innerHTML = `<span class="tl">✨</span><span class="mid"><span>${w[0]}</span></span><span class="pn">${w[1]}</span>`; return el; }
  const lab = /^\d$/.test(c.v) ? c.v : SYM[c.v];
  el.className = 'card ' + c.color;
  el.innerHTML = `<span class="tl">${lab}</span><span class="mid"><span>${lab}</span></span><span class="br">${lab}</span>`;
  if (c.m && window.btScar) btScar(el, c.m); // آثار الورقة (bscar.js)
  return el;
}
function backEl() {
  const el = document.createElement('div');
  el.className = 'card back';
  el.innerHTML = '<span class="mid"><span>UNO</span></span>';
  return el;
}
const vrank = v => /^\d$/.test(v) ? +v : 10 + ['draw1', 'draw5', 'skip', 'skipall', 'reverse', 'flip', 'draw2', 'wild', 'wd2', 'wild4', 'wdc'].indexOf(v);
// أونو فليب تنعرض بنفس شاشة الأونو: نحوّل حالتها لنفس شكل حالة الأونو
function flipAdapt(s) {
  const g = s && s.game === 'flip' && s.g; if (!g) return;
  const cv = c => ({ id: c.id, color: c.c, v: c.v });
  s.turn = g.turn; s.hand = g.hand.map(cv); s.top = cv(g.top); s.color = g.color; s.deck = g.deckN; s.dir = g.dir;
  s.ok = g.sub === 'play' ? g.hand.filter(c => c.ok).map(c => c.id) : [];
  s.pending = null; s.owed = 0; s.catch = g.catchable; s.mates = g.backs || null;
  s.players.forEach(p => { p.u = !!g.called[p.id]; });
}
const MODALC = { L: [['red', 'أحمر', '#e8362d'], ['yellow', 'أصفر', '#ffc928'], ['green', 'أخضر', '#1fa35c'], ['blue', 'أزرق', '#2a5bd7']], D: [['pink', 'وردي', '#ef6fae'], ['teal', 'تركوازي', '#18a7a0'], ['orange', 'برتقالي', '#f28a1c'], ['purple', 'بنفسجي', '#7b3fc7']] };
function modalColors(side) {
  $$('#colorModal [data-c]').forEach((b, i) => { const [c, n, h] = MODALC[side][i]; b.dataset.c = c; b.textContent = n; b.style.cssText = `--b:${h}` + (c === 'yellow' ? ';color:#16130f' : ''); });
}

// ---------- اللعبة ----------
function playCard(c) {
  if (c.color === 'power' && PTGT.includes(c.v)) return pickTarget(c);
  if (c.v === '7' && S.opts && S.opts.seven0 && S.game === 'uno' && S.players.length > 2) return pickTarget(c, true);
  if (c.color === 'wild') { wildId = c.id; modalColors(S.game === 'flip' && S.g.side === 'D' ? 'D' : 'L'); $('#colorModal').hidden = false; }
  else send({ t: 'play', id: c.id });
}
$$('#colorModal [data-c]').forEach(b => b.onclick = () => {
  $('#colorModal').hidden = true;
  if (wildId !== null) send({ t: 'play', id: wildId, color: b.dataset.c });
  wildId = null;
});
// اختيار اللاعب للقدرة
function pickTarget(c, seven) {
  const w = seven ? ['🔄', 'تبديل الأوراق', 'تاخذ أوراقه وياخذ أوراقك'] : PWR[c.v], m = $('#pwrModal');
  m.querySelector('h3').textContent = `${w[0]} ${w[1]}، على مين؟`;
  m.querySelector('p').textContent = w[2];
  const L = m.querySelector('.pwrlist'); L.innerHTML = '';
  S.players.filter(p => p.id !== S.me).forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.innerHTML = `${esc(p.av || '')} ${esc(p.name)} <small>${p.n} 🂠</small>`; b.onclick = () => { m.hidden = true; send({ t: 'play', id: c.id, target: p.id }); }; L.appendChild(b); });
  m.hidden = false;
}
$('#pwrModal').addEventListener('click', e => { if (e.target.id === 'pwrModal' || e.target.closest('.pwrx')) e.currentTarget.hidden = true; });
// التجسّس: أوراق اللاعب تطلع لك ٥ ثواني
function showPeek(m) {
  const o = $('#peekOv'); o.querySelector('b').textContent = `👀 أوراق ${m.name}`;
  const h = o.querySelector('.peekhand'); h.innerHTML = ''; [...m.hand].sort((a, b) => CORDER[a.color] - CORDER[b.color] || vrank(a.v) - vrank(b.v)).forEach(c => h.appendChild(cardEl(c)));
  o.hidden = false; sfx('whoosh'); let n = Math.round((m.ms || 5000) / 1000); const cd = o.querySelector('em'); cd.textContent = n;
  clearInterval(showPeek.t); showPeek.t = setInterval(() => { n--; cd.textContent = n; if (n <= 0) { clearInterval(showPeek.t); o.hidden = true; } }, 1000);
}
function powerFx(m) {
  const w = PWR[m.k]; if (!w) return;
  const nm = id => (S.players.find(p => p.id === id) || {}).name || '';
  const me = m.to === S.me, by = m.from === S.me;
  if (m.k === 'got') return;
  const txt = m.k === 'shield' ? `🛡️ ${nm(m.from)} صدّ السحب ورجّعه على ${nm(m.to)}!` : `${w[0]} ${nm(m.from)} استخدم «${w[1]}»${m.to ? ' على ' + nm(m.to) : ''}`;
  const f = $('#pwrFx'); f.innerHTML = `<i>${w[0]}</i><span>${esc(txt)}</span>`; f.className = 'pwrfx show' + (me ? ' me' : '');
  clearTimeout(powerFx.t); powerFx.t = setTimeout(() => f.classList.remove('show'), 2600);
  sfx({ spy: 'whoosh', steal: 'pop', rain: 'penalty', bomb: 'bang', swap: 'shuffle', freeze: 'chime', gift: 'coin', shield: 'bell' }[m.k] || 'pop');
}
$('#colorModal').addEventListener('click', e => { if (e.target.id === 'colorModal') { e.currentTarget.hidden = true; wildId = null; } });
$('#deck').onclick = () => { if (S.turn === S.me && S.phase === 'play' && S.pending === null) send({ t: 'draw' }); else if (S.turn === S.me && S.pending !== null) toast('لعب الورقة اللي سحبتها أو مرّر'); };
$('#unoBtn').onclick = () => send({ t: 'uno' });
$('#pass').onclick = () => send({ t: 'pass' });
$('#catch').onclick = () => send({ t: 'catch' });
$('#fcY').onclick = () => send({ t: 'chal', yes: true });
$('#fcN').onclick = () => send({ t: 'chal', yes: false });

const PAL = ['#e8362d', '#2a5bd7', '#1fa35c', '#ffc928'], TC = ['#e8362d', '#2a5bd7'];
function renderGame() {
  const FL = S.game === 'flip' ? S.g : null, chal = !!(FL && FL.sub === 'chal' && FL.chal && S.phase === 'play');
  const playing = S.phase === 'play' && !chal, mine = playing && S.turn === S.me;
  $('.room').classList.toggle('flipg', !!FL); $('.room').classList.toggle('dark', !!FL && FL.side === 'D');
  $('.tablename small').textContent = FL ? (FL.side === 'D' ? 'الوجه الغامق 🌙' : 'الوجه الفاتح ☀️') : 'ألعاب';
  const i = S.players.findIndex(p => p.id === S.me), n = S.players.length, spec = !!S.spec, m = spec ? n : n - 1;
  const myTm = spec ? null : S.players[i].tm;
  const amHost = !spec && S.players.some(p => p.h && p.id === S.me);

  // الخصوم يجلسون على قوس الطاولة: اللي بعدي على يساري، وآخرهم على يميني
  const others = Array.from({ length: m }, (_, k) => S.players[(spec ? k : i + 1 + k) % n]);
  $('#opps').innerHTML = others.map((p, k) => {
    const a = Math.PI * (k + 1) / (m + 1);
    const x = 50 - 40 * Math.cos(a), y = 58 - 46 * Math.sin(a);
    const col = S.teams ? TC[p.tm] : PAL[S.players.indexOf(p) % 4];
    return `<div class="seat${p.id === S.turn && playing ? ' turn' : ''}${p.on ? '' : ' off'}" data-id="${p.id}" style="left:${x}%;top:${y}%">
      ${p.id === S.turn && playing ? '<div class="arrow"><b></b>▼</div>' : ''}${amHost ? `<button class="kick" data-id="${p.id}" title="طرد">✕</button>` : ''}<div class="avatar" style="background:${col};color:${col === '#ffc928' ? '#16130f' : '#fff'}">${face(p)}</div>
      <div class="nm">${esc(p.name)}</div>${p.w ? `<span class="wins">🏆 ${p.w}</span>` : ''}${S.teams ? `<span class="tm${!spec && p.tm === myTm ? ' mate' : ''}">${spec ? 'فريق ' + ['أ', 'ب'][p.tm] : p.tm === myTm ? 'فريقك' : 'خصم'}</span>` : ''}<div class="backs${S.mates && S.mates[p.id] ? ' open' : ''}">${S.mates && S.mates[p.id] ? [...S.mates[p.id]].sort((x, y) => (x.color > y.color ? 1 : x.color < y.color ? -1 : vrank(x.v) - vrank(y.v))).map(c => `<i class="mc ${c.color}">${/^\d$/.test(c.v) ? c.v : (SYM[c.v] || "★")}</i>`).join('') : (p.bk && window.btBacks ? btBacks(p.bk) : '<i></i>'.repeat(Math.min(p.n, 8)))}</div><span class="cnt">${p.n}</span></div>`;
  }).join('');

  // وسط الطاولة
  const deck = $('#deck'); deck.innerHTML = ''; { const b = backEl(); if (S.bkd && window.btScar) btScar(b, S.bkd, 1); deck.appendChild(b); } if (window.btTable) btTable(S.game === 'uno' ? S.btm : null); else if (S.btm && S.btm.length || S.bkd || S.hand.some(c => c.m)) loadGame('_bs').then(() => S && !$('#game').hidden && renderGame()).catch(() => {});
  deck.insertAdjacentHTML('beforeend', `<small>${S.deck}</small>`);
  deck.classList.toggle('can', mine && S.pending === null);
  const disc = $('#discard'); disc.innerHTML = ''; if (S.top) disc.appendChild(cardEl(S.top));
  disc.style.setProperty('--glow', HEX[S.color] || '#555');
  const sc = $('#score'); sc.hidden = !S.teams;
  if (S.teams) sc.innerHTML = spec ? `<span style="background:${TC[0]}">فريق أ ${S.score[0]}</span><span style="background:${TC[1]}">${S.score[1]} فريق ب</span>`
    : `<span style="background:${TC[myTm]}">فريقك ${S.score[myTm]}</span><span style="background:${TC[1 - myTm]}">${S.score[1 - myTm]} الخصم</span>`;

  // ما عندك ورقة تنفع: كل شي يبهت إلا كومة السحب
  const must = mine && S.pending === null && S.ok.length === 0;
  $('.room').classList.toggle('mustdraw', must);
  $('#deck').classList.toggle('must', must);
  const t = $('#turn');
  t.className = 'turn' + (mine ? ' mine' : '') + (must ? ' warn' : '');
  const vic = chal && FL.chal.victim === S.me;
  $('#fcY').hidden = $('#fcN').hidden = !vic;
  if (chal) { t.className = 'turn' + (vic ? ' mine' : ''); }
  t.innerHTML = chal ? (vic ? `${esc(S.players.find(p => p.id === FL.chal.by)?.name || '')} لعب ${FL.chal.kind === 'wd2' ? '+٢ ملوّن' : 'ملوّن سحب لون'}: تقبل أو تتحدّاه؟ <span class="cd"></span>` : `${esc(S.players.find(p => p.id === FL.chal.victim)?.name || '')} يقرر: يقبل أو يتحدّى… <span class="cd"></span>`) : !playing ? '' : must ? 'ما عندك ورقة تنفع، اسحب من الكومة! <span class="cd"></span>'
    : mine ? (S.pending !== null ? 'العب الورقة اللي سحبتها أو مرّر' : S.owed > 0 ? `رد بـ +${S.top && S.top.v === 'wild4' ? '٤' : '٢'} أو اسحب ${S.owed}!` : 'دورك!') + ' <span class="cd"></span>'
    : `دور ${esc(S.players.find(p => p.id === S.turn)?.name || '')}${S.owed > 0 ? `، عليه يسحب ${S.owed}` : ''} <span class="cd"></span>`;
  tick();
  $('#log').innerHTML = S.log.slice(-2).map(esc).join('<br>');

  // الأزرار
  const meP = S.players.find(q => q.id === S.me);
  $('#unoBtn').hidden = spec || !(playing && S.hand.length <= 2) || !!(meP && meP.u);
  $('#specTag').hidden = !spec; $('#hand').hidden = spec;
  $('.room').classList.toggle('watching', spec);
  const sb = $('#specBtn'); sb.hidden = !S.specs.length; $('#specN').textContent = S.specs.length;
  if (!S.specs.length) $('#specPanel').hidden = true;
  else if (!$('#specPanel').hidden) drawSpecPanel();
  $('#pass').hidden = !(mine && S.pending !== null);
  $('#catch').hidden = spec || !(playing && S.catch && S.catch !== S.me);

  // يدي على شكل مروحة
  const hand = $('#hand'); hand.innerHTML = '';
  const cards = [...S.hand].sort((a, b) => CORDER[a.color] - CORDER[b.color] || vrank(a.v) - vrank(b.v));
  const N = cards.length, cw = innerWidth < 760 ? 68 : 86;
  const sp = Math.min(cw * 0.72, (($('.handzone').clientWidth || innerWidth) - (innerWidth < 760 ? 0 : 120) - 56 - cw) / Math.max(N - 1, 1));
  const step = Math.min(3.4, 26 / Math.max(N, 1));
  cards.forEach((c, k) => {
    const el = cardEl(c, 'button'), d = k - (N - 1) / 2;
    el.dataset.id = c.id;
    el.style.marginLeft = (k ? sp - cw : 0) + 'px';
    el.style.setProperty('--r', d * step + 'deg');
    el.style.setProperty('--y', d * d * 1.1 + 'px');
    if (mine) {
      const ok = S.ok.includes(c.id);
      el.classList.add(ok ? 'ok' : 'no');
      el.onclick = () => ok ? playCard(c) : (sfx('nope'), toast('ما تنفع الحين'));
    } else if ((S.jin || []).includes(c.id)) { el.classList.add('ok', 'jin'); el.title = 'اقفز فيها!'; el.onclick = () => send({ t: 'play', id: c.id }); }
    hand.appendChild(el);
  });
  hand.classList.toggle('mine', mine);
  fx();

  // نهاية الجولة
  const over = S.phase === 'over';
  if (!over) ovDis1 = false;
  $('#over').hidden = !over || ovDis1;
  if (over) {
    const me = S.players[i] || {};
    const wt = $('#winteam');
    if (S.teams && S.winTeam != null) {
      $('#winner').textContent = spec ? 'فاز فريق ' + ['أ', 'ب'][S.winTeam] : S.winTeam === myTm ? 'فاز فريقك! 🎉' : 'فاز الفريق الخصم';
      wt.hidden = false; wt.textContent = 'الفائزين: ' + S.players.filter(p => p.tm === S.winTeam).map(p => p.name).join(' و ');
    } else {
      wt.hidden = !FL; if (FL) wt.textContent = 'مجموع نقاط أوراق الباقين: ' + FL.total;
      $('#winner').textContent = !spec && S.winner === me.name && S.hand.length === 0 ? 'فزت! 🎉' : `فاز ${S.winner}`;
    }
    $('#board').innerHTML = [...S.players].sort((a, b) => b.w - a.w).map(p => `<li${p.id === S.me ? ' class="me"' : ''}><span>${esc(p.name)}</span><b>🏆 ${p.w}</b></li>`).join('');
    const host = S.players.find(p => p.h);
    $('#again').hidden = spec || !(host && host.id === S.me);
    $('#waitHost').hidden = !$('#again').hidden;
  }
}

// ---------- الحركات والأصوات ----------
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const ctr = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function fromDeck(el, deck, delay = 0) {
  const c = ctr(el);
  el.animate([{ translate: `${deck.x - c.x}px ${deck.y - c.y}px`, scale: .5, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }],
    { duration: 420, delay, easing: EASE, fill: 'backwards' });
}
function flyBack(from, to, delay = 0) {
  const b = backEl(); b.classList.add('fly');
  b.style.left = from.x - 20 + 'px'; b.style.top = from.y - 29 + 'px';
  document.body.appendChild(b);
  b.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${to.x - from.x}px,${to.y - from.y}px) scale(.8)`, opacity: .9 }],
    { duration: 380, delay, easing: EASE, fill: 'both' }).onfinish = () => b.remove();
}
function unoBurst(name) {
  const el = document.createElement('div'); el.className = 'unoburst';
  el.innerHTML = `<b>أونووو!!</b><span>${esc(name || '')}</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}
function confetti() {
  const cols = ['#e8362d', '#ffc928', '#1fa35c', '#2a5bd7'];
  for (let i = 0; i < 40; i++) {
    const d = document.createElement('i'); d.className = 'confetti';
    d.style.cssText = `left:${Math.random() * 100}vw;top:-20px;width:10px;height:14px;background:${cols[i % 4]}`;
    document.body.appendChild(d);
    d.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 40}px) rotate(${360 + Math.random() * 540}deg)` }],
      { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'ease-in', fill: 'backwards' }).onfinish = () => d.remove();
  }
}
function fx() {
  const p = prevS, s = S;
  if (!p || !s) return;
  const deck = ctr($('#deck')), cards = $$('#hand .card');
  const seatPos = id => { const e = document.querySelector(`.seat[data-id="${id}"]`); return e ? ctr(e) : null; };

  // بداية الجولة: توزيع الأوراق
  if (p.phase !== 'play' && s.phase === 'play') {
    cards.forEach((el, k) => { fromDeck(el, deck, k * 90); setTimeout(() => sfx('draw'), k * 90); });
    return;
  }
  if (p.phase !== 'play') return;

  // ورقة انلعبت: تطير من مكان اللاعب لورقة الرمي
  if (s.top && (!p.top || p.top.id !== s.top.id)) {
    const disc = $('#discard .card'), dc = ctr(disc);
    const src = p.turn === s.me ? { x: innerWidth / 2, y: innerHeight - 100 } : (seatPos(p.turn) || deck);
    disc.animate([{ translate: `${src.x - dc.x}px ${src.y - dc.y}px`, rotate: '-30deg', scale: .7 }, { translate: '0 0', rotate: '0deg', scale: 1 }], { duration: 400, easing: EASE });
    sfx('card');
    if (['draw2', 'wild4', 'draw1', 'draw5', 'wd2', 'wdc'].includes(s.top.v)) setTimeout(() => sfx('penalty'), 260);
    if (s.game === 'flip' && s.g && p.g && s.g.flips > p.g.flips) { setTimeout(() => sfx('catch'), 150); [$('#discard'), $('#hand'), $('.felt')].forEach(e => e.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], { duration: 520, easing: EASE })); }
  }

  // سحب الخصوم: ظهر ورقة يطير من الكومة لمقعدهم
  s.players.forEach(q => {
    if (q.id === s.me) return;
    const pq = p.players.find(x => x.id === q.id), to = seatPos(q.id);
    if (!pq || !to || q.n <= pq.n) return;
    for (let i = 0; i < Math.min(q.n - pq.n, 4); i++) flyBack(deck, to, i * 110);
    sfx('draw');
  });

  // أوراقي الجديدة تطير من الكومة ليدي
  const had = new Set(p.hand.map(c => c.id));
  const fresh = cards.filter(el => !had.has(+el.dataset.id));
  fresh.forEach((el, k) => fromDeck(el, deck, k * 110));
  if (fresh.length) sfx('draw');

  if (s.phase === 'play' && s.turn === s.me && p.turn !== s.me) sfx('turn');
  const last = s.log[s.log.length - 1];
  if (last && last !== p.log[p.log.length - 1]) {
    if (last.includes('أونو!')) { sfx('unoCall'); unoBurst(last.split(':')[0]); }
    else if (last.includes('مسك')) sfx('catch');
  }
  if (s.phase === 'over') {
    const mt = s.players.find(p => p.id === s.me)?.tm;
    const won = s.teams && s.winTeam != null ? s.winTeam === mt : s.hand.length === 0;
    if (!s.spec) setTimeout(() => { sfx('unoWin'); if (won) confetti(); }, 500);
    else if (p.phase !== 'over') setTimeout(() => sfx('unoWin'), 500);
  }
}

function render() {
  const ph = !S ? (IN_DISCORD ? 'connecting' : 'home') : S.phase === 'lobby' ? 'lobby' : S.game === 'uno' || S.game === 'flip' ? 'game' : 'game2';
  ['home', 'connecting', 'lobby', 'game', 'game2'].forEach(id => $('#' + id).hidden = id !== ph);
  document.body.classList.toggle('onhome', ph === 'home');
  document.body.classList.toggle('ingame', ph === 'game');
  document.body.classList.toggle('ingame2', ph === 'game2');
  $('#chatfab').hidden = !S; drawBell();
  if (!S) { $('#chatbox').hidden = true; $('#emojiBar').hidden = true; chatLog = []; unread = 0; badge(); }
  if (ph !== 'game') $('#colorModal').hidden = true;
  if (ph === 'lobby') renderLobby();
  if (window.rdLobby) rdLobby(ph === 'lobby' ? S : null); // ديكور الغرفة (decor.js)
  if (window.enLobby) enLobby(ph === 'lobby' ? S : null); // الدخلات (entr.js)
  if (typeof hauntLobby === 'function') hauntLobby(ph);
  if (ph === 'game') renderGame();
  if (ph === 'game2') renderOther();
  saveBtns(); modBtn();
  if (window.nightState) try { nightState(S); } catch (e) { console.error(e); } // سهرة ترتيب (night.js)
}

// ---------- شات وتفاعل بالايموجي ----------
let chatLog = [], unread = 0;
const EMOJIS = ['😂', '😡', '😭', '👏', '🔥', '😎', '🤯', '❤️'];
// عجلة التفاعل بشخصيات مرسومة: كل لاعب يختار شخصيته (تنحفظ) وتطلع فوق اسمه
let myChar = store.get('tarteeb-char'); if (!RC_WHO[myChar]) myChar = 'abu';
function drawWheel(pick) {
  const W = $('#emojiBar'), n = pick ? Object.keys(RC_WHO).length : EMOJIS.length, R = 92;
  const items = pick ? Object.keys(RC_WHO).map(k => [k, rcChar(k, 'laugh', 64), RC_WHO[k]]) : EMOJIS.map(e => [e, rcChar(myChar, RC_EMO[e], 64), RC_EXN[RC_EMO[e]]]);
  W.innerHTML = items.map(([k, svg, t], i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return `<button type="button" class="rwi${pick && k === myChar ? ' on' : ''}" data-${pick ? 'c' : 'e'}="${k}" title="${t}" style="left:calc(50% + ${(Math.cos(a) * R).toFixed(1)}px);top:calc(50% + ${(Math.sin(a) * R).toFixed(1)}px)">${svg}<small>${pick ? t : ''}</small></button>`; }).join('')
    + `<button type="button" class="rwc" id="rwMid">${pick ? 'رجوع' : 'شخصيتك'}<small>${pick ? '' : RC_WHO[myChar]}</small></button>`;
  W.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { send({ t: 'emoji', e: b.dataset.e, c: myChar }); W.hidden = true; });
  W.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { myChar = b.dataset.c; store.set('tarteeb-char', myChar); drawDockIc(); drawWheel(false); });
  $('#rwMid').onclick = () => drawWheel(!pick);
}
function drawDockIc() { $('#emojiIc').innerHTML = rcChar(myChar, 'laugh', 34); }
drawDockIc();
$('#emojiBtn').onclick = () => { const W = $('#emojiBar'); W.hidden = !W.hidden; if (!W.hidden) drawWheel(false); $('#chatbox').hidden = true; };
function badge() { const u = $('#unread'); u.hidden = !unread; u.textContent = unread; }
// تجميل الاسم (إطار ولون من متجر النقاط) وفتح الملف والترتيب
const NCOL = { 'nc:red': '#ff5a52', 'nc:blue': '#5b9bff', 'nc:green': '#3fd18a', 'nc:gold': '#ffc928', 'nc:pink': '#ff7ab8', 'nc:purple': '#a77bff', 'nc:cyan': '#2fd4e0' };
// تيم ترتيب: الأدوار والشارة (مشتركة مع me.js وworld.js)
const TMROLE = { founder: 'المؤسس', dev: 'المطوّر', design: 'المصمم', mod: 'المشرف', creator: 'صانع المحتوى', art: 'الرسّام', team: 'تيم ترتيب' };
const BXTT = Object.fromEntries([["ابن الحارة", "ولد الديرة", "صاحب الطاولة", "المشجّع", "الضحّاك", "أبو النكت", "الهادي", "المتحمّس", "السريع", "المتأخر دايم", "ملك الضحك", "صاحب الحظ", "الفزعة", "النشمي", "أبو الفزعات", "الطيّب", "الحبّوب", "المرح", "الشقي", "الجديد ع الساحة"], ["الصقر", "الذيب", "الشبح", "القناص", "الداهية", "المخطط", "الثعلب", "الفهد", "النمر", "الصاعقة", "العاصفة", "المحارب", "الفارس", "الحارس", "الخبير", "الحكيم", "المعلّم", "البطل الخفي"], ["كابوس الخصوم", "سيد الطاولة", "ملك الحارة", "أمير الديرة", "الإعصار", "البركان", "العقرب", "التنين الصغير", "صانع الأساطير", "كاسر الأرقام", "الجوكر", "قاهر البوتات"], ["سلطان ترتيب", "ملك الملوك", "الأسطورة الحية", "شيخ اللعّيبة", "إمبراطور الحظ", "حاكم الديرة", "الفارس الذهبي", "صاحب العرش", "النجم الأوحد", "رمز ترتيب"]].flatMap((L, r) => L.map((t, i) => ['tt:bx-' + r + '_t' + i, t]))); // ألقاب الصناديق المولّدة (نفس boxes.js TTL)
const TTNAME = { ...BXTT, 'tt:runes': 'قارئ النقوش', 'tt:keeper': 'حارس القلب', 'tt:captain': 'نوخذة', 'tt:bx-xm_snowman': 'رجل الثلج', 'tt:bx-xm_gifts': 'صاحب الهدايا', 'tt:bx-xm_santa': 'بابا نويل ترتيب', 'tt:ghais': 'غيص', 'tt:dana': 'راعي الدانة', 'tt:rookie': 'لاعب جديد', 'tt:veteran': 'محارب قديم', 'tt:legend': 'أسطورة الموسم', 'tt:slegend': 'أسطوري موسم', 'tt:wkchamp': 'بطل الأسبوع', 'tt:bx-lucky': 'محظوظ', 'tt:bx-hunter': 'صياد الكنوز', 'tt:bx-epic': 'ملحمي', 'tt:bx-legend': 'أسطورة الصناديق', 'tt:bx-myth': 'خرافي', ...Object.fromEntries(Object.entries(TMROLE).map(([k, v]) => ['tt:tm-' + k, v])) };
const tmBadge = role => role ? `<i class="tmb" title="تيم ترتيب${TMROLE[role] && role !== 'team' ? ' · ' + TMROLE[role] : ''}"></i>` : '';
const ncAttr = nc => nc && nc.startsWith('nc:tm-') ? `class="nct nct-${nc.slice(6)}"` : nc && nc.startsWith('nc:bx-') ? `class="nct nct-${nc.slice(3)}"` : nc && NCOL[nc] ? `style="color:${NCOL[nc]}"` : '';
window.TMROLE = TMROLE; window.TTNAME = TTNAME; window.tmBadge = tmBadge; window.ncAttr = ncAttr;
function nmTag(p) { const f = p.cs && p.cs.fr, rk = (p.cs && p.cs.rk ? `<i class="rkdot rk-${p.cs.rk}" title="رانكه"></i>` : '') + (p.cs && p.cs.nt ? '<i class="ntb" title="بطل السهرة"></i>' : ''); const dw = p.cs && p.cs.dw; return (dw ? `<i class="dwt dwt${dw.c}${dw.fl ? ' fl' : ''}" title="ديوانية ${esc(dw.n)}"></i>` : '') + tmBadge(p.cs && p.cs.tb) + rk + (f ? `<span class="nf nf-${f.slice(3)}">${esc(p.name)}</span>` : esc(p.name)) + (window.stTag ? stTag(p.st || (p.cs && p.cs.stm)) : ''); }
function meApi() { return loadGame('_me'); }
function openFriends() { meApi().then(() => window.meFriends()); }
// دعوة من صديق أو أحد ضافك: كرت صغير تحت فيه «ادخل»
function frPop(m) {
  let el = document.getElementById('frPop'); if (!el) { el = document.createElement('div'); el.id = 'frPop'; el.className = 'frpop'; document.body.appendChild(el); }
  if (m.t === 'finv' && window.finvShow) return finvShow(m); // البطاقة الجديدة (finv.js)
  const inv = m.t === 'finv', g = (typeof GNAME !== 'undefined' && GNAME[m.game]) || '';
  el.innerHTML = inv ? `<div><b>${esc(m.n)}</b> يدعوك تلعبون${g ? ' ' + esc(g) : ''}</div><button class="btn sm red" id="frGo">ادخل</button><button class="btn sm" id="frNo">لا</button>`
    : `<div><b>${esc(m.n)}</b> ضافك لربعه</div><button class="btn sm yellow" id="frGo">ضيفه</button><button class="btn sm" id="frNo">بعدين</button>`;
  el.hidden = false; clearTimeout(frPop.t); frPop.t = setTimeout(() => { el.hidden = true; }, 20000);
  try { sfx('ding'); } catch {}
  el.querySelector('#frNo').onclick = () => { el.hidden = true; };
  el.querySelector('#frGo').onclick = () => {
    el.hidden = true;
    if (!inv) return fetch('/api/friends', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'add', pid: m.pid }) }).then(r => r.json()).then(o => toast(o.err || 'صرتوا ربع'));
    if (S && S.code === m.code) return;
    const name = myName() || (store.get('tarteeb-name') || ''); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
    if (S && S.code) send({ t: 'leave' });
    session = {}; lastJoin = { t: 'join', name, code: m.code, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin);
  };
}
function openProfile(pid) { meApi().then(() => window.meProfile(pid)); }
function openBoard() { meApi().then(() => window.meBoard()); }
function openWorld(z) { if (!/[?&]oldworld/.test(location.search)) return import('./realm/main.js').then(M => M.open(z || 'realm')).catch(e => { console.error(e); import('./world.js').then(M => M.open(z)).catch(() => toast('ما قدرنا نفتح العالم')); }); import('./world.js').then(M => M.open(z)).catch(e => { console.error(e); toast('ما قدرنا نفتح العالم'); }); }
function openSeason() { meApi().then(() => window.progOpen('season')); }
// جدول البطولة باللوبي
function renderTour(isHost) {
  const box = $('#tourBox'); if (!box) return; const T = S.tour;
  if (!T || !(S.opts && S.opts.tour)) { box.hidden = true; if ($('#start').dataset.tour) { $('#start').textContent = 'ابدأ اللعبة ▶'; delete $('#start').dataset.tour; } return; }
  box.hidden = false; const N = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const rn = (i, n) => n - i === 1 ? 'النهائي' : n - i === 2 && T.rounds[0].length >= 4 ? 'نصف النهائي' : `الدور ${N(i + 1)}`;
  const total = Math.round(Math.log2(T.rounds[0].length * 2));
  box.innerHTML = `<div class="tourhd"><b>البطولة</b>${T.champ ? `<span class="tchamp">البطل: ${esc(T.champ)}</span>` : T.cur ? `<span>${rn(T.cur[0], total)}</span>` : ''}${isHost && T.champ ? '<button type="button" class="btn sm" id="tourNew">بطولة جديدة</button>' : ''}</div>
    <div class="tourbr">${T.rounds.map((R, i) => `<div class="tourrd"><small>${rn(i, total)}</small>${R.map((x, j) => `<div class="tourm${T.cur && T.cur[0] === i && T.cur[1] === j ? ' cur' : ''}"><div class="${x.w === 'a' ? 'w' : x.w ? 'l' : ''}">${esc(x.a || 'فاضي')}</div><div class="${x.w === 'b' ? 'w' : x.w ? 'l' : ''}">${esc(x.b || 'فاضي')}</div></div>`).join('')}</div>`).join('')}
      ${!T.champ ? `<div class="tourrd fin"><small>البطل</small><div class="tourm"><div>؟</div></div></div>` : ''}</div>`;
  const nb = $('#tourNew'); if (nb) nb.onclick = () => send({ t: 'opt', k: 'tournew' });
  $('#start').dataset.tour = 1;
  if (T.cur && !T.champ) { const M = T.rounds[T.cur[0]][T.cur[1]]; $('#start').textContent = `ابدأ: ${M.a} ضد ${M.b} ▶`; } else $('#start').textContent = T.champ ? 'ابدأ بطولة جديدة ▶' : 'ابدأ البطولة ▶';
}
function drawMsgs() {
  const box = $('#msgs');
  const ids = S ? S.players.map(p => p.id) : [], CC = ['#c62828', '#7b3fc7', '#1c5fd0', '#1f8f52', '#e07a1f', '#c2185b', '#00838f', '#6b5634'];
  box.innerHTML = chatLog.map(m => { const me = S && m.from === S.me, c = CC[Math.max(0, ids.indexOf(m.from)) % CC.length];
    return `<div class="msg${me ? ' me' : ''}"><span class="mav" style="background:${(window.lonOf && lonOf(m.from)) || (me ? '#2fbf6a' : c)}">${esc([...String(m.name).trim()][0] || '؟')}</span><div class="mtx">${(() => { const q = S && S.players.find(x => x.id === m.from), nc = q && q.cs && q.cs.nc; return `<b ${nc ? ncAttr(nc) : `style="color:${me ? '#ffc928' : c}"`}>${tmBadge(q && q.cs && q.cs.tb)}${window.auName ? auName(q, esc(m.name)) : esc(m.name)}${window.stTag && q ? stTag(q.st || (q.cs && q.cs.stm)) : ''}</b>`; })()}${(window.hcChat && hcChat(m.text, m.name)) || `<span class="nt">${esc(m.text)}</span>`}</div></div>`; }).join('');
  const cc = $('#chatCount'); if (cc) cc.textContent = S ? `${(S.players || []).length + (S.specs || []).length} بالغرفة` : '';
  box.scrollTop = box.scrollHeight;
}
function openChat(open) {
  $('#chatbox').hidden = !open; $('#emojiBar').hidden = true;
  if (open) { unread = 0; badge(); drawMsgs(); setTimeout(() => $('#chatin').focus(), 50); }
}
const QUICK = ['يلا!', 'دورك', 'حظ أوفر', 'ههههه', 'GG', 'لحظة', 'والله؟!', 'تسلم'];
$('#quick').innerHTML = QUICK.map(q => `<button type="button">${q}</button>`).join('');
$$('#quick button').forEach(b => b.onclick = () => send({ t: 'chat', text: b.textContent }));
// تنبيه الدور: يشتغل لين تكون الصفحة مفتوحة (حتى لو بتبويب ثاني)
let notifyOn = !!store.get('tarteeb-notify') && 'Notification' in window && Notification.permission === 'granted';
const drawBell = () => { const b = $('#bellBtn'); b.hidden = !S || !('Notification' in window); b.textContent = notifyOn ? '🔔' : '🔕'; };
$('#bellBtn').onclick = async () => {
  if (!notifyOn) {
    let perm = Notification.permission; if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') return toast('التنبيهات محظورة من إعدادات المتصفح');
    notifyOn = true; toast('بنبّهك لما يجي دورك والصفحة بالخلفية');
  } else { notifyOn = false; toast('انطفى التنبيه'); }
  store.set('tarteeb-notify', notifyOn); drawBell();
};
function isMyTurn(s) {
  if (!s || s.spec || s.phase !== 'play') return false;
  const g = s.g, m = s.players.find(p => p.id === s.me), tm = m ? m.tm : null;
  if (s.game === 'uno') return s.turn === s.me;
  if (!g) return false;
  if (s.game === 'liars') return g.sub === 'play' && g.turn === s.me;
  if (s.game === 'outside') return (g.sub === 'ask' && g.asker === s.me) || (g.sub === 'qa' && g.target === s.me);
  if (s.game === 'flip') return g.turn === s.me;
  if (s.game === 'sus') return g.sub === 'meet' && !!g.meet && g.meet.sub === 'vote' && !!g.me && g.me.alive && !g.meet.mine;
  if (s.game === 'codes') return g.turn === tm;
  if (s.game === 'jackaroo') return g.turn === g.seat;
  if (s.game === 'draw') return g.sub === 'choose' && g.drawer === s.me;
  if (s.game === 'hive') return (g.sub === 'pick' && g.turn === tm) || g.answering === tm;
  return false;
}
function notifyTurn() {
  if (!notifyOn || !document.hidden) return;
  if (isMyTurn(S) && !(prevS && prevS.game === S.game && isMyTurn(prevS))) {
    try { new Notification('ترتيب | دورك!', { body: 'ارجع للعبة', tag: 'turn', icon: 'icons/icon-192.png' }); } catch {}
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
}
$('#chatBtn').onclick = () => openChat($('#chatbox').hidden);
function sendChat() { const t = $('#chatin').value.trim(); if (!t) return; send({ t: 'chat', text: t }); $('#chatin').value = ''; }
$('#chatsend').onclick = sendChat;
$('#chatin').addEventListener('keydown', e => e.key === 'Enter' && sendChat());
// ---------- مؤقت الدور (١٥ ثانية) ----------
let lastTick = -1;
function tick() {
  if (!S || S.phase !== 'play') return;
  const r = Math.max(0, Math.ceil((S.left - (Date.now() - S.t0)) / 1000));
  $$('.arrow b, #turn .cd').forEach(b => b.textContent = r);
  const urgent = r <= 5;
  $('#turn').classList.toggle('urgent', urgent);
  $$('.arrow').forEach(a => a.classList.toggle('urgent', urgent));
  if (S.turn === S.me && urgent && r > 0 && r !== lastTick) sfx('tick');
  lastTick = r;
}
setInterval(tick, 250);

// فقاعة رسالة فوق صاحبها
function showBubble(id, text) {
  document.querySelectorAll(`.bubble[data-id="${id}"]`).forEach(b => b.remove());
  const el = document.querySelector(`.seat[data-id="${id}"], .lp[data-id="${id}"], .pchip[data-id="${id}"], .dlop[data-id="${id}"], .qfop[data-id="${id}"]`) || document.querySelector(`#plist li[data-id="${id}"]`);
  const pos = el ? ctr(el) : { x: innerWidth / 2, y: innerHeight - 190 };
  const b = document.createElement('div'); b.className = 'bubble'; b.dataset.id = id; b.textContent = text;
  b.style.left = Math.min(Math.max(pos.x, 120), innerWidth - 120) + 'px';
  b.style.top = (el ? pos.y - 85 : pos.y) + 'px';
  document.body.appendChild(b);
  b.animate([
    { transform: 'translate(-50%,-100%) scale(.3)', opacity: 0 },
    { transform: 'translate(-50%,-112%) scale(1.08)', opacity: 1, offset: .12 },
    { transform: 'translate(-50%,-100%) scale(1)', opacity: 1, offset: .8 },
    { transform: 'translate(-50%,-125%) scale(.95)', opacity: 0 }
  ], { duration: 4200, easing: 'ease-out' }).onfinish = () => b.remove();
}
// ايموجي يطلع فوق مقعد صاحبه ويطير
function showReact(id, e, c) {
  const el = (S && S.me === id && document.getElementById('dlMine')) || document.querySelector(`.seat[data-id="${id}"], .lp[data-id="${id}"], .pchip[data-id="${id}"], .dlop[data-id="${id}"], .qfop[data-id="${id}"]`) || document.querySelector(`#plist li[data-id="${id}"]`);
  const fromSpec = !el && S && S.specs && S.specs.some(q => q.id === id); // المتفرجين: تطلع على جنب الشاشة مثل البث
  const pos = el ? ctr(el) : fromSpec ? { x: innerWidth - 50 - Math.random() * 40, y: innerHeight * .7 } : { x: innerWidth / 2, y: innerHeight - 200 };
  const d = document.createElement('div'); d.className = 'react' + (fromSpec ? ' fromspec' : ''); if (RC_EMO[e]) d.innerHTML = rcChar(RC_WHO[c] ? c : 'abu', RC_EMO[e], 96); else d.textContent = e;
  d.style.left = pos.x + 'px'; d.style.top = pos.y + 'px';
  document.body.appendChild(d);
  d.animate([
    { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
    { transform: 'translate(-50%,-90%) scale(1.7)', opacity: 1, offset: .25 },
    { transform: 'translate(-50%,-230%) scale(1.3) rotate(10deg)', opacity: 0 }
  ], { duration: 1900, easing: 'ease-out' }).onfinish = () => d.remove();
  sfx('pop');
}

// ---------- وضع ديسكورد Activity ----------
async function startActivity() {
  document.body.classList.add('activity');
  const msg = $('#connecting h2');
  try {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'discord-sdk.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const clientId = location.hostname.split('.')[0]; // العنوان داخل ديسكورد: <ApplicationID>.discordsays.com
    const sdk = new window.DiscordSDK(clientId);
    await sdk.ready();
    const { code } = await sdk.commands.authorize({ client_id: clientId, response_type: 'code', state: '', prompt: 'none', scope: ['identify'] });
    const r = await fetch('/.proxy/api/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
    const { access_token } = await r.json();
    if (!access_token) throw new Error('no token');
    await sdk.commands.authenticate({ access_token });
    activityHello = { t: 'activity', room: sdk.instanceId, token: access_token, av: myAv };
    connect();
  } catch (e) {
    console.error(e);
    msg.textContent = 'ما قدرنا نربط مع الديسكورد، جرّب تعيد تشغيل اللعبة';
  }
}

// ---------- صورة النتيجة: تنرسل للقروب أو الديسكورد ----------
async function resImage(suf) {
  try { await document.fonts.load('400 80px Lalezar'); await document.fonts.load('800 40px Tajawal'); } catch {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const ink = '#16130f', cream = '#f6ecd8', red = '#e8362d', yel = '#ffc928';
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
  x.fillStyle = cream; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(22,19,15,.06)'; for (let i = 0; i < 40; i++) for (let j = 0; j < 50; j++) if ((i + j) % 2) x.fillRect(i * 28, j * 28, 3, 3); // نقش خفيف
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  // الشعار واسم اللعبة
  x.fillStyle = ink; x.font = '400 120px Lalezar, Tajawal, sans-serif'; x.fillText('ترتيب', W / 2, 140);
  x.fillStyle = red; x.beginPath(); x.arc(W / 2 - 190, 160, 14, 0, 7); x.fill();
  const gname = (typeof GNAME !== 'undefined' && GNAME[S.game]) || S.game;
  x.font = '800 44px Tajawal, sans-serif'; const gw = x.measureText(gname).width + 60;
  rr(W / 2 - gw / 2 + 6, 236, gw, 74, 37); x.fillStyle = ink; x.fill(); rr(W / 2 - gw / 2, 230, gw, 74, 37); x.fillStyle = yel; x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke();
  x.fillStyle = ink; x.fillText(gname, W / 2, 268);
  // العنوان (الفايز)
  const title = ($('#winner' + suf).textContent || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim();
  rr(96, 360, W - 180, 190, 34); x.fillStyle = ink; x.fill(); rr(84, 348, W - 180, 190, 34); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 6; x.stroke();
  x.fillStyle = ink; let fs = 86; x.font = `400 ${fs}px Lalezar, Tajawal, sans-serif`; while (x.measureText(title).width > W - 260 && fs > 40) { fs -= 4; x.font = `400 ${fs}px Lalezar, Tajawal, sans-serif`; }
  x.fillText(title, W / 2 - 6, 443);
  const sub = $('#winteam' + suf); if (sub && !sub.hidden && sub.textContent.trim()) { x.font = '700 34px Tajawal, sans-serif'; x.fillStyle = '#5a5248'; x.fillText(sub.textContent.trim().slice(0, 60), W / 2, 590); }
  // الترتيب
  const rows = [...document.querySelectorAll('#board' + suf + ' li')].slice(0, 8).map(li => ({ n: (li.querySelector('span') || li).textContent.trim(), v: (li.querySelector('b') || {}).textContent || '', me: li.classList.contains('me') }));
  let y = 650;
  rows.forEach((r, i) => {
    const h = 74; rr(140, y, W - 280, h, 20); x.fillStyle = r.me ? yel : i === 0 ? '#fff2c2' : '#fffaf0'; x.fill(); x.lineWidth = 4; x.strokeStyle = ink; x.stroke();
    x.fillStyle = ink; x.textAlign = 'right'; x.font = '800 36px Tajawal, sans-serif'; x.fillText(`${'١٢٣٤٥٦٧٨'[i]}.  ${r.n}`.slice(0, 26), W - 170, y + h / 2 + 2);
    x.textAlign = 'left'; x.font = '800 32px Tajawal, sans-serif'; x.fillText(r.v.replace(/[^\d٠-٩]/g, '') ? r.v.replace('🏆', '').trim() + ' فوز' : '', 170, y + h / 2 + 2);
    x.textAlign = 'center'; y += h + 14;
  });
  // التذييل
  x.fillStyle = ink; x.fillRect(0, H - 120, W, 120);
  x.fillStyle = cream; x.font = '800 38px Tajawal, sans-serif'; x.fillText('تعال العب معنا: ' + location.host, W / 2, H - 72);
  x.font = '700 26px Tajawal, sans-serif'; x.fillStyle = yel; x.fillText(new Date().toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory' }), W / 2, H - 30);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
document.querySelectorAll('.shareres').forEach(b => b.onclick = async () => {
  b.disabled = true; const t = b.textContent; b.textContent = 'نجهّزها…';
  try {
    const blob = await resImage(b.dataset.res), f = new File([blob], 'tarteeb-result.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'نتيجة ترتيب' }).catch(() => {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tarteeb-result.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('نزّلت الصورة، ارسلها للقروب'); }
  } catch (e) { console.error(e); toast('ما قدرنا نسوي الصورة'); }
  b.disabled = false; b.textContent = t;
});

// ---------- منيو المود (علي وبشرى بس، السيرفر يتأكد) ----------
let modT = null, modData = null;
function modBtn() { const on = !!(S && S.boss && S.phase === 'play' && !S.spec); $('#modDot').hidden = !on; if (!on) modClose(); }
function modOpen() { if (!S || !S.boss) return; $('#modPanel').hidden = false; send({ t: 'mod', op: 'peek' }); clearInterval(modT); modT = setInterval(() => { if (!$('#modPanel').hidden) send({ t: 'mod', op: 'peek' }); }, 2000); }
function modClose() { $('#modPanel').hidden = true; clearInterval(modT); modT = null; }
$('#modDot').onclick = () => $('#modPanel').hidden ? modOpen() : modClose();
$('#modX').onclick = modClose;
document.addEventListener('keydown', e => { if (e.altKey && (e.key === 'm' || e.key === 'M' || e.code === 'KeyM') && S && S.boss) { e.preventDefault(); $('#modPanel').hidden ? modOpen() : modClose(); } });
let modSig = '';
function modRender(m) {
  modData = m; const b = $('#modBody'), sig = m.game + JSON.stringify(m.acts) + (S.players || []).map(p => p.id).join();
  if (sig === modSig && b.querySelector('.mplines')) { // نحدّث الكشف بس عشان القوائم المفتوحة ما تتسكر
    b.querySelector('.mplines').innerHTML = (m.lines || []).map(l => `<div>${esc(l)}</div>`).join('');
    let mm = b.querySelector('.mpmsg'); if (m.msg) { if (!mm) { mm = document.createElement('p'); mm.className = 'mpmsg'; b.appendChild(mm); } mm.textContent = m.msg; }
    return;
  }
  modSig = sig;
  const prevT = $('#mdT') && $('#mdT').value, prevN = $('#mdN') && $('#mdN').value;
  const needT = (m.acts || []).some(x => x[2]), opp = (S.players || []).filter(p => p.id !== S.me);
  const tsel = needT ? `<div class="mprow"><span>على مين:</span><select id="mdT">${opp.map(p => `<option value="${p.id}"${p.id === prevT ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>` : '';
  const acts = tsel + (m.acts || []).map(([op, t]) => {
    if (op === 'pts') return `<div class="mprow"><span>كم نقطة:</span><select id="mdN">${[1, 5, 10, 50, 100, 500].map(n => `<option${String(n) === prevN ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
    if (op === 'die') return `<div class="mprow"><span>${t}</span>${[1, 2, 3, 4, 5, 6].map(n => `<button class="btn sm" data-die="${n}">${n}</button>`).join('')}</div>`;
    if (op === 'dice') return `<div class="mprow"><span>${t}</span><select id="mdA">${[1, 2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join('')}</select><select id="mdB">${[1, 2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join('')}</select><button class="btn sm yellow" data-op="dice">ثبّت</button></div>`;
    return `<button class="btn sm yellow" data-op="${op}">${esc(t)}</button>`;
  }).join('');
  b.innerHTML = `<div class="mplines">${(m.lines || []).map(l => `<div>${esc(l)}</div>`).join('')}</div>${acts ? `<div class="mpacts">${acts}</div>` : ''}${m.msg ? `<p class="mpmsg">${esc(m.msg)}</p>` : ''}`;
  b.querySelectorAll('[data-die]').forEach(x => x.onclick = () => { send({ t: 'lroll', f: +x.dataset.die }); toast('رميت ' + x.dataset.die); });
  b.querySelectorAll('[data-op]').forEach(x => x.onclick = () => send(x.dataset.op === 'dice' ? { t: 'mod', op: 'dice', a: +$('#mdA').value, b: +$('#mdB').value } : { t: 'mod', op: x.dataset.op, id: $('#mdT') ? $('#mdT').value : '', n: $('#mdN') ? +$('#mdN').value : 1 }));
}

// ---------- سيف الألعاب ----------
const SAVEG = ['uno', 'chess', 'ludo', 'jackaroo', 'baloot', 'rich'];
const amHostNow = () => { const h = S && S.players.find(p => p.h); return !!(S && !S.spec && h && h.id === S.me); };
const canSave = () => !!S && S.phase === 'play' && SAVEG.includes(S.game) && amHostNow();
function saveBtns() { const on = canSave(); $('#saveG').hidden = !on || S.game !== 'uno'; $('#save2').hidden = !on; }
$('#saveG').onclick = $('#save2').onclick = () => send({ t: 'gsave' });
$('#savesBtn').onclick = () => { $('#saveList').innerHTML = '<p class="svempty">نجيبها…</p>'; $('#saveModal').hidden = false; send({ t: 'gsaves' }); };
$('#saveX').onclick = () => { $('#saveModal').hidden = true; };
$('#saveModal').onclick = e => { if (e.target.id === 'saveModal') $('#saveModal').hidden = true; };
function renderSaves(list) {
  const el = $('#saveList');
  if (!list.length) { el.innerHTML = '<p class="svempty">ما عندك ألعاب محفوظة. وأنت تلعب اضغط «احفظ» فوق، وتطلع لك هنا.</p>'; return; }
  const dt = t => new Date(t).toLocaleString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  el.innerHTML = list.map(x => `<div class="svit"><b>${esc(GNAME[x.game] || x.game)}</b><div class="row"><button class="btn sm green" data-load="${x.sid}">كمّل</button><button class="btn sm" data-del="${x.sid}">احذف</button></div><small>${esc(dt(x.t))} · ${esc(x.names.join('، '))}${x.bots ? ` + ${x.bots} بوت` : ''}</small>${x.info ? `<small>${esc(x.info)}</small>` : ''}</div>`).join('');
  el.querySelectorAll('[data-load]').forEach(b => b.onclick = () => { send({ t: 'gload', sid: b.dataset.load }); $('#saveModal').hidden = true; });
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm(T('تحذف هذي اللعبة المحفوظة؟'))) send({ t: 'gdel', sid: b.dataset.del }); });
}

window.quitGame = () => {
  const host = S && S.players.find(p => p.h), amHost = !S.spec && host && host.id === S.me;
  if (amHost && S.phase === 'play') { if (confirm(T('تبي ترجع الكل للغرفة؟'))) { if (canSave() && confirm(T('تحفظ اللعبة قبل؟ تقدرون تكمّلونها بعدين من «الألعاب المحفوظة»'))) send({ t: 'gsave' }); send({ t: 'tolobby' }); } return; }
  if (confirm(T('تبي تطلع من اللعبة؟'))) send({ t: 'leave' });
};
$('#quit').onclick = () => window.quitGame();
function drawSpecPanel() {
  const host = S.players.find(p => p.h), amHost = !S.spec && host && host.id === S.me;
  $('#specPanel').innerHTML = '<b>المتفرجين</b>' + S.specs.map(p => `<div>${esc(p.name)}${p.id === S.me ? ' <em>(أنت)</em>' : ''}${amHost ? `<button class="kick" data-id="${p.id}" title="طرد">✕</button>` : ''}</div>`).join('');
}
$('#specBtn').onclick = () => { const p = $('#specPanel'); p.hidden = !p.hidden; if (!p.hidden) drawSpecPanel(); };
document.addEventListener('click', e => {
  const k = e.target.closest('.kick'); if (!k || !S) return;
  const t = S.players.find(p => p.id === k.dataset.id) || S.specs.find(p => p.id === k.dataset.id);
  if (t && (IN_DISCORD || confirm(T('تطرد') + ` ${t.name} ` + T('من الغرفة؟')))) send({ t: 'kick', id: k.dataset.id });
});
const muteBtn = $('#mute');
muteBtn.textContent = sfx.on() ? '🔊' : '🔇';
muteBtn.onclick = () => { muteBtn.textContent = sfx.toggle() ? '🔊' : '🔇'; };

render();
IN_DISCORD ? startActivity() : connect();

// ---------- تثبيت التطبيق (PWA) ----------
let deferredInstall = null;
const installBtn = $('#install');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!IN_DISCORD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (!standalone) installBtn.hidden = false; });
window.addEventListener('appinstalled', () => { installBtn.hidden = true; deferredInstall = null; toast('انثبّت التطبيق 🎉'); });
if (!IN_DISCORD && !standalone && /iphone|ipad|ipod/i.test(navigator.userAgent) && !store.get('tarteeb-ioshint')) installBtn.hidden = false;
installBtn.onclick = async () => {
  if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; installBtn.hidden = true; }
  else { toast('في سفاري: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»'); store.set('tarteeb-ioshint', 1); installBtn.hidden = true; }
};

// زر «⋯» بالجوال: يجمع أزرار الثيم والتنبيه والتفاعل عشان ما تغطي اللعبة
(() => {
  const fm = document.getElementById('fabMore'), box = document.getElementById('chatfab'); if (!fm || !box) return;
  fm.onclick = e => { e.stopPropagation(); const o = box.classList.toggle('open'); fm.setAttribute('aria-expanded', o); fm.textContent = o ? '✕' : '⋯'; };
  document.addEventListener('pointerdown', e => { if (box.classList.contains('open') && !box.contains(e.target)) { box.classList.remove('open'); fm.textContent = '⋯'; fm.setAttribute('aria-expanded', false); } }, true);
})();
if (urlRoom && !IN_DISCORD && !session.code && nameEl.value.trim() && codeEl.value.length === 4) setTimeout(() => $('#join').click(), 300);
// بعد ما الصفحة تجهز: ترحيب الدعوة (مرة وحدة) وهدايا وصلتك وأنت مو موجود
setTimeout(() => { if (IN_DISCORD) return; fetch('/api/chal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'list' }) }).then(r => r.json()).then(o => { const c = (o.list || []).find(x => !x.mine && x.st === 'wait'); if (c) loadGame('_me').then(() => window.chalNet && chalNet({ t: 'chal', c })); }).catch(() => {}); }, 2200);
setTimeout(() => { if (IN_DISCORD) return; if (INV_FROM && !store.get('tarteeb-refshown')) loadGame('_me').then(() => window.invWelcome && invWelcome(INV_FROM)); fetch('/api/gift', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'inbox' }) }).then(r => r.json()).then(o => { if (o && o.list && o.list.length) loadGame('_me').then(() => window.giftNet && giftNet({ t: 'gift', e: o.list[0], more: o.list.length - 1 })); }).catch(() => {}); }, 1500);
