// تصاميم ٢: لعبة اليوم، دخول اللوبي، جولة ثانية، كومة أونو، فتح الإنجازات
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ===== ١) لعبة اليوم فوق رف الألعاب =====
  const hero = () => {
    const grid = document.getElementById('allGames'); if (!grid || document.getElementById('dHero')) return;
    const all = [...grid.querySelectorAll('article.game[data-game]')]; if (!all.length) return;
    const day = Math.floor((Date.now() + 3 * 3600e3) / 864e5), g = all[day % all.length];
    const art = document.createElement('div'); art.className = 'dh-art ' + [...g.classList].filter(c => !['sel', 'game'].includes(c)).join(' '); const ic = [...g.children].find(c => !/^(H3|BUTTON)$/.test(c.tagName) && !c.matches('.tag,[class*=new],[class*=badge],[class*=fav],[class*=sv]')); if (ic) { const k = ic.cloneNode(true); k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); art.appendChild(k); }
    const nm = (g.querySelector('h3') || {}).textContent || '', tag = (g.querySelector('.tag') || {}).textContent || '';
    const h = document.createElement('section'); h.id = 'dHero'; h.className = 'dhero';
    h.innerHTML = `<div class="dh-txt"><small>لعبة اليوم</small><h2>${esc2(nm)}</h2><span>${esc2(tag)}</span><button class="btn yellow dh-go" type="button">العبها</button></div><div class="dh-stage"></div>`;
    h.querySelector('.dh-stage').appendChild(art);
    h.querySelector('.dh-go').onclick = () => { g.click(); g.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' }); };
    grid.parentNode.insertBefore(h, grid);
    if (!rm) all.forEach((a, i) => { a.style.setProperty('--di', Math.min(i, 14)); a.classList.add('d2in'); setTimeout(() => a.classList.remove('d2in'), 1400 + i * 50); });
    const sync = () => { const q = document.getElementById('gSearch'), f = document.querySelector('[data-f].on'); h.hidden = !!(q && q.value.trim()) || !!(f && f.dataset.f !== 'all'); };
    document.addEventListener('input', e => e.target.id === 'gSearch' && sync()); document.addEventListener('click', e => e.target.closest('[data-f]') && setTimeout(sync, 30));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hero); else hero();

  // ===== ٢) كل لاعب يدخل اللوبي ينزل كرته =====
  if (typeof renderLobby === 'function') {
    const r0 = window.renderLobby || renderLobby; let room = '', seen = null;
    window.renderLobby = function () {
      const r = r0.apply(this, arguments);
      try {
        const code = ((typeof S !== 'undefined' && S) && S.code) || ''; const lis = [...document.querySelectorAll('#plist li[data-id]')], ids = lis.map(l => l.dataset.id);
        if (code !== room || !seen) { room = code; seen = new Set(ids); return r; }
        lis.forEach(li => { if (!seen.has(li.dataset.id)) { if (!rm) { li.classList.remove('jn2'); void li.offsetWidth; li.classList.add('jn2'); setTimeout(() => li.classList.remove('jn2'), 1500); } const p = S.players.find(x => x.id === li.dataset.id); if (p && p.id !== S.me) jpop(p.name); } });
        seen = new Set(ids);
      } catch (e) { console.error(e); }
      return r;
    };
  }
  let jt = null;
  const jpop = n => { const lb = document.getElementById('lobby'); if (!lb) return; let el = document.getElementById('jPop'); if (!el) { el = document.createElement('div'); el.id = 'jPop'; el.className = 'jpop'; el.setAttribute('role', 'status'); lb.appendChild(el); } el.textContent = n + ' دخل'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(jt); jt = setTimeout(() => el.classList.remove('on'), 2200); };

  // ===== ٣) جولة ثانية؟ =====
  let AG = { ids: [], n: 0, t0: 0 };
  const agDraw = () => {
    if (typeof S === 'undefined' || !S || S.phase !== 'over') { document.querySelectorAll('.ag2').forEach(e => e.remove()); AG = { ids: [], n: 0, t0: 0 }; return; }
    const anchor = ['again', 'again2'].map(i => document.getElementById(i)).find(b => b && !b.parentNode.closest('[hidden]') && getComputedStyle(b.parentNode).display !== 'none'); if (!anchor) return;
    const row = anchor.parentNode; let box = row.parentNode.querySelector(':scope > .ag2');
    if (!box) { box = document.createElement('div'); box.className = 'ag2'; row.parentNode.insertBefore(box, row); }
    const hum = S.players.filter(p => !p.bot), mine = AG.ids.includes(S.me), host = !anchor.hidden;
    const left = AG.t0 ? Math.max(0, 15 - Math.floor((Date.now() - AG.t0) / 1000)) : null;
    box.innerHTML = `<b class="ag2-h">جولة ثانية؟</b>${left !== null ? `<span class="ag2-c" style="--p:${left / 15}">${left}</span>` : ''}<div class="ag2-pp">${hum.map(p => `<span class="${AG.ids.includes(p.id) ? 'in' : ''}" title="${esc2(p.name)}">${esc2([...p.name][0] || '؟')}</span>`).join('')}</div>${host ? `<small>${AG.ids.length ? `${AG.ids.length} من ${hum.length} معكم` : 'لمن يضغطون «أنا معكم» يبدأ عداد'}</small>` : `<button class="btn green ag2-me" type="button"${mine ? ' disabled' : ''}>${mine ? 'انتظر الباقين' : 'أنا معكم'}</button>`}`;
    const me = box.querySelector('.ag2-me'); if (me) me.onclick = () => { send({ t: 'agv' }); me.disabled = true; me.textContent = 'انتظر الباقين'; };
    if (host && left === 0 && AG.t0) { AG.t0 = 0; anchor.click(); }
  };
  window.agvNet = m => { AG.ids = m.ids || []; AG.n = m.n || 0; if (!AG.t0 && AG.ids.length) AG.t0 = Date.now(); agDraw(); };
  setInterval(() => { try { if ((typeof S !== 'undefined' && S) && (S.phase === 'over' || document.querySelector('.ag2'))) agDraw(); } catch (e) {} }, 700);

  // ===== ٥) الإنجازات: الجديدة تلف وتنفتح =====
  const AK = 'tarteeb-achseen';
  const achFx = () => {
    const got = [...document.querySelectorAll('#meOv .acn.got')]; if (!got.length) return;
    let seen; try { seen = JSON.parse(localStorage.getItem(AK)); } catch { seen = null; }
    const key = a => (a.querySelector('b') || {}).textContent || '';
    if (!seen) { try { localStorage.setItem(AK, JSON.stringify(got.map(key))); } catch {} return; }
    const fresh = got.filter(a => !a.dataset.fx && !seen.includes(key(a)));
    got.forEach(a => a.dataset.fx = 1);
    fresh.forEach((a, i) => setTimeout(() => { a.classList.add('acnew'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); if (!rm) spark(a); }, 300 + i * 700));
    if (fresh.length) try { localStorage.setItem(AK, JSON.stringify([...new Set(seen.concat(fresh.map(key)))])); } catch {}
  };
  const spark = el => { const r = el.getBoundingClientRect(); for (let j = 0; j < 14; j++) { const s = document.createElement('i'); s.className = 'acsp'; const a = j / 14 * 6.283; s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + 24 + 'px'; s.style.setProperty('--x', Math.cos(a) * 80 + 'px'); s.style.setProperty('--y', Math.sin(a) * 80 + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 900); } };
  let at = null; new MutationObserver(() => { clearTimeout(at); at = setTimeout(achFx, 120); }).observe(document.documentElement, { childList: true, subtree: true });
})();
// ===== مقدمة القنبلة والأعلام بستايل اللعبة الجديد =====
(() => {
  if (typeof GTI === 'undefined') return;
  GTI.bomb.html = () => `<div class="b2i"><svg viewBox="0 0 200 200" aria-hidden="true"><path class="b2f" pathLength="100" d="M192,100 A92,70 0 1,1 8,100 A92,70 0 1,1 192,100"/><circle r="7" class="b2sp"/></svg><div class="b2b"><i></i></div><i class="b2x"></i></div>`;
  GTI.flags.html = () => `<div class="f2i"><div class="f2h"><span>المغادرة</span><span>البوابة 7</span></div>${['sa', 'br', 'jp', 'eg', 'ca', 'it'].map((c, i) => `<div class="f2r" style="--k:${i}"><i class="f2t"><img src="flags/${c}.svg" alt=""></i><b>${['السعودية', 'البرازيل', 'اليابان', 'مصر', 'كندا', 'إيطاليا'][i]}</b><em>${['في الموعد', 'صعود', 'في الموعد', 'تأخير', 'صعود', 'في الموعد'][i]}</em></div>`).join('')}</div>`;
})();
