// ===== الصناديق مع الناس (الواجهة): التبادل مع صديق + صندوق الفريق باللوبي =====
// السيرفر: bxsoc.js عبر /api/bxs. الرسايل اللايف: t:'bxtr' (التبادل) و t:'bxtm' (صندوق الفريق).
// رسمة الأغراض والصناديق من lbox.js (ينحمّل مع _me لما نحتاجه).
(() => {
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const en = n => Number(n || 0).toLocaleString('en-US');
  const T = t => { try { toast(t); } catch {} };
  const S_ = n => { try { sfx(n); } catch {} };
  const api = o => fetch('/api/bxs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, o)) }).then(r => r.json()).catch(() => ({ err: 'صار خطأ، جرّب ثاني' }));
  const lb = () => (typeof loadGame === 'function' ? loadGame('_me') : Promise.resolve()) || Promise.resolve();
  const RC = () => window.bxRC || ['#8a8478', '#2a5bd7', '#8f4ae0', '#f5a300', '#e8362d', '#00a9c7'], RN = () => window.bxRN || ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'كوني'];
  const pv = (x, n) => window.bxPv ? bxPv(x.id, x.t, n) : `<b>${E(x.t)}</b>`;
  const first = n => [...String(n || '؟').trim()][0] || '؟';
  const AVC = ['#1f8f52', '#e8362d', '#2f6fe0', '#c9962f', '#6b2fe0', '#0f8b8d', '#c2185b', '#6b5634'], avc = s => AVC[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];

  // ================= التبادل =================
  let TR = null, MY = null, PICK = false, cdT = null;
  async function start(pid) { await lb(); const r = await api({ op: 'start', pid }); if (r.err) return T(r.err); TR = r.s; await loadMine(); draw(); T('انرسل طلب التبادل، ننتظره يقبل'); }
  async function loadMine() { const v = await fetch('/api/bx', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'view' }) }).then(r => r.json()).catch(() => null); MY = v && v.me ? v : null; }
  const val = s => s.it.reduce((a, x) => a + x.v, 0);
  function side(s, mine, n) {
    const rc = RC();
    return `<div class="trs${s.ok ? ' ok' : ''}"><div class="trh"><b>${mine ? 'أنت' : E(n)}</b><i>${s.ok ? 'وافق' : 'ما وافق'}</i></div>
      <div class="trits">${s.it.map(x => `<div class="trit" style="--rc:${rc[x.r]}"><div class="trpv">${pv(x, mine ? (MY && MY.me.n) : n)}</div><span><b>${E(x.t)}${x.sn ? ' #' + x.sn : ''}</b><small>${RN()[x.r]} · ${en(x.v)}</small></span>${mine && TR.st !== 'wait' ? `<button type="button" data-trx="${E(x.id)}" aria-label="شيله">×</button>` : ''}</div>`).join('')}
      ${mine && TR.st !== 'wait' && s.it.length < 4 ? '<button type="button" class="tradd" id="trAdd">+ حط غرض</button>' : ''}${!s.it.length && !mine ? '<div class="trem">ما حط شي للحين</div>' : ''}</div>
      ${mine && TR.st !== 'wait' ? `<label class="trbal">رصيد <input id="trBal" type="number" inputmode="numeric" min="0" max="5000" value="${s.bal || ''}" placeholder="0"></label>` : s.bal ? `<div class="trbal">+ ${en(s.bal)} رصيد</div>` : ''}
      <div class="trsum">القيمة ${en(val(s) + s.bal)}</div></div>`;
  }
  function draw() {
    if (!TR) return; let o = document.getElementById('bxTr');
    if (!o) { o = document.createElement('div'); o.id = 'bxTr'; o.className = 'trov'; document.body.appendChild(o); }
    const me = TR.me, th = TR.them, d = val(th) + th.bal - val(me) - me.bal;
    const mine = MY && MY.me ? Object.keys(MY.me.bx).filter(id => MY.me.bx[id] > 0) : [], items = MY ? MY.items : [];
    o.innerHTML = `<div class="trbox" role="dialog" aria-label="تبادل"><button type="button" class="trx" aria-label="سكّر">×</button><h3>تبادل مع ${E(th.n)}</h3>
      ${TR.st === 'wait' ? `<p class="trwait"><i></i>ننتظر ${E(th.n)} يقبل التبادل…</p>` : ''}
      <div class="trg">${side(me, true)}<div class="trsw" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M8 14h22l-6-6M32 26H10l6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>${side(th, false, th.n)}</div>
      ${TR.st !== 'wait' && (val(me) + me.bal || val(th) + th.bal) ? `<div class="trdiff ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? `تاخذ قيمة أكثر بـ ${en(d)}` : `تعطي قيمة أكثر بـ ${en(-d)}`}</div>` : ''}
      <div class="trcd" id="trCd"></div>
      ${PICK ? `<div class="trpick"><b>اختر من خزنتك</b><div class="trpg">${mine.filter(id => !me.it.some(x => x.id === id)).map(id => { const x = items.find(y => y.id === id); return x ? `<button type="button" class="trpi" data-trp="${E(id)}" style="--rc:${RC()[x.r]}"><span class="trpv">${pv(x, MY.me.n)}</span>${E(x.t)}<small>${en(x.v)}</small></button>` : ''; }).join('') || '<small>خزنتك فاضية</small>'}</div></div>` : ''}
      <div class="tracts">${TR.st === 'wait' ? '' : `<button type="button" class="btn ${me.ok ? 'green' : 'yellow'}" id="trOk">${me.ok ? 'وافقت (اضغط تتراجع)' : 'موافق'}</button>`}<button type="button" class="btn" id="trNo">ألغِ التبادل</button></div>
      <small class="memut">أي تغيير يلغي الموافقات. التبادل للربع بس، 5 باليوم.</small></div>`;
    o.querySelector('.trx').onclick = () => { o.remove(); };
    const no = o.querySelector('#trNo'); if (no) no.onclick = () => api({ op: 'no', id: TR.id });
    const ok = o.querySelector('#trOk'); if (ok) ok.onclick = async () => { const r = await api({ op: 'ok', id: TR.id, on: !me.ok }); if (r.err) T(r.err); };
    const set = (it, bal) => api({ op: 'set', id: TR.id, it, bal }).then(r => r.err && T(r.err));
    const ad = o.querySelector('#trAdd'); if (ad) ad.onclick = () => { PICK = !PICK; draw(); };
    o.querySelectorAll('[data-trp]').forEach(b => b.onclick = () => { PICK = false; set([...me.it.map(x => x.id), b.dataset.trp], me.bal); });
    o.querySelectorAll('[data-trx]').forEach(b => b.onclick = () => set(me.it.map(x => x.id).filter(x => x !== b.dataset.trx), me.bal));
    const bi = o.querySelector('#trBal'); if (bi) bi.onchange = () => set(me.it.map(x => x.id), Math.max(0, Math.min(5000, Math.round(+bi.value || 0))));
    clearInterval(cdT);
    if (TR.st === 'count') { const tick = () => { const c = document.getElementById('trCd'); if (!c) return clearInterval(cdT); const s = Math.max(0, Math.ceil((TR.end - Date.now()) / 1000)); c.innerHTML = s ? `<b>${s}</b> يتبادل…` : ''; }; tick(); cdT = setInterval(tick, 200); S_('tick'); }
  }
  function invite(m) {
    const el = document.createElement('div'); el.className = 'trinv';
    el.innerHTML = `<span class="trav" style="background:${avc(m.n)}">${E(first(m.n))}</span><div><b>${E(m.n)} يبي يبادلك</b><small>أغراض من الصناديق</small></div><button type="button" class="y">افتح التبادل</button><button type="button" class="n">لا</button>`;
    document.body.appendChild(el); S_('ding');
    const rm = () => el.remove(); const tm = setTimeout(rm, 30e3);
    el.querySelector('.n').onclick = () => { clearTimeout(tm); rm(); api({ op: 'no', id: m.id }); };
    el.querySelector('.y').onclick = async () => { clearTimeout(tm); rm(); await lb(); await loadMine(); const r = await api({ op: 'acc', id: m.id }); if (r.err) T(r.err); };
  }
  function done(m) {
    const o = document.getElementById('bxTr'); if (o) o.remove(); TR = null; PICK = false;
    const r = m.s || {}; S_('win');
    const el = document.createElement('div'); el.className = 'trov'; el.id = 'bxTr';
    el.innerHTML = `<div class="trbox trdone"><div class="trburst"></div><h3>تم التبادل!</h3><p>مع ${E(r.with || '')}</p><div class="trgot"><b>وصلك</b>${(r.got || []).map(t => `<span>${E(t)}</span>`).join('')}${r.bal ? `<span>${en(r.bal)} رصيد</span>` : ''}${!(r.got || []).length && !r.bal ? '<span>ولا شي</span>' : ''}</div><div class="tracts"><button type="button" class="btn yellow" id="trInv">شوف خزنتي</button><button type="button" class="btn" id="trCl">تمام</button></div></div>`;
    document.body.appendChild(el);
    el.querySelector('#trCl').onclick = () => el.remove(); el.querySelector('#trInv').onclick = () => { el.remove(); window.bxPage && bxPage('inv'); };
  }
  async function onTr(m) {
    if (m.ev === 'inv') return invite(m);
    if (m.ev === 'end') { if (TR && TR.id === m.id) { const o = document.getElementById('bxTr'); if (o) o.remove(); TR = null; PICK = false; } return m.why && T(m.why); }
    if (m.ev === 'done') { await loadMine(); return done(m); }
    const fresh = !TR || TR.id !== m.s.id; TR = m.s; if (fresh || (TR.me.it.length === 0 && !MY)) await loadMine();
    if (m.ev === 'open' || document.getElementById('bxTr')) draw();
  }

  // ================= صندوق الفريق =================
  let TB = null, TBcode = null, tbT = null;
  const inLobby = () => typeof S !== 'undefined' && S && S.code && S.phase === 'lobby' && !document.getElementById('lobby').hidden;
  function card() {
    const lob = document.getElementById('lobby'); let c = document.getElementById('tbCard');
    if (!inLobby()) { if (c) c.remove(); return; }
    if (TBcode !== S.code) { TBcode = S.code; TB = null; api({ kind: 'team', op: 'view' }).then(r => { if (r.ok) { TB = r.s; render(); } }); }
    if (!c) { c = document.createElement('div'); c.id = 'tbCard'; c.className = 'tbcard'; const ref = $('#ntCard') || $('#tourBox') || $('#plist'); if (!ref) return; ref.after(c); render(); }
  }
  function render() {
    const c = document.getElementById('tbCard'); if (!c) return;
    if (!TB) { c.className = 'tbcard'; c.innerHTML = `<div class="tbtx"><b>صندوق الفريق</b><small>كل اللي بالغرفة يدفعون جزء، والقرعة تختار مين ياخذ الغرض. دفعت أكثر = فرصتك أكبر</small></div><button type="button" class="tbgo" id="tbNew">ابدأ صندوق</button>`; c.querySelector('#tbNew').onclick = setup; return; }
    const got = TB.got, left = TB.need - got, meP = (typeof S !== 'undefined' && S.players.concat(S.specs || []).find(p => p.id === S.me)) || {};
    c.className = 'tbcard on';
    c.innerHTML = `<div class="tbtop"><span class="tbch">${window.bxChest ? bxChest(TB.box) : ''}</span><div class="tbtx"><b>${E(TB.t)} للفريق</b><small>بدأه ${E(TB.by)} · باقي <span id="tbLeft"></span></small><div class="tbbar"><i style="width:${Math.round(got / TB.need * 100)}%"></i></div><small><b>${en(got)}</b> من ${en(TB.need)}</small></div></div>
      <div class="tbpl">${TB.pay.map(p => `<span title="${E(p.n)}"><i style="background:${avc(p.n)}">${E(first(p.n))}</i><b>${E(p.n)}</b><small>${en(p.v)} · ${Math.round(p.v / TB.need * 100)}%</small></span>`).join('')}</div>
      <div class="tbamts">${[100, 250, 500].filter(a => a < left).map(a => `<button type="button" data-tba="${a}">${en(a)}</button>`).join('')}<button type="button" data-tba="${left}" class="all">الباقي ${en(left)}</button></div>
      ${TB.by === (meP.name || '') ? '<button type="button" class="tbcan" id="tbCan">ألغِ الصندوق</button>' : ''}`;
    c.querySelectorAll('[data-tba]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await api({ kind: 'team', op: 'pay', amt: +b.dataset.tba }); b.disabled = false; if (r.err) return T(r.err); S_('coin'); });
    const cn = c.querySelector('#tbCan'); if (cn) cn.onclick = () => api({ kind: 'team', op: 'cancel' }).then(r => r.err && T(r.err));
    clearInterval(tbT); const tick = () => { const e = document.getElementById('tbLeft'); if (!e || !TB) return clearInterval(tbT); const s = Math.max(0, Math.ceil((TB.end - Date.now()) / 1000)); e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; tick(); tbT = setInterval(tick, 1000);
  }
  async function setup() {
    await lb(); const v = await fetch('/api/bx', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dev: DEV, dtok: DC && DC.tok, op: 'view' }) }).then(r => r.json()).catch(() => null);
    const L = ((v && v.boxes) || []).filter(b => ['gold', 'myth', 'wint'].includes(b.id)); if (!L.length) return T('ما قدرنا نجيب الصناديق');
    let sel = L[0].id, amt = 500;
    const el = document.createElement('div'); el.className = 'trov'; el.id = 'tbSet';
    const paint = () => { const b = L.find(x => x.id === sel); el.innerHTML = `<div class="trbox tbset"><button type="button" class="trx" aria-label="سكّر">×</button><h3>صندوق الفريق</h3><div class="tbbx">${L.map(b => `<button type="button" data-tbb="${b.id}" class="${b.id === sel ? 'on' : ''}">${window.bxChest ? bxChest(b.id) : ''}<b>${E(b.t.replace('صندوق ', ''))}</b><small>${en(b.c)}</small></button>`).join('')}</div>
      <label>كم تدفع أنت؟ <input id="tbAmt" type="number" inputmode="numeric" min="100" max="${b.c}" value="${Math.min(amt, b.c)}"></label><small class="memut">الباقي يكمله اللي بالغرفة خلال دقيقتين، ولو ما اكتمل يرجع لكل واحد رصيده. رصيدك ${en(v.me ? v.me.bal : 0)}</small>
      <div class="tracts"><button type="button" class="btn yellow" id="tbGo">ابدأ</button></div></div>`;
      el.querySelector('.trx').onclick = () => el.remove();
      el.querySelectorAll('[data-tbb]').forEach(x => x.onclick = () => { amt = +el.querySelector('#tbAmt').value || amt; sel = x.dataset.tbb; paint(); });
      el.querySelector('#tbGo').onclick = async () => { const r = await api({ kind: 'team', op: 'start', box: sel, amt: Math.round(+el.querySelector('#tbAmt').value || 0) }); if (r.err) return T(r.err); el.remove(); S_('coin'); }; };
    paint(); document.body.appendChild(el);
  }
  async function onTm(m) {
    await lb();
    if (m.ev === 'end') { TB = null; render(); return m.why && T(m.why); }
    if (m.ev === 'res') { TB = null; render(); return wheel(m); }
    TB = m.s; if (!document.getElementById('tbCard')) card(); render();
    if (m.ev === 'pay' && m.who) T(`${m.who} شارك بـ ${en(m.v)}`);
    if (m.ev === 'start') S_('ding');
  }
  function wheel(m) { // القرعة قدام الكل: الأسماء تدور وتبطّي، بعدين فتحة الصندوق
    const P = m.s.pay, el = document.createElement('div'); el.className = 'tbwh';
    el.innerHTML = `<div class="tbwin"><b>القرعة</b><div class="tbring">${P.map((p, i) => `<span data-i="${i}" style="--c:${avc(p.n)}"><i>${E(first(p.n))}</i><b>${E(p.n)}</b><small>${Math.round(p.v / m.s.need * 100)}%</small></span>`).join('')}</div></div>`;
    document.body.appendChild(el); S_('ding');
    const wi = Math.max(0, P.findIndex(p => p.pid === m.win.pid)), steps = P.length * 3 + wi + 1; let i = 0, t = 70;
    const step = () => { el.querySelectorAll('[data-i]').forEach(s => s.classList.toggle('on', +s.dataset.i === i % P.length)); S_('tick'); i++;
      if (i < steps) { t *= 1.12; setTimeout(step, t); } else setTimeout(() => { el.querySelector(`[data-i="${wi}"]`).classList.add('win'); S_('win'); setTimeout(() => { el.remove(); if (window.bxPlay) bxPlay(m.s.box, { it: m.it, replay: { n: m.win.n, bt: m.s.t + ' للفريق' }, team: true }); }, 1300); }, 300); };
    if (P.length < 2) { el.remove(); return window.bxPlay && bxPlay(m.s.box, { it: m.it, replay: { n: m.win.n, bt: m.s.t + ' للفريق' }, team: true }); }
    step();
  }
  setInterval(card, 1500);

  window.bxTrade = start;
  window.bxSoc = m => m.t === 'bxtr' ? onTr(m) : onTm(m);
})();
