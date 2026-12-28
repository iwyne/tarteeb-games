// ===== عالم ترتيب: ساحة ثري دي يمشي فيها الكل بشخصياتهم + بيت لكل لاعب يزيّنه =====
// مو غرفة لعب: رسائل w* على نفس الويب سوكت. كل «منطقة» (الساحة plaza أو بيت h:<pid>) لها لاعبينها، والتيك ١٠ بالثانية يرسل المواقع لأهل المنطقة بس.
// الشكل (look) نفس public/wavatar.js (cleanAv). البيت: أغراض {f,x,z,r} محفوظة بـ store (home:<pid>).
const crypto = require('crypto');

// الشكل (نفس public/wavatar.js): الحدود، واللي يحتاج غرض من الباس
const AVLIM = { he: 11, of: 6, fc: 6, id: 7, tc: 8, lp: 5, bk: 10, hl: 8, tr: 5, ht: 3, bw: 3, pet: 11, pa: 8, g: 2, sk: 8, ey: 3, ec: 6, br: 3, mo: 3, hr: 11, hc: 10, bd: 5, ok: 16, oc: 20, o2: 15, lw: 6, sh: 10, sc: 11, hd: 14, hdc: 14, gl: 3, bg: 2, bgc: 14 };
const AVDEF = { he: 0, of: 0, fc: 0, id: 0, tc: 0, lp: 0, bk: 0, hl: 0, tr: 0, ht: 1, bw: 1, pet: 0, pa: 0, g: 0, sk: 3, ey: 0, ec: 0, br: 0, mo: 0, hr: 0, hc: 0, bd: 0, ok: 0, oc: 0, o2: 0, lw: 0, sh: 0, sc: 0, hd: 1, hdc: 0, gl: 0, bg: 0, bgc: 0 };
// الحيوانات الأليفة: تنشرى بالرصيد (u.pets)
const PETS = { 1: ['pet:cat', 250], 2: ['pet:falcon', 600], 3: ['pet:gazelle', 400], 4: ['pet:sheep', 250] };
const SOUQ_N = 24, SOUQ_PRICE = 800; // دكاكين سوق المدينة (نفس public/wcity.js)
const AVNEED = { 'ok:1': 'av:bisht', 'hd:5': 'av:crown', 'hd:0': 'av:shmagh-red', 'gl:2': 'av:shades', 'ok:8': 'av:officer', 'hd:8': 'av:officer', 'ok:9': 'av:tm-bisht', 'hd:9': 'av:tm-crown', 'hd:10': 'av:helmet' };
// الشكل القديم (قبل شخصيات بليندر) يتحوّل للجديد، نفس migrate بـ public/wavatar.js
// كل شكل قديم له بطل: نفس public/wavatar.js (heroOf). القطع القديمة تبقى محفوظة جنبه وما تنمسح
const heroOf = l => l.he || (l.g ? (l.ok === 3 || l.ok === 11 || l.hd === 2 ? 2 : [4, 5, 7, 14].includes(l.ok) ? 5 : 1) : (l.ok === 15 || l.ok === 8 || l.hd === 13 ? 6 : l.ok < 3 || l.ok === 9 || l.ok === 13 ? 4 : 3));
function avMigrate(l) {
  if (l.v === 2 || !Object.keys(l).length) return l;
  const m = (a, v) => a[+v] != null ? a[+v] : undefined;
  return { g: l.g, sk: m([0, 2, 3, 4, 6, 7], l.sk), ey: m([0, 1, 0, 2], l.ey), mo: l.mo, hr: l.hr, hc: m([0, 2, 2, 4, 5, 6, 7, 8], l.hc), bd: l.bd, ok: m([0, 2, 1, 3, 4, 6, 7], l.ok), oc: m([0, 2, 1, 4, 5, 6, 7, 8], l.oc), hd: m([0, 1, 1, 2, 3, 4, 5, 7], l.hd), gl: l.gl, bg: l.bg, lw: l.ok === 6 ? 1 : 0, sh: l.ok === 4 || l.ok === 6 ? 1 : 0 };
}
// أثاث البيت: f ملف بـ haunt/props أو شكل مبني (p:...), c السعر (٠ = مجاني), deco = يطلع بس بموسم معيّن، w نصف العرض للتصادم
const FURN = [
  ['rug', 'زولية سدو', 0, 'p:rug'], ['cush', 'مركّى مجلس', 0, 'p:cush'], ['tbl', 'طاولة خشب', 0, 'woodentable_01'], ['chair', 'كرسي خشب', 0, 'woodenchair_01'],
  ['lamp', 'فانوس', 0, 'lantern_01'], ['plant', 'نخلة صغيرة', 0, 'p:palm'],
  ['sofa', 'كنب', 300, 'sofa_01'], ['arm', 'كرسي فخم', 250, 'armchair_01'], ['tv', 'تلفزيون', 400, 'television_01'], ['shelf', 'مكتبة', 350, 'wooden_bookshelf_worn'],
  ['books', 'مجموعة كتب', 120, 'book_encyclopedia_set_01'], ['chess', 'شطرنج', 200, 'chess_set'], ['chest', 'صندوق كنز', 500, 'treasure_chest'], ['clock', 'ساعة جدّي', 450, 'vintage_grandfather_clock_01'],
  ['bed', 'سرير', 400, 'gothicbed_01'], ['cab', 'دولاب', 300, 'vintage_cabinet_01'], ['mirror', 'مراية', 250, 'ornate_mirror_01'], ['bust', 'تمثال', 600, 'marble_bust_01'],
  ['heater', 'دفاية', 350, 'scandinavian_masonry_heater'], ['crate', 'صندوق خشب', 60, 'wooden_crate_01'], ['barrel', 'برميل', 60, 'barrel_01'], ['dallah', 'دلة وفناجين', 150, 'p:dallah'],
  ['trophy', 'كأس رانكك', 0, 'p:trophy'], ['tent', 'خيمة كشتة', 500, 'p:tent', 'winter'], ['fire', 'شبّة نار', 300, 'p:fire', 'winter'], ['fanoos', 'فانوس رمضان', 300, 'p:fanoos', 'ramadan'],
  ['flag', 'علم أخضر', 200, 'p:flag', 'national'], ['pump', 'قرعة هالوين', 200, 'p:pumpkin', 'halloween'],
  // أثاث المدينة الجديدة
  ['r_fount', 'نافورة رخام', 700, 'r:fount'], ['r_canopy', 'سرير بستارة', 650, 'r:canopy'], ['r_divan', 'ديوانية', 420, 'r:divan'], ['r_arch', 'قوس نحاس', 380, 'r:arch'], ['r_star', 'كرة فلكية', 900, 'r:star'],
  ['r_lamp', 'فانوس واقف', 160, 'r:lamp'], ['r_tree', 'شجرة بنفسجية', 300, 'r:tree'], ['r_olive', 'شجيرة بحوض', 0, 'r:olive'], ['r_table', 'طاولة رخام', 220, 'r:table'], ['r_stool', 'كرسي مبطن', 90, 'r:stool'],
  ['r_screen', 'مشربية', 260, 'r:screen'], ['r_rug', 'سجادة نجوم', 180, 'r:rug'], ['r_col', 'عمود رخام', 140, 'r:col'], ['r_pool', 'بركة صغيرة', 800, 'r:pool'], ['r_tablet', 'لوح لعبتك', 0, 'r:tablet'], ['r_bloom', 'حوض ورد', 0, 'r:bloom']
].map(([id, n, c, f, deco]) => ({ id, n, c, f, deco: deco || null }));
// تذكارات القصة: ما تنباع، وما تنحط بالبيت إلا للي كسبها (ex)
FURN.push(...[['h_lantern', 'فانوس جد راشد'], ['h_gear', 'ساعة التروس'], ['h_books', 'كتب بلا اسم'], ['h_heart', 'قطعة من القلب'], ['h_tank', 'حوض الهامور'], ['h_boat', 'مركب سالم'], ['h_dallah', 'دلة أم خالد'], ['h_tree', 'شجرة الحكايات'], ['h_trophy', 'كأس الساحة'], ['h_paint', 'لوحة مها'], ['h_chair', 'كرسي سعود']].map(([id, n]) => ({ id, n, c: 0, f: 'r:' + id, deco: null, ex: 1 })));
// أثاث العوالم الأربعة: ينشرى من محله بعالمه (w)
FURN.push(...require('./public/realm/w4.js').GOODS.filter(g => g.id.startsWith('f:')).map(g => ({ id: g.id.slice(2), n: g.n, c: g.p, f: 'r:' + g.id.slice(2), deco: null, w: g.w, d: g.d, r: g.r })));
const FMAP = Object.fromEntries(FURN.map(x => [x.id, x]));
const HOME_W = 16, HOME_D = 12, HOME_MAX = 90, HOME_T = 13.4; // البيت ١٦×١٢ متر + تراس قدامه (المدينة الجديدة)، حد ٩٠ غرض
const PLAZA_R = 34; // نص قطر الساحة
const PORTALS = ['uno', 'ludo', 'baloot', 'jackaroo', 'chess', 'outside', 'sus', 'bomb', 'rxg', 'hive', 'feud', 'flags', 'haunt', 'art']; // نفس public/world.js

// الزينة حسب التاريخ (توقيت الرياض). رمضان ١٤٤٨ تقريباً ٨ فبراير – ٩ مارس ٢٠٢٧
function decoNow(t = Date.now()) {
  const d = new Date(t + 3 * 3600e3), m = d.getUTCMonth() + 1, day = d.getUTCDate(), y = d.getUTCFullYear(), md = m * 100 + day;
  if (y === 2027 && md >= 205 && md <= 312) return 'ramadan';
  if (md >= 916 && md <= 930) return 'national';
  if (md >= 1020 && md <= 1102) return 'halloween';
  if (m === 12 || m === 1 || m === 2) return 'winter';
  return 'none';
}

module.exports = ({ send, PTS, ST, dCheck, cleanName, artsOf = () => [], all = () => {}, mkRoom = null, friendsOf = null, report = null, chat = null }) => {
  const Z = new Map(); // zone → Map(ws → rec)
  let MG = null; // ألعاب الحركة (wgames.js)، تنعرف تحت بعد cast
  const HOMES = {}; // pid → {items, likes, n}
  const homeGet = async pid => { if (HOMES[pid]) return HOMES[pid]; let ok = true; const v = await ST.get('home:' + pid).catch(() => { ok = false; return null; }); if (!ok) return HOMES[pid] || { items: [], likes: [] }; return HOMES[pid] = HOMES[pid] || v || { items: [], likes: [] }; }; // ما نخزّن بيت فاضي لو القراءة فشلت
  const homeSave = pid => ST.put('home:' + pid, HOMES[pid]);
  let nextId = 1; const ROLD = require('./realm').OLD, RL = require('./realm')({ send, PTS, Z, mkRoom, friendsOf, report, chat, cast: (z, o) => cast(z, o), extra: () => X });
  // الضفة الجديدة: القصة والمهام (tale.js) والأنشطة والربع (acts.js)
  const TL = require('./tale')({ send, PTS, Z, cast: (z, o) => cast(z, o), owns: RL.owns }); TL.WATER = -2.6; TL.chat = chat;
  const AC = require('./acts')({ send, PTS, Z, cast: (z, o) => cast(z, o), TL, mkRoom, blocked: RL.blocked, did: RL.did, today: RL.today }), X = { TL, AC };
  const R4 = require('./realms')({ send, PTS, Z, cast: (z, o) => cast(z, o), RL }); // العوالم الأربعة
  let SOUQ = {}; ST.get('souq').then(v => { if (v) SOUQ = v; }).catch(() => {}); // i → {pid, n, title, t}
  const DECO = () => process.env.WORLD_DECO || decoNow();
  const ownsAv = (u, id) => !!u && ((u.sp && u.sp.got || []).includes(id) || (u.rw || []).includes(id) || (!!u.team && /^av:tm-/.test(id)));
  function cleanAv(l, u) {
    const o = { v: 2 }; l = avMigrate(l && typeof l === 'object' ? l : {});
    for (const k in AVLIM) { let v = +l[k]; if (!(Number.isInteger(v) && v >= 0 && v < AVLIM[k])) v = AVDEF[k]; const n = AVNEED[k + ':' + v]; if (n && !ownsAv(u, n)) v = AVDEF[k]; if (k === 'pet' && v && !(u && (PETS[v] ? (u.pets || []).includes(PETS[v][0]) : RL.owns(u, 'pet:' + v)))) v = 0; if ((k === 'bk' || k === 'hl' || k === 'pa' || k === 'tr') && v && !RL.owns(u, k + ':' + v)) v = 0; if (k === 'he' && v > 6 && !RL.owns(u, 'he:' + v)) v = 0; o[k] = v; }
    if (!o.he) { o.he = heroOf(o); o.of = 0; } if (o.of && !RL.owns(u, `of:${o.he}-${o.of}`)) o.of = 0; // لبس ما تملكه يرجع للأصلي
    return o;
  }
  const CITY_H = 46; // نفس public/wcity.js
  const zoneOf = z => z === 'plaza' || z === 'realm' || z === 'realms' || z === 'city' || (MG && MG.isGame(z)) || /^h:[\w-]{6,12}$/.test(z || '') ? z : 'plaza';
  const pubRec = w => ({ id: w.id, n: w.n, pid: w.pid, look: w.look, x: w.x, z: w.z, y: w.y || 0, ry: w.ry, a: w.a, rk: w.rk, tt: w.tt, tb: w.tb, ctt: w.ctt, pn: w.pn || undefined });
  const cast = (zone, o, except) => { if (!Z.get(zone)) return; const s = JSON.stringify(o); PTS.after(() => { const m = Z.get(zone); if (m) for (const ws of m.keys()) if (ws !== except && ws.readyState === 1) ws.send(s); }); }; // من داخل عملية: بعد ما تنحفظ
  MG = require('./wgames')({ Z, cast, send, PTS, all });
  function leave(ws) {
    const w = ws.w; if (!w) return; const m = Z.get(w.zone); if (w.zone === 'realm') AC.leave(ws, w);
    if (m) { m.delete(ws); if (!m.size) Z.delete(w.zone); }
    cast(w.zone, { t: 'wdel', id: w.id }); ws.w = null; if (MG && MG.isGame(w.zone)) MG.leave(w.zone);
  }
  const keyOfMsg = m => { const d = dCheck(m.dtok); return d ? 'd:' + d.id : m.dev ? 'v:' + String(m.dev).slice(0, 40) : null; };

  const keepHero = (l, sv, force = true) => sv && sv.he && l && typeof l === 'object' && (force || l.he == null) ? { ...l, he: sv.he, of: sv.of || 0 } : l; // نسخة قديمة من الصفحة ما ترسل he: ما نضيّع اختياره
  async function join(ws, m) {
    const k = keyOfMsg(m), u = k ? PTS.user(k) : null, zone = zoneOf(m.zone);
    if (zone.startsWith('h:')) { const own = zone.slice(2), hh = await homeGet(own); if (!await RL.canVisit(hh, own, k, k ? PTS.pidOf(k) : null)) return send(ws, { t: 'werr', x: hh.pv === 1 ? 'هذا البيت لربعه بس' : 'صاحب البيت قافل الباب', deny: 1 }); }
    leave(ws);
    const pid = k ? PTS.pidOf(k) : null;
    const sv = u && u.av && u.av.look, look = cleanAv(m.look ? keepHero(m.look, sv) : sv, u); // البطل واللبس المحفوظين بالحساب هم الأصل، ولو دخل من جهاز ثاني
    const lk = PTS.look({ uid: k && k.startsWith('d:') ? k.slice(2) : null, dev: k && k.startsWith('v:') ? k.slice(2) : null }) || {};
    const home = zone.startsWith('h:') ? zone.slice(2) : null;
    const fromCity = zone === 'plaza' && m.from === 'city';
    const sx = home ? 0 : (Math.random() - .5) * 5, sz = home ? HOME_D / 2 - 1.5 : zone === 'city' ? CITY_H - 6 - Math.random() * 2 : fromCity ? -30 - Math.random() : 26 + Math.random() * 2;
    const gsp = MG.isGame(zone) ? MG.spawn(zone) : zone === 'realm' ? RL.spawn(m.from) : zone === 'realms' ? R4.spawn() : null;
    const w = ws.w = { id: nextId++, k, pid, zone, n: cleanName(m.name || (u && u.n) || 'زائر'), look, x: gsp ? gsp[0] : sx, z: gsp ? gsp[2] : sz, y: gsp ? gsp[1] : 0, ry: fromCity ? 0 : zone === 'realms' ? gsp[3] : Math.PI, a: 0, t: 0, rk: lk.rk || null, tt: lk.tt || null, tb: lk.tb || null, ctt: lk.ctt || null, dirty: true, mv: 0, v2: m.v === 2, bin: m.b === 1 }; w.pn = u && u.pn && look.pet ? u.pn[look.pet] || null : null;
    if (!Z.has(zone)) Z.set(zone, new Map());
    Z.get(zone).set(ws, w);
    const ps = [...Z.get(zone).values()].map(pubRec);
    let H = null;
    if (home) {
      const h = await homeGet(home), ok = PTS.byPid(home), ou = ok && PTS.user(ok);
      const best = ok ? (PTS.pub(ok) || {}).best : null;
      H = { owner: home, n: ou ? ou.n : 'بيت', mine: pid === home, items: h.items, likes: h.likes.length, liked: !!pid && h.likes.includes(pid), best, furn: pid === home && u ? (u.furn || []) : [], st: h.st || {}, pv: h.pv || 0, sl: pid === home ? (h.sl || []).map(s => s ? s.length : 0) : [] };
      if (pid && pid !== home) RL.bump(ws, w, 'visit');
    }
    const mg = MG && MG.isGame(zone) ? MG.state(zone) : null;
    send(ws, { t: 'wst', now: Date.now(), you: w.id, zone, deco: DECO(), ps, home: H, bal: u ? u.bal || 0 : 0, pid, mg, ball: MG ? MG.ball(zone) : null, rec: zone === 'realm' && u ? Object.fromEntries(Object.entries(u.g || {}).map(([g, s]) => [g, [s.p || 0, s.w || 0]])) : undefined });
    cast(zone, { t: 'wadd', p: pubRec(w) }, ws);
    if (mg) cast(zone, MG.state(zone));
  }

  function act(ws, m) {
    if (m.t === 'wjoin') return join(ws, m).catch(e => console.error('wjoin', e));
    const w = ws.w; if (!w) return;
    const now = Date.now();
    if (m.t === 'wmv') { // الحركة: ١٥ بالثانية كحد، والسرعة ما تتعدى ٩ م/ث
      if (now - w.mv < 55) return; const dt = Math.min(1, (now - (w.mv || now)) / 1000) || .1; w.mv = now;
      let x = +m.x, z = +m.z; if (!isFinite(x) || !isFinite(z)) return;
      if (w.zone === 'realms') { const q = R4.move(w, m, dt); if (!q) return; w.x = q[0]; w.y = q[1]; w.z = q[2]; if (q[3]) send(ws, { t: 'wpos', x: w.x, y: w.y, z: w.z }); w.ry = +m.ry || 0; w.a = RL.code(w, +m.a); w.dirty = true; return; }
      if (w.zone === 'realm') { const q = RL.move(w, m, dt); if (!q) return; w.x = q[0]; w.y = q[1]; w.z = q[2]; if (q[3]) send(ws, { t: 'wpos', x: w.x, y: w.y, z: w.z }); w.ry = +m.ry || 0; w.a = RL.code(w, +m.a); w.dirty = true; RL.track(ws, w); return; }
      const d = Math.hypot(x - w.x, z - w.z), max = (w.zone === 'm:camel' ? 12.5 : 9) * dt + .6; // الجمل أسرع if (d > max) { x = w.x + (x - w.x) / d * max; z = w.z + (z - w.z) / d * max; }
      if (w.zone === 'plaza') { const r = Math.hypot(x, z); if (r > PLAZA_R) { x *= PLAZA_R / r; z *= PLAZA_R / r; } }
      else if (w.zone === 'city') { const L = CITY_H - 1.3; x = Math.max(-L, Math.min(L, x)); z = Math.max(-L, Math.min(L, z)); }
      else if (MG.isGame(w.zone)) [x, z] = MG.clamp(w, x, z);
      else { x = Math.max(-HOME_W / 2 + .4, Math.min(HOME_W / 2 - .4, x)); z = Math.max(-HOME_D / 2 + .4, Math.min(w.v2 ? HOME_T : HOME_D / 2 - .4, z)); }
      w.vx = (x - w.x) / dt; w.vz = (z - w.z) / dt; w.x = x; w.z = z; w.y = Math.max(-30, Math.min(40, +m.y || 0)); w.ry = +m.ry || 0; w.a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].includes(+m.a) || (+m.a > 10 && +m.a < 14 && RL.owns(w.k && PTS.user(w.k), 'em:' + (+m.a | 0))) ? +m.a | 0 : 0; w.dirty = true; return;
    }
    if (m.t === 'wsay') { if (now - (w.say || 0) < 1200) return; w.say = now; let x = String(m.x || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (x && chat) { const c = chat(w, x); if (c.err) return send(ws, { t: 'werr', x: c.err }); x = c.x; } if (x) { const zs = Z.get(w.zone) || new Map(); for (const [s, r] of zs) if (!RL.blocked(r, w.pid)) send(s, { t: 'wsay', id: w.id, x }); } return; }
    if (m.t === 'wlook') { const wait = 800 - (now - (w.lk || 0)); if (wait > 0) { clearTimeout(w.lkT); w.lkT = setTimeout(() => ws.w === w && act(ws, m), wait + 5); return; } w.lk = now; const u = w.k && PTS.user(w.k); w.look = cleanAv(keepHero(m.look, u && u.av && u.av.look, false), u); if (u) { u.av = { look: w.look }; PTS.saveUser(w.k); } w.pn = u && u.pn && w.look.pet ? u.pn[w.look.pet] || null : null; cast(w.zone, { t: 'wlk', id: w.id, look: w.look, pn: w.pn }); return; }
    if (m.t === 'whome') return homeEdit(ws, w, m).catch(e => console.error('whome', e));
    if (m.t === 'wlike') return homeLike(ws, w).catch(() => {});
    if (m.t === 'wleave') return leave(ws);
    if (m.t === 'wgm') return MG.msg(ws, w, m);
    if (m.t === 'w4') return R4.msg(ws, w, m);
    if (/^w(q|gate|tour|sync|blk|rep)$/.test(m.t)) return RL.msg(ws, w, m);
    if (m.t === 'we') { if (m.op === 'st' && w.zone !== 'realm') return TL.push(ws, w); if (w.zone !== 'realm' && !/^p/.test(m.op || '')) return; return TL.msg(ws, w, m) || AC.msg(ws, w, m); }
    if (m.t === 'wport') { // بوابة لعبة بالساحة: اللي واقفين عندها يدخلون غرفة وحدة سوا
      const i = PORTALS.indexOf(String(m.g)); if (i < 0 || w.zone !== 'plaza' || !mkRoom || now - (w.port || 0) < 4000) return; w.port = now;
      const a = (i / PORTALS.length) * Math.PI * 2 + Math.PI / 2 + .22, px = Math.cos(a) * 22, pz = Math.sin(a) * 22, near = rec => Math.hypot(rec.x - px, rec.z - pz) < 4.2;
      if (!near(w)) return;
      const code = mkRoom(PORTALS[i]); if (!code) return;
      const others = [...(Z.get('plaza') || new Map()).entries()].filter(([s2, r2]) => s2 !== ws && near(r2)).slice(0, 15);
      send(ws, { t: 'wpgo', code, g: PORTALS[i], host: 1 });
      setTimeout(() => others.forEach(([s2]) => send(s2, { t: 'wpgo', code, g: PORTALS[i], by: w.n })), 900); // المضيف يدخل أول
      return;
    }
  }
  async function homeEdit(ws, w, m) {
    if (!w.zone.startsWith('h:') || w.zone.slice(2) !== w.pid) return;
    const zMax = w.v2 ? HOME_T : HOME_D / 2 - .5, num = v => (Number.isFinite(+v) ? +v : 0), h = await homeGet(w.pid), u = PTS.user(w.k); if (!u) return send(ws, { t: 'werr', x: 'العب جولة أول عشان يصير لك بيت' });
    if (m.op === 'add') {
      const f = FMAP[m.f]; if (!f) return;
      if (f.ex && !(u.furn || []).includes(f.id)) return send(ws, { t: 'werr', x: 'هذا تذكار من القصة، تكسبه من مهمته' }); if (f.c && !(u.furn || []).includes(f.id)) return send(ws, { t: 'werr', x: 'اشترِ الغرض أول' });
      if (f.deco && f.deco !== DECO() && !(u.furn || []).includes(f.id)) return send(ws, { t: 'werr', x: 'هذا الغرض بموسمه بس' });
      if (h.items.length >= HOME_MAX) return send(ws, { t: 'werr', x: 'البيت مليان' });
      const x = Math.max(-HOME_W / 2 + .5, Math.min(HOME_W / 2 - .5, +m.x || 0)), z = Math.max(-HOME_D / 2 + .5, Math.min(zMax, num(m.z)));
      h.items.push({ i: crypto.randomBytes(3).toString('hex'), f: f.id, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, r: (Math.round(num(m.r) / (Math.PI / 12)) || 0) * Math.PI / 12 });
    } else if (m.op === 'mv') { const it = h.items.find(q => q.i === m.i); if (!it) return; it.x = Math.max(-HOME_W / 2 + .5, Math.min(HOME_W / 2 - .5, +m.x || 0)); it.z = Math.max(-HOME_D / 2 + .5, Math.min(zMax, num(m.z))); it.x = Math.round(it.x * 100) / 100; it.z = Math.round(it.z * 100) / 100; it.r = num(m.r) % 6.2832; }
    else if (m.op === 'del') h.items = h.items.filter(q => q.i !== m.i);
    else if (m.op === 'st') { // شكل البيت: جدار، أرضية، واجهة، إضاءة
      const K = { w: 'hw', f: 'hf', s: 'hs', l: 'hl2' }[m.k], v = +m.v; if (!K || !Number.isInteger(v) || v < 0 || v > 3) return; if (v && !RL.owns(u, K + ':' + v)) return send(ws, { t: 'werr', x: 'اشترِه من السوق أول' }); (h.st = h.st || {})[m.k] = v; homeSave(w.pid); return cast(w.zone, { t: 'whst', st: h.st }); }
    else if (m.op === 'pv') { h.pv = [0, 1, 2].includes(+m.v) ? +m.v : 0; homeSave(w.pid); return send(ws, { t: 'whpv', pv: h.pv }); }
    else if (m.op === 'save') { const i = m.s | 0; if (i < 0 || i > 2) return; h.sl = h.sl || []; h.sl[i] = h.items.map(q => ({ ...q })); homeSave(w.pid); return send(ws, { t: 'whsl', sl: h.sl.map(s => s ? s.length : 0) }); }
    else if (m.op === 'load') { const s = h.sl && h.sl[m.s | 0]; if (!s) return; h.items = s.filter(q => { const f = FMAP[q.f]; return f && ((!f.c && !f.ex) || (u.furn || []).includes(f.id)); }).map(q => ({ ...q })); }
    else return;
    homeSave(w.pid); cast(w.zone, { t: 'whome', items: h.items });
  }
  async function homeLike(ws, w) {
    if (!w.zone.startsWith('h:') || !w.pid) return; const o = w.zone.slice(2); if (o === w.pid) return;
    const h = await homeGet(o), i = h.likes.indexOf(w.pid); if (i > -1) h.likes.splice(i, 1); else h.likes.push(w.pid);
    homeSave(o); cast(w.zone, { t: 'wlikes', n: h.likes.length }); send(ws, { t: 'wliked', on: i < 0 });
  }
  // التيك: المواسم اللي تغيّرت بس
  // المتصفح الجديد (w.bin) ياخذها ثنائية: 12 بايت للاعب. القريب منك كل مرة، والبعيد مرة من كل 4، وكل ما زادت الزحمة صغرت الدايرة
  const pack = L => { const b = Buffer.allocUnsafe(1 + L.length * 12); b[0] = 1; let o = 1; const c = v => Math.max(-32768, Math.min(32767, Math.round(v * 100))); for (const w of L) { b.writeUInt32LE(w.id >>> 0, o); b.writeInt16LE(c(w.x), o + 4); b.writeInt16LE(c(w.z), o + 6); b.writeInt16LE(c(w.y || 0), o + 8); b[o + 10] = Math.round((((w.ry || 0) % 6.283185 + 6.283185) % 6.283185) / 6.283185 * 256) & 255; b[o + 11] = w.a & 255; o += 12; } return b; };
  let tk = 0;
  setInterval(() => { tk++;
    for (const [zone, m] of Z) {
      const now = [], late = []; let old = 0; for (const w of m.values()) { if (w.dirty) { w.dirty = false; w.far = true; now.push(w); } if (w.far && tk % 4 === 0) { w.far = false; late.push(w); } if (!w.bin) old++; }
      if (!now.length && !late.length) continue;
      if (old && now.length) { const s = JSON.stringify({ t: 'wp', p: now.map(w => [w.id, Math.round(w.x * 100) / 100, Math.round(w.z * 100) / 100, Math.round(w.ry * 100) / 100, w.a, Math.round((w.y || 0) * 100) / 100]) }); for (const [ws, w] of m) if (!w.bin && ws.readyState === 1) ws.send(s); }
      const R = m.size > 60 ? 16 : m.size > 30 ? 24 : 38, R2 = R * R;
      for (const [ws, w] of m) { if (!w.bin || ws.readyState !== 1) continue; const L = []; for (const q of now) if (q !== w && (q.x - w.x) ** 2 + (q.z - w.z) ** 2 < R2) L.push(q); for (const q of late) if (q !== w && (q.x - w.x) ** 2 + (q.z - w.z) ** 2 >= R2) L.push(q); if (L.length) ws.send(pack(L)); }
    }
  }, 125);

  // ===== API: البيانات الثابتة، شراء الأثاث، حفظ الشكل، أحلى البيوت =====
  async function api(path, m, k) {
    const u = k && PTS.user(k);
    if (path === '/api/world/meta') return { furn: FURN, deco: DECO(), homeW: HOME_W, homeD: HOME_D, homeT: HOME_T, homeMax: HOME_MAX, plazaR: PLAZA_R };
    if (path === '/api/world/homes') {
      const L = []; for (const pid in HOMES) if (HOMES[pid].likes.length) L.push([pid, HOMES[pid].likes.length]);
      // البيوت اللي ما انحملت للحين ما تدخل (يكفي للترتيب التقريبي)
      return { list: L.sort((a, b) => b[1] - a[1]).slice(0, 20).map(([pid, n]) => { const kk = PTS.byPid(pid), uu = kk && PTS.user(kk); return { pid, n: uu ? uu.n : '؟', likes: n }; }) };
    }
    if (path === '/api/world/realm') return { items: ROLD() ? RL.ITEMS.filter(i => i.c !== 'of') : RL.ITEMS, old: ROLD(), oldp: require('./realm').OLDP(), q: RL.view(u), bal: u ? u.bal || 0 : 0, me: k ? PTS.pidOf(k) : null, ...RL.mine(u), daily: u ? u.dly || '' : '' };
    if (path === '/api/world/shop') return RL.shop(u, k, String(m.id || ''));
    if (path === '/api/world/fronts') { // واجهات حي البيوت: ربعك واللي بالمدينة وأحلى البيوت
      const S = new Set(); for (const w of (Z.get('realm') || new Map()).values()) if (w.pid) S.add(w.pid); const fr = k && friendsOf ? await friendsOf(k).catch(() => null) : null; if (fr) for (const p of [...fr].slice(0, 8)) S.add(p); for (const p of Object.keys(HOMES).sort((a, b) => HOMES[b].likes.length - HOMES[a].likes.length).slice(0, 11)) if (HOMES[p].items.length) S.add(p); if (k) S.delete(PTS.pidOf(k));
      const o = []; for (const p of [...S].slice(0, 11)) { const kk = PTS.byPid(p), uu = kk && PTS.user(kk); if (!uu) continue; const h = await homeGet(p); o.push({ pid: p, n: uu.n || '؟', s: (h.st && h.st.s) || 0, likes: h.likes.length, pv: h.pv || 0 }); } return { list: o };
    }
    if (path === '/api/world/mg') return { list: Object.keys(MG.KIND).map(z => { const st = MG.state(z); return { z, n: MG.NAME[z], k: MG.KIND[z], c: (Z.get(z) || new Map()).size, ph: st.ph }; }), ev: MG.event() };
    if (path === '/api/world/pet') { // شراء حيوان
      if (!u) return { err: 'العب جولة أول' }; const P = PETS[+m.p]; if (!P) return { err: 'ما لقيناه' };
      if ((u.pets || []).includes(P[0])) return { err: 'عندك هذا' }; if ((u.bal || 0) < P[1]) return { err: 'رصيدك ما يكفي' };
      u.bal -= P[1]; (u.pets = u.pets || []).push(P[0]); PTS.saveUser(k); return { ok: true, bal: u.bal, pets: u.pets };
    }
    if (path === '/api/world/souq') { // الدكاكين: مين يملكها ورسوماته
      const o = {}; for (const i in SOUQ) { const s = SOUQ[i]; o[i] = { n: s.n, pid: s.pid, title: s.title || '', arts: artsOf(s.pid) }; } return { shops: o, price: SOUQ_PRICE, n: SOUQ_N };
    }
    if (path === '/api/world/souq/buy') {
      if (!u) return { err: 'العب جولة أول' }; const i = m.i | 0, pid = PTS.pidOf(k); if (i < 0 || i >= SOUQ_N) return { err: 'ما لقيناه' };
      if (SOUQ[i]) return { err: 'هذا الدكان له صاحب' }; if (Object.values(SOUQ).some(x => x.pid === pid)) return { err: 'عندك دكان من قبل' };
      if ((u.bal || 0) < SOUQ_PRICE) return { err: 'رصيدك ما يكفي' };
      u.bal -= SOUQ_PRICE; PTS.saveUser(k); SOUQ[i] = { pid, n: u.n || '؟', title: '', t: Date.now() }; ST.put('souq', SOUQ); cast('city', { t: 'wsouq' }); return { ok: true, bal: u.bal };
    }
    if (path === '/api/world/souq/title') {
      if (!u) return { err: 'العب جولة أول' }; const pid = PTS.pidOf(k), e = Object.entries(SOUQ).find(([, x]) => x.pid === pid); if (!e) return { err: 'ما عندك دكان' };
      e[1].title = cleanName(String(m.title || '')).slice(0, 22); e[1].n = u.n || e[1].n; ST.put('souq', SOUQ); cast('city', { t: 'wsouq' }); return { ok: true };
    }
    if (path === '/api/world/daily') { // صندوق اليوم: مرة باليوم (توقيت الرياض)
      if (!u) return { err: 'العب جولة وحدة أول عشان يصير لك حساب' };
      const day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
      if (u.dly === day) return { err: 'فتحت صندوق اليوم، تعال بكرة', done: true };
      const c = [10, 15, 20, 25, 30, 50][(Math.random() * 6) | 0]; u.dly = day; u.bal = (u.bal || 0) + c; PTS.saveUser(k); return { ok: true, c, bal: u.bal };
    }
    if (path === '/api/world/me') { if (!u) return { none: true }; return { av: u.av || null, furn: u.furn || [], bal: u.bal || 0, pid: PTS.pidOf(k), own: [...(u.sp && u.sp.got || []), ...(u.rw || []), ...(u.team ? ['av:tm-bisht', 'av:tm-crown'] : [])], pets: u.pets || [] }; }
    if (path === '/api/world/buy') {
      if (!u) return { err: 'العب جولة أول' }; const f = FMAP[String(m.f || '')]; if (!f || !f.c) return { err: 'ما لقيناه' };
      if ((u.furn || []).includes(f.id)) return { err: 'عندك هذا' }; if (f.deco && f.deco !== DECO()) return { err: 'هذا بموسمه بس' };
      if ((u.bal || 0) < f.c) return { err: 'رصيدك ما يكفي' };
      u.bal -= f.c; (u.furn = u.furn || []).push(f.id); PTS.saveUser(k); return { ok: true, bal: u.bal, furn: u.furn };
    }
    return null;
  }
  const counts = () => { const o = {}; for (const [z, m] of Z) o[z.startsWith('h:') ? 'homes' : z] = (o[z.startsWith('h:') ? 'homes' : z] || 0) + m.size; return o; };
  // تغيّرت أغراضه (انعطى أو انسحب منه التيم): ننظّف شكله ونرسل للمنطقة
  function relook(ws, u) { const w = ws.w; if (!w) return; w.look = cleanAv(w.look, u); if (u && u.av) u.av.look = w.look; w.pn = u && u.pn && w.look.pet ? u.pn[w.look.pet] || null : null; cast(w.zone, { t: 'wlk', id: w.id, look: w.look, tt: w.tt, tb: w.tb, ctt: w.ctt, pn: w.pn }); }
  return { act, relook, close: leave, api, decoNow, counts, event: (z, mins) => MG.force(z, mins) };
};
