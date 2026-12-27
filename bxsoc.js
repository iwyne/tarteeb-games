// ===== الصناديق مع الناس: التبادل مع صديق + صندوق الفريق بالغرفة =====
// التبادل: نافذة لايف بين صديقين (ربع من الطرفين). كل واحد يحط لين ٤ أغراض ورصيد لين ٥٠٠٠، يوافقون الاثنين، ٣ ثواني ويتبادلون.
//   أي تغيير يلغي الموافقات. السيرفر يتأكد من كل شي لحظة التبادل. ٥ تبادلات باليوم. الحالة بالذاكرة بس (ما فيه شي محجوز).
// صندوق الفريق: واحد بالغرفة يبدأ صندوق (ذهب/أسطورة/شتاء)، الكل يدفع جزء (أقل شي ١٠٠). الرصيد ينحجز (u.bxtp).
//   لما يكتمل: قرعة على قد اللي دفعه كل واحد، والفايز ياخذ الغرض. لو ما اكتمل بدقيقتين يرجع لكل واحد رصيده.
const crypto = require('crypto');
const TR_ITEMS = 4, TR_BAL = 5000, TR_DAY = 5, TR_IDLE = 5 * 60e3, TB_MIN = 100, TB_MS = 120e3, TB_BOX = ['gold', 'myth', 'wint'];

module.exports = ({ PTS, frGet, sockOf, send, roomOfKey, refreshLooks }) => {
  const BX = PTS.BX, D = k => PTS.user(k), pid = k => PTS.pidOf(k), save = k => PTS.saveUser(k);
  const nm = k => (D(k) || {}).n || 'لاعب';
  const dayN = () => Math.floor((Date.now() + 3 * 3600e3) / 864e5);

  // ===== التبادل =====
  const TR = new Map(), MINE = new Map(); // id → تبادل، k → id
  const itemsOf = (u, L) => L.map(id => ({ ...BX.info(id), have: (u.bx || {})[id] || 0, sn: ((u.bxs || {})[id] || []).slice(-1)[0] || 0 }));
  function view(T, k) {
    const o = T.a === k ? T.b : T.a, me = T.s[k], th = T.s[o];
    return { id: T.id, st: T.st, mine: T.a === k, end: T.end || 0, me: { it: itemsOf(D(k), me.it), bal: me.bal, ok: me.ok }, them: { n: nm(o), pid: pid(o), it: itemsOf(D(o), th.it), bal: th.bal, ok: th.ok } };
  }
  const push = (T, ev) => { for (const k of [T.a, T.b]) sockOf(k).forEach(w => send(w, { t: 'bxtr', ev: ev || 'st', s: view(T, k) })); };
  function close(T, why, ev = 'end') {
    clearTimeout(T.tm); TR.delete(T.id); if (MINE.get(T.a) === T.id) MINE.delete(T.a); if (MINE.get(T.b) === T.id) MINE.delete(T.b);
    for (const k of [T.a, T.b]) sockOf(k).forEach(w => send(w, { t: 'bxtr', ev, why, id: T.id, s: ev === 'done' ? T.res && T.res[k] : null }));
  }
  const tday = u => { const d = dayN(); if (!u.bxtd || u.bxtd.d !== d) u.bxtd = { d, n: 0 }; return u.bxtd; };
  setInterval(() => { const t = Date.now(); for (const T of TR.values()) if (T.st !== 'count' && t - T.at > TR_IDLE) close(T, 'انتهى وقت التبادل'); }, 30e3).unref();

  async function trade(k, m) {
    const op = String(m.op || ''), u = D(k); if (!u) return { err: 'العب جولة أول' };
    if (op === 'start') {
      const fk = PTS.byPid(String(m.pid || '')); if (!fk || fk === k) return { err: 'ما لقينا اللاعب' };
      if (!(await frGet(k)).has(pid(fk)) || !(await frGet(fk)).has(pid(k))) return { err: 'التبادل مع الربع بس (لازم يكون ضايفك بعد)' };
      const f = D(fk); if (!f) return { err: 'ما لقينا اللاعب' };
      const w1 = BX.canSell(u); if (w1) return { err: w1.replace('البيع بالسوق', 'التبادل') };
      if (BX.canSell(f)) return { err: 'صاحبك ما يقدر يبادل للحين (حسابه جديد)' };
      if (tday(u).n >= TR_DAY) return { err: `وصلت حد التبادل اليوم (${TR_DAY})` };
      if (MINE.has(k)) { const T0 = TR.get(MINE.get(k)); if (T0) close(T0, 'بدأ تبادل ثاني'); else MINE.delete(k); }
      if (MINE.has(fk)) return { err: 'صاحبك يبادل أحد ثاني الحين' };
      if (!sockOf(fk).length) return { err: 'صاحبك مو أونلاين' };
      const T = { id: crypto.randomBytes(5).toString('hex'), a: k, b: fk, st: 'wait', at: Date.now(), s: { [k]: { it: [], bal: 0, ok: false }, [fk]: { it: [], bal: 0, ok: false } } };
      TR.set(T.id, T); MINE.set(k, T.id); MINE.set(fk, T.id);
      sockOf(fk).forEach(w => send(w, { t: 'bxtr', ev: 'inv', id: T.id, n: nm(k), pid: pid(k) }));
      return { ok: true, s: view(T, k) };
    }
    const T = TR.get(String(m.id || '')); if (!T || (T.a !== k && T.b !== k)) return { err: 'التبادل خلص' };
    T.at = Date.now();
    if (op === 'no') { close(T, `${nm(k)} لغى التبادل`); return { ok: true }; }
    if (op === 'acc') { if (k !== T.b || T.st !== 'wait') return { err: 'غلط' }; T.st = 'open'; push(T, 'open'); return { ok: true }; }
    if (T.st === 'wait') return { err: 'ننتظر صاحبك يقبل' };
    if (op === 'set') {
      const ids = [...new Set((Array.isArray(m.it) ? m.it : []).map(String))].slice(0, TR_ITEMS), bal = Math.max(0, Math.min(TR_BAL, Math.round(+m.bal || 0)));
      if (ids.some(id => !(u.bx && u.bx[id] > 0))) return { err: 'لازم يكون الغرض بخزنتك' };
      if (bal > (u.bal || 0)) return { err: 'رصيدك ما يكفي' };
      if (T.st === 'count') { clearTimeout(T.tm); T.st = 'open'; T.end = 0; }
      T.s[k].it = ids; T.s[k].bal = bal; T.s[T.a].ok = T.s[T.b].ok = false; push(T); return { ok: true };
    }
    if (op === 'ok') {
      const me = T.s[k], th = T.s[k === T.a ? T.b : T.a]; if (!me.it.length && !me.bal && !th.it.length && !th.bal) return { err: 'ما فيه شي ينبادل' };
      me.ok = !!m.on; if (T.st === 'count' && !me.ok) { clearTimeout(T.tm); T.st = 'open'; T.end = 0; }
      if (T.s[T.a].ok && T.s[T.b].ok) { T.st = 'count'; T.end = Date.now() + 3000; T.tm = setTimeout(() => run(T), 3000); }
      push(T); return { ok: true };
    }
    return { err: 'غلط' };
  }
  const run = T => PTS.live() ? PTS.tx(() => run1(T)) : close(T, 'الحفظ متأخر لحظات، التبادل ما تم. ما راح منكم شي');
  function run1(T) { // التبادل نفسه: نتأكد من كل شي مرة ثانية
    const A = D(T.a), B = D(T.b), sa = T.s[T.a], sb = T.s[T.b];
    const own = (u, L) => L.every(id => u.bx && u.bx[id] > 0);
    if (!A || !B || !own(A, sa.it) || !own(B, sb.it) || (A.bal || 0) < sa.bal || (B.bal || 0) < sb.bal) return close(T, 'تغيّر شي بالخزنة، التبادل ما تم');
    if (tday(A).n >= TR_DAY || tday(B).n >= TR_DAY) return close(T, 'واحد منكم وصل حد التبادل اليوم');
    const mv = (from, to, L) => L.map(id => { const sn = BX.take(from, id); BX.add(to, id, typeof sn === 'number' ? sn : 0); return BX.info(id).t; });
    const ga = mv(A, B, sa.it), gb = mv(B, A, sb.it);
    A.bal -= sa.bal; B.bal += sa.bal; B.bal -= sb.bal; A.bal += sb.bal; tday(A).n++; tday(B).n++;
    const h = { at: Date.now(), a: pid(T.a), b: pid(T.b), ga, gb, ba: sa.bal, bb: sb.bal };
    for (const [u, o] of [[A, T.b], [B, T.a]]) u.bxth = [{ ...h, with: nm(o) }, ...(u.bxth || [])].slice(0, 20);
    save(T.a); save(T.b); try { refreshLooks(T.a); refreshLooks(T.b); } catch {}
    T.res = { [T.a]: { got: gb, bal: sb.bal, gave: ga, gbal: sa.bal, with: nm(T.b) }, [T.b]: { got: ga, bal: sa.bal, gave: gb, gbal: sb.bal, with: nm(T.a) } };
    close(T, '', 'done');
  }

  // ===== صندوق الفريق =====
  const TB = new Map(); // كود الغرفة → صندوق
  const roomSocks = r => r.players.concat(r.specs).filter(q => q.ws && q.online !== false).map(q => q.ws);
  const tbView = T => ({ code: T.code, box: T.box, t: BX.BOXES[T.box].t, need: T.need, got: [...T.pay.values()].reduce((a, b) => a + b, 0), end: T.end, by: nm(T.by), pay: [...T.pay].map(([k, v]) => ({ pid: pid(k), n: nm(k), a: (D(k) || {}).a || '', v })) });
  const tbPush = (T, ev, x) => { const r = T.room; if (r) roomSocks(r).forEach(w => send(w, { t: 'bxtm', ev, s: tbView(T), ...x })); };
  const refund = (T, why) => PTS.tx(() => refund1(T, why));
  function refund1(T, why) {
    clearTimeout(T.tm); TB.delete(T.code);
    for (const [k, v] of T.pay) { const u = D(k); if (!u) continue; u.bal = (u.bal || 0) + v; if (u.bxtp) delete u.bxtp[T.id]; save(k); }
    tbPush(T, 'end', { why });
  }
  function fix(k) { // رجّع الرصيد المحجوز لو الصندوق اختفى (رستارت للسيرفر)
    const u = D(k); if (!u || !u.bxtp || typeof u.bxtp !== 'object') return; let ch = false;
    if (u.bxtp.code) u.bxtp = { [u.bxtp.id]: u.bxtp }; // شكل قديم
    for (const id in u.bxtp) { const x = u.bxtp[id], T = TB.get(x.code); if (T && T.id === id) continue; u.bal = (u.bal || 0) + (x.v || 0); delete u.bxtp[id]; ch = true; }
    if (ch) save(k);
  }
  async function team(k, m) {
    const op = String(m.op || ''), u = D(k); if (!u) return { err: 'العب جولة أول' };
    if (PTS.live()) fix(k);
    const r = roomOfKey(k); if (!r) return { err: 'لازم تكون بغرفة' }; if (r.teamOnly) return { err: 'مو بهالغرفة' };
    let T = TB.get(r.code);
    if (op === 'view') return { ok: true, s: T ? tbView(T) : null };
    const amt = Math.round(+m.amt || 0);
    if (op === 'start') {
      if (T) return { err: 'فيه صندوق فريق شغّال بالغرفة' };
      const box = String(m.box || ''); if (!TB_BOX.includes(box) || !BX.isOn(box)) return { err: 'اختر صندوق' };
      const need = BX.BOXES[box].c; if (amt < TB_MIN || amt > need) return { err: `ادفع من ${TB_MIN} لين ${need}` };
      if ((u.bal || 0) < amt) return { err: 'رصيدك ما يكفي' };
      T = { id: crypto.randomBytes(4).toString('hex'), code: r.code, room: r, box, need, by: k, pay: new Map(), end: Date.now() + TB_MS };
      TB.set(r.code, T); T.tm = setTimeout(() => refund(T, 'ما اكتمل الصندوق، رجع لكل واحد رصيده'), TB_MS);
      pay(T, k, amt); tbPush(T, 'start'); if (got(T) >= T.need) resolve(T); return { ok: true };
    }
    if (op === 'pay') {
      if (!T) return { err: 'ما فيه صندوق فريق' };
      const left = T.need - got(T), a = Math.min(left, amt); if (a < Math.min(TB_MIN, left)) return { err: `أقل شي ${Math.min(TB_MIN, left)}` };
      if ((u.bal || 0) < a) return { err: 'رصيدك ما يكفي' };
      pay(T, k, a); if (got(T) >= T.need) resolve(T); else tbPush(T, 'pay', { who: nm(k), v: a }); return { ok: true };
    }
    if (op === 'cancel') { if (!T || T.by !== k) return { err: 'بس اللي بدأه يقدر يلغيه' }; refund(T, `${nm(k)} لغى الصندوق، رجع لكل واحد رصيده`); return { ok: true }; }
    return { err: 'غلط' };
  }
  const got = T => [...T.pay.values()].reduce((a, b) => a + b, 0);
  function pay(T, k, a) { const u = D(k); u.bal -= a; T.pay.set(k, (T.pay.get(k) || 0) + a); (u.bxtp = u.bxtp || {})[T.id] = { code: T.code, v: T.pay.get(k) }; save(k); }
  function resolve(T) {
    clearTimeout(T.tm); TB.delete(T.code);
    const L = [...T.pay]; let x = crypto.randomInt(got(T)), w = L[0][0]; for (const [k, v] of L) { if (x < v) { w = k; break; } x -= v; }
    for (const [k] of L) { const u = D(k); if (u && u.bxtp && u.bxtp[T.id]) { delete u.bxtp[T.id]; save(k); } }
    const it = BX.teamOpen(w, T.box, L.length); save(w); try { refreshLooks(w); } catch {}
    tbPush(T, 'res', { win: { pid: pid(w), n: nm(w) }, it, seed: crypto.randomInt(1000) });
  }
  return { trade, team, fix };
};
