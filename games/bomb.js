// القنبلة: معك مقطع حرفين، اكتب كلمة فيها المقطع قبل لا تنفجر القنبلة بيدك.
// القاموس (bomb-words.txt.gz) من قائمة تكرار كلمات عربية (FrequencyWords، ترجمات أفلام)، وينحمّل أول ما تبدأ لعبة.
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const TASH = /[ً-ْـٰ]/g;
const n1 = w => String(w || '').replace(TASH, '').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, '');
const n2 = w => n1(w).replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const ARW = /^[ء-غف-ي]+$/;
const BONUS = [...'ابتجحدرسشعفقكلمنهويص']; // حروف المكافأة: تكمّلها كلها تاخذ قلب
let DICT = null, SYL = null, BOTW = null;
function load() {
  if (DICT) return;
  DICT = new Set(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'bomb-words.txt.gz'))).toString('utf8').split('\n'));
  SYL = JSON.parse(fs.readFileSync(path.join(__dirname, 'bomb-syl.json'), 'utf8'));
  for (const k of ['easy', 'mid', 'hard']) SYL[k] = SYL[k].filter(s => s !== 'ال' && s !== 'لل');
  const BAD = /(مثلي|ذبح|قتل|جنس|عاهر|سافل|حقير|لعن|كلب|حمار|غبي|اغتصا|خمر|نيك|زب|طيز|شرموط|قحب)/;
  BOTW = SYL.common.slice(0, 9000).filter(w => !BAD.test(w));
  delete SYL.common;
  EXTRA.split(/\s+/).forEach(w => w && DICT.add(n2(w)));
  for (const c of Object.values(CATS)) { c.set = new Set(c.w.split(/\s+/).filter(Boolean).map(n2)); c.list = c.w.split(/\s+/).filter(Boolean); }
}
const ADDF = path.join(process.env.STORE_DIR || path.join(__dirname, '..', 'data'), 'bomb-added.txt');
// وضع الفئات
const CATS = {
  animal: { t: 'حيوان', w: 'اسد نمر فهد ذئب ثعلب دب فيل زرافة حمار حصان جمل ناقة بقرة ثور خروف ماعز غزال وعل ارنب قنفذ سنجاب فار جرذ قط قطو بسة كلب قرد غوريلا شمبانزي كنغر باندا كوالا تمساح سلحفاة ثعبان حية افعى سحلية ضب ورل حرباء ضفدع سمكة قرش حوت دلفين اخطبوط قنديل سلطعون جمبري روبيان نسر صقر شاهين بومة غراب حمامة عصفور ببغاء طاووس نعامة بطريق دجاجة ديك بطة اوزة فلامنقو نحلة نملة فراشة ذبابة بعوضة عنكبوت عقرب دودة جرادة خنفساء صرصور حلزون ضبع نيص فقمة فرس جاموس وحيد يمامة هدهد كناري هامور كنعد زبيدي قطة نمس ظبي مها', },
  country: { t: 'دولة', w: 'السعودية الكويت قطر البحرين الامارات عمان اليمن العراق سوريا لبنان الاردن فلسطين مصر السودان ليبيا تونس الجزائر المغرب موريتانيا الصومال جيبوتي تركيا ايران باكستان افغانستان الهند الصين اليابان كوريا تايلند ماليزيا اندونيسيا الفلبين فيتنام سنغافورة روسيا اوكرانيا المانيا فرنسا ايطاليا اسبانيا البرتغال بريطانيا ايرلندا هولندا بلجيكا سويسرا النمسا السويد النرويج الدنمارك فنلندا بولندا اليونان امريكا كندا المكسيك البرازيل الارجنتين تشيلي كولومبيا البيرو فنزويلا كوبا استراليا نيوزيلندا نيجيريا اثيوبيا كينيا غانا السنغال الكاميرون تنزانيا اوغندا جنوب بنغلاديش نيبال كازاخستان اوزبكستان اذربيجان جورجيا ارمينيا كرواتيا صربيا رومانيا المجر التشيك ايسلندا مالطا قبرص', },
  food: { t: 'أكلة', w: 'كبسة مندي مظبي مضغوط جريش قرصان مرقوق مطازيز هريس عصيدة لقيمات معصوب مطبق سمبوسة شاورما فلافل كنافة بسبوسة برجر بيتزا باستا مكرونة سباقيتي لازانيا سلطة شوربة حمص فول متبل تبولة فتوش كبة ورق محشي ملوخية بامية مسقعة كشري فتة منسف مقلوبة برياني مجبوس صالونة مرق رز خبز تميس صامولي كرواسون فطيرة دونات كيك تشيزكيك بودينج ايسكريم شوكولاتة بسكويت تمر عسل جبن زيتون بيض شكشوكة فطور سوشي نودلز رامن تاكو بوريتو ستيك دجاج سمك روبيان كباب كفتة شيش تكا مشاوي اوصال كرك شاي قهوة عصير حليب زبادي لبنة مهلبية قطايف بقلاوة معمول غريبة', },
  job: { t: 'مهنة', w: 'طبيب دكتور ممرض صيدلي مهندس معلم مدرس استاذ محامي قاضي شرطي جندي طيار مضيف سائق كابتن نجار حداد سباك كهربائي ميكانيكي خباز طباخ شيف حلاق خياط مزارع فلاح صياد راعي تاجر بائع محاسب مبرمج مصمم مصور صحفي مذيع ممثل مغني رسام كاتب شاعر مترجم مدير موظف سكرتير حارس عامل بناء رجل اطفاء مسعف جراح بيطري فني مدرب لاعب حكم رائد قبطان بحار غواص منظف فراش مندوب', },
  thing: { t: 'شي بالبيت', w: 'كنب كنبة كرسي طاولة سرير مخدة لحاف بطانية دولاب كبت درج مرايه مراية ستارة سجادة زولية تلفزيون شاشة ثلاجة غسالة نشافة مكيف مروحة فرن مايكرويف دافور خلاط محمصة غلاية ابريق ترمس صحن ملعقة شوكة سكين كوب كاسة قدر مقلاة صينية مكنسة ممسحة سطل لمبة ابجورة ساعة جوال شاحن لابتوب راوتر ريموت مفتاح قفل باب شباك مغسلة دش منشفة صابون شامبو معجون فرشاة مشط مقص مخدات مبخرة دلة', },
  color: { t: 'لون', w: 'احمر ازرق اصفر اخضر اسود ابيض بني رمادي برتقالي بنفسجي وردي زهري سماوي كحلي عنابي بيج ذهبي فضي نحاسي تركوازي فيروزي زيتي خمري ليلكي موف فوشي كريمي عاجي قرمزي لبني فستقي', },
};
// كلمات خليجية وسعودية يومية ما تطلع كثير بالترجمات
const EXTRA = `دلة دله فنجال فناجيل بيالة استكانة كبسة مندي مظبي مضغوط جريش قرصان مرقوق مطازيز سليق هريس عصيدة لقيمات بلاليط خبيصة معصوب مطبق سمبوسة شاورما فلافل كنافة بسبوسة قهوة شاهي حليب لبن روب زبادي تمر رطب خلاص سكري برحي نخل نخلة عسيب خوص سعف مزرعة استراحة شبة مجلس ديوانية مشب كشتة كشته طلعة مخيم بر دبة جيب هايلكس كامري شاص وانيت دباب دباب سيكل بلوت كوت صن حكم سرا مشروع بلوتيه كيرم دومينو بلايستيشن سوني فيفا قيمر قيمنق ستريم ديسكورد سناب تيك تويتر واتساب جوال جوالات شاحن سماعة سماعات لابتوب تابلت راوتر نت شريحة باقة رصيد شماغ غترة عقال بشت ثوب ثياب دقلة كندورة عباية عبايات نقاب طرحة شيلة جلابية نعال زبيرية شبشب كوت جاكيت هودي بنطلون اسوارة خاتم دبلة مسباح سبحة بخور عود دهن معمول مبخرة مرش طيب ريحة سالفة سوالف علوم هرجة سواليف يبه يمه يبا يما خوي خويي اخوي ربع ربعي شلة شله عيال عيالي بزر بزارين ياهل يهال جدة جدتي جدي عمي خالي ولد بنت حرمة رجال شايب عجوز عيد عيدية عساكم حياك هلا مرحبا مسا صباح يعطيك العافية الله ابشر ابشري تامر سم لبيه هلا والله وش ايش شلون كيف ليش ليه وين متى منو مين كم ابي ابغى ابغا ودي ابيه ابغاه ابغاها ودك تبي تبغى يبي يبغى نبي نبغى زين زينة حلو حلوة كشخة كشخه مزيون مزيونة خايس خايسة طفش طفشان زهق زهقان مليت مستانس وناسة فلة فلة ضحك هههه سحبة سحب طنش طنشني هبال هبل خبل خبلة دلوع دلوعة سنافي سنافة نشبة نشبه هوشة هوشه زعلان زعلانة مطنوخ شطور شاطر فاهي داشر ملقوف لقافة نحيس فلوس بيزات هلل ريال ريالات جيب سياكل ثلاجة غسالة مكيف مكيفات مروحة دافور فرن صحن صحون ملاعق ملعقة سكين سكاكين قدر قدور ابريق ترمس طاسة طوسة كاسة كاسات كوب اكواب صينية سفرة زولية زوالي موكيت كنب كنبة مرتبة مخدة لحاف بطانية دولاب كبت درج دروج ستارة ستاير باب بيبان شباك دريشة دراريش سطح حوش مقلط مطبخ حمام دورة مويه موية ماي مي ثلج دفا برد حر غبار عجاج سموم مطر مطرة سيل سيول وادي شعيب نفود طعس رمل كثبان جبل جبال ضلع ضلوع حزم صحراء بحر شاطي سيف خور جون قارب طراد لنش هوري صقر صقور شاهين حر حرار طير طيور حمام حمامة قطو قطوة قطاوة بسة بسه كلب كلاب جمل ابل ناقة حاشي قعود هجن مطية خروف خرفان طلي طليان نعجة تيس غنم ماعز معزى بقرة ثور حصان خيل فرس مهرة دجاج دياية ديك بيض بيضة سمك هامور كنعد شعري صافي بياح زبيدي روبيان قبقب`;
// كلمة صحيحة؟ موجودة بالقاموس، أو بعد ما نشيل سابقة/لاحقة شائعة
const PRE = ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك', 'س'];
const SUF = ['هما', 'كما', 'ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ات', 'ون', 'ين', 'ان', 'ه', 'ي', 'ك'];
function valid(w) {
  const k = n2(w); if (DICT.has(k)) return true;
  const cands = [k];
  for (const p of PRE) if (k.startsWith(p) && k.length - p.length >= 2) cands.push(k.slice(p.length));
  for (const c of cands.slice()) for (const s of SUF) if (c.endsWith(s) && c.length - s.length >= 3) cands.push(c.slice(0, -s.length));
  return cands.some(c => c.length >= 2 && DICT.has(c));
}
const rnd = n => Math.random() * n | 0;
const SCALE = +process.env.BOMB_SCALE || 1;
const POW = ['freeze', 'back', 'hard'];
module.exports = H => {
  const byId = (r, id) => r.players.find(p => p.id === id);
  const alive = g => g.order.filter(id => g.P[id] && g.P[id].lives > 0);
  const holds = (g, id, not) => g.B.some(b => b !== not && b.turn === id);
  function later(r, ms, fn) { const g = r.g; const t = setTimeout(() => { if (!H.alive(r) || r.g !== g || r.phase !== 'play') return; fn(); H.push(r); }, ms); g.bt.push(t); }
  function newSyl(g, b, hard) {
    if (g.mode === 'cat') { const ks = Object.keys(CATS); let c; do c = ks[rnd(ks.length)]; while (c === b.cat && ks.length > 1); b.cat = c; b.syl = CATS[c].t; b.gold = false; b.sylN = ++g.sylN; return; }
    const d = hard ? 'hard' : g.diff;
    const pool = SYL[d === 'hard' ? 'hard' : d === 'easy' ? 'easy' : 'mid'].concat(d === 'hard' ? SYL.mid : d === 'easy' ? [] : SYL.easy.slice(0, 20));
    let s; do s = pool[rnd(pool.length)]; while (g.B.some(x => x.syl === s) && pool.length > 2);
    b.syl = s; b.cat = null; b.gold = !hard && rnd(100) < 8; b.sylN = ++g.sylN;
  }
  function arm(r, b) { // فتيل جديد، ما يدري أحد متى
    const g = r.g; b.armAt = Date.now();
    const f = g.mode === 'speed' ? Math.max(.3, 1 - g.booms * .1) : 1;
    b.fuse = b.armAt + (12000 + rnd(16000)) * f * SCALE;
    tick(r, b);
  }
  function tick(r, b) {
    const g = r.g; clearTimeout(b.ft); clearTimeout(b.dt);
    const ms = Math.max(0, b.fuse - Date.now());
    b.ft = setTimeout(() => { if (!H.alive(r) || r.g !== g || r.phase !== 'play') return; boom(r, b); H.push(r); }, ms);
    b.dz = ms <= 3000;
    if (!b.dz) b.dt = setTimeout(() => { if (!H.alive(r) || r.g !== g || r.phase !== 'play') return; b.dz = true; H.push(r); }, ms - 3000);
  }
  function giveTo(r, b, id) {
    const g = r.g; b.prev = b.turn; b.turn = id; b.typed = ''; b.turnAt = Date.now();
    if (b.fuse - Date.now() < 4000 * SCALE) { b.fuse = Date.now() + 4000 * SCALE; tick(r, b); }
    botMove(r, b);
  }
  function nextId(g, from, b) {
    const a = alive(g); if (!a.length) return null;
    const i = g.order.indexOf(from), team = g.mode === 'team' && g.P[from] ? g.P[from].tm : null;
    const ok = id => g.P[id].lives > 0 && !holds(g, id, b) && id !== from;
    if (team !== null) for (let k = 1; k <= g.order.length; k++) { const id = g.order[(i + k) % g.order.length]; if (ok(id) && g.P[id].tm !== team) return id; }
    for (let k = 1; k <= g.order.length; k++) { const id = g.order[(i + k) % g.order.length]; if (ok(id)) return id; }
    return a.find(id => !holds(g, id, b)) || null;
  }
  function winner(r) { // يرجع الفائز (لاعب أو فريق) لو خلصت
    const g = r.g, a = alive(g);
    if (g.mode === 'team') { const ts = new Set(a.map(id => g.P[id].tm)); if (ts.size <= 1) return { team: a.length ? g.P[a[0]].tm : null }; return null; }
    return a.length <= 1 ? { id: a[0] } : null;
  }
  function boom(r, b) {
    const g = r.g, P = g.P[b.turn]; if (!P) return;
    P.lives--; P.booms = (P.booms || 0) + 1; g.booms++;
    g.ev = { k: 'boom', id: b.turn, n: g.booms + g.okN * 1000, syl: b.syl, bi: g.B.indexOf(b), sk: b.turn };
    H.log(r, `💥 انفجرت بيد ${(byId(r, b.turn) || {}).name || '؟'}`);
    const w = winner(r); if (w) return end(r, w);
    if (g.B.length > 1 && alive(g).length <= 3) { const o = g.B.find(x => x !== b) ; clearTimeout(b.ft); clearTimeout(b.dt); g.B = [o]; return; }
    newSyl(g, b); arm(r, b);
    giveTo(r, b, nextId(g, b.turn, b));
  }
  function end(r, w) {
    const g = r.g; g.B.forEach(b => { clearTimeout(b.ft); clearTimeout(b.dt); }); g.bt.forEach(clearTimeout); g.sub = 'end';
    r.phase = 'over';
    // إحصائيات وألقاب
    const st = g.order.map(id => ({ id, w: g.P[id].words, best: g.P[id].best, fast: g.P[id].fast || 0, bm: g.P[id].booms || 0 }));
    const T = {}; const top = (f, ok) => { const c = st.filter(ok).sort(f)[0]; return c && c.id; };
    const sv = top((a, b) => b.w - a.w, x => x.w > 0), sn = top((a, b) => a.fast - b.fast, x => x.fast > 0), un = top((a, b) => b.bm - a.bm, x => x.bm > 1);
    if (sv) T[sv] = 'الناجي'; if (sn && !T[sn]) T[sn] = 'القنّاص'; if (un && !T[un]) T[un] = 'المنحوس';
    g.stats = st; g.titles = T; r.bTitles = T;
    if (w.team != null) { const ws = g.order.filter(id => g.P[id].tm === w.team).map(id => byId(r, id)).filter(Boolean); r.winner = 'فريق ' + ['أ', 'ب'][w.team]; r.winTeam = w.team; if (ws.length) H.win(r, ws); }
    else { const p = w.id && byId(r, w.id); r.winner = p ? p.name : 'انتهت اللعبة'; r.winTeam = null; if (p) H.win(r, [p]); }
    H.setTimer(r, 0, null);
  }
  function word(r, p, v) {
    const g = r.g, b = g.B.find(x => x.turn === p.id); if (!b || g.sub !== 'play') return;
    const raw = String(v || '').trim().slice(0, 24), w = n1(raw);
    const bad = (why, dict) => { b.typed = raw; if (dict) g.objOk[p.id] = raw; H.cast(r, { t: 'gnet', g: 'bomb', k: 'bad', id: p.id, v: raw, why, dict: !!dict }); return 'quiet'; };
    if (!w || !ARW.test(w)) return bad('حروف عربية بس');
    if (w.length < (g.mode === 'cat' ? 2 : 3)) return bad('قصيرة');
    const k = n2(w);
    if (g.mode === 'cat') {
      const c = CATS[b.cat], kk = k.replace(/^ال/, '');
      if (!c.set.has(k) && !c.set.has(kk) && !c.set.has('ال' + k) && !g.extra.has(k)) return bad(`ما هي ${c.t} أعرفها`, true);
    } else {
      if (!w.includes(b.syl)) return bad(`ما فيها «${b.syl}»`);
      if (!valid(w) && !g.extra.has(k)) return bad('ما عرفتها', true);
    }
    if (g.used.has(k)) return bad('انكتبت قبل!');
    g.used.add(k);
    const P = g.P[p.id]; P.words++;
    const ms = Date.now() - b.turnAt; if (!P.fast || ms < P.fast) P.fast = ms;
    if (w.length > (P.best || '').length) P.best = w;
    let bonus = false, gold = false, pw = null;
    if (g.mode !== 'cat') { for (const ch of new Set(w)) if (BONUS.includes(ch) && !P.let.includes(ch)) P.let.push(ch); if (P.let.length >= BONUS.length) { P.let = []; if (P.lives < g.maxL) { P.lives++; bonus = true; } } }
    if (b.gold) { gold = true; if (P.lives < g.maxL) P.lives++; else if (!P.pw) P.pw = POW[rnd(3)]; }
    P.ch = (P.ch || 0) + 1; if (P.ch >= 3 && !P.pw) { P.ch = 0; P.pw = pw = POW[rnd(3)]; }
    g.ev = { k: 'ok', id: p.id, w: raw, n: ++g.okN + g.booms * 1000, bonus, gold, pw, bi: g.B.indexOf(b) };
    if (g.last.length > 6) g.last.shift(); g.last.push({ id: p.id, w: raw });
    newSyl(g, b, b.hardNext); b.hardNext = false;
    giveTo(r, b, nextId(g, p.id, b));
  }
  function power(r, p) {
    const g = r.g, P = g.P[p.id], b = g.B.find(x => x.turn === p.id); if (!P || !P.pw || !b || g.sub !== 'play') return 'quiet';
    const k = P.pw;
    if (k === 'back' && !(b.prev && g.P[b.prev] && g.P[b.prev].lives > 0 && !holds(g, b.prev, b) && b.prev !== p.id)) return 'quiet';
    P.pw = null;
    if (k === 'freeze') { b.fuse += 3000 * SCALE; b.frz = Date.now() + 3000; tick(r, b); }
    else if (k === 'back') { const to = b.prev; newSyl(g, b); giveTo(r, b, to); }
    else if (k === 'hard') b.hardNext = true;
    g.ev = { k: 'pow', id: p.id, pw: k, n: ++g.okN + g.booms * 1000, bi: g.B.indexOf(b) };
  }
  function botMove(r, b) {
    const g = r.g, bt = byId(r, b.turn); if (!bt || !bt.bot || g.sub !== 'play') return;
    const turn = b.turnAt;
    const opts = g.mode === 'cat' ? CATS[b.cat].list.filter(w => !g.used.has(n2(w))) : BOTW.filter(w => w.includes(b.syl) && !g.used.has(n2(w)));
    const fail = !opts.length || Math.random() < .12;
    const w = fail ? null : opts[rnd(Math.min(opts.length, 60))];
    const think = (1200 + rnd(2600)) * SCALE;
    if (w) [...w].forEach((_, i) => later(r, think + i * 140 * SCALE, () => { if (b.turnAt === turn) H.cast(r, { t: 'gnet', g: 'bomb', k: 'type', id: bt.id, v: w.slice(0, i + 1) }); }));
    later(r, think + (w ? w.length * 140 + 300 : 0) * SCALE, () => { if (b.turnAt !== turn || !g.B.includes(b)) return; if (w) word(r, bt, w); });
  }
  const mkB = () => ({ turn: null, prev: null, syl: '', cat: null, sylN: 0, typed: '', turnAt: 0, fuse: 0, armAt: 0, ft: null, dt: null, dz: false, gold: false, frz: 0, hardNext: false });
  return {
    min: 2, max: 42,
    hint(g) { load(); const b = g && g.B && g.B[0]; if (!b || !b.syl) return []; if (g.mode === 'cat') return CATS[b.cat].list.filter(w => !g.used.has(n2(w))).slice(0, 8); return BOTW.filter(w => w.includes(b.syl) && !g.used.has(w)).slice(0, 8); },
    start(r) {
      load();
      const order = H.shuffle(r.players.map(p => p.id)), lives = [2, 3, 4].includes(r.opts.blives) ? r.opts.blives : 3;
      const mode = ['syl', 'cat', 'speed', 'team', 'double'].includes(r.opts.bmode) ? r.opts.bmode : 'syl';
      const P = {}; order.forEach((id, i) => { P[id] = { lives, words: 0, let: [], best: '', tm: i % 2, ch: 0, pw: null, booms: 0, fast: 0 }; });
      const B = [mkB()]; if (mode === 'double' && order.length >= 4) B.push(mkB());
      r.g = { order, P, maxL: lives, mode, diff: ['easy', 'mid', 'hard'].includes(r.opts.bdiff) ? r.opts.bdiff : 'mid', sub: 'intro', B, sylN: 0, used: new Set(), bt: [], booms: 0, okN: 0, ev: null, last: [], objOk: {}, extra: new Set(), titles0: r.bTitles || {} };
      r.winner = null; r.winTeam = null; r.phase = 'play';
      H.log(r, mode === 'cat' ? 'اكتب كلمة من الفئة قبل لا تنفجر!' : 'اكتب كلمة فيها المقطع قبل لا تنفجر!');
      H.setTimer(r, 3500 * SCALE, () => { const g = r.g; g.sub = 'play'; g.B.forEach((b, i) => { newSyl(g, b); arm(r, b); giveTo(r, b, i ? nextId(g, g.order[0], b) : g.order[0]); }); H.setTimer(r, 0, null); });
    },
    act(r, p, m) {
      const g = r.g; if (!g) return;
      if (m.t === 'bacc') { // الهوست يقبل الاعتراض
        if (r.host !== p.id || !g.obj || g.obj.v !== m.v) return 'quiet';
        const w = n1(g.obj.v); if (!w || !ARW.test(w)) return 'quiet';
        g.extra.add(n2(w)); try { fs.mkdirSync(path.dirname(ADDF), { recursive: true }); fs.appendFileSync(ADDF, w + '\n'); } catch {} // للمراجعة، ما تنضاف للقاموس العام
        H.cast(r, { t: 'gnet', g: 'bomb', k: 'acc', id: g.obj.id, v: g.obj.v }); g.obj = null; return 'quiet';
      }
      if (r.phase !== 'play') return;
      if (m.t === 'btype') {
        const b = g.B.find(x => x.turn === p.id);
        if (!b || g.sub !== 'play' || !H.rate(p, 'bt', 60)) return 'quiet';
        b.typed = String(m.v || '').slice(0, 24);
        H.cast(r, { t: 'gnet', g: 'bomb', k: 'type', id: p.id, v: b.typed }, p);
        return 'quiet';
      }
      if (m.t === 'bword') { if (!H.rate(p, 'bw', 150)) return 'quiet'; return word(r, p, m.v); }
      if (m.t === 'bpow') { if (!H.rate(p, 'bp', 400)) return 'quiet'; return power(r, p); }
      if (m.t === 'bobj') { // اعتراض: الكلمة صح والقاموس ما عرفها
        if (!H.rate(p, 'bo', 3000) || g.objOk[p.id] !== m.v) return 'quiet';
        const b = g.B.find(x => x.turn === p.id) || g.B[0];
        delete g.objOk[p.id]; g.obj = { id: p.id, v: m.v, cat: b.cat };
        H.cast(r, { t: 'gnet', g: 'bomb', k: 'obj', id: p.id, v: m.v }); return 'quiet';
      }
    },
    view(r, p) {
      const g = r.g; if (!g) return null;
      const now = Date.now(), b0 = g.B[0];
      const bv = b => ({ turn: b.turn, syl: b.syl, sylN: b.sylN, typed: b.typed, dz: b.dz, gold: b.gold, frz: b.frz > now ? b.frz - now : 0, cat: !!b.cat, heat: b.armAt ? Math.min(1, (now - b.armAt) / (28000 * SCALE)) : 0 });
      const P = {}; for (const id of g.order) { const x = g.P[id]; P[id] = { lives: x.lives, words: x.words, let: x.let, best: x.best, tm: x.tm, pw: id === p.id ? x.pw : (x.pw ? 1 : null), ch: x.ch }; }
      return {
        sub: g.sub, order: g.order, P, syl: b0.syl, sylN: b0.sylN, turn: b0.turn, typed: b0.typed, ev: g.ev, maxL: g.maxL, bonus: BONUS, last: g.last, diff: g.diff, mode: g.mode,
        B: g.B.map(bv), heat: bv(b0).heat, stats: g.stats || null, titles: g.titles || g.titles0, obj: g.obj ? { id: g.obj.id, v: g.obj.v } : null
      };
    },
    leave(r, p) {
      const g = r.g; if (!g || r.phase !== 'play') return;
      if (g.P[p.id]) g.P[p.id].lives = 0;
      const w = winner(r); if (w) return end(r, w);
      g.B.forEach(b => { if (b.turn === p.id && g.sub === 'play') { newSyl(g, b); giveTo(r, b, nextId(g, p.id, b)); } });
    },
    _valid: w => { load(); return valid(w); }, _n1: n1, _cats: () => { load(); return CATS; }
  };
};
