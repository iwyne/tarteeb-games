// خريطة «الغميضة»: بيت سعودي (مجلس، صالة، مطبخ، غرفة نوم، ممر، مخزن) وحوش. نفس الملف للسيرفر والمتصفح.
// الإحداثيات بالمتر: x يمين، z تحت. الجدران مستطيلات رفيعة، والأثاث [النوع، x، z، الدوران بالراديان].
(function (root) {
  const W = 32, H = 26, HOUSE = 14, WALL_H = 2.7, TH = .2;
  // ---- الأغراض: [الاسم، العرض، الارتفاع، العمق، يصلح تتنكر فيه؟، صلب (ما تمشي فيه)] ----
  const PT = {
    dallah: ['دلة', .26, .36, .22, 1], tray: ['صينية فناجين', .5, .1, .5, 1], mabkhara: ['مبخرة', .22, .32, .22, 1],
    masnad: ['مسند', .75, .5, .3, 1], tarraha: ['طراحة', 1.8, .14, .7, 1], tv: ['تلفزيون', 1.3, 1.3, .45, 1, 1],
    sofa: ['كنب', 2.2, .85, .9, 1, 1], armchair: ['كرسي كنب', .95, .85, .9, 1, 1], ctable: ['طاولة وسط', 1.2, .45, .7, 1, 1],
    plant: ['نبتة', .5, 1.15, .5, 1], fridge: ['ثلاجة', .8, 1.8, .7, 1, 1], stove: ['فرن', .7, .9, .65, 1, 1],
    counter: ['كاونتر', 2.4, .92, .65, 0, 1], pot: ['قدر', .5, .42, .5, 1], cooler: ['برّاد ماي', .36, 1.1, .36, 1],
    water: ['كرتون ماي', .45, .3, .3, 1], bucket: ['سطل', .32, .34, .32, 1], dtable: ['طاولة أكل', 1.6, .76, .9, 1, 1],
    chair: ['كرسي', .45, .9, .45, 1], bed: ['سرير', 1.7, .6, 2.1, 1, 1], wardrobe: ['دولاب', 1.6, 2.1, .6, 1, 1],
    dresser: ['تسريحة', 1.1, 1.5, .45, 1, 1], shoes: ['جزامة', 1, .9, .35, 1, 1], suitcase: ['شنطة سفر', .45, .65, .26, 1],
    tire: ['كفر', .65, .65, .24, 1], barrel: ['برميل', .58, .9, .58, 1], bike: ['سيكل', 1.6, .95, .4, 1],
    box: ['كرتون', .55, .45, .5, 1], palm: ['نخلة', 1.2, 4.5, 1.2, 0, 1], car: ['جيب', 4.7, 1.9, 2, 0, 1],
    grill: ['منقل', .9, .75, .45, 1], pchair: ['كرسي بلاستيك', .55, .85, .55, 1], jerry: ['جالون', .3, .45, .22, 1],
    lamp: ['أباجورة', .4, 1.5, .4, 1], dates: ['صحن تمر', .3, .1, .3, 1], thermos: ['ترمس', .16, .34, .16, 1],
    tent: ['بيت شعر', 4.4, 2.3, 3.2, 0, 1], washer: ['غسالة', .65, .9, .62, 1, 1], broom: ['مكنسة', .3, 1.3, .3, 1],
    pillow: ['مخدة', .6, .2, .4, 1], quran: ['حامل مصحف', .4, .5, .35, 1], ac: ['مكيف', 1, .3, .25, 0], rug: ['زولية', 1, .01, 1, 0], gas: ['دبة غاز', .32, .6, .32, 1]
  };
  // ---- الغرف (للأرضية وأسماء الأماكن) ----
  const ROOMS = [
    { n: 'المجلس', x0: 0, z0: 0, x1: 12, z1: 8, f: 'carpet' }, { n: 'الصالة', x0: 12, z0: 0, x1: 24, z1: 8, f: 'marble' },
    { n: 'المطبخ', x0: 24, z0: 0, x1: 32, z1: 8, f: 'tile' }, { n: 'غرفة النوم', x0: 0, z0: 8, x1: 12, z1: 14, f: 'wood' },
    { n: 'الممر', x0: 12, z0: 8, x1: 22, z1: 14, f: 'marble' }, { n: 'المخزن', x0: 22, z0: 8, x1: 32, z1: 14, f: 'concrete' },
    { n: 'الحوش', x0: 0, z0: 14, x1: 32, z1: H, f: 'sand' }
  ];
  // ---- الجدران: خطوط مع فتحات أبواب ----
  const WALLS = [];
  const hw = (z, x0, x1, gaps = []) => { let a = x0; for (const [g0, g1] of gaps.slice().sort((a, b) => a[0] - b[0]).concat([[x1, x1]])) { if (g0 > a) WALLS.push([a, z - TH / 2, g0, z + TH / 2]); a = g1; } };
  const vw = (x, z0, z1, gaps = []) => { let a = z0; for (const [g0, g1] of gaps.slice().sort((a, b) => a[0] - b[0]).concat([[z1, z1]])) { if (g0 > a) WALLS.push([x - TH / 2, a, x + TH / 2, g0]); a = g1; } };
  hw(0, 0, W); vw(0, 0, H); vw(W, 0, H); hw(H, 0, W); // السور الخارجي
  hw(HOUSE, 0, W, [[16, 18], [4, 6]]); // واجهة البيت: الباب الرئيسي، وباب غرفة النوم على الحوش
  hw(8, 0, 12); hw(8, 12, 24, [[15, 17.4]]); hw(8, 24, 32, [[26.5, 28.5]]);
  vw(12, 0, 8, [[3, 5]]); vw(12, 8, 14, [[10, 12]]); vw(24, 0, 8, [[3, 5]]); vw(22, 8, 14, [[10, 12]]);
  // ---- الأثاث ----
  const P = Math.PI, h = P / 2, F = [];
  const add = (k, x, z, r = 0, y = 0) => F.push([k, x, z, r, y]);
  // المجلس: جلسة أرضية على الجدران، زوالي، دلال، مبخرة، تلفزيون
  for (let x = 1.2; x < 11; x += 1.9) { add('tarraha', x, .55, 0); add('masnad', x - .45, .3, 0); add('masnad', x + .45, .3, 0); }
  for (let z = 1.8; z < 7.4; z += 1.9) { add('tarraha', .55, z, h); add('masnad', .3, z - .45, h); add('masnad', .3, z + .45, h); }
  for (let z = 6.2; z < 7.4; z += 1.9) add('tarraha', 11.4, z, -h);
  add('rug', 6, 4, 0); add('tray', 4.5, 3.6); add('dallah', 4.3, 3.4); add('dallah', 4.7, 3.8, 1); add('thermos', 4.9, 3.4); add('dates', 4.6, 4.3);
  add('mabkhara', 7.2, 4.6); add('tv', 6, 7.55, P); add('ac', 6, .15, 0, 2.2); add('quran', 9.8, 1.2, 0); add('plant', 11.3, .6); add('dallah', 8.2, 2.8, 2); add('pillow', 2.5, 5.2, .4);
  // الصالة: كنب، طاولة، تلفزيون
  add('sofa', 15, .7, 0); add('sofa', 12.75, 2.2, h); add('armchair', 19.5, 1, -.3); add('armchair', 21, 4, -h); add('ctable', 16, 3); add('rug', 17, 3.6, 0);
  add('tv', 17, 7.5, P); add('plant', 23.3, .6); add('plant', 12.7, 7.3); add('lamp', 23.3, 2.3); add('dates', 16.2, 3); add('tray', 15.6, 2.9);
  add('ac', 18, .15, 0, 2.2); add('box', 22.8, 6.8, .3); add('pillow', 14.6, .8, .2); add('suitcase', 13.2, 6.6, .5);
  // المطبخ
  add('counter', 28, .45, 0); add('stove', 25, .45, 0); add('fridge', 31.5, .6, -h); add('cooler', 31.6, 2.3); add('dtable', 28, 4.5, 0);
  add('chair', 27.2, 3.8, 0); add('chair', 28.8, 3.8, 0); add('chair', 27.2, 5.2, P); add('chair', 28.8, 5.2, P); add('pot', 25.2, 6.6); add('pot', 29.5, .45, 0, .92);
  add('water', 31.4, 7.4); add('water', 30.9, 7.4); add('water', 31.15, 7.4, 0, .3); add('bucket', 24.6, 7.4); add('gas', 25.8, 7.5); add('washer', 31.5, 6.2, -h); add('dallah', 27.4, .4, 0, .92); add('thermos', 28.2, 4.4, 0, .76);
  // غرفة النوم
  add('bed', 3, 10.4, 0); add('pillow', 2.6, 9.5); add('pillow', 3.4, 9.5); add('wardrobe', 9, 8.5, 0); add('dresser', 11.5, 12, -h); add('lamp', 1, 8.6); add('suitcase', 6.5, 13.4, .2);
  add('rug', 6.5, 11.5, 0); add('box', 1, 13.3); add('shoes', 8.6, 13.6, P); add('chair', 10.6, 12, h); add('quran', 5.2, 8.5, 0);
  // الممر
  add('shoes', 13.2, 13.6, P); add('plant', 21.4, 8.6); add('suitcase', 20.5, 13.4, .1); add('suitcase', 20, 13.5, -.2); add('box', 13, 8.6); add('chair', 19, 8.5, 0); add('broom', 21.6, 13.6);
  // المخزن
  add('box', 23, 8.7); add('box', 23.6, 8.7, .4); add('box', 23.3, 8.7, .2, .45); add('tire', 31.3, 9, h); add('tire', 31.3, 9.6, h); add('tire', 31.3, 10.6, h); add('barrel', 30.8, 13.2); add('bike', 26, 13.4, 0);
  add('water', 29, 8.5); add('water', 29.5, 8.5); add('jerry', 24.5, 13.5); add('jerry', 24.9, 13.5, .5); add('gas', 23, 13.4); add('bucket', 27.5, 8.5); add('broom', 31.6, 13.6); add('box', 28, 11.3, .8); add('suitcase', 25.5, 9, .4); add('pot', 23, 11);
  // الحوش
  add('palm', 3, 18); add('palm', 9, 23.5); add('palm', 29.5, 17); add('car', 22, 22.5, 0); add('tent', 6.5, 21.5, 0); add('grill', 12.5, 17.8, 0); add('pchair', 11.3, 19, .4); add('pchair', 13.5, 19.3, -.5); add('pchair', 12.4, 20, 3);
  add('jerry', 14.4, 15.3); add('barrel', 31, 25); add('tire', 26, 15.2, .3); add('bike', 16, 25.3, .1); add('cooler', 18.8, 15.3); add('box', 30.5, 15.3); add('water', 19.5, 15.3); add('water', 20, 15.3); add('plant', 15.4, 15.3); add('plant', 18.6, 25.4);
  add('pchair', 5.3, 21.2, .2); add('pchair', 7.7, 21.2, -.2); add('tray', 6.5, 21.6); add('dallah', 6.3, 21.5); add('mabkhara', 6.9, 22.2); add('bucket', 1.5, 15.5); add('barrel', .8, 25);
  const PROPS = F.map(([k, x, z, r, y], i) => ({ i, k, x, z, r, y }));
  const roomAt = (x, z) => ROOMS.find(m => x >= m.x0 && x < m.x1 && z >= m.z0 && z < m.z1) || null;
  // مستطيل الغرض بعد الدوران (تقريب: نلف العرض والعمق حسب أقرب ربع دورة)
  const foot = p => { const t = PT[p.k], q = Math.round(((p.r || 0) / h) % 2 + 2) % 2 === 1; const w = q ? t[3] : t[1], d = q ? t[1] : t[3]; return [p.x - w / 2, p.z - d / 2, p.x + w / 2, p.z + d / 2]; };
  const SOLID = PROPS.filter(p => PT[p.k][5] && !p.y).map(foot);
  const hitRect = (x, z, r, b) => x + r > b[0] && x - r < b[2] && z + r > b[1] && z - r < b[3];
  // تقدر تمشي هنا؟ (الجدران دايم، والأثاث الكبير لو solid)
  function walk(x, z, r = .28, solid = true) {
    if (!(x > r && z > r && x < W - r && z < H - r)) return false;
    for (const b of WALLS) if (hitRect(x, z, r, b)) return false;
    if (solid) for (const b of SOLID) if (hitRect(x, z, r * .6, b)) return false;
    return true;
  }
  const SPAWN = { hide: [[17, 11], [16, 10], [18, 12], [15, 12], [19, 10.5], [17.5, 9.5]], seek: [[27, 24], [28.5, 24], [25.5, 24], [27, 22.8]] };
  const DIS = Object.keys(PT).filter(k => PT[k][4]);
  const api = { W, H, HOUSE, WALL_H, TH, PT, ROOMS, WALLS, PROPS, SOLID, SPAWN, DIS, walk, roomAt, foot };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HIDEMAP = api;
})(typeof window !== 'undefined' ? window : globalThis);
