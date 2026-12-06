// زومبي الديرة: التقدّم الدائم (مشترك بين السيرفر والمتصفح)
// العملة «جماجم 💀» تجمعها من الجولات والصناديق. تفتح فيها شخصيات (لكل وحدة قدرة وميزة) وأسلحة وبيركات، وتطورها لين المستوى 5.
// بعضها حصري لباس ترتيب (pass: رقم المستوى بالباس).
(function (root) {
  const MAXLV = 5;
  // الشخصيات: [الاسم، الوصف، الميزة الدائمة، القدرة، وصف القدرة، الانتظار بالثواني، الندرة، السعر بالجماجم، مستوى الباس لو حصرية]
  const CHARS = {
    abu: { n: 'أبو فهد', d: 'شايب الحارة، ما يخاف', pas: 'بدون ميزة، بس قدرته تفزع للكل', ab: 'فزعة', abd: 'يعالج نفسه وربعه القريبين', cd: 30, r: 'c', price: 0, col: '#c8bca8' },
    sultan: { n: 'سلطان', d: 'عسكري متقاعد', pas: 'ضرر أعلى +15%', ab: 'رشق', abd: 'يرمي أسرع بالضعف 5 ثواني', cd: 30, r: 'r', price: 1500, col: '#6a8a4a' },
    noura: { n: 'نورة', d: 'ممرضة المستوصف', pas: 'تقوّم ربعها أسرع، وصحتها ترجع شوي شوي', ab: 'إسعاف', abd: 'تعالج وتقوّم كل اللي حولها', cd: 35, r: 'r', price: 1500, col: '#e8e8f0' },
    muhannad: { n: 'مهند', d: 'لاعب كورة الحارة', pas: 'أسرع +20%', ab: 'سبرنت', abd: 'ينطلق قدام ويركض أسرع', cd: 12, r: 'r', price: 1500, col: '#2a5bd7' },
    saleh: { n: 'العم صالح', d: 'حداد، جلده حديد', pas: 'صحة أكثر +40', ab: 'صمود', abd: 'ما ينضر 4 ثواني', cd: 40, r: 'e', price: 2500, col: '#8a6a4a' },
    umsalem: { n: 'أم سالم', d: 'محد يدخل مطبخها', pas: 'ريالات أكثر +30%', ab: 'قدر نار', abd: 'ترمي قدر يشعل الأرض', cd: 25, r: 'e', price: 2500, col: '#b03030' },
    captain: { n: 'الكابتن', d: 'طيار وصل الحارة بالغلط', pas: 'قنبلتين زيادة', ab: 'ضربة جوية', abd: '3 انفجارات بخط قدامه', cd: 45, r: 'l', price: 0, pass: 18, col: '#d8b060' },
    tarteeb: { n: 'مشرف ترتيب', d: 'من فريق ترتيب، الزومبي يعرفونه', pas: 'ضرر +25% وصحة +25', ab: 'حظر', abd: 'يمسح كل الزومبي اللي حوله', cd: 50, r: 't', price: 0, team: 1, col: '#ffc928' },
    ghost: { n: 'الشبح', d: 'محد يعرف وش اسمه', pas: 'الزومبي ما ينتبهون له إلا من قريب', ab: 'اختفاء', abd: 'الزومبي يتجاهلونه 5 ثواني', cd: 30, r: 'l', price: 0, pass: 38, col: '#7a7a9a' }
  };
  // الأسلحة الدائمة: تفتحها مرة وتبدأ فيها كل جولة (السلاح الثاني)، وكل مستوى +10% ضرر
  const WEAPX = {
    shotgun: { n: 'شوزن', r: 'c', price: 800 }, ak: { n: 'رشاش', r: 'r', price: 1400 }, sniper: { n: 'قناصة', r: 'r', price: 1800 }, fire: { n: 'قاذف طراطيع', r: 'e', price: 2600 },
    mg: { n: 'رشاش ثقيل', r: 'e', price: 3000 }, rail: { n: 'ريلغن', r: 'm', price: 0, rare: 1 }, dragon: { n: 'نفّاث النار', r: 'm', price: 0, rare: 1 },
    laser: { n: 'ليزر ترتيب', r: 't', price: 0, team: 1 }, sword: { n: 'سيف ترتيب', r: 't', price: 0, team: 1 }, gold: { n: 'مسدس ذهبي', r: 'l', price: 0, pass: 8 }, saw: { n: 'منشار', r: 'l', price: 0, pass: 28 }
  };
  // أسلحة جديدة ما تنباع بالبقالة (تجي من التقدم بس)
  const WEAP_NEW = {
    mg: { n: 'رشاش ثقيل', dmg: 30, rate: 10, spread: .12, range: 21, pel: 1, pierce: 2, ammo: 320, price: 0 },
    gold: { n: 'مسدس ذهبي', dmg: 62, rate: 2.6, spread: .02, range: 22, pel: 1, pierce: 3, ammo: Infinity, price: 0 },
    rail: { n: 'ريلغن', dmg: 420, rate: .6, spread: 0, range: 42, pel: 1, pierce: 25, ammo: 24, price: 0 },
    dragon: { n: 'نفّاث النار', dmg: 15, rate: 14, spread: .55, range: 7.5, pel: 3, pierce: 5, ammo: 420, price: 0, burn: 1 },
    laser: { n: 'ليزر ترتيب', dmg: 48, rate: 7, spread: 0, range: 32, pel: 1, pierce: 10, ammo: Infinity, price: 0 },
    sword: { n: 'سيف ترتيب', dmg: 85, rate: 3, spread: 1.7, range: 3.2, pel: 6, pierce: 10, ammo: Infinity, price: 0 },
    saw: { n: 'منشار', dmg: 22, rate: 11, spread: .9, range: 2.6, pel: 2, pierce: 6, ammo: Infinity, price: 0 }
  };
  // البيركات: [الاسم، الوصف لكل مستوى]
  const PERKS = {
    hp: { n: 'قلب حديد', d: '+10 صحة', ic: '❤️' }, dmg: { n: 'يد ثقيلة', d: '+5% ضرر', ic: '💪' }, cash: { n: 'محفظة', d: '+150 ريال بالبداية', ic: '💰' },
    nade: { n: 'جيب قنابل', d: '+1 قنبلة بالبداية', ic: '💣' }, rev: { n: 'فزعة الربع', d: 'تقويم أسرع 12%', ic: '🙌' }, luck: { n: 'حظ', d: 'تطيح أغراض أكثر 20%', ic: '🍀' }, armor: { n: 'درع', d: 'تبدأ بـ 20 درع', ic: '🛡️' }
  };
  const UP_COST = [0, 250, 500, 900, 1500]; // من مستوى n إلى n+1 (للشخصيات والأسلحة)
  const PERK_COST = [150, 300, 600, 1000, 1600];
  const CRATE = { w: { n: 'صندوق خشب', price: 350 }, g: { n: 'صندوق ذهبي', price: 1000 } };
  // سكنات الأسلحة (لون كل أسلحتك)
  const SKINS = { std: { n: 'عادي', price: 0, col: 0x1a1a1c }, desert: { n: 'صحراوي', price: 600, col: 0xc8a870 }, camo: { n: 'عسكري', price: 800, col: 0x4a5a32 }, blood: { n: 'دم', price: 1200, col: 0x8a0a0a }, neon: { n: 'نيون', price: 1800, col: 0x20ffd0, emi: 1 }, gold: { n: 'ذهب', price: 3000, col: 0xd4a53a, metal: 1 },
    void: { n: 'الفراغ', price: 0, rare: 1, col: 0x7a3aff, emi: 1 }, tarteeb: { n: 'ترتيب', price: 0, team: 1, col: 0xffc928, emi: 1 },
    crown: { n: 'تاج الليل', price: 0, rare: 1, wk: 1, col: 0xffd23a, emi: 1, metal: 1 },
    sand: { n: 'رمال', price: 0, rare: 1, ss: 1, col: 0xe0b070, metal: 1 }, frost: { n: 'صقيع', price: 0, rare: 1, ss: 1, col: 0x9ad8ff, emi: 1 }, toxic: { n: 'سمّي', price: 0, rare: 1, ss: 1, col: 0x8aff2a, emi: 1 },
    ember: { n: 'جمر', price: 0, rare: 1, ss: 1, col: 0xff5a1a, emi: 1 }, ocean: { n: 'بحر', price: 0, rare: 1, ss: 1, col: 0x1a6aff, emi: 1 }, rose: { n: 'ورد', price: 0, rare: 1, ss: 1, col: 0xff4a9a, emi: 1 } }
  // المواسم: كل شهر موسم بسكن خاص ودرجات جوايز
  const SS_SKINS = ['sand', 'frost', 'toxic', 'ember', 'ocean', 'rose'], SS_TIERS = [[60, 'w', 2], [160, 'c', 600], [320, 'g', 1], [520, 'c', 1500], [800, 's', 1]];
  function season(t = Date.now()) { const d = new Date(t + 3 * 3600e3), y = d.getUTCFullYear(), mo = d.getUTCMonth(), i = (y - 2026) * 12 + mo, sk = SS_SKINS[((i % 6) + 6) % 6]; const end = Date.UTC(y, mo + 1, 1) - 3 * 3600e3; return { id: y + '-' + String(mo + 1).padStart(2, '0'), n: 'موسم ' + SKINS[sk].n, sk, end }; }
  // الإنجازات: كل واحد يعطي لقب تحطه جنب اسمك
  const ACH = [['k100', 'صيّاد', 'اقتل 100 زومبي', 'kills', 100, 200], ['k1000', 'جزّار الحارة', 'اقتل 1000 زومبي', 'kills', 1000, 600], ['k5000', 'كابوس الزومبي', 'اقتل 5000 زومبي', 'kills', 5000, 1500],
    ['b1', 'قاتل العمدة', 'طيّح أول زعيم', 'boss', 1, 200], ['b20', 'مطارد الزعماء', 'طيّح 20 زعيم', 'boss', 20, 1000], ['r25', 'المسعف', 'قوّم ربعك 25 مرة', 'rev', 25, 300], ['r200', 'ملاك الحارة', 'قوّم ربعك 200 مرة', 'rev', 200, 1200],
    ['w5', 'صامد', 'افز بـ 5 جولات', 'wins', 5, 500], ['esc1', 'السوّاق', 'اهرب بالجيب', 'esc', 1, 400], ['st3', 'حارس المسجد', 'افز بآخر صمود 3 مرات', 'stand', 3, 600], ['pz1', 'الناجي', 'افز كإنسان بزومبي ضد ناس', 'pvzw', 1, 400],
    ['inf10', 'العدوى', 'حوّل 10 ناس لزومبي', 'inf', 10, 400], ['n20', 'سهران', 'وصّل الموجة 20 بالليلة الكاملة', 'night', 20, 800], ['sw500', 'سيّاف', 'اقتل 500 بالسيف', 'sword', 500, 800], ['tr100', 'المهندس', 'اقتل 100 بالفخاخ', 'trap', 100, 500], ['nt8', 'المؤرّخ', 'لقى كل أوراق الحارة', 'notes', 8, 700]]
    .map(([id, n, d, k, v, c]) => ({ id, n, d, k, v, c }));
  const CLAN_LV = 4000, CLAN_COST = 500;;
  const NOTES = ['«اليوم الثالث. أبو سالم ما رجع من المسجد… سمعنا صوته بالليل ينادي»', '«لا تشربون من موية الخزان. كل اللي شربوا منها تغيّروا»', '«العمدة قفّل البوابة علينا وقال الجيش جاي. ما جا أحد»', '«البقالة فيها ذخيرة تحت الكاونتر. خلّوها للأطفال»', '«شفت وحدة كبيرة تولد منها زومبي صغار… سمّيناها أم الزومبي»', '«الجيب اللي جنب البقالة يشتغل لو لقيتوا القطع. لا تتركونها»', '«المؤذن أذّن الفجر لحاله… والزومبي وقفوا يسمعون. ليش؟»', '«إذا تقرأ هذي الورقة: لا تمشي لحالك. أبداً»'];
  const RAR = { c: ['عادي', '#a8a090'], r: ['نادر', '#4aa8ff'], e: ['ملحمي', '#c050ff'], l: ['أسطوري', '#ffb020'], m: ['خرافي', '#ff3a3a'], t: ['فريق ترتيب', '#ffe060'] };
  const PASS_IDS = { 8: 'zw:gold', 18: 'zc:captain', 28: 'zw:saw', 38: 'zc:ghost' };
  // قوة الشخصية حسب مستواها (١-٥)
  const stat = (c, lv) => { const l = Math.max(1, Math.min(MAXLV, lv || 1)) - 1; return {
    cd: CHARS[c].cd * (1 - .08 * l), pow: 1 + .15 * l,
    dmg: c === 'sultan' ? 1.15 + .03 * l : 1, spd: c === 'muhannad' ? 1.2 + .03 * l : 1, hp: c === 'saleh' ? 40 + 10 * l : 0, cash: c === 'umsalem' ? 1.3 + .05 * l : 1,
    rev: c === 'noura' ? 2 + .25 * l : 1, tdmg: c === 'tarteeb' ? 1.25 : 1, thp: c === 'tarteeb' ? 25 : 0, regen: c === 'noura' ? 1 + .3 * l : 0, nades: c === 'captain' ? 2 : 0, aggro: c === 'ghost' ? 3.5 : 0 }; };
  const blank = () => ({ c: 0, ch: { abu: 1 }, w: {}, pk: {}, cr: { w: 1, g: 0 }, sel: { c: 'abu', w: '' }, best: { w: 0, k: 0 }, games: 0, kills: 0 });
  // المهام: ٣ يومية و٢ أسبوعية، نفسها لكل الناس (تتولد من التاريخ)
  const MT = [['kill', [120, 200, 300], 'اقتل {n} زومبي'], ['wave', [6, 8, 10], 'وصّل للموجة {n}'], ['rev', [3, 5, 8], 'قوّم ربعك {n} مرات'], ['boss', [1, 1, 2], 'طيّح العمدة {n} مرة'], ['games', [2, 3, 4], 'العب {n} جولات'],
    ['wk:shotgun', [40, 70, 100], 'اقتل {n} بالشوزن'], ['wk:ak', [60, 100, 150], 'اقتل {n} بالرشاش'], ['wk:sniper', [30, 50, 80], 'اقتل {n} بالقناصة'], ['bk', [15, 30, 50], 'اقتل {n} بالانفجارات'], ['trap', [10, 20, 35], 'اقتل {n} بالفخاخ']];
  const MW = [['kill', [800, 1200], 'اقتل {n} زومبي'], ['wave', [12, 15], 'وصّل للموجة {n}'], ['boss', [3, 5], 'طيّح العمدة {n} مرات'], ['rev', [15, 25], 'قوّم ربعك {n} مرة'], ['games', [8, 12], 'العب {n} جولة']];
  const rng = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const dayKey = (t = Date.now()) => Math.floor((t + 3 * 3600e3) / 864e5), weekKey = (t = Date.now()) => Math.floor((t + 3 * 3600e3 + 3 * 864e5) / 6048e5);
  function missions(t) { const d = dayKey(t), w = weekKey(t), out = [], pick = (L, n, R, pre, rw) => { const used = new Set(); while (out.filter(x => x.id.startsWith(pre)).length < n) { const i = R() * L.length | 0; if (used.has(i)) continue; used.add(i); const [k, ns, txt] = L[i], v = ns[R() * ns.length | 0]; out.push({ id: pre + k, k, n: v, t: txt.replace('{n}', v), rw }); } };
    pick(MT, 3, rng(d * 7919), 'd:', { c: 150, w: 1 }); pick(MW, 2, rng(w * 104729), 'w:', { c: 600, g: 1 }); return { d, w, list: out }; }
  const api = { SS_SKINS, SS_TIERS, season, ACH, CLAN_LV, CLAN_COST, SKINS, NOTES, missions, dayKey, weekKey, MAXLV, CHARS, WEAPX, WEAP_NEW, PERKS, UP_COST, PERK_COST, CRATE, RAR, PASS_IDS, stat, blank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZMETA = api;
})(typeof window !== 'undefined' ? window : globalThis);
