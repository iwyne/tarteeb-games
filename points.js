// نقاط السيرفر والملف الشخصي: كل لاعب (حسب جهازه أو حساب ديسكورد) يجمع نقاط من كل الألعاب.
// آخر كل جولة نرسل له وش أخذ (فوز +٢٠، لعب للآخر +٥، كل ٣ فوزات ورا بعض +١٠) ومستواه وترتيبه بالأسبوع.
// الحفظ عن طريق store.js (سوبابيس لو مفعّل، ولا ملفات data/). كل لاعب مفتاح u:<key>.
// الرصيد (bal) ينصرف بمتجر التجميل، والنقاط (pts) للترتيب ما تنقص.
const crypto = require('crypto');
const ST = require('./store');
let BEIT = () => {}, LON = null;
const LVL = 200, MIN_MS = +process.env.POINTS_MIN_MS || 30000; // كل مستوى ٢٠٠ نقطة، والجولة لازم تطول ٣٠ ثانية عشان تنحسب
const D = {}; let loaded = false;
let MULT = () => 1; // حدث النقاط المضاعفة (site.js)
let DIW = { add() {}, tag: () => null }; // الدواوين (diw.js)
let FEED = () => {}; // آخر الفايزين (site.js)
let ROOM = { mult: () => 1, live: () => null, stm: () => false, night: () => false }; // وضع البث (stream.js): نقاط ×2 بغرفة البث، ومين الستريمر
const pidOf = k => crypto.createHash('sha256').update('tarteeb|' + k).digest('base64url').slice(0, 10);
const PID = {}; // pid ← key
const UN = {}; // يوزر (حروف صغيرة) ← key
const UN_BAD = new Set(['admin', 'administrator', 'mod', 'mods', 'staff', 'team', 'tarteeb', 'tarteeb_team', 'support', 'system', 'discord', 'owner', 'root', 'bot', 'null', 'undefined', 'everyone', 'here']);
// ما نبدأ إلا وملفات اللاعبين كلها عندنا: لو فشلت القراءة نعيدها، وما نكمّل على فاضي أبد
const loadU = () => ST.load('u:').catch(e => { console.error('points load', e.message); return new Promise(r => setTimeout(r, 3000)).then(loadU); });
const ready = loadU().then(o => { for (const k in o) { const key = k.slice(2); D[key] = Object.assign(D[key] || {}, o[k]); } // المحفوظ هو الصح
  if (!Object.keys(o).length) { try { const old = JSON.parse(require('fs').readFileSync(process.env.POINTS_DATA || require('path').join(__dirname, 'data', 'points.json'), 'utf8')); for (const k in old) { D[k] = Object.assign({ bal: old[k].pts || 0 }, old[k]); ST.put('u:' + k, D[k]); } console.log('points: نقلنا', Object.keys(old).length, 'من points.json'); } catch {} } loaded = true; for (const k in D) { PID[pidOf(k)] = k; if (D[k].un) UN[String(D[k].un).toLowerCase()] = k; } console.log('points loaded', Object.keys(D).length, ST.on ? '(supabase)' : '(files)'); });
const save = k => { if (loaded) ST.put('u:' + k, D[k]); };

// الأسبوع يبدأ السبت بتوقيت الرياض، والشهر ميلادي بتوقيت الرياض
const RY = t => new Date(t + 3 * 3600e3);
function week(t = Date.now()) { const d = RY(t); const day = (d.getUTCDay() + 1) % 7; return Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5 - day)); }
const month = (t = Date.now()) => { const d = RY(t); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
const dayN = (t = Date.now()) => Math.floor((t + 3 * 3600e3) / 864e5);
const keyOf = p => p.bot ? null : p.uid ? 'd:' + p.uid : p.dev ? 'v:' + p.dev : null;
const lvl = pts => { const l = Math.floor(pts / LVL) + 1; return { lvl: l, into: pts - (l - 1) * LVL, need: LVL }; };

// قيمة اللاعب بفترة معيّنة (للترتيب)
function val(u, per, g) {
  const s = g && g !== 'all' ? (u.g && u.g[g]) : u; if (!s) return 0;
  if (per === 'week') return s.wk === week() ? s.wp || 0 : 0;
  if (per === 'month') return s.mo === month() ? s.mp || 0 : 0;
  return g && g !== 'all' ? s.pts || 0 : s.pts || 0;
}
function board(per = 'week', g = 'all', n = 50) {
  return Object.keys(D).map(k => ({ k, v: val(D[k], per, g) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n);
}
function rankOf(k, per = 'week', g = 'all') { const me = val(D[k] || {}, per, g); if (!me) return 0; let n = 1; for (const x in D) if (x !== k && val(D[x], per, g) > me) n++; return n; }

// ===== نقاط البث (منفصلة عن الترتيب العام والرصيد) =====
// u.lv = {d, dp, dw, wk, wp, ww, mo, mp, mw, p, w}: نقاط وفوزات اليوم والأسبوع والشهر والكل
function lvBump(u, pts, wins) {
  const L = u.lv = u.lv || {}, d = dayN(), wk = week(), mo = month();
  if (L.d !== d) { L.d = d; L.dp = 0; L.dw = 0; } if (L.wk !== wk) { L.wk = wk; L.wp = 0; L.ww = 0; } if (L.mo !== mo) { L.mo = mo; L.mp = 0; L.mw = 0; }
  L.dp += pts; L.wp += pts; L.mp += pts; L.p = (L.p || 0) + pts;
  L.dw += wins; L.ww += wins; L.mw += wins; L.w = (L.w || 0) + wins;
}
function lvVal(u, per, by) {
  const L = u.lv; if (!L) return 0; const w = by === 'w';
  if (per === 'day') return L.d === dayN() ? (w ? L.dw : L.dp) || 0 : 0;
  if (per === 'month') return L.mo === month() ? (w ? L.mw : L.mp) || 0 : 0;
  return L.wk === week() ? (w ? L.ww : L.wp) || 0 : 0;
}
function lvBoard(per, by, n = 50) { return Object.keys(D).map(k => ({ k, v: lvVal(D[k], per, by) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n); }

// ===== الشارات =====
const gw = (u, g) => (u.g && u.g[g] && u.g[g].w) || 0;
const BADGES = [
  ['uno', 'ملك الأونو', '١٠ انتصارات بالأونو', u => gw(u, 'uno') >= 10],
  ['baloot', 'شيخ البلوت', '١٠ انتصارات بالبلوت', u => gw(u, 'baloot') >= 10],
  ['ludo', 'سلطان اللودو', '١٠ انتصارات باللودو', u => gw(u, 'ludo') >= 10],
  ['jackaroo', 'معلّم الجاكارو', '١٠ انتصارات بالجاكارو', u => gw(u, 'jackaroo') >= 10],
  ['chess', 'أستاذ الشطرنج', '١٠ انتصارات بالشطرنج', u => gw(u, 'chess') >= 10],
  ['tartayb', 'نجم تراتيب', '١٠ انتصارات بتراتيب', u => gw(u, 'tartayb') >= 10],
  ['art', 'فنّان ترتيب', 'أحلى رسمة ٣ مرات', u => gw(u, 'art') >= 3],
  ['w50', 'القنّاص', '٥٠ فوز بأي لعبة', u => (u.wins || 0) >= 50],
  ['w200', 'الأسطورة', '٢٠٠ فوز', u => (u.wins || 0) >= 200],
  ['g100', 'ما يمل', '١٠٠ جولة', u => (u.games || 0) >= 100],
  ['st5', 'ما ينغلب', '٥ انتصارات ورا بعض', u => (u.bst || 0) >= 5],
  ['run7', 'ما يوقف', 'تلعب ٧ أيام ورا بعض', u => (u.days && u.days.best || 0) >= 7],
  ['multi', 'متعدد المواهب', 'تفوز بـ ١٠ ألعاب مختلفة', u => Object.values(u.g || {}).filter(x => x.w > 0).length >= 10],
  ['lvl10', 'مستوى ١٠', 'توصل المستوى ١٠', u => lvl(u.pts || 0).lvl >= 10],
  ['wk1', 'بطل الأسبوع', 'الأول بترتيب الأسبوع', null],
  ['mo1', 'بطل الشهر', 'الأول بترتيب الشهر', null],
  ['tour', 'بطل البطولة', 'تفوز ببطولة', null],
  ['lvw', 'بطل البث', 'الأول بنقاط البث بالأسبوع', null],
  ['lvww', 'ملك الفوزات', 'أكثر واحد فاز وقت البث بالأسبوع', null],
  ['sup', 'داعم ترتيب', 'دعم الموقع', null],
  ['nite', 'بطل السهرة', 'تفوز بسهرة ترتيب', null],
  ['inv5', 'الداعي', 'تجيب 5 من ربعك يلعبون', null]
];
const BMAP = Object.fromEntries(BADGES.map(b => [b[0], b]));
// شارات خاصة يسويها علي وبشرى بأيديهم (ما تنطلع باللعب): id → {t, d, c}
let CB = {}; ST.get('meta:cbadges').then(v => { if (v && typeof v === 'object') CB = v; }).catch(() => {});
const CBCOL = ['#ff3d8b', '#7b5cff', '#22d3ee', '#3ef0a6', '#ff7a45', '#e8362d', '#2a5bd7', '#1f9d55'];
function grant(u, id) { u.b = u.b || {}; if (u.b[id]) return false; u.b[id] = Date.now(); return true; }

// ===== متجر التجميل =====
const SHOP = {
  'fr:gold': { t: 'إطار ذهبي', c: 500, k: 'fr' }, 'fr:rainbow': { t: 'إطار قوس قزح', c: 800, k: 'fr' }, 'fr:neon': { t: 'إطار نيون', c: 1200, k: 'fr' }, 'fr:royal': { t: 'إطار ملكي', c: 2000, k: 'fr' }, 'fr:champ': { t: 'إطار البطل', c: 0, k: 'fr', only: 'tour' },
  'nc:red': { t: 'اسم أحمر بالشات', c: 300, k: 'nc' }, 'nc:blue': { t: 'اسم أزرق بالشات', c: 300, k: 'nc' }, 'nc:green': { t: 'اسم أخضر بالشات', c: 300, k: 'nc' }, 'nc:gold': { t: 'اسم ذهبي بالشات', c: 600, k: 'nc' }, 'nc:pink': { t: 'اسم وردي بالشات', c: 400, k: 'nc' },
  'fr:inviter': { t: 'إطار الداعي', c: 0, k: 'fr', only: 'inv5' }, 'fr:fire': { t: 'إطار النار', c: 1500, k: 'fr' }, 'fr:ice': { t: 'إطار الثلج', c: 1500, k: 'fr' },
  'bn:night': { t: 'بنر ليل الديرة', c: 500, k: 'bn' }, 'bn:sunset': { t: 'بنر الغروب', c: 600, k: 'bn' }, 'bn:sadu': { t: 'بنر السدو', c: 700, k: 'bn' }, 'bn:waves': { t: 'بنر الموج', c: 800, k: 'bn' }, 'bn:oasis': { t: 'بنر الواحة', c: 900, k: 'bn' }, 'bn:galaxy': { t: 'بنر المجرة', c: 1500, k: 'bn' }, 'bn:fire': { t: 'بنر النار', c: 1800, k: 'bn' }, 'bn:gold': { t: 'بنر الذهب', c: 2000, k: 'bn' },
  'bsk:gold': { t: 'قنبلة ذهبية', c: 900, k: 'bsk' }, 'bsk:dalla': { t: 'قنبلة دلّة', c: 800, k: 'bsk' }, 'bsk:fire': { t: 'كرة نار', c: 1000, k: 'bsk' }, 'bsk:toon': { t: 'قنبلة كرتون', c: 600, k: 'bsk' },
  'bfx:confetti': { t: 'انفجار كونفيتي', c: 500, k: 'bfx' }, 'bfx:smoke': { t: 'دخان ملون', c: 500, k: 'bfx' }, 'bfx:fireworks': { t: 'ألعاب نارية', c: 800, k: 'bfx' },
  'unot:majlis': { t: 'طاولة المجلس', c: 700, k: 'unot' }, 'unot:live': { t: 'طاولة الأستوديو', c: 900, k: 'unot' }, 'unot:night': { t: 'طاولة الليل', c: 600, k: 'unot' },
  'ludo:wood': { t: 'لودو خشب', c: 600, k: 'ludo' }, 'ludo:marble': { t: 'لودو رخام', c: 600, k: 'ludo' }, 'ludo:neon': { t: 'لودو نيون', c: 900, k: 'ludo' },
  'rd:diwan': { t: 'ديكور الديوانية', c: 0, k: 'rd' }, 'rd:barr': { t: 'ديكور ليلة البر', c: 1500, k: 'rd' }, 'rd:stad': { t: 'ديكور الملعب', c: 2000, k: 'rd' }, 'rd:space': { t: 'ديكور الفضاء', c: 4000, k: 'rd' },
  'au:pulse': { t: 'هالة النبض', c: 800, k: 'au' }, 'au:bubble': { t: 'هالة الفقاعات', c: 800, k: 'au' }, 'au:sand': { t: 'هالة الرمل', c: 800, k: 'au' }, 'au:leaf': { t: 'هالة النعناع', c: 800, k: 'au' },
  'au:zap': { t: 'هالة البرق', c: 1500, k: 'au' }, 'au:aurora': { t: 'هالة الشفق', c: 1500, k: 'au' }, 'au:smoke': { t: 'هالة الدخان', c: 1500, k: 'au' }, 'au:orbit': { t: 'هالة النجوم', c: 1500, k: 'au' },
  'au:legend': { t: 'هالة الأسطورة', c: 0, k: 'au', only: 'aulg' }, // لعلي بس، ويعطيها من لوحة الهدية
  'en:dragon': { t: 'دخلة التنين الذهبي', c: 0, k: 'en', only: 'endr' }, // لعلي بس
  'hc:team': { t: 'بطاقة هولو التيم', c: 0, k: 'hc', only: 'hcteam' } // لتيم ترتيب، وعلي يعطيها لمن يبي
};
// ===== تيم ترتيب: أغراض ما تنشرى، علي وبشرى يعطونها (u.team = {role, at}) =====
const TEAM_ROLES = { founder: 'المؤسس', dev: 'المطوّر', design: 'المصمم', mod: 'المشرف', creator: 'صانع المحتوى', art: 'الرسّام', team: 'تيم ترتيب' };
const TEAM_ITEMS = {
  'tb:team': 'شارة تيم ترتيب', 'en:tm-trtb': 'دخلة تيم ترتيب', 'en:tm-swat': 'دخلة القوات الخاصة', 'fr:tm-aurora': 'إطار الشفق', 'fr:tm-holo': 'إطار الهولو', 'fr:tm-plasma': 'إطار البلازما',
  'nc:tm-aurora': 'اسم الشفق', 'nc:tm-sunset': 'اسم الغروب', 'nc:tm-holo': 'اسم الهولو', 'cb:tm-aurora': 'بطاقة الشفق', 'cb:tm-night': 'بطاقة الليل',
  'av:tm-bisht': 'بشت التيم', 'av:tm-crown': 'تاج الكريستال', 'bn:tm-team': 'بنر تيم ترتيب'
};
const TEAM_EQ = { tb: 'tb:team', fr: 'fr:tm-aurora', nc: 'nc:tm-aurora', cb: 'cb:tm-aurora', bn: 'bn:tm-team' }; // يتلبس على طول أول ما ينعطى
const ownsTeam = (u, id) => !!(u && u.team && (TEAM_ITEMS[id] || id === 'tt:tm-' + u.team.role || id === 'tt:tm-team'));
const isTeamId = id => !!TEAM_ITEMS[id] || /^tt:tm-/.test(String(id));
const owns = (u, id) => !!(u && (id === 'rd:diwan' || (u.own || []).includes(id) || (SHOP[id] && SHOP[id].only && u.b && u.b[SHOP[id].only])));
const equipped = u => (u && u.eq) || {};

const ntOn = u => !!(u && u.ntAt && Date.now() - u.ntAt < 7 * 864e5); // بطل سهرة خلال آخر 7 أيام
function pub(k, full) { // الملف اللي يشوفه الكل
  const u = D[k]; if (!u) return null; const L = lvl(u.pts || 0);
  const o = { pid: pidOf(k), n: u.n, un: u.un || '', a: u.a || '', dc: k.startsWith('d:'), pts: u.pts || 0, ...L, wins: u.wins || 0, games: u.games || 0, since: u.since || 0, run: u.days ? u.days.run : 0, best: u.days ? u.days.best : 0,
    rank: { week: rankOf(k, 'week'), month: rankOf(k, 'month'), all: rankOf(k, 'all') }, eq: equipped(u),
    g: Object.fromEntries(Object.entries(u.g || {}).map(([g, x]) => [g, { w: x.w || 0, p: x.p || 0, pts: x.pts || 0 }])),
    b: Object.entries(u.b || {}).filter(([id]) => BMAP[id]).map(([id, t]) => ({ id, t })), cb: Object.entries(u.b || {}).filter(([id]) => CB[id]).map(([id, t]) => ({ id, t, ...CB[id] })), ctt: u.ctt || '', team: u.team ? { role: u.team.role, at: u.team.at } : null, dw: DIW.tag(k), stm: ROOM.stm(u.stm), lv: u.lv ? { p: u.lv.p || 0, w: u.lv.w || 0 } : null, nt: ntOn(u) };
  if (full) { o.bal = u.bal || 0; o.own = u.own || []; }
  return o;
}

// أسماء الألعاب بالعربي (من games.js نفسه عشان ما نكررها)
const GN = (() => { try { const t = require('fs').readFileSync(require('path').join(__dirname, 'public', 'games.js'), 'utf8'); const m = /const GNAME = (\{[^\n]*?\});/.exec(t); return Function('return ' + m[1])(); } catch (e) { console.error('GN', e.message); return {}; } })();

module.exports = ({ send }) => {
  const PLT = require('./plate')({ D, save, pidOf, byPid: p => PID[p] || null, dayN, week }); // صحن الملف: الشروخ والحلقة والسدو
  const BX = require('./boxes').create({ D, save, pidOf, dayN, month, ST }); // صناديق الحظ
  const PROG = require('./prog')({ D, save, keyOf, pidOf, week, month, dayN, ST, GN, games: Object.keys(GN), grant, owns: (u, id) => owns(u, id), SHOP, send, BX });
  const ownsAny = (u, id) => owns(u, id) || PROG.ownsExtra(u, id) || ownsTeam(u, id) || BX.owns(u, id) || (id === 'tt:custom' && !!(u && u.ctt));
  // تبديل الأسبوع/الشهر: نعلن الفايز بالديسكورد ونعطيه شارة (نتأكد كل ١٠ دقايق)
  async function rollover() {
    if (!loaded) return;
    const meta = (await ST.get('meta:roll').catch(() => null)) || {};
    const wk = week(), mo = month(); let ch = false;
    if (meta.wk && meta.wk !== wk) { // بطل البث وملك الفوزات للأسبوع اللي خلص
      const lw = by => Object.keys(D).map(k => { const L = D[k].lv; return { k, v: L && L.wk === meta.wk ? (by === 'w' ? L.ww : L.wp) || 0 : 0 }; }).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10);
      const tp = lw('p'), tw = lw('w'), pick = (t, b) => { if (!t[0]) return null; const u = D[t[0].k]; grant(u, b); save(t[0].k); return { n: u.n, a: u.a || '', pid: pidOf(t[0].k), v: t[0].v }; };
      const W = { wk: meta.wk, p: pick(tp, 'lvw'), w: pick(tw, 'lvww') }; if (W.p || W.w) { ST.put('meta:livewin', W); LIVEWIN = W; announceLive(W, tp, tw); }
    }
    if (meta.wk && meta.wk !== wk) { const top = Object.keys(D).map(k => ({ k, v: D[k].wk === meta.wk ? D[k].wp || 0 : 0 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10); if (top[0]) { grant(D[top[0].k], 'wk1'); save(top[0].k); } announce('نتايج أسبوع ترتيب', top); ch = true; }
    if (meta.mo && meta.mo !== mo) { const top = Object.keys(D).map(k => ({ k, v: D[k].mo === meta.mo ? D[k].mp || 0 : 0 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10); if (top[0]) { grant(D[top[0].k], 'mo1'); save(top[0].k); } announce('نتايج شهر ترتيب', top); ch = true; }
    if (ch || meta.wk !== wk || meta.mo !== mo) ST.put('meta:roll', { wk, mo });
    // لقطة الترتيب أول اليوم (للأسهم ▲▼)
    const dn = dayN(); if (SNAP.d !== dn) { SNAP.d = dn; SNAP.r = Object.fromEntries(board('week', 'all', 200).map((x, i) => [x.k, i + 1])); }
  }
  const SNAP = { d: 0, r: {} };
  let LIVEWIN = null; ST.get('meta:livewin').then(v => { if (v && v.wk) LIVEWIN = v; }).catch(() => {});
  async function announceLive(W, tp, tw) {
    const url = process.env.DISCORD_WEBHOOK; if (!url) return;
    const lines = (t, u) => t.slice(0, 5).map((x, i) => `**${i + 1}.** ${D[x.k].n}، ${x.v} ${u}`).join('\n') || 'محد';
    const desc = `**نقاط البث**\n${lines(tp, 'نقطة')}\n\n**الفوزات وقت البث**\n${lines(tw, 'فوز')}\n\n${W.p ? `بطل البث: **${W.p.n}**` : ''}${W.w ? `\nملك الفوزات: **${W.w.n}**` : ''}`;
    try { await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'ترتيب', embeds: [{ title: 'بطولة البث: نتايج الأسبوع', description: desc, color: 0x6b2fe0 }] }) }); } catch (e) { console.error('webhook', e.message); }
  }
  async function announce(title, top) {
    const url = process.env.DISCORD_WEBHOOK; if (!url || !top.length) return;
    const medal = ['١', '٢', '٣'];
    const lines = top.map((x, i) => `**${medal[i] || (i + 1)}.** ${D[x.k].n}، ${x.v} نقطة`);
    try { await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'ترتيب', embeds: [{ title, description: lines.join('\n') + `\n\nمبروك **${D[top[0].k].n}** بطل ${title.includes('أسبوع') ? 'الأسبوع' : 'الشهر'}!`, color: 0xffc928 }] }) }); } catch (e) { console.error('webhook', e.message); }
  }
  // ===== الإهداء: حدود عشان ما ينغش =====
  const G_AMT = [100, 250, 500, 1000], G_MAX = 3, G_SENT = 1000, G_RECV = 2000, G_MSG = ['مبروك الفوز', 'على الجولة الحلوة', 'هدية من القلب', ''];
  const gday = (u, f = 'gd') => { const d = dayN(), o = u[f]; if (!o || o.d !== d) u[f] = { d, n: 0, s: 0, v: 0 }; return u[f]; };
  const giftWhy = u => (Date.now() - (u.since || Date.now())) < 3 * 864e5 ? 'الإهداء يفتح بعد ما يصير عمر حسابك 3 أيام' : (u.games || 0) < 10 ? 'الإهداء يفتح بعد ما تلعب 10 جولات' : '';
  const giftOk = u => !giftWhy(u);
  function inbox(t, e) { t.gin = [e, ...(t.gin || [])].slice(0, 10); t.ginOld = [e, ...(t.ginOld || [])].slice(0, 10); }
  // ===== الدعوة: اللي يجي من رابطك ويخلّص أول جولة: لك 300 وله 150، وتصيرون ربع =====
  const REF_A = 300, REF_B = 150, REF_WK = 10; let REFHOOK = () => {};
  const invWeek = u => { const w = week(); if (!u.invw || u.invw.w !== w) u.invw = { w, n: 0 }; return u.invw; };
  function refPay(k, u, p) {
    const ik = UN[String(p.ws.ref || '').toLowerCase()], iu = ik && D[ik]; if (!iu || ik === k || u.refBy) return;
    u.refBy = ik; const L = iu.inv = iu.inv || [], h = crypto.createHash('sha256').update('ip|' + (p.ws.ip || '')).digest('base64url').slice(0, 12);
    const same = Array.isArray(iu.ih) && iu.ih.includes(h), W = invWeek(iu), full = W.n >= REF_WK;
    const st = same ? 'same' : full ? 'full' : 'ok';
    L.unshift({ n: u.n, pid: pidOf(k), t: Date.now(), st }); iu.inv = L.slice(0, 40);
    if (st === 'ok') { W.n++; iu.bal = (iu.bal || 0) + REF_A; u.bal = (u.bal || 0) + REF_B; if (L.filter(x => x.st === 'ok').length >= 5) grant(iu, 'inv5'); }
    save(ik); try { REFHOOK(ik, k, st, u.n); } catch (e) { console.error('refhook', e); }
  }
  ready.then(() => { rollover(); PROG.seasonRoll().catch(e => console.error('season', e.message)); setInterval(() => { rollover(); PROG.seasonRoll().catch(() => {}); }, 10 * 60e3); });

  // ===== ملخص السنة =====
  // u.yb = بداية السنة (المجاميع وقتها)، u.yz = ملخصات السنين اللي راحت. سنة 2026 تبدأ من الصفر (سنة افتتاح الموقع)
  const yearN = () => new Date(Date.now() + 3 * 3600e3).getUTCFullYear(), tot = u => ({ g: Object.fromEntries(Object.entries(u.g || {}).map(([g, s]) => [g, [s.p || 0, s.w || 0]])), n: u.games || 0, w: u.wins || 0, p: u.pts || 0 });
  function yearRoll(u, fresh) { const y = yearN(); if (u.yb && u.yb.y === y) return; const o = u.yb; if (!o && (fresh || y === 2026)) { u.yb = { y, g: {}, n: 0, w: 0, p: 0 }; return; } (u.yz = u.yz || {})[o ? o.y : y - 1] = yearSum(u, o || { g: {}, n: 0, w: 0, p: 0 }); u.yb = { y, ...tot(u) }; u.vs = {}; }
  function yearSum(u, b) {
    const t = tot(u), top = Object.entries(t.g).map(([g, [p, w]]) => ({ g, p: p - ((b.g[g] || [])[0] || 0), w: w - ((b.g[g] || [])[1] || 0) })).filter(x => x.p > 0).sort((a, c) => c.p - a.p || c.w - a.w), V = Object.values(u.vs || {});
    const best = f => { const L = V.filter(x => x[f] > 0).sort((a, c) => c[f] - a[f] || c.c - a.c); return L[0] ? { n: L[0].n, c: L[0][f] } : null; }, it = BX.topOf(u);
    return { n: t.n - b.n, w: t.w - b.w, p: t.p - b.p, kinds: top.length, top: top.slice(0, 5), pal: best('c'), beat: best('w'), nem: best('l'), run: (u.days && u.days.best) || 0, st: u.bst || 0, it: it ? { id: it.id, t: it.t, r: it.r, sn: it.sn || 0 } : null };
  }
  function recapOf(k, y) {
    const u = k && D[k]; if (!u) return null; const now = yearN(), mon = new Date(Date.now() + 3 * 3600e3).getUTCMonth(), cur = u.yb && u.yb.y === now ? yearSum(u, u.yb) : now === 2026 ? yearSum(u, { g: {}, n: 0, w: 0, p: 0 }) : null;
    if (!y) y = mon === 0 ? now - 1 : now; // بيناير نعرض السنة اللي راحت
    let s = y === now ? cur : (u.yz || {})[y]; if (!s && y === now - 1 && (!u.yb || u.yb.y === y)) s = yearSum(u, u.yb || { g: {}, n: 0, w: 0, p: 0 }); if (!s || s.n < 1) return null;
    const L = Object.values(D).map(x => x.pts || 0), me = u.pts || 0; return { ok: true, y, name: u.n, a: u.a || '', team: !!u.team, ...s, better: L.length > 9 ? Math.min(99, Math.round(L.filter(x => x < me).length / L.length * 100)) : null };
  }

  return {
    setMult(f) { MULT = f; }, setDiw(o) { DIW = o; }, setBeit(f) { BEIT = f; }, setLon(o) { LON = o; }, setRoom(o) { ROOM = o; },
    // نقاط البث: ترتيب اليوم/الأسبوع/الشهر بالنقاط (by=p) أو الفوزات (by=w)، وأبطال الأسبوع اللي فات
    liveLb(per, by) { per = ['day', 'week', 'month'].includes(per) ? per : 'week'; by = by === 'w' ? 'w' : 'p'; return { list: lvBoard(per, by, 50).map(x => { const u = D[x.k]; return { pid: pidOf(x.k), n: u.n, a: u.a || '', v: x.v, eq: equipped(u), lvl: lvl(u.pts || 0).lvl }; }), win: LIVEWIN }; },
    liveAdd(k, pts, wins, n) { const u = D[k]; if (!u) return; lvBump(u, pts, wins); save(k); }, setFeed(f) { FEED = f; }, lvl, grantB(k, id) { const u = D[k]; if (!u) return false; const g = grant(u, id); if (g) save(k); return g; }, dropB(k, id) { const u = D[k]; if (u && u.b && u.b[id]) { delete u.b[id]; save(k); } },
    keyOf, pidOf, board, rankOf, BADGES, SHOP, ready, PROG, GN, BX, PLT,
    pub(k, full) { const o = pub(k, full); if (!o) return o; const u = D[k], v = PROG.view(k); o.dbest = o.best; o.best = v && v.best; o.pass = v && v.pass.lv; o.season = v && v.season.s; o.acn = Object.keys(u.ac || {}).length; o.rk = v ? v.rk.filter(x => x.tid !== 'un').slice(0, 8) : []; o.tt = (u.eq || {}).tt || null; if (full) o.extra = [...(u.sp && u.sp.got || []), ...(u.rw || []), ...(u.team ? [...Object.keys(TEAM_ITEMS), 'tt:tm-' + u.team.role, ...(u.team.role !== 'team' ? ['tt:tm-team'] : [])] : []), ...(u.ctt ? ['tt:custom'] : []), ...Object.keys(u.bx || {})]; o.bxsc = BX.caseOf(u); o.top = BX.topOf(u); o.pl = PLT.view(u); if (LON) o.lc = LON.detail(k); o.hct = !!(u.team || (u.own || []).includes('hc:team')); if (full) { const xn = o.extra.filter(id => PROG.S2_ITEMS[id]); if (xn.length) o.xn = Object.fromEntries(xn.map(id => [id, PROG.S2_ITEMS[id]])); o.bx = u.bx || {}; o.bxn = Object.fromEntries(Object.keys(u.bx || {}).map(id => [id, (BX.ITEMS[id] || [id])[0]])); } return o; },
    user: k => D[k] || null,
    // لوحة الإدارة: بحث بالاسم (بدون مفاتيح الأجهزة)
    search(q, n = 40) { q = String(q || '').trim().toLowerCase(); const L = []; for (const k in D) { const u = D[k]; if (q && !String(u.n || '').toLowerCase().includes(q) && pidOf(k) !== q) continue; L.push({ pid: pidOf(k), n: u.n || '؟', bal: u.bal || 0, pts: u.pts || 0, lvl: lvl(u.pts || 0).lvl, dc: k.startsWith('d:'), at: u.at || 0 }); } return L.sort((a, b) => b.pts - a.pts).slice(0, n); },
    count: () => Object.keys(D).length,
    saveUser: k => D[k] && save(k),
    // العمليات المؤكدة (store.js): live = الحفظ شغّال، tx = كل اللي داخلها ينحفظ سوا ورسايلها تنتظر، hold = رسالة بعد ما ينحفظ حساب
    live: () => ST.sure(), tx: ST.tx, after: ST.after, hold: (k, f, slow) => ST.hold(['u:' + k], f, slow),
    // جواب العملية اللي ينحفظ مع رقمها (guard.js). الملف الشخصي ما ينحفظ معه، يرجع بنسخته الحالية
    txKeep(b) { let o; try { o = JSON.parse(b); } catch { return { ok: true, dup: 1 }; } const me = !!o.me; delete o.me; if (JSON.stringify(o).length > 6000) o = { ok: true }; o.dup = 1; if (me) o._me = 1; return o; },
    txBack(k, v) { const o = { ...(v && typeof v === 'object' ? v : { ok: true, dup: 1 }) }; if (o._me && k) o.me = pub(k, true); delete o._me; return o; },
    byPid: pid => PID[pid] || null,
    byUn: un => UN[String(un || '').trim().replace(/^@/, '').toLowerCase()] || null,
    unOf: k => (D[k] && D[k].un) || '',
    // اليوزر: حرف إنجليزي أول، بعدين حروف وأرقام و _ و . من ٣ إلى ١٥، وما يتكرر (الكبير والصغير نفس الشي)
    unCheck(un, k) {
      un = String(un || '').trim().replace(/^@/, '');
      if (!/^[A-Za-z][A-Za-z0-9_.]{2,14}$/.test(un)) return { err: 'اليوزر من 3 إلى 15، يبدأ بحرف إنجليزي، وفيه حروف وأرقام و _ و . بس' };
      if (/[._]{2}|[._]$/.test(un)) return { err: 'لا تحط _ أو . ورا بعض أو بالآخر' };
      const lo = un.toLowerCase(); if (UN_BAD.has(lo)) return { err: 'هذا اليوزر محجوز' };
      if (UN[lo] && UN[lo] !== k) return { err: 'اليوزر مأخوذ' };
      return { ok: true, un };
    },
    unSet(k, un) {
      const u = D[k]; if (!u) return { err: 'العب جولة وحدة عشان يصير لك ملف' };
      const c = this.unCheck(un, k); if (c.err) return c;
      if (u.un === c.un) return { ok: true, un: u.un };
      const now = Date.now(); if (u.un && u.unAt && now - u.unAt < 7 * 864e5) { const d = Math.ceil((u.unAt + 7 * 864e5 - now) / 864e5); return { err: `تقدر تغيّر يوزرك بعد ${d} ${d === 1 ? 'يوم' : 'أيام'}` }; }
      if (u.un && UN[u.un.toLowerCase()] === k) delete UN[u.un.toLowerCase()];
      u.un = c.un; u.unAt = now; UN[c.un.toLowerCase()] = k; save(k); return { ok: true, un: u.un };
    },
    lb(per, g) {
      const per2 = ['week', 'month', 'all'].includes(per) ? per : 'week';
      return board(per2, g || 'all', 50).map((x, i) => { const u = D[x.k], prev = per2 === 'week' && (!g || g === 'all') ? SNAP.r[x.k] : 0; return { pid: pidOf(x.k), n: u.n, a: u.a || '', v: x.v, eq: equipped(u), lvl: lvl(u.pts || 0).lvl, d: prev ? prev - (i + 1) : null }; });
    },
    // تجميل اللاعب داخل الغرفة (إطار الاسم ولونه)
    look(p) { const k = keyOf(p); if (!k) return null; const e = equipped(D[k]), tm = D[k] && D[k].team; return { dw: DIW.tag(k), nt: ntOn(D[k]), stm: !!(D[k] && ROOM.stm(D[k].stm)), pid: pidOf(k), lc: LON ? LON.colOf(k) : undefined, a: (D[k] && D[k].a) || '', tb: tm && e.tb ? tm.role : null, ctt: e.tt === 'tt:custom' ? D[k].ctt || '' : null, fr: e.fr || null, nc: e.nc || null, ld: e.ludo ? e.ludo.slice(5) : null, tt: e.tt || null, rk: PROG.badgeOf(D[k]), bn: e.bn ? e.bn.slice(3) : null, bsk: e.bsk ? e.bsk.slice(4) : null, bfx: e.bfx ? e.bfx.slice(4) : null, rd: e.rd ? e.rd.slice(3) : null, au: e.au ? e.au.replace(/^au:(bx-)?/, '') : null, en: e.en ? e.en.replace(/^en:(bx-)?/, '') : null, th: e.th ? e.th.slice(3) : undefined, co: e.co ? e.co.slice(3) : undefined, p: (D[k] && D[k].pts) || 0, tm: tm ? tm.role : null, lvl: D[k] ? lvl(D[k].pts || 0).lvl : 0 }; },
    // تيم ترتيب: إعطاء وسحب (التحقق إن اللي يعطي علي أو بشرى بـ server.js)
    TEAM_ROLES, TEAM_ITEMS,
    teamGrant(pid, role, by) {
      const k = PID[pid], u = k && D[k]; if (!u) return { err: 'ما لقينا اللاعب، لازم يلعب جولة وحدة أول' };
      if (!TEAM_ROLES[role]) return { err: 'اختر دوره' };
      const fresh = !u.team; u.team = { role, at: fresh ? Date.now() : u.team.at, by: String(by || '').slice(0, 24) };
      u.eq = u.eq || {}; if (fresh) Object.assign(u.eq, TEAM_EQ); if (fresh || isTeamId(u.eq.tt)) u.eq.tt = 'tt:tm-' + role; save(k);
      return { ok: true, k, fresh, n: u.n };
    },
    teamRevoke(pid) {
      const k = PID[pid], u = k && D[k]; if (!u || !u.team) return { err: 'هذا مو بالتيم' };
      delete u.team; const e = u.eq || {}; for (const x of Object.keys(e)) if (isTeamId(e[x])) delete e[x];
      if (u.av && u.av.look) { if (u.av.look.ok === 9) u.av.look.ok = 0; if (u.av.look.hd === 9) u.av.look.hd = 1; }
      save(k); return { ok: true, k };
    },
    // تعديل ملف لاعب (علي وبشرى): شارات، شارات خاصة، فوزات ونقاط، أغراض الباس، لقب خاص
    CB: () => CB, CBCOL,
    teamEdit(pid, m) {
      const op = String(m.op || '');
      if (op === 'cbnew') { const t = String(m.t || '').replace(/\s+/g, ' ').trim().slice(0, 24), d = String(m.d || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!t) return { err: 'اكتب اسم الشارة' }; if (Object.keys(CB).length >= 60) return { err: 'وصلت الحد (٦٠ شارة)' };
        const id = 'cb_' + crypto.randomBytes(4).toString('hex'); CB[id] = { t, d, c: CBCOL.includes(m.c) ? m.c : CBCOL[0] }; ST.put('meta:cbadges', CB); return { ok: true, log: `سوّى شارة خاصة «${t}»` }; }
      if (op === 'cbdel') { const id = String(m.id || ''), b = CB[id]; if (!b) return { err: 'ما لقيناها' }; delete CB[id]; ST.put('meta:cbadges', CB); for (const k in D) if (D[k].b && D[k].b[id]) { delete D[k].b[id]; save(k); } return { ok: true, log: `حذف الشارة الخاصة «${b.t}» من الكل` }; }
      const k = PID[pid], u = k && D[k]; if (!u) return { err: 'ما لقينا اللاعب' };
      let log = '';
      if (op === 'peek') return { ok: true, k, log: '' };
      if (op === 'badge') { const id = String(m.id || ''), b = BMAP[id] ? BMAP[id][1] : CB[id] ? CB[id].t : null; if (!b) return { err: 'شارة غلط' };
        u.b = u.b || {}; if (m.on) { u.b[id] = Date.now(); log = `أعطى ${u.n} شارة «${b}»`; } else { delete u.b[id]; log = `سحب من ${u.n} شارة «${b}»`; } }
      else if (op === 'stat') {
        const g = String(m.g || 'all'), w = Math.round(+m.w || 0), pt = Math.round(+m.pts || 0), lb = !!m.lb, wk = week(), mo = month();
        if (g !== 'all' && !GN[g]) return { err: 'لعبة غلط' }; if (!w && !pt) return { err: 'اكتب رقم' }; if (Math.abs(w) > 1000 || Math.abs(pt) > 100000) return { err: 'الرقم كبير' };
        const per = o => { if (o.wk !== wk) { o.wk = wk; o.wp = 0; } if (o.mo !== mo) { o.mo = mo; o.mp = 0; } o.wp = Math.max(0, (o.wp || 0) + pt); o.mp = Math.max(0, (o.mp || 0) + pt); };
        u.wins = Math.max(0, (u.wins || 0) + w); u.games = Math.max(u.games || 0, u.wins); u.pts = Math.max(0, (u.pts || 0) + pt); if (lb && pt) per(u);
        if (g !== 'all') { const x = (u.g = u.g || {})[g] = u.g[g] || { w: 0, p: 0, pts: 0, wk, wp: 0, mo, mp: 0 }; x.w = Math.max(0, x.w + w); x.p = Math.max(x.p, x.w); x.pts = Math.max(0, (x.pts || 0) + pt); if (lb && pt) per(x); }
        BADGES.forEach(b => b[3] && b[3](u) && grant(u, b[0]));
        log = `عدّل ${u.n}${g !== 'all' ? ' بـ' + (GN[g] || g) : ''}: ${w ? (w > 0 ? '+' : '') + w + ' فوز' : ''}${w && pt ? '، ' : ''}${pt ? (pt > 0 ? '+' : '') + pt + ' نقطة' + (lb ? ' (تدخل بالترتيب)' : '') : ''}${m.why ? ' · السبب: ' + String(m.why).slice(0, 80) : ''}`;
      }
      else if (op === 'item') { const id = String(m.id || ''), shop = SHOP[id] && !SHOP[id].only, t = shop ? SHOP[id].t : PROG.PASS_ITEMS[id]; if (!t) return { err: 'غرض غلط' };
        const L = shop ? (u.own = u.own || []) : (u.rw = u.rw || []);
        if (m.on) { if (!L.includes(id)) L.push(id); log = `أعطى ${u.n} «${t}»`; } else { const i = L.indexOf(id); if (i > -1) L.splice(i, 1); const e = u.eq || {}; for (const x in e) if (e[x] === id) delete e[x]; log = `سحب من ${u.n} «${t}»`; } }
      else if (op === 'title') { const t = String(m.t || '').replace(/\s+/g, ' ').trim().slice(0, 24); u.eq = u.eq || {};
        if (t) { u.ctt = t; u.eq.tt = 'tt:custom'; log = `عطى ${u.n} لقب «${t}»`; } else { delete u.ctt; if (u.eq.tt === 'tt:custom') delete u.eq.tt; log = `شال لقب ${u.n} الخاص`; } }
      else return { err: 'غلط' };
      save(k); return { ok: true, k, log };
    },
    teamList() { const L = []; for (const k in D) { const u = D[k]; if (u.team) L.push({ pid: pidOf(k), n: u.n, a: u.a || '', role: u.team.role, at: u.team.at, eq: equipped(u) }); } return L.sort((a, b) => a.at - b.at); },
    // هدايا الموسم الثاني لصاحب الموقع قبل ما ينفتح (hk.js)
    s2kit(k, on) { const u = D[k]; if (!u) return false; const ids = Object.keys(PROG.S2_ITEMS), has = ids.every(x => PROG.ownsExtra(u, x)); if (on === undefined) return has; if (on) u.rw = [...new Set([...(u.rw || []), ...ids])]; else { u.rw = (u.rw || []).filter(x => !ids.includes(x)); const e = u.eq || {}; for (const x in e) if (ids.includes(e[x]) && !PROG.ownsExtra(u, e[x])) delete e[x]; } save(k); return !!on; },
    // المتجر: شراء ولبس
    buy(k, id) {
      const u = D[k], it = SHOP[id]; if (!u || !it) return { err: 'ما لقينا الغرض' };
      if (owns(u, id)) return { err: 'عندك هذا من قبل' };
      if (it.only) return { err: 'هذا ينطلع بالبطولة بس' };
      if ((u.bal || 0) < it.c) return { err: 'رصيدك ما يكفي' };
      u.bal -= it.c; (u.own = u.own || []).push(id); save(k); return { ok: true, me: pub(k, true) };
    },
    equip(k, id, kind) {
      const u = D[k]; if (!u) return { err: 'العب جولة وحدة أول' };
      if (!['fr', 'nc', 'ludo', 'tt', 'av', 'tb', 'cb', 'bn', 'unot', 'bsk', 'bfx', 'rd', 'au', 'en', 'th', 'fl', 'pm', 'rp', 'co', 'pl', 'dn'].includes(kind)) return { err: 'غلط' };
      if (id && (!ownsAny(u, id) || id.split(':')[0] !== kind || (kind === 'ludo' && SHOP[id].k !== 'ludo'))) return { err: 'ما تملكه' };
      u.eq = u.eq || {}; if (id) u.eq[kind] = id; else delete u.eq[kind]; save(k); return { ok: true, me: pub(k, true) };
    },
    // بداية الجولة: نحفظ مين يلعب وكم فوز عنده
    start(r) { r.noPts = null; r.pts = { at: Date.now(), done: false, base: new Map(r.players.filter(p => !p.bot).map(p => [p, p.wins || 0])) }; },
    // نهاية الجولة: نوزّع النقاط مرة وحدة
    end(r) {
      const P = r.pts; if (!P || P.done || r.phase !== 'over') return;
      P.done = true;
      if (Date.now() - P.at < MIN_MS) return;
      const liveWho = ROOM.live(r);
      const humans = r.players.filter(p => !p.bot).length, solo = humans < 2, wk = week(), mo = month(), dn = dayN(), G = r.game, rows = [];
      for (const p of r.players) {
        if (!P.base.has(p)) continue; // دخل بنص الجولة
        if (r.noPts && r.noPts.has(p.id)) continue;
        const k = keyOf(p); if (!k) continue;
        const won = (p.wins || 0) > P.base.get(p);
        const fresh = !D[k];
        const u = D[k] = D[k] || { n: p.name, pts: 0, bal: 0, wins: 0, games: 0, st: 0, wk, wp: 0, mo, mp: 0, since: Date.now() };
        if (fresh) PID[pidOf(k)] = k;
        if (u.bal == null) u.bal = u.pts || 0; if (!u.since) u.since = Date.now();
        if (u.wk !== wk) { u.wk = wk; u.wp = 0; }
        if (u.mo !== mo) { u.mo = mo; u.mp = 0; }
        yearRoll(u, fresh); const before = rankOf(k, 'week'), items = [];
        if (won) items.push(['فزت', solo ? 10 : 20]);
        items.push(['لعبت للآخر', solo ? 2 : 5]);
        u.st = won ? (u.st || 0) + 1 : 0; u.bst = Math.max(u.bst || 0, u.st);
        if (won && !solo && u.st % 3 === 0) items.push(['ثلاث فوزات ورا بعض', 10]);
        // أيام ورا بعض
        const dd = u.days = u.days || { last: 0, run: 0, best: 0 };
        if (dd.last !== dn) { dd.run = dd.last === dn - 1 ? dd.run + 1 : 1; dd.last = dn; dd.best = Math.max(dd.best, dd.run); if (dd.run > 1 && !solo) items.push([`${dd.run} أيام ورا بعض`, Math.min(5 * dd.run, 25)]); }
        { const m0 = MULT(), mr = ROOM.mult(r), mu = Math.max(m0, mr); if (mu > 1) { const s0 = items.reduce((a, x) => a + x[1], 0); items.push([mr >= m0 ? `حدث البث ×${mu}` : `حدث النقاط ×${mu}`, Math.round(s0 * (mu - 1))]); } }
        const add = items.reduce((a, x) => a + x[1], 0);
        const l0 = lvl(u.pts).lvl;
        u.pts += add; u.bal += add; u.wp += add; u.mp += add; u.games++; if (won) u.wins++; u.n = p.name; if (p.dcA) u.a = p.dcA;
        try { DIW.add(k, add); } catch (e) { console.error('diw', e); }
        const s = (u.g = u.g || {})[G] = (u.g[G] || { w: 0, p: 0, pts: 0, wk, wp: 0, mo, mp: 0 });
        if (s.wk !== wk) { s.wk = wk; s.wp = 0; } if (s.mo !== mo) { s.mo = mo; s.mp = 0; }
        s.p++; if (won) s.w++; s.pts += add; s.wp += add; s.mp += add;
        const nb = BADGES.filter(b => b[3] && b[3](u) && grant(u, b[0])).map(b => ({ id: b[0], t: b[1] }));
        const lw = liveWho && p.st !== liveWho ? add * (ROOM.night(r) ? 2 : 1) : 0; if (lw) lvBump(u, lw, won ? 1 : 0); // نقاط البث
        rows.push({ p, k, u, won, add, items, l0, before, nb, lw });
        if (fresh && p.ws && p.ws.ref) try { refPay(k, u, p); } catch (e) { console.error('ref', e); }
      }
      // لملخص السنة: مين لعبت معه، ومين فزت عليه
      for (const a of rows) for (const b of rows) { if (a === b) continue; const pid = pidOf(b.k), V = a.u.vs = a.u.vs || {}, x = V[pid] = V[pid] || { n: '', c: 0, w: 0, l: 0 }; x.n = b.u.n; x.c++; if (a.won && !b.won) x.w++; else if (b.won && !a.won) x.l++; const ks = Object.keys(V); if (ks.length > 60) { ks.sort((p, q) => V[p].c - V[q].c); for (const d of ks.slice(0, 10)) if (d !== pid) delete V[d]; } }
      try { FEED(G, rows.filter(x => x.won && !x.p.bot).map(x => x.p.name), humans); } catch {} // شريط «مباشر» بالرئيسية
      let pk = new Map(); try { pk = PLT.round(rows, G); } catch (e) { console.error('plate', e); }
      try { BEIT(r, rows, G, pk); } catch (e) { console.error('beit', e); } // البيت الحي (beit.js)
      try { if (LON) LON.round(rows); } catch (e) { console.error('lon', e); } // لونك يختلط (sea.js)
      // الرانك والباس والمهام والإنجازات
      let ex = new Map(); try { ex = PROG.round(rows, { G, humans }); } catch (e) { console.error('prog', e); }
      // منصة الجولة: أكثر ٥ أخذوا نقاط (الفايز أول)
      const pod = rows.slice().sort((a, b) => (b.won - a.won) || (b.add - a.add)).slice(0, 5).map(x => ({ n: x.p.name, add: x.add, won: x.won, id: x.p.id }));
      for (const x of rows) {
        const { p, k, u } = x; save(k);
        const after = rankOf(k, 'week'), L = lvl(u.pts);
        const msg = { t: 'pts', pod, won: x.won, add: x.add, items: x.items, pts: u.pts, bal: u.bal, ...L, up: L.lvl > x.l0, rank: after, rankUp: after && (!x.before || after < x.before) && after <= 10, badges: x.nb, pid: pidOf(k), lp: x.lw || 0, lpt: x.lw ? lvVal(u, 'week', 'p') : 0, pk: pk.get(k), ...(ex.get(k) || {}) }; ST.hold(['u:' + k], () => { if (p.online && p.ws) send(p.ws, msg); }); // «كسبت كذا» توصل بعد ما تنحفظ
      }
    },
    // ===== سهرة ترتيب: البطل ياخذ 100 نقطة (رصيد وترتيب) وشارة تطلع جنب اسمه 7 أيام =====
    nightChamp(k, n) { const u = D[k]; if (!u) return; u.bal = (u.bal || 0) + 100; u.pts = (u.pts || 0) + 100; u.ntAt = Date.now(); grant(u, 'nite'); save(k); },
    setRefHook(f) { REFHOOK = f; }, recap: (k, y) => recapOf(k, y),
    // ===== سجل السهرات (آخر 30) وقوالب السهرة (لين 5) =====
    nightLog(k, rec) { const u = D[k]; if (!u) return; u.nh = [rec, ...(Array.isArray(u.nh) ? u.nh : [])].slice(0, 30); save(k); },
    nightHist(k) { const u = D[k]; if (!u) return null; const L = Array.isArray(u.nh) ? u.nh : [], gw = {}; L.forEach(x => (x.won || []).forEach(g => { gw[g] = (gw[g] || 0) + 1; })); const b = Object.entries(gw).sort((a, c) => c[1] - a[1])[0]; return { list: L, n: L.length, champ: L.filter(x => x.pl === 1).length, best: b ? b[0] : null }; },
    tplGet(k) { const u = D[k]; return u && Array.isArray(u.ntpl) ? u.ntpl : []; },
    tplSave(k, t) { const u = D[k]; if (!u) return { err: 'العب جولة أول' }; const L = Array.isArray(u.ntpl) ? u.ntpl : [], i = L.findIndex(x => x.n === t.n); if (i > -1) L[i] = t; else { if (L.length >= 5) return { err: 'عندك 5 قوالب، احذف واحد أول' }; L.push(t); } u.ntpl = L; save(k); return { ok: true, list: L }; },
    tplDel(k, n) { const u = D[k]; if (!u) return { list: [] }; u.ntpl = (u.ntpl || []).filter(x => x.n !== n); save(k); return { ok: true, list: u.ntpl }; },
    // ===== التحدي على رصيد =====
    balTake(k, a) { const u = D[k]; if (!u || (u.bal || 0) < a) return false; u.bal -= a; save(k); return true; },
    balGive(k, a) { const u = D[k]; if (!u) return; u.bal = (u.bal || 0) + a; save(k); },
    h2h(k, ok, win) { const u = D[k]; if (!u) return; const h = u.h2h = u.h2h || {}, x = h[ok] = h[ok] || { w: 0, l: 0 }; if (win) x.w++; else x.l++; save(k); },
    h2hOf(k, ok) { const u = D[k]; return (u && u.h2h && u.h2h[ok]) || { w: 0, l: 0 }; },
    sameNet(a, b) { const x = D[a], y = D[b]; return !!(x && y && Array.isArray(x.ih) && Array.isArray(y.ih) && x.ih.some(h => y.ih.includes(h))); },
    // ===== الإهداء =====
    seenIp(k, h) { const u = D[k]; if (!u || !h) return; const L = u.ih = Array.isArray(u.ih) ? u.ih : []; if (L[0] === h || !ST.sure()) return; u.ih = [h, ...L.filter(x => x !== h)].slice(0, 4); save(k); },
    giftInfo(k) { const u = D[k]; if (!u) return { err: 'العب جولة أول' }; const g = gday(u); return { ok: giftOk(u), why: giftWhy(u), left: Math.max(0, G_MAX - g.n), sent: g.s, sentMax: G_SENT, bal: u.bal || 0, amts: G_AMT, msgs: G_MSG }; },
    gift(fk, tk, o) {
      const f = D[fk], t = D[tk]; if (!f || !t) return { err: 'ما لقينا اللاعب' }; if (fk === tk) return { err: 'ما تقدر تهدي نفسك' };
      const why = giftWhy(f); if (why) return { err: why };
      if (Array.isArray(f.ih) && Array.isArray(t.ih) && f.ih.some(h => t.ih.includes(h))) return { err: 'ما ينفع تهدي حساب من نفس جهازك أو شبكتك' };
      const gd = gday(f), gr = gday(t, 'gr'); if (gd.n >= G_MAX) return { err: `وصلت حد الهدايا اليوم (${G_MAX})` };
      const mi = Math.max(0, Math.min(G_MSG.length - 1, +o.msg || 0)), e = { id: crypto.randomBytes(4).toString('hex'), by: f.n, bpid: pidOf(fk), t: Date.now(), msg: G_MSG[mi] };
      if (o.kind === 'bal') {
        const a = +o.amt; if (!G_AMT.includes(a)) return { err: 'اختر المبلغ' };
        if (gd.s + a > G_SENT) return { err: `باقي لك اليوم ${G_SENT - gd.s} بس` };
        if (gr.v + a > G_RECV) return { err: 'وصل حده من الهدايا اليوم، جرّب بكرة' };
        if ((f.bal || 0) < a) return { err: 'رصيدك ما يكفي' };
        f.bal -= a; t.bal = (t.bal || 0) + a; gd.s += a; gr.v += a; Object.assign(e, { kind: 'bal', amt: a });
      } else {
        const id = String(o.id || ''), it = SHOP[id]; if (!it || it.only || !it.c || isTeamId(id)) return { err: 'هالغرض ما ينهدى' };
        if (owns(t, id)) return { err: 'عنده هالغرض من قبل' };
        if ((f.bal || 0) < it.c) return { err: 'رصيدك ما يكفي' };
        f.bal -= it.c; (t.own = t.own || []).push(id); Object.assign(e, { kind: 'item', item: id, it: it.t, amt: it.c });
      }
      gd.n++; (f.gout = f.gout || []).unshift({ to: t.n, tpid: pidOf(tk), kind: e.kind, amt: e.amt, it: e.it || '', t: e.t }); f.gout = f.gout.slice(0, 20);
      inbox(t, e); save(fk); save(tk); return { ok: true, e, bal: f.bal, left: G_MAX - gd.n };
    },
    // علي من لوحة التيم: هدية مجانية لأي أحد، بدون حدود ولا خصم
    aliKit(pid) { // تضبيط علي: هالة الأسطورة تنحط له ويلبسها
      const k = PID[pid], u = k && D[k]; if (!u) return { err: 'ما لقينا اللاعب' };
      const L = (u.own = u.own || []), e = (u.eq = u.eq || {}); for (const id of ['au:legend', 'en:dragon']) if (!L.includes(id)) { L.push(id); e[id.slice(0, 2)] = id; } save(k); return { ok: true, k };
    },
    adminGift(pid, o, by) {
      const k = PID[pid], t = k && D[k]; if (!t) return { err: 'ما لقينا اللاعب' };
      const mi = Math.max(0, Math.min(G_MSG.length - 1, +o.msg || 0)), txt = String(o.txt || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 200);
      const e = { id: crypto.randomBytes(4).toString('hex'), by: String(by || 'تيم ترتيب'), bpid: '', t: Date.now(), msg: txt || (o.msg === -1 ? '' : G_MSG[mi]), adm: true };
      let log;
      if (o.kind === 'bal') { const a = Math.round(+o.amt || 0); if (a < 1 || a > 100000) return { err: 'المبلغ من 1 إلى 100000' }; t.bal = (t.bal || 0) + a; Object.assign(e, { kind: 'bal', amt: a }); log = `أهدى ${t.n} ${a} رصيد`; }
      else if (o.kind === 'badge') { const id = String(o.id || ''), b = BMAP[id] ? BMAP[id][1] : CB[id] ? CB[id].t : null; if (!b) return { err: 'شارة غلط' }; if (t.b && t.b[id]) return { err: 'عنده هالشارة من قبل' }; grant(t, id); Object.assign(e, { kind: 'badge', item: id, it: b }); log = `أهدى ${t.n} شارة «${b}»`; }
      else if (o.kind === 'box') { const r = BX.giftBox(t, String(o.box || ''), o.bn); if (r.err) return r; Object.assign(e, { kind: 'box', item: String(o.box), n: r.n, it: `${r.n} × ${r.t}` }); log = `أهدى ${t.n} ${r.n} × ${r.t}`; }
      else if (o.kind === 'item' && BX.isBx(String(o.id || ''))) { const r = BX.grant(t, String(o.id)); if (r.err) return r; Object.assign(e, { kind: 'item', item: String(o.id), it: r.t + (r.sn ? ' #' + r.sn : ''), amt: BX.ITEMS[o.id][2] }); log = `أهدى ${t.n} «${r.t}»`; }
      else if (o.kind === 'title') { const tt = String(o.t || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!tt) return { err: 'اكتب اللقب' }; t.ctt = tt; (t.eq = t.eq || {}).tt = 'tt:custom'; Object.assign(e, { kind: 'title', it: tt }); log = `أهدى ${t.n} لقب «${tt}»`; }
      else { const id = String(o.id || ''), sh = SHOP[id], pt = !sh && PROG.PASS_ITEMS[id], nm = sh ? sh.t : pt; if (!nm) return { err: 'غرض غلط' };
        const L = sh ? (t.own = t.own || []) : (t.rw = t.rw || []); if (L.includes(id)) return { err: 'عنده هالغرض من قبل' }; L.push(id); Object.assign(e, { kind: 'item', item: id, it: nm, amt: sh ? sh.c : 0 }); log = `أهدى ${t.n} «${nm}»`; }
      if (txt) log += ` · رسالة: ${txt.slice(0, 80)}`;
      inbox(t, e); save(k); return { ok: true, k, e, log };
    },
    giftTag(list, grp) { for (const o of list) { o.e.grp = grp; save(o.k); } }, // معلومات الهدية الجماعية (العدد والأسماء)
    giftInbox(k) { const u = D[k]; return u ? (u.gin || []) : []; },
    giftSeen(k, id) { const u = D[k]; if (!u || !u.gin) return; u.gin = id ? u.gin.filter(x => x.id !== id) : []; save(k); },
    giftFrom(k, id) { const u = D[k], e = u && (u.ginOld || []).concat(u.gin || []).find(x => x.id === id); return e && e.bpid ? PID[e.bpid] || null : null; },
    // ===== الدعوة =====
    invInfo(k) { const u = D[k]; if (!u) return { list: [], n: 0 }; const L = u.inv || []; return { list: L.slice(0, 20), n: L.filter(x => x.st === 'ok').length, earned: L.filter(x => x.st === 'ok').length * REF_A, wk: invWeek(u).n, wkMax: REF_WK, frame: !!(u.b && u.b.inv5) }; },
    // بطل البطولة
    champion(p) { const k = keyOf(p); if (!k || !D[k]) return; if (grant(D[k], 'tour')) save(k); }
  };
};
