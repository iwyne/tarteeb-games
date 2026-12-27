// ===== التقدّم: رانك لكل لعبة + المواسم + باس الموسم (مهام يومية/أسبوعية) + الإنجازات + سوق التبادل =====
// كل شي محفوظ داخل سجل اللاعب نفسه (u بـ points.js) ما عدا السوق (مفتاح mkt) وبيانات الموسم (meta:season).
// points.js يناديه آخر كل جولة: round(rows, ctx) ← يرجع لكل لاعب وش تغيّر (رانك، خبرة الباس، مهام، إنجازات).
const crypto = require('crypto');

// ---------- الرانك ----------
// إيلو يبدأ ١٠٠٠. أول ٥ جولات «تحديد مستوى» (K كبير). الجولات ضد بوتات بس ما تحسب.
const TIERS = [['br', 'برونزي', 0], ['si', 'فضي', 1100], ['go', 'ذهبي', 1250], ['pl', 'بلاتيني', 1400], ['di', 'ماسي', 1550], ['le', 'أسطوري', 1700]];
const PLACE = 5;
function tierOf(e, n) {
  if (n != null && n < PLACE) return { id: 'un', t: 'تحديد مستوى', div: 0, left: PLACE - n };
  let i = TIERS.length - 1; while (i > 0 && e < TIERS[i][2]) i--;
  const [id, t, lo] = TIERS[i]; if (id === 'le') return { id, t, div: 0, i };
  const hi = TIERS[i + 1][2], base = i === 0 ? 950 : lo, span = (hi - base) / 3, d = Math.max(0, Math.min(2, Math.floor((e - base) / span)));
  return { id, t, div: 3 - d, i, into: Math.round(((e - base) - d * span) / span * 100) }; // div ٣ أضعف، ١ أقوى
}
const tierName = x => x.id === 'un' ? x.t : x.t + (x.div ? ' ' + ['', 'I', 'II', 'III'][x.div] : '');

// ---------- المواسم ----------
// كل موسم شهرين بتوقيت الرياض. الموسم ١ = ديسمبر ٢٠٢٦ ويناير ٢٠٢٧ (واللي قبله يعتبر منه).
const S1 = 2026 * 12 + 11; // ديسمبر ٢٠٢٦ (الشهور من ٠)

// ---------- باس الموسم ----------
const PASS_LV = 50, PASS_XP = 300; // ٥٠ مستوى، كل مستوى ٢٠٠ خبرة
// الجوائز: رصيد كل مستوى، وكل ٥ مستويات شي تجميلي (av: لشخصيتك بعالم ترتيب، fr: إطار، nc: لون، tt: لقب)
const PASS_R = (() => {
  const big = { 8: ['zw:gold', 'مسدس ذهبي بزومبي الديرة'], 18: ['zc:captain', 'شخصية الكابتن بزومبي الديرة'], 28: ['zw:saw', 'منشار بزومبي الديرة'], 38: ['zc:ghost', 'شخصية الشبح بزومبي الديرة'], 5: ['tt:rookie', 'لقب «لاعب جديد»'], 10: ['av:shmagh-red', 'شماغ أحمر لشخصيتك'], 15: ['nc:purple', 'اسم بنفسجي بالشات'], 20: ['av:shades', 'نظارة شمسية لشخصيتك'],
    25: ['fr:season', 'إطار الموسم'], 30: ['av:bisht', 'بشت لشخصيتك'], 35: ['tt:veteran', 'لقب «محارب قديم»'], 40: ['av:crown', 'تاج لشخصيتك'], 45: ['nc:cyan', 'اسم سماوي بالشات'], 50: ['fr:passmax', 'إطار نهاية الباس + لقب «أسطورة الموسم»'] };
  return Array.from({ length: PASS_LV }, (_, i) => { const l = i + 1; return big[l] ? { l, id: big[l][0], t: big[l][1], bal: 100 } : { l, bal: l % 2 ? 40 : 60, t: '' }; });
})();
// باس الموسم الثاني (الغوص): 50 متر، وكل هدية تشتغل بمكانها بالموقع. ينفتح مع الحدث (s2Start)
const PASS_S2 = { 3: ['th:crab', 'سلطعون'], 5: ['fl:turtle', 'عوامة السلحفاة'], 8: ['tt:ghais', 'لقب «غيص»'], 10: ['pm:glow', 'كف فسفوري'], 15: ['rp:gold', 'الحبل الذهبي'], 20: ['co:jelly', 'قنديل يتبعك'], 25: ['fr:wave', 'إطار الموج'], 30: ['en:ship', 'دخلة السفينة'], 35: ['av:helmet', 'خوذة الغواص'], 40: ['en:whale', 'دخلة الحوت'], 45: ['pl:nacre', 'صحن الصدف'], 50: ['dn:pearl', 'الدانة ولقب «راعي الدانة»'] };
const PASS_R2 = Array.from({ length: PASS_LV }, (_, i) => { const l = i + 1, b = PASS_S2[l]; return b ? { l, id: b[0], t: b[1], bal: 100 } : { l, bal: l % 2 ? 40 : 60, t: '' }; });
const S2_ITEMS = { ...Object.fromEntries(Object.values(PASS_S2)), 'tt:ghais': 'غيص', 'dn:pearl': 'الدانة', 'tt:dana': 'راعي الدانة' }, S2_WEAR = ['th', 'fl', 'pm', 'rp', 'co', 'pl', 'dn', 'tt', 'fr', 'en'];
const passOf = s => s >= 2 ? PASS_R2 : PASS_R;
const PASS_ITEMS = { 'zw:gold': 'مسدس ذهبي (زومبي)', 'zc:captain': 'الكابتن (زومبي)', 'zw:saw': 'منشار (زومبي)', 'zc:ghost': 'الشبح (زومبي)', 'tt:runes': 'قارئ النقوش', 'tt:keeper': 'حارس القلب', 'tt:captain': 'نوخذة', 'tt:rookie': 'لاعب جديد', 'tt:veteran': 'محارب قديم', 'tt:legend': 'أسطورة الموسم', 'nc:purple': 'اسم بنفسجي', 'nc:cyan': 'اسم سماوي', 'fr:season': 'إطار الموسم', 'fr:passmax': 'إطار نهاية الباس', 'av:shmagh-red': 'شماغ أحمر', 'av:shades': 'نظارة شمسية', 'av:bisht': 'بشت', 'av:crown': 'تاج', 'fr:sdia': 'إطار ماسي الموسم', 'tt:slegend': 'أسطوري موسم', 'av:officer': 'زي القائدة (رانك ماسي)', 'tt:wkchamp': 'بطل الأسبوع' };

// ---------- المهام ----------
const POP = ['uno', 'ludo', 'baloot', 'jackaroo', 'chess', 'outside', 'sus', 'bomb', 'flags', 'feud', 'fib', 'hive', 'rxg', 'draw', 'tartayb', 'liars'];
function seeded(seed) { let h = crypto.createHash('sha256').update(seed).digest(); let i = 0; return () => { if (i > 28) { h = crypto.createHash('sha256').update(h).digest(); i = 0; } const v = h.readUInt32BE(i) / 4294967296; i += 4; return v; }; }
function makeMissions(seed, weekly) {
  const R = seeded(seed), pick = a => a[Math.floor(R() * a.length)], out = [], used = new Set();
  const g1 = pick(POP); let g2 = pick(POP); if (g2 === g1) g2 = POP[(POP.indexOf(g1) + 3) % POP.length];
  const D = weekly
    ? [{ t: 'play', n: 25, xp: 400 }, { t: 'win', n: 10, xp: 450 }, { t: 'div', n: 6, xp: 400 }, { t: 'pg', g: g1, n: 8, xp: 350 }, { t: 'wg', g: g2, n: 4, xp: 400 }, { t: 'big', n: 5, xp: 350 }, { t: 'days', n: 4, xp: 450 }]
    : [{ t: 'play', n: 4, xp: 120 }, { t: 'win', n: 2, xp: 150 }, { t: 'div', n: 3, xp: 140 }, { t: 'pg', g: g1, n: 2, xp: 120 }, { t: 'wg', g: g2, n: 1, xp: 150 }, { t: 'big', n: 4, xp: 120 }];
  while (out.length < 3) { const m = pick(D); if (used.has(m.t)) continue; used.add(m.t); out.push({ ...m, p: 0, done: 0 }); }
  return out;
}
function missionText(m, GN) {
  const g = m.g ? (GN[m.g] || m.g) : '';
  return { play: `العب ${m.n} جولات`, win: `افز ${m.n} مرات`, div: `العب ${m.n} ألعاب مختلفة`, pg: `العب ${g} ${m.n} مرات`, wg: m.n > 1 ? `افز بـ${g} ${m.n} مرات` : `افز بـ${g}`, big: `العب جولة فيها ${m.n} لاعبين أو أكثر`, days: `العب ${m.n} أيام بالأسبوع` }[m.t];
}

// ---------- الإنجازات ----------
// تنحسب من أرقام اللاعب. كل لعبة لها ٥ (جرّب، ١٠ جولات، أول فوز، ١٠ فوز، ٥٠ فوز) + عامة + رانك + اجتماعي.
function achList(games, GN) {
  const L = [];
  const A = (id, cat, t, d, f, lv = 1, xp = 50) => L.push({ id, cat, t, d, f, lv, xp });
  const gs = (u, g) => (u.g && u.g[g]) || {};
  A('r10', 'gen', 'البداية', 'العب ١٠ جولات', u => u.games >= 10, 1); A('r100', 'gen', 'متعوّد', '١٠٠ جولة', u => u.games >= 100, 2, 100); A('r500', 'gen', 'ساكن بترتيب', '٥٠٠ جولة', u => u.games >= 500, 3, 250); A('r1000', 'gen', 'الألف', '١٠٠٠ جولة', u => u.games >= 1000, 4, 500);
  A('w1', 'gen', 'أول فوز', 'افز أول مرة', u => u.wins >= 1, 1); A('w50', 'gen', 'خمسين', '٥٠ فوز', u => u.wins >= 50, 2, 100); A('w200', 'gen', 'مئتين', '٢٠٠ فوز', u => u.wins >= 200, 3, 250); A('w1000', 'gen', 'ألف فوز', '١٠٠٠ فوز', u => u.wins >= 1000, 4, 600);
  A('st3', 'gen', 'ثلاثية', '٣ فوزات ورا بعض', u => (u.bst || 0) >= 3, 1); A('st7', 'gen', 'سبعة ورا بعض', '٧ فوزات ورا بعض', u => (u.bst || 0) >= 7, 3, 300);
  A('d7', 'gen', 'أسبوع كامل', 'العب ٧ أيام ورا بعض', u => (u.days && u.days.best || 0) >= 7, 2, 150); A('d30', 'gen', 'شهر كامل', 'العب ٣٠ يوم ورا بعض', u => (u.days && u.days.best || 0) >= 30, 4, 600);
  A('div5', 'gen', 'متنوّع', 'العب ٥ ألعاب مختلفة', u => Object.keys(u.g || {}).length >= 5, 1); A('div15', 'gen', 'جرّب كل شي', 'العب ١٥ لعبة مختلفة', u => Object.keys(u.g || {}).length >= 15, 2, 150);
  A('wdiv10', 'gen', 'متعدد المواهب', 'افز بـ ١٠ ألعاب مختلفة', u => Object.values(u.g || {}).filter(x => x.w > 0).length >= 10, 3, 250); A('wdiv25', 'gen', 'ما يخليها', 'افز بـ ٢٥ لعبة مختلفة', u => Object.values(u.g || {}).filter(x => x.w > 0).length >= 25, 4, 600);
  const rk = (u, i) => Object.values(u.r || {}).some(x => (x.pk || 0) >= TIERS[i][2] && (x.n || 0) >= PLACE);
  A('rk1', 'rank', 'فضي', 'توصل فضي بأي لعبة', u => rk(u, 1), 1, 80); A('rk2', 'rank', 'ذهبي', 'توصل ذهبي بأي لعبة', u => rk(u, 2), 2, 150); A('rk3', 'rank', 'بلاتيني', 'توصل بلاتيني بأي لعبة', u => rk(u, 3), 3, 250); A('rk4', 'rank', 'ماسي', 'توصل ماسي بأي لعبة', u => rk(u, 4), 3, 400); A('rk5', 'rank', 'أسطوري', 'توصل أسطوري بأي لعبة', u => rk(u, 5), 4, 800);
  A('rkm', 'rank', 'ذهبي بكل مكان', 'ذهبي بـ ٥ ألعاب', u => Object.values(u.r || {}).filter(x => (x.pk || 0) >= TIERS[2][2] && x.n >= PLACE).length >= 5, 4, 600);
  A('ps10', 'pass', 'باس ١٠', 'توصل مستوى ١٠ بالباس', u => (u.sp && u.sp.lv || 0) >= 10, 1, 0); A('ps25', 'pass', 'نص الباس', 'مستوى ٢٥ بالباس', u => (u.sp && u.sp.lv || 0) >= 25, 2, 0); A('ps50', 'pass', 'خلّصت الباس', 'مستوى ٥٠ بالباس', u => (u.sp && u.sp.lv || 0) >= 50, 4, 0);
  A('ms10', 'pass', 'مهمّاتي', 'خلّص ١٠ مهام', u => (u.mdone || 0) >= 10, 1); A('ms100', 'pass', 'ما تفوته مهمة', 'خلّص ١٠٠ مهمة', u => (u.mdone || 0) >= 100, 3, 300);
  A('big8', 'soc', 'الجمعة', 'العب جولة فيها ٨ لاعبين أو أكثر', u => (u.bigmax || 0) >= 8, 1); A('big20', 'soc', 'الحفلة', 'جولة فيها ٢٠ لاعب أو أكثر', u => (u.bigmax || 0) >= 20, 3, 250);
  A('tr1', 'soc', 'تاجر', 'بيع أو اشترِ من السوق', u => (u.trades || 0) >= 1, 1); A('tr10', 'soc', 'تاجر شاطر', '١٠ صفقات بالسوق', u => (u.trades || 0) >= 10, 2, 150);
  for (const g of games) {
    const n = GN[g] || g;
    A(`${g}:p1`, g, 'جرّبتها', `العب ${n}`, u => (gs(u, g).p || 0) >= 1, 1, 20);
    A(`${g}:p10`, g, 'متعوّد عليها', `١٠ جولات ${n}`, u => (gs(u, g).p || 0) >= 10, 1, 50);
    A(`${g}:w1`, g, 'أول فوز', `افز بـ${n}`, u => (gs(u, g).w || 0) >= 1, 2, 60);
    A(`${g}:w10`, g, 'محترف', `١٠ فوز بـ${n}`, u => (gs(u, g).w || 0) >= 10, 3, 150);
    A(`${g}:w50`, g, 'أسطورة اللعبة', `٥٠ فوز بـ${n}`, u => (gs(u, g).w || 0) >= 50, 4, 400);
  }
  return L;
}

module.exports = ({ D, save, keyOf, pidOf, week, month, dayN, ST, GN, games, grant, owns, SHOP, send, BX }) => {
  const ACH = achList(games, GN), AMAP = Object.fromEntries(ACH.map(a => [a.id, a]));
  // الموسم 2 ما يبدأ بالتاريخ: يبدأ لما صاحب الموقع يفعّل الحدث (hk.js)، ووقته محفوظ بـ kv 'season:s2'
  let S2AT = 0; // آخر الموسم 2: 1 أبريل 2027، ولو تفعّل متأخر ياخذ شهر ونص على الأقل
  const s2End = () => { const d = new Date(S2AT + 3 * 3600e3); return Math.max(S1 + 4, d.getUTCFullYear() * 12 + d.getUTCMonth() + (d.getUTCDate() > 15 ? 3 : 2)); };
  const season = () => { if (!S2AT) return 1; const m = month(), e = s2End(); return m < e ? 2 : 3 + Math.floor((m - e) / 2); };
  const seasonEnd = s => { const m = s < 2 ? S1 + 2 : s2End() + (s - 2) * 2; return Date.UTC(Math.floor(m / 12), m % 12, 1) - 3 * 3600e3; }; // أول الشهر ١٢ بالليل بالرياض
  const s2Load = (async () => { for (let i = 0; i < 6; i++) { try { const v = await ST.get('season:s2'); if (v && v.at && !S2AT) S2AT = v.at; return; } catch (e) { console.error('season s2', e.message); await new Promise(r => setTimeout(r, 2000)); } } })();
  async function s2Start() { await s2Load; if (S2AT) return false; S2AT = Date.now(); ST.put('season:s2', { at: S2AT }); await new Promise(y => ST.hold(['season:s2'], y)); /* ما نعلن الموسم إلا وهو محفوظ */ seasonRoll().catch(e => console.error('season', e.message)); return true; }

  // سجل الرانك بالموسم الحالي (لو الموسم تغيّر نسوي إعادة جزئية)
  function rec(u, g) {
    const s = season(); u.r = u.r || {};
    let x = u.r[g]; if (!x) x = u.r[g] = { e: 1000, n: 0, pk: 0, s, w: 0 };
    if (x.s < s) seasonReset(u);
    return u.r[g];
  }
  // تحويل الموسم للاعب: نسجل أعلى رانك وصله، نعطي الجوائز، ونرجّع الإيلو للنص
  function seasonReset(u) {
    const s = season(); let best = null;
    for (const g in u.r || {}) {
      const x = u.r[g]; if (x.s >= s) continue;
      if (x.n >= PLACE) { const t = tierOf(x.pk || x.e); if (!best || t.i > best.t.i) best = { g, t, s: x.s }; }
      u.r[g] = { e: Math.round(1000 + ((x.e || 1000) - 1000) * 0.5), n: Math.min(x.n, PLACE - 2), pk: 0, s, w: 0 };
    }
    if (best) {
      (u.sh = u.sh || []).push({ s: best.s, tier: best.t.id, g: best.g });
      const rw = u.rw = u.rw || [];
      if (best.t.i >= 4) { if (!rw.includes('fr:sdia')) rw.push('fr:sdia'); } // ماسي وفوق: إطار الموسم الماسي
      if (best.t.i >= 5) { if (!rw.includes('tt:slegend')) rw.push('tt:slegend'); }
      u.bal = (u.bal || 0) + [100, 200, 350, 500, 800, 1200][best.t.i];
    }
  }
  // باس الموسم: خبرة ← مستويات
  function pass(u) {
    const s = season(); let p = u.sp;
    if (p && p.s > s) return p; // ما نرجع لموسم قديم أبد
    if (!p || p.s !== s) { if (p) u.spo = { s: p.s, xp: p.xp, lv: p.lv }; if (p && p.got && p.got.length) u.rw = [...new Set([...(u.rw || []), ...p.got])]; p = u.sp = { s, xp: 0, lv: 0, got: [] }; } // جوائز الموسم اللي قبل تبقى عنده
    return p;
  }
  function addXp(u, xp, out) {
    const p = pass(u); p.xp += xp; out.xp = (out.xp || 0) + xp;
    while (p.lv < PASS_LV && p.xp >= (p.lv + 1) * PASS_XP) {
      p.lv++; const r = passOf(p.s)[p.lv - 1]; u.bal = (u.bal || 0) + r.bal;
      if (r.id) { p.got.push(r.id); if (r.id === 'fr:passmax') p.got.push('tt:legend'); if (r.id === 'dn:pearl') p.got.push('tt:dana'); const kd = r.id.split(':')[0]; if (p.s >= 2 && S2_WEAR.includes(kd)) { u.eq = u.eq || {}; if (!u.eq[kd]) u.eq[kd] = r.id; } } // هدايا الغوص تنلبس لحالها لو المكان فاضي
      (out.passUp = out.passUp || []).push({ l: p.lv, t: r.t, bal: r.bal });
    }
  }
  // ===== تحدي اليوم: نفسه لكل الناس، يتغير ١٢ بالليل بالرياض =====
  const DC_XP = 250, DC_BAL = 150, DCN = {}; // DCN: كم واحد خلّصه اليوم (بالذاكرة)
  function daily() {
    const dn = dayN(), R = seeded('dc|' + dn), g = POP[Math.floor(R() * POP.length)], kind = R() < .55 ? 'wg' : 'pg', n = kind === 'wg' ? (R() < .7 ? 1 : 2) : 3;
    const x = { d: dn, g, t: kind, n }; return { ...x, text: missionText(x, GN), xp: DC_XP, bal: DC_BAL, cnt: DCN[dn] || 0, left: 864e5 - ((Date.now() + 3 * 3600e3) % 864e5) };
  }
  function dcTick(u, ev, out) {
    const c = daily(); let m = u.dc; if (!m || m.d !== c.d) m = u.dc = { d: c.d, p: 0, done: 0 };
    if (m.done || ev.g !== c.g || (c.t === 'wg' && !ev.won)) return;
    m.p = Math.min(c.n, m.p + 1);
    if (m.p >= c.n) { m.done = 1; u.bal = (u.bal || 0) + DC_BAL; addXp(u, DC_XP, out); DCN[c.d] = (DCN[c.d] || 0) + 1; for (const k in DCN) if (+k < c.d) delete DCN[k]; out.dc = { t: c.text, bal: DC_BAL, xp: DC_XP }; }
  }
  // المهام: تتجدد كل يوم/أسبوع (نفسها للاعب بنفس اليوم)
  function missions(u, k) {
    const dn = dayN(), wk = week(); let m = u.ms;
    if (!m) m = u.ms = {};
    if (m.d !== dn) { m.d = dn; m.dl = makeMissions(k + '|d|' + dn, false); m.dg = []; }
    if (m.w !== wk) { m.w = wk; m.wl = makeMissions(k + '|w|' + wk, true); m.wg = []; m.wd = []; }
    return m;
  }
  function tick(u, k, ev, out) {
    const m = missions(u, k);
    for (const [list, set] of [[m.dl, m.dg], [m.wl, m.wg]]) {
      if (ev.g && !set.includes(ev.g)) set.push(ev.g);
      for (const x of list) {
        if (x.done) continue;
        if (x.t === 'play') x.p++;
        else if (x.t === 'win' && ev.won) x.p++;
        else if (x.t === 'div') x.p = set.length;
        else if (x.t === 'pg' && ev.g === x.g) x.p++;
        else if (x.t === 'wg' && ev.g === x.g && ev.won) x.p++;
        else if (x.t === 'big' && ev.humans >= x.n) x.p = x.n;
        else if (x.t === 'days') { const dn = dayN(); if (!m.wd.includes(dn)) m.wd.push(dn); x.p = m.wd.length; }
        if (x.p >= x.n) { x.p = x.n; x.done = 1; u.mdone = (u.mdone || 0) + 1; u.bal = (u.bal || 0) + Math.round(x.xp / 4); addXp(u, x.xp, out); (out.mis = out.mis || []).push({ t: missionText(x, GN), xp: x.xp }); }
      }
    }
  }
  function achCheck(u, out) {
    u.ac = u.ac || {}; const nw = [];
    for (const a of ACH) if (!u.ac[a.id] && a.f(u)) { u.ac[a.id] = Date.now(); nw.push(a); }
    for (const a of nw) { if (a.xp) addXp(u, a.xp, out); u.bal = (u.bal || 0) + 10 * a.lv; }
    if (nw.length) out.ach = nw.slice(0, 6).map(a => ({ id: a.id, t: a.t, d: a.d, lv: a.lv }));
  }

  // ===== نهاية الجولة =====
  // rows: [{p,k,u,won}] لكل لاعب حقيقي انحسبت له الجولة. humans: عدد الحقيقيين. G: اللعبة.
  function round(rows, { G, humans }) {
    const res = new Map(rows.map(x => [x.k, {}]));
    // الرانك: كل لاعبين نتيجتهم مختلفة (واحد فاز والثاني لا) نحسب بينهم، K مقسوم على عدد الخصوم
    if (humans >= 2) {
      const R = rows.map(x => ({ ...x, rc: rec(x.u, G) })), e0 = new Map(R.map(x => [x.k, x.rc.e]));
      for (const a of R) {
        let d = 0, opp = 0;
        for (const b of R) { if (a === b || a.won === b.won) continue; opp++; const ex = 1 / (1 + 10 ** ((e0.get(b.k) - e0.get(a.k)) / 400)); d += (a.won ? 1 : 0) - ex; }
        const K = a.rc.n < PLACE ? 48 : a.rc.n < 20 ? 28 : 20;
        const t0 = tierOf(a.rc.e, a.rc.n);
        if (opp) a.rc.e = Math.max(800, Math.round(a.rc.e + K * d / Math.max(1, Math.sqrt(opp))));
        a.rc.n++; if (a.won) a.rc.w++; a.rc.pk = Math.max(a.rc.pk || 0, a.rc.n >= PLACE ? a.rc.e : 0);
        const t1 = tierOf(a.rc.e, a.rc.n);
        if (t1.i >= 4) { const rw = a.u.rw = a.u.rw || []; if (!rw.includes('av:officer')) { rw.push('av:officer'); res.get(a.k).unlock = 'av:officer'; } } // ماسي بأي لعبة: زي القائدة بعالم ترتيب
        res.get(a.k).rk = { g: G, de: a.rc.e - e0.get(a.k), e: a.rc.e, tier: tierName(t1), tid: t1.id, into: t1.into, up: t0.id !== t1.id && (t0.id === 'un' || t1.i > t0.i), down: t0.id !== 'un' && t1.i < t0.i, placed: t0.id === 'un' && t1.id !== 'un' };
      }
    }
    for (const x of rows) {
      const out = res.get(x.k), u = x.u;
      u.bigmax = Math.max(u.bigmax || 0, humans);
      addXp(u, (humans >= 2 ? 25 : 10) + (x.won ? (humans >= 2 ? 25 : 10) : 0), out);
      tick(u, x.k, { g: G, won: x.won, humans }, out);
      dcTick(u, { g: G, won: x.won }, out);
      achCheck(u, out);
      out.pass = { lv: pass(u).lv, xp: pass(u).xp - pass(u).lv * PASS_XP, need: PASS_XP };
    }
    return res;
  }

  // ===== السوق =====
  // يتبادلون أغراض المتجر اللي اشتروها (مو جوائز الباس أو البطولة). البائع يحط سعر، والغرض ينحجز لين ينباع أو يلغيه. ٥٪ رسوم.
  const MK = { list: [], ready: false };
  ST.get('mkt').then(v => { MK.list = (v && v.list) || []; MK.ready = true; }).catch(() => { MK.ready = true; });
  const mkSave = () => ST.put('mkt', { list: MK.list });
  // أغراض صناديق الحظ (BX) تنباع بعد ونحتفظ فيها نسخ: لها ندرة وقيمة، والسعر بين ٤٠٪ وخمس أضعاف القيمة
  const tradable = id => (SHOP[id] && !SHOP[id].only && SHOP[id].c > 0) || BX.isBx(id);
  const nameOf = id => SHOP[id] ? SHOP[id].t : BX.isBx(id) ? BX.ITEMS[id][0] : id;
  const mk = {
    list: () => MK.list.map(x => { const b = BX.info(x.it); return { id: x.id, it: x.it, t: nameOf(x.it), k: b ? b.k : SHOP[x.it] && SHOP[x.it].k, c: x.c, by: x.n, mine: false, sp: x.sp, at: x.at, r: b ? b.r : null, v: b ? b.v : null, sn: x.sn || 0 }; }),
    sell(k, it, c) {
      const u = D[k]; c = Math.round(+c);
      if (!u) return { err: 'العب جولة أول' }; if (!MK.ready) return { err: 'السوق يحمّل، جرّب بعد شوي' };
      if (!tradable(it)) return { err: 'هذا الغرض ما ينباع' };
      const bx = BX.isBx(it);
      if (bx) { const w = BX.canSell(u); if (w) return { err: w }; const [lo, hi] = BX.priceRange(it); if (!(c >= lo && c <= hi)) return { err: `السعر بين ${lo.toLocaleString('en')} و ${hi.toLocaleString('en')}` }; if (!(u.bx && u.bx[it] > 0)) return { err: 'ما تملكه' }; }
      else { if (!(u.own || []).includes(it)) return { err: 'ما تملكه' }; if (!(c >= 50 && c <= 100000)) return { err: 'السعر بين ٥٠ و ١٠٠٬٠٠٠' }; }
      if (MK.list.filter(x => x.k === k).length >= 10) return { err: 'عندك ١٠ معروضة، الحد' };
      let sn = 0;
      if (bx) { const t = BX.take(u, it); if (!t) return { err: 'ما تملكه' }; sn = t === true ? 0 : t; }
      else { u.own.splice(u.own.indexOf(it), 1); if (u.eq) for (const q in u.eq) if (u.eq[q] === it) delete u.eq[q]; }
      MK.list.push({ id: crypto.randomBytes(5).toString('hex'), it, c, k, n: u.n, sp: pidOf(k), at: Date.now(), sn }); save(k); mkSave(); return { ok: true };
    },
    buy(k, id) {
      const u = D[k], i = MK.list.findIndex(x => x.id === id), x = MK.list[i];
      if (!u || !x) return { err: 'انباع أو انشال' }; if (x.k === k) return { err: 'هذا غرضك' };
      const bx = BX.isBx(x.it);
      if (!bx && (u.own || []).includes(x.it)) return { err: 'عندك هذا من قبل' };
      if ((u.bal || 0) < x.c) return { err: 'رصيدك ما يكفي' };
      const s = D[x.k]; u.bal -= x.c; if (bx) BX.add(u, x.it, x.sn || 0); else (u.own = u.own || []).push(x.it); u.trades = (u.trades || 0) + 1;
      if (s) { s.bal = (s.bal || 0) + Math.floor(x.c * 0.95); s.trades = (s.trades || 0) + 1; save(x.k); }
      MK.list.splice(i, 1); save(k); mkSave(); return { ok: true };
    },
    cancel(k, id) {
      const i = MK.list.findIndex(x => x.id === id && x.k === k); if (i < 0) return { err: 'ما لقيناه' };
      const x = MK.list[i], u = D[k];
      if (u) { if (BX.isBx(x.it)) BX.add(u, x.it, x.sn || 0); else if (!(u.own || []).includes(x.it)) (u.own = u.own || []).push(x.it); }
      MK.list.splice(i, 1); save(k); mkSave(); return { ok: true };
    },
    mine: k => MK.list.filter(x => x.k === k).map(x => x.id)
  };

  // ===== اللي يشوفه اللاعب =====
  function view(k) {
    const u = D[k]; if (!u) return null;
    for (const g in u.r || {}) rec(u, g);
    const m = missions(u, k), p = pass(u), s = season();
    const rk = Object.entries(u.r || {}).map(([g, x]) => { const t = tierOf(x.e, x.n); return { g, e: x.e, n: x.n, w: x.w, tier: tierName(t), tid: t.id, into: t.into, left: t.left, pk: x.pk ? tierName(tierOf(x.pk)) : null }; }).sort((a, b) => b.e - a.e);
    const ms = l => l.map(x => ({ t: missionText(x, GN), p: x.p, n: x.n, xp: x.xp, done: !!x.done }));
    const nd = new Date(); const dayLeft = 864e5 - ((Date.now() + 3 * 3600e3) % 864e5);
    return {
      season: { s, end: seasonEnd(s) }, rk, best: rk.find(x => x.tid !== 'un') || null,
      pass: { lv: p.lv, xp: p.xp, per: PASS_XP, max: PASS_LV, got: p.got },
      ms: { d: ms(m.dl), w: ms(m.wl), dLeft: dayLeft, wLeft: (week() + 7) * 864e5 - 3 * 3600e3 - Date.now() },
      ac: u.ac || {}, sh: u.sh || [], rw: u.rw || [], mk: mk.mine(k),
      dc: (() => { const c = daily(), m = u.dc && u.dc.d === c.d ? u.dc : { p: 0, done: 0 }; return { ...c, p: m.p, done: !!m.done }; })()
    };
  }
  // أعلى رانك (لعرضه جنب الاسم)
  function badgeOf(u) {
    if (!u || !u.r) return null; let best = null; const s = season();
    for (const g in u.r) { const x = u.r[g]; if (x.s !== s || x.n < PLACE) continue; if (!best || x.e > best.e) best = { g, e: x.e }; }
    return best ? tierOf(best.e).id : null;
  }
  // ترتيب الرانك للعبة
  function rankBoard(g, n = 50) {
    const s = season();
    return Object.keys(D).map(k => ({ k, x: D[k].r && D[k].r[g] })).filter(o => o.x && o.x.s === s && o.x.n >= PLACE).sort((a, b) => b.x.e - a.x.e).slice(0, n)
      .map(o => { const t = tierOf(o.x.e); return { pid: pidOf(o.k), n: D[o.k].n, a: D[o.k].a || '', e: o.x.e, tier: tierName(t), tid: t.id, w: o.x.w, p: o.x.n }; });
  }
  // تبديل الموسم لكل اللاعبين (يتشيك مع rollover)
  async function seasonRoll() {
    await s2Load; if (!S2AT) { let v; try { v = await ST.get('season:s2'); } catch { return; } if (v && v.at) S2AT = v.at; }
    if (!S2AT && Object.keys(D).some(k => D[k].sp && D[k].sp.s >= 2)) { S2AT = Date.now(); ST.put('season:s2', { at: S2AT }); }
    const s = season(), meta = (await ST.get('meta:season').catch(() => null)) || {};
    if (meta.s >= s) return;
    if (meta.s) { for (const k in D) { const u = D[k]; if (u.r && Object.values(u.r).some(x => x.s !== s)) { seasonReset(u); save(k); } } }
    ST.put('meta:season', { s });
  }
  // اللاعب يملك جوائز الباس والموسم (عشان يلبسها)
  const ownsExtra = (u, id) => !!u && ((u.sp && u.sp.got || []).includes(id) || (u.rw || []).includes(id));
  const meta = { get s() { return season(); }, tiers: TIERS.map(([id, t, e]) => ({ id, t, e })), place: PLACE, get pass() { return passOf(season()); }, get passItems() { return season() >= 2 ? { ...PASS_ITEMS, ...S2_ITEMS } : PASS_ITEMS; }, ach: ACH.map(a => ({ id: a.id, cat: a.cat, t: a.t, d: a.d, lv: a.lv, xp: a.xp })) };
  return { round, view, daily, badgeOf, rankBoard, seasonRoll, mk, meta, ownsExtra, get PASS_ITEMS() { return season() >= 2 ? { ...PASS_ITEMS, ...S2_ITEMS } : PASS_ITEMS; }, S2_ITEMS, s2Start, s2At: () => S2AT, lvOf: u => u.sp && u.sp.s === season() ? u.sp.lv : 0, tierOf, tierName };
};
