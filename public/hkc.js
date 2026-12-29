// حدث الموسم: يصوّر الصفحة المفتوحة ويشغّل القصة فوقها بإطار لحاله (public/hk). الموقع الحقيقي تحته ما يتغير.
(() => {
  let F = null, ID = '', AC = null;
  const KEEP = new Set(['toast', 'chatbox', 'msgs', 'quick']);
  function clone() {
    const c = document.body.cloneNode(true), a = [...document.body.querySelectorAll('*')], b = [...c.querySelectorAll('*')], kill = [];
    a.forEach((e, i) => {
      const n = b[i], g = e.tagName;
      if (/^(SCRIPT|IFRAME|NOSCRIPT|TEMPLATE|VIDEO|AUDIO|LINK)$/.test(g) || e.id === 'stf') return kill.push(n);
      if (g === 'CANVAS') { const im = document.createElement('img'); im.className = e.className; im.style.cssText = e.style.cssText; const r = e.getBoundingClientRect(); im.style.width = r.width + 'px'; im.style.height = r.height + 'px'; im.alt = ''; try { im.src = e.toDataURL('image/webp', .7); } catch {} n.replaceWith(im); return; }
      if (g === 'INPUT' || g === 'TEXTAREA') { if (e.type === 'password') n.value = ''; else n.setAttribute('value', e.value); }
      if (e.closest('#toast,#chatbox') || (e.closest('svg') && g !== 'svg')) return;
      if (!KEEP.has(e.id) && getComputedStyle(e).display === 'none') kill.push(n);
    });
    kill.forEach(n => n.remove());
    c.querySelectorAll('*').forEach(n => { for (const t of [...n.attributes]) if (/^on/i.test(t.name)) n.removeAttribute(t.name); if (n.tagName === 'A') n.removeAttribute('href'); if (n.tagName === 'FORM') n.removeAttribute('action'); });
    return c;
  }
  const css = () => [...document.querySelectorAll('link[rel=stylesheet],style')].map(e => e.tagName === 'LINK' ? { h: e.href } : { t: e.textContent });
  function close() { if (F) F.remove(); F = null; window.__hk = null; if (AC) { try { AC.close(); } catch {} AC = null; } document.documentElement.style.overflow = ''; }
  function start(id, trial) {
    if (F) return; if (!trial && store.get('tarteeb-hk') === id) return;
    if (window.trlClose) trlClose(); const lt = loadGame('_tr'); if (lt) lt.catch(() => {});
    ID = id; let at = 0; try { const o = JSON.parse(sessionStorage.getItem('hk') || '{}'); if (!trial && o.id === id) at = o.at | 0; } catch {}
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    const inp = document.getElementById('name'), meP = S && (S.players || []).concat(S.specs || []).find(p => p.id === S.me);
    window.__hk = {
      trial: !!trial, at, ac: AC, mute: !(window.sfx && sfx.on ? sfx.on() : true), clone, css, cls: document.body.className, html: [...document.documentElement.attributes].map(a => [a.name, a.value]), y: scrollY,
      you: (meP && meP.name) || (typeof DC !== 'undefined' && DC && DC.n) || (inp && inp.value.trim()) || 'لاعب', fr: S ? S.players.filter(p => p.id !== S.me && !p.bot).map(p => p.name).slice(0, 5) : [], code: S ? S.code : '',
      stage(i) { if (i > 8 && window.trlWarm) trlWarm(); if (!trial) try { sessionStorage.setItem('hk', JSON.stringify({ id, at: i })); } catch {} },
      ready() { if (F) F.style.visibility = 'visible'; document.documentElement.style.overflow = 'hidden'; if (!trial) send({ t: 'hk', k: 'in', id }); },
      title: document.title, setTitle(t) { document.title = t; },
      done(mute) { // خلصت القصة: تريلر الموسم الثاني، وبعده الباس
        const t = window.__hk && window.__hk.title, tr = !!window.trlOpen, room = () => typeof S !== 'undefined' && S && S.code;
        const end = () => {
          if (!trial && tr) send({ t: 'hk', k: 'rdy', id });
          toast(trial ? 'انتهى التجريبي' : room() ? 'كل شي رجع مثل ما كان. باس الغوص انفتح، تلقاه بملفك' : 'كل شي رجع مثل ما كان');
          if (trial) { if (!room()) { window.NWAT = Date.now() + 15e3; setTimeout(() => loadGame('_dv').then(() => diveOpen({ try: 1 })).catch(() => {}), 500); } }
          else if (window.s2Intro) s2Intro(); // الثيم الجديد ثم الباس، ولو بغرفة ينتظر لين يطلع
        };
        if (!trial) { store.set('tarteeb-hk', id); send({ t: 'hk', k: 'fin', id, w: tr ? 1 : 0 }); }
        if (tr) trlOpen({ mute, back: end }); close(); if (t) document.title = t; if (!tr) end(); // التشغيل لازم داخل الضغطة نفسها عشان يطلع الصوت بالآيفون
      }
    };
    F = document.createElement('iframe'); F.src = 'hk/index.html'; F.title = 'ترتيب'; F.allow = 'autoplay'; F.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;visibility:hidden;background:#000'; document.body.appendChild(F);
    setTimeout(() => { if (F && F.style.visibility === 'hidden') close(); }, 20000); // ما تحمّل: نتركه يلعب عادي
  }
  window.hkNet = m => { if (m.k === 'go') start(m.id); else if (m.k === 'end' && F && m.id === ID && F.contentWindow.hkEnd) F.contentWindow.hkEnd(); };
  window.hkTrial = () => start('trial', 1);
})();
