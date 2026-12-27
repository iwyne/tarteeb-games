// ===== ألعاب الحركة بعالم ترتيب: كورة، سباق، غميضة، الأرض حمم + كورة الساحة =====
// كل لعبة «منطقة» بالعالم (m:ball, m:race, m:hide1, m:hide2, m:lava1, m:lava2). الحركة من اللاعب (نفس العالم)،
// والسيرفر يمسك: المراحل والوقت، الكورة (فيزياء ٣٠ بالثانية)، الأدوار، الطايح والفايز، والجوائز (رصيد).
// الشكل الثابت للخرايط بـ public/wgames.js (لازم نفس الحدود هنا).
const KIND = { 'm:ball': 'ball', 'm:race': 'race', 'm:hide1': 'hide', 'm:hide2': 'hide', 'm:lava1': 'lava', 'm:lava2': 'lava', 'm:camel': 'camel' };
const NAME = { 'm:ball': 'كورة الحارة', 'm:race': 'حلبة الحواجز', 'm:hide1': 'غميضة السوق', 'm:hide2': 'غميضة الحارة', 'm:lava1': 'حمم: جزر السداسيات', 'm:lava2': 'حمم: السطوح', 'm:camel': 'سباق الهجن' };
const BOUND = { ball: [17, 11], race: [4.4, 46], hide: [21, 21], lava: [17, 17], camel: [48, 32] };
const CAMEL = { laps: 2, lapMin: 9000 }; // مضمار بيضاوي: نص قطر ٣٨×٢٢، خط البداية عند (٠، ٢٢)
const PITCH = { x: 15, z: 9, goal: 2.4 };
const RACE = { start: 40, fin: -38 };
const DUR = { ball: 180e3, race: 120e3, hide: 120e3, lava: 150e3, camel: 150e3 };
const HIDE_T = 20e3; // وقت التخبّي
const PRIZE = { win: 20, second: 12, third: 8, play: 3 };

module.exports = ({ Z, cast, send, PTS, all = () => {} }) => {
  const G = new Map(); // zone → حالة اللعبة
  const now = () => Date.now();
  const isGame = z => !!KIND[z];
  const recs = z => [...(Z.get(z) || new Map()).values()];
  const byId = (z, id) => recs(z).find(w => w.id === id);
  function game(z) {
    let g = G.get(z); if (g) return g;
    g = { z, k: KIND[z], ph: 'wait', at: 0, ids: [], role: {}, team: {}, sc: [0, 0], out: [], fin: [], fall: {}, res: null, practice: false, auto: 0 };
    if (g.k === 'ball') g.ball = newBall(0, 0);
    G.set(z, g); return g;
  }
  const newBall = (x, z) => ({ x, z, y: .4, vx: 0, vz: 0, vy: 0, hold: 0, last: null });
  function pub(g) {
    return { t: 'wg', z: g.z, k: g.k, n: NAME[g.z], ph: g.ph, left: g.at ? Math.max(0, g.at - now()) : 0, el: g.t0 ? now() - g.t0 : 0, ids: g.ids, role: g.role, team: g.team, sc: g.sc, out: g.out, fin: g.fin, sub: g.sub || '', res: g.res, practice: g.practice, laps: g.laps || {}, ev: evLive(g.z),
      fall: Object.entries(g.fall).map(([i, t]) => [+i, Math.max(0, t - now())]) };
  }
  const bc = g => PTS.after(() => cast(g.z, pub(g)));
  function pay(w, n) { const u = w && w.k && PTS.user(w.k); if (!u || !n || !PTS.live()) return 0; u.bal = (u.bal || 0) + n; PTS.saveUser(w.k); return n; }

  // ===== المراحل =====
  function start(g) { // انتظار → عد تنازلي
    const ps = recs(g.z); if (!ps.length) return;
    g.ph = 'count'; g.at = now() + 4000; g.ids = ps.map(w => w.id); g.practice = ps.length < 2;
    g.role = {}; g.team = {}; g.sc = [0, 0]; g.out = []; g.fin = []; g.fall = {}; g.res = null; g.sub = ''; g.t0 = 0; g.laps = {};
    if (g.k === 'ball') { ps.forEach((w, i) => { g.team[w.id] = i % 2; }); g.ball = newBall(0, 0); }
    if (g.k === 'hide') { const s = ps[(Math.random() * ps.length) | 0]; ps.forEach(w => { g.role[w.id] = w === s ? 's' : 'h'; }); }
    // أماكن البداية
    const sp = {};
    ps.forEach((w, i) => {
      let x = 0, z = 0, y = 0, ry = Math.PI;
      if (g.k === 'ball') { const t = g.team[w.id], n = Math.floor(i / 2); x = (t ? 1 : -1) * (5 + (n % 3) * 2.5); z = ((n % 3) - 1) * 3; ry = t ? -Math.PI / 2 : Math.PI / 2; }
      else if (g.k === 'race') { x = ((i % 6) - 2.5) * 1.3; z = RACE.start + 1 + Math.floor(i / 6) * 1.4; ry = Math.PI; }
      else if (g.k === 'camel') { x = 3 + Math.floor(i / 3) * 3.2; z = 19.5 + (i % 3) * 2.3; ry = -Math.PI / 2; }
      else if (g.k === 'hide') { if (g.role[w.id] === 's') { x = 0; z = 0; } else { const a = i / ps.length * Math.PI * 2; x = Math.cos(a) * 3; z = Math.sin(a) * 3; } }
      else if (g.z === 'm:lava1') { const a = i / ps.length * Math.PI * 2; x = Math.cos(a) * 2.6; z = Math.sin(a) * 2.6; y = 2; }
      else { const P = [[-8, -8], [8, -8], [-8, 8], [8, 8], [0, 0], [0, -9], [0, 9], [-9, 0], [9, 0]][i % 9]; x = P[0]; z = P[1]; y = 7; }
      w.x = x; w.z = z; w.y = y; w.ry = ry; w.dirty = true; sp[w.id] = [x, y, z, ry];
    });
    cast(g.z, { t: 'wgo', sp }); bc(g);
  }
  function play(g) {
    g.ph = 'play'; g.t0 = now(); g.at = now() + DUR[g.k];
    if (g.k === 'hide') { g.sub = 'hide'; g.subAt = now() + HIDE_T; }
    bc(g);
  }
  const end = (...a) => PTS.tx(() => end1(...a)); // الجوايز تنعرض بعد ما تنحفظ
  function end1(g, winners, why) {
    g.ph = 'end'; g.at = now() + 8000; const res = [];
    const ws = winners || [];
    const ev = evLive(g.z), mul = ev ? 3 : 1, ranked = g.k === 'race' || g.k === 'camel';
    for (const id of g.ids) {
      const w = byId(g.z, id); if (!w) continue;
      const place = ws.indexOf(id); let c = 0, champ = false;
      if (!g.practice) c = pay(w, mul * (place === 0 ? PRIZE.win : place === 1 && ranked ? PRIZE.second : place === 2 && ranked ? PRIZE.third : place >= 0 ? PRIZE.win : PRIZE.play));
      if (ev && !g.practice && (ranked ? place === 0 : place >= 0)) champ = title(w);
      res.push({ id, n: w.n, win: place >= 0, place, c, champ });
    }
    if (ev && !g.practice) { const ch = res.filter(r => r.champ).map(r => r.n); if (ch.length) all({ t: 'announce', text: `بطولة الأسبوع: فاز ${ch.join('، ')} بلقب «بطل الأسبوع»`, from: 'عالم ترتيب' }); }
    res.sort((a, b) => (a.place < 0) - (b.place < 0) || a.place - b.place);
    g.res = { why: why || '', list: res }; bc(g);
  }
  function reset(g) { g.ph = 'wait'; g.at = 0; g.ids = []; g.role = {}; g.team = {}; g.out = []; g.fin = []; g.fall = {}; g.res = null; g.sub = ''; g.t0 = 0; g.auto = 0; if (g.k === 'ball') g.ball = newBall(0, 0); bc(g); }

  // ===== الكورة (للعبة الكورة وكورة الساحة) =====
  function ballStep(b, ps, dt, walls, R = .95) {
    for (const w of ps) {
      const dx = b.x - w.x, dz = b.z - w.z, d = Math.hypot(dx, dz);
      if (d < R && d > 1e-3 && b.y < R + .4 && Math.abs((w.y || 0)) < 1.5) {
        const nx = dx / d, nz = dz / d, pv = (w.vx || 0) * nx + (w.vz || 0) * nz;
        b.x = w.x + nx * R; b.z = w.z + nz * R;
        const imp = Math.max(2.2, Math.min(9, pv * 1.35 + 1.6)), along = b.vx * nx + b.vz * nz;
        if (along < imp) { b.vx += nx * (imp - along); b.vz += nz * (imp - along); }
        b.last = w.id;
      }
    }
    b.vy -= 20 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
    const by = b.big ? .95 : .4; if (b.y < by) { b.y = by; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * .45 : 0; }
    const f = b.y > .45 ? .995 : .972; b.vx *= f; b.vz *= f;
    return walls(b);
  }
  function kick(b, w) {
    const dx = b.x - w.x, dz = b.z - w.z, d = Math.hypot(dx, dz); if (d > (b.big ? 2.3 : 1.7)) return false;
    const fx = Math.sin(w.ry), fz = Math.cos(w.ry), nx = d > .1 ? dx / d : fx, nz = d > .1 ? dz / d : fz;
    const ax = fx * .6 + nx * .4, az = fz * .6 + nz * .4, l = Math.hypot(ax, az) || 1;
    b.vx = ax / l * 13; b.vz = az / l * 13; b.vy = 4.5; b.last = w.id; return true;
  }
  const pitchWalls = g => b => {
    const P = PITCH;
    if (Math.abs(b.z) > P.z) { b.z = Math.sign(b.z) * P.z; b.vz = -b.vz * .7; }
    if (Math.abs(b.x) > P.x) {
      if (Math.abs(b.z) < P.goal && b.y < 2.4) { if (Math.abs(b.x) > P.x + .9) return b.x > 0 ? 0 : 1; } // جول: الفريق اللي سجّل
      else { b.x = Math.sign(b.x) * P.x; b.vx = -b.vx * .7; }
    }
    if (Math.abs(b.x) > P.x + 1.6) { b.x = Math.sign(b.x) * (P.x + 1.6); b.vx = -b.vx * .5; }
    return -1;
  };
  // كورة الساحة الكبيرة: تلعب فيها وقت ما تبي
  let plazaBall = newBall(7, 12); plazaBall.big = 1;
  const plazaWalls = b => {
    const r = Math.hypot(b.x, b.z);
    if (r > 32.5) { const nx = b.x / r, nz = b.z / r, v = b.vx * nx + b.vz * nz; b.x = nx * 32.5; b.z = nz * 32.5; if (v > 0) { b.vx -= 1.7 * v * nx; b.vz -= 1.7 * v * nz; } }
    if (r < 5.3) { const nx = b.x / (r || 1), nz = b.z / (r || 1), v = b.vx * nx + b.vz * nz; b.x = nx * 5.3; b.z = nz * 5.3; if (v < 0) { b.vx -= 1.7 * v * nx; b.vz -= 1.7 * v * nz; } } // النافورة
    return -1;
  };

  // ===== فعالية الأسبوع: كل خميس ٩ الليل (الرياض) ٤٥ دقيقة، اللعبة تتغيّر كل أسبوع =====
  const EVZ = ['m:ball', 'm:lava1', 'm:camel', 'm:race', 'm:lava2'];
  let FORCE = null; // من لوحة الإدارة: {z, start, end}
  function evNext(t = now()) {
    if (FORCE && t < FORCE.end) return FORCE;
    const r = new Date(t + 3 * 3600e3), dow = r.getUTCDay(), base = Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), r.getUTCDate(), 21) - 3 * 3600e3;
    let start = base + ((4 - dow + 7) % 7) * 864e5; if (start + 45 * 60e3 < t) start += 7 * 864e5;
    const wk = Math.floor(start / (7 * 864e5)); return { z: EVZ[wk % EVZ.length], start, end: start + 45 * 60e3 };
  }
  const evLive = z => { const e = evNext(); return now() >= e.start && now() < e.end && e.z === z; };
  function title(w) { const u = w && w.k && PTS.user(w.k); if (!u || !PTS.live()) return false; const rw = u.rw = u.rw || []; if (!rw.includes('tt:wkchamp')) rw.push('tt:wkchamp'); u.wkc = (u.wkc || 0) + 1; PTS.saveUser(w.k); return true; }
  let evSaid = {};
  setInterval(() => { // تنبيه قبل بعشر دقايق ووقت البداية
    const e = evNext(), t = now(), key = e.z + e.start;
    if (t > e.start - 10 * 60e3 && t < e.start && !evSaid[key + 'a']) { evSaid[key + 'a'] = 1; all({ t: 'announce', text: `بطولة الأسبوع (${NAME[e.z]}) تبدأ بعد ١٠ دقايق بعالم ترتيب! الفايز ياخذ لقب «بطل الأسبوع» ورصيد ×٣`, from: 'عالم ترتيب' }); }
    if (t >= e.start && t < e.end && !evSaid[key + 'b']) { evSaid[key + 'b'] = 1; all({ t: 'announce', text: `بطولة الأسبوع بدأت: ${NAME[e.z]}! ادخل عالم ترتيب ← ألعاب`, from: 'عالم ترتيب' }); }
  }, 20e3).unref();
  // ===== التيك (٣٠ بالثانية) =====
  let frame = 0;
  setInterval(() => {
    const t = now(), dt = 1 / 30; frame++;
    // كورة الساحة
    const pz = recs('plaza');
    if (pz.length) {
      ballStep(plazaBall, pz, dt, plazaWalls, 1.45);
      if (frame % 2 === 0 && (Math.abs(plazaBall.vx) + Math.abs(plazaBall.vz) + Math.abs(plazaBall.vy) > .05 || frame % 30 === 0)) cast('plaza', { t: 'wgb', b: [r2(plazaBall.x), r2(plazaBall.y), r2(plazaBall.z)] });
    }
    for (const [z, g] of G) {
      const ps = recs(z);
      if (!ps.length) { G.delete(z); continue; }
      if (g.ph === 'wait') {
        const n = ps.length;
        if (n >= 2) { if (!g.auto) { g.auto = t + 12000; bc(g); } else if (t > g.auto) start(g); } else if (g.auto) { g.auto = 0; bc(g); }
      } else if (g.ph === 'count') { if (t >= g.at) play(g); }
      else if (g.ph === 'play') {
        const alive = g.ids.filter(id => ps.some(w => w.id === id));
        if (!alive.length) { reset(g); continue; }
        if (g.k === 'ball') {
          const b = g.ball, inP = ps.filter(w => g.ids.includes(w.id));
          if (b.hold) { if (t > b.hold) { g.ball = newBall(0, 0); } }
          else { const sc = ballStep(b, inP, dt, pitchWalls(g)); if (sc >= 0) { g.sc[sc]++; b.hold = t + 2200; cast(z, { t: 'wgoal', team: sc, by: b.last }); bc(g); if (g.sc[sc] >= 5) end(g, g.ids.filter(id => g.team[id] === sc), 'goals'); } }
          if (frame % 2 === 0) cast(z, { t: 'wgb', b: [r2(b.x), r2(b.y), r2(b.z)] });
          if (g.ph === 'play' && t >= g.at) { const w = g.sc[0] === g.sc[1] ? -1 : g.sc[0] > g.sc[1] ? 0 : 1; end(g, w < 0 ? [] : g.ids.filter(id => g.team[id] === w), w < 0 ? 'draw' : 'time'); }
        } else if (g.k === 'race' || g.k === 'camel') {
          if (t >= g.at || g.fin.length >= alive.length) end(g, g.fin.slice(), 'race');
        } else if (g.k === 'hide') {
          if (g.sub === 'hide' && t >= g.subAt) { g.sub = 'seek'; bc(g); }
          if (g.sub === 'seek') {
            const S = ps.filter(w => g.role[w.id] === 's'), Hh = ps.filter(w => g.role[w.id] === 'h');
            for (const h of Hh) for (const s of S) if (Math.hypot(h.x - s.x, h.z - s.z) < 1.3 && Math.abs((h.y || 0) - (s.y || 0)) < 1.6) { g.role[h.id] = 's'; g.out.push(h.id); cast(z, { t: 'wcaught', id: h.id, by: s.id }); bc(g); break; }
            const left = alive.filter(id => g.role[id] === 'h');
            if (!left.length) end(g, alive.filter(id => !g.out.includes(id)), 'caught');
            else if (!alive.some(id => g.role[id] === 's')) end(g, left, 'seekerleft');
            else if (t >= g.at) end(g, left, 'time');
          }
        } else if (g.k === 'lava') {
          for (const i in g.fall) if (g.fall[i] < t - 5000) { /* خلاص طاحت */ }
          const left = alive.filter(id => !g.out.includes(id));
          if (g.practice ? !left.length : left.length <= 1) end(g, left.length ? left : g.out.slice(-1), 'lava');
          else if (t >= g.at) end(g, left, 'time');
        }
      } else if (g.ph === 'end') { if (t >= g.at) reset(g); }
    }
  }, 1000 / 30);
  const r2 = v => Math.round(v * 100) / 100;

  return {
    isGame, KIND, NAME,
    event() { const e = evNext(), t = now(); return { z: e.z, n: NAME[e.z], start: e.start, end: e.end, live: t >= e.start && t < e.end, in: Math.max(0, e.start - t) }; },
    force(z, mins) { if (!KIND[z]) return null; const t = now(); FORCE = mins > 0 ? { z, start: t, end: t + mins * 60e3 } : null; evSaid = {}; return this.event(); },
    spawn(z) { const k = KIND[z], r = (a) => (Math.random() - .5) * a; return k === 'ball' ? [r(8), 0, 10.5] : k === 'race' ? [r(6), 0, RACE.start + 3] : k === 'hide' ? [r(4), 0, r(4)] : k === 'camel' ? [8 + r(4), 0, 26 + r(2)] : z === 'm:lava1' ? [r(3), 2, r(3)] : [r(1), 7, r(1)]; },
    // الحدود (السيرفر يقصّ الحركة)
    clamp(w, x, z) {
      const k = KIND[w.zone], [bx, bz] = BOUND[k], g = G.get(w.zone);
      x = Math.max(-bx, Math.min(bx, x)); z = Math.max(-bz, Math.min(bz, z));
      if (g && g.ph === 'count' && g.ids.includes(w.id)) return [w.x, w.z]; // واقف لين يبدأ
      if (g && g.k === 'hide' && g.ph === 'play' && g.sub === 'hide' && g.role[w.id] === 's') return [w.x, w.z]; // اللي يدوّر مغمّض
      if (k === 'race' && g && g.ph !== 'play' && g.ids.includes(w.id) && z < RACE.start) z = RACE.start;
      return [x, z];
    },
    state(z) { return pub(game(z)); },
    ball(z) { const b = z === 'plaza' ? plazaBall : G.get(z) && G.get(z).ball; return b ? [r2(b.x), r2(b.y), r2(b.z)] : null; },
    leave(z) { const g = G.get(z); if (g) bc(g); },
    msg(ws, w, m) {
      const z = w.zone;
      if (m.op === 'kick') { const b = z === 'plaza' ? plazaBall : G.get(z) && G.get(z).ball; if (b && !b.hold) kick(b, w); return; }
      const g = G.get(z); if (!g) return;
      if (m.op === 'start') { if (g.ph === 'wait' && (g.k !== 'hide' || recs(z).length >= 2)) start(g); else if (g.k === 'hide' && g.ph === 'wait') send(ws, { t: 'werr', x: 'الغميضة تبي لاعبين على الأقل' }); return; }
      if (g.ph !== 'play' || !g.ids.includes(w.id)) return;
      if (m.op === 'lap' && g.k === 'camel') { const n = m.n | 0, el = now() - g.t0; g.laps = g.laps || {}; if (n === (g.laps[w.id] || 0) + 1 && el > n * CAMEL.lapMin && Math.abs(w.x) < 9 && w.z > 13) { g.laps[w.id] = n; if (n >= CAMEL.laps && !g.fin.includes(w.id)) g.fin.push(w.id); bc(g); } return; }
      if (m.op === 'fin' && g.k === 'race') { if (w.z < RACE.fin + 2.5 && now() - g.t0 > 6000 && !g.fin.includes(w.id)) { g.fin.push(w.id); bc(g); } return; }
      if (m.op === 'step' && g.z === 'm:lava1') { const i = m.i | 0; if (i >= 0 && i < 200 && !g.fall[i]) { g.fall[i] = now() + 650; cast(z, { t: 'wgt', i, in: 650 }); } return; }
      if (m.op === 'out' && g.k === 'lava') { if (!g.out.includes(w.id)) { g.out.push(w.id); bc(g); } return; }
    }
  };
};
