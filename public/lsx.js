// إعدادات اللوبي كروت (الشكل المتفق عليه): كل خيار كرت بأيقونة وشرح؛ التشغيل يضيء الكرت، والاختيارات تتقلّب بأسهم.
// يشتغل على أي لعبة: ياخذ label.chk اللي يرسمها renderLobbySet ويلبسها شكل الكرت بدون ما يغيّر المدخلات نفسها.
(() => {
  if (typeof renderLobbySet !== 'function') return;
  const IC = { stack: '<path d="M4 8l8-4 8 4-8 4-8-4Z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', jump: '<path d="M5 18c2-8 12-8 14 0"/><path d="M15 14l4 4 2-5"/>', draw: '<rect x="6" y="4" width="10" height="14" rx="2"/><path d="M12 20h6V8"/>', pow: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', time: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M10 3h4"/>', bot: '<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>', lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', pub: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>', cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M12 13v4M8.5 20h7"/>', team: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.2c2.6-.3 4.6 1.3 5 4.3"/>', round: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', word: '<path d="M4 6h16M4 12h10M4 18h13"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>' };
  const KW = [[/تراكم|\+2/, 'stack'], [/7 و ?0|٧ و ?٠|تبديل/, 'swap'], [/قفز/, 'jump'], [/سحب/, 'draw'], [/قدرات/, 'pow'], [/وقت|مهلة|ثاني|دقيق/, 'time'], [/بوت/, 'bot'], [/قفل|متفرج/, 'lock'], [/عامة|العب الحين/, 'pub'], [/بطولة/, 'cup'], [/فريق|فرق/, 'team'], [/جول|جولات|هدف|نقاط/, 'round'], [/صعوب|مستوى/, 'star'], [/شوف|يشوف|كشف|مخفي/, 'eye'], [/كلم|موضوع|سؤال|أسئلة/, 'word']];
  const icon = t => { const k = (KW.find(([r]) => r.test(t)) || [0, 'gear'])[1]; return `<svg class="lx-i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`; };
  const split = t => { t = t.replace(/^[\s✨🔥⚡️🃏🎯⏱️🤖🔒🌍🏆]+/u, '').trim(); const m = t.match(/^(.*?)\s*\((.*)\)\s*$/); return m ? [m[1], m[2]] : [t, '']; };
  function dress(box) {
    box.querySelectorAll('.ls-opts > label.chk:not([data-lx])').forEach(lb => {
      lb.dataset.lx = 1;
      const cb = lb.querySelector('input[type=checkbox]'), sel = lb.querySelector('select');
      const txt = [...lb.childNodes].filter(n => n.nodeType === 3 || (n.nodeType === 1 && !/^(INPUT|SELECT)$/.test(n.tagName))).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
      const [t, d] = split(txt);
      if (cb) {
        lb.classList.add('lx', 'lx-tog');
        [...lb.childNodes].forEach(n => { if (n !== cb) n.remove(); });
        lb.insertAdjacentHTML('beforeend', `<span class="lx-st"></span><span class="lx-ri">${icon(txt)}</span><b>${t}</b>${d ? `<small>${d}</small>` : ''}`);
        const upd = () => { lb.classList.toggle('on', cb.checked); lb.querySelector('.lx-st').textContent = cb.checked ? 'شغّال' : 'مطفي'; };
        upd(); cb.addEventListener('change', () => { upd(); lb.classList.remove('fl'); void lb.offsetWidth; lb.classList.add('fl'); });
      } else if (sel) {
        lb.classList.add('lx', 'lx-sel');
        [...lb.childNodes].forEach(n => { if (n !== sel) n.remove(); });
        lb.insertAdjacentHTML('beforeend', `<span class="lx-ri">${icon(txt)}</span><b>${t}</b>${d ? `<small>${d}</small>` : ''}<span class="lx-val"><button type="button" data-d="1" aria-label="اللي بعده">›</button><em><span></span></em><button type="button" data-d="-1" aria-label="اللي قبله">‹</button></span>`);
        const em = lb.querySelector('.lx-val em span'), show = () => { em.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : ''; };
        show(); sel.addEventListener('change', show);
        lb.querySelectorAll('.lx-val button').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); if (sel.disabled) return; const d = +b.dataset.d, n = sel.options.length; sel.selectedIndex = (sel.selectedIndex + d + n) % n; em.animate([{ transform: `translateX(${-d * 30}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' }); sel.dispatchEvent(new Event('change', { bubbles: true })); });
      }
    });
  }
  const r0 = renderLobbySet;
  window.renderLobbySet = function () { const r = r0.apply(this, arguments); try { const b = document.getElementById('lobbyset'); if (b) dress(b); } catch (e) { console.error(e); } return r; };
})();
