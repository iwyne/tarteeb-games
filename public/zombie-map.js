// خرايط «زومبي الديرة». كل خريطة 60×60م. نفس الملف للسيرفر والمتصفح. الشبكة ١م: blocked[i + j*W] = 1 لو مسكّرة.
// hara: الحارة (الأصلية) · souq: السوق الشعبي · train: محطة القطار · hosp: المستشفى
(function (root) {
  const W = 60, H = 60;
  function make(id, n, layout) {
    const R = []; // [x0, z0, x1, z1, النوع، الارتفاع، رقم]
    const add = (x0, z0, x1, z1, k, h = 0) => R.push([x0, z0, x1, z1, k, h, R.length]);
    const L = layout(add, R), SHOPS = L.SHOPS, ENTRY = L.ENTRY, SPAWN = L.SPAWN;
    const SOLID = new Set(['house', 'mosque', 'shop', 'kiosk', 'pump', 'pillar', 'tankleg', 'fence', 'car', 'dump', 'island', 'stall', 'train', 'hall']);
    const S = R.filter(r => SOLID.has(r[4]));
    const blocked = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i + .5, z = j + .5; if (S.some(r => x > r[0] - .25 && x < r[2] + .25 && z > r[1] - .25 && z < r[3] + .25)) blocked[i + j * W] = 1; }
    const free = (i, j) => i >= 0 && j >= 0 && i < W && j < H && !blocked[i + j * W];
    function walk(x, z, r = .35) {
      if (x < r || z < r || x > W - r || z > H - r) return false;
      for (const b of S) if (x + r > b[0] && x - r < b[2] && z + r > b[1] && z - r < b[3]) return false;
      return true;
    }
    // كم يمشي الرصاص قبل ما يصدم جدار (خطوات ربع متر)، الأشياء الواطية (سيارة، حاوية، سور) ما توقف الرصاص
    const HIGH = S.filter(r => r[5] >= 2 && r[4] !== 'pillar' && r[4] !== 'tankleg');
    function rayLen(x, z, dx, dz, max) {
      for (let t = .3; t < max; t += .25) { const px = x + dx * t, pz = z + dz * t; if (px < 0 || pz < 0 || px > W || pz > H) return t; for (const b of HIGH) if (px > b[0] && px < b[2] && pz > b[1] && pz < b[3]) return t; }
      return max;
    }
    // نقاط مفتوحة (للقطع والأوراق والصناديق) لو الخريطة ما حددتها: خلايا يوصلها اللاعب ومتباعدة
    const reach = new Uint8Array(W * H); { const q = []; const s0 = (SPAWN[0][0] | 0) + (SPAWN[0][1] | 0) * W; reach[s0] = 1; q.push(s0); for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = (k / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (free(x, z) && !reach[x + z * W]) { reach[x + z * W] = 1; q.push(x + z * W); } } } }
    let seed = id.length * 7919 + 13; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    function spread(n, gap, avoid = []) { const out = []; let tries = 0; while (out.length < n && tries++ < 6000) { const i = 2 + (rnd() * (W - 4) | 0), j = 2 + (rnd() * (H - 4) | 0), x = i + .5, z = j + .5; if (!reach[i + j * W] || !walk(x, z, .6)) continue; if (out.concat(avoid).some(p => Math.hypot(p[0] - x, p[1] - z) < gap)) continue; if (SHOPS.some(s => x > s.x0 - 1 && x < s.x1 + 1 && z > s.z0 - 1 && z < s.z1 + 1)) continue; out.push([x, z]); } return out; }
    const meta = L.meta; meta.parts = meta.parts || spread(6, 14, SPAWN); meta.notes = meta.notes || spread(12, 6); meta.crates = meta.crates || spread(8, 8, SPAWN);
    return { id, n, W, H, R, S, SHOPS, ENTRY, SPAWN, blocked, free, walk, rayLen, reach, meta, deco: L.deco || {} };
  }
  // ===== الحارة =====
  const hara = make('hara', 'الحارة', add => {
    const blocks = (qx, qz) => [[qx + 1, qz + 1, qx + 12, qz + 12], [qx + 15, qz + 1, qx + 26, qz + 12], [qx + 1, qz + 15, qx + 12, qz + 26], [qx + 15, qz + 15, qx + 26, qz + 26]];
    const HS = [4.2, 3.4, 5, 3.8, 4.6, 3.2, 4.8, 3.6];
    let hn = 0; const house = b => add(b[0], b[1], b[2], b[3], 'house', HS[hn++ % HS.length]);
    // شمال غرب: ٣ بيوت + المسجد
    const nw = blocks(0, 0); house(nw[0]); house(nw[1]); house(nw[2]); add(16, 16, 26, 26, 'mosque', 4.5);
    // شمال شرق: البقالة جنوب غرب الحي (واجهتها على الشارع)
    const ne = blocks(33, 0); house(ne[0]); house(ne[1]); house(ne[3]); add(35, 18, 45, 26, 'shop', 4); add(35, 15, 45, 17.4, 'house', 3.2);
    // جنوب شرق: المحطة مفتوحة + بيوت
    const se = blocks(33, 33); house(se[1]); house(se[2]); house(se[3]);
    add(41.5, 41.5, 45, 45, 'kiosk', 3.2); add(37.2, 37.4, 38.2, 38.4, 'pump', 1.6); add(40.2, 37.4, 41.2, 38.4, 'pump', 1.6); add(37.2, 40.4, 38.2, 41.4, 'pump', 1.6);
    for (const [x, z] of [[35.6, 35.6], [42.6, 35.6], [35.6, 42.6]]) add(x, z, x + .4, z + .4, 'pillar', 4.2);
    // جنوب غرب: الملعب (مفتوح) + خزان الماي
    for (const [x, z] of [[6, 52], [8.4, 52], [6, 54.4], [8.4, 54.4]]) add(x, z, x + .4, z + .4, 'tankleg', 5);
    add(1, 34, 26, 35, 'fence', 1.1); add(25, 35, 26, 44, 'fence', 1.1); add(25, 48, 26, 59, 'fence', 1.1); // سور الملعب بفتحات
    // سيارات واقفة وحاويات (سواتر)
    for (const [x0, z0, x1, z1] of [[27.3, 5, 29.3, 9.4], [30.7, 14, 32.7, 18.4], [30.7, 44, 32.7, 48.4], [27.3, 50, 29.3, 54.4], [6, 27.3, 10.4, 29.3], [18, 30.7, 22.4, 32.7], [47, 27.3, 51.4, 29.3], [52, 30.7, 56.4, 32.7]]) add(x0, z0, x1, z1, 'car', 1.8);
    for (const [x, z] of [[12.9, 4], [46.9, 20], [12.9, 46], [46.9, 50], [55, 13.5]]) add(x, z, x + 1.2, z + 1.8, 'dump', 1.3);
    add(28.4, 28.4, 31.6, 31.6, 'island', .5); // الدوّار
    const SHOPS = [{ n: 'بقالة الحارة', x0: 35, z0: 26.1, x1: 45, z1: 28.6, cx: 40, cz: 27.2 }, { n: 'المحطة', x0: 40.5, z0: 39.8, x1: 45, z1: 41.4, cx: 43, cz: 40.6 }];
    // مداخل الزومبي: أطراف الشوارع والسكيك
    const ENTRY = [[30, .8], [.8, 30], [59.2, 30], [30, 59.2], [13.5, .8], [.8, 13.5], [46.5, .8], [59.2, 13.5], [59.2, 46.5], [46.5, 59.2], [.8, 46.5], [13.5, 59.2]];
    const SPAWN = [[30, 34.5], [31.5, 35.5], [28.5, 35.5], [30, 36.5], [32.5, 34.5], [27.5, 34.5], [31, 37.5], [29, 37.5]];
    return { SHOPS, ENTRY, SPAWN, meta: { home: [30, 36], car: [47, 27.3, 51.4, 29.3], carStart: [49.2, 31.2, -Math.PI / 2], exit: [.8, 30], obj: [21, 27], door: [[20, 26], [21, 26], [22, 26]], objN: 'باب المسجد', parts: [[3, 56], [13.5, 20], [10, 45], [4, 30], [30, 3], [30, 57]], notes: [[22, 30], [38, 30], [13.5, 30], [46, 30], [30, 22], [30, 38], [39.6, 39.6], [10, 45], [4, 30], [30, 57], [13.5, 20], [30, 3]], crates: [[30, 22], [22, 30], [38, 30], [30, 38], [13, 47], [40, 37], [13.5, 30], [46, 30]] },
      deco: { roads: [[6, 80, 30, 30, 0], [80, 6, 30, 30, 1]], hara: 1 } };
  });
  // ===== السوق الشعبي: بسطات ومظلات، مسجد قديم، ونافورة بالساحة =====
  const souq = make('souq', 'السوق الشعبي', add => {
    const HS = [4.6, 3.6, 5.2, 4, 4.8, 3.4]; let hn = 0; const house = (a, b, c, d) => add(a, b, c, d, 'house', HS[hn++ % HS.length]);
    // شمال غرب: المسجد القديم + بيوت
    house(1, 1, 12, 12); house(15, 1, 25, 11); house(1, 15, 11, 25); add(14, 14, 25, 25, 'mosque', 4.5);
    // شمال شرق: السوق المغطى (بسطات بينها ممرات)
    for (let x = 35; x <= 55; x += 5) for (const z of [3, 8.5, 14]) add(x, z, x + 2.6, z + 2.2, 'stall', 1.7);
    add(36, 20, 46, 26, 'shop', 4); house(48, 19, 59, 26);
    // جنوب شرق: بيوت بسكيك
    house(35, 35, 46, 46); house(49, 35, 59, 46); house(35, 49, 46, 59); house(49, 49, 59, 59);
    // جنوب غرب: الساحة والنافورة وبسطات متفرقة
    add(9, 44, 14, 49, 'island', .5);
    for (const [x, z] of [[3, 37], [19, 37], [3, 54], [19, 54], [11, 37]]) add(x, z, x + 2.6, z + 2.2, 'stall', 1.7);
    for (const [x0, z0, x1, z1] of [[27.3, 6, 29.3, 10.4], [30.7, 46, 32.7, 50.4], [8, 27.3, 12.4, 29.3], [47, 27.3, 51.4, 29.3], [18, 30.7, 22.4, 32.7]]) add(x0, z0, x1, z1, 'car', 1.6);
    for (const [x, z] of [[12.9, 4], [46.9, 47], [24, 44]]) add(x, z, x + 1.2, z + 1.8, 'dump', 1.3);
    const SHOPS = [{ n: 'دكان السوق', x0: 36, z0: 26.1, x1: 46, z1: 28.6, cx: 41, cz: 27.2 }, { n: 'بسطة العم', x0: 2.5, z0: 34.6, x1: 6, z1: 36.6, cx: 4.3, cz: 35.6 }];
    const ENTRY = [[30, .8], [.8, 30], [59.2, 30], [30, 59.2], [13, .8], [.8, 13], [45.5, .8], [59.2, 47.5], [47.5, 59.2], [.8, 45], [13, 59.2]];
    const SPAWN = [[30, 34.5], [31.5, 35.5], [28.5, 35.5], [30, 36.5], [32.5, 34.5], [27.5, 34.5], [31, 37.5], [29, 37.5]];
    return { SHOPS, ENTRY, SPAWN, meta: { home: [30, 36], car: [47, 27.3, 51.4, 29.3], carStart: [49.2, 31.2, -Math.PI / 2], exit: [.8, 30], obj: [19.5, 26], door: [[18, 25], [19, 25], [20, 25]], objN: 'باب المسجد القديم' },
      deco: { roads: [[6, 80, 30, 30, 0], [80, 6, 30, 30, 1]], lamps: [[26.6, 10, 1, 0], [33.4, 20, -1, 0], [26.6, 44, 1, 0], [33.4, 52, -1, 0], [10, 26.6, 0, 1], [22, 33.4, 0, -1], [40, 33.4, 0, -1], [52, 26.6, 0, 1]],
        fires: [[13, 26.4], [34, 40], [24, 40], [46.5, 33.6]], bodies: [[26, 18, .3], [34, 44, 1.2], [6, 33.6, 1.5], [52, 33.8, .4]], ground: 0x3a2a1e } };
  });
  // ===== محطة القطار: قطارات واقفة على سكتين، ورصيف، ومبنى المحطة =====
  const train = make('train', 'محطة القطار', add => {
    for (const [a, b] of [[2, 16], [18, 32], [36, 50]]) add(a, 9, b, 12, 'train', 3.3);
    for (const [a, b] of [[8, 22], [40, 54]]) add(a, 15.5, b, 18.5, 'train', 3.3);
    for (let x = 6; x < 56; x += 8) add(x, 21.5, x + .5, 22, 'pillar', 4.2);
    add(18, 26, 42, 34, 'hall', 6); add(46, 26, 56, 32, 'shop', 3.6);
    for (const [a, b, c, d] of [[2, 48, 12, 58], [15, 48, 25, 58], [35, 48, 45, 58], [48, 48, 58, 58]]) add(a, b, c, d, 'house', 3.6 + ((a / 10) | 0) % 3 * .6);
    for (const [x0, z0, x1, z1] of [[8, 40.3, 12.4, 42.3], [36, 37, 40.4, 39], [42, 37, 46.4, 39], [48, 37, 52.4, 39]]) add(x0, z0, x1, z1, 'car', 1.6);
    for (const [x, z] of [[4, 26], [14, 36], [56, 36]]) add(x, z, x + 1.2, z + 1.8, 'dump', 1.3);
    add(2, 30, 14, 31, 'fence', 1.1);
    const SHOPS = [{ n: 'كشك المحطة', x0: 46, z0: 32.1, x1: 56, z1: 34.6, cx: 51, cz: 33.3 }];
    const ENTRY = [[.8, 43], [59.2, 43], [30, 59.2], [.8, 4], [59.2, 4], [30, .8], [.8, 21], [59.2, 21], [13.5, 59.2], [46.5, 59.2]];
    const SPAWN = [[30, 37], [31.5, 38], [28.5, 38], [30, 39], [32.5, 37], [27.5, 37], [31, 40], [29, 40]];
    return { SHOPS, ENTRY, SPAWN, meta: { home: [30, 38], car: [8, 40.3, 12.4, 42.3], carStart: [10.2, 44.2, Math.PI / 2], exit: [59.2, 43], obj: [30, 35], door: [[29, 34], [30, 34], [31, 34]], objN: 'باب المحطة' },
      deco: { roads: [[80, 6, 30, 43, 1], [6, 26, 30, 47, 0]], rails: [10.5, 17], plat: [0, 19.5, 60, 24.5], sign: 'محطة الديرة', lamps: [[10, 39.6, 0, 1], [24, 39.6, 0, 1], [40, 46.4, 0, -1], [54, 46.4, 0, -1], [10, 23.5, 0, 1], [30, 23.5, 0, 1], [50, 23.5, 0, 1]],
        fires: [[4, 34], [56, 22], [26, 46.6], [44, 24]], bodies: [[20, 20, .3], [44, 36, 1.2], [6, 46, 1.5], [52, 21, .4], [33, 52, 1]], ground: 0x2a2826 } };
  });
  // ===== المستشفى: مبنى كبير، إسعافات، وخيام طوارئ =====
  const hosp = make('hosp', 'المستشفى', add => {
    add(14, 8, 46, 26, 'hall', 7);
    add(3, 12, 9, 18, 'island', .3); // مهبط هليكوبتر
    for (const [a, b, c, d] of [[2, 40, 14, 52], [18, 40, 28, 50], [32, 40, 42, 50], [2, 55, 12, 59]]) add(a, b, c, d, 'house', 3.8);
    for (const [x, z] of [[18, 53], [23, 53], [33, 53], [38, 53]]) add(x, z, x + 3, z + 3, 'stall', 2.2);
    for (const [x0, z0, x1, z1] of [[44, 30.3, 48.4, 32.3], [20, 27.3, 24.4, 29.3], [36, 27.3, 40.4, 29.3], [45, 41, 49.4, 43], [45, 45, 49.4, 47], [45, 49, 49.4, 51], [51, 2, 53, 6.4]]) add(x0, z0, x1, z1, 'car', 1.6);
    add(2, 28, 10, 34, 'shop', 3.4);
    for (const [x, z] of [[47, 10], [10, 4], [30, 37]]) add(x, z, x + 1.2, z + 1.8, 'dump', 1.3);
    add(14, 36.5, 46, 37.3, 'fence', 1.1);
    const SHOPS = [{ n: 'الصيدلية', x0: 10.1, z0: 28, x1: 12.6, z1: 34, cx: 11.3, cz: 31 }];
    const ENTRY = [[.8, 33], [59.2, 33], [53, .8], [53, 59.2], [.8, 4], [30, .8], [.8, 37.5], [30, 59.2], [16, 59.2]];
    const SPAWN = [[30, 32], [31.5, 33], [28.5, 33], [30, 34], [32.5, 32], [27.5, 32], [31, 35], [29, 35]];
    return { SHOPS, ENTRY, SPAWN, meta: { home: [30, 33], car: [44, 30.3, 48.4, 32.3], carStart: [46.2, 33.2, -Math.PI / 2], exit: [.8, 33], obj: [30, 27], door: [[29, 26], [30, 26], [31, 26]], objN: 'باب الطوارئ' },
      deco: { roads: [[80, 6, 30, 33, 1], [6, 80, 53, 30, 0]], sign: 'مستشفى الديرة', cross: 1, lamps: [[16, 29.6, 0, 1], [30, 36.4, 0, -1], [44, 29.6, 0, 1], [49.6, 14, 1, 0], [56.4, 44, -1, 0], [8, 36.4, 0, -1]],
        fires: [[12, 38], [44, 38], [56, 20], [6, 22]], bodies: [[30, 29.5, .2], [12, 30, 1.4], [50, 36, .5], [25, 52, 1.2], [6, 8, .3]], ground: 0x2e2c2a } };
  });
  const MAPS = { hara, souq, train, hosp };
  const api = Object.assign({}, hara, { MAPS, NAMES: Object.fromEntries(Object.values(MAPS).map(m => [m.id, m.n])), get: id => MAPS[id] || hara });
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZMAP = api;
})(typeof window !== 'undefined' ? window : globalThis);
