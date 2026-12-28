// ===== مخطط المدينة: عدّل الأرقام هنا وشغّل: node tools/plan.js =====
// كل الأماكن مكتوبة بإحداثيات الجزيرة نفسها (الواجهة +ع)، والأداة تحولها لإحداثيات العالم وتكتب public/realm/layout.json
const fs = require('fs'), path = require('path'), PLAN = require('../public/realm/plan.js'), PI = Math.PI, dir = (x, z) => +Math.atan2(x, z).toFixed(4), r2 = v => +v.toFixed(2);
const isles = [
  // ---- المدينة القديمة: ميدان بالنص، ومحورين يتقاطعون فيه ----
  { id: 'heart', n: 'قلب المدينة', x: 0, z: 0, r: 30, h: 2, f: 0, wob: .3, go: [0, 16.6] },
  { id: 'arrive', n: 'مرسى الوصول', x: 0, z: 70, r: 18, h: 1, f: 0, lobes: [[-13, 5, 10], [13, 5, 10], [0, -8, 14]], p: [0, 0], go: [0, 4] },
  { id: 'market', n: 'السوق', x: 62, z: 60, r: 22, h: 1.6, f: dir(-62, -60), lobes: [[0, 16, 18], [0, -16, 18], [0, 30, 13]], p: [0, 0], go: [0, 34] },
  { id: 'homes', n: 'حي البيوت', x: 78, z: 0, r: 23, h: 4, f: dir(-1, 0), lobes: [[0, 17, 18], [0, -17, 18]], p: [0, 0], go: [0, 29] },
  { id: 'garden', n: 'الحدايق', x: 48, z: -48, r: 24, h: 3, f: dir(-1, 1), lobes: [[-8, -6, 20], [9, 4, 18]], p: [0, 0], go: [0, 17] },
  { id: 'tower', n: 'البوابة والبرج', x: 0, z: -84, r: 24, h: 4, f: 0, lobes: [[0, 18, 15]], p: [0, 20], go: [0, 28] },
  { id: 'secret', n: 'الجزيرة المنسية', x: -60, z: -50, r: 10, h: 1, f: dir(60, 50), hidden: true },
  { id: 'studio', n: 'المشغل', x: -72, z: 0, r: 19, h: 3, f: dir(1, 0), lobes: [[0, 15, 13]], p: [0, 13], go: [0, 22] },
  { id: 'cafe', n: 'المقهى', x: -50, z: 50, r: 20, h: 1.2, f: dir(1, -1), lobes: [[0, 14, 13]], p: [0, 13], go: [0, 16] },
  // ---- الضفة الجديدة: ساحة الحكاوي بالنص، والمباني ظهرها للبحر ووجهها للساحة ----
  { id: 'hakaya', n: 'ساحة الحكاوي', x: 182, z: 0, r: 28, h: 4.6, e: 1, f: dir(-1, 0), go: [0, 18.4] },
  { id: 'hall', n: 'قاعة الأبطال', x: 238, z: -66, r: 20, h: 7, e: 1, f: 0, lobes: [[0, 17, 14]], p: [0, 18] },
  { id: 'fashion', n: 'حي الأزياء', x: 182, z: -80, r: 20, h: 6, e: 1, f: 0, lobes: [[0, 14, 14]], p: [0, 15] },
  { id: 'gallery', n: 'معرض الأثاث', x: 182, z: 78, r: 20, h: 3.2, e: 1, f: PI, lobes: [[0, 13, 14], [15, 0, 9]], p: [0, 14] },
  { id: 'haven', n: 'ملاذ الرفقاء', x: 236, z: 66, r: 21, h: 3, e: 1, f: PI, lobes: [[0, 14, 13]], p: [0, 15] },
  { id: 'guild', n: 'نقابة المغامرين', x: 262, z: 2, r: 20, h: 8, e: 1, f: dir(-1, 0), lobes: [[0, 13, 15]], p: [0, 13] },
  { id: 'works', n: 'ورشة نورة', x: 126, z: -100, r: 18, h: 4.2, e: 1, f: 0, lobes: [[0, 12, 13]], p: [0, 13] },
  { id: 'harbor', n: 'مرفأ الصيادين', x: 131, z: 125, r: 22, h: 1, e: 1, f: dir(43, -33), p: [0, 0], go: [0, 15] },
  { id: 'archive', n: 'الأرشيف المنسي', x: 186, z: 164, r: 18, h: 3.4, e: 1, lock: 'bridge', f: dir(-55, -39), p: [0, 8] },
  { id: 'arena', n: 'ساحة التحدي', x: 298, z: -40, r: 23, h: 6.4, e: 1, f: dir(-1, -.12), lobes: [[0, 14, 14]], p: [0, 18] },
  { id: 'runs', n: 'مسار الريح', x: 292, z: 52, r: 15, h: 4.4, e: 1, f: dir(-1, 0), p: [0, 4] },
  { id: 'core', n: 'جزيرة القلب', x: 192, z: -156, r: 24, h: 2, e: 1, lock: 'heart', f: 0, go: [0, 16.4] }
];
const bridges = [
  ['heart', 'arrive', 11], ['heart', 'market', 10], ['heart', 'homes', 10], ['heart', 'garden', 9], ['heart', 'tower', 12], ['heart', 'studio', 9], ['heart', 'cafe', 9],
  // حلقة الواجهة البحرية: تلف المدينة بدون ما ترجع للميدان
  ['cafe', 'arrive', 7, { a: [0, 14], b: [-2, 0] }], ['arrive', 'market', 7, { a: [2, 0], b: [0, 32] }], ['studio', 'cafe', 7, { a: [-3, 15], b: [0, 14] }], ['garden', 'tower', 7, { a: [6, 2], b: [6, 16] }],
  // ثلاث جسور عالية للضفة الثانية، والمركب يمر من تحتها
  ['homes', 'hakaya', 10, { up: 1.2 }], ['market', 'harbor', 8, { up: 2.4 }], ['garden', 'works', 8, { up: .8 }],
  ['hakaya', 'fashion', 8], ['hakaya', 'hall', 8, { b: [-3, 18] }], ['hakaya', 'guild', 9], ['hakaya', 'haven', 8, { b: [3, 15] }], ['hakaya', 'gallery', 8],
  ['fashion', 'works', 7], ['gallery', 'harbor', 7, { a: [16, 2], b: [0, 6] }], ['harbor', 'archive', 6, { a: [-2, 4], up: .8, lock: 'bridge' }], ['hall', 'arena', 7], ['guild', 'arena', 7, { a: [-9, 14], b: [4, 18] }], ['haven', 'runs', 7]
];
const L = { v: 2, water: -2.6, bound: 350, speed: 7.2, isles, bridges }, P = PLAN.make(L), I = P.I, w = (id, x, z) => P.at(id, x, z).map(r2), rel = (id, x, z, dh = 0) => [...w(id, x, z), r2(I[id].h + dh)];
{ const n = 8, a = w('studio', 17.6, 4), b = w('secret', 0, 9); L.stones = Array.from({ length: n }, (_, k) => { const t = (k + .75) / (n + .6); return [r2(a[0] + (b[0] - a[0]) * t + Math.sin(k * 2.1) * 1.1), r2(a[1] + (b[1] - a[1]) * t), 1.4 + (k % 2) * .2]; }); I.studio.open = [[18.4, 4.2, 3.4]]; I.secret.open = [[0, 10, 3.4]]; I.harbor.open = [[0, -22.4, 4.6], [-22.4, 1.2, 3.6]]; I.runs.open = [[0, -15.4, 4], [15.3, -1.9, 4]]; }
L.gate = { x: 0, z: -71 }; L.tower = { x: 0, z: -92, b: 4, r0: 9.6, k: .105, w: 2.5, turn: 8, top: 26, a0: 1.5708 };
L.relics = [rel('arrive', 0, 12.4), rel('market', 17.4, 0), rel('market', -13, 27), rel('homes', 0, -31), rel('garden', -17, -15), rel('garden', 17, 13), rel('tower', -15, 6), [0, -92, 31.4], rel('secret', 0, 0), rel('studio', -13.4, -9), rel('cafe', -14.6, -7), rel('heart', -21, -13)];
L.order = [rel('garden', 12.6, 9.4), rel('garden', 14.6, -2.6), rel('garden', -9, -17.4), rel('garden', 10.6, -17.4), rel('garden', -17.4, -4)];
const F = (id, isle, x, z, n, d, dh = 0) => { const p = w(isle, x, z); return { id, x: p[0], z: p[1], h: r2(I[isle].h + dh), n, d }; };
L.finds = [
  F('bell', 'arrive', 9.4, 4.6, 'جرس المرسى', 'يدقونه لكل مركب يوصل. اللي يسمعه يعرف إن فيه أحد جديد.'), F('sun', 'heart', -14.4, -17.4, 'المزولة', 'ظلها يمشي مع شمس المدينة. ما تأخرت دقيقة من يوم انبنت.'),
  F('wish', 'heart', -18.6, -9.6, 'ركن الأمنيات', 'كل فانوس يطير فيه أمنية. وواحد منهم ضيّع طريقه وصار يتبع الناس.'), F('scale', 'market', -9.4, 33.4, 'ميزان السوق', 'أقدم شي بالسوق. يقولون يميل لو أحد كذب بالسعر.'),
  F('well', 'homes', -14.6, 1.6, 'بير الحي', 'أول شي انحفر هنا، والبيوت جت بعده تدوّر الموية.'), F('swing', 'garden', 15.4, 4.4, 'مرجيحة الحديقة', 'شخصين يكفون. والثالث يدف.'),
  { id: 'scope', x: 0, z: -95.6, h: 30.08, n: 'منظار القمة', d: 'من هنا تشوف كل حي، وتشوف وين فاتك.' }, F('mirror', 'studio', 10.4, 11.4, 'مراية المشغل', 'تشوف فيها نفسك مثل ما يشوفونك الناس.'),
  F('notes', 'cafe', 0, 19.4, 'البلاط اللي يغني', 'ثمان بلاطات. امشِ عليها من الواطي للعالي، بدون ما تغلط.'), F('stone', 'secret', 2.6, 1.6, 'حجر الجزيرة المنسية', 'منقوش عليه: كل شي يرجع مكانه، حتى اللي ضاع.')
];
{ const a = 2.12; L.pier = { a, len: 11, w: 2.8, r: r2(P.edge('arrive', a)) }; const e = L.pier.r + 11 + 2.6, X = Math.cos(a) * e, Z = 70 + Math.sin(a) * e; L.boat = { T: 158, dock: 26, path: [[r2(X), r2(Z)], [-36, 90], [-66, 80], [-92, 48], [-102, 2], [-94, -46], [-70, -84], [-36, -112], [0, -124], [40, -114], [74, -96], [92, -76], [116, -44], [133, 0], [122, 50], [103, 100], [70, 118], [30, 112], [4, 104]] }; }
{ const a = L.pier.a, r = L.pier.r; I.arrive.open = [[r2(Math.cos(a) * r), r2(Math.sin(a) * r), 3.4]]; }
for (const i of isles) { i.f = +(i.f || 0).toFixed(4); if (i.p && !i.p[0] && !i.p[1]) delete i.p; }
const J = JSON.stringify, body = Object.entries(L).map(([k, v]) => Array.isArray(v) ? `  "${k}": [\n${v.map(q => '    ' + J(q)).join(',\n')}\n  ]` : `  "${k}": ${J(v)}`).join(',\n');
if (require.main === module) { fs.writeFileSync(path.join(__dirname, '../public/realm/layout.json'), `{\n${body}\n}\n`); for (const B of P.bridges) console.log(`${B.a}→${B.b}`.padEnd(20), 'طول', B.len.toFixed(1), 'ميلان', ((Math.PI * B.rise + Math.abs(B.hb - B.ha)) / B.len).toFixed(2), 'بالنص', P.hy(B, .5).toFixed(1)); }
module.exports = { L, P };
