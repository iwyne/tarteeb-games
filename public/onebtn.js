// زر واحد يعرفك: أول زر باللوحة، يتغيّر حسب وضعك الحين. الأزرار الثانية كلها باقية تحته.
(() => {
  if (typeof IN_DISCORD !== 'undefined' && IN_DISCORD) return;
  const $ = s => document.querySelector(s), gn = g => (typeof GNAME !== 'undefined' && GNAME[g]) || 'اللعبة', cut = n => [...String(n || '')].slice(0, 12).join(''), J = (u, o) => (o ? svPost(u, o) : fetch(u).then(r => r.json())).catch(() => ({}));
  let L = [], i = 0, key = '', busy = 0; const has = () => typeof BOTGAMES !== 'undefined' ? BOTGAMES : [];
  // الترتيب مهم: الأقرب للعب أول
  async function look() {
    if (busy || document.hidden || !$('#oneBtn') || !$('#home') || $('#home').hidden) return; busy = 1; const O = [];
    try {
      if (window.PEEK) O.push(['ارجع لجولتك', 'لسا شغالة', () => PEEK({}), 'back']);
      const [f, r, s] = await Promise.all([J('/api/friends', { op: 'list' }), J('/api/rooms'), J('/api/saves', {})]), F = (f.list || []).filter(x => x.on && x.mut);
      for (const x of F) { const w = x.w || {}; if (w.code && !w.lock && !w.pass) O.push([`ادخل على ${cut(x.n)}`, `بغرفة ${gn(w.game)}، ${w.n} من ${w.max}`, () => goRoom(w.code), 'fr']); }
      for (const x of (s.list || []).slice(0, 2)) O.push([`كمّل ${gn(x.game)}`, x.names && x.names.length > 1 ? `مع ${x.names.filter(n => n !== myName()).slice(0, 2).map(cut).join(' و')}` : 'جولتك المحفوظة', () => { window.svPend = x; newRoomGame(x.game); }, 'sv']);
      for (const x of (r.list || []).slice(0, 2)) O.push([`ادخل ${gn(x.game)}`, `عند ${cut(x.host)}، ${x.n} من ${x.max}`, () => goRoom(x.code), 'pub']);
      for (const x of F) if (!(x.w || {}).game) { O.push([`العب مع ${cut(x.n)}`, 'موجود الحين، نفتح غرفة ونناديه', () => call(x), 'fr']); break; }
      const g = window._myG || {}, B = has(), fav = Object.keys(g).filter(k => B.includes(k)).sort((a, b) => g[b] - g[a])[0], rest = B.filter(k => !g[k] && !['heist'].includes(k)), d0 = Math.floor(Date.now() / 864e5), nw = rest[d0 % Math.max(1, rest.length)], n2 = rest[(d0 + 7) % Math.max(1, rest.length)];
      if (fav) O.push([`العب ${gn(fav)}`, 'أكثر لعبة تلعبها، ومعك بوت', () => solo(fav), 'bot']); if (nw) O.push([`جرّب ${gn(nw)}`, 'ما لعبتها قبل، ومعك بوت', () => solo(nw), 'bot']); if (n2 && n2 !== nw) O.push([`جرّب ${gn(n2)}`, 'ما لعبتها قبل، ومعك بوت', () => solo(n2), 'bot']);
    } catch (e) { console.error('one', e); } busy = 0; const k = O.map(x => x[0] + x[1]).join('|'); if (k !== key) { key = k; i = 0; } L = O; draw();
  }
  const wait = async () => { for (let n = 0; n < 60 && !(S && S.code); n++) await new Promise(r => setTimeout(r, 120)); return S && S.code; };
  async function solo(g) { newRoomGame(g); if (window.PEEK || !await wait()) return; for (let n = S.players.length; n < Math.min(S.max, Math.max(S.min, 2)); n++) send({ t: 'addbot' }); }
  async function call(x) { newRoomGame(typeof SEL !== 'undefined' ? SEL : 'chess'); if (window.PEEK || !await wait()) return; const d = await J('/api/friends', { op: 'invite', pid: x.pid }); toast(d.err || `وصلت الدعوة لـ${x.n}`); }
  const IC = { back: 'M4 12h14M10 6l-6 6 6 6', fr: 'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2 20c.6-4 3-6 6-6s5.400 2 6 6M17 8v7M13.500 11.500h7', sv: 'M6 4h9l4 4v12H6zM9 4v5h6M9 20v-6h7v6', pub: 'M5 21V4h10v17M15 7h4v14M10.500 12.500h.1', bot: 'M5 9h14v10H5zM12 9V5M9 13.500h.1M15 13.500h.1M9.500 16.500h5' };
  function draw() { const b = $('#oneBtn'), n = $('#oneNx'); if (!b) return; const o = L[i % Math.max(1, L.length)]; $('#oneBox').hidden = !o; if (!o) return; const t = o[0] + '|' + o[1]; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span><b></b><small></small></span>'; b.querySelector('path').setAttribute('d', IC[o[3]]); b.querySelector('b').textContent = o[0]; b.querySelector('small').textContent = o[1]; b.classList.remove('sw'); void b.offsetWidth; b.classList.add('sw'); } n.hidden = L.length < 2; }
  function init() { const p = $('.panel'); if (!p || $('#oneBox')) return; const d = document.createElement('div'); d.id = 'oneBox'; d.hidden = true; d.innerHTML = '<button type="button" id="oneBtn"></button><button type="button" id="oneNx" aria-label="اقتراح ثاني"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9a8 8 0 0 1 14-1M19 4v4.500h-4.500M19 15a8 8 0 0 1-14 1M5 20v-4.500h4.500"/></svg></button>'; p.prepend(d); $('#oneBtn').onclick = () => { const o = L[i % L.length]; if (!o) return; if (o[3] !== 'back' && !(typeof myName === 'function' && myName())) { toast('اكتب اسمك أول'); return $('#name').focus(); } try { sfx('pop'); } catch {} o[2](); }; $('#oneNx').onclick = () => { i++; try { sfx.play('k/swish-soft', { gain: .3 }); } catch {} draw(); };
    setTimeout(look, 700); setInterval(look, 15000); document.addEventListener('visibilitychange', look); new MutationObserver(() => setTimeout(look, 250)).observe($('#home'), { attributes: true, attributeFilter: ['hidden'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); window.oneLook = look;
})();
