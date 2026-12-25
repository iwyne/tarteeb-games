// الزجاج بينكم (public/glass.js). اثنين من الربع (ضايفين بعض) فاتحين نفس الصفحة: كل واحد يشوف رسم وكف الثاني من الجهة الثانية.
// ما ينحفظ شي، والرسم يروح من واحد للثاني بس.
const PG = /^[a-z]{2,8}(:[A-Za-z0-9_-]{1,40})?$/, r3 = v => Math.round(v * 1000) / 1000, u1 = v => Math.max(0, Math.min(1, +v || 0));
module.exports = ({ PTS, wss, send, rate, colOf, frGet, cleanName }) => {
  const AT = new Map(), on = c => c.readyState === 1;
  const mutual = async (a, b) => { const [A, B] = await Promise.all([frGet(a), frGet(b)]); return A.has(PTS.pidOf(b)) && B.has(PTS.pidOf(a)); };
  const card = c => { const u = PTS.user(c.hk) || {}; return { n: cleanName(u.n || 'صديقك'), c: colOf(c.hk).h, g: u.eq && u.eq.pm === 'pm:glow' ? 1 : 0 }; };
  function part(c) { const o = c.gl; if (!o) return null; c.gl = o.gl = null; if (on(o)) send(o, { t: 'gl', a: 'off' }); return o; }
  async function find(c) { // أول واحد من ربعه بنفس الصفحة وما معه أحد
    const p = c.gp, S = AT.get(p); if (!S || c.gl) return;
    for (const o of [...S]) { if (o === c || o.gl || o.hk === c.hk || !on(o)) continue; if (!(await mutual(c.hk, o.hk).catch(() => false))) continue; if (c.gp !== p || o.gp !== p || c.gl || o.gl || !on(c) || !on(o)) { if (c.gl || c.gp !== p) return; continue; } c.gl = o; o.gl = c; const A = card(c), B = card(o); send(c, { t: 'gl', a: 'on', ...B, mg: A.g }); send(o, { t: 'gl', a: 'on', ...A, mg: B.g }); return; }
  }
  function leave(c) { const S = c.gp && AT.get(c.gp); if (S) { S.delete(c); if (!S.size) AT.delete(c.gp); } c.gp = null; const o = part(c); if (o) find(o); }
  function msg(c, m) {
    if (!c.hk) return;
    if (m.a === 'at') { const p = String(m.p || ''); if (!rate(c, 'ga', 60)) { clearTimeout(c.gaT); c.gaT = setTimeout(() => msg(c, m), 200); return; } if (p === c.gp) { if (p && !c.gl) find(c); return; } leave(c); if (!PG.test(p) || c.ctx || c.w) return; if (!c.glc) { c.glc = 1; c.once('close', () => leave(c)); } c.gp = p; (AT.get(p) || AT.set(p, new Set()).get(p)).add(c); find(c); return; }
    const o = c.gl; if (!o || !on(o)) return;
    if (m.a === 'dr' && Array.isArray(m.s) && m.s.length <= 60 && m.s.length % 2 === 0 && rate(c, 'gd', 35)) return send(o, { t: 'gl', a: 'dr', n: m.n ? 1 : 0, s: m.s.map((v, i) => r3(i % 2 ? u1(v) : 1 - u1(v))) }); // يمين الأول يسار الثاني
    if (m.a === 'h' && rate(c, 'gh', 45)) return send(o, { t: 'gl', a: 'h', x: m.x == null ? null : r3(1 - u1(m.x)), y: r3(u1(m.y)) });
  }
  return { msg, leave, _: { AT } };
};
