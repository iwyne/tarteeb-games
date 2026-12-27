// مخزن «زومبي الديرة»: الجماجم، الصناديق، الشخصيات، الأسلحة، البيركات، وأفضل الأرقام.
// محفوظ داخل سجل اللاعب نفسه (u.zb بـ points.js). اللي مالهم سجل للحين ينحفظ لهم بعد أول جولة.
const Z = require('./public/zombie-meta.js');
module.exports = ({ PTS, STORE }) => {
  let LB = []; STORE.get('zb:lb').then(j => { if (Array.isArray(j)) LB = j; }).catch(() => {});
  let NB = { w: Z.weekKey(), top: [], prev: null }; STORE.get('zb:night').then(j => { if (j && j.top) NB = j; }).catch(() => {}); // الليلة الكاملة: أبطال الأسبوع
  let CL = {}; STORE.get('zc:clans').then(j => { if (j && typeof j === 'object') CL = j; }).catch(() => {}); // العشاير
  const saveCL = () => STORE.put('zc:clans', CL);
  function nightRoll() { // أسبوع جديد: الأول بالأسبوع اللي فات ياخذ تاج الليل
    const w = Z.weekKey(); if (NB.w !== w) { NB.prev = { w: NB.w, top: NB.top.slice(0, 10), paid: false }; NB.w = w; NB.top = []; STORE.put('zb:night', NB); }
    const P = NB.prev; if (P && !P.paid && P.top[0]) { const fk = PTS.byPid && PTS.byPid(P.top[0].p), fu = fk && PTS.user(fk); if (fu) { const z = zb(fu); z.sk = z.sk || {}; z.sk.crown = 1; PTS.saveUser(fk); } P.paid = true; STORE.put('zb:night', NB); }
  }
  // لوحة العشاير الأسبوعية: أقوى عشيرة بالأسبوع اللي فات تاخذ نجمة ذهبية جنب شعارها
  let CW = { k: 0 }; STORE.get('zc:wk').then(j => { if (j && j.k) CW = j; }).catch(() => {});
  function clanRoll() { const k = Z.weekKey(); if (CW.k === k) return; if (CW.k) { const best = Object.values(CL).filter(c => c.wkK === CW.k && c.wkP > 0).sort((a, b) => b.wkP - a.wkP)[0]; for (const c of Object.values(CL)) c.goldW = 0; if (best) best.goldW = k; } CW = { k }; STORE.put('zc:wk', CW); saveCL(); }
  const clanBoard = () => { clanRoll(); const k = Z.weekKey(); return Object.values(CL).filter(c => c.wkK === k && c.wkP > 0).sort((a, b) => b.wkP - a.wkP).slice(0, 10).map(c => ({ n: c.n, tag: c.tag, p: Math.round(c.wkP), gold: c.goldW === k })); };
  // تحدي الأسبوع: أبطاله، وجايزة 500 جمجمة لأول مرة توصل الموجة 10
  let WK = { k: 0, top: [] }; STORE.get('zb:weekly').then(j => { if (j && j.top) WK = j; }).catch(() => {});
  const clanOf = z => z.clan && CL[z.clan] ? CL[z.clan] : null;
  const clanPub = (c, myPid) => c && { gold: c.goldW === Z.weekKey(), id: c.id, n: c.n, tag: c.tag, code: c.code, own: c.own === myPid, mem: c.mem.map(x => ({ n: x.n, me: x.p === myPid, own: x.p === c.own })), pts: Math.round(c.pts), lvl: c.lvl, next: Z.CLAN_LV };
  function ssView(z) { const S = Z.season(); if (!z.ss || z.ss.id !== S.id) z.ss = { id: S.id, pts: 0, got: [] }; return Object.assign({}, S, { pts: Math.round(z.ss.pts), got: z.ss.got, tiers: Z.SS_TIERS }); }
  function clanSync(z) { const c = clanOf(z); if (!c) { if (z.clan) z.clan = ''; return; } if (!c.mem.some(x => x.p === z.pid)) { z.clan = ''; return; } const seen = z.clv || 0; if (c.lvl > seen) { z.cr.g = (z.cr.g || 0) + (c.lvl - seen); z.clv = c.lvl; } }
  const zb = u => { if (!u) return null; if (!u.zb) u.zb = Z.blank(); const z = u.zb; z.ch = z.ch || { abu: 1 }; z.w = z.w || {}; z.pk = z.pk || {}; z.cr = z.cr || { w: 0, g: 0 }; z.sel = z.sel || { c: 'abu', w: '' }; z.best = z.best || { w: 0, k: 0 }; return z; };
  const passOwn = (u, id) => !!u && PTS.PROG.ownsExtra(u, id);
  // الشخصيات والأسلحة الحصرية للباس تنفتح لحالها لو وصلت مستواها
  function syncPass(u, z) {
    for (const [c, x] of Object.entries(Z.CHARS)) if (x.pass && !z.ch[c] && passOwn(u, 'zc:' + c)) z.ch[c] = 1;
    for (const [w, x] of Object.entries(Z.WEAPX)) if (x.pass && !z.w[w] && passOwn(u, 'zw:' + w)) z.w[w] = 1;
  }
  function msView(z) { const M = Z.missions(); if (!z.ms || z.ms.w !== M.w) z.ms = { d: M.d, w: M.w, p: {}, done: [] }; if (z.ms.d !== M.d) { z.ms.d = M.d; for (const k in z.ms.p) if (k.startsWith('d:')) delete z.ms.p[k]; z.ms.done = z.ms.done.filter(k => !k.startsWith('d:')); } return M.list.map(m => ({ ...m, p: Math.min(m.n, z.ms.p[m.id] || 0), done: z.ms.done.includes(m.id) })); }
  function view(u, staff, k) { const z = zb(u); syncPass(u, z); nightRoll(); if (k) z.pid = PTS.pidOf(k); clanSync(z); return { teamOk: staff, lt: z.lt || {}, ach: z.ach || [], title: z.title || '', ss: ssView(z), clan: clanPub(clanOf(z), z.pid), night: { top: NB.top.slice(0, 10), prev: NB.prev ? NB.prev.top.slice(0, 3) : [] }, clans: clanBoard(), weekly: { top: WK.k === Z.weekKey() ? WK.top.slice(0, 10) : [], done: z.wkDone === Z.weekKey() }, sk: z.sk || {}, nt: z.nt || [], inbox: (z.inbox || []).slice(-20), ms: msView(z), staff: !!staff, c: z.c, ch: z.ch, w: z.w, pk: z.pk, cr: z.cr, sel: z.sel, best: z.best, games: z.games || 0, kills: z.kills || 0, pass: (u.sp && u.sp.lv) || 0, lb: LB.slice(0, 10) }; }
  // فتح صندوق: يرجع وش طلع
  function open(z, kind) {
    const R = Math.random(), lockedC = Object.keys(Z.CHARS).filter(c => !Z.CHARS[c].pass && !Z.CHARS[c].team && !z.ch[c]), lockedW = Object.keys(Z.WEAPX).filter(w => !Z.WEAPX[w].pass && !Z.WEAPX[w].team && !Z.WEAPX[w].rare && !z.w[w]);
    const coins = (a, b) => { const n = Math.round(a + Math.random() * (b - a)); z.c += n; return { k: 'coins', n, r: n > 600 ? 'e' : n > 250 ? 'r' : 'c' }; };
    const pick = a => a[Math.random() * a.length | 0];
    const myth = Object.keys(Z.WEAPX).filter(w => Z.WEAPX[w].rare && !z.w[w]);
    if (myth.length && Math.random() < (kind === 'g' ? .05 : .006)) { const w = pick(myth); z.w[w] = 1; return { k: 'weap', id: w, r: 'm' }; }
    if (kind === 'g' && !(z.sk || {}).void && Math.random() < .03) { z.sk = z.sk || {}; z.sk.void = 1; return { k: 'skin', id: 'void', r: 'm' }; }
    if (kind === 'g') {
      if (R < .4 && lockedC.length) { const c = pick(lockedC); z.ch[c] = 1; return { k: 'char', id: c, r: Z.CHARS[c].r }; }
      if (R < .75 && lockedW.length) { const w = pick(lockedW); z.w[w] = 1; return { k: 'weap', id: w, r: Z.WEAPX[w].r }; }
      if (R < .85) { const owned = Object.keys(z.ch).filter(c => z.ch[c] < Z.MAXLV); if (owned.length) { const c = pick(owned); z.ch[c]++; return { k: 'charup', id: c, lv: z.ch[c], r: 'e' }; } }
      return coins(500, 1000);
    }
    if (R < .1 && lockedC.length) { const c = pick(lockedC); z.ch[c] = 1; return { k: 'char', id: c, r: Z.CHARS[c].r }; }
    if (R < .28 && lockedW.length) { const w = pick(lockedW); z.w[w] = 1; return { k: 'weap', id: w, r: Z.WEAPX[w].r }; }
    if (R < .36) { const ow = Object.keys(z.w).filter(w => z.w[w] < Z.MAXLV); if (ow.length) { const w = pick(ow); z.w[w]++; return { k: 'weapup', id: w, lv: z.w[w], r: 'r' }; } }
    return coins(90, 300);
  }
  // اللاعبين اللي شفناهم (عشان لوحة علي يختار منهم)
  let SEEN = {}; STORE.get('zb:seen').then(j => { if (j && typeof j === 'object') SEEN = j; }).catch(() => {}); let seenT = 0, seenD = 0; if (STORE.onLast) STORE.onLast(() => { if (seenD) { seenD = 0; STORE.put('zb:seen', SEEN); } });
  function seen(k, n) { const pid = PTS.pidOf(k); if (!pid) return; const me = PTS.pub ? PTS.pub(k) : null; SEEN[pid] = { n: String(n || (me && me.n) || 'لاعب').slice(0, 24), t: Date.now() }; seenD = 1; const ks = Object.keys(SEEN); if (ks.length > 400) { ks.sort((a, b) => SEEN[a].t - SEEN[b].t).slice(0, ks.length - 400).forEach(x => delete SEEN[x]); } if (Date.now() - seenT > 60000) { seenT = Date.now(); seenD = 0; STORE.put('zb:seen', SEEN); } }
  // لوحة علي: يعطي أو ياخذ أي شي من أي لاعب (علي بس)
  function admin(k, m) {
    const tp = String(m.pid || ''), tk = tp ? PTS.byPid && PTS.byPid(tp) : k, tu = tk && PTS.user(tk); if (!tu) return { err: 'ما لقيت اللاعب' };
    const t = zb(tu), a = String(m.a || ''), id = String(m.id || ''), n = Math.max(-1e7, Math.min(1e7, Math.round(+m.n || 0)));
    if (a === 'list') { const q = String(m.q || '').trim(); return { players: Object.entries(SEEN).filter(([, v]) => !q || v.n.includes(q)).sort((x, y) => y[1].t - x[1].t).slice(0, 40).map(([p, v]) => ({ p, n: v.n })) }; }
    if (a === 'coins') t.c = Math.max(0, t.c + n);
    else if (a === 'crw') t.cr.w = Math.max(0, (t.cr.w || 0) + n);
    else if (a === 'crg') t.cr.g = Math.max(0, (t.cr.g || 0) + n);
    else if (a === 'char') { if (!Z.CHARS[id]) return { err: 'شخصية غلط' }; if (n <= 0) { if (id !== 'abu') delete t.ch[id]; if (t.sel.c === id) t.sel.c = 'abu'; } else t.ch[id] = Math.min(Z.MAXLV, n); }
    else if (a === 'weap') { if (!Z.WEAPX[id]) return { err: 'سلاح غلط' }; if (n <= 0) { delete t.w[id]; if (t.sel.w === id) t.sel.w = ''; } else t.w[id] = Math.min(Z.MAXLV, n); }
    else if (a === 'skin') { if (!Z.SKINS[id]) return { err: 'سكن غلط' }; t.sk = t.sk || {}; if (n <= 0) { delete t.sk[id]; if (t.sel.s === id) t.sel.s = ''; } else t.sk[id] = 1; }
    else if (a === 'perk') { if (!Z.PERKS[id]) return { err: 'بيرك غلط' }; if (n <= 0) delete t.pk[id]; else t.pk[id] = Math.min(Z.MAXLV, n); }
    else if (a === 'ach') { const A = Z.ACH.find(x => x.id === id); if (!A) return { err: 'إنجاز غلط' }; t.ach = t.ach || []; if (n <= 0) { t.ach = t.ach.filter(x => x !== id); if (t.title === id) t.title = ''; } else if (!t.ach.includes(id)) t.ach.push(id); }
    else if (a === 'all') { for (const c in Z.CHARS) if (!Z.CHARS[c].team) t.ch[c] = Z.MAXLV; for (const w in Z.WEAPX) if (!Z.WEAPX[w].team) t.w[w] = Z.MAXLV; for (const p in Z.PERKS) t.pk[p] = Z.MAXLV; t.sk = t.sk || {}; for (const q in Z.SKINS) if (!Z.SKINS[q].team && q !== 'std') t.sk[q] = 1; t.ach = Z.ACH.map(x => x.id); }
    else if (a === 'reset') { tu.zb = Z.blank(); zb(tu); }
    else return { err: 'أمر غلط' };
    PTS.saveUser(tk); const v = zb(tu); return { ok: 1, who: (SEEN[tp] || {}).n || 'انت', t: { c: v.c, cr: v.cr, ch: v.ch, w: v.w, sk: v.sk || {}, pk: v.pk, ach: v.ach || [] } };
  }
  async function api(k, m, staffWho) {
    const staff = !!staffWho, ali = staffWho === 'علي';
    if (String(m.op) === 'adm') { if (!ali) return { err: 'هذي لعلي بس' }; return admin(k, m); }
    const u = PTS.user(k); if (!u) return { err: 'العب جولة وحدة عشان يصير لك حساب' };
    seen(k);
    const z = zb(u), had = () => JSON.stringify([z.cr, z.ch, z.w, z.clan, z.clv]), z0 = had(); syncPass(u, z); const op = String(m.op || 'get'); let out = null;
    if (op === 'sel') {
      if (m.s != null) { const K = Z.SKINS[m.s]; if (!K || !(m.s === 'std' || (z.sk || {})[m.s] || (K.team && staff))) return { err: 'السكن مقفل' }; z.sel.s = String(m.s); }
      if (m.c != null) { const C = Z.CHARS[m.c]; if (!C || !(z.ch[m.c] || (C.team && staff))) return { err: 'الشخصية مقفلة' }; z.sel.c = String(m.c); }
      if (m.w != null) { const W = Z.WEAPX[m.w]; if (m.w && !(z.w[m.w] || (W && W.team && staff))) return { err: 'السلاح مقفل' }; z.sel.w = String(m.w); }
    } else if (op === 'chal') { // تتحدى ربعك برقمك
      if (!z.best || !z.best.w) return { err: 'العب جولة أول' }; const pids = (Array.isArray(m.pids) ? m.pids : []).slice(0, 20).map(x => String(x).slice(0, 20)); const me = PTS.pub ? PTS.pub(k) : null, myPid = PTS.pidOf(k), sent = [];
      const now = Date.now(); z.chT = z.chT || {};
      for (const pid of pids) { const fk = PTS.byPid && PTS.byPid(pid); if (!fk || fk === k || now - (z.chT[pid] || 0) < 60000) continue; const fu = PTS.user(fk); if (!fu) continue; const fz = zb(fu); fz.inbox = (fz.inbox || []).filter(e => e.p !== myPid).concat([{ id: now.toString(36) + Math.random().toString(36).slice(2, 5), n: String((me && me.n) || 'واحد من ربعك').slice(0, 24), p: myPid, w: z.best.w, k: z.best.k, at: now }]).slice(-20); z.chT[pid] = now; PTS.saveUser(fk); sent.push(fk); }
      if (!sent.length) return { err: 'ما انرسل لأحد (أو أرسلت لهم توّك)' }; PTS.saveUser(k); return Object.assign(Object.assign(view(u, staff, k), { ali }), { sent: sent.length, _notify: sent.map(fk => ({ k: fk, n: String((me && me.n) || '').slice(0, 24), w: z.best.w })) });
    } else if (op === 'title') { const id = String(m.id || ''); if (id && !(z.ach || []).includes(id)) return { err: 'ما فتحت هذا اللقب' }; z.title = id;
    } else if (op === 'clanNew') { if (clanOf(z)) return { err: 'انت بعشيرة' }; const n = String(m.n || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 20), tag = String(m.tag || '').replace(/[^A-Za-z0-9\u0600-\u06FF]/g, '').slice(0, 4);
      if (n.length < 2 || !tag) return { err: 'اكتب اسم وشعار (حروف)' }; if (z.c < Z.CLAN_COST) return { err: 'تبي ' + Z.CLAN_COST + ' جمجمة' }; if (Object.keys(CL).length > 5000) return { err: 'العشاير كثير' };
      const id = Math.random().toString(36).slice(2, 9), code = Math.random().toString(36).slice(2, 8).toUpperCase(), pid = PTS.pidOf(k), me = PTS.pub ? PTS.pub(k) : null; z.c -= Z.CLAN_COST;
      CL[id] = { id, n, tag, code, own: pid, mem: [{ p: pid, n: String((me && me.n) || 'لاعب').slice(0, 24) }], pts: 0, lvl: 0, at: Date.now() }; z.clan = id; z.clv = 0; saveCL();
    } else if (op === 'clanJoin') { if (clanOf(z)) return { err: 'اطلع من عشيرتك أول' }; const code = String(m.code || '').trim().toUpperCase(), c = Object.values(CL).find(x => x.code === code); if (!c) return { err: 'الكود غلط' }; if (c.mem.length >= 20) return { err: 'العشيرة مليانة (20)' };
      const pid = PTS.pidOf(k), me = PTS.pub ? PTS.pub(k) : null; c.mem.push({ p: pid, n: String((me && me.n) || 'لاعب').slice(0, 24) }); z.clan = c.id; z.clv = c.lvl; saveCL();
    } else if (op === 'clanLeave') { const c = clanOf(z); if (c) { const pid = PTS.pidOf(k); c.mem = c.mem.filter(x => x.p !== pid); if (!c.mem.length) delete CL[c.id]; else if (c.own === pid) c.own = c.mem[0].p; saveCL(); } z.clan = '';
    } else if (op === 'chalx') { z.inbox = (z.inbox || []).filter(e => e.id !== String(m.id)); PTS.saveUser(k);
    } else if (op === 'buy') { // شراء شخصية أو سلاح بالجماجم
      const id = String(m.id || ''); if (m.kind === 's') { const K = Z.SKINS[id]; if (!K || K.rare || K.team || !K.price) return { err: 'ما ينباع' }; z.sk = z.sk || {}; if (z.sk[id]) return { err: 'عندك إياه' }; if (z.c < K.price) return { err: 'جماجمك ما تكفي' }; z.c -= K.price; z.sk[id] = 1; PTS.saveUser(k); return Object.assign(Object.assign(view(u, staff, k), { ali }), { ok: 1 }); }
      const C = Z.CHARS[id], W = Z.WEAPX[id], x = m.kind === 'w' ? W : C;
      if (!x || x.pass || !x.price) return { err: 'ما ينباع' }; if (m.kind === 'w' ? z.w[id] : z.ch[id]) return { err: 'عندك إياه' };
      if (z.c < x.price) return { err: 'جماجمك ما تكفي' }; z.c -= x.price; if (m.kind === 'w') z.w[id] = 1; else z.ch[id] = 1;
    } else if (op === 'up') { // تطوير شخصية أو سلاح أو بيرك
      const id = String(m.id || '');
      if (m.kind === 'p') { if (!Z.PERKS[id]) return { err: 'غلط' }; const lv = z.pk[id] || 0; if (lv >= Z.MAXLV) return { err: 'وصل الحد' }; const cost = Z.PERK_COST[lv]; if (z.c < cost) return { err: 'جماجمك ما تكفي' }; z.c -= cost; z.pk[id] = lv + 1; }
      else { const L = m.kind === 'w' ? z.w : z.ch, lv = L[id]; if (!lv) return { err: 'مقفل' }; if (lv >= Z.MAXLV) return { err: 'وصل الحد' }; const cost = Z.UP_COST[lv]; if (z.c < cost) return { err: 'جماجمك ما تكفي' }; z.c -= cost; L[id] = lv + 1; }
    } else if (op === 'crate') { // شراء صندوق
      const kind = m.kind === 'g' ? 'g' : 'w', p = Z.CRATE[kind].price; if (z.c < p) return { err: 'جماجمك ما تكفي' }; z.c -= p; z.cr[kind] = (z.cr[kind] || 0) + 1;
    } else if (op === 'open') {
      const kind = m.kind === 'g' ? 'g' : 'w'; if (!(z.cr[kind] > 0)) return { err: 'ما عندك صناديق' }; z.cr[kind]--; out = open(z, kind);
    }
    if (op !== 'get') PTS.saveUser(k); else { view(u, staff, k); if (had() !== z0) PTS.saveUser(k); } // صناديق مستوى العشيرة تنعطى وقت العرض، فلازم تنحفظ
    return Object.assign(Object.assign(view(u, staff, k), { ali }), out ? { got: out } : {});
  }
  // بداية الجولة: وش اختار اللاعب ومستوياته
  function loadout(k, staff) {
    const u = k && PTS.user(k), z = u && zb(u); const ttl = z && z.title ? (Z.ACH.find(a => a.id === z.title) || {}).n || '' : '', cl = z && clanOf(z); if (!z) return { c: staff ? 'tarteeb' : 'abu', cl: staff ? Z.MAXLV : 1, w: staff ? 'laser' : '', s: staff ? 'tarteeb' : '', wl: {}, pk: {} };
    syncPass(u, z); const okC = c => z.ch[c] || (staff && Z.CHARS[c] && Z.CHARS[c].team), okW = w => z.w[w] || (staff && Z.WEAPX[w] && Z.WEAPX[w].team); const c = okC(z.sel.c) ? z.sel.c : 'abu'; if (staff && !z.teamSet) { z.teamSet = 1; z.sel.c = 'tarteeb'; z.sel.w = 'laser'; PTS.saveUser(k); return loadout(k, staff); }
    const sk = z.sel.s && z.sel.s !== 'std' && ((z.sk || {})[z.sel.s] || (staff && Z.SKINS[z.sel.s] && Z.SKINS[z.sel.s].team)) ? z.sel.s : '';
    return { t: (cl ? '[' + cl.tag + (cl.goldW === Z.weekKey() ? '★' : '') + '] ' : '') + ttl, s: sk, c, cl: z.ch[c] || (Z.CHARS[c].team ? Z.MAXLV : 1), w: z.sel.w && okW(z.sel.w) ? z.sel.w : '', wl: Object.assign({}, z.w), pk: Object.assign({}, z.pk) };
  }
  // نهاية الجولة: الجماجم والصناديق والأرقام
  function finish(k, name, st) {
    const DM = { easy: .6, normal: 1, hard: 1.4, nightmare: 2 }[st.diff] || 1;
    const coins = Math.round((st.kills * 2 + st.wave * 18 + (st.win ? 300 : 0) + st.boss * 60 + st.revives * 15) * DM);
    const crates = { w: Math.floor(st.wave / 4) + (st.win ? 1 : 0), g: st.boss + (st.wave >= 15 ? 1 : 0) + Math.min(3, st.gold || 0) };
    if (k) seen(k, name);
    const u = k && PTS.user(k), z = u && zb(u); let newBest = false, mythGot = '', wkWon = false; const msDone = [], chalWon = [], achNew = [], ssUp = [];
    if (z) { z.c += coins; z.cr.w = (z.cr.w || 0) + crates.w; z.cr.g = (z.cr.g || 0) + crates.g; z.games = (z.games || 0) + 1; z.kills = (z.kills || 0) + st.kills;
      if (st.wave > z.best.w || (st.wave === z.best.w && st.kills > z.best.k)) { z.best = { w: st.wave, k: st.kills }; newBest = true; }
      const myth = Object.keys(Z.WEAPX).filter(w => Z.WEAPX[w].rare && !z.w[w]); if (myth.length && st.boss && Math.random() < .04 * Math.min(3, st.boss)) { const w = myth[Math.random() * myth.length | 0]; z.w[w] = 1; mythGot = w; }
      if (st.notes && st.notes.length) { z.nt = [...new Set([...(z.nt || []), ...st.notes.filter(n => Number.isInteger(n) && n >= 0 && n < Z.NOTES.length)])]; }
      for (const e of z.inbox || []) if (!e.won && (st.wave > e.w || (st.wave === e.w && st.kills > e.k))) { e.won = 1; z.c += 150; chalWon.push(e.n); }
      for (const m of msView(z)) { if (m.done) continue; const add = m.k === 'kill' ? st.kills : m.k === 'rev' ? st.revives : m.k === 'boss' ? st.boss : m.k === 'games' ? 1 : m.k === 'bk' ? st.bk || 0 : m.k === 'trap' ? st.tk || 0 : m.k.startsWith('wk:') ? (st.wk || {})[m.k.slice(3)] || 0 : 0;
        z.ms.p[m.id] = m.k === 'wave' ? Math.max(z.ms.p[m.id] || 0, st.wave) : (z.ms.p[m.id] || 0) + add;
        if (z.ms.p[m.id] >= m.n) { z.ms.done.push(m.id); z.c += m.rw.c; if (m.rw.w) z.cr.w = (z.cr.w || 0) + m.rw.w; if (m.rw.g) z.cr.g = (z.cr.g || 0) + m.rw.g; msDone.push(m.t); } }
      // الإحصائيات للأبد والإنجازات
      const lt = z.lt = z.lt || {}, add = (a, n) => { lt[a] = (lt[a] || 0) + (n || 0); };
      add('kills', st.kills); add('boss', st.boss); add('rev', st.revives); add('games', 1); add('inf', st.inf); add('trap', st.tk); add('sword', (st.wk || {}).sword); add('secs', st.secs); lt.wk = lt.wk || {}; for (const [w, n] of Object.entries(st.wk || {})) if (/^[a-z]{2,10}$/.test(w)) lt.wk[w] = (lt.wk[w] || 0) + (n || 0); if (st.bk) lt.wk.boom = (lt.wk.boom || 0) + st.bk; if (st.tk) lt.wk.trap = (lt.wk.trap || 0) + st.tk;
      lt.runs = (lt.runs || []).concat([{ w: st.wave, k: st.kills, m: st.mode || 'waves', d: st.diff || 'normal', win: !!st.win, t: Date.now() }]).sort((a, b) => b.w - a.w || b.k - a.k).slice(0, 8);
      if (st.win) { add('wins', 1); if (st.mode === 'stand') add('stand', 1); if (st.drove) add('esc', 1); if (st.mode === 'pvz' && !st.zom) add('pvzw', 1); }
      if (st.mode === 'night') lt.night = Math.max(lt.night || 0, st.wave); lt.notes = (z.nt || []).length;
      z.ach = z.ach || []; for (const a of Z.ACH) if (!z.ach.includes(a.id) && (lt[a.k] || 0) >= a.v) { z.ach.push(a.id); z.c += a.c; achNew.push(a.n); }
      // الموسم
      const S = ssView(z); z.ss.pts += st.wave + st.kills / 20 + (st.win ? 5 : 0);
      for (let i = 0; i < Z.SS_TIERS.length; i++) { const [need, kind, n] = Z.SS_TIERS[i]; if (z.ss.pts >= need && !z.ss.got.includes(i)) { z.ss.got.push(i); if (kind === 'w') z.cr.w += n; else if (kind === 'g') z.cr.g += n; else if (kind === 'c') z.c += n; else { z.sk = z.sk || {}; z.sk[S.sk] = 1; } ssUp.push(i); } }
      // العشيرة: ربع جماجمك تنحسب لها
      z.pid = PTS.pidOf(k); const c = clanOf(z); if (c && c.mem.some(x => x.p === z.pid)) { c.pts += coins * .25; const wkk = Z.weekKey(); if (c.wkK !== wkk) { if (c.wkK === wkk - 1 || c.wkK) c.wkLast = { k: c.wkK, p: c.wkP || 0 }; c.wkK = wkk; c.wkP = 0; } c.wkP = (c.wkP || 0) + coins * .25; clanRoll(); while (c.pts >= Z.CLAN_LV * (c.lvl + 1)) c.lvl++; clanSync(z); saveCL(); }
      PTS.saveUser(k); }
    if (k && st.mode === 'weekly' && st.wave > 0) { const wk = Z.weekKey(); if (WK.k !== wk) WK = { k: wk, top: [] }; const pid = PTS.pidOf(k), i = WK.top.findIndex(x => x.p === pid), e = { p: pid, n: String(name).slice(0, 24), w: st.wave, k: st.kills };
      if (i < 0) WK.top.push(e); else if (st.wave > WK.top[i].w) WK.top[i] = e; WK.top.sort((a, b) => b.w - a.w || b.k - a.k); WK.top = WK.top.slice(0, 30); STORE.put('zb:weekly', WK);
      if (z && st.wave >= 10 && z.wkDone !== wk) { z.wkDone = wk; z.c += 500; wkWon = true; PTS.saveUser(k); } }
    if (k && st.mode === 'night' && st.wave > 0) { nightRoll(); const pid = PTS.pidOf(k), i = NB.top.findIndex(x => x.p === pid), e = { p: pid, n: String(name).slice(0, 24), w: st.wave, k: st.kills };
      if (i < 0) NB.top.push(e); else if (st.wave > NB.top[i].w || (st.wave === NB.top[i].w && st.kills > NB.top[i].k)) NB.top[i] = e; NB.top.sort((a, b) => b.w - a.w || b.k - a.k); NB.top = NB.top.slice(0, 30); STORE.put('zb:night', NB); }
    if (k && st.wave > 0 && st.mode !== 'pvz') { const pid = PTS.pidOf(k), i = LB.findIndex(x => x.p === pid), e = { p: pid, n: String(name).slice(0, 24), w: st.wave, k: st.kills, c: st.char };
      if (i < 0) LB.push(e); else if (st.wave > LB[i].w || (st.wave === LB[i].w && st.kills > LB[i].k)) LB[i] = e;
      LB.sort((a, b) => b.w - a.w || b.k - a.k); LB = LB.slice(0, 50); STORE.put('zb:lb', LB); }
    return { wkWon, ach: achNew, ssUp, chal: chalWon, myth: mythGot, ms: msDone, coins, crates, newBest, best: z ? z.best : null, saved: !!z, rank: k ? LB.findIndex(x => x.p === PTS.pidOf(k)) + 1 : 0 };
  }
  return { api, loadout, finish, lb: () => LB.slice(0, 10) };
};
