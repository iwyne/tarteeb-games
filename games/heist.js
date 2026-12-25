// قصة التيم: سرقة المتحف (تعاونية، من 1 إلى 8). أربع أدوار، وكل واحد يشوف شي ما يشوفه غيره:
//  thief  اللص: يتحرك بالمتحف، يشوف حوله بس.        look  المراقب: يشوف الحراس كلهم، يعلّم ويصفّر.
//  hack   الهكر: يفتح الأبواب ويطفي الكاميرات والليزر. drive السائق: معه المخطط (الأصلية، رموز الخزنة، البوابات) ويحرك السيارة.
// أي دور ما عنده لاعب حقيقي يمسكه بوت، والمعلومات اللي عنده تطلع مكتوبة للكل. من 5 إلى 8: لصوص زيادة.
// 3 فصول: المعرض، الخزنة، الهروب. عندكم 3 محاولات لكل القصة.
const SCALE = +process.env.HEIST_SCALE || 1;
const TICK = 100, ROLES = ['thief', 'look', 'hack', 'drive'];
const WALK = 3, RUN = 4.7, SEE = 4.6, HALF = 0.62, CAM_R = 5, CAM_HALF = 0.5, LIVES = 3;
const DN = { A: 'أ', B: 'ب', C: 'ج', D: 'د' }, LN = { x: 1, y: 2, z: 3 };
const SYM = ['قمر', 'نجمة', 'صقر', 'نخلة', 'سيف', 'دلة', 'جمل', 'شمس'];
const COL = ['أحمر', 'أزرق', 'أخضر', 'ذهبي'], SHAPE = ['قناع', 'تاج', 'جرة', 'سيف'];
// # جدار، . أرض، S بداية، 1-3 بوابات، A-D أبواب، x y ليزر، o قطعة، V الخزنة
const CH = [
  { t: 'المعرض', time: 240, map: [
    '########################', '#S.....#.......#.......#', '#......#..o....#...o...#', '#......#.......#.......#', '#......#.......#.......#', '####A######B######C#####',
    '#......................1', '#......................#', '2......................#', '####D#######.######.####', '#......#.......#.......#', '#..o...#...o.......o...#', '#......#.......#.......#', '########################'],
    cams: [[12, 6, Math.PI / 2]], guards: [{ w: [[3, 7], [20, 7]], s: 1.5 }, { w: [[10, 11], [21, 11], [19, 8], [12, 8]], s: 1.4 }] },
  { t: 'الخزنة', time: 260, map: [
    '########################', '#S....#........x.......#', '#.....#..o.....x...V...#', '#.....A........x.......#', '#.....#........#.......#', '###.########B###########',
    '#..........y...........1', '#..........y...........#', '#..........y...........#', '####.####C#########.####', '#.......#......#.......#', '2.......#..o...D...o...#', '#.......#......#.......#', '########################'],
    cams: [[10, 1, Math.PI / 2], [21, 4, Math.PI]], guards: [{ w: [[2, 7], [9, 7]], s: 1.5 }, { w: [[13, 7], [21, 7], [19, 11], [21, 12]], s: 1.6 }] },
  { t: 'الهروب', time: 170, map: [
    '########################', '#......#.......#.......3', '#..S...A.......x.......#', '#......#.......#.......#', '####.####.########.#####', '#......B.......y.......#', '#......#.......y.......#',
    '1......#...o...#.......#', '#......#.......#.......#', '###C######.#########.###', '#..........#...........#', '#.....o....D...........2', '#..........#....o......#', '########################'],
    cams: [[11, 1, Math.PI / 2], [18, 5, Math.PI / 2]], guards: [{ w: [[2, 6], [5, 8]], s: 1.8 }, { w: [[9, 6], [13, 8]], s: 1.8 }, { w: [[18, 6], [21, 8], [20, 11], [14, 11]], s: 2 }, { w: [[2, 11], [9, 10]], s: 1.7 }] }
];
const COST = { door: 24, laser: 26, cam: 18 }, OPEN = { door: 6000, laser: 5000, cam: 7000 };
const rnd = n => Math.random() * n | 0, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angd = (a, b) => Math.abs(((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);

module.exports = H => {
  const now = () => Date.now();
  const at = (g, x, y) => (g.map[y | 0] || '')[x | 0] || '#';
  const nm = (r, id) => (r.players.find(p => p.id === id) || {}).name || 'البوت';
  const dev = (g, id) => g.dev.find(d => d.id === id);
  const active = (d, t) => !(d.off > t); // off = لين متى مفتوح/مطفي
  const solid = (g, x, y, t) => { const c = at(g, x, y); return c === '#' || c === 'V' || c === 'o' || (DN[c] && active(dev(g, c), t)); };
  const opaque = (g, x, y, t) => { const c = at(g, x, y); return c === '#' || (DN[c] && active(dev(g, c), t)); };
  function los(g, a, b, t) { const d = dist(a, b), n = Math.ceil(d * 5); for (let i = 1; i < n; i++) if (opaque(g, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, t)) return false; return true; }
  const say = (r, who, text, k) => { const g = r.g; H.cast(r, { t: 'gnet', g: 'heist', k: 'say', who, text, c: k || '' }); if (g) { g.feed.push({ who, text, c: k || '' }); if (g.feed.length > 6) g.feed.shift(); } };
  const fx = (r, k, o) => H.cast(r, { t: 'gnet', g: 'heist', k, ...o });
  const human = (r, role) => { const g = r.g; return r.players.some(p => !p.bot && p.online !== false && g.roles[p.id] === role); };
  // أقصر طريق (يحسب الأبواب والليزر كأنها مفتوحة)
  function path(g, a, goal, avoid) {
    const W = 24, k = (x, y) => y * W + x, s = k(a.x | 0, a.y | 0), prev = new Map([[s, -1]]), q = [s];
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % W, y = c / W | 0;
      if (goal(x, y)) { const out = []; for (let p = c; p !== s && p >= 0; p = prev.get(p)) out.unshift([p % W + .5, (p / W | 0) + .5]); return out; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, n = k(nx, ny), ch = at(g, nx, ny); if (nx < 0 || ny < 0 || nx >= W || prev.has(n)) continue; if ('#Vo'.includes(ch)) continue; if (avoid && avoid(nx, ny)) continue; prev.set(n, c); q.push(n); }
    }
    return null;
  }
  const thieves = g => Object.values(g.th);

  function load(r, ci) {
    const g = r.g, C = CH[ci]; g.ci = ci; g.map = C.map; g.dev = []; g.items = []; g.gates = []; g.safe = null; let S = [2, 2];
    const seen = {};
    C.map.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === 'S') S = [x + .5, y + .5];
      if (DN[c]) g.dev.push({ id: c, k: 'door', n: 'باب ' + DN[c], x: x + .5, y: y + .5, off: 0 });
      if (LN[c]) { if (!seen[c]) g.dev.push(seen[c] = { id: c, k: 'laser', n: 'ليزر ' + LN[c], x: x + .5, y: y + .5, off: 0 }); else { seen[c].y = y + .5 - .5 * 0; } }
      if (c === 'o') g.items.push({ x: x + .5, y: y + .5, c: 0, s: 0, got: false, bad: false });
      if (c === 'V') g.safe = { x: x + .5, y: y + .5, seen: false, open: false, got: false };
      if ('123'.includes(c)) g.gates.push({ n: +c, x: x + .5, y: y + .5 });
    }));
    C.cams.forEach(([x, y, a], i) => g.dev.push({ id: 'k' + (i + 1), k: 'cam', n: 'كاميرا ' + (i + 1), x: x + .5, y: y + .5, a0: a, a, off: 0 }));
    g.start = S; g.gates.sort((a, b) => a.n - b.n);
    // القطع: بالفصل الأول وحدة أصلية بس والباقي مزيّف. الفصول الثانية: غنايم زيادة
    const combos = H.shuffle(COL.flatMap((_, c) => SHAPE.map((_, s) => [c, s]))); g.items.forEach((it, i) => { [it.c, it.s] = combos[i]; it.bad = ci === 0; });
    g.real = null; if (ci === 0) { g.real = rnd(g.items.length); g.items[g.real].bad = false; }
    // الخزنة: 4 رموز على بابها، والسائق معه جدول الرموز
    if (g.safe) { const d = H.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); g.table = SYM.map((s, i) => [s, d[i]]); const pick = H.shuffle(SYM.map((_, i) => i)).slice(0, 4); g.safe.sym = pick; g.safe.code = pick.map(i => g.table[i][1]).join(''); } else g.table = null;
    g.guards = C.guards.map((G, i) => ({ i, x: G.w[0][0] + .5, y: G.w[0][1] + .5, a: 0, w: G.w, wi: 0, s: G.s, p: [], lure: null, look: 0, wait: 0 }));
    g.block = g.gates[rnd(g.gates.length)].n; g.car = g.block; g.carTo = null; g.blockAt = now() + 28000 * SCALE;
    g.energy = 100; g.lock = 0; g.whAt = 0; g.marks = []; g.goal = 'loot'; g.need = {};
    g.left = C.time * 1000 * SCALE; g.said = {};
    g.th = {}; let i = 0; r.players.forEach(p => { if (g.roles[p.id] === 'thief') g.th[p.id] = mkTh(p.id, S, i++); });
    if (!Object.keys(g.th).length) g.th.ai = mkTh('ai', S, 0);
  }
  const mkTh = (id, S, i) => ({ id, x: S[0], y: S[1] + (i % 3) * .5 - (i ? .3 : 0), a: 0, dx: 0, dy: 0, run: false, sus: 0, out: false, safe: now() + 2500, i, p: null, pt: 0, act: 0 });
  function begin(r, ci) {
    const g = r.g; load(r, ci); g.sub = 'brief'; g.ready = {}; g.last = now();
    H.setTimer(r, (ci ? 14000 : 40000) * SCALE, () => go(r));
    r.players.filter(p => p.bot).forEach(p => g.ready[p.id] = 1); H.push(r);
  }
  function go(r) {
    const g = r.g; if (!g || g.sub !== 'brief') return; g.sub = 'run'; g.last = now(); H.setTimer(r, 0, null);
    thieves(g).forEach(t => t.safe = now() + 2500); g.blockAt = now() + 28000 * SCALE;
    clearInterval(g.iv); g.iv = setInterval(() => { if (!H.alive(r) || r.g !== g) return clearInterval(g.iv); try { tick(r); } catch (e) { console.error('heist', e); } }, TICK);
    say(r, '', CH[g.ci].t + ': يلا!', 'go'); H.push(r);
  }
  // انكشفتوا: محاولة تروح والفصل ينعاد
  function alarm(r, why) {
    const g = r.g; if (g.sub !== 'run') return; g.lives--; g.alarms++; clearInterval(g.iv); fx(r, 'alarm', { why });
    H.log(r, 'إنذار! ' + why);
    if (g.lives <= 0) { g.sub = 'end'; g.why = why; H.setTimer(r, 2600, () => finish(r, false)); return H.push(r); }
    g.sub = 'caught'; g.why = why; H.setTimer(r, 4200 * SCALE, () => begin(r, g.ci)); H.push(r);
  }
  function clearCh(r) {
    const g = r.g; if (g.sub !== 'run') return; clearInterval(g.iv); g.loot += g.bag; g.bag = 0; g.used += CH[g.ci].time * 1000 * SCALE - g.left;
    if (g.ci >= CH.length - 1) { g.sub = 'end'; fx(r, 'win', {}); H.setTimer(r, 2600, () => finish(r, true)); return H.push(r); }
    g.sub = 'clear'; fx(r, 'clear', {}); H.setTimer(r, 4200 * SCALE, () => begin(r, g.ci + 1)); H.push(r);
  }
  function finish(r, ok) {
    const g = r.g; clearInterval(g.iv); g.win = ok; g.sub = 'over'; r.phase = 'over'; r.winner = ok ? 'التيم هرب بالغنيمة!' : 'انمسكتوا!';
    if (ok) H.win(r, r.players); H.setTimer(r, 0, null); H.log(r, ok ? `التيم خلّص القصة وباقي معه ${g.lives} محاولات` : 'الشرطة سبقتكم');
  }

  function hackDev(r, id) {
    const g = r.g, d = dev(g, id), t = now(); if (!d || !active(d, t) || g.energy < COST[d.k]) return false;
    g.energy -= COST[d.k]; d.off = t + OPEN[d.k]; fx(r, 'dev', { id, on: d.k }); return true;
  }
  function tryCode(r, code) {
    const g = r.g; if (!g.safe || g.safe.open || now() < g.lock) return;
    if (!g.safe.seen) return;
    if (code === g.safe.code) { g.safe.open = true; fx(r, 'safe', { ok: true }); say(r, '', 'الخزنة انفتحت، خذ الغنيمة', 'go'); }
    else { g.lock = now() + 6000 * SCALE; fx(r, 'safe', { ok: false }); noise(g, g.safe, 7); say(r, '', 'الرمز غلط، والحراس سمعوا صوت', 'bad'); }
  }
  function noise(g, p, rad) { g.guards.forEach(G => { if (dist(G, p) < rad) { G.lure = { x: p.x, y: p.y, till: now() + 7000 }; G.p = []; } }); }
  function whistle(r, x, y) { const g = r.g, t = now(); if (t < g.whAt) return; if (solid(g, x, y, t)) return; g.whAt = t + 11000 * SCALE; noise(g, { x, y }, 9); fx(r, 'whistle', { x, y }); }
  function carGo(r, n) { const g = r.g; if (!g.gates.some(q => q.n === n) || (g.carTo || g.car) === n) return; g.carTo = n; g.carAt = now() + 5000 * SCALE; g.car = 0; }

  // ===== حركة لص: يمسك القطع والخزنة ويطلع =====
  function moveTh(r, th, dt, t) {
    const g = r.g, l = Math.hypot(th.dx, th.dy); if (l < .1) return;
    const sp = (th.run ? RUN : WALK) * dt / Math.max(1, l), R = .28; th.a = Math.atan2(th.dy, th.dx);
    const ok = (x, y) => !solid(g, x - R, y - R, t) && !solid(g, x + R, y - R, t) && !solid(g, x - R, y + R, t) && !solid(g, x + R, y + R, t);
    const nx = Math.max(.3, Math.min(23.7, th.x + th.dx * sp)), ny = Math.max(.3, Math.min(13.7, th.y + th.dy * sp)); if (ok(nx, th.y)) th.x = nx; if (ok(th.x, ny)) th.y = ny;
    if (th.run) g.guards.forEach(G => { if (!G.lure && dist(G, th) < 3.6) G.lure = { x: th.x, y: th.y, till: t + 3500 }; });
  }
  function grab(r, th) { // زر «خذ»: أقرب قطعة أو الخزنة
    const g = r.g; if (th.out || g.sub !== 'run') return;
    if (g.safe && dist(th, g.safe) < 1.75) {
      if (!g.safe.seen) { g.safe.seen = true; fx(r, 'sym', {}); say(r, nm(r, th.id), 'لقيت الخزنة، عليها: ' + (human(r, 'thief') && human(r, 'hack') ? 'قولوا للهكر الرموز بالترتيب' : g.safe.sym.map(i => SYM[i]).join('، ')), 'th'); return; }
      if (g.safe.open && !g.safe.got) { g.safe.got = true; g.bag += 5; g.goal = 'exit'; fx(r, 'take', { x: g.safe.x, y: g.safe.y, big: 1 }); say(r, nm(r, th.id), 'أخذت الغنيمة الكبيرة! وين السيارة؟', 'th'); } return;
    }
    const it = g.items.filter(q => !q.got && dist(q, th) < 1.65).sort((a, b) => dist(a, th) - dist(b, th))[0]; if (!it) return;
    if (it.bad) return alarm(r, 'أخذتوا قطعة مزيّفة وعليها حساس');
    it.got = true; g.bag += g.ci === 0 ? 4 : 1; fx(r, 'take', { x: it.x, y: it.y, big: g.ci === 0 ? 1 : 0 });
    if (g.ci === 0) { g.goal = 'exit'; say(r, nm(r, th.id), 'أخذت الأصلية! أي بوابة؟', 'th'); }
  }

  // ===== البوتات =====
  function aiThief(r, th, dt, t) {
    const g = r.g; th.dx = th.dy = 0; th.run = false; if (th.out || t < th.act) return;
    if (g.ci === 2 && g.goal === 'loot') g.goal = 'exit';
    // الهدف
    let goal, near = null;
    if (g.goal === 'exit') { const q = g.gates.find(x => x.n === (g.carTo || g.car)) || g.gates[0]; if (g.block === q.n || g.carTo) { th.act = t + 500; return; } goal = (x, y) => x === (q.x | 0) && y === (q.y | 0); }
    else { const T = g.safe || g.items[g.real]; near = T; goal = (x, y) => Math.abs(x + .5 - T.x) + Math.abs(y + .5 - T.y) < 1.2; }
    if (near && dist(th, near) < 1.6) { if (near === g.safe && g.safe.seen && !g.safe.open) { th.act = t + 400; return; } grab(r, th); th.act = t + 900; return; }
    // خانة خطرة: قريبة من حارس، أو قدامه، أو على طريقه، أو تحت كاميرا شغالة
    const seenBy = (x, y, wide) => { if ('123'.includes(at(g, x, y)) && !goal(x, y)) return true; const c = { x: x + .5, y: y + .5 }; return g.guards.some(q => { const d = dist(q, c); if (d < 1.9 + wide) return true; if (d < SEE + .5 + wide && angd(Math.atan2(c.y - q.y, c.x - q.x), q.a) < HALF + .2 + wide * .4 && los(g, q, c, t)) return true; return wide > 0 && q.p.slice(0, 4).some(([X, Y]) => Math.hypot(X - c.x, Y - c.y) < 1.6); })
      || g.dev.some(k => k.k === 'cam' && active(k, t + 900) && (Math.hypot(x - cx, y - cy) < 3.2 || dist(k, th) < CAM_R + 2) && dist(k, c) < CAM_R + .3 && angd(Math.atan2(c.y - k.y, c.x - k.x), k.a0) < CAM_HALF + .85 && los(g, k, c, t)); };
    const cx = th.x | 0, cy = th.y | 0;
    if (t > th.pt || !th.p || !th.p.length) {
      th.pt = t + 450; th.flee = false;
      const pat = Math.max(0, .5 - (t - (th.okAt || t)) / 12000); // كل ما طوّل يصبر أقل
      th.p = path(g, th, goal, (x, y) => Math.hypot(x - cx, y - cy) < 8 && seenBy(x, y, pat)); if (th.p || !th.okAt) th.okAt = t;
      if (!th.p && (th.sus > 0 || seenBy(cx, cy, .6))) { th.p = path(g, th, (x, y) => !seenBy(x, y, .9) && !g.guards.some(q => los(g, q, { x: x + .5, y: y + .5 }, t) && dist(q, { x, y }) < 6), (x, y) => { const c = at(g, x, y); return (LN[c] || DN[c]) && active(dev(g, c), t); }); th.flee = true; }
    }
    th.run = th.sus > .25;
    if (!th.p || !th.p.length) return;
    const [px, py] = th.p[0]; if (Math.hypot(px - th.x, py - th.y) < .14) { th.p.shift(); return; }
    const c = at(g, px, py), D = (DN[c] || LN[c]) && dev(g, c); if (D && (active(D, t) || D.off - t < 700)) { if (g.need.id !== c) { g.need = { id: c, at: t }; say(r, 'اللص', (D.k === 'door' ? 'افتح ' : 'طفّ ') + D.n, 'th'); } return; }
    const l = Math.hypot(px - th.x, py - th.y); th.dx = (px - th.x) / l; th.dy = (py - th.y) / l;
  }
  function aiHack(r, t) {
    const g = r.g; if (t < (g.hAt || 0)) return; g.hAt = t + 350;
    for (const th of thieves(g)) { if (th.out) continue;
      const D = g.dev.filter(d => d.k !== 'cam' && active(d, t) && (d.k === 'door' ? dist(d, th) : nearLaser(g, d, th)) < 1.7)[0];
      if (D) { if (!D.want) D.want = t; else if (t - D.want > 900 * SCALE) { D.want = 0; if (hackDev(r, D.id)) say(r, 'الهكر', D.k === 'door' ? D.n + ' مفتوح 6 ثواني' : D.n + ' طافي 5 ثواني', 'hk'); } return; }
      const C = g.dev.find(d => d.k === 'cam' && active(d, t) && dist(d, th) < CAM_R + 2.5); if (C && g.energy > 60) { hackDev(r, C.id); return; } }
    if (g.safe && g.safe.seen && !g.safe.open) { g.cAt = g.cAt || t + 4000 * SCALE; if (t > g.cAt) { say(r, 'الهكر', 'كتبت الرمز ' + g.safe.code, 'hk'); tryCode(r, g.safe.code); } } else g.cAt = 0;
  }
  function nearLaser(g, d, th) { let m = 99; g.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === d.id) m = Math.min(m, Math.hypot(x + .5 - th.x, y + .5 - th.y)); })); return m; }
  function aiDrive(r, t) {
    const g = r.g; if (t < (g.dAt || 0)) return; g.dAt = t + 1200;
    if (g.ci === 0 && !g.said.item) { g.said.item = 1; const x = g.items[g.real]; say(r, 'السائق', `الأصلية: ${SHAPE[x.s]} ${COL[x.c]}، الباقي مزيّف`, 'dr'); }
    if (g.safe && g.safe.seen && !g.said.code) { g.said.code = 1; if (human(r, 'hack')) say(r, 'السائق', 'الرموز: ' + g.safe.sym.map(i => `${SYM[i]} = ${g.table[i][1]}`).join('، '), 'dr'); }
    if ((g.carTo || g.car) === g.block) { const th = thieves(g)[0], o = g.gates.filter(q => q.n !== g.block).sort((a, b) => dist(a, th) - dist(b, th))[0]; carGo(r, o.n); say(r, 'السائق', 'السيارة رايحة للبوابة ' + o.n, 'dr'); }
  }
  function aiLook(r, t) {
    const g = r.g; if (t < (g.lAt || 0)) return; g.lAt = t + 900;
    for (const th of thieves(g)) { if (th.out) continue; g.guards.forEach(G => { if (dist(G, th) < 7) mark(r, G.x, G.y, 'warn'); }); const G = g.guards.find(q => dist(q, th) < 3.8 && los(g, q, th, t)); if (G && t > g.whAt) { const o = g.guards.length && farSpot(g, th, G, t); if (o) { whistle(r, o.x, o.y); say(r, 'المراقب', 'صفّرت عشان يلفّون عنك', 'lk'); } } }
  }
  function farSpot(g, th, G, t) { for (let i = 0; i < 20; i++) { const a = Math.atan2(G.y - th.y, G.x - th.x) + (Math.random() - .5), q = { x: G.x + Math.cos(a) * (2 + Math.random() * 3), y: G.y + Math.sin(a) * (2 + Math.random() * 3) }; if (q.x > 1 && q.y > 1 && q.x < 23 && q.y < 13 && !solid(g, q.x, q.y, t)) return q; } return null; }
  function mark(r, x, y, k) { const g = r.g, t = now(); g.marks = g.marks.filter(m => m.till > t && !(m.k === 'warn' && k === 'warn' && Math.hypot(m.x - x, m.y - y) < 1.5)); g.marks.push({ x: +x.toFixed(1), y: +y.toFixed(1), k, till: t + (k === 'warn' ? 1300 : 5000) }); if (g.marks.length > 14) g.marks.shift(); }

  function tick(r) {
    const g = r.g, t = now(); if (g.sub !== 'run') return; const dt = Math.min(.25, (t - g.last) / 1000); g.last = t; g.left -= dt * 1000; g.energy = Math.min(100, g.energy + 9 * dt / SCALE);
    if (g.left <= 0) return alarm(r, 'خلص الوقت والشرطة وصلت');
    if (g.carTo && t > g.carAt) { g.car = g.carTo; g.carTo = null; fx(r, 'car', { n: g.car }); }
    if (t > g.blockAt) { g.blockAt = t + (g.ci === 2 ? 26000 : 45000) * SCALE; const o = g.gates.filter(q => q.n !== g.block && !thieves(g).some(h => !h.out && dist(h, q) < 5)); if (o.length) g.block = o[rnd(o.length)].n; else g.blockAt = t + 3000; }
    if (!human(r, 'hack')) aiHack(r, t); if (!human(r, 'drive')) aiDrive(r, t); if (!human(r, 'look')) aiLook(r, t);
    g.dev.forEach(d => { if (d.k === 'cam') d.a = d.a0 + Math.sin(t / 1900 + d.x) * .75; });
    // الحراس
    for (const G of g.guards) {
      if (G.lure && t > G.lure.till) { G.lure = null; G.p = []; }
      if (t < G.wait) { G.a = G.la + Math.sin((G.wait - t) / 420) * .9; continue; }
      if (!G.p.length) {
        const T = G.lure || { x: G.w[G.wi][0] + .5, y: G.w[G.wi][1] + .5 };
        if (dist(G, T) < .8) { if (G.lure) { G.wait = t + 1800; G.la = G.a; G.lure = null; } else { G.wi = (G.wi + 1) % G.w.length; G.wait = t + 1400; G.la = G.a; } continue; }
        G.p = path(g, G, (x, y) => x === (T.x | 0) && y === (T.y | 0)) || []; if (!G.p.length) { G.lure = null; G.wi = (G.wi + 1) % G.w.length; continue; }
      }
      const [px, py] = G.p[0], l = Math.hypot(px - G.x, py - G.y), sp = G.s * (G.lure ? 1.35 : 1) * dt;
      if (l <= sp) { G.x = px; G.y = py; G.p.shift(); } else { G.x += (px - G.x) / l * sp; G.y += (py - G.y) / l * sp; const ta = Math.atan2(py - G.y, px - G.x); let d = ((ta - G.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; G.a += d * Math.min(1, dt * 7); }
    }
    // اللصوص
    for (const th of thieves(g)) {
      if (th.out) continue; const p = r.players.find(q => q.id === th.id); if (!p || p.bot || p.online === false) aiThief(r, th, dt, t); moveTh(r, th, dt, t);
      const c = at(g, th.x, th.y); if (LN[c] && active(dev(g, c), t) && t > th.safe) return alarm(r, 'لمستوا الليزر');
      let seen = 0;
      if (t > th.safe) {
        for (const G of g.guards) { const d = dist(G, th); if (d < .75) seen = 9; else if (d < SEE && angd(Math.atan2(th.y - G.y, th.x - G.x), G.a) < HALF && los(g, G, th, t)) seen = Math.max(seen, 1.9 - d / SEE); }
        for (const C of g.dev) if (C.k === 'cam' && active(C, t)) { const d = dist(C, th); if (d < CAM_R && angd(Math.atan2(th.y - C.y, th.x - C.x), C.a) < CAM_HALF && los(g, C, th, t)) seen = Math.max(seen, .75); }
      }
      th.sus = seen ? Math.min(1, th.sus + seen * dt * 1.05) : Math.max(0, th.sus - dt * .55);
      if (th.sus >= 1) return alarm(r, `انكشف ${th.id === 'ai' ? 'اللص' : nm(r, th.id)}`);
      const q = g.gates.find(x => dist(x, th) < .85); if (q) {
        if (g.block === q.n) return alarm(r, `البوابة ${q.n} عليها شرطة`);
        if (g.ci === 2 || g.goal === 'exit') { if (g.car === q.n) { th.out = true; fx(r, 'out', { id: th.id }); } else if (t > (g.nc || 0)) { g.nc = t + 4000; say(r, '', `ما فيه سيارة عند البوابة ${q.n}`, 'bad'); } }
      }
    }
    if (thieves(g).length && thieves(g).every(x => x.out)) return clearCh(r);
    // الإرسال: كل دور ياخذ اللي يشوفه بس
    const ev = new Map(); r.players.concat(r.specs || []).forEach(p => { if (p.bot || p.online === false) return; const role = p.spec ? 'all' : g.roles[p.id]; let o = ev.get(role === 'thief' ? p.id : role); if (!o) ev.set(role === 'thief' ? p.id : role, o = snap(r, p, role, t)); H.sendTo(p, o); });
  }
  const f1 = x => Math.round(x * 100) / 100;
  function snap(r, p, role, t) {
    const g = r.g, o = { t: 'gnet', g: 'heist', k: 's', left: Math.max(0, Math.round(g.left / 1000)), th: thieves(g).filter(x => !x.out).map(x => [x.id, f1(x.x), f1(x.y), f1(x.a), f1(x.sus), x.i]), goal: g.goal };
    const gd = G => [G.i, f1(G.x), f1(G.y), f1(G.a), G.lure ? 1 : 0], dv = d => [d.id, active(d, t) ? 0 : Math.ceil((d.off - t) / 100) / 10, d.k === 'cam' ? f1(d.a) : 0];
    if (role === 'thief') { const me = g.th[p.id]; if (me) { o.gd = g.guards.filter(G => dist(G, me) < 5.2 && los(g, me, G, t)).map(gd); o.dv = g.dev.filter(d => d.k === 'laser' ? nearLaser(g, d, me) < 6 : dist(d, me) < 6).map(dv); o.mk = g.marks.filter(m => m.till > t).map(m => [m.x, m.y, m.k]); o.out = me.out; } else o.gd = o.dv = []; }
    if (role === 'look' || role === 'all') { o.gd = g.guards.map(gd); o.dv = g.dev.map(dv); o.mk = g.marks.filter(m => m.till > t).map(m => [m.x, m.y, m.k]); o.wh = Math.max(0, Math.ceil((g.whAt - t) / 1000)); }
    if (role === 'hack' || role === 'all') { o.dv = g.dev.map(dv); o.en = Math.round(g.energy); o.lk = Math.max(0, Math.ceil((g.lock - t) / 1000)); if (role === 'hack') delete o.th; }
    if (role === 'drive' || role === 'all') { o.car = g.car; o.to = g.carTo; o.block = g.block; o.bl = Math.max(0, Math.ceil((g.blockAt - t) / 1000)); if (role === 'drive') delete o.th; }
    return o;
  }

  return {
    min: 1, max: 8, CH, _path: path,
    start(r) {
      clearInterval(r.g && r.g.iv);
      const g = r.g = { ci: 0, lives: LIVES, alarms: 0, loot: 0, bag: 0, used: 0, roles: {}, ready: {}, feed: [], sub: 'brief', iv: 0, win: null, why: '' };
      const hs = H.shuffle(r.players.filter(p => !p.bot)), bs = r.players.filter(p => p.bot);
      hs.concat(bs).forEach((p, i) => { g.roles[p.id] = i < 4 ? ROLES[i] : 'thief'; });
      r.winner = null; r.phase = 'play'; H.log(r, 'قصة التيم: ثلاث فصول، وكل واحد له دور'); begin(r, 0);
    },
    act(r, p, m) {
      const g = r.g; if (!g || r.phase !== 'play') return 'quiet'; const role = g.roles[p.id], t = now();
      if (m.t !== 'hs') return 'quiet';
      if (m.k === 'mv') { const th = g.th[p.id]; if (!th || g.sub !== 'run') return 'quiet'; const x = +m.x || 0, y = +m.y || 0, l = Math.hypot(x, y); th.dx = l > 1 ? x / l : x; th.dy = l > 1 ? y / l : y; th.run = !!m.r; return 'quiet'; }
      if (!H.rate(p, 'hs' + m.k, 140)) return 'quiet';
      if (m.k === 'role' && g.sub === 'brief' && ROLES.includes(m.v)) { // تبديل الدور: لو ماسكه بوت أو ما خلص جاهز نبدّل معه
        if (role === m.v) return 'quiet'; const o = r.players.find(q => g.roles[q.id] === m.v);
        if (o && !o.bot && m.v !== 'thief') { H.err(p, `${o.name} ماسك هالدور`); return 'quiet'; }
        if (o && o.bot) g.roles[o.id] = role; g.roles[p.id] = m.v; g.ready[p.id] = 0;
        g.th = {}; let i = 0; r.players.forEach(q => { if (g.roles[q.id] === 'thief') g.th[q.id] = mkTh(q.id, g.start, i++); }); if (!i) g.th.ai = mkTh('ai', g.start, 0); return;
      }
      if (m.k === 'ready' && g.sub === 'brief') { g.ready[p.id] = 1; if (r.players.every(q => q.bot || q.online === false || g.ready[q.id])) { go(r); return 'quiet'; } return; }
      if (g.sub !== 'run') return 'quiet';
      if (m.k === 'say') { const s = String(m.v || '').replace(/[<>\u0000-\u001f]/g, '').slice(0, 60); if (s && H.rate(p, 'hssay', 700)) say(r, p.name, s, { thief: 'th', look: 'lk', hack: 'hk', drive: 'dr' }[role]); return 'quiet'; }
      if (m.k === 'grab' && role === 'thief') { const s0 = JSON.stringify([g.goal, g.bag, g.safe && [g.safe.seen, g.safe.got]]); if (g.th[p.id]) grab(r, g.th[p.id]); return s0 === JSON.stringify([g.goal, g.bag, g.safe && [g.safe.seen, g.safe.got]]) ? 'quiet' : undefined; }
      if (m.k === 'mark' && role === 'look') { mark(r, Math.max(0, Math.min(24, +m.x || 0)), Math.max(0, Math.min(14, +m.y || 0)), 'ping'); fx(r, 'ping', {}); return 'quiet'; }
      if (m.k === 'wh' && role === 'look') { whistle(r, Math.max(0, Math.min(24, +m.x || 0)), Math.max(0, Math.min(14, +m.y || 0))); return 'quiet'; }
      if (m.k === 'dev' && role === 'hack') { hackDev(r, String(m.v)); return 'quiet'; }
      if (m.k === 'code' && role === 'hack') { const o = g.safe && g.safe.open; tryCode(r, String(m.v || '').replace(/\D/g, '').slice(0, 4)); return g.safe && g.safe.open !== o ? undefined : 'quiet'; }
      if (m.k === 'car' && role === 'drive') { carGo(r, +m.v); return 'quiet'; }
      return 'quiet';
    },
    view(r, p) {
      const g = r.g; if (!g) return null; const role = p.spec ? 'all' : g.roles[p.id] || 'all', full = role === 'all' || r.phase === 'over', C = CH[g.ci];
      const o = { sub: g.sub, ci: g.ci, ct: C.t, chs: CH.map(c => c.t), role, roles: g.roles, ready: Object.keys(g.ready).filter(k => g.ready[k]), lives: g.lives, max: LIVES, loot: g.loot + g.bag, goal: g.goal, win: g.win, why: g.why, alarms: g.alarms, used: Math.round(g.used / 1000), feed: g.feed, ai: ROLES.filter(x => !human(r, x)) };
      if (role !== 'hack' || full) { o.map = role === 'drive' ? C.map.map(s => s.replace(/[oVxyS]/g, '.')) : C.map; o.gates = g.gates; }
      if (role === 'thief' || role === 'look' || full) { o.items = g.items.map(i => role === 'look' ? [i.x, i.y, -1, -1, i.got ? 1 : 0] : [i.x, i.y, i.c, i.s, i.got ? 1 : 0]); if (g.safe) o.safe = { x: g.safe.x, y: g.safe.y, seen: g.safe.seen, open: g.safe.open, got: g.safe.got, sym: role === 'look' || !g.safe.seen ? null : g.safe.sym.map(i => SYM[i]) }; }
      if (role !== 'drive') o.dev = g.dev.map(d => ({ id: d.id, k: d.k, n: d.n, ...(role === 'hack' ? {} : { x: d.x, y: d.y }) }));
      if (role === 'hack' || full) o.code = g.safe ? { on: g.safe.seen, open: g.safe.open } : null;
      if (role === 'drive' || full) { if (g.ci === 0) o.real = [g.items[g.real].c, g.items[g.real].s]; o.table = g.table; }
      return o;
    },
    leave(r, p) { const g = r.g; if (!g || r.phase !== 'play') return; const th = g.th[p.id]; delete g.roles[p.id]; delete g.ready[p.id]; if (th) { delete g.th[p.id]; if (!Object.keys(g.th).length) { th.id = 'ai'; g.th.ai = th; } } }
  };
};
