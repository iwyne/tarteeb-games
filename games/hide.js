// الغميضة (بروب هنت) ببيت سعودي: المتخبّين يتنكرون كأغراض البيت، والدوّارين يرمون النعال.
// المراحل: intro (٥ث) ← hide (المتخبين يتوزعون والدوارين مغمّضين) ← seek ← انتهت.
// النعال على متخبّي = يخسر قلب (٣ قلوب)، ونعال على غرض عادي = الدوّار يدوخ شوي. المتخبّي يصفّر غصب كل شوي.
const M = require('../public/hide-map.js');
const SC = +process.env.HIDE_SCALE || 1;
const INTRO = 5000 * SC, HIDE = 40000 * SC, HP = 3, THROW_CD = 1400, DIZZY = 2500, REACH = 16, SPEED = 5.2;
const TAUNT_EVERY = 35000 * SC, TAUNT_LATE = 15000 * SC, TAUNT_CD = 4000;
const r2 = v => Math.round(v * 100) / 100;

module.exports = H => {
  const plist = g => Object.values(g.P);
  const hiders = g => plist(g).filter(P => !P.seek);
  const nm = (r, id) => { const q = r.players.find(x => x.id === id); return q ? q.name : '؟'; };
  const ev = (r, o) => H.cast(r, { t: 'gnet', g: 'hide', k: 'ev', ...o });

  function finish(r, win, why) {
    const g = r.g; if (g.done) return; g.done = true; g.win = win; g.why = why;
    clearInterval(g.iv); H.setTimer(r, 0, null);
    r.phase = 'over'; r.winner = win === 'seek' ? 'الدوّارين' : 'المتخبّين';
    const ws = r.players.filter(q => g.P[q.id] && (win === 'seek' ? g.P[q.id].seek : !g.P[q.id].seek && !g.P[q.id].found));
    const ws2 = ws.length ? ws : r.players.filter(q => g.P[q.id] && !g.P[q.id].seek);
    H.win(r, win === 'seek' ? ws : ws2);
    H.log(r, why); H.push(r);
  }
  function check(r) {
    const g = r.g; if (!g || g.done || r.phase !== 'play') return;
    const hs = hiders(g);
    if (!hs.length) return finish(r, 'seek', 'ما بقى أحد متخبّي');
    if (!plist(g).some(P => P.seek)) return finish(r, 'hide', 'الدوّارين طلعوا من اللعبة');
    if (hs.every(P => P.found)) return finish(r, 'seek', '🩴 الدوّارين لقوا الكل!');
  }
  function taunt(r, P, forced) {
    const now = Date.now(); P.tauntAt = now; P.nextTaunt = now + (r.g.endAt - now < 60000 ? TAUNT_LATE : TAUNT_EVERY);
    if (!forced) P.score += 15;
    ev(r, { e: 'taunt', id: P.id, x: r2(P.x), z: r2(P.z), s: P.snd = (P.snd + 1) % 4, f: forced ? 1 : 0 });
  }
  function hit(r, S, T) {
    const g = r.g; T.hp--; S.score += 30;
    if (T.hp <= 0) {
      T.found = true; S.score += 70; S.finds++;
      H.log(r, `🩴 ${nm(r, S.id)} لقى ${nm(r, T.id)} (كان ${M.PT[T.k][0]})`);
      ev(r, { e: 'found', id: T.id, by: S.id, x: r2(T.x), z: r2(T.z), k: T.k });
      check(r);
    } else ev(r, { e: 'hit', id: T.id, by: S.id, hp: T.hp });
    H.push(r);
  }
  // ---- البوتات: المتخبّي البوت يختار غرض ومكان ويقعد. الدوّار البوت يلف الغرف ويرمي على اللي يشك فيه ----
  const SPOTS = (() => { const L = []; for (let x = .75; x < M.W; x += .5) for (let z = .75; z < M.H; z += .5) if (M.walk(x, z, .45)) L.push([x, z]); return L; })();
  function botHide(r, P) {
    // يختار غرض موجود بالبيت ويقعد جنب نسخة منه (عشان يضيع بينها)
    const pr = M.PROPS.filter(p => M.PT[p.k][4] && !p.y), base = pr[Math.random() * pr.length | 0];
    const near = SPOTS.filter(s => Math.hypot(s[0] - base.x, s[1] - base.z) < 2.2 && Math.hypot(s[0] - base.x, s[1] - base.z) > .6);
    const s = near.length ? near[Math.random() * near.length | 0] : SPOTS[Math.random() * SPOTS.length | 0];
    P.k = base.k; P.x = s[0]; P.z = s[1]; P.yaw = base.r + (Math.random() < .5 ? 0 : Math.PI / 2); P.lock = true;
  }
  const ROOMC = M.ROOMS.map(m => [(m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2]);
  function botSeek(r, P, now, dt) {
    if (now < P.dizzy) return;
    const b = P.bot;
    if (!b.goal || Math.hypot(b.goal[0] - P.x, b.goal[1] - P.z) < .8 || now > b.until) {
      const s = SPOTS[Math.random() * SPOTS.length | 0], c = ROOMC[Math.random() * ROOMC.length | 0];
      b.goal = Math.random() < .5 ? s : [c[0] + (Math.random() - .5) * 3, c[1] + (Math.random() - .5) * 3]; b.until = now + 9000;
    }
    const dx = b.goal[0] - P.x, dz = b.goal[1] - P.z, d = Math.hypot(dx, dz) || 1, st = Math.min(d, 3.2 * dt);
    const nx = P.x + dx / d * st, nz = P.z + dz / d * st;
    if (M.walk(nx, nz)) { P.x = nx; P.z = nz; P.yaw = Math.atan2(dx, dz); } else if (M.walk(nx, P.z)) P.x = nx; else if (M.walk(P.x, nz)) P.z = nz; else b.goal = null;
    if (now - P.throwAt < 2200) return;
    const hs = hiders(r.g).filter(T => !T.found && Math.hypot(T.x - P.x, T.z - P.z) < 5);
    if (hs.length && Math.random() < .3) { const T = hs[0]; P.throwAt = now; P.yaw = Math.atan2(T.x - P.x, T.z - P.z); ev(r, { e: 'throw', by: P.id, x: r2(T.x), z: r2(T.z) }); hit(r, P, T); }
    else if (Math.random() < .08) { const p = M.PROPS[Math.random() * M.PROPS.length | 0]; if (Math.hypot(p.x - P.x, p.z - P.z) < 6) { P.throwAt = now; P.dizzy = now + DIZZY; ev(r, { e: 'throw', by: P.id, x: r2(p.x), z: r2(p.z) }); ev(r, { e: 'miss', by: P.id, x: r2(p.x), z: r2(p.z) }); } }
  }
  function tick(r) {
    const g = r.g; if (!g || g.done) return;
    const now = Date.now(), dt = Math.min(.25, (now - g.last) / 1000); g.last = now;
    if (g.sub === 'seek') {
      for (const P of plist(g)) {
        if (P.bot && P.seek) botSeek(r, P, now, dt);
        if (!P.seek && !P.found && now >= P.nextTaunt) taunt(r, P, true);
      }
    }
    // المواقع: الدوّار ما يشوف المتخبّين وقت التخبية
    const all = plist(g).map(P => [P.id, r2(P.x), r2(P.z), r2(P.yaw), P.seek ? 1 : 0, P.k || '', (P.found ? 1 : 0) | (P.lock ? 2 : 0) | (now < P.dizzy ? 4 : 0)]);
    for (const q of r.players.concat(r.specs || [])) {
      if (!q.online || q.bot) continue; const P = g.P[q.id];
      H.sendTo(q, { t: 'gnet', g: 'hide', k: 'pos', a: g.sub === 'hide' && P && P.seek ? all.filter(a => a[4] || a[0] === q.id) : all });
    }
  }
  return {
    min: 2, max: 16,
    start(r) {
      const ids = r.players.map(q => q.id), humans = r.players.filter(q => !q.bot);
      const n = ids.length, want = r.opts.hseek ? Math.min(r.opts.hseek, n - 1) : Math.max(1, Math.round(n / 4));
      // الدوّارين من الناس أول، والبوتات تكمّل. لو أنت لحالك مع بوتات: مرة تدوّر ومرة تتخبّى
      const hs = H.shuffle(humans.map(q => q.id)), bs = H.shuffle(r.players.filter(q => q.bot).map(q => q.id));
      const order = humans.length === 1 && bs.length && Math.random() < .5 ? bs.concat(hs) : hs.concat(bs);
      const seekers = new Set(order.slice(0, Math.min(want, n - 1)));
      const now = Date.now(), dur = (r.opts.htime || 3) * 60000 * SC;
      const g = r.g = { id: Math.random().toString(36).slice(2, 8), sub: 'intro', P: {}, dur, endAt: 0, last: now, done: false, win: null };
      let hi = 0, si = 0;
      r.players.forEach(q => {
        const seek = seekers.has(q.id), sp = seek ? M.SPAWN.seek[si++ % M.SPAWN.seek.length] : M.SPAWN.hide[hi++ % M.SPAWN.hide.length];
        const P = g.P[q.id] = { id: q.id, seek, x: sp[0] + (Math.random() - .5) * .4, z: sp[1] + (Math.random() - .5) * .4, yaw: seek ? Math.PI : 0, k: seek ? '' : 'box', hp: HP, found: false, lock: false,
          score: 0, finds: 0, taunts: 0, throwAt: 0, dizzy: 0, lastMv: now, tauntAt: 0, nextTaunt: Infinity, snd: 0, bot: q.bot ? { goal: null, until: 0 } : null };
        if (q.bot && !seek) botHide(r, P);
      });
      r.winner = null; r.winTeam = null; r.phase = 'play';
      H.log(r, `🙈 الغميضة: ${[...seekers].map(id => nm(r, id)).join(' و ')} ${seekers.size > 1 ? 'يدوّرون' : 'يدوّر'}`);
      H.setTimer(r, INTRO, () => {
        g.sub = 'hide'; H.log(r, 'تخبّوا! الدوّارين مغمّضين');
        H.setTimer(r, HIDE, () => {
          g.sub = 'seek'; g.endAt = Date.now() + g.dur; const t = Date.now();
          hiders(g).forEach((P, i) => { P.nextTaunt = t + 20000 * SC + i * 2500; });
          H.log(r, '👀 جاهزين ولا مو جاهزين… جايينكم!');
          H.setTimer(r, g.dur, () => { const left = hiders(g).filter(P => !P.found); left.forEach(P => { P.score += 100; }); finish(r, 'hide', `⏰ خلص الوقت! ${left.map(P => nm(r, P.id)).join(' و ')} ما انلقوا`); });
        });
      });
      clearInterval(g.iv);
      g.iv = setInterval(() => { if (r.g !== g || r.phase !== 'play' || !H.alive(r)) return clearInterval(g.iv); tick(r); }, 100);
    },
    act(r, p, m) {
      const g = r.g; if (!g || r.phase !== 'play' || g.done) return 'quiet';
      const P = g.P[p.id]; if (!P || P.found) return 'quiet';
      const now = Date.now();
      if (m.t === 'mv') {
        if (g.sub === 'intro' || (P.seek && g.sub === 'hide')) return 'quiet';
        const x = +m.x, z = +m.z; if (!isFinite(x) || !isFinite(z)) return 'quiet';
        const dtm = Math.min(600, Math.max(0, now - P.lastMv)), max = SPEED * dtm / 1000 * 1.7 + .6;
        if (P.lock && !P.seek) { P.lastMv = now; return 'quiet'; }
        if (isFinite(+m.yaw)) P.yaw = +m.yaw;
        if (now < P.dizzy || Math.hypot(x - P.x, z - P.z) > max || !M.walk(x, z, .22, false)) { P.lastMv = now; H.sendTo(p, { t: 'gnet', g: 'hide', k: 'snap', x: r2(P.x), z: r2(P.z) }); return 'quiet'; }
        P.x = x; P.z = z; P.lastMv = now; return 'quiet';
      }
      if (m.t === 'dis') { // تنكّر: لازم يكون فيه غرض بهالنوع قريب منك (٣.٥م)
        if (P.seek || g.sub === 'intro' || !M.PT[m.k] || !M.PT[m.k][4] || !H.rate(p, 'dis', 400)) return 'quiet';
        if (!M.PROPS.some(o => o.k === m.k && Math.hypot(o.x - P.x, o.z - P.z) < 3.5)) return 'quiet';
        P.k = m.k; ev(r, { e: 'dis', id: P.id, k: P.k }); return;
      }
      if (m.t === 'lock') { if (P.seek) return 'quiet'; P.lock = !!m.v; return; }
      if (m.t === 'taunt') { if (P.seek || g.sub !== 'seek' || now - P.tauntAt < TAUNT_CD) return 'quiet'; P.taunts++; taunt(r, P, false); return 'quiet'; }
      if (m.t === 'hit') { // النعال
        if (!P.seek || g.sub !== 'seek' || now < P.dizzy || now - P.throwAt < THROW_CD) return 'quiet';
        P.throwAt = now; const x = +m.x, z = +m.z;
        if (isFinite(x) && isFinite(z)) ev(r, { e: 'throw', by: P.id, x: r2(x), z: r2(z) });
        const T = m.id && g.P[m.id];
        if (T && !T.seek && !T.found && Math.hypot(T.x - P.x, T.z - P.z) <= REACH) { hit(r, P, T); return; }
        if (m.obj) { P.dizzy = now + DIZZY; P.score = Math.max(0, P.score - 5); if (isFinite(x)) ev(r, { e: 'miss', by: P.id, x: r2(x), z: r2(z) }); return; }
        return 'quiet';
      }
      return 'quiet';
    },
    view(r, p) {
      const g = r.g; if (!g) return null;
      const P = g.P[p.id], now = Date.now();
      return {
        id: g.id, sub: g.sub, endIn: g.sub === 'seek' ? Math.max(0, g.endAt - now) : g.dur, hideIn: g.sub === 'hide' ? Math.max(0, (r.deadline || now) - now) : 0,
        me: P ? { seek: P.seek, k: P.k, hp: P.hp, found: P.found, lock: P.lock, dizzy: Math.max(0, P.dizzy - now), tauntIn: P.seek || g.sub !== 'seek' ? 0 : Math.max(0, P.nextTaunt - now) } : null,
        seekers: plist(g).filter(x => x.seek).map(x => x.id),
        left: hiders(g).filter(x => !x.found).length, total: hiders(g).length,
        found: hiders(g).filter(x => x.found).map(x => [x.id, x.k]),
        // المتخبّي يشوف وش تنكر ربعه، والدوار ما يشوف إلا عددهم
        team: P && !P.seek || r.phase === 'over' ? hiders(g).map(x => [x.id, x.k, x.hp, x.found ? 1 : 0]) : null,
        sc: plist(g).map(x => [x.id, x.score, x.finds, x.taunts, x.seek ? 1 : 0, x.found ? 1 : 0]),
        win: g.win, why: g.why
      };
    },
    leave(r, p) { const g = r.g; if (!g || !g.P[p.id]) return; delete g.P[p.id]; check(r); }
  };
};
