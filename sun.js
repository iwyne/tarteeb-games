// شمس وحدة للكل (public/sun.js). مكانها من 0 (نهار) إلى 1 (ليل)، وكل من بالرئيسية يقدر يسحبها.
// كل ما زاد الموجودين ثقلت، والسحب المتعاكس يلغي بعضه. تبقى مكانها بعد ما تتركونها (kv 'sun:p').
const STEP = 150, STALE = 1200, STICK = 12e3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r3 = v => Math.round(v * 1000) / 1000;
module.exports = ({ STORE, PTS, wss, send, rate, colOf, now = Date.now }) => {
  let p = .93, v = 0, day = 0, stick = 0, T = null, ok = false; const PL = new Map();
  STORE.get('sun:p').then(x => { if (typeof x === 'number') { p = clamp(x, .03, .97); day = p < .5 ? 1 : 0; } ok = true; }).catch(e => console.error('sun', e.message));
  const open = c => c.readyState === 1, home = c => open(c) && (c.hk || c.sv) && !c.ctx && !c.w;
  const st = () => ({ t: 'sn', p: r3(p), d: day, L: [...PL.values()].map(x => [x.c, x.f, x.g, x.k]) });
  function cast(all) { const j = JSON.stringify(st()); wss.clients.forEach(c => { if (all ? open(c) && !c.fz : home(c)) c.send(j); }); }
  function step() {
    const t = now(); for (const [c, x] of PL) if (t - x.at > STALE || !home(c)) PL.delete(c);
    let F = 0, n = 0; PL.forEach(x => F += x.f); wss.clients.forEach(c => { if (home(c)) n++; });
    v = clamp((v + F / (1 + .3 * Math.max(0, n - 1)) * .0045) * .8, -.05, .05); p = clamp(p + v, .03, .97); if (p === .03 || p === .97) v = 0;
    if (t < stick) p = day ? Math.min(p, .54) : Math.max(p, .46); // توها انقلبت، تثقل شوي قبل ما ترجع
    const d = day ? (p > .55 ? 0 : 1) : (p < .45 ? 1 : 0), flip = d !== day; if (flip) { day = d; stick = t + STICK; }
    cast(flip); if (!PL.size && Math.abs(v) < .0006) { clearInterval(T); T = null; v = 0; if (ok) STORE.put('sun:p', r3(p)); }
  }
  function msg(c, m) {
    if (!home(c) || !rate(c, 'sn', 70)) return; const f = clamp(+m.f || 0, -1, 1); if (!f) { if (PL.delete(c)) cast(); return; }
    const k = c.hk, u = k && PTS.user(k); PL.set(c, { f: r3(f), at: now(), c: k ? colOf(k).h : '#ffc928', g: u && u.eq && u.eq.rp === 'rp:gold' ? 1 : 0, k: k ? PTS.pidOf(k) : '' });
    if (!T) { T = setInterval(step, STEP); T.unref && T.unref(); step(); }
  }
  return { msg, hi: c => send(c, st()), _: { get p() { return p; }, set p(x) { p = x; day = x < .5 ? 1 : 0; }, get day() { return day; } } };
};
