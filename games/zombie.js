// زومبي الديرة: تعاوني، موجات زومبي بحارة سعودية. السيرفر هو المرجع (الزومبي، الرصاص، الضرر).
// المراحل: intro ← wave ← break (تشتري من البقالة/المحطة) ← wave … ← over (فوز لو خلصت الموجات، أو خسارة لو الكل طاح).
// اللاعب اللي يطيح (hp=0) ينطح على الأرض 30ث، وأي واحد من ربعه يوقف جنبه ٢.٥ث يقوّمه. لو خلص الوقت يموت ويرجع الموجة الجاية.
const MAPS = require('../public/zombie-map.js'), ZM = require('../public/zombie-meta.js');
let M = MAPS; // الخريطة الحالية (تتبدل حسب الجولة قبل أي حساب)
const SC = +process.env.ZOMBIE_SCALE || 1;
const TICK = 50, INTRO = 6000 * SC, BREAK = 20000 * SC, BLEED = 30000, REVIVE = 2500, CAP = 34;
const WEAP = {
  pistol: { n: 'مسدس', dmg: 26, rate: 3.6, spread: .04, range: 18, pel: 1, pierce: 1, ammo: Infinity, price: 0 },
  shotgun: { n: 'شوزن', dmg: 15, rate: 1.15, spread: .32, range: 10, pel: 8, pierce: 1, ammo: 32, price: 500 },
  ak: { n: 'رشاش', dmg: 23, rate: 9, spread: .08, range: 20, pel: 1, pierce: 1, ammo: 210, price: 900 },
  sniper: { n: 'قناصة', dmg: 170, rate: .95, spread: 0, range: 36, pel: 1, pierce: 5, ammo: 30, price: 1200 },
  axe: { n: 'فاس', dmg: 75, rate: 1.6, spread: 1.3, range: 2.6, pel: 3, pierce: 3, ammo: Infinity, price: 650 },
  bat: { n: 'مضرب مسامير', dmg: 42, rate: 2.6, spread: 1.5, range: 2.3, pel: 3, pierce: 3, ammo: Infinity, price: 400 },
  spear: { n: 'رمح', dmg: 58, rate: 2, spread: .15, range: 3.7, pel: 1, pierce: 6, ammo: Infinity, price: 700 },
  fire: { n: 'قاذف طراطيع', dmg: 150, rate: .8, spread: .02, range: 22, pel: 1, pierce: 1, ammo: 16, price: 1600, proj: 1 }
};
Object.assign(WEAP, ZM.WEAP_NEW); WEAP.claw = { n: 'مخالب', dmg: 26, rate: 1.5, spread: 0, range: 1.7, pel: 1, pierce: 1, ammo: Infinity, price: 0 }; // أسلحة التقدم (رشاش ثقيل، مسدس ذهبي، منشار)
const ITEMS = { // اللي ينباع
  shotgun: 500, ak: 900, sniper: 1200, fire: 1600, ammo: 250, heal: 150, armor: 700, nade: 250, wire: 300, barrel: 250, wall: 200, air: 2500, upg: 450, dog: 1500, axe: 650, bat: 400, spear: 700
};
const ZT = { // [hp×، سرعة، ضرر، نصف القطر، فلوس]
  n: [1, 1.75, 10, .42, 20], d: [.45, 4.3, 6, .36, 25], f: [.55, 3.5, 7, .38, 20], b: [2.4, 1.15, 14, .55, 30], h: [1.4, 2.2, 8, .4, 45], a: [2.2, 1.45, 13, .48, 40], c: [.8, 2.3, 9, .34, 25], m: [9, 1.05, 18, .75, 150], k: [26, 1.7, 32, 1.05, 400], g: [18, 1.5, 22, .9, 350], s: [16, 1.9, 24, .85, 350], x: [3, 3.3, 0, .42, 250]
};
// الصعوبة: [صحة الزومبي، عضّه، سرعته، عددهم، الجوايز]
const DIFF = { easy: [.7, .6, .9, .8, .6], normal: [1, 1, 1, 1, 1], hard: [1.35, 1.3, 1.08, 1.2, 1.4], nightmare: [1.8, 1.7, 1.15, 1.4, 2] };
// ترقيات الجولة (روغلايت): بعد كل موجة تختار وحدة من ٣
const RP = { vamp: 'كل قتلة تعالجك 4', rico: 'رصاصك يخترق زومبي زيادة', rate: 'رمي أسرع 15%', dmg: 'ضرر أكثر 15%', spd: 'جري أسرع 10%', hp: 'صحة أكثر +30', crit: 'ضربة قاضية 12% (×3)', blast: 'القتلة تنفجر أحياناً', thorn: 'اللي يعضك ينجرح', nade: 'قنبلة زيادة كل موجة', cash: 'ريالات أكثر 25%', armor: 'درع 60 كل موجة' };
const RPK = Object.keys(RP), WEV = { blackout: 'انقطعت الكهرباء! الحارة كلها ظلام', bloodrain: 'مطر دم: الزومبي أقوى بهالموجة', rush: 'هجمة: كل الزومبي سريعين بهالموجة' };
// تحدي الأسبوع: قانون غريب يتغير كل أحد
const WRULE = { knife: ['سكين بس', 'المسدسات ما تضر، السكين ضرره ×3'], glass: ['زجاج', 'صحتك 40 بس، بس ضررك ×2'], bosses: ['زعماء', 'زعيم كل موجتين'], nades: ['قنابل', 'قنابل ما تخلص، والرصاص ضعيف'], dark: ['ظلام', 'الحارة كلها ظلام من البداية'] };
const ruleOf = () => { const k = Object.keys(WRULE), w = ZM.weekKey(); return k[((w * 2654435761) >>> 0) % k.length]; };
const r1 = v => Math.round(v * 10) / 10, BOSS = ['k', 'g', 's'], isBoss = k => BOSS.includes(k), WX = ['clear', 'storm', 'rain'];
const carC = () => { const c = M.meta.car; return [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]; };

module.exports = H => {
  const plist = g => Object.values(g.P);
  const nm = (r, id) => { const q = r.players.find(x => x.id === id); return q ? q.name : '؟'; };
  const ev = (r, o) => H.cast(r, { ...o, t: 'gnet', g: 'zombie', k: 'ev' }); // k = نوع الرسالة، لا تستخدمه بالحدث
  const up = P => !P.down && !P.dead;
  const hum = P => up(P) && !P.zom; // إنسان واقف (مو لاعب زومبي)
  const pzs = g => plist(g).filter(P => P.zom && !P.dead);

  // ---- خريطة التدفق: كل خلية كم تبعد عن أقرب لاعب واقف (BFS) ----
  function flow(g) {
    const W = M.W, D = g.D || (g.D = new Int16Array(W * M.H)); D.fill(32767);
    const q = new Int32Array(W * M.H); let h = 0, t = 0;
    for (const P of plist(g)) { if (!hum(P) || P.inCar) continue; const i = Math.max(0, Math.min(W - 1, P.x | 0)), j = Math.max(0, Math.min(M.H - 1, P.z | 0)), k = i + j * W; if (D[k]) { D[k] = 0; q[t++] = k; } }
    if (g.drive) { const k = Math.max(0, Math.min(W - 1, g.drive.x | 0)) + Math.max(0, Math.min(M.H - 1, g.drive.z | 0)) * W; if (D[k]) { D[k] = 0; q[t++] = k; } }
    while (h < t) { const k = q[h++], i = k % W, j = (k / W) | 0, d = D[k] + 1;
      if (i > 0 && !M.blocked[k - 1] && D[k - 1] > d) { D[k - 1] = d; q[t++] = k - 1; }
      if (i < W - 1 && !M.blocked[k + 1] && D[k + 1] > d) { D[k + 1] = d; q[t++] = k + 1; }
      if (j > 0 && !M.blocked[k - W] && D[k - W] > d) { D[k - W] = d; q[t++] = k - W; }
      if (j < M.H - 1 && !M.blocked[k + W] && D[k + W] > d) { D[k + W] = d; q[t++] = k + W; } }
  }
  function dirTo(g, Z, F) { // الاتجاه للخلية الأقرب للاعب (٨ اتجاهات)
    const W = M.W, i = Z.x | 0, j = Z.z | 0, D = F || g.D; if (!D) return null;
    let best = D[i + j * W], bx = 0, bz = 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = i + a, z = j + b; if (!M.free(x, z)) continue; if (a && b && (!M.free(i + a, j) || !M.free(i, j + b))) continue;
      const d = D[x + z * W] + (a && b ? .4 : 0); if (d < best) { best = d; bx = a; bz = b; }
    }
    if (!bx && !bz) return null; const tx = i + bx + .5 - Z.x, tz = j + bz + .5 - Z.z, l = Math.hypot(tx, tz) || 1; return [tx / l, tz / l];
  }
  // ---- الموجات ----
  function startWave(r) {
    const g = r.g; M = g.M; g.wave++; g.sub = 'wave';
    const n = Math.max(1, plist(g).length), mult = 1 + .45 * (n - 1);
    g.toSpawn = Math.round((4 + g.wave * 2.8) * mult); g.spawnT = 0; g.boss = g.wave % 5 === 0 ? Math.max(1, Math.floor(n / 3)) : 0; g.bossK = BOSS[(g.wave / 5 - 1) % 3 | 0] || 'k'; if (g.mode === 'pvz') g.toSpawn = Math.round(g.toSpawn * .55); g.toSpawn = Math.round(g.toSpawn * g.DF[3]); const wasNight = g.night; g.night = Math.floor((g.wave - 1) / 5) % 2 === 1; if (wasNight !== undefined && g.night !== wasNight) ev(r, { e: 'tod', night: g.night }); g.mom = g.wave >= 7 && g.wave % 5 === 2 ? 1 + (n > 4 ? 1 : 0) : 0; if (g.mode === 'escape' && g.got >= 3) g.toSpawn = Math.round(g.toSpawn * 1.6);
    g.baseHp = 48 + g.wave * 16;
    if (g.rule === 'bosses' && g.wave % 2 === 0 && !g.boss) { g.boss = 1; g.bossK = BOSS[(g.wave / 2) % 3 | 0]; }
    g.wev = g.wave >= 3 && Math.random() < .3 ? Object.keys(WEV)[Math.random() * 3 | 0] : ''; if (g.rule === 'dark') g.wev = 'blackout';
    g.baseHp *= g.wev === 'bloodrain' ? 1.25 : 1;
    if (g.wev) { ev(r, { e: 'wev', k: g.wev }); H.log(r, '⚠️ ' + WEV[g.wev]); }
    if (g.wave >= 2 && Math.random() < .55 && g.mode !== 'pvz') setTimeout(() => { if (r.g !== g || g.done || g.sub !== 'wave') return; const X = spawnZ(g, 'x'); X.hp = X.max = Math.round(g.baseHp * 3); X.until = Date.now() + 25000; ev(r, { e: 'goldz', spawn: 1, x: r1(X.x), z: r1(X.z) }); H.log(r, '🌟 زومبي ذهبي بالحارة! اللي يصيده ياخذ صندوق ذهبي'); }, (6000 + Math.random() * 10000) * SC);
    H.setTimer(r, 0, null);
    ev(r, { e: 'wave', w: g.wave, boss: g.boss, bk: g.boss ? g.bossK : '', mom: g.mom || 0 });
    H.log(r, g.boss ? `🧟 الموجة ${g.wave}: ${({ k: 'العمدة', g: 'حارس المقبرة', s: 'الشيبة' })[g.bossK]} جاي!` : `🧟 الموجة ${g.wave}`);
  }
  function endWave(r) {
    const g = r.g; M = g.M; if (g.waves && g.wave >= g.waves) return finish(r, true);
    g.sub = 'break'; g.drops = g.drops.filter(d => d.k !== 'x');
    for (const P of plist(g)) {
      if (P.zom) continue;
      if (P.dead && g.drive) { P.dead = false; P.hp = P.maxhp; P.inCar = true; }
      if (P.dead) { P.dead = false; P.down = false; P.hp = P.maxhp; const s = M.SPAWN[Math.random() * M.SPAWN.length | 0]; P.x = s[0]; P.z = s[1]; snap(r, P); }
      else if (P.down) { P.down = false; P.hp = Math.round(P.maxhp * .5); }
      if (!P.dead) P.money += 100;
    }
    g.wev = ''; g.offers = {};
    for (const P of plist(g)) { if (P.zom) continue; const rp = P.rp = P.rp || {}; if (rp.nade) P.nades = Math.min(8, P.nades + rp.nade); if (rp.armor) P.armor = Math.max(P.armor || 0, 60);
      const pool = RPK.filter(k => (rp[k] || 0) < 3).sort(() => Math.random() - .5).slice(0, 3); g.offers[P.id] = pool; if (P.bot) setTimeout(() => { if (r.g === g && g.offers[P.id]) pickRP(r, P, 0); }, 1500); }
    ev(r, { e: 'clear', w: g.wave });
    if (g.wave % 2 === 0 || Math.random() < .4) { // صندوق إمداد ينزل بمكان مفتوح
      const spots = M.meta.crates, s0 = spots[Math.random() * spots.length | 0];
      setTimeout(() => { if (r.g !== g || g.done) return; g.drops.push({ id: ++g.did, k: 'crate', x: s0[0], z: s0[1], until: Date.now() + 60000 }); ev(r, { e: 'crate', x: s0[0], z: s0[1] }); H.log(r, '📦 نزل صندوق إمداد! شوفوا الدخان'); }, 2500);
    }
    H.log(r, `✅ خلصت الموجة ${g.wave}! استراحة: روحوا البقالة`);
    if (g.mode === 'siege') for (const P of plist(g)) if (!P.zom) { P.tinv = (P.tinv || []).concat(['wall', 'wall']).slice(-8); }
    H.setTimer(r, g.mode === 'siege' ? BREAK * 1.6 : BREAK, () => startWave(r));
  }
  function pickRP(r, P, i) {
    const g = r.g, o = g.offers && g.offers[P.id]; if (!o || !o[i]) return false; const k = o[i]; delete g.offers[P.id]; const rp = P.rp = P.rp || {}; rp[k] = (rp[k] || 0) + 1;
    if (k === 'hp') { P.maxhp += 30; P.hp += 30; } if (k === 'spd') P.spdM = (P.spdM || 1) * 1.1; if (k === 'armor') P.armor = Math.max(P.armor || 0, 60); if (k === 'nade') P.nades = Math.min(8, P.nades + 1);
    ev(r, { e: 'rp', id: P.id, k, lv: rp[k] }); return true;
  }
  function finish(r, won) {
    const g = r.g; if (g.done) return; g.done = true; g.win = won ? 'win' : 'lose'; clearInterval(g.iv); H.setTimer(r, 0, null);
    r.phase = 'over'; r.winner = won ? 'الحارة' : null;
    const best = plist(g).slice().sort((a, b) => b.kills - a.kills)[0];
    if (g.mode === 'pvz') { if (won) H.win(r, r.players.filter(q => g.P[q.id] && !g.P[q.id].zom)); else H.win(r, r.players.filter(q => g.P[q.id] && g.P[q.id].zom)); }
    else if (won) H.win(r, r.players.filter(q => g.P[q.id])); else if (best) H.win(r, r.players.filter(q => q.id === best.id));
    if (g.mode === 'pvz') H.log(r, won ? `🏆 الناس صمدوا ضد الزومبي ${g.wave} موجات!` : '🧟 الزومبي أكلوا كل الناس!'); else H.log(r, won ? `🏆 نجت الحارة! خلصتوا ${g.wave} موجات` : `💀 الزومبي أكلوا الحارة بالموجة ${g.wave}`);
    H.push(r);
    g.rw = {}; // الجماجم والصناديق (بعد ما تنحفظ نقاط الجولة)
    setTimeout(() => { if (r.g !== g) return; for (const q of r.players) { const P = g.P[q.id]; if (!P || q.bot || !H.zarm || !H.zarm()) continue; try { g.rw[q.id] = H.zarm().finish(H.keyOf(q), q.name, { gold: P.gold || 0, rule: g.rule || '', diff: g.diff, secs: Math.round((Date.now() - (g.t0 || Date.now())) / 1000), pk: P.pk || 0, inf: P.inf || 0, zom: !!P.zom, drove: !!g.drove && won, notes: g.notes || [], wk: P.wk || {}, bk: P.bk || 0, tk: P.tk || 0, mode: g.mode, kills: P.kills, wave: won ? g.wave : Math.max(0, g.wave - 1), win: won, boss: P.boss || 0, revives: P.revives || 0, char: P.char }); } catch (e) { console.error('zarm', e.message); } } g.lb = H.zarm && H.zarm() ? H.zarm().lb() : []; H.push(r); }, 1500);
  }
  function spawnZ(g, type) {
    const far = M.ENTRY.filter(e => plist(g).every(P => !hum(P) || Math.hypot(P.x - e[0], P.z - e[1]) > 13));
    const e = (far.length ? far : M.ENTRY)[Math.random() * (far.length || M.ENTRY.length) | 0], t = ZT[type];
    const Z = { id: ++g.zid, k: type, x: e[0] + (Math.random() - .5), z: e[1] + (Math.random() - .5), yaw: 0, hp: Math.round(g.baseHp * t[0] * g.DF[0]), atk: 0, slow: 0 };
    if (g.obj && !isBoss(type) && type !== 'm' && Math.random() < .4) Z.toObj = true;
    Z.max = Z.hp; Z.x = Math.max(.5, Math.min(M.W - .5, Z.x)); Z.z = Math.max(.5, Math.min(M.H - .5, Z.z)); g.Z.push(Z); return Z;
  }
  function pickType(g) {
    if (g.boss > 0) { g.boss--; return g.bossK || 'k'; }
    if (g.mom > 0) { g.mom--; return 'm'; }
    const w = g.wave, r = Math.random();
    if (w >= 5 && r > .9) return 'a';
    if (w >= 3 && r > .8) return 'c';
    if (w >= 2 && r > .72) return 'd'; // كلب زومبي: سريع وصحته قليلة
    if (w >= 6 && r < .07) return 'h';
    if (w >= 4 && r < .19 + w * .006) return 'b';
    if (w >= 3 && r < .3 + w * .015) return 'f';
    return 'n';
  }
  // ---- الضرر ----
  function killZ(r, Z, by) {
    const g = r.g; Z.hp = 0; g.Z.splice(g.Z.indexOf(Z), 1);
    const P = by && g.P[by]; if (P) { const src = g.src || ''; if (src === 'boom') P.bk = (P.bk || 0) + 1; else if (src === 'trap') P.tk = (P.tk || 0) + 1; else if (src) { P.wk = P.wk || {}; P.wk[src] = (P.wk[src] || 0) + 1; } P.kills++; const rp = P.rp || {}; P.money += Math.round(ZT[Z.k][4] * (P.cashM || 1) * (1 + .25 * (rp.cash || 0))); if (rp.vamp && up(P)) P.hp = Math.min(P.maxhp, P.hp + 4 * rp.vamp); if (rp.blast && Z.k !== 'x' && Math.random() < .1 * rp.blast) setTimeout(() => { if (r.g === g && !g.done) boom(r, Z.x, Z.z, 2.4, 90, 0, by, 'nade'); }, 60); if (Z.k === 'x') { P.gold = (P.gold || 0) + 1; H.log(r, `🌟 ${nm(r, P.id)} صاد الزومبي الذهبي! صندوق ذهبي`); } if (isBoss(Z.k)) P.boss = (P.boss || 0) + 1; }
    ev(r, { e: 'die', z: Z.id, x: r1(Z.x), z2: r1(Z.z), zk: Z.k, by: by || '' });
    if (Z.k === 'b') boom(r, Z.x, Z.z, 2.8, 120, 26, by, 'gas');
    if (Z.k === 'm') H.log(r, `🕷️ ${P ? nm(r, P.id) : 'أحد'} طيّح أم الزومبي!`);
    if (isBoss(Z.k)) H.log(r, `👑 ${P ? nm(r, P.id) : 'أحد'} طيّح ${({ k: 'العمدة', g: 'حارس المقبرة', s: 'الشيبة' })[Z.k]}!`);
    else if (!Z.raised) { (g.graves = g.graves || []).push([Z.x, Z.z, Date.now()]); if (g.graves.length > 30) g.graves.shift(); }
    const dr = isBoss(Z.k) || Z.k === 'm' ? 1 : Math.random() < .055 * (1 + .2 * ((P && P.luck) || 0)) ? 1 : 0;
    if (Z.k === 'x') ev(r, { e: 'goldz', by: by || '' });
    if (dr && Z.k !== 'x') g.drops.push({ id: ++g.did, k: isBoss(Z.k) ? 'ammo' : ['tamr', 'dallah', 'ammo'][Math.random() * 3 | 0], x: r1(Z.x), z: r1(Z.z), until: Date.now() + 25000 });
  }
  function dmgZ(r, Z, d, by) { Z.hp -= d; if (Z.hp <= 0) killZ(r, Z, by); }
  function boom(r, x, z, rad, dz, dp, by, kind) {
    const g = r.g, prev = g.src; g.src = prev === 'trap' ? 'trap' : 'boom'; ev(r, { e: 'boom', x: r1(x), z: r1(z), r: rad, kind });
    for (const Z of g.Z.slice()) { const d = Math.hypot(Z.x - x, Z.z - z); if (d < rad + ZT[Z.k][3]) dmgZ(r, Z, dz * (1 - d / (rad * 1.6)), by); }
    g.src = prev;
    for (const P of pzs(g)) { const d = Math.hypot(P.x - x, P.z - z); if (d < rad + .5 && by !== P.id) hurtPZ(r, P, dz * .6 * (1 - d / (rad * 1.6)), by); }
    if (dp) for (const P of plist(g)) if (hum(P) && Math.hypot(P.x - x, P.z - z) < rad) hurt(r, P, dp);
  }
  function hurt(r, P, d) {
    if (P.god) return;
    if (!up(P) || P.inv > Date.now()) return;
    if (P.armor > 0) { const a = Math.min(P.armor, d * .6); P.armor -= a; d -= a; }
    P.hp -= d; P.hurtAt = Date.now();
    if (P.hp <= 0) { P.hp = 0; P.down = true; P.downAt = Date.now(); P.rev = 0; P.fire = false; P.downs++; ev(r, { e: 'down', id: P.id }); H.log(r, `😵 ${nm(r, P.id)} طاح! قوّموه`); H.push(r);
      if (!plist(r.g).some(hum) && !(r.g.drive)) finish(r, false); }
  }
  // لاعب زومبي (وضع زومبي ضد ناس)
  function hurtPZ(r, P, d, by) {
    const g = r.g; if (!P.zom || P.dead) return; P.hp -= d; P.hurtAt = Date.now();
    if (P.hp <= 0) { P.hp = 0; P.dead = true; P.zr = Date.now() + 6000; P.fire = false; const K = by && g.P[by]; if (K && !K.zom) { K.money += 150; K.pk = (K.pk || 0) + 1; K.kills++; } ev(r, { e: 'pzdie', id: P.id, by: by || '', x: r1(P.x), z: r1(P.z) }); H.log(r, `🔫 ${K ? nm(r, K.id) : 'أحد'} طيّح ${nm(r, P.id)} (الزومبي)`); H.push(r); }
  }
  function turnZ(r, P, first) { // الإنسان يتحول زومبي
    const g = r.g; P.zom = true; P.down = false; P.dead = false; P.rev = 0; P.fire = false; P.maxhp = 320; P.hp = 320; P.armor = 0; P.w = ['claw']; P.cur = 0; P.ammo = { claw: Infinity }; P.nades = 0; P.tinv = []; P.spdM = 1.15; P.abilCd = 7000; P.cdAt = Date.now() + 3000; P.inCar = false;
    if (!first) { ev(r, { e: 'turn', id: P.id }); H.log(r, `🧟 ${nm(r, P.id)} صار زومبي!`); }
    const e = M.ENTRY[Math.random() * M.ENTRY.length | 0]; if (!first) { P.x = Math.max(.6, Math.min(M.W - .6, e[0])); P.z = Math.max(.6, Math.min(M.H - .6, e[1])); } snap(r, P);
  }
  function claw(r, P, now) { // ضربة اللاعب الزومبي
    const g = r.g; let best = null, bd = 1.7; for (const Q of plist(g)) { if (!hum(Q) || Q.inCar) continue; const dx = Q.x - P.x, dz = Q.z - P.z, d = Math.hypot(dx, dz); if (d > bd) continue; let da = Math.atan2(dx, dz) - P.aim; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da < 1.3 || d < .8) { bd = d; best = Q; } }
    ev(r, { e: 'claw', id: P.id, hit: best ? best.id : '' }); if (best) { const was = up(best); hurt(r, best, 26); if (was && best.down) P.inf = (P.inf || 0) + 1; }
  }
  function shoot(r, P, now) {
    const g = r.g, w = WEAP[P.w[P.cur]], a0 = P.aim;
    if (P.ammo[P.w[P.cur]] <= 0) { P.cur = 0; return; }
    if (w.ammo !== Infinity) P.ammo[P.w[P.cur]]--;
    const mx = Math.sin(a0) * .55, mz = Math.cos(a0) * .55, sx = P.x + mx, sz = P.z + mz;
    const wk = P.w[P.cur], rp = P.rp || {}, mul = (g.rule === 'knife' && !P.bot ? 0 : g.rule === 'nades' ? .35 : g.rule === 'glass' ? 2 : 1) * (1 + .15 * (rp.dmg || 0)) * (P.dmgM || 1) * (1 + .1 * Math.max(0, ((P.wl || {})[wk] || 1) - 1)) * (1 + .25 * ((P.ug || {})[wk] || 0));
    if (w.proj) { g.proj.push({ by: P.id, x: sx, z: sz, vx: Math.sin(a0) * 17, vz: Math.cos(a0) * 17, left: w.range, dmg: w.dmg * mul }); ev(r, { e: 'shot', id: P.id, w: P.w[P.cur], a: [] }); return; }
    const out = [];
    for (let i = 0; i < w.pel; i++) {
      const a = a0 + (Math.random() - .5) * w.spread * (P.buff > now ? .7 : 1), dx = Math.sin(a), dz = Math.cos(a), wall = M.rayLen(sx, sz, dx, dz, w.range);
      const hits = [];
      for (const Z of g.Z) { const ox = Z.x - sx, oz = Z.z - sz, t = ox * dx + oz * dz; if (t < 0 || t > wall) continue; const pd = Math.abs(ox * dz - oz * dx); if (pd < ZT[Z.k][3] + .08) hits.push([t, Z]); }
      for (const Q of pzs(g)) { if (Q === P) continue; const ox = Q.x - sx, oz = Q.z - sz, t = ox * dx + oz * dz; if (t < 0 || t > wall) continue; if (Math.abs(ox * dz - oz * dx) < .55) hits.push([t, Q]); }
      hits.sort((p, q) => p[0] - q[0]);
      let end = wall, hit = 0;
      g.src = wk;
      const crit = Math.random() < .12 * (rp.crit || 0) ? 3 : 1;
      for (const [t, Z] of hits.slice(0, w.pierce + (rp.rico || 0))) { if (Z.zom) { hurtPZ(r, Z, w.dmg * mul * .55 * (w.pel > 1 ? Math.max(.45, 1 - t / w.range) : 1), P.id); end = t; hit = 1; continue; } if (w.burn || (P.ug || {})[wk] >= 3) Z.slow = now + 900; const front = Z.k === 'a' && (Math.sin(Z.yaw) * -dx + Math.cos(Z.yaw) * -dz) > .35 ? .3 : 1; dmgZ(r, Z, crit * front * w.dmg * mul * (w.pel > 1 ? Math.max(.45, 1 - t / w.range) : 1), P.id); end = t; hit = 1; }
      if (w.pierce > 1 && hits.length) end = hits.length > w.pierce ? hits[w.pierce - 1][0] : wall;
      out.push([r1(sx + dx * end), r1(sz + dz * end), hit]);
    }
    g.src = '';
    ev(r, { e: 'shot', id: P.id, w: P.w[P.cur], x: r1(sx), z: r1(sz), a: out });
  }
  // قدرات الشخصيات
  function ability(r, P, now, a, dist) {
    const g = r.g, pw = P.pow || 1, ps = plist(g); P.cdAt = now + P.abilCd;
    if (P.zom) { const dx = Math.sin(a), dz = Math.cos(a); for (let t = 0; t < 4.5; t += .25) { const nx = P.x + dx * .25, nz = P.z + dz * .25; if (!M.walk(nx, nz)) break; P.x = nx; P.z = nz; } snap(r, P); ev(r, { e: 'lunge', id: P.id, x: r1(P.x), z: r1(P.z) }); claw(r, P, now); return; } const o = { e: 'abil', id: P.id, c: P.char, x: r1(P.x), z: r1(P.z), a: Math.round(a * 100) / 100 };
    if (P.char === 'abu') { for (const Q of ps) if (up(Q) && Math.hypot(Q.x - P.x, Q.z - P.z) < 6) Q.hp = Math.min(Q.maxhp, Q.hp + 35 * pw); }
    else if (P.char === 'sultan') P.rapid = now + 5000;
    else if (P.char === 'noura') { for (const Q of ps) { if (Math.hypot(Q.x - P.x, Q.z - P.z) > 8 || Q.dead) continue; if (Q.down) { Q.down = false; Q.hp = Math.round(Q.maxhp * .5); P.revives = (P.revives || 0) + 1; ev(r, { e: 'up', id: Q.id, by: P.id }); } else Q.hp = Math.min(Q.maxhp, Q.hp + 50 * pw); } }
    else if (P.char === 'muhannad') { const dx = Math.sin(a), dz = Math.cos(a); for (let t = 0; t < 5.5; t += .25) { const nx = P.x + dx * .25, nz = P.z + dz * .25; if (!M.walk(nx, nz)) break; P.x = nx; P.z = nz; } P.buff = Math.max(P.buff, now + 3000); snap(r, P); }
    else if (P.char === 'saleh') P.inv = now + 4000 + 400 * ((P.cl || 1) - 1);
    else if (P.char === 'umsalem') { const d = Math.min(10, Math.max(2, dist)), L = M.rayLen(P.x, P.z, Math.sin(a), Math.cos(a), d), x = P.x + Math.sin(a) * Math.max(1, L - .3), z = P.z + Math.cos(a) * Math.max(1, L - .3); (g.burn = g.burn || []).push({ x, z, r: 2.8, until: now + 5500, dps: 55 * pw, by: P.id }); o.tx = r1(x); o.tz = r1(z); }
    else if (P.char === 'captain') { const pts = [4.5, 7.5, 10.5].map(d => [P.x + Math.sin(a) * d, P.z + Math.cos(a) * d]); o.pts = pts.map(q => [r1(q[0]), r1(q[1])]); pts.forEach((q, i) => setTimeout(() => { if (r.g === g && !g.done) boom(r, q[0], q[1], 3.3, 240 * pw, 0, P.id, 'nade'); }, 1300 + i * 260)); }
    else if (P.char === 'tarteeb') { g.src = 'boom'; for (const Z of g.Z.slice()) if (Math.hypot(Z.x - P.x, Z.z - P.z) < 7) { if (Z.k === 'k' || Z.k === 'm') dmgZ(r, Z, 500 * pw, P.id); else killZ(r, Z, P.id); } g.src = ''; }
    else if (P.char === 'ghost') P.ghostT = now + 5000 + 500 * ((P.cl || 1) - 1);
    ev(r, o);
  }
  function snap(r, P) { P.snapAt = Date.now(); const q = r.players.find(x => x.id === P.id); if (q) H.sendTo(q, { t: 'gnet', g: 'zombie', k: 'snap', x: r1(P.x), z: r1(P.z) }); }
  // ---- البوتات (لاعبين يساعدونك) ----
  function botZ(r, P, now, dt) { // بوت زومبي (وضع زومبي ضد ناس)
    const g = r.g; let tgt = null, td = 1e9; for (const Q of plist(g)) { if (!hum(Q) || Q.inCar) continue; const d = Math.hypot(Q.x - P.x, Q.z - P.z); if (d < td) { td = d; tgt = Q; } }
    if (!tgt) return; P.aim = Math.atan2(tgt.x - P.x, tgt.z - P.z);
    if (td < 1.5 && now - (P.shotAt || 0) > 700) { P.shotAt = now; claw(r, P, now); }
    else if (td < 5 && td > 2.5 && now >= (P.cdAt || 0)) ability(r, P, now, P.aim, 4);
    let vx, vz; if (td < 5) { vx = (tgt.x - P.x) / td; vz = (tgt.z - P.z) / td; } else { const d = dirTo(g, P); if (!d) { vx = (tgt.x - P.x) / td; vz = (tgt.z - P.z) / td; } else [vx, vz] = d; }
    if (td < 1.1) return; const sp = 4.4 * dt, nx = P.x + vx * sp, nz = P.z + vz * sp;
    if (M.walk(nx, nz)) { P.x = nx; P.z = nz; } else if (M.walk(nx, P.z)) P.x = nx; else if (M.walk(P.x, nz)) P.z = nz;
  }
  function botP(r, P, now, dt) {
    const g = r.g; if (P.zom) { if (!P.dead) botZ(r, P, now, dt); return; } if (!up(P)) { P.fire = false; return; }
    // يشتري وقت الاستراحة
    if (g.sub === 'break') { for (const k of ['ak', 'shotgun']) if (!P.w.includes(k) && P.money >= ITEMS[k] + 50) { buy(r, P, k, true); break; } if (P.hp < P.maxhp * .6 && P.money >= ITEMS.heal) buy(r, P, 'heal', true); if (P.money > 1400 && Math.random() < .02) buy(r, P, Math.random() < .5 ? 'wire' : 'barrel', true); }
    if (g.sub === 'wave' && (P.tinv || []).length && Math.random() < .01) { const k = P.tinv.shift(), tx = P.x + Math.sin(P.aim) * 1.4, tz = P.z + Math.cos(P.aim) * 1.4; if (M.walk(tx, tz, .3)) (g.traps = g.traps || []).push({ id: ++g.did, k, x: r1(tx), z: r1(tz), by: P.id, hp: k === 'wire' ? 22 : 1, until: now + 90000 }); }
    let tgt = null, td = 1e9;
    for (const Z of g.Z.concat(pzs(g))) { const d = Math.hypot(Z.x - P.x, Z.z - P.z); if (d < td && d < (g.wx === 'storm' ? 9 : 12.5) && M.rayLen(P.x, P.z, (Z.x - P.x) / d, (Z.z - P.z) / d, d) >= d - .3) { td = d; tgt = Z; } }
    if (tgt && P.nades > 0 && now - (P.nadeAt || 0) > 4000 && td > 4 && g.Z.filter(Z => Math.hypot(Z.x - tgt.x, Z.z - tgt.z) < 3.5).length >= 4) { P.nades--; P.nadeAt = now; const tx = tgt.x, tz = tgt.z; ev(r, { e: 'nade', id: P.id, x: r1(P.x), z: r1(P.z), tx: r1(tx), tz: r1(tz) }); setTimeout(() => { if (r.g === g && !g.done) boom(r, tx, tz, 4.2, 230, 22, P.id, 'nade'); }, 1050); }
    if (tgt) { P.aim = Math.atan2(tgt.x - P.x, tgt.z - P.z) + (Math.random() - .5) * .3; P.fire = true; const best = P.w.indexOf(td < 7 && P.w.includes('shotgun') ? 'shotgun' : P.w.includes('ak') ? 'ak' : P.w[P.w.length - 1]); if (best >= 0 && P.ammo[P.w[best]] > 0) P.cur = best; } else P.fire = false;
    if (now >= (P.cdAt || 0) && g.sub === 'wave' && (g.Z.filter(Z => Math.hypot(Z.x - P.x, Z.z - P.z) < 6).length >= 3 || (P.char === 'noura' && plist(g).some(Q => Q.down && Math.hypot(Q.x - P.x, Q.z - P.z) < 8)))) ability(r, P, now, P.aim, 7);
    // الحركة: يقوّم الطايح، يبعد عن الزومبي القريب، ويلحق ربعه
    let gx = 0, gz = 0;
    const downed = plist(g).find(Q => Q.down && !Q.zom && Math.hypot(Q.x - P.x, Q.z - P.z) < 18);
    const lead = plist(g).filter(Q => Q !== P && hum(Q) && !Q.bot).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    if (downed && !(tgt && td < 3)) { gx = downed.x - P.x; gz = downed.z - P.z; if (Math.hypot(gx, gz) < .8) gx = gz = 0; }
    else if (tgt && td < 4.5) { gx = P.x - tgt.x; gz = P.z - tgt.z; }
    else if (g.mode === 'escape' && !lead) { const pt = g.got >= 3 ? carC() : (g.drops.find(d => d.k === 'part') || {}); const tx = pt[0] !== undefined ? pt[0] : pt.x, tz = pt[1] !== undefined ? pt[1] : pt.z; if (tx !== undefined && Math.hypot(tx - P.x, tz - P.z) > 1.5) { gx = tx - P.x; gz = tz - P.z; } }
    else if (lead) { const d = Math.hypot(lead.x - P.x, lead.z - P.z); if (d > 3.5) { gx = lead.x - P.x; gz = lead.z - P.z; } }
    else { const hm = M.meta.home, d = Math.hypot(hm[0] - P.x, hm[1] - P.z); if (d > 4) { gx = hm[0] - P.x; gz = hm[1] - P.z; } }
    const l = Math.hypot(gx, gz); if (l < .1) return;
    const sp = 4.6 * dt, nx = P.x + gx / l * sp, nz = P.z + gz / l * sp;
    if (M.walk(nx, nz)) { P.x = nx; P.z = nz; } else if (M.walk(nx, P.z)) P.x = nx; else if (M.walk(P.x, nz)) P.z = nz;
    else { const a = Math.atan2(gx, gz) + (Math.random() < .5 ? 1.3 : -1.3); const x2 = P.x + Math.sin(a) * sp, z2 = P.z + Math.cos(a) * sp; if (M.walk(x2, z2)) { P.x = x2; P.z = z2; } }
  }
  // ---- سواقة الجيب (وضع الهروب) ----
  function startDrive(r, ps) {
    const g = r.g, near = ps.filter(P => hum(P)).sort((a, b) => (a.bot - b.bot) || Math.hypot(a.x - carC()[0], a.z - carC()[1]) - Math.hypot(b.x - carC()[0], b.z - carC()[1]));
    const cs = M.meta.carStart; g.drive = { x: cs[0], z: cs[1], yaw: cs[2], v: 0, hp: 900, max: 900, drv: near[0] ? near[0].id : '', ix: 0, iz: 0, at: Date.now() };
    for (const P of ps) if (!P.dead && !P.zom) { if (P.down) { P.down = false; P.hp = Math.round(P.maxhp * .4); } P.inCar = true; }
    const W = M.W, D = g.Dexit = new Int16Array(W * M.H).fill(32767), q = [];
    const ex = M.meta.exit; for (let i = 0; i < W; i++) for (let j = 0; j < M.H; j++) if (Math.hypot(i + .5 - ex[0], j + .5 - ex[1]) < 3.5 && M.free(i, j)) { D[i + j * W] = 0; q.push(i + j * W); }
    for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = (k / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (x >= 0 && z >= 0 && x < W && z < M.H && M.free(x, z) && D[x + z * W] > D[k] + 1) { D[x + z * W] = D[k] + 1; q.push(x + z * W); } } }
    ev(r, { e: 'drive', id: g.drive.drv, ex: M.meta.exit }); H.log(r, `🚙 الجيب اشتغل! ${g.drive.drv ? nm(r, g.drive.drv) : 'أحد'} يسوق، روحوا للمخرج (السهم الأخضر)!`); H.push(r);
  }
  function driveTick(r, ps, now, dt) {
    const g = r.g, C = g.drive; let D = g.P[C.drv];
    // لو السوّاق راح أو ما يحرّك من ٥ ثواني (وهو إنسان) ينتقل لغيره، والبوت يسوق لحاله
    if (!D || D.zom || D.dead || !D.inCar) { const nx = ps.find(P => P.inCar && !P.bot) || ps.find(P => P.inCar); if (nx) { C.drv = nx.id; D = nx; ev(r, { e: 'drive', id: C.drv }); } }
    let ix = C.ix, iz = C.iz;
    if (!D || D.bot || now - (C.inAt || 0) > 5000) { const d = dirTo(g, C, g.Dexit); if (d) { ix = d[0]; iz = d[1]; } }
    const mag = Math.min(1, Math.hypot(ix, iz));
    if (mag > .15) { const want = Math.atan2(ix, iz); let da = want - C.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); C.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, da)); C.v += (9 * mag * Math.max(.25, Math.cos(da)) - C.v) * Math.min(1, dt * 2.2); } else C.v *= Math.max(0, 1 - dt * 3);
    const nx = C.x + Math.sin(C.yaw) * C.v * dt, nz = C.z + Math.cos(C.yaw) * C.v * dt;
    if (M.walk(nx, nz, .45)) { C.x = nx; C.z = nz; } else if (M.walk(nx, C.z, .45)) C.x = nx; else if (M.walk(C.x, nz, .45)) C.z = nz; else C.v *= .3;
    for (const Z of g.Z.slice()) { const d = Math.hypot(Z.x - C.x, Z.z - C.z); if (d < 1.6 + ZT[Z.k][3] * .5) { if (C.v > 3) { g.src = 'car'; if (isBoss(Z.k) || Z.k === 'm') { dmgZ(r, Z, 90 * dt * C.v, C.drv); Z.slow = now + 600; } else { killZ(r, Z, C.drv); ev(r, { e: 'splat', x: r1(Z.x), z: r1(Z.z) }); } g.src = ''; } else if (now >= Z.atk) { Z.atk = now + 900; C.hp -= ZT[Z.k][2]; } } }
    for (const P of pzs(g)) { const d = Math.hypot(P.x - C.x, P.z - C.z); if (d < 1.7 && C.v > 3) hurtPZ(r, P, 200, C.drv); else if (d < 1.9 && now >= (P.carAt || 0)) { P.carAt = now + 800; C.hp -= 20; } }
    let i = 0; for (const P of ps) if (P.inCar) { const off = [[0, -.4], [.6, .2], [-.6, .2], [.6, -1], [-.6, -1], [0, -1.4], [.6, 1], [-.6, 1]][i++ % 8], cs = Math.cos(C.yaw), sn = Math.sin(C.yaw); P.x = C.x + off[0] * cs + off[1] * sn; P.z = C.z - off[0] * sn + off[1] * cs; }
    if (Math.hypot(C.x - M.meta.exit[0], C.z - M.meta.exit[1]) < 3.5) { g.drove = true; ev(r, { e: 'escape' }); H.log(r, '🚙 طلعتوا من الحارة بالجيب!'); return 1; }
    if (C.hp <= 0) { ev(r, { e: 'boom', x: r1(C.x), z: r1(C.z), r: 5, kind: 'nade' }); H.log(r, '💥 الزومبي كسروا الجيب!'); return -1; }
    return 0;
  }
  function inShop(P) { return M.SHOPS.some(s => P.x > s.x0 - .6 && P.x < s.x1 + .6 && P.z > s.z0 - .6 && P.z < s.z1 + .6); }
  function buy(r, P, k, any) {
    const UGP = [450, 750, 1100], wk = P.w[P.cur], price = k === 'upg' ? UGP[(P.ug || {})[wk] || 0] : ITEMS[k]; if (!price || P.money < price || !up(P) || (!any && !inShop(P))) return false;
    if (k === 'upg') { P.ug = P.ug || {}; if ((P.ug[wk] || 0) >= 3) return false; P.ug[wk] = (P.ug[wk] || 0) + 1; P.money -= price; ev(r, { e: 'buy', id: P.id, it: 'upg', w: wk, lv: P.ug[wk] }); return true; }
    if (k === 'dog') { if (P.dog || P.zom || r.g.mode === 'pvz') return false; P.dog = { x: P.x - .7, z: P.z - .7, yaw: P.aim || 0, a: 0, at: 0 }; P.money -= price; ev(r, { e: 'buy', id: P.id, it: 'dog' }); H.log(r, `🐕 ${nm(r, P.id)} جاب كلب يفزع له`); return true; }
    if (k === 'air') { if ((P.air || 0) >= 2) return false; P.air = (P.air || 0) + 1; P.money -= price; ev(r, { e: 'buy', id: P.id, it: 'air' }); return true; }
    if (k === 'wire' || k === 'barrel' || k === 'wall') { P.tinv = P.tinv || []; if (P.tinv.length >= 4) return false; P.tinv.push(k); P.money -= price; ev(r, { e: 'buy', id: P.id, it: k }); return true; }
    if (WEAP[k]) { if (P.w.includes(k)) { P.ammo[k] = WEAP[k].ammo; } else { if (P.w.length >= 3) P.w.splice(P.cur === 0 ? 1 : P.cur, 1); P.w.push(k); P.ammo[k] = WEAP[k].ammo; P.cur = P.w.indexOf(k); } }
    else if (k === 'ammo') { for (const w of P.w) if (WEAP[w].ammo !== Infinity) P.ammo[w] = WEAP[w].ammo; }
    else if (k === 'heal') { if (P.hp >= P.maxhp) return false; P.hp = P.maxhp; }
    else if (k === 'armor') { if (P.armor >= 99) return false; P.armor = 100; }
    else if (k === 'nade') { if (P.nades >= 6) return false; P.nades = Math.min(6, P.nades + 3); }
    P.money -= price; ev(r, { e: 'buy', id: P.id, it: k }); return true;
  }
  function tick(r) {
    const g = r.g; if (!g || g.done) return; M = g.M;
    const now = Date.now(), dt = Math.min(.12, (now - g.last) / 1000); g.last = now; g.n++;
    const ps = plist(g);
    if (g.sub === 'wave') {
      if (g.n % 6 === 0) flow(g);
      // نطلّع زومبي
      if (g.toSpawn > 0 && g.Z.length < CAP + ps.length * 3 && now >= g.spawnT) { spawnZ(g, pickType(g)); g.toSpawn--; g.spawnT = now + Math.max(220, 1300 - g.wave * 70) * SC; }
      // حركة الزومبي
      for (const Z of g.Z) {
        const t = ZT[Z.k]; const spd = g.DF[2] * (g.night ? 1.15 : 1) * (g.wev === 'rush' ? 1.35 : 1) * (Z.k === 'n' ? Math.min(2.7, t[1] + g.wave * .05) : t[1]) * (Z.slow > now ? .5 : 1) * (Z.haste > now ? 1.55 : 1) * (Z.charge > now ? 3.2 : 1);
        let tgt = null, td = 1e9; for (const P of ps) { if (!hum(P) || P.ghostT > now || P.inCar) continue; const d = Math.hypot(P.x - Z.x, P.z - Z.z) + (P.aggro || 0); if (d < td) { td = d; tgt = P; } } if (tgt) td = Math.hypot(tgt.x - Z.x, tgt.z - Z.z);
        let vx = 0, vz = 0;
        if (Z.k === 'x') { if (now > Z.until) { g.Z.splice(g.Z.indexOf(Z), 1); ev(r, { e: 'goldgone', z: Z.id }); break; } if (tgt && td < 9) { vx = (Z.x - tgt.x) / td; vz = (Z.z - tgt.z) / td; } else { if (!Z.wd || now > Z.wdT) { Z.wdT = now + 2000; const a = Math.random() * 6.28; Z.wd = [Math.sin(a), Math.cos(a)]; } [vx, vz] = Z.wd; } tgt = null; td = 1e9; }
        else if (Z.toObj && g.obj && !(tgt && td < 2.5)) { const dx = g.obj.x - Z.x, dz = g.obj.z - Z.z, dd = Math.hypot(dx, dz) || 1; const d2 = dd > 3 && dirTo(g, Z, g.Dobj); if (d2) { vx = d2[0]; vz = d2[1]; } else if (dd > t[3] + .9) { vx = dx / dd; vz = dz / dd; } tgt = null; }
        else if (tgt && td < 5.5) { vx = (tgt.x - Z.x) / td; vz = (tgt.z - Z.z) / td; } else { const d = dirTo(g, Z); if (d) { vx = d[0]; vz = d[1]; } else if (tgt) { vx = (tgt.x - Z.x) / td; vz = (tgt.z - Z.z) / td; } }
        // يتباعدون عن بعض
        for (const O of g.Z) { if (O === Z) continue; const dx = Z.x - O.x, dz = Z.z - O.z, d = dx * dx + dz * dz, rr = t[3] + ZT[O.k][3]; if (d < rr * rr && d > 1e-4) { const k = (rr - Math.sqrt(d)) / Math.sqrt(d) * 1.6; vx += dx * k; vz += dz * k; } }
        const l = Math.hypot(vx, vz);
        if (l > .01 && !(tgt && td < t[3] + .45)) {
          const s = spd * dt / Math.max(1, l), nx = Z.x + vx * s, nz = Z.z + vz * s, rr = Math.min(.3, t[3] * .6);
          const wall = g.walls && g.walls.find(w => Math.hypot(w.x - nx, w.z - nz) < .85 + t[3] * .5);
          if (wall) { if (now >= Z.atk) { Z.atk = now + 900; wall.hp -= t[2] * 1.5; if (wall.hp <= 0) { ev(r, { e: 'wallbreak', x: wall.x, z: wall.z }); g.walls = g.walls.filter(w => w !== wall); g.traps = (g.traps || []).filter(q => q.id !== wall.id); } else ev(r, { e: 'wallhit', x: wall.x, z: wall.z }); } }
          else if (M.walk(nx, nz, rr)) { Z.x = nx; Z.z = nz; } else if (M.walk(nx, Z.z, rr)) Z.x = nx; else if (M.walk(Z.x, nz, rr)) Z.z = nz;
          else if (!M.free(Z.x | 0, Z.z | 0)) { const d = dirTo(g, Z); if (d) { Z.x += d[0] * s; Z.z += d[1] * s; } }
        }
        if (l > .01) Z.yaw = Math.atan2(vx, vz);
        if (tgt && Z.k === 'h' && td < 10 && now > (Z.scr || 0)) { Z.scr = now + 9000; ev(r, { e: 'scream', z: Z.id, x: r1(Z.x), z2: r1(Z.z) }); for (const O of g.Z) if (Math.hypot(O.x - Z.x, O.z - Z.z) < 9) O.haste = now + 5000; }
        if (Z.k === 'k' && !Z.chg) Z.chg = now + 4000;
        if (Z.k === 'g' && now > (Z.rz || (Z.rz = now + 4000))) { Z.rz = now + 7000; const gr = (g.graves || []).filter(q => now - q[2] < 40000 && Math.hypot(q[0] - Z.x, q[1] - Z.z) < 16).slice(-3); const pts = [];
          for (const q of gr) { g.graves.splice(g.graves.indexOf(q), 1); const N = spawnZ(g, 'n'); N.x = q[0]; N.z = q[1]; N.raised = 1; N.hp = N.max = Math.round(g.baseHp * .7); pts.push([r1(q[0]), r1(q[1])]); }
          if (pts.length) ev(r, { e: 'raise', z: Z.id, pts }); }
        if (Z.k === 's' && tgt && td < 14 && now > (Z.scr || (Z.scr = now + 3000))) { Z.scr = now + 13000; ev(r, { e: 'dark', z: Z.id, ms: 6000 }); for (const O of g.Z) if (Math.hypot(O.x - Z.x, O.z - Z.z) < 14) O.haste = now + 6000; H.log(r, '🌑 الشيبة صرخ وطفّى الأنوار!'); }
        if (Z.k === 'm' && now > (Z.brood || (Z.brood = now + 3000))) { Z.brood = now + 6500; if (g.Z.length < CAP + 12) { for (let q = 0; q < 2; q++) { const C2 = spawnZ(g, 'f'); C2.x = Z.x + (Math.random() - .5) * .8; C2.z = Z.z + (Math.random() - .5) * .8; C2.hp = C2.max = Math.round(g.baseHp * .3); } ev(r, { e: 'birth', z: Z.id, x: r1(Z.x), z2: r1(Z.z) }); } }
        if (tgt && Z.k === 'k' && td > 3.5 && td < 13 && now > Z.chg) { Z.chg = now + 7000; Z.charge = now + 900; ev(r, { e: 'charge', z: Z.id }); }
        if (tgt) { Z.yaw = td < 3 ? Math.atan2(tgt.x - Z.x, tgt.z - Z.z) : Z.yaw; if (td < t[3] + .55 && now >= Z.atk) { Z.atk = now + 850; hurt(r, tgt, t[2] * g.DF[1] * (g.night ? 1.2 : 1) * (g.wev === 'bloodrain' ? 1.15 : 1)); if (tgt.rp && tgt.rp.thorn) dmgZ(r, Z, 20 * tgt.rp.thorn, tgt.id); ev(r, { e: 'bite', z: Z.id, id: tgt.id }); } }
      }
    }
    // اللاعبين
    for (const P of ps) {
      if (P.zom) { if (P.dead) { if (now > (P.zr || 0)) { P.dead = false; P.hp = P.maxhp; const e = M.ENTRY[Math.random() * M.ENTRY.length | 0]; P.x = Math.max(.6, Math.min(M.W - .6, e[0])); P.z = Math.max(.6, Math.min(M.H - .6, e[1])); snap(r, P); ev(r, { e: 'pzup', id: P.id }); } continue; }
        if (P.bot) botP(r, P, now, dt); else if (P.fire && now - (P.shotAt || 0) > 650) { P.shotAt = now; claw(r, P, now); } if (P.hp < P.maxhp && now - (P.hurtAt || 0) > 5000) P.hp = Math.min(P.maxhp, P.hp + 12 * dt); continue; }
      if (P.bot) botP(r, P, now, dt);
      if (P.down) {
        if (g.mode === 'pvz' && now - P.downAt > 15000) { turnZ(r, P); H.push(r); if (!plist(g).some(hum)) return finish(r, false); continue; }
        if (now - P.downAt > BLEED) { P.down = false; P.dead = true; ev(r, { e: 'dead', id: P.id }); H.log(r, `💀 ${nm(r, P.id)} مات (يرجع الموجة الجاية)`); H.push(r); continue; }
        const helper = ps.find(Q => Q !== P && hum(Q) && Math.hypot(Q.x - P.x, Q.z - P.z) < 1.6);
        if (helper) { P.rev += dt * 1000 * (helper.revM || 1); if (P.rev >= REVIVE) { P.down = false; P.hp = Math.round(P.maxhp * .4); helper.money += 50; helper.revives = (helper.revives || 0) + 1; ev(r, { e: 'up', id: P.id, by: helper.id }); H.log(r, `🙌 ${nm(r, helper.id)} قوّم ${nm(r, P.id)}`); H.push(r); } }
        else P.rev = Math.max(0, P.rev - dt * 500);
        continue;
      }
      if (P.dead) continue;
      if (P.regen && P.hp < P.maxhp) P.hp = Math.min(P.maxhp, P.hp + P.regen * dt);
      if (P.fire && g.sub !== 'intro') { const w = WEAP[P.w[P.cur]], cd = 1000 / ((1 + .15 * ((P.rp || {}).rate || 0)) * w.rate * (P.buff > now ? 1.5 : 1) * (P.rapid > now ? 2 : 1) * (1 + .12 * ((P.ug || {})[P.w[P.cur]] || 0))); if (now - P.shotAt >= cd) { P.shotAt = now; shoot(r, P, now); } }
      for (const d of g.drops) if (d.until > now && Math.hypot(d.x - P.x, d.z - P.z) < 1.1) {
        d.until = 0;
        if (d.k === 'note') { (g.notes = g.notes || []).push(d.n); ev(r, { e: 'pick', id: P.id, it: 'note', n: d.n, d: d.id }); H.push(r); continue; }
        if (d.k === 'part') { g.got = (g.got || 0) + 1; ev(r, { e: 'part', id: P.id, n: g.got, d: d.id }); H.log(r, `🔧 ${nm(r, P.id)} لقى قطعة (${g.got}/3)`); if (g.got >= 3) H.log(r, '🚙 القطع كاملة! روحوا الجيب (النور الأخضر) وصلّحوه'); H.push(r); continue; }
        if (d.k === 'crate') { const opts = Object.keys(WEAP).filter(w => w !== 'pistol' && !P.w.includes(w)), w = opts[Math.random() * opts.length | 0];
          if (w) { if (P.w.length >= 3) P.w.splice(P.cur === 0 ? 1 : P.cur, 1); P.w.push(w); P.cur = P.w.indexOf(w); P.ammo[w] = WEAP[w].ammo; }
          for (const x of P.w) if (WEAP[x].ammo !== Infinity) P.ammo[x] = WEAP[x].ammo; P.armor = 100; P.nades = Math.min(6, P.nades + 2);
          ev(r, { e: 'pick', id: P.id, it: 'crate', w: w || '', d: d.id }); H.push(r); continue; }
        if (d.k === 'tamr') P.hp = Math.min(P.maxhp, P.hp + 45); else if (d.k === 'dallah') P.buff = now + 14000; else for (const w of P.w) if (WEAP[w].ammo !== Infinity) P.ammo[w] = WEAP[w].ammo;
        ev(r, { e: 'pick', id: P.id, it: d.k, d: d.id }); H.push(r);
      }
    }
    g.drops = g.drops.filter(d => d.until > now);
    if (g.traps && g.traps.length) { for (const t of g.traps) { if (t.hp <= 0 || t.k === 'wall') continue; const near = g.Z.filter(Z => Math.hypot(Z.x - t.x, Z.z - t.z) < (t.k === 'wire' ? 1.25 : 1.4) + ZT[Z.k][3] * .5);
        if (!near.length) continue; if (t.k === 'barrel') { t.hp = 0; g.src = 'trap'; boom(r, t.x, t.z, 3.8, 260, 20, t.by, 'nade'); g.src = ''; continue; }
        for (const Z of near) { Z.slow = now + 400; const prev = g.src; g.src = 'trap'; dmgZ(r, Z, 30 * dt, t.by); g.src = prev; t.hp -= dt; } }
      const n0 = g.traps.length; g.traps = g.traps.filter(t => t.hp > 0 && t.until > now); if (g.traps.length !== n0) H.push(r); }
    if (g.obj && g.sub === 'wave') { for (const Z of g.Z) if (Z.toObj && Math.hypot(Z.x - g.obj.x, Z.z - g.obj.z) < ZT[Z.k][3] + 1.1 && now >= Z.atk) { Z.atk = now + 900; g.obj.hp -= ZT[Z.k][2]; if (!g.objHit || now - g.objHit > 1500) { g.objHit = now; ev(r, { e: 'objhit' }); } }
      if (g.obj.hp <= 0) { g.obj.hp = 0; ev(r, { e: 'objdown' }); H.log(r, '🕌 الزومبي كسروا ' + M.meta.objN + '!'); return finish(r, false); } }
    if (g.mode === 'escape' && g.got >= 3 && !g.done && !g.drive) { const n2 = ps.filter(P => up(P) && Math.hypot(P.x - carC()[0], P.z - carC()[1]) < 3.2).length;
      if (n2) { g.fix = Math.min(g.fixN, (g.fix || 0) + dt * (1 + (n2 - 1) * .5)); if (g.fix >= g.fixN && !g.drive) startDrive(r, ps); } }
    if (g.drive) { const res = driveTick(r, ps, now, dt); if (res) return finish(r, res > 0); }
    g.burn = (g.burn || []).filter(f => f.until > now);
    for (const f of g.burn) for (const Z of g.Z.slice()) if (Math.hypot(Z.x - f.x, Z.z - f.z) < f.r) { Z.slow = now + 400; dmgZ(r, Z, f.dps * dt, f.by); }
    // الطراطيع
    for (const p of g.proj.slice()) {
      const st = dt, nx = p.x + p.vx * st, nz = p.z + p.vz * st; p.left -= Math.hypot(p.vx, p.vz) * st;
      const hitZ = g.Z.find(Z => Math.hypot(Z.x - nx, Z.z - nz) < ZT[Z.k][3] + .25), wall = M.rayLen(p.x, p.z, p.vx / 17, p.vz / 17, 17 * st + .01) < 17 * st;
      if (hitZ || wall || p.left <= 0) { g.proj.splice(g.proj.indexOf(p), 1); boom(r, nx, nz, 3.3, p.dmg, 0, p.by, 'fire'); } else { p.x = nx; p.z = nz; }
    }
    // الكلاب المساعدة: تلحق صاحبها، وتعض أقرب زومبي حوله
    for (const P of ps) { const D = P.dog; if (!D) continue; if (P.zom) { P.dog = null; continue; }
      const mv = (tx, tz, sp) => { const dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz); if (d < .05) return d; const st = Math.min(d, sp * dt), nx = D.x + dx / d * st, nz = D.z + dz / d * st; if (M.walk(nx, nz, .25)) { D.x = nx; D.z = nz; } else if (M.walk(nx, D.z, .25)) D.x = nx; else if (M.walk(D.x, nz, .25)) D.z = nz; D.yaw = Math.atan2(dx, dz); return d; };
      const od = Math.hypot(P.x - D.x, P.z - D.z); if (od > 16 || !M.walk(D.x, D.z, .2)) { D.x = P.x - .6; D.z = P.z - .6; }
      let T = null, td = 7; if (!P.dead) for (const Z of g.Z) { if (Z.k === 'x') continue; const d = Math.hypot(Z.x - D.x, Z.z - D.z); if (d < td && Math.hypot(Z.x - P.x, Z.z - P.z) < 11) { td = d; T = Z; } }
      if (T) { if (td > .5 + ZT[T.k][3]) { mv(T.x, T.z, 6.2); D.a = 1; } else { D.yaw = Math.atan2(T.x - D.x, T.z - D.z); D.a = 2; if (now >= D.at) { D.at = now + 650; dmgZ(r, T, Math.round((30 + g.wave * 4) * (isBoss(T.k) ? .5 : 1)), P.id); T.slow = now + 400; } } }
      else if (od > 2.2) { mv(P.x - Math.sin(P.aim) * 1.2, P.z - Math.cos(P.aim) * 1.2, od > 5 ? 7 : 5.2); D.a = 1; } else D.a = 0; }
    if (g.sub === 'wave' && g.toSpawn <= 0 && !g.Z.some(Z => Z.k !== 'x')) endWave(r);
    // نرسل المواقع كل ١٠٠ms
    if (g.n % 2 === 0) H.cast(r, { t: 'gnet', g: 'zombie', k: 's', p: ps.map(P => [P.id, r1(P.x), r1(P.z), Math.round(P.aim * 100) / 100, Math.round(P.hp / P.maxhp * 100), P.down ? 1 : P.dead ? 2 : 0, P.w[P.cur], P.fire ? 1 : 0, P.char, (P.inv > now ? 1 : 0) | (P.ghostT > now ? 2 : 0) | (P.rapid > now ? 4 : 0) | (P.zom ? 8 : 0) | (P.inCar ? 16 : 0), P.skin || '', P.title || '']), car: g.drive ? [r1(g.drive.x), r1(g.drive.z), Math.round(g.drive.yaw * 100) / 100, Math.round(g.drive.hp / g.drive.max * 100), g.drive.drv] : null,
      bn: (g.burn || []).map(f => [r1(f.x), r1(f.z), f.r]), z: g.Z.map(Z => [Z.id, r1(Z.x), r1(Z.z), Math.round(Z.yaw * 10) / 10, Z.k, Math.round(Z.hp / Z.max * 100)]), d: g.drops.map(d => [d.id, d.k, d.x, d.z]), tp: (g.traps || []).map(t => [t.id, t.k, t.x, t.z]), dg: ps.filter(P => P.dog).map(P => [P.id, r1(P.dog.x), r1(P.dog.z), Math.round(P.dog.yaw * 10) / 10, P.dog.a]), pr: g.proj.map(p => [r1(p.x), r1(p.z)]) });
    // الحالة (الفلوس والذخيرة) كل ثانية
    if (g.n % 20 === 0) H.push(r);
  }
  return {
    min: 1, max: 8, WEAP, ITEMS,
    start(r) {
      const now = Date.now(); M = MAPS.get(r.opts.zmap);
      const g = r.g = { M, map: M.id, id: Math.random().toString(36).slice(2, 8), sub: 'intro', P: {}, Z: [], zid: 0, did: 0, drops: [], proj: [], wave: +process.env.ZOMBIE_WAVE0 || 0, DF: DIFF[r.opts.zdiff] || DIFF.normal, diff: DIFF[r.opts.zdiff] ? r.opts.zdiff : 'normal', rule: r.opts.zmode === 'weekly' ? ruleOf() : '', mode: ['stand', 'escape', 'pvz', 'night', 'siege', 'weekly'].includes(r.opts.zmode) ? r.opts.zmode : 'waves', waves: ['escape', 'night'].includes(r.opts.zmode) ? 0 : r.opts.zwaves === undefined ? (r.opts.zmode === 'pvz' ? 8 : 15) : r.opts.zwaves || (r.opts.zmode === 'pvz' ? 8 : 0), wx: WX.includes(r.opts.zwx) ? r.opts.zwx : WX[Math.random() < .45 ? 0 : Math.random() < .5 ? 1 : 2], toSpawn: 0, last: now, n: 0, done: false, win: null };
      const CH = Object.keys(ZM.CHARS).filter(c => !ZM.CHARS[c].team);
      r.players.forEach((q, i) => {
        const s = M.SPAWN[i % M.SPAWN.length];
        g.P[q.id] = { id: q.id, nades: 2, x: s[0], z: s[1], aim: Math.PI, hp: 100, maxhp: 100, armor: 0, money: 0, kills: 0, downs: 0, w: ['pistol'], cur: 0, ammo: { pistol: Infinity }, fire: false, shotAt: 0, buff: 0, down: false, dead: false, downAt: 0, rev: 0, hurtAt: 0, lastMv: now, bot: !!q.bot };
        // الشخصية والبيركات من مخزن اللاعب (البوت شخصية عشوائية)
        const lo = q.bot ? { c: CH[(i * 3 + 1) % CH.length], cl: 1, w: '', wl: {}, pk: {} } : (H.zarm && H.zarm() ? H.zarm().loadout(H.keyOf(q), !!q.staff) : { c: 'abu', cl: 1, w: '', wl: {}, pk: {} });
        const P = g.P[q.id], st = ZM.stat(lo.c, lo.cl), pk = lo.pk || {};
        Object.assign(P, { skin: lo.s || '', char: lo.c, cl: lo.cl, wl: lo.wl || {}, pow: st.pow, abilCd: st.cd * 1000, cdAt: now + 6000, dmgM: st.dmg * (st.tdmg || 1) * (1 + .05 * (pk.dmg || 0)), spdM: st.spd, cashM: st.cash, revM: st.rev * (1 + .12 * (pk.rev || 0)), regen: st.regen, aggro: st.aggro, luck: pk.luck || 0 });
        P.maxhp = 100 + st.hp + (st.thp || 0) + 10 * (pk.hp || 0); P.hp = P.maxhp; P.nades = 2 + st.nades + (pk.nade || 0); P.money = 150 * (pk.cash || 0); P.armor = 20 * (pk.armor || 0);
        if (lo.w && WEAP[lo.w]) { P.w.push(lo.w); P.ammo[lo.w] = WEAP[lo.w].ammo; }
        P.title = lo.t || ''; P.ali = !!q.ali;
      });
      if (g.mode === 'pvz') { const ids = Object.keys(g.P).sort(() => Math.random() - .5), nz = Math.max(1, Math.round(ids.length / 4)); if (ids.length < 2) g.mode = 'waves'; else ids.slice(0, nz).forEach(id => { const P = g.P[id]; P.orig = true; turnZ(r, P, true); const e = M.ENTRY[Math.random() * M.ENTRY.length | 0]; P.x = Math.max(.6, Math.min(M.W - .6, e[0])); P.z = Math.max(.6, Math.min(M.H - .6, e[1])); }); }
      r.winner = null; r.winTeam = null; r.phase = 'play'; g.t0 = now;
      if (g.mode === 'stand') { g.obj = { x: M.meta.obj[0], z: M.meta.obj[1], hp: 1800 + 450 * (r.players.length - 1) }; g.obj.max = g.obj.hp; const W = M.W, D = g.Dobj = new Int16Array(W * M.H).fill(32767), q = M.meta.door.map(([i, j]) => i + j * W); q.forEach(k => { D[k] = 0; });
        for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = (k / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (x >= 0 && z >= 0 && x < W && z < M.H && M.free(x, z) && D[x + z * W] > D[k] + 1) { D[x + z * W] = D[k] + 1; q.push(x + z * W); } } } }
      { const nn = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - .5); M.meta.notes.slice().sort(() => Math.random() - .5).slice(0, 3).forEach(([x, z], i) => g.drops.push({ id: ++g.did, k: 'note', n: nn[i], x, z, until: Infinity })); }
      if (g.mode === 'escape') { g.got = 0; g.fix = 0; g.fixN = process.env.ZOMBIE_FASTFIX ? .5 : 20; if (process.env.ZOMBIE_FASTFIX) g.got = 3; for (const [x, z] of M.meta.parts.slice().sort(() => Math.random() - .5).slice(0, 3)) g.drops.push({ id: ++g.did, k: 'part', x, z, until: Infinity }); }
      if (g.mode === 'pvz') H.log(r, `🧟 زومبي ضد ناس: ${Object.values(g.P).filter(P => P.zom).map(P => nm(r, P.id)).join('، ')} زومبي! اللي يطيح يصير منهم`);
      else if (g.mode === 'night') H.log(r, '🌙 ليلة كاملة: موجات بلا نهاية، كم تصمدون؟');
      else if (g.mode === 'weekly') { const W = WRULE[g.rule]; H.log(r, `🏅 تحدي الأسبوع «${W[0]}»: ${W[1]}`); if (g.rule === 'glass') for (const P of plist(g)) { P.maxhp = 40; P.hp = 40; } }
      else if (g.mode === 'siege') { H.log(r, '🪵 الحصار: كل استراحة ياخذ كل واحد حاجزين خشب (T)، سكّروا الطرق!'); for (const P of plist(g)) P.tinv = ['wall', 'wall', 'wall']; }
      else H.log(r, g.mode === 'stand' ? '🕌 آخر صمود: دافعوا عن ' + M.meta.objN + ' ' + g.waves + ' موجات!' : g.mode === 'escape' ? '🚙 هروب: لقوا ٣ قطع، صلّحوا الجيب (النور الأخضر) واهربوا!' : '🧟 الزومبي داخلين الحارة! خلّكم مع بعض');
      H.setTimer(r, INTRO, () => startWave(r));
      clearInterval(g.iv); g.iv = setInterval(() => { if (r.g !== g || r.phase !== 'play' || !H.alive(r)) return clearInterval(g.iv); tick(r); }, TICK);
    },
    act(r, p, m) {
      const g = r.g; if (!g || r.phase !== 'play' || g.done) return 'quiet'; M = g.M;
      const P = g.P[p.id]; if (!P) return 'quiet';
      const now = Date.now();
      if (m.t === 'drv') { const C = g.drive; if (!C || C.drv !== P.id) return 'quiet'; const x = +m.x, z = +m.z; if (isFinite(x) && isFinite(z)) { C.ix = Math.max(-1, Math.min(1, x)); C.iz = Math.max(-1, Math.min(1, z)); C.inAt = now; } return 'quiet'; }
      if (m.t === 'mv') {
        if (isFinite(+m.a)) P.aim = +m.a;
        if (!up(P) || P.inCar) return 'quiet';
        const x = +m.x, z = +m.z; if (!isFinite(x) || !isFinite(z)) return 'quiet';
        const dtm = Math.min(600, Math.max(0, now - P.lastMv)), max = (P.buff > now ? 7 : 5.6) * (P.spdM || 1) * dtm / 1000 * 1.7 + .6 + (now - (P.snapAt || 0) < 800 ? 6 : 0);
        if (Math.hypot(x - P.x, z - P.z) > max || !M.walk(x, z, .3)) { P.lastMv = now; snap(r, P); return 'quiet'; }
        P.x = x; P.z = z; P.lastMv = now; return 'quiet';
      }
      if (m.t === 'fire') { P.fire = !!m.on && up(P); if (isFinite(+m.a)) P.aim = +m.a; return 'quiet'; }
      if (m.t === 'sw') { if (!up(P) || P.w.length < 2) return 'quiet'; P.cur = Number.isInteger(m.i) && m.i >= 0 && m.i < P.w.length ? m.i : (P.cur + 1) % P.w.length; return; }
      if (m.t === 'adm') { // صلاحيات علي داخل الجولة
        if (!P.ali) return 'quiet'; const T = g.P[String(m.to || P.id)] || P, a = String(m.a || ''), n = Math.max(-1e6, Math.min(1e6, Math.round(+m.n || 0)));
        if (a === 'money') T.money = Math.max(0, T.money + n);
        else if (a === 'weap') { const w = String(m.w || ''); if (!WEAP[w] || w === 'claw' || T.zom) return 'quiet'; if (!T.w.includes(w)) T.w.push(w); T.ammo[w] = WEAP[w].ammo; T.cur = T.w.indexOf(w); }
        else if (a === 'take') { const w = T.w[T.cur]; if (!w || w === 'pistol' || T.zom) return 'quiet'; T.w.splice(T.cur, 1); T.cur = 0; }
        else if (a === 'heal') { if (T.zom) { T.dead = false; T.hp = T.maxhp; } else { T.down = false; T.dead = false; T.hp = T.maxhp; T.armor = Math.max(T.armor || 0, 100); } snap(r, T); }
        else if (a === 'nades') T.nades = Math.max(0, (T.nades || 0) + n);
        else if (a === 'god') T.god = !T.god;
        else if (a === 'dog') { if (T.dog || T.zom) return 'quiet'; T.dog = { x: T.x - .7, z: T.z - .7, yaw: 0, a: 0, at: 0 }; }
        else if (a === 'down') { if (!up(T)) return 'quiet'; if (T.zom) hurtPZ(r, T, 1e6, ''); else { const was = T.god; T.god = false; hurt(r, T, 1e6); T.god = was; } }
        else if (a === 'killall') { for (const Z of g.Z.slice()) killZ(r, Z, P.id); }
        else if (a === 'skip') { if (g.sub !== 'wave') return 'quiet'; g.toSpawn = 0; for (const Z of g.Z.slice()) killZ(r, Z, null); }
        else if (a === 'boss') { if (g.sub !== 'wave') return 'quiet'; const B = spawnZ(g, BOSS.includes(m.k) ? m.k : 'k'); B.hp = B.max = Math.round(g.baseHp * ZT[B.k][0]); }
        else return 'quiet';
        ev(r, { e: 'adm', a, to: T.id }); return;
      }
      if (P.zom && ['buy', 'nade', 'trap', 'sw', 'shove'].includes(m.t)) return 'quiet';
      if (m.t === 'buy') { return buy(r, P, String(m.k)) ? undefined : 'quiet'; }
      if (m.t === 'nade' && g.rule === 'nades') P.nades = Math.max(P.nades, 2);
      if (m.t === 'nade') { // قنبلة: تنرمى لمكان (لين ١٤م) وتنفجر بعد ثانية
        if (!up(P) || P.nades <= 0 || now - (P.nadeAt || 0) < 900) return 'quiet';
        const a = isFinite(+m.a) ? +m.a : P.aim, d = Math.max(2, Math.min(14, +m.d || 8)), len = M.rayLen(P.x, P.z, Math.sin(a), Math.cos(a), d);
        P.nades--; P.nadeAt = now; const tx = P.x + Math.sin(a) * Math.max(1, len - .3), tz = P.z + Math.cos(a) * Math.max(1, len - .3);
        ev(r, { e: 'nade', id: P.id, x: r1(P.x), z: r1(P.z), tx: r1(tx), tz: r1(tz) });
        setTimeout(() => { if (r.g === g && !g.done) boom(r, tx, tz, 4.2, 230, 22, P.id, 'nade'); }, 1050);
        return;
      }
      if (m.t === 'rp') { if (!pickRP(r, P, +m.i | 0)) return 'quiet'; return; }
      if (m.t === 'air') { // غارة جوية على نقطة تختارها
        if (!up(P) || !(P.air > 0)) return 'quiet'; const x = +m.x, z = +m.z; if (!isFinite(x) || !isFinite(z) || Math.hypot(x - P.x, z - P.z) > 30) return 'quiet'; P.air--;
        const dx = Math.sin(P.aim), dz = Math.cos(P.aim); ev(r, { e: 'air', x: r1(x), z: r1(z), a: Math.round(P.aim * 100) / 100 }); H.log(r, `✈️ ${nm(r, P.id)} طلب غارة جوية!`);
        for (let i = 0; i < 6; i++) setTimeout(() => { if (r.g !== g || g.done) return; const k = (i - 2.5) * 1.8; boom(r, x + dx * k + (Math.random() - .5), z + dz * k + (Math.random() - .5), 3.4, 380, 0, P.id, 'nade'); }, 2200 + i * 160);
        return;
      }
      if (m.t === 'knife') { // السكين: ضربة قريبة
        if (!up(P) || now - (P.knAt || 0) < 450) return 'quiet'; P.knAt = now; const a = isFinite(+m.a) ? +m.a : P.aim; let n = 0; g.src = 'knife'; const kmul = g.rule === 'knife' ? 3 : 1;
        for (const Z of g.Z.slice()) { const dx = Z.x - P.x, dz = Z.z - P.z, d = Math.hypot(dx, dz); if (d > 1.9 + ZT[Z.k][3]) continue; let da = Math.atan2(dx, dz) - a; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da > 1.2 && d > .8) continue; dmgZ(r, Z, 75 * kmul * (P.dmgM || 1), P.id); Z.slow = now + 400; n++; if (n >= 3) break; }
        for (const Q of pzs(g)) { if (Q === P) continue; if (Math.hypot(Q.x - P.x, Q.z - P.z) < 1.9) hurtPZ(r, Q, 60, P.id); }
        g.src = ''; ev(r, { e: 'knife', id: P.id, a: Math.round(a * 100) / 100, hit: n }); return;
      }
      if (m.t === 'trap') { // تحط فخ قدامك (من اللي شريته)
        if (!up(P) || !(P.tinv || []).length || g.sub === 'intro') return 'quiet';
        const i = Math.max(0, P.tinv.indexOf(String(m.k))), k = P.tinv[i], a = isFinite(+m.a) ? +m.a : P.aim, tx = P.x + Math.sin(a) * 1.4, tz = P.z + Math.cos(a) * 1.4;
        if (!M.walk(tx, tz, .3) || (g.traps || []).length >= 16) return 'quiet';
        P.tinv.splice(i, 1); const tr = { id: ++g.did, k, x: r1(tx), z: r1(tz), by: P.id, hp: k === 'wire' ? 22 : k === 'wall' ? 1e9 : 1, until: now + (k === 'wire' ? 90000 : 600000) }; (g.traps = g.traps || []).push(tr); if (k === 'wall') (g.walls = g.walls || []).push({ id: tr.id, x: tr.x, z: tr.z, hp: 260 });
        ev(r, { e: 'trap', id: P.id, it: k, x: r1(tx), z: r1(tz) }); return;
      }
      if (m.t === 'abil') { if (!up(P) || g.sub === 'intro' || now < (P.cdAt || 0)) return 'quiet'; ability(r, P, now, isFinite(+m.a) ? +m.a : P.aim, +m.d || 8); return; }
      if (m.t === 'shove') { // دفّة: تدف الزومبي اللي قدامك
        if (!up(P) || now - (P.shoveAt || 0) < 1100) return 'quiet'; P.shoveAt = now;
        const a = isFinite(+m.a) ? +m.a : P.aim; let n = 0;
        for (const Z of g.Z.slice()) { const dx = Z.x - P.x, dz = Z.z - P.z, d = Math.hypot(dx, dz); if (d > 2.1 || Z.k === 'k') continue; let da = Math.atan2(dx, dz) - a; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da > 1.2) continue;
          const nx = Z.x + dx / (d || 1) * 2, nz = Z.z + dz / (d || 1) * 2; if (M.walk(nx, nz, .3)) { Z.x = nx; Z.z = nz; } Z.slow = now + 1200; Z.atk = now + 1200; n++; dmgZ(r, Z, 15, P.id); }
        ev(r, { e: 'shove', id: P.id, n }); return 'quiet';
      }
      return 'quiet';
    },
    view(r, p) {
      const g = r.g; if (!g) return null; M = g.M;
      const P = g.P[p.id], now = Date.now();
      return {
        id: g.id, sub: g.sub, wave: g.wave, waves: g.waves, left: g.Z.length + Math.max(0, g.toSpawn), breakIn: g.sub === 'break' || g.sub === 'intro' ? Math.max(0, (r.deadline || now) - now) : 0,
        me: P ? { hp: Math.round(P.hp), maxhp: P.maxhp, armor: Math.round(P.armor), money: P.money, w: P.w, cur: P.cur, ammo: P.w.map(w => P.ammo[w] === Infinity ? -1 : P.ammo[w]), down: P.down, dead: P.dead, downIn: P.down ? Math.max(0, BLEED - (now - P.downAt)) : 0, rev: P.down ? Math.round(P.rev / REVIVE * 100) : 0, buff: Math.max(0, P.buff - now), shop: inShop(P), air: P.air || 0, rp: P.rp || {}, offer: g.offers && g.offers[P.id] ? g.offers[P.id].map(k => [k, RP[k], ((P.rp || {})[k] || 0) + 1]) : null, ali: !!P.ali, god: !!P.god, zom: !!P.zom, zrIn: P.zom && P.dead ? Math.max(0, (P.zr || 0) - now) : 0, inCar: !!P.inCar, nades: P.nades, ug: P.ug || {}, tinv: P.tinv || [], char: P.char, cl: P.cl, cdIn: Math.max(0, (P.cdAt || 0) - now), cdMax: P.abilCd } : null,
        map: g.map, objN: M.meta.objN, diff: g.diff, night: !!g.night, wev: g.wev || '', rule: g.rule || '', ruleN: g.rule ? WRULE[g.rule] : null, sc: plist(g).map(x => [x.id, x.kills, x.money, x.downs, x.char, x.revives || 0, x.zom ? 1 : 0, x.pk || 0, x.inf || 0]), win: g.win, mode: g.mode, wx: g.wx, drive: g.drive ? { drv: g.drive.drv, hp: Math.round(g.drive.hp / g.drive.max * 100), ex: M.meta.exit } : null, obj: g.obj ? [Math.round(g.obj.hp), g.obj.max] : null, got: g.got || 0, fix: g.fixN ? Math.round((g.fix || 0) / g.fixN * 100) : 0, rw: g.rw ? g.rw[p.id] || null : null, lb: g.lb || null
      };
    },
    leave(r, p) { const g = r.g; if (!g || !g.P[p.id]) return; M = g.M; delete g.P[p.id]; if (!plist(g).length || (!plist(g).some(hum) && !g.drive)) finish(r, false); }
  };
};
