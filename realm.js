// ===== المدينة الجديدة (السيرفر): الكتالوج والشراء، الأنشطة، اللغز، الدعوات، البيوت =====
// كل شي له قيمة ينحسب هنا: السعر، والملكية، والمكافآت، والمكان اللي أنت واقف فيه. المتصفح يعرض بس.
const L = require('./public/realm/layout.json'), W4 = require('./public/realm/w4.js'), PL = require('./public/realm/plan.js').make(L), TDAY = require('./public/realm/today.js');

// الكتالوج: id, الاسم, القسم, السعر, الندرة (0 عادي، 1 نادر، 2 فخم، 3 أسطوري), الوصف
const ITEMS = [
  // أزياء الأبطال: of:<رقم البطل>-<رقم اللبس>. اللبس الأصلي لكل بطل مجاني وما ينباع
  ['of:1-1', 'درع القافلة', 'of', 1400, 2, 'نجود حارسة القافلة: صدر نحاس بثلاث صفايح، درع كتف بأربع طبقات، ووشاح أحمر رملي.'],
  ['of:1-2', 'ليلة السوق', 'of', 1900, 2, 'مخمل زمردي بتطريز ذهب، بشت مفتوح بأكمام واسعة، وشعر مرمي على جهة.'],
  ['of:2-1', 'مراسم الكسوف', 'of', 2600, 3, 'فستان عاجي وصدر ذهب، رداء ليل طويل بنجوم، وهالة شمس ورا الراس.'],
  ['of:2-2', 'ساحرة العصر', 'of', 1500, 2, 'جاكيت بنفسجي قصير بياقة حادة، بنطلون عالي بذيل، وذيل حصان لين الخصر.'],
  ['of:3-1', 'متسابق الليل', 'of', 1200, 1, 'بدلة سباق جلد بخطوط برتقالي، واقيات ركب وكوع، ونظارة على الجبين.'],
  ['of:3-2', 'شتوية الموسم', 'of', 1400, 1, 'فروة طويلة بفرو على كل حافة، هودي، ووشاح وبيني.'],
  ['of:4-1', 'الصقّار', 'of', 1600, 2, 'صديري جلد بجيوب، دسّ الصقر على اليسار، خنجر، وشماغ أحمر ملفوف.'],
  ['of:4-2', 'بدلة المجلس', 'of', 1300, 1, 'بدلة ثلاث قطع بياقة عنابي وساعة جيب، وشعر مسحوب بشيبه.'],
  ['of:5-1', 'بدلة الأعماق', 'of', 1700, 2, 'بدلة غوص بطوق نحاس وخراطيم وعدادين وخزانتين هوا.'],
  ['of:5-2', 'عيد البحر', 'of', 1500, 2, 'فستان ثلاث موجات بلؤلؤ على كل حافة، تاج محار، وظفيرتين.'],
  ['of:6-1', 'سيّاف الغروب', 'of', 2200, 3, 'معطف قرمزي بتطريز ذهب، قبعة عريضة بريشة، وسيفين على الخصر.'],
  ['of:6-2', 'نقابة الظلال', 'of', 2400, 3, 'قلنسوة ولثام أحمر، درع خفيف، ورداء مقطّع الأطراف.'],
  ['bk:1', 'رداء المدينة', 'wear', 350, 0, 'رداء طويل يتحرك مع مشيك، لونه لون الشنطة.'],
  ['bk:2', 'أجنحة لؤلؤ', 'wear', 1600, 2, 'ريش أبيض بأطراف نحاس، يرفرف وأنت تركض.'],
  ['bk:3', 'أجنحة الليل', 'wear', 2600, 3, 'زجاج أزرق غامق يلمع بالليل.'],
  ['bk:4', 'جعبة الخرائط', 'wear', 220, 0, 'لفات خرائط المدينة على ظهرك.'],
  ['hl:1', 'هالة نحاس', 'gear', 700, 1, 'حلقة تدور فوق راسك.'],
  ['hl:2', 'نجوم مرتبة', 'gear', 1100, 2, 'خمس نجوم تلف حولك من الكبيرة للصغيرة.'],
  ['hl:3', 'تاج البرج', 'gear', 2200, 3, 'نسخة صغيرة من تاج البرج الطاير.'],
  ['em:9', 'تصفيق', 'life', 0, 0, 'تصفيق للي يستاهل.'], ['em:10', 'احترام', 'life', 0, 0, 'انحناءة خفيفة.'],
  ['em:11', 'يا سلام', 'life', 180, 0, 'يدينك فوق وتنط من الفرح.'], ['em:12', 'لفّة', 'life', 320, 1, 'دوران سريع بمكانك.'], ['em:13', 'طفو', 'life', 900, 2, 'تطفو عن الأرض وأنت متربع.'],
  ['pet:5', 'فانوس تايه', 'life', 450, 1, 'نور صغير يمشي وراك وينوّر طريقك بالليل.'], ['pet:6', 'تنين صغير', 'life', 1500, 2, 'يطير جنب كتفك وينفخ شرارة.'], ['pet:7', 'بومة', 'life', 500, 0, 'تلف راسها وتطالعك.'], ['pet:8', 'سمكة هوا', 'life', 1200, 2, 'تسبح بالهوا حولك.'],
  ['pet:1', 'قطة', 'life', 250, 0, 'تتبعك بدون ما تعترف.'], ['pet:2', 'صقر', 'life', 600, 1, 'يشوف قبلك بثلاث حارات.'], ['pet:3', 'غزال', 'life', 400, 0, 'خطوته أخف من الكلام.'], ['pet:4', 'خروف', 'life', 250, 0, 'جاي عشان الأكل بس.'], ['pet:9', 'فنك', 'life', 750, 1, 'أذانه تسمعك قبل ما توصل.'],
  ['hw:1', 'جدار فيروزي', 'home', 300, 0, 'بلاط فيروزي لنص الجدار.'], ['hw:2', 'جدار ليلي', 'home', 450, 1, 'أزرق غامق بنجوم نحاس.'], ['hw:3', 'رخام لؤلؤي', 'home', 800, 2, 'رخام من نفس حجر البرج.'],
  ['hf:1', 'أرضية نجوم', 'home', 300, 0, 'نفس نجوم ساحة المدينة.'], ['hf:2', 'رخام', 'home', 500, 1, 'أرضية رخام تلمع.'], ['hf:3', 'عشب داخلي', 'home', 400, 1, 'حديقة داخل البيت.'],
  ['hs:1', 'واجهة المشربية', 'home', 400, 0, 'شبابيك خشب بارزة وبرج صغير.'], ['hs:2', 'واجهة القرميد', 'home', 400, 0, 'سقف فيروزي مايل.'], ['hs:3', 'واجهة القلعة', 'home', 900, 2, 'شرفات وبرج بقبة.'],
  ['hl2:1', 'إضاءة دافية', 'home', 0, 0, ''], ['hl2:2', 'إضاءة قمر', 'home', 200, 0, 'نور أزرق هادي.'], ['hl2:3', 'إضاءة حفلة', 'home', 350, 1, 'ألوان تتبدل.'],
  ['pa:1', 'طوق ورد', 'life', 120, 0, 'طوق ورد يلبسه رفيقك.'],
  // من القصة: ما تنشرى بالرصيد أبد (ex)
  ...[[1, 'درع النبض'], [2, 'عباية النبض'], [3, 'سترة النبض'], [4, 'بدلة النبض'], [5, 'بدلة النبض البحرية'], [6, 'معطف النبض']].map(([h, n]) => [`of:${h}-3`, n, 'of', 1, 3, 'فيروزي عميق وذهب، من ليلة ما صحى قلب ترتيب.', 1]),
  ['bk:5', 'عباية الغريب', 'wear', 1, 3, 'نفس قماش عبايته. ما أحد يدري من وين.', 1], ['em:31', 'خطوة ترتيب', 'life', 1, 2, 'رقصة جماعية: اللي حولك ينضمون لها بنفس الإيقاع.', 1], ['em:32', 'عرضة أبو سعود', 'life', 1, 2, 'علّمك إياها بدر.', 1],
  ['pet:10', 'شفنين القلب', 'life', 1, 3, 'طلع من نور القلب، وقرر يمشي معك.', 1], ['pa:2', 'جرس حصة', 'life', 1, 1, 'جرس صغير لرفيقك، من ملاذ الرفقاء.', 1], ['pa:3', 'وشاح الريح', 'life', 1, 2, 'قصاصة من قماش ليان.', 1]
].map(([id, n, c, p, r, d, ex]) => ({ id, n, c, p, r, d, ex: ex || 0 }));
// بضاعة العوالم الأربعة (public/realm/w4.js): w = العالم اللي تنباع فيه. وقرمز تنكسب بالاكتشافات وما تنباع
ITEMS.push(...W4.GOODS.filter(g => !g.id.startsWith('f:')).map(g => ({ id: g.id, n: g.n, c: { of: 'of', bk: 'wear', hl: 'gear', tr: 'gear', pa: 'life' }[g.id.slice(0, 2)], p: g.p, r: g.r, d: g.d, ex: 0, w: g.w })), { id: 'he:7', n: 'قرمز، ناسجة الجسور', c: 'hero', p: 1, r: 3, d: 'بطلة عالم الظل. تنفتح لما تلقى اكتشافات عالمها الخمسة.', ex: 1 },
  ...[['royal', 'بطلة عالم التاج. تنفتح لما ترجّع تاجها وتعدي اختبار العرش.'], ['dawn', 'بطل عالم الفجر. ينفتح لما تخلص تدريباته واختبار السيف.'], ['dusk', 'بطل عالم الشفق. ينفتح لما تجمع الشظايا السبع وتحل لغز الشرفة.']].map(([r, d]) => { const H = W4.HERO[r]; return { id: H.id, n: `${H.n}، ${H.t}`, c: 'hero', p: 1, r: 3, d, ex: 1 }; }),
  { id: 'of:7-4', n: 'قرمز، ليل القرمز', c: 'of', p: 0, r: 3, d: 'شعر أسود بأطراف قرمزية، ونفس ردائها الأصلي. مجاني مع قرمز.', ex: 1 }, { id: 'of:9-1', n: 'آزر، خوذة الفارس', c: 'of', p: 0, r: 3, d: 'نفس درعه وخوذته فوق راسه. مجاني مع آزر.', ex: 1 });
const IM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const PETNAME = { 1: 'pet:cat', 2: 'pet:falcon', 3: 'pet:gazelle', 4: 'pet:sheep' }; // الأسماء القديمة بـ u.pets
const RELIC = 30, RELIC_ALL = 300, DAILY = 20, DAILY_ALL = 30, ORDER_WIN = 25, PUZ = [2, 0, 3, 1, 4]; // ترتيب القناديل من الصغير للكبير
const QUESTS = {
  walk: ['زر 4 أحياء بالمدينة', 4], sit: ['اقعد جنب أحد', 1], dance: ['ارقص على ساحة المقهى', 1], wave: ['حيّ 3 لاعبين قريبين منك', 3], visit: ['زر بيت أحد غيرك', 1], tower: ['اطلع لأعلى البرج', 1], puzzle: ['حل لغز القناديل بالحديقة', 1], relic: ['لقّ جوهرة', 1]
};
// مهام الأسبوع: ثلاث من ثمان، تتبدل كل أحد
const WEEK = { dist: ['امش 3 كيلو بالمدينة', 3000], walk: ['ادخل 16 حي', 16], tower: ['اطلع البرج 3 مرات', 3], boat: ['لف المدينة بالمركب مرتين', 2], dance: ['ارقص بالمقهى 4 مرات', 4], wave: ['حيّ 10 لاعبين', 10], visit: ['زر 4 بيوت', 4], wish: ['طيّر 3 فوانيس أمنيات', 3] }, WPAY = 50, WALL = 100;
// الإنجازات: ثلاث درجات، كل درجة تنصرف مرة وحدة بالعمر
const ACH = [['dist', 'مشّاي', 'متر مشيتها', [2000, 15000, 60000]], ['tower', 'ساكن القمة', 'مرة طلعت البرج', [1, 10, 40]], ['wave', 'بشوش', 'تحية', [10, 60, 250]], ['visit', 'ضيف خفيف', 'بيت زرته', [3, 20, 80]], ['dance', 'راعي طقّة', 'رقصة بالمقهى', [3, 20, 80]], ['sit', 'جليس', 'قعدة مع أحد', [3, 20, 80]], ['wish', 'صاحب أمنية', 'فانوس طيّرته', [1, 15, 60]], ['boat', 'بحّار', 'لفة بالمركب', [1, 10, 40]], ['find', 'مكتشف', 'مكان اكتشفته', [3, 7, 10]], ['relic', 'صيّاد جواهر', 'جوهرة', [3, 8, 12]], ['gate', 'فاتح البوابة', 'غرفة فتحتها', [1, 10, 50]]].map(([k, n, u, t]) => ({ k, n, u, t })), APAY = [20, 50, 120], FIND = 15;
const week = (t = Date.now()) => { const d = new Date(t + 3 * 3600e3); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().slice(0, 10); };
const pick3 = (seed, K) => { let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; const o = []; K = [...K]; while (o.length < 3) { o.push(K.splice(h % K.length, 1)[0]); h = (Math.imul(h, 1103515245) + 12345) >>> 0; h ^= h >>> 9; h >>>= 0; } return o; };
const weekOf = d => pick3('w' + d, Object.keys(WEEK));
const day = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
function questsOf(d) { let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; const K = ['walk', 'sit', 'dance', 'wave', 'visit', 'tower', 'puzzle'], o = []; while (o.length < 3) { const i = h % K.length; o.push(K.splice(i, 1)[0]); h = (Math.imul(h, 1103515245) + 12345) >>> 0; h ^= h >>> 9; h >>>= 0; } return o; }
const isle = PL.isleAt;

module.exports = ({ send, PTS, Z, mkRoom, friendsOf, report, cast = () => {}, chat = null, extra = () => null }) => {
  const owns = (u, id) => { const it = IM[id]; if (it && !it.p) return true; if (!u) return false; if (id.startsWith('pet:') && (u.pets || []).includes(PETNAME[id.slice(4)])) return true; return (u.wi || []).includes(id); };
  const Q = u => { const q = u.wq || (u.wq = { r: [] }), d = day(), k = week(); if (q.d !== d) { q.d = d; q.p = {}; q.v = []; q.ok = []; q.pz = 0; q.td = []; q.rt = 0; } if (q.w !== k) { q.w = k; q.wp = {}; q.wok = []; } q.f = q.f || []; q.s = q.s || {}; q.a = q.a || {}; if ((q.s.relic || 0) < q.r.length) q.s.relic = q.r.length; return q; };
  const pay = (u, n) => { u.bal = (u.bal || 0) + n; };
  const view = u => { const q = u ? Q(u) : { r: [], p: {}, ok: [], wp: {}, wok: [], f: [], s: {}, a: {} }, row = (T, ok, p) => k => ({ k, n: T[k][0], need: T[k][1], p: Math.min(T[k][1], Math.floor(p[k] || 0)), ok: ok.includes(k) }); return { relics: q.r, relicN: L.relics.length, relicPay: RELIC, relicAll: RELIC_ALL, daily: questsOf(day()).map(row(QUESTS, q.ok, q.p)), dailyPay: DAILY, dailyAll: DAILY_ALL, week: weekOf(week()).map(row(WEEK, q.wok, q.wp)), weekPay: WPAY, weekAll: WALL, finds: q.f, findPay: FIND, ach: ACH.map(a => ({ ...a, v: Math.floor(q.s[a.k] || 0), g: q.a[a.k] || 0 })), achPay: APAY, box: !!u && u.dly === q.d, td: { d: day(), ok: q.td || [], rt: q.rt || 0 } }; };
  // حدث واحد يحرّك كل شي: مهمة اليوم، ومهمة الأسبوع، والإنجاز. وكل مكافأة تنصرف مرة وحدة
  function hit(ws, w, k, n = 1) {
    const u = w.k && PTS.user(w.k); if (!u || (PTS.live && !PTS.live())) return; const q = Q(u), out = [], one = (T, list, p, ok, pay1, payAll, tag) => {
      if (!T[k] || !list.includes(k) || ok.includes(k)) return; p[k] = (p[k] || 0) + n; if (p[k] < T[k][1]) return; ok.push(k); const all = ok.length === 3; out.push({ g: tag, n: T[k][0], got: pay1 + (all ? payAll : 0), all }); };
    one(QUESTS, questsOf(q.d), q.p, q.ok, DAILY, DAILY_ALL, 'day'); one(WEEK, weekOf(q.w), q.wp, q.wok, WPAY, WALL, 'week');
    q.s[k] = (q.s[k] || 0) + n; const A = ACH.find(a => a.k === k); if (A) { let g = q.a[k] || 0; while (g < 3 && q.s[k] >= A.t[g]) { out.push({ g: 'ach', n: A.n, tier: g + 1, got: APAY[g] }); g++; } q.a[k] = g; }
    const got = out.reduce((a, b) => a + b.got, 0); if (got) pay(u, got); PTS.saveUser(w.k);
    const d = out.find(o => o.g === 'day'), msg = { t: 'wq', k: 'day', q: view(u), n: d ? d.n : '', got: d ? d.got : 0, all: !!(d && d.all), ev: out, bal: u.bal || 0 }; if (got && PTS.hold) PTS.hold(w.k, () => send(ws, msg)); else send(ws, msg); // المكافأة تنقال بعد ما تنحفظ
  }
  const bump = hit;
  // اليوم بالأحياء (public/realm/today.js): كل شي مرة وحدة باليوم، والسيرفر هو اللي يقرر وش وصلت له
  const GOODS = ITEMS.filter(i => i.w && i.p).map(i => i.id), today = () => TDAY.of(day(), GOODS);
  function done(ws, w, k, kind) { const u = w.k && PTS.user(w.k); if (!u || (PTS.live && !PTS.live())) return false; const q = Q(u); q.td = q.td || []; if (q.td.includes(k)) return false; q.td.push(k); const got = TDAY.PAY[kind]; pay(u, got); PTS.saveUser(w.k); const go = () => send(ws, { t: 'wq', k: 'td', i: k, got, q: view(u), bal: u.bal || 0 }); if (PTS.hold) PTS.hold(w.k, go); else go(); return true; }
  // من الصيد والسباق (acts.js)
  const did = (ws, w, k, v) => { const T = today(); if (k === 'fish' && v === T.fish) done(ws, w, 'harbor', 'fish'); if (k === 'race' && v > 0 && v <= T.race) done(ws, w, 'runs', 'race'); };
  function shop(u, k, id) {
    if (!u) return { err: 'العب جولة أول عشان يصير لك حساب' }; const it = IM[id]; if (!it) return { err: 'ما لقيناه' }; if (id === 'he:7') return { err: 'قرمز ما تنباع. لقّ اكتشافات عالم الظل الخمسة وتنفتح لك' }; if (id.startsWith('he:')) return { err: 'أبطال العوالم ما ينباعون. كل واحد له طريق بعالمه وينفتح ببلاش' }; if (it.ex) return { err: 'هذا ما ينباع، تكسبه من قصة المدينة' }; if (owns(u, id)) return { err: 'عندك هذا' }; if (id.startsWith('of:7-') && !owns(u, 'he:7')) return { err: 'افتح قرمز أول: لقّ اكتشافات عالم الظل الخمسة' };
    if ((u.bal || 0) < it.p) return { err: 'رصيدك ما يكفي' };
    u.bal -= it.p; if (id.startsWith('pet:') && PETNAME[id.slice(4)]) (u.pets = u.pets || []).push(PETNAME[id.slice(4)]); else (u.wi = u.wi || []).push(id); PTS.saveUser(k); return { ok: true, id, bal: u.bal };
  }
  // مكان الظهور: أقل زحمة، وما أحد يطلع فوق أحد
  function spawn(from) {
    const A = L.isles, c = String(from || '').startsWith('h:') ? A.find(i => i.id === 'homes') : A.find(i => i.id === 'arrive'), m = [...(Z.get('realm') || new Map()).values()]; let best = null;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 3 + (i % 3) * 1.3, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r + (c.id === 'arrive' ? -1 : 0), d = Math.min(99, ...m.map(w => Math.hypot(w.x - x, w.z - z))); if (!best || d > best[3] + .5) best = [x, c.h, z, d]; } return best;
  }
  // الحركة: السرعة والحدود (السيرفر ما يصدق أي مكان)
  function move(w, m, dt) {
    let x = +m.x, z = +m.z, y = +m.y; if (![x, y, z].every(isFinite)) return null; const d = Math.hypot(x - w.x, z - w.z), kart = !!w.kart, max = (kart ? 18.5 : L.speed) * 1.25 * dt + .7; let bad = false; if (d > max) { x = w.x + (x - w.x) / d * max; z = w.z + (z - w.z) / d * max; bad = d > max + 3; }
    if (!bad && (m.a === 1 || m.a === 2 || m.a === 3)) w.wd = (w.wd || 0) + Math.min(d, max); const X = extra(); if (X && w.act) { const c = X.AC.clampAct(w, x, z); if (c) { bad = bad || Math.hypot(c[0] - x, c[1] - z) > 1.2; x = c[0]; z = c[1]; } } { const i = L.isles.find(q => q.lock && PL.inside(q.id, x, z)); if (i && X && X.TL.locked(w.k && PTS.user(w.k), i.id)) return [w.x, w.y, w.z, true]; } const r = Math.hypot(x, z); if (r > L.bound) { x *= L.bound / r; z *= L.bound / r; } const up = 9 * dt + 1; y = Math.max(L.water - 2, Math.min(40, Math.min(y, (w.y || 0) + up))); return [x, y, z, bad];
  }
  // رقم الحركة: المملوكة لازم تكون عنده (أو جنب أحد يسويها، لو هي جماعية)
  function code(w, a) { if (!Number.isInteger(a) || a < 0 || a > 46 || (a > 13 && a < 22)) return 0; const u = w.k && PTS.user(w.k); if ((a > 10 && a < 14) || a === 31 || a === 32) { if (owns(u, 'em:' + a)) return a; if (a > 30) for (const o of (Z.get('realm') || new Map()).values()) if (o !== w && o.a === a && Math.hypot(o.x - w.x, o.z - w.z) < 9) return a; return 0; } return a; }
  // يتشيك كل حركة: وصلت حي؟ قاعد جنب أحد؟
  function track(ws, w) {
    const now = Date.now(); if (now - (w.trk || 0) < 900) return; w.trk = now; const i = isle(w.x, w.z), u = w.k && PTS.user(w.k); if (!u) return; { const X = extra(); if (X && u.tq) X.TL.arrive(ws, w); }
    if (i && i.id !== w.isle) { w.isle = i.id; const q = Q(u); if (!q.v.includes(i.id)) { q.v.push(i.id); bump(ws, w, 'walk'); } } if ((w.wd || 0) >= 150) { const d = Math.floor(w.wd); w.wd = 0; bump(ws, w, 'dist', d); }
    // لفة المركب: قاعد، وبعيد عن الجزر، ولف أكثر من ثلاث أرباع الطريق
    if (w.a === 7 && Math.hypot(w.x, w.z) > 80) { const an = Math.atan2(w.z, w.x); if (w.ba != null) { const d = Math.atan2(Math.sin(an - w.ba), Math.cos(an - w.ba)); w.bs = (w.bs || 0) + Math.min(.4, Math.abs(d)); } w.ba = an; if (w.bs > 5) { w.bs = 0; bump(ws, w, 'boat'); } } else { w.ba = null; w.bs = 0; }
    if (w.y < 6) w.tw = 0;
    if (w.y > L.isles.find(q => q.id === 'tower').h + L.tower.top - .6 && Math.hypot(w.x - L.tower.x, w.z - L.tower.z) < 8 && !w.tw) { w.tw = 1; bump(ws, w, 'tower'); }
    if (w.a === 6 || w.a === 7) { for (const o of (Z.get('realm') || new Map()).values()) if (o !== w && (o.a === 6 || o.a === 7) && Math.hypot(o.x - w.x, o.z - w.z) < 3.4) { w.sitT = (w.sitT || 0) + 1; if (w.sitT > 5 && !w.sitD) { w.sitD = 1; bump(ws, w, 'sit'); } break; } }
    if (w.a === 4 && i && i.id === 'cafe' && Math.hypot(w.x - i.x, w.z - i.z) < 5.6) { w.dT = (w.dT || 0) + 1; if (w.dT > 3 && !w.dD) { w.dD = 1; bump(ws, w, 'dance'); } } else if (w.a !== 4) { w.dT = 0; w.dD = 0; } if (w.a !== 6 && w.a !== 7) { w.sitT = 0; w.sitD = 0; }
    if (w.a === 5) for (const o of (Z.get('realm') || new Map()).values()) if (o !== w && o.pid && Math.hypot(o.x - w.x, o.z - w.z) < 5) { const S = w.wv || (w.wv = new Set()); if (!S.has(o.pid)) { S.add(o.pid); bump(ws, w, 'wave'); break; } }
  }
  let bellT = 0;
  const find = (zone, id) => { for (const [s, r] of Z.get(zone) || []) if (r.id === id) return [s, r]; return null; };
  const blocked = (w, by) => { const u = w.k && PTS.user(w.k); return !!(u && by && (u.wb || []).includes(by)); };
  function msg(ws, w, m) {
    const now = Date.now(), u = w.k && PTS.user(w.k);
    if (m.t === 'wq') {
      if (m.op === 'view') return send(ws, { t: 'wq', k: 'view', q: view(u), bal: u ? u.bal || 0 : 0 });
      if (w.zone !== 'realm' && !['pn', 'pet', 'pc', 'pp'].includes(m.op)) return;
      if (m.op === 'go') { const i = L.isles.find(q => q.id === m.i); if (!i || i.hidden || w.act || now - (w.goT || 0) < 2500) return; const X = extra(); if (X && X.TL.locked(u, i.id)) return send(ws, { t: 'werr', x: 'الطريق له لسا مقفل، كمّل قصة المدينة' }); w.goT = now; const g = i.go || [0, PL.edge(i.id, Math.PI / 2 - PL.face(i.id)) - 5], p = PL.at(i.id, g[0] + (Math.random() - .5) * 2.4, g[1]); w.x = p[0]; w.z = p[1]; w.y = i.h; w.dirty = true; return send(ws, { t: 'wpos', x: w.x, y: w.y, z: w.z, ry: PL.face(i.id) + Math.PI }); }
      if (m.op === 'relic') { const i = m.i | 0, R = L.relics[i]; if (!R || Math.hypot(w.x - R[0], w.z - R[1]) > 3.4 || Math.abs(w.y - R[2]) > 3) return; if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' }); const q = Q(u); if (q.r.includes(i)) return; q.r.push(i); let got = RELIC; const all = q.r.length === L.relics.length; if (all) got += RELIC_ALL; pay(u, got); hit(ws, w, 'relic', 0); PTS.saveUser(w.k); return send(ws, { t: 'wq', k: 'relic', i, got, all, q: view(u), bal: u.bal }); }
      if (m.op === 'find') { const f = L.finds.find(q => q.id === m.i); if (!f || Math.hypot(w.x - f.x, w.z - f.z) > 5.5 || Math.abs(w.y - f.h) > 3) return; if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' }); const q = Q(u); if (q.f.includes(f.id)) return; q.f.push(f.id); pay(u, FIND); send(ws, { t: 'wq', k: 'find', i: f.id, n: f.n, got: FIND, q: view(u), bal: u.bal }); return hit(ws, w, 'find'); }
      if (m.op === 'bell') { const f = L.finds[0]; if (Math.hypot(w.x - f.x, w.z - f.z) > 5 || now - bellT < 3500) return; bellT = now; return cast('realm', { t: 'wfx', k: 'bell' }); }
      if (m.op === 'wish') { const f = L.finds.find(q => q.id === 'wish'); if (Math.hypot(w.x - f.x, w.z - f.z) > 6 || now - (w.lnT || 0) < 15000) return send(ws, { t: 'werr', x: 'خذ نفس، والفانوس الجاي بعد شوي' }); w.lnT = now; cast('realm', { t: 'wfx', k: 'wish', x: f.x + (Math.random() - .5) * 2, z: f.z + 1 + Math.random(), y: f.h + 1.2, s: Math.random() }); return hit(ws, w, 'wish'); }
      if (m.op === 'pet' && m.id != null && +m.id !== w.id) { const f = find(w.zone, +m.id); if (!f || now - (w.ptT || 0) < 1500 || !(f[1].look && f[1].look.pet) || Math.hypot(f[1].x - w.x, f[1].z - w.z) > 9 || blocked(f[1], w.pid)) return; w.ptT = now; return cast(w.zone, { t: 'wfx', k: 'pet', id: f[1].id }); }
      if (m.op === 'pet' || m.op === 'pc' || m.op === 'pp') { if (now - (w.ptT || 0) < 1500 || !(w.look && w.look.pet)) return; w.ptT = now; return cast(w.zone, { t: 'wfx', k: m.op, id: w.id }); }
      if (m.op === 'pn') { if (!u || now - (w.pnT || 0) < 3000) return; const k = +m.p | 0; if (!IM['pet:' + k] || !owns(u, 'pet:' + k)) return; w.pnT = now; let x = String(m.n || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); if (x && chat) { const c = chat(w, x); if (c.err || c.x !== x) return send(ws, { t: 'werr', x: 'جرّب اسم ثاني' }); } u.pn = u.pn || {}; if (x) u.pn[k] = x; else delete u.pn[k]; PTS.saveUser(w.k); w.pn = u.pn[w.look.pet] || null; cast(w.zone, { t: 'wfx', k: 'pn', id: w.id, n: w.pn }); return send(ws, { t: 'wq', k: 'pn', pn: u.pn }); }
      // رفيقك الأول من راشد: قطة أو خروف، مرة وحدة للحساب، وللي ما عنده أي رفيق
      if (m.op === 'first') { const k = +m.p | 0, no = x => send(ws, { t: 'wq', k: 'first', err: x }); if (!PETNAME[k] || ![1, 4].includes(k) || now - (w.fpT || 0) < 800) return; w.fpT = now; if (!u) return no('العب جولة وحدة أول، ورفيقك محجوز لك'); if (PTS.live && !PTS.live()) return no('الحفظ واقف الحين، جرّب بعد شوي'); if (u.fp || (u.pets || []).length || (u.wi || []).some(i => i.startsWith('pet:'))) return no('عندك رفيق من قبل'); u.fp = 1; (u.pets = u.pets || []).push(PETNAME[k]); PTS.saveUser(w.k); const ok = () => send(ws, { t: 'wq', k: 'first', p: k }); return void (PTS.hold ? PTS.hold(w.k, ok) : ok()); }
      if (m.op === 'td') { const k = String(m.k || ''), T = today(), p = T.seek[k]; if (!Object.prototype.hasOwnProperty.call(TDAY.SEEK, k) || Math.hypot(w.x - p[0], w.z - p[1]) > 3.2 || Math.abs(w.y - p[2]) > 3) return; if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' }); return void done(ws, w, k, 'seek'); }
      if (m.op === 'rid') { const i = isle(w.x, w.z); if (!i || i.id !== 'hakaya') return; if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان تنحفظ لك' }); const q = Q(u), R = TDAY.RID[today().rid]; if (q.rt || (q.td || []).includes('hakaya')) return; q.rt = 1; if ((m.v | 0) === R[2]) { q.rt = 2; done(ws, w, 'hakaya', 'riddle'); } else PTS.saveUser(w.k); return send(ws, { t: 'wq', k: 'rid', ok: q.rt === 2, a: R[2], q: view(u) }); }
      if (m.op === 'lamp') { const i = m.i | 0, P = L.order[i]; if (!P || now - (w.lpT || 0) < 250 || Math.hypot(w.x - P[0], w.z - P[1]) > 3.2) return; w.lpT = now; w.seq = w.seq || []; if (w.seq.includes(i)) return; const right = PUZ[w.seq.length] === i; if (!right) { w.seq = []; return send(ws, { t: 'wq', k: 'lamp', bad: 1, seq: [] }); } w.seq.push(i); const done = w.seq.length === PUZ.length; let got = 0; if (done && u) { const q = Q(u); if (!q.pz) { q.pz = 1; got = ORDER_WIN; pay(u, got); PTS.saveUser(w.k); } } send(ws, { t: 'wq', k: 'lamp', seq: w.seq, done, got, bal: u ? u.bal || 0 : 0 }); if (done) { w.seq = []; bump(ws, w, 'puzzle'); } return; }
      return;
    }
    if (m.t === 'wgate') { // البوابة: غرفة حقيقية من نظام الغرف، ودعوات لازم يقبلها الثاني
      if (w.zone !== 'realm' || !mkRoom || now - (w.port || 0) < 4000) return; if (Math.hypot(w.x - L.gate.x, w.z - L.gate.z) > 16) return; w.port = now;
      const g = String(m.g || '').slice(0, 20), code = mkRoom(g); if (!code) return send(ws, { t: 'werr', x: 'ما لقينا اللعبة' }); send(ws, { t: 'wpgo', code, g, host: 1 }); hit(ws, w, 'gate');
      const ids = [...new Set((Array.isArray(m.inv) ? m.inv : []).map(Number))].slice(0, 15); setTimeout(() => ids.forEach(id => { const f = find('realm', id); if (f && f[0] !== ws && !blocked(f[1], w.pid)) send(f[0], { t: 'winv', code, g, by: w.n, pid: w.pid }); }), 900); return;
    }
    if (m.t === 'wtour') { const f = find(w.zone, +m.id); if (!f || !w.pid || now - (w.trT || 0) < 5000 || blocked(f[1], w.pid)) return; w.trT = now; send(f[0], { t: 'winv', home: w.pid, by: w.n, pid: w.pid }); return send(ws, { t: 'werr', x: 'وصلته الدعوة' }); }
    if (m.t === 'wsync') { const f = find(w.zone, +m.id); if (f && now - (w.syT || 0) > 800) { w.syT = now; send(ws, { t: 'wsync', id: +m.id, a: f[1].a }); } return; }
    if (m.t === 'wblk') { if (!u || !m.pid) return; const p = String(m.pid).slice(0, 14), L2 = u.wb || (u.wb = []), i = L2.indexOf(p); if (i > -1) L2.splice(i, 1); else if (p !== w.pid) { L2.push(p); if (L2.length > 200) L2.shift(); } PTS.saveUser(w.k); return send(ws, { t: 'wblk', list: L2 }); }
    if (m.t === 'wrep') { const f = find(w.zone, +m.id); if (!f || now - (w.rpT || 0) < 15000 || !report) return; w.rpT = now; report(w, f[1], String(m.why || '').slice(0, 80)); return send(ws, { t: 'werr', x: 'وصل بلاغك للتيم' }); }
  }
  // اللي قاعد أو يرقص ما يرسل حركة جديدة، فنتشيك عليه كل ثانية
  const iv = setInterval(() => { for (const [s, w] of Z.get('realm') || []) { if (w.a >= 4 && w.a <= 7) track(s, w); else { const X = extra(), u = X && w.k && PTS.user(w.k); if (u && u.tq) X.TL.arrive(s, w); } } }, 1000); if (iv.unref) iv.unref();
  const mine = u => ({ own: u ? ITEMS.filter(i => owns(u, i.id)).map(i => i.id) : ITEMS.filter(i => !i.p).map(i => i.id), blk: u ? u.wb || [] : [], pn: u ? u.pn || {} : {} });
  const canVisit = async (h, owner, k, pid) => { if (!h || !h.pv || pid === owner) return true; if (h.pv === 2) return false; const ok = PTS.byPid(owner); const S = ok && friendsOf ? await friendsOf(ok).catch(() => null) : null; return !!(S && [...S].includes(pid)); };
  return { code, L, ITEMS, IM, owns, shop, view, spawn, move, track, msg, mine, canVisit, bump, did, today, blocked, isle, questsOf, weekOf, week, PUZ, ACH };
};
module.exports.ITEMS = ITEMS;
module.exports.OLDP = () => process.env.OLD_PETS === '1'; // يرجّع مجسمات الرفقاء القديمة لو احتجنا، بدون أي تعديل بالبيانات
module.exports.OLD = () => process.env.OLD_ROSTER === '1'; // يرجّع الشخصيات القديمة لو احتجنا، بدون أي تعديل بالبيانات
