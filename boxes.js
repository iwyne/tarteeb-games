// ===== صناديق الحظ =====
// اللاعب يشتري صندوق بالرصيد (bal) ويطلع له غرض تجميلي واحد. ٥ ندرات: عادي، نادر، ملحمي، أسطوري، خرافي.
// الأغراض تنحفظ بالخزنة u.bx = {id: عدد} (المكرر ينحفظ نسخ)، وتنلبس مثل أغراض المتجر، وتنباع بالسوق أو بيع فوري للموقع ٤٠٪ من قيمتها.
// الخرافي: كل غرض ١٠٠ نسخة بس بالموسم ومرقّمة (meta:bxser)، ولما تخلص تختفي من الصناديق.
// الضمان: ١٠ صناديق بدون ملحمي ← اللي بعده ملحمي أو أعلى. ٦٠ بدون أسطوري ← اللي بعده أسطوري أو أعلى.
const crypto = require('crypto');

const RAR = ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي'];
// id: [الاسم، الندرة، القيمة]
const ITEMS = {
  'fr:bx-wood': ['إطار خشب', 0, 120], 'nc:bx-orange': ['اسم برتقالي', 0, 120], 'nc:bx-mint': ['اسم نعناعي', 0, 120], 'bn:bx-sand': ['بنر الرمل', 0, 150], 'tt:bx-lucky': ['محظوظ', 0, 100],
  'fr:bx-bolt': ['إطار البرق', 1, 500], 'fr:bx-wave': ['إطار الموج', 1, 450], 'nc:bx-ocean': ['اسم البحر', 1, 450], 'bn:bx-aurora': ['بنر الشفق الأزرق', 1, 450], 'tt:bx-hunter': ['صياد الكنوز', 1, 400],
  'fr:bx-lava': ['إطار الحمم', 2, 1800], 'nc:bx-rainbow': ['اسم قوس قزح', 2, 1600], 'bn:bx-stars': ['بنر النجوم', 2, 1500], 'tt:bx-epic': ['ملحمي', 2, 1500],
  'fr:bx-dragon': ['إطار التنين', 3, 8000], 'nc:bx-liquid': ['اسم الذهب السائل', 3, 7000], 'bn:bx-throne': ['بنر العرش', 3, 6000], 'tt:bx-legend': ['أسطورة الصناديق', 3, 6000],
  'fr:bx-ember': ['هالة الجمر', 4, 30000], 'nc:bx-burn': ['اسم يحترق', 4, 35000], 'bn:bx-volcano': ['بنر البركان', 4, 25000], 'tt:bx-myth': ['خرافي', 4, 40000]
};
// ===== الأغراض المولّدة: ٤٠ لون × (إطار، لون اسم، بنر) × ٤ ندرات + ٦٠ لقب = ٥٤٠ غرض =====
// الشكل من public/bxgen.css (يتولّد من genCss() هنا: node -e "require('fs').writeFileSync('public/bxgen.css', require('./boxes').genCss())")
const PAL = [
  ['الرمان', '#e0314b', '#ff8a9b', '#5a0a18'], ['الياقوت', '#c2185b', '#ff5c9d', '#4a0626'], ['الورد', '#ff6fa8', '#ffc2d9', '#7a1a45'], ['الخوخ', '#ff9a76', '#ffd0b5', '#7a3418'],
  ['المشمش', '#ffa62b', '#ffd88a', '#7a4300'], ['الزعفران', '#f2b705', '#ffe47a', '#6b4f00'], ['الليمون', '#c6e000', '#f1ff8a', '#4a5400'], ['النعناع', '#2fcf9a', '#a8f5d8', '#0a5a40'],
  ['الزيتون', '#7a9a2e', '#c3d97a', '#34420f'], ['الزمرد', '#0f9d58', '#5fe3a0', '#053d22'], ['الفيروز', '#16b8b0', '#8ff0ea', '#04504c'], ['البحر', '#1a8fd6', '#8fd3ff', '#08395a'],
  ['السماء', '#4fb3ff', '#c8e8ff', '#134a75'], ['الليل', '#2a3f9a', '#7b8fe8', '#0c1440'], ['النيلي', '#4b2fd1', '#a08cff', '#1a0f5a'], ['البنفسج', '#8a3ffc', '#c9a6ff', '#33106b'],
  ['الخزامى', '#b07cff', '#e2d0ff', '#4a2a80'], ['الفوشيا', '#e535d6', '#ff9cf3', '#5c0a55'], ['الكرز', '#b3122e', '#ff4d6a', '#40030f'], ['الجمر', '#ff4d1f', '#ffb21f', '#5a1000'],
  ['النحاس', '#c46a2e', '#f0a874', '#4d250a'], ['البرونز', '#a8743a', '#e3b27a', '#45300f'], ['الذهب', '#e6b422', '#fff0a8', '#6b4f00'], ['الفضة', '#a7b1bd', '#eef2f6', '#3d4550'],
  ['البلاتين', '#c9d3dc', '#ffffff', '#56616c'], ['الفحم', '#3a3a44', '#8a8a99', '#0d0d12'], ['الرماد', '#8c8577', '#d6cfc0', '#3a352c'], ['القهوة', '#7a4a2a', '#c79a74', '#2e1a0d'],
  ['الهيل', '#6f8f3a', '#bcd68e', '#2b3a12'], ['التمر', '#8a3d14', '#d9894f', '#331305'], ['الرمل', '#d9b26a', '#f6e2b4', '#6b4f1c'], ['الصحراء', '#e08a3c', '#ffd19a', '#6b3510'],
  ['الشفق', '#ff5f6d', '#ffc371', '#5a1430'], ['الغروب', '#ff7a45', '#c2367a', '#3b1f6b'], ['الفجر', '#ffb199', '#8fd3ff', '#4a3060'], ['القطب', '#7fe7ff', '#ffffff', '#1a4a66'],
  ['البركان', '#ff2a2a', '#ffb300', '#2a0000'], ['الغابة', '#2f7a4a', '#8fd99c', '#0f2e1a'], ['اللؤلؤ', '#f2e8dc', '#ffffff', '#8a7a66'], ['السدو', '#b3261e', '#e8b44a', '#2b1a10']
];
// الألقاب المولّدة (نفس القائمة بـ public/app.js: BXTT)
const TTL = [
  ['ابن الحارة', 'ولد الديرة', 'صاحب الطاولة', 'المشجّع', 'الضحّاك', 'أبو النكت', 'الهادي', 'المتحمّس', 'السريع', 'المتأخر دايم', 'ملك الضحك', 'صاحب الحظ', 'الفزعة', 'النشمي', 'أبو الفزعات', 'الطيّب', 'الحبّوب', 'المرح', 'الشقي', 'الجديد ع الساحة'],
  ['الصقر', 'الذيب', 'الشبح', 'القناص', 'الداهية', 'المخطط', 'الثعلب', 'الفهد', 'النمر', 'الصاعقة', 'العاصفة', 'المحارب', 'الفارس', 'الحارس', 'الخبير', 'الحكيم', 'المعلّم', 'البطل الخفي'],
  ['كابوس الخصوم', 'سيد الطاولة', 'ملك الحارة', 'أمير الديرة', 'الإعصار', 'البركان', 'العقرب', 'التنين الصغير', 'صانع الأساطير', 'كاسر الأرقام', 'الجوكر', 'قاهر البوتات'],
  ['سلطان ترتيب', 'ملك الملوك', 'الأسطورة الحية', 'شيخ اللعّيبة', 'إمبراطور الحظ', 'حاكم الديرة', 'الفارس الذهبي', 'صاحب العرش', 'النجم الأوحد', 'رمز ترتيب']
];
const KNAME = { fr: ['إطار %', 'إطار % المتدرج', 'إطار % المتحرك', 'إطار % الملكي'], nc: ['اسم %', 'اسم % المتدرج', 'اسم % المتوهج', 'اسم % اللامع'], bn: ['بنر %', 'بنر % المخطط', 'بنر % المتموج', 'بنر % الملكي'] };
const VAL = (r, i) => [80 + (i * 13) % 71, 350 + (i * 29) % 201, 1200 + (i * 97) % 801, 5000 + (i * 331) % 4001][r];
for (const k of ['fr', 'nc', 'bn']) for (let r = 0; r < 4; r++) PAL.forEach((p, i) => { ITEMS[`${k}:bx-${r}_${i}`] = [KNAME[k][r].replace('%', p[0]), r, VAL(r, i + (k === 'nc' ? 7 : k === 'bn' ? 19 : 0))]; });
TTL.forEach((L, r) => L.forEach((t, i) => { ITEMS[`tt:bx-${r}_t${i}`] = [t, r, VAL(r, i + 31)]; }));
function genCss() {
  const lum = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => v / 255); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const sel = i => ['nf', 'nct', 'bn'].flatMap(k => [0, 1, 2, 3].map(r => `.${k}-bx-${r}_${i}`)).join(',');
  const vars = PAL.map((p, i) => { const t = lum(p[1]) > .55 ? '#16130f' : '#fff', tg = (lum(p[1]) + lum(p[2])) / 2 > .55 ? '#16130f' : '#fff', na = lum(p[1]) > .62 ? p[3] : p[1], nb = lum(p[2]) > .62 ? na : p[2];
    return `${sel(i)}{--a:${p[1]};--b:${p[2]};--c:${p[3]};--t:${t};--tg:${tg};--na:${na};--nb:${nb}}`; }).join('\n');
  return `/* مولّد من boxes.js genCss(): لا تعدّله باليد */
${vars}
.nf[class*="nf-bx-0_"]{background:var(--a);color:var(--t);border-color:var(--c)}
.nf[class*="nf-bx-1_"]{background:linear-gradient(90deg,var(--a),var(--b));color:var(--tg);border-color:var(--c)}
.nf[class*="nf-bx-2_"]{background:linear-gradient(90deg,var(--c),var(--a),var(--b),var(--a),var(--c)) 0 0/300% 100%;color:#fff;text-shadow:0 1px 2px var(--c),0 0 2px var(--c);border-color:var(--c);box-shadow:0 0 10px var(--a);animation:bxSlide 3s linear infinite}
.nf[class*="nf-bx-3_"]{color:var(--b);border:3px solid transparent;background:linear-gradient(var(--c),var(--c)) padding-box,conic-gradient(from var(--bxa),var(--a),var(--b),#fff,var(--a)) border-box;box-shadow:0 0 14px var(--a);animation:bxSpin 2.4s linear infinite}
.nct[class*="nct-bx-0_"]{background-image:linear-gradient(90deg,var(--na),var(--na))}
.nct[class*="nct-bx-1_"]{background-image:linear-gradient(90deg,var(--na),var(--nb),var(--na))}
.nct[class*="nct-bx-2_"]{background-image:linear-gradient(90deg,var(--na),var(--nb),var(--na));filter:drop-shadow(0 0 4px var(--a))}
.nct[class*="nct-bx-3_"]{background-image:linear-gradient(90deg,var(--na),var(--c),var(--nb),var(--na));filter:drop-shadow(0 0 4px var(--a));animation-duration:1.8s!important}
[class*="bn-bx-0_"]{background:linear-gradient(180deg,var(--a),var(--c))!important}
[class*="bn-bx-1_"]{background:repeating-linear-gradient(45deg,var(--a) 0 12px,var(--b) 12px 24px)!important}
[class*="bn-bx-2_"]{background:linear-gradient(120deg,var(--c),var(--a),var(--b),var(--c)) 0 0/300% 300%!important;animation:bxAur 7s ease infinite}
#lobby .plist.slots li[class*="bn-bx-2_"],#lobby .plist.slots li.bn-bx-aurora{background-size:300% 300%!important}
[class*="bn-bx-3_"]{background:linear-gradient(115deg,transparent 30%,#fff8 45%,transparent 60%) -150% 0/200% 100% no-repeat,linear-gradient(160deg,var(--a),var(--c))!important;box-shadow:inset 0 0 0 3px var(--b);animation:bxShine 2.6s ease-in-out infinite}
.mett[class*="bxt-0_"]{background:#fff;color:#16130f;border:2px solid #16130f}
.mett[class*="bxt-1_"]{background:#2a5bd7;color:#fff}
.mett[class*="bxt-2_"]{background:#4c1d8f;color:#fff;box-shadow:0 0 10px #a15cff}
.mett[class*="bxt-3_"]{color:#ffd75a;border:2px solid transparent;background:linear-gradient(#1a1004,#1a1004) padding-box,conic-gradient(from var(--bxa),#ffc928,#fff3c4,#ff7a45,#ffc928) border-box;animation:bxSpin 3s linear infinite}
@media (prefers-reduced-motion:reduce){.nf[class*="nf-bx-"],[class*="bn-bx-"],.mett[class*="bxt-"]{animation:none!important}}
`;
}
// النسب من ١٠٬٠٠٠ (عادي، نادر، ملحمي، أسطوري، خرافي)
const BOXES = {
  hara: { t: 'صندوق الحارة', c: 300, w: [7500, 2100, 360, 39, 1], cap: 10, tag: 'للكل' },
  dira: { t: 'صندوق الديرة', c: 800, w: [4500, 3800, 1400, 290, 10], cap: 10, tag: 'نادر أكثر' },
  gold: { t: 'صندوق الذهب', c: 1500, w: [0, 6300, 2950, 700, 50], cap: 5, tag: 'نادر مضمون' },
  myth: { t: 'صندوق الأسطورة', c: 3500, w: [0, 0, 7850, 2000, 150], cap: 2, tag: 'ملحمي مضمون' }
};
const DAY_MAX = 10, PITY_E = 10, PITY_L = 60, SER_MAX = 100, QUICK = 0.4;
const S1 = 2026 * 12 + 11; // نفس بداية المواسم بـ prog.js
const isBx = id => !!ITEMS[id];
const info = id => { const x = ITEMS[id]; return x ? { id, t: x[0], r: x[1], v: x[2], k: id.split(':')[0] } : null; };
const quickOf = id => Math.floor((ITEMS[id] ? ITEMS[id][2] : 0) * QUICK);
const priceRange = id => { const v = ITEMS[id] ? ITEMS[id][2] : 0; return [Math.ceil(v * QUICK), v * 5]; };

function create({ D, save, pidOf, dayN, month, ST }) {
  const season = () => Math.max(1, Math.floor((month() - S1) / 2) + 1);
  let SER = { s: season(), n: {} }, FEED = [], HOOK = () => {};
  ST.get('meta:bxser').then(v => { if (v && v.s) SER = v; }).catch(() => {});
  ST.get('meta:bxfeed').then(v => { if (v && Array.isArray(v.l)) FEED = v.l; }).catch(() => {});
  const ser = () => { const s = season(); if (SER.s !== s) { SER = { s, n: {} }; ST.put('meta:bxser', SER); } return SER; };
  const left = id => SER_MAX - (ser().n[id] || 0);
  const day = u => { const d = dayN(); if (!u.bxd || u.bxd.d !== d) u.bxd = { d, n: 0, b: {} }; return u.bxd; };

  // يضيف ويشيل من الخزنة. الخرافي يمشي معه رقم نسخته (u.bxs)
  function add(u, id, sn) { u.bx = u.bx || {}; u.bx[id] = (u.bx[id] || 0) + 1; if (sn) { u.bxs = u.bxs || {}; (u.bxs[id] = u.bxs[id] || []).push(sn); } }
  function take(u, id) { // يرجع رقم النسخة لو خرافي
    if (!u.bx || !(u.bx[id] > 0)) return false; u.bx[id]--; let sn = 0;
    if (u.bxs && u.bxs[id] && u.bxs[id].length) sn = u.bxs[id].pop();
    if (!u.bx[id]) { delete u.bx[id]; if (u.eq) for (const q in u.eq) if (u.eq[q] === id) delete u.eq[q]; }
    return sn || true;
  }

  function roll(box, u) {
    const p = u.bxp = u.bxp || { e: 0, l: 0 }; let w = box.w.slice(), min = 0;
    if (p.l + 1 >= PITY_L) min = 3; else if (p.e + 1 >= PITY_E) min = 2;
    for (let i = 0; i < min; i++) w[i] = 0;
    const pools = RAR.map((_, r) => Object.keys(ITEMS).filter(id => ITEMS[id][1] === r && (r < 4 || left(id) > 0)));
    if (!pools[4].length) { w[3] += w[4]; w[4] = 0; } // الخرافي خلص بالموسم
    if (!w.some(x => x > 0)) w = [0, 0, 0, 1, 0];
    const tot = w.reduce((a, b) => a + b, 0); let x = crypto.randomInt(tot), r = 0;
    while (x >= w[r]) { x -= w[r]; r++; }
    const pool = pools[r], id = pool[crypto.randomInt(pool.length)];
    p.e = r >= 2 ? 0 : p.e + 1; p.l = r >= 3 ? 0 : p.l + 1;
    return { id, r, pity: min > 0 };
  }

  const api = {
    RAR, ITEMS, BOXES, isBx, info, quickOf, priceRange,
    setHook(f) { HOOK = f; },
    owns: (u, id) => !!(u && u.bx && u.bx[id] > 0),
    canSell(u) { return (Date.now() - (u.since || Date.now())) < 3 * 864e5 ? 'البيع بالسوق يفتح بعد ما يصير عمر حسابك 3 أيام' : (u.games || 0) < 10 ? 'البيع بالسوق يفتح بعد ما تلعب 10 جولات' : ''; },
    add, take,
    // ثابت + حالة اللاعب
    view(k) {
      const u = k && D[k], d = u ? day(u) : { n: 0, b: {} }, p = (u && u.bxp) || { e: 0, l: 0 };
      return {
        rar: RAR, boxes: Object.entries(BOXES).map(([id, b]) => ({ id, t: b.t, c: b.c, cap: b.cap, tag: b.tag, odds: b.w.map(x => x / 100), used: d.b[id] || 0, ev: Math.round(b.w.reduce((a, x, r) => a + x / 10000 * avg(r), 0)) })),
        items: Object.keys(ITEMS).filter(id => ITEMS[id][1] === 4 || (u && u.bx && u.bx[id] > 0)).map(id => ({ ...info(id), q: quickOf(id), left: ITEMS[id][1] === 4 ? left(id) : null })),
        sum: RAR.map((_, r) => { const L = Object.keys(ITEMS).filter(id => ITEMS[id][1] === r), V = L.map(id => ITEMS[id][2]); return { n: L.length, lo: Math.min(...V), hi: Math.max(...V), ex: L.filter((_, i) => i % Math.max(1, Math.floor(L.length / 6)) === 0).slice(0, 6).map(id => ITEMS[id][0]), got: u && u.bx ? L.filter(id => u.bx[id] > 0).length : 0 }; }),
        total: Object.keys(ITEMS).length,
        me: u ? { bal: u.bal || 0, day: d.n, max: DAY_MAX, pe: Math.max(0, PITY_E - p.e), pl: Math.max(0, PITY_L - p.l), bx: u.bx || {}, bxs: u.bxs || {}, eq: u.eq || {}, n: u.n, sell: api.canSell(u) } : null,
        feed: FEED.slice(0, 20), season: ser().s
      };
    },
    open(k, bid) {
      const u = D[k], b = BOXES[bid];
      if (!u) return { err: 'العب جولة أول' }; if (!b) return { err: 'ما لقينا الصندوق' };
      const d = day(u);
      if (d.n >= DAY_MAX) return { err: `فتحت ${DAY_MAX} صناديق اليوم، تعال بكرة` };
      if ((d.b[bid] || 0) >= b.cap) return { err: `حد ${b.t} ${b.cap} باليوم` };
      if ((u.bal || 0) < b.c) return { err: 'رصيدك ما يكفي' };
      const { id, r, pity } = roll(b, u), had = (u.bx && u.bx[id]) || 0; let sn = 0;
      if (r === 4) { const S = ser(); sn = (S.n[id] || 0) + 1; S.n[id] = sn; ST.put('meta:bxser', S); }
      u.bal -= b.c; d.n++; d.b[bid] = (d.b[bid] || 0) + 1; add(u, id, sn);
      u.bxl = [{ b: bid, id, r, t: Date.now(), sn }, ...(u.bxl || [])].slice(0, 50);
      save(k);
      const it = info(id), out = { ok: true, it: { ...it, q: quickOf(id), sn, left: r === 4 ? left(id) : null }, dup: had > 0, n: had + 1, pity, bal: u.bal, box: bid };
      if (r >= 2) {
        const e = { n: u.n || '؟', pid: pidOf(k), id, t: it.t, r, b: b.t, sn, at: Date.now() };
        FEED.unshift(e); FEED = FEED.slice(0, 30); ST.put('meta:bxfeed', { l: FEED });
        if (r >= 3) try { HOOK(e, k); } catch (er) { console.error('bxhook', er); }
      }
      return out;
    },
    // بيع فوري للموقع
    quick(k, id) {
      const u = D[k]; if (!u) return { err: 'العب جولة أول' }; if (!isBx(id)) return { err: 'غلط' };
      const sn = take(u, id); if (!sn) return { err: 'ما تملكه' };
      const q = quickOf(id); u.bal = (u.bal || 0) + q; save(k); return { ok: true, got: q, bal: u.bal };
    }
  };
  function avg(r) { const L = Object.values(ITEMS).filter(x => x[1] === r); return L.length ? L.reduce((a, x) => a + x[2], 0) / L.length : 0; }
  return api;
}
module.exports = { create, ITEMS, BOXES, RAR, isBx, info, quickOf, priceRange, genCss, TTL };
