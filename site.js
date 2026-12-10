// أشياء عامة للموقع كله (ديسمبر ٢٠٢٦):
// فلتر الكلام البذيء، البلاغات والكتم، حماية الشات من السبام، حدث النقاط المضاعفة، مكافأة الدخول اليومي،
// الداعمين، رتب ديسكورد حسب المستوى، وإبقاء السيرفر صاحي على ريندر.
module.exports = ({ STORE, pts, send, wss, log }) => {
  const PTS = () => pts();
  const now = () => Date.now();

  // ===== فلتر الكلام =====
  // نقارن كلمة كلمة بعد التوحيد (بدون تشكيل وتطويل، ة=ه، أ=ا، والحروف المكررة وحدة) عشان «كسر» و«عكس» ما ينمسحون
  const norm = w => String(w).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[0@]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/\$/g, 's').replace(/(.)\1+/g, '$1');
  const BAD = new Set(['كس', 'كسمك', 'كسامك', 'كسختك', 'كسك', 'زب', 'زبي', 'زبك', 'طيز', 'طيزك', 'شرموط', 'شرموطه', 'شراميط', 'قحبه', 'قحاب', 'منيوك', 'منيك', 'نيك', 'نيكك', 'انيكك', 'ينيك', 'تنيك', 'ينيكك', 'نيكه', 'منيوكه', 'قحبتك', 'كسها', 'زبه', 'نايك', 'متناك', 'لوطي', 'خول', 'عرص', 'معرص', 'ديوث', 'مخنث',
    'fuck', 'fuk', 'fck', 'fucker', 'fucking', 'motherfucker', 'shit', 'bitch', 'bich', 'dick', 'pusy', 'whore', 'cunt', 'ashole', 'nigger', 'niga', 'nigga', 'fagot', 'fag', 'slut'].map(norm));
  const badWord = w => { const n = norm(w); if (!n) return false; if (BAD.has(n)) return true; if (/^(و|ف|ب)/.test(n) && BAD.has(n.slice(1))) return true; if (n.startsWith('ال') && BAD.has(n.slice(2))) return true; if (n.startsWith('يا') && BAD.has(n.slice(2))) return true; return false; };
  function filt(text) {
    const s = String(text || '');
    return s.replace(/[\p{L}\p{N}$@!|]+/gu, w => badWord(w) ? '*'.repeat([...w].length) : w);
  }
  const dirty = text => String(text || '').split(/[^\p{L}\p{N}$@!|]+/u).some(badWord);

  // ===== الكتم والبلاغات =====
  let MUTES = {}, REP = [];
  STORE.get('site:mutes').then(v => { if (v) MUTES = v; }).catch(() => {});
  STORE.get('site:reports').then(v => { if (Array.isArray(v)) REP = v; }).catch(() => {});
  const keyOf = p => { try { return PTS().keyOf(p); } catch { return null; } };
  const pidOfP = p => { const k = keyOf(p); return k ? PTS().pidOf(k) : ''; };
  // يرجع رسالة خطأ لو ما يقدر يسولف، ولا null
  function chatBlock(p, text) {
    const k = keyOf(p), m = k && MUTES[k];
    if (m && m.until > now()) return 'انكتمت من الشات لين ' + new Date(m.until + 3 * 3600e3).toISOString().slice(11, 16);
    if (p.muteUntil && p.muteUntil > now()) return 'انكتمت بهالغرفة بسبب بلاغات اللاعبين';
    // سبام: نفس الرسالة ٣ مرات بـ ٢٠ ثانية، أو أكثر من ٦ رسايل بـ ٨ ثواني
    const t = now(), h = p.chh = (p.chh || []).filter(x => t - x.t < 20000), same = h.filter(x => x.x === text).length, fast = h.filter(x => t - x.t < 8000).length;
    if (same >= 2) return 'لا تكرر نفس الرسالة';
    if (fast >= 6) return 'شوي شوي على الشات';
    h.push({ t, x: text });
    return null;
  }
  // بلاغ من لاعب على لاعب بنفس الغرفة. ٣ بلاغات من ناس مختلفين (أو نص اللي بالغرفة) = ينكتم بالغرفة ١٠ دقايق
  function report(r, from, to, why) {
    if (!to || to === from || to.bot) return { err: 'ما ينفع' };
    r.rep = r.rep || new Map(); const S = r.rep.get(to.id) || new Set(); if (S.has(from.id)) return { err: 'بلّغت عليه قبل' };
    S.add(from.id); r.rep.set(to.id, S);
    const humans = r.players.filter(q => !q.bot && q.online).length;
    let muted = false; if (S.size >= 3 || (S.size >= 2 && S.size * 2 >= humans)) { to.muteUntil = now() + 10 * 60e3; muted = true; }
    const lines = (r.chat || []).filter(c => c.from === to.id).slice(-5).map(c => c.text);
    REP.unshift({ id: Math.random().toString(36).slice(2, 9), at: now(), room: r.code, game: r.game, by: { n: from.name, pid: pidOfP(from) }, who: { n: to.name, pid: pidOfP(to), k: keyOf(to) || '' }, why: String(why || '').slice(0, 60), lines, n: S.size, muted });
    REP = REP.slice(0, 300); STORE.put('site:reports', REP);
    return { ok: true, muted, name: to.name };
  }

  // ===== حدث النقاط المضاعفة (الإدارة تحدد البداية والنهاية) =====
  let EV = null;
  STORE.get('site:ev').then(v => { if (v && v.until > now()) EV = v; }).catch(() => {});
  const evOn = () => !!(EV && EV.from <= now() && EV.until > now());
  const evPub = () => EV && EV.until > now() ? { m: EV.m, from: EV.from, until: EV.until, n: EV.n, on: evOn() } : null;
  const castAll = o => wss.clients.forEach(w => { try { send(w, o); } catch {} });
  // شريط «مباشر»: آخر الفايزين (بالذاكرة بس، يكفي للشريط)
  const FEEDL = [];
  setTimeout(() => { try { PTS().setMult(() => evOn() ? EV.m : 1); PTS().setFeed((g, names, humans) => { if (!names.length || humans < 2) return; FEEDL.unshift({ t: now(), g, n: names.slice(0, 3) }); FEEDL.length = Math.min(FEEDL.length, 30); }); } catch {} }, 0);
  let evWas = false; setInterval(() => { const o = evOn(); if (o !== evWas) { evWas = o; castAll({ t: 'siteev', ev: evPub() }); } }, 15000).unref();

  // ===== مكافأة الدخول اليومي (رصيد المتجر بس، ما تأثر على الترتيب) =====
  const LD = [10, 15, 20, 25, 30, 40, 75];
  const dayN = (t = now()) => Math.floor((t + 3 * 3600e3) / 864e5);
  function loginDay(k) {
    const u = PTS().user(k); if (!u) return { need: true };
    const d = u.ld = u.ld || { last: 0, run: 0, best: 0 }, dn = dayN();
    if (d.last === dn) return { run: d.run, got: 0, LD };
    d.run = d.last === dn - 1 ? d.run + 1 : 1; d.last = dn; d.best = Math.max(d.best, d.run);
    const got = LD[(d.run - 1) % 7]; u.bal = (u.bal || 0) + got;
    let box = null; try { box = PTS().BX.daily(u, d.run); } catch (e) { console.error('bxdaily', e); } // صندوق اليوم
    PTS().saveUser(k);
    return { run: d.run, got, bal: u.bal, LD, box };
  }

  // ===== الداعمين =====
  let SUP = [];
  STORE.get('site:sup').then(v => { if (Array.isArray(v)) SUP = v; }).catch(() => {});
  const supPub = () => SUP.map(x => { const k = PTS().byPid(x.pid), u = k && PTS().user(k); return { pid: x.pid, n: (u && u.n) || x.n, a: (u && u.a) || '', at: x.at }; });

  // ===== رتب ديسكورد حسب المستوى =====
  // DISCORD_BOT_TOKEN + DISCORD_GUILD_ID + DISCORD_LEVEL_ROLES="5:roleId,10:roleId,25:roleId"
  const ROLES = String(process.env.DISCORD_LEVEL_ROLES || '').split(',').map(x => x.split(':')).filter(x => +x[0] > 0 && /^\d+$/.test(x[1] || '')).map(x => [+x[0], x[1]]);
  function afterRound(r) {
    const T = process.env.DISCORD_BOT_TOKEN, G = process.env.DISCORD_GUILD_ID; if (!T || !G || !ROLES.length) return;
    for (const p of r.players) {
      if (p.bot || !p.uid) continue; const k = 'd:' + p.uid, u = PTS().user(k); if (!u) continue;
      const L = PTS().lvl(u.pts || 0).lvl, has = u.dr = u.dr || [];
      for (const [lv, role] of ROLES) {
        if (L < lv || has.includes(role)) continue; has.push(role); PTS().saveUser(k);
        fetch(`https://discord.com/api/v10/guilds/${G}/members/${p.uid}/roles/${role}`, { method: 'PUT', headers: { Authorization: 'Bot ' + T, 'X-Audit-Log-Reason': 'tarteeb level ' + lv } })
          .then(x => { if (!x.ok && x.status !== 404) { u.dr = u.dr.filter(y => y !== role); console.warn('discord role', x.status); } }).catch(() => { u.dr = u.dr.filter(y => y !== role); });
      }
    }
  }

  // ===== إبقاء السيرفر صاحي (ريندر المجاني ينام بعد ١٥ دقيقة بدون زوار) =====
  const SELF = process.env.KEEPALIVE_URL || process.env.RENDER_EXTERNAL_URL || '';
  if (SELF && process.env.KEEPALIVE !== '0') setInterval(() => { fetch(SELF.replace(/\/$/, '') + '/api/pub').catch(() => {}); }, 10 * 60e3).unref();

  // ===== الإدارة =====
  function adminView() { return { reports: REP.slice(0, 120), mutes: Object.entries(MUTES).filter(([, m]) => m.until > now()).map(([k, m]) => ({ k, ...m })), ev: evPub(), sup: supPub() }; }
  function adminAct(m, who) {
    const op = String(m.op || '');
    if (op === 'repdel') { REP = REP.filter(x => x.id !== m.id); STORE.put('site:reports', REP); return { ok: true }; }
    if (op === 'repclr') { REP = []; STORE.put('site:reports', REP); return { ok: true }; }
    if (op === 'mute') { // كتم من الشات بكل الموقع
      const it = REP.find(x => x.id === m.id), k = it ? it.who.k : String(m.k || ''); if (!k) return { err: 'ما نعرف حسابه' };
      const h = Math.max(1, Math.min(24 * 30, +m.h || 24)); MUTES[k] = { until: now() + h * 3600e3, n: it ? it.who.n : String(m.n || ''), by: who }; STORE.put('site:mutes', MUTES);
      log(who, `كتم ${MUTES[k].n || 'لاعب'} من الشات ${h} ساعة`); return { ok: true };
    }
    if (op === 'unmute') { delete MUTES[String(m.k || '')]; STORE.put('site:mutes', MUTES); return { ok: true }; }
    if (op === 'ev') { // حدث نقاط مضاعفة
      if (m.stop) { EV = null; STORE.put('site:ev', {}); castAll({ t: 'siteev', ev: null }); log(who, 'وقّف حدث النقاط'); return { ok: true }; }
      const from = Math.max(now(), +m.from || now()), mins = Math.max(10, Math.min(24 * 60, +m.mins || 60)), mul = [2, 3].includes(+m.m) ? +m.m : 2;
      EV = { m: mul, from, until: from + mins * 60e3, n: String(m.n || '').slice(0, 40) || `نقاط ×${mul}`, by: who }; STORE.put('site:ev', EV); evWas = evOn(); castAll({ t: 'siteev', ev: evPub() });
      log(who, `سوّى حدث ${EV.n} لمدة ${mins} دقيقة`); return { ok: true, ev: evPub() };
    }
    if (op === 'supadd' || op === 'supdel') {
      const pid = String(m.pid || '').slice(0, 20), k = PTS().byPid(pid); if (!k) return { err: 'ما لقينا اللاعب' };
      if (op === 'supadd') { if (!SUP.some(x => x.pid === pid)) SUP.unshift({ pid, n: (PTS().user(k) || {}).n || '', at: now() }); PTS().grantB(k, 'sup'); log(who, `ضاف ${(PTS().user(k) || {}).n} للداعمين`); }
      else { SUP = SUP.filter(x => x.pid !== pid); PTS().dropB(k, 'sup'); }
      STORE.put('site:sup', SUP); return { ok: true, sup: supPub() };
    }
    return { err: 'غلط' };
  }

  const feed = () => FEEDL.filter(x => now() - x.t < 6 * 3600e3).slice(0, 12);
  return { feed, filt, dirty, chatBlock, report, evPub, loginDay, supPub, afterRound, adminView, adminAct, norm };
};
