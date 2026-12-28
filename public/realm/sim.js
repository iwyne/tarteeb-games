// ===== الضفة الجديدة: الأماكن وأهل المدينة. نفس الملف يشتغل بالسيرفر وبالمتصفح، فالكل يحسب نفس المكان =====
// أهل المدينة ما يرسلون حركتهم بالشبكة: مكان كل واحد = دالة من ساعة السيرفر. ولما أحد يكلمه يتأخر عن جدوله، والتأخير رقم واحد عند السيرفر.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.REALMSIM = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PLAN = () => (typeof module === 'object' && module.exports ? require('./plan.js') : globalThis.REALMPLAN);
  let I = {}, P = null, READY = false;
  function init(L) { P = PLAN().make(L); I = P.I; P_ = null; TR = {}; KL = null; READY = true; return api; }
  // من مكان محلي بالجزيرة (الواجهة +z) لمكان بالعالم
  const at = (id, x, z) => P.at(id, x, z);

  // ---------- أماكن لها شغل بالسيرفر (محلية): [الجزيرة، س، ع، نص القطر، اتجاه] ----------
  const PL = {
    // تجار المحلات
    sh_hall: ['hall', 0, -5.2, 5], sh_fashion: ['fashion', 0, -8.2, 5], sh_gallery: ['gallery', -5.6, -4.6, 5], sh_haven: ['haven', 9.4, -6.4, 5], sh_rod: ['harbor', -9.2, -9.2, 5], sh_cafe: ['hakaya', 14.2, 14.2, 5],
    board: ['guild', 4.6, -3.6, 5], table: ['guild', 0, -7.6, 5],
    // منصات الأنشطة
    a_hide: ['hakaya', -6.4, 9.2, 3], a_race: ['runs', 0, 5.4, 3.2], a_dodge: ['arena', 0, 13.6, 3.4], a_kart: ['harbor', 13.4, -9.6, 3.4], a_boss: ['arena', -13.4, 6.6, 3.4], a_coop: ['guild', -9.4, 3.4, 3.4], a_fetch: ['haven', -9.8, 4.6, 3.2],
    // القصة
    gate1: ['hakaya', 0, 21.4, 4], glyph1: ['hakaya', -20.4, 6.6, 3.4], glyph2: ['harbor', -13.4, 13.2, 3.4], glyph3: ['guild', 14.6, 3.6, 3.4], glyph4: ['haven', -13.8, -8.4, 3.4],
    crank: ['harbor', 13.6, 13.4, 3.4], engine: ['works', 0, -5.4, 4.6], gear1: ['works', -11.8, 4.2, 3], gear2: ['harbor', -14.6, -2.8, 3], gear3: ['gallery', 11.4, 2.4, 3],
    lect: ['archive', 0, -6.2, 3.4], book1: ['archive', -9.2, -1.4, 3], book2: ['archive', 9.2, -1.4, 3], book3: ['archive', 0, 6.6, 3], floor: ['archive', 0, .8, 4.4],
    warp: ['archive', 11.2, 7.8, 3.4], warpb: ['core', 0, 19.4, 3.4], pil1: ['core', -13.4, -4.2, 3], pil2: ['core', 13.4, -4.2, 3], pil3: ['core', -7.4, 11.4, 3], pil4: ['core', 7.4, 11.4, 3], heart: ['core', 0, -1.2, 5]
  };
  // خمس نقاط صيد على أرصفة المرفأ، وواحدة بملاذ الرفقاء: [الجزيرة، س، ع، اتجاه السنارة]
  const FISHP = [['harbor', -4.4, -27.6, Math.PI], ['harbor', 0, -30.4, Math.PI], ['harbor', 4.4, -27.6, Math.PI], ['harbor', -24.6, 1.2, -Math.PI / 2], ['harbor', -27.4, 5.4, -Math.PI / 2]];
  // طاولات المقهى: كل طاولة لعبة من الألعاب الموجودة
  const TABLES = [['chess', 9.6, 6.2], ['jackaroo', 6.2, 9.6], ['baloot', 13.4, 6.8], ['ludo', 6.8, 13.3], ['chess', 17.2, 7.2], ['deal', 7.2, 17.2]];
  let P_ = null; const place = k => { if (!P_) { P_ = {}; for (const n in PL) { const [i, x, z, r] = PL[n], w = at(i, x, z); P_[n] = { id: n, isle: i, x: w[0], z: w[1], h: I[i].h, r }; } } return P_[k]; };
  const near = (w, k, e = 1.6) => { const p = place(k); return !!p && Math.hypot(w.x - p.x, w.z - p.z) < p.r + e && Math.abs((w.y || 0) - p.h) < 4.5; };

  // ---------- أهل المدينة ----------
  // look: قطع الشخصية · sc: الطول · path: محطات [الجزيرة، س، ع، ثواني الوقفة، الحركة، اتجاه]. المشي بينها على شبكة الممرات
  const N = (id, n, role, home, o) => ({ id, n, role, home, sp: 1.25, sc: 1, ...o });
  const NPC = [
    N('rashid', 'راشد', 'حارس المدينة', 'hakaya', { sp: 1.45, sc: 1.04, path: [['hakaya', 2.6, 20.4, 60, 'idle', 0], ['hakaya', -12.6, 1.6, 14, 'look'], ['hakaya', 0, -19, 16, 'idle', Math.PI], ['guild', 0, 14.4, 18, 'talk', Math.PI], ['hakaya', 12.6, -3, 14, 'look']] }),
    N('layan', 'ليان', 'صاحبة بوتيك الأزياء', 'fashion', { path: [['fashion', 0, -9.8, 90, 'idle', 0], ['fashion', -5.4, -6.8, 22, 'work', -1.57], ['fashion', 0, -9.8, 60, 'idle', 0], ['fashion', 6.2, -6.6, 22, 'work', 1.57]] }),
    N('younes', 'يونس', 'صياد المرفأ', 'harbor', { sp: 1.1, path: [['harbor', 1.6, -29.8, 110, 'fish', Math.PI], ['harbor', .6, -18.6, 0, 'look'], ['harbor', -3.4, -7.4, 24, 'talk', 0], ['harbor', .6, -18.6, 0, 'look'], ['harbor', 1.6, -29.8, 80, 'fish', Math.PI], ['harbor', .6, -18.6, 0, 'look'], ['harbor', 6.8, 5.4, 20, 'look'], ['harbor', .6, -18.6, 0, 'look']] }),
    N('nora', 'نورة', 'مخترعة الورشة', 'works', { sp: 1.5, sc: .97, path: [['works', 2.4, -4.2, 70, 'hammer', Math.PI], ['works', -6.2, -7.4, 26, 'read', Math.PI], ['works', 2.4, -4.2, 50, 'hammer', Math.PI], ['works', 6.4, 6.4, 22, 'look']] }),
    N('mira', 'ميرا', 'أمينة الأرشيف', 'archive', { path: [['archive', 1.8, -5.4, 80, 'read', 0], ['archive', -9, -4.6, 26, 'read', -1.57], ['archive', 9, -4.6, 26, 'read', 1.57], ['archive', 3, 8.4, 20, 'look']] }),
    N('stranger', 'الغريب', 'مسافر ما أحد يعرفه', 'core', { sp: 1.2, sc: 1.05, path: [['hakaya', -21.4, -6.2, 60, 'idle', 1.2], ['fashion', 13.8, 6.2, 44, 'idle', -2.2], ['hakaya', -21.4, -6.2, 40, 'idle', 1.2], ['guild', 14.4, -5, 50, 'idle', -1.9]] }),
    N('salem', 'سالم', 'نجّار معرض الأثاث', 'gallery', { path: [['gallery', -5.6, -6.2, 80, 'idle', 0], ['gallery', 10.2, 8.2, 36, 'hammer', 1.57], ['gallery', -5.6, -6.2, 60, 'idle', 0], ['gallery', 4.4, -6.6, 22, 'look', 0]] }),
    N('hessa', 'حصة', 'راعية ملاذ الرفقاء', 'haven', { path: [['haven', 9.4, -8.2, 70, 'idle', 0], ['haven', -3.6, 3.4, 26, 'feed'], ['haven', -8.6, -7.2, 24, 'feed'], ['haven', 9.4, -8.2, 50, 'idle', 0], ['haven', 6.4, 8.8, 22, 'wave']] }),
    N('majed', 'ماجد', 'أمين قاعة الأبطال', 'hall', { path: [['hall', 0, -7.4, 80, 'idle', 0], ['hall', -6.8, -1.6, 24, 'point', -1.57], ['hall', 6.8, -1.6, 24, 'point', 1.57]] }),
    N('jaber', 'جابر', 'شيخ المغامرين', 'guild', { sc: 1.06, path: [['guild', 6.6, -5.6, 90, 'idle', 0], ['guild', 0, -9.6, 34, 'read', 0], ['guild', -7.4, 4.4, 24, 'talk', 0]] }),
    N('umkhalid', 'أم خالد', 'راعية المقهى', 'hakaya', { sp: 1.05, sc: .96, path: [['hakaya', 15.6, 15.6, 70, 'work', -2.36], ['hakaya', 8.2, 8, 16, 'talk'], ['hakaya', 15.6, 15.6, 50, 'idle', -2.36], ['hakaya', 15.2, 10, 16, 'talk']] }),
    N('fares', 'فارس', 'حكواتي الساحة', 'hakaya', { path: [['hakaya', -13.6, 13.6, 90, 'talk', 2.36], ['hakaya', -3.4, 5.8, 26, 'read'], ['hakaya', -13.6, 13.6, 60, 'talk', 2.36]] }),
    N('badr', 'بدر', 'ولد يلعب بالساحة', 'hakaya', { sp: 2.5, sc: .7, kid: 1, path: [['hakaya', -7.6, -7.4, 9, 'cheer'], ['hakaya', 5.4, -9.6, 5, 'spin'], ['hakaya', 9.2, 2.2, 6, 'wave'], ['hakaya', -3.2, 11.8, 9, 'dance'], ['hakaya', -11.2, 3.2, 5, 'spin']] }),
    N('jood', 'جود', 'بنت الجيران', 'hakaya', { sp: 2.2, sc: .66, kid: 1, path: [['hakaya', -9.2, -6, 10, 'clap'], ['hakaya', 4, -11, 6, 'cheer'], ['hakaya', -5, 11, 10, 'dance'], ['hakaya', -12, 1, 6, 'wave']] }),
    N('ghanem', 'غانم', 'حكم ساحة التحدي', 'arena', { sp: 1.6, path: [['arena', 2.6, 14.8, 80, 'idle', 0], ['arena', -12, 9, 20, 'clap', 2.2], ['arena', 12.4, 9, 20, 'look', -2.2]] }),
    N('wadha', 'وضحى', 'مدربة مسار الريح', 'runs', { sp: 2.4, path: [['runs', 2.8, 6.6, 70, 'idle', 0], ['runs', -7, -3, 14, 'cheer'], ['runs', 7, -3, 14, 'look']] }),
    N('saqer', 'صقر', 'ربّان الزوارق', 'harbor', { path: [['harbor', 14.6, -7.8, 90, 'idle', -1.2], ['harbor', 9.4, -13.2, 24, 'work'], ['harbor', 3, 10.6, 18, 'talk']] }),
    N('abusaud', 'أبو سعود', 'شايب المقهى', 'hakaya', { sp: .85, sc: .98, path: [['hakaya', 17.2, 8.35, 200, 'sit', Math.PI], ['hakaya', 3.6, 6, 30, 'look'], ['hakaya', 17.2, 8.35, 160, 'sit', Math.PI]] }),
    N('maha', 'مها', 'رسامة الشوارع', 'fashion', { path: [['fashion', -12.4, 6.6, 110, 'work', -2.2], ['fashion', 3.4, 9.2, 20, 'look'], ['fashion', -12.4, 6.6, 70, 'work', -2.2]] }),
    N('turki', 'تركي', 'عتّال المرفأ', 'harbor', { sp: 1.35, sc: 1.05, path: [['harbor', -13.2, 4.2, 16, 'work'], ['harbor', 11, 4.8, 14, 'work'], ['harbor', -4.6, -13.8, 16, 'look']] }),
    N('dalal', 'دلال', 'زايرة تدور المحلات', 'gallery', { sp: 1.2, path: [['gallery', 3.6, 9.6, 20, 'look'], ['hakaya', 15.4, -2.4, 14, 'look'], ['fashion', 5.6, 5.4, 26, 'look'], ['hakaya', 11.2, 9.2, 40, 'talk']] })
  ];
  const NM = Object.fromEntries(NPC.map(n => [n.id, n]));
  // ---------- يوم كل واحد ----------
  // [الساعة، محطات بنفس شكل path]. يوم المدينة 40 دقيقة، والساعة منه 100 ثانية. أصحاب المحلات يبقون بمحلاتهم عشان تلقاهم
  const DAY = 2400e3, H1 = 100;
  const PLANS = {
    // يصيد من الفجر، يبيع الظهر، يقعد بالمقهى العصر، ويرجع لسنارته بالليل
    younes: [[4, NM.younes.path], [11, [['harbor', -3.4, -7.4, 150, 'talk', 0], ['harbor', .6, -18.6, 0, 'look'], ['harbor', 6.8, 5.4, 40, 'look']]], [15.5, [['hakaya', 15.2, 10, 120, 'talk', -2.36], ['hakaya', 11.2, 9.2, 60, 'look']]], [20, [['harbor', 1.6, -29.8, 400, 'fish', Math.PI], ['harbor', .6, -18.6, 0, 'look'], ['harbor', 6.8, 5.4, 20, 'look'], ['harbor', .6, -18.6, 0, 'look']]]],
    // يدور على البوابة والنقابة بالنهار، العصر يمر السوق، وبالليل واقف على بوابته
    rashid: [[5.5, NM.rashid.path], [14.5, [['market', 0, 4.6, 70, 'look', Math.PI], ['market', -4.4, -1.2, 60, 'talk']]], [18.5, [['hakaya', 2.6, 20.4, 220, 'idle', 0], ['hakaya', -12.6, 1.6, 30, 'look']]]],
    // توصيل للمرفأ الصبح وللسوق العصر، وبعدها المقهى
    turki: [[5, NM.turki.path], [13.5, [['market', 4.6, 2.2, 40, 'work'], ['market', -3.6, 3.8, 36, 'work'], ['market', 1.2, -4.8, 30, 'look']]], [18.5, [['hakaya', 8.2, 8, 160, 'talk'], ['hakaya', 12.6, -3, 40, 'look']]], [23, [['harbor', -4.6, -13.8, 200, 'look']]]],
    // ترسم الشروق بالمرفأ، والسوق العصر، والقمر فوق الشجرة
    maha: [[4.5, [['harbor', 6.8, 5.4, 260, 'work', 1.6], ['harbor', 3, 10.6, 24, 'look']]], [9.5, NM.maha.path], [14, [['market', -4.8, .6, 170, 'work', 1.57], ['market', 0, -4.4, 24, 'look']]], [19, [['hakaya', -3.4, 5.8, 200, 'work', 2.4], ['hakaya', -12.6, 1.6, 20, 'look']]]],
    // تلف المحلات كلها، والعصر بالسوق طبعا
    dalal: [[8, NM.dalal.path], [13.8, [['market', 3.8, -3.4, 60, 'look'], ['market', 4.4, 3.4, 50, 'talk'], ['market', -2.2, -4.4, 46, 'look']]], [19, [['hakaya', 11.2, 9.2, 200, 'talk'], ['hakaya', 15.4, -2.4, 30, 'look']]]],
    // يمشي الصبح، وكرسيه بالمقهى الباقي من اليوم
    abusaud: [[6, [['hakaya', 3.6, 6, 40, 'look'], ['hakaya', -12.6, 1.6, 60, 'look'], ['hakaya', 0, -19, 50, 'look', Math.PI]]], [9.5, NM.abusaud.path]],
    // حكايته الكبيرة بالليل، وبدر وجود يقعدون يسمعون
    fares: [[7, NM.fares.path], [19.5, [['hakaya', -13.6, 13.6, 500, 'talk', 2.36]]]],
    badr: [[7, NM.badr.path], [14.2, [['market', 2.4, 4.4, 8, 'cheer'], ['market', -4.6, 2.4, 6, 'spin'], ['market', -1.6, -4.6, 7, 'wave'], ['market', 4.6, -1.4, 6, 'dance']]], [18, NM.badr.path], [20.5, [['hakaya', -11, 10.6, 600, 'clap', -.75]]]],
    jood: [[7.2, NM.jood.path], [14.6, [['market', -2.6, 4.6, 9, 'clap'], ['market', 4.8, .8, 6, 'cheer'], ['market', .8, -4.6, 8, 'dance']]], [18.2, NM.jood.path], [20.6, [['hakaya', -10, 12.6, 600, 'clap', -1.1]]]],
    // ما ينشاف بالنهار إلا بعيد، وبالليل يقرب
    stranger: [[5, [['guild', 14.4, -5, 200, 'idle', -1.9], ['fashion', 13.8, 6.2, 120, 'idle', -2.2]]], [19, [['hakaya', -21.4, -6.2, 260, 'idle', 1.2], ['hakaya', 0, -19, 60, 'idle', Math.PI]]]]
  };
  const hour = now => ((now % DAY) + DAY) % DAY / DAY * 24;
  // وين الناس متجمعين الحين (للخريطة وللافتات)
  const crowd = now => { const h = hour(now), o = {}; for (const n of NPC) { const p = PLANS[n.id]; if (!p) continue; let b = p[p.length - 1]; for (const q of p) if (h >= q[0]) b = q; const i = b[1][0][0]; o[i] = (o[i] || 0) + 1; } return o; };
  // الممرات: نقاط بكل جزيرة ووين توصل. البقية خط مستقيم داخل الجزيرة حول العوائق الكبيرة
  const WEST = { homes: 1, heart: 1, market: 1 }; // طريق أهل المدينة للسوق
  const HUBR = 8.6; // دايرة تلف حول شجرة الحكايات
  const door = (a, b) => P.door(a, b); // نقطتين على طرفي الجسر بين جزيرتين
  const OB = { heart: [[0, 0, 6.4]], harbor: [[0, 1, 2.6]], gallery: [[8.6, 6.4, .9]], hakaya: [[0, 0, 5.4], [0, 0, 5.4]], haven: [[-2.6, -5.4, 4.6]], arena: [[0, -1, 11.4]], runs: [], core: [[0, -1.2, 5]] };
  function inner(id, a, b) { // داخل الجزيرة: لو الخط يقطع عائق دائري نلف حوله
    const O = OB[id]; if (!O || !O.length) return [b]; const [ox, oz, r0] = O[0], c = at(id, ox, oz), r = r0 + 1.5, dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / L2)), px = a[0] + dx * t, pz = a[1] + dz * t; if (Math.hypot(px - c[0], pz - c[1]) >= r - .1 || t === 0 || t === 1) return [b];
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]), a1 = Math.atan2(b[1] - c[1], b[0] - c[0]), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), n = Math.max(2, Math.ceil(Math.abs(da) / .5)), o = []; for (let i = 1; i < n; i++) { const q = a0 + da * i / n; o.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]); } o.push(b); return o;
  }
  const linked = (a, b) => { const B = P.link(a, b); return !!B && !B.lock; };
  function hops(a, b) { const Q = [[a]], S = new Set([a]); while (Q.length) { const p = Q.shift(), e = p[p.length - 1]; if (e === b) return p; for (const k in I) if ((I[k].e || WEST[k]) && !S.has(k) && linked(e, k)) { S.add(k); Q.push([...p, k]); } } return [a, b]; }
  let TR = {};
  const stops = path => path.map(p => ({ i: p[0], p: at(p[0], p[1], p[2]), w: p[3], a: p[4], f: p[5] == null ? null : p[5] + P.face(p[0]) }));
  function leg(d, s, n) { // المشي من محطة لمحطة: قطع مستقيمة على الممرات والجسور
    const S = []; let t = 0, cur = s.p, isl = s.i; const pts = [], H = hops(s.i, n.i); for (let h = 0; h + 1 < H.length; h++) { const [x, y] = door(H[h], H[h + 1]); if (!OB[H[h]]) pts.push([P.anchor(H[h]), H[h]]); inner(H[h], OB[H[h]] ? cur : P.anchor(H[h]), x).forEach(q => pts.push([q, H[h]])); pts.push([y, H[h + 1]]); cur = y; isl = H[h + 1]; } if (H.length > 1 && !OB[isl]) { cur = P.anchor(isl); pts.push([cur, isl]); } inner(isl, cur, n.p).forEach(q => pts.push([q, isl])); let c = s.p; for (const [q, il] of pts) { const L = Math.hypot(q[0] - c[0], q[1] - c[1]); if (L < .05) continue; S.push({ t, d: L / d.sp, a: d.sp > 2 ? 'run' : 'walk', from: c, to: q, f: Math.atan2(q[0] - c[0], q[1] - c[1]), i: il }); t += L / d.sp; c = q; } return { S, t };
  }
  function track(id) { // المسار كامل: قطع مشي ووقفات، ومعه مدته
    if (TR[id]) return TR[id]; if (PLANS[id]) return (TR[id] = dayTrack(id)); const d = NM[id], S = [], st = stops(d.path); let t = 0;
    st.forEach((s, k) => { S.push({ t, d: s.w, a: s.a, p: s.p, f: s.f, i: s.i }); t += s.w; const g = leg(d, s, st[(k + 1) % st.length]); for (const q of g.S) S.push({ ...q, t: t + q.t }); t += g.t; });
    return (TR[id] = { S, T: t, off: [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 1000 / 1000 * t });
  }
  // يوم كامل بالضبط: كل فترة تلف على محطاتها، وتخلص عند أول محطة، ومنها يمشي للفترة اللي بعدها
  function dayTrack(id) {
    const d = NM[id], B = PLANS[id], S = [], DL = DAY / 1000, t0 = B[0][0] * H1, blk = B.map((b, k) => ({ a: b[0] * H1 - t0, b: (k + 1 < B.length ? B[k + 1][0] * H1 : t0 + DL) - t0, st: stops(b[1]) })); let from = blk[blk.length - 1].st[0], t = 0;
    for (const b of blk) { const add = (s, n) => { const g = leg(d, s, n); for (const q of g.S) S.push({ ...q, t: t + q.t }); t += g.t; }, stay = (s, w) => { if (w > .01) { S.push({ t, d: w, a: s.a, p: s.p, f: s.f, i: s.i }); t += w; } }; add(from, b.st[0]); const lp = b.st.map((s, k) => leg(d, s, b.st[(k + 1) % b.st.length]).t), T = b.st.reduce((a, s, k) => a + s.w + (b.st.length > 1 ? lp[k] : 0), 0); while (b.st.length > 1 && b.b - t > T) b.st.forEach((s, k) => { stay(s, s.w); add(s, b.st[(k + 1) % b.st.length]); }); stay(b.st[0], b.b - t); from = b.st[0]; }
    return { S, T: DL, off: -t0 };
  }
  // التأخير عن الجدول: يزيد وهو يتكلم، ويرجع يلحق بربع سرعة زيادة
  const lagAt = (h, now) => !h ? 0 : h.h ? h.l + (now - h.t) : Math.max(0, h.l - (now - h.t) * .25);
  function pose(id, now, hold) { // [س، ع، اتجاه، الحركة، الجزيرة]
    const T = track(id), lag = lagAt(hold, now), u = (((now - lag) / 1000 + T.off) % T.T + T.T) % T.T; let lo = 0, hi = T.S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (T.S[m].t <= u) lo = m; else hi = m - 1; } const s = T.S[lo]; if (s.to) { const k = Math.min(1, (u - s.t) / s.d); return [s.from[0] + (s.to[0] - s.from[0]) * k, s.from[1] + (s.to[1] - s.from[1]) * k, s.f, s.a, s.i]; } return [s.p[0], s.p[1], s.f, s.a, s.i];
  }
  const holdOn = (h, now) => ({ l: lagAt(h, now), t: now, h: 1 }), holdOff = (h, now) => ({ l: lagAt(h, now), t: now, h: 0 });

  // ---------- الأسماك ----------
  const FISH = [['hamour', 'هامور', 22, [1.2, 9], 8, 0], ['kanad', 'كنعد', 18, [2, 14], 10, 0], ['safi', 'صافي', 24, [.2, 1.1], 5, 0], ['shaari', 'شعري', 20, [.5, 3], 6, 0], ['zubaidi', 'زبيدي', 12, [.4, 1.6], 14, 1], ['ray', 'لخمة', 7, [3, 26], 18, 1], ['lamp', 'سمكة فانوس', 5, [.3, 1.4], 30, 2], ['heart', 'سمكة القلب', 1.4, [.8, 2.2], 80, 3], ['boot', 'جزمة قديمة', 9, [.6, .9], 0, 0]].map(([id, n, w, kg, c, r]) => ({ id, n, w, kg, c, r }));
  // مضمار الزوارق: حلقات فوق الموية جنوب المرفأ [س، ع]
  const KART = [[92, 137], [74, 147], [58, 165], [62, 187], [82, 201], [108, 201], [132, 191], [134, 173], [118, 161], [94, 153]];
  // مسار الريح: منصات [س، ع محلي، ارتفاع زيادة، نص قطر، نوع]. نوع 1 يتحرك يمين ويسار، 2 يلف
  const RUN = [[0, -16.5, .5, 1.9, 0], [3.4, -20.4, 1, 1.5, 0], [0, -24.6, 1.6, 1.5, 0], [-4, -28.4, 2.2, 1.6, 1], [-1.6, -33.4, 2.7, 1.5, 0], [3.4, -36.4, 3.2, 1.4, 0], [8, -39.4, 3.6, 1.5, 1], [13, -40, 4.2, 1.7, 0], [17.6, -37, 4.6, 1.4, 0], [21, -32.6, 5, 1.5, 1], [22.4, -27.2, 5.2, 1.6, 0], [20.6, -22, 4.8, 1.3, 0], [22.4, -17, 4.2, 1.4, 1], [20.4, -11.6, 3.4, 1.5, 0], [18.2, -6.4, 2.2, 1.6, 0], [15.6, -2, 1, 1.7, 0]];
  const runPad = (i, now) => { const [x, z, y, r, k] = RUN[i], q = at('runs', x + (k === 1 ? Math.sin(now / 1500 + i) * 1.7 : 0), z); return [q[0], I.runs.h + y, q[1], r]; };

  // خط الزوارق: منحنى مقفول، والزوارق المنافسة مكانها دالة من وقت السباق
  let KL = null; const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function kline() { if (KL) return KL; const n = KART.length, P = []; let L = 0; for (let i = 0; i < n; i++) for (let k = 0; k < 14; k++) { const g = j => KART[(i + j + n) % n], t = k / 14, p = [cr(g(-1)[0], g(0)[0], g(1)[0], g(2)[0], t), cr(g(-1)[1], g(0)[1], g(1)[1], g(2)[1], t)]; if (P.length) L += Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]); P.push([...p, L]); } L += Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]); return KL = { P, L }; }
  function kpos(d) { const { P, L } = kline(); d = ((d % L) + L) % L; let lo = 0, hi = P.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P[m][2] <= d) lo = m; else hi = m - 1; } const a = P[lo], b = P[(lo + 1) % P.length], e = lo + 1 < P.length ? b[2] : L, k = (d - a[2]) / ((e - a[2]) || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; }
  const KBOT = [[13.4, 2.4, 'صقر'], [12.2, -2.6, 'وضحى'], [11.3, .4, 'تركي']], KLAPS = 2;
  const kartBot = (j, ms) => { const [v, off] = KBOT[j], t = Math.max(0, ms / 1000), d = v * Math.max(0, t - 1.1 * (1 - Math.exp(-t / 1.1))) + Math.sin(t * .31 + j * 2) * 2.2 * Math.min(1, t / 8), p = kpos(d); return [p[0] + Math.cos(p[2]) * off, p[1] - Math.sin(p[2]) * off, p[2], d]; };
  // مربعات النقوش المتزامنة، ومخابي الغميضة، وملعب الصد
  const CP = [['guild', -12, 1.6], ['guild', -6.8, 1.6], ['guild', -12, 6.8], ['guild', -6.8, 6.8]], COURT = ['arena', 0, -1, 10.8];
  const HIDE = [[-10.6, -24.2], [10.6, -24.2], [24.2, -10.4], [-24.2, -10.4], [25, 7.2], [-24.6, 10.8], [-22.2, 5.2], [20.4, 18.2], [-16.6, 21], [-6.6, -16.2], [7, -16.4], [-22.2, 16.6]];
  // ظلال جزيرة القلب: تدور حول القلب، ومكانها محسوب من الوقت عند الكل
  const shade = (i, now) => { const R = 7.4 + (i % 3) * 2.7, s = (i % 2 ? -1 : 1) * (.42 - (i % 3) * .06), a = i * 2.1 + now / 1000 * s, q = at('core', Math.cos(a) * R, -1.2 + Math.sin(a) * R * .92); return [q[0], q[1], a]; };
  const api = { PLANS, hour, crowd, DAY, kline, kpos, kartBot, KBOT, KLAPS, CP, COURT, HIDE, shade, init, at, place, near, PL, NPC, NM, FISHP, TABLES, FISH, KART, RUN, runPad, pose, track, holdOn, holdOff, lagAt, face: k => P.face(k), get plan() { return P; }, isle: k => I[k], get ready() { return READY; } };
  return api;
});
