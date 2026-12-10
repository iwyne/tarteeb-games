// الهالات + عرش الغرفة (الشكل بـ aura.css)
(() => {
  const R4 = new Set(['hell', 'void', 'storm', 'galaxy', 'legend']);
  const NM = { pulse: 'النبض', bubble: 'الفقاعات', sand: 'الرمل', leaf: 'النعناع', zap: 'البرق', aurora: 'الشفق', smoke: 'الدخان', orbit: 'النجوم', fire: 'النار', gold: 'الذهب', snow: 'الثلج', rainbow: 'قوس قزح', hell: 'الجحيم', void: 'الثقب الأسود', storm: 'العاصفة', galaxy: 'المجرة', legend: 'الأسطورة' };
  const ok = a => !!(a && NM[a]);
  const S8 = '<s></s>'.repeat(8);
  const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.AUNM = NM;
  // كرت اللوبي
  window.auCls = p => { const a = p && p.cs && p.cs.au; return ok(a) ? ` hau au-${a}` : ''; };
  window.auIn = p => { const a = p && p.cs && p.cs.au; return ok(a) ? `<i class="au au-${a}" aria-hidden="true">${S8}</i>` : ''; };
  // الاسم بالشات
  window.auName = (p, html) => { const a = p && p.cs && p.cs.au; return ok(a) ? `<span class="aun au-${a}${R4.has(a) ? ' r4' : ''}">${html}</span>` : html; };
  // معاينة بالمتجر والصناديق
  window.auPv = (id, nm) => { const a = String(id).replace(/^au:(bx-)?/, ''); return `<span class="aupv hau au-${a}"><i class="au au-${a}">${S8}</i><span class="aupa">${E([...String(nm || 'ع')][0] || 'ع')}</span></span>`; };
  // العرش: أعلى مستوى من اللاعبين (مو البوتات)، والتعادل بالنقاط
  let last = { code: '', id: null };
  const thrOn = () => { try { return localStorage.getItem('tarteeb-thron') === '1'; } catch { return false; } };
  window.thrOf = S => { if (!thrOn()) return null; const H = S.players.filter(p => !p.bot && p.cs); if (H.length < 2) return null; let b = null; for (const p of H) { const l = p.cs.lvl || 0, x = p.cs.p || 0; if (!b || l > (b.cs.lvl || 0) || (l === (b.cs.lvl || 0) && x > (b.cs.p || 0))) b = p; } return b ? b.id : null; };
  window.thrAfter = (S, id) => {
    { const row = document.querySelector('#lobby .lbar .row'); if (row) { let b = document.getElementById('thrBtn'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'thrBtn'; b.className = 'btn'; b.onclick = () => { try { localStorage.setItem('tarteeb-thron', thrOn() ? '0' : '1'); } catch {} if (typeof renderLobby === 'function') renderLobby(); }; row.insertBefore(b, document.getElementById('start')); } b.textContent = thrOn() ? 'العرش: يشتغل' : 'العرش: مطفي'; } } // بعد رسم اللوبي: حركة وتنبيه لما يتغير صاحب العرش
    const was = last.code === S.code ? last.id : undefined; last = { code: S.code, id };
    if (!id || was === undefined || was === id) return;
    const li = document.querySelector(`#plist li[data-id="${CSS.escape(id)}"]`); if (li) { li.classList.remove('thrin'); void li.offsetWidth; li.classList.add('thrin'); }
    const nw = S.players.find(p => p.id === id), od = was && S.players.find(p => p.id === was);
    let t = document.getElementById('thrToast'); if (!t) { t = document.createElement('div'); t.id = 'thrToast'; document.body.appendChild(t); }
    t.textContent = od ? `${nw.name} أخذ العرش من ${od.name}` : `${nw.name} جلس على العرش`; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2800);
    try { sfx && sfx('coin'); } catch {}
  };
})();
