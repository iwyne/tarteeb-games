// موعد السهرة: الهوست يحدد وقت (من 5 دقايق لين 24 ساعة قدام) ويعزم ربعه. كل واحد يرد جاي / يمكن / ما أقدر.
// قبل الموعد بـ10 دقايق يوصل تذكير للهوست واللي ردوا جاي أو يمكن، والهوست يفتح الغرفة. لو ما فتحها خلال 15 دقيقة بعد الموعد تنلغي.
// سهرة الستريمر المحددة تطلع للكل بالرئيسية. موعد واحد لكل هوست.
module.exports = ({ PTS, STORE, STREAM, send, sockOf, frGet, whereIs, okGame }) => {
  const EARLY = 10 * 60e3, LATE = 15 * 60e3, MAXINV = 12;
  let L = []; // {id, hk, hn, at, list, x2, inv:[k], rsvp:{k:'y'|'m'|'n'}, pub, rem, seen}
  const ready = STORE.get('meta:nsched').then(v => { if (Array.isArray(v)) L = v.filter(s => s && s.at > Date.now() - LATE); }).catch(() => {});
  const save = () => { try { Promise.resolve(STORE.put('meta:nsched', L)).catch(() => {}); } catch {} };
  const notify = (k, m) => sockOf(k).forEach(ws => send(ws, m));
  const pidOf = k => PTS.pidOf(k);
  const nm = k => (PTS.pub(k) || {}).n || 'لاعب';
  // الكرت اللي يشوفه كل واحد
  function card(s, k) {
    const w = whereIs(s.hk), y = Object.keys(s.rsvp).filter(x => s.rsvp[x] === 'y');
    return { id: s.id, hn: s.hn, hpid: pidOf(s.hk), at: s.at, list: s.list, x2: s.x2, mine: s.hk === k, pub: !!s.pub, me: s.rsvp[k] || null, inv: s.hk === k || s.inv.includes(k),
      yes: [nm(s.hk), ...y.map(nm)].slice(0, 8), ny: y.length + 1, nm: Object.values(s.rsvp).filter(a => a === 'm').length, code: w && w.code ? w.code : null };
  }
  async function api(k, m) {
    await ready;
    const op = String(m.op || 'list');
    if (op === 'list') return { list: L.filter(s => s.hk === k || s.inv.includes(k) || s.pub).sort((a, b) => a.at - b.at).map(s => card(s, k)) };
    if (op === 'make') {
      const at = Math.round(+m.at || 0), now = Date.now();
      if (at < now + 4 * 60e3 || at > now + 24.5 * 3600e3) return { err: 'الموعد لازم يكون بعد 5 دقايق على الأقل وخلال 24 ساعة' };
      const list = Array.isArray(m.list) ? [...new Set(m.list.map(String))].filter(okGame) : [];
      if (list.length < 3 || list.length > 5) return { err: 'اختر من 3 إلى 5 ألعاب' };
      const F = await frGet(k), myPid = pidOf(k), inv = [];
      for (const pid of (Array.isArray(m.pids) ? m.pids : []).map(String).slice(0, MAXINV)) { const fk = PTS.byPid(pid); if (fk && F.has(pid) && (await frGet(fk)).has(myPid)) inv.push(fk); }
      const u = PTS.user(k), pub = !!(u && u.stm && STREAM && STREAM.isS(u.stm));
      if (!inv.length && !pub) return { err: 'اعزم واحد من ربعك على الأقل' };
      L = L.filter(s => s.hk !== k);
      const s = { id: Math.random().toString(36).slice(2, 10), hk: k, hn: nm(k), at, list, x2: m.x2 !== false, inv, rsvp: {}, pub, rem: false, seen: false };
      L.push(s); save();
      inv.forEach(fk => notify(fk, { t: 'nsched', c: card(s, fk) }));
      return { ok: true, c: card(s, k) };
    }
    const s = L.find(x => x.id === String(m.id || '')); if (!s) return { err: 'الموعد انلغى' };
    if (op === 'cancel') { if (s.hk !== k) return { err: 'الهوست بس' }; L = L.filter(x => x !== s); save(); [...s.inv].forEach(fk => notify(fk, { t: 'nschedx', n: s.hn })); return { ok: true }; }
    if (op === 'rsvp') {
      const a = ['y', 'm', 'n'].includes(m.a) ? m.a : null; if (!a || s.hk === k) return { err: 'غلط' };
      if (!s.inv.includes(k)) { if (!s.pub) return { err: 'ما انعزمت' }; s.inv.push(k); }
      const before = s.rsvp[k]; s.rsvp[k] = a; save();
      if (a === 'y' && before !== 'y') notify(s.hk, { t: 'nschedy', n: nm(k) });
      return { ok: true, c: card(s, k) };
    }
    return { err: 'غلط' };
  }
  // كل 20 ثانية: التذكير، ومتابعة إذا الهوست فتح الغرفة، والإلغاء
  setInterval(() => {
    const now = Date.now(); let ch = false;
    for (const s of [...L]) {
      const w = whereIs(s.hk); if (now >= s.at - EARLY && w && w.code) { if (!s.seen) { s.seen = true; ch = true; } }
      if (!s.rem && now >= s.at - EARLY) {
        s.rem = true; ch = true;
        notify(s.hk, { t: 'nremind', c: card(s, s.hk) });
        Object.keys(s.rsvp).filter(k => s.rsvp[k] !== 'n').forEach(k => notify(k, { t: 'nremind', c: card(s, k) }));
      }
      if (now > s.at + LATE && !s.seen) { L = L.filter(x => x !== s); ch = true; Object.keys(s.rsvp).filter(k => s.rsvp[k] !== 'n').forEach(k => notify(k, { t: 'nschedx', n: s.hn, late: true })); }
      else if (now > s.at + 60 * 60e3) { L = L.filter(x => x !== s); ch = true; }
    }
    if (ch) save();
  }, 20e3).unref();
  return { api };
};
