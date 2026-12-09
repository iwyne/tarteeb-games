// دعوة الربع: «ادعه» من أي مكان، بطاقة الدعوة اللي تنط، شريط ربعك الأونلاين باللوبي، والرد (جاي / مشغول)
(() => {
  const api = o => fetch('/api/friends', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok }, o)) }).then(r => r.json());
  const gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || '';
  const col = s => ['#7fb2ff', '#ff9aa8', '#7fd6a4', '#ffd27f', '#c9b3ff', '#ffc3a0', '#9fe3e0'][[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % 7];
  const av = (n, a, c = '') => /^https:\/\//.test(a || '') ? `<img class="fiav${c}" src="${esc(a)}" alt="">` : `<span class="fiav${c}" style="background:${col(n)}">${esc([...String(n || '؟').trim()][0] || '؟')}</span>`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const plane = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>';
  const env = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  const ST = {}; // pid -> {s:'sent'|'yes'|'no', t}

  // ادعه: لو ما أنت بغرفة نسوي لك وحدة باللعبة المختارة، بعدين نرسل
  async function invite(pid) {
    if (!(S && S.code)) {
      const name = myName() || (store.get('tarteeb-name') || ''); if (!name) { toast('اكتب اسمك أول'); try { nameEl.focus(); } catch {} return { err: 1, quiet: 1 }; }
      toast('نسوي لك غرفة ونرسل له...');
      window.newRoomGame(typeof SEL !== 'undefined' ? SEL : 'uno');
      for (let i = 0; i < 50 && !(S && S.code); i++) await wait(150);
      if (!(S && S.code)) return { err: 'ما قدرنا نسوي غرفة، جرّب مرة ثانية' };
      await wait(250);
    }
    const r = await api({ op: 'invite', pid }).catch(() => ({ err: 'ما ضبط' }));
    if (!r.err) { ST[pid] = { s: 'sent', t: Date.now() }; paint(); }
    return r;
  }
  window.frInvite = invite;

  // الرد من صديقك
  window.finvRes = m => {
    ST[m.pid] = { s: m.ok ? 'yes' : 'no', t: Date.now() };
    toast(m.ok ? `${m.n} جاي` : `${m.n} مشغول الحين`); try { sfx(m.ok ? 'chime' : 'ding'); } catch {}
    const b = document.querySelector(`[data-fi="${CSS.escape(m.pid)}"]`); if (b) { b.textContent = m.ok ? 'جاي' : 'مشغول الحين'; b.classList.add(m.ok ? 'yes' : 'no'); }
    paint(); if (m.ok) setTimeout(() => window.frStrip && frStrip(true), 4000);
  };

  // اطلب يدخلني: لما يقبل توصلني دعوة بتذكرة وأدخل على طول
  const ASK = {};
  window.frAsk = async pid => { const r = await api({ op: 'ask', pid }).catch(() => ({ err: 'ما ضبط' })); if (!r.err) ASK[pid] = Date.now(); return r; };
  window.faskRes = m => { delete ASK[m.pid]; toast(`${m.n} مشغول الحين`); const b = document.querySelector(`[data-fa="${CSS.escape(m.pid)}"]`); if (b) { b.textContent = 'مشغول الحين'; b.classList.add('no'); } };
  function card(html, onClose) {
    let el = document.getElementById('finvCard'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'finvCard'; el.className = 'finv'; el.setAttribute('role', 'dialog'); el.innerHTML = html + '<div class="finv-bar"><i></i></div>';
    document.body.appendChild(el); try { sfx('ding'); } catch {}
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); clearTimeout(t); };
    const t = setTimeout(() => { close(); onClose && onClose(); }, 30000);
    return { el, close };
  }
  // طلب دخول من صديقك وأنت بغرفتك
  window.faskShow = m => {
    const g = gname(m.game), { el, close } = card(`<div class="finv-top">${av(m.n, m.a, ' ring')}<div class="finv-tx"><small>طلب دخول <i class="finv-env">${env}</i></small><b>${esc(m.n)} يبي يدخل غرفتك</b>
      <div class="finv-chips">${g ? `<span class="y">${esc(g)}</span>` : ''}<span class="g">من ربعك</span></div></div></div>
      <div class="finv-act"><button type="button" class="btn yellow" data-go>دخّله</button><button type="button" class="btn" data-no>مو الحين</button></div>
      <div class="finv-ft">يدخل حتى لو عليها كلمة سر · <button type="button" data-mu>اسكت طلباته ساعة</button></div>`);
    el.querySelector('[data-no]').onclick = () => { api({ op: 'askno', pid: m.pid }).catch(() => {}); close(); };
    el.querySelector('[data-mu]').onclick = () => { api({ op: 'askno', pid: m.pid, mute: true }).catch(() => {}); toast(`ما بتجيك طلبات ${m.n} لمدة ساعة`); close(); };
    el.querySelector('[data-go]').onclick = async () => { close(); const r = await invite(m.pid); toast(r.err ? r.err : `دخّلنا ${m.n}، ثواني ويوصل`); };
  };

  // بطاقة الدعوة عند صديقك (تنط من فوق، وشريط وقت 30 ثانية)
  window.finvShow = m => {
    if (S && S.code === m.code) return;
    if (ASK[m.pid] && Date.now() - ASK[m.pid] < 90e3) { // أنا اللي طلبت، ندخل على طول
      delete ASK[m.pid]; const name = myName() || (store.get('tarteeb-name') || ''); if (name) {
        api({ op: 'invans', pid: m.pid, ok: true }).catch(() => {}); toast(`${m.n} دخّلك`); try { sfx('chime'); } catch {}
        if (S && S.code) send({ t: 'leave' });
        session = {}; lastJoin = { t: 'join', name, code: m.code, itk: m.tk, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin); return;
      }
    }
    let el = document.getElementById('finvCard'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'finvCard'; el.className = 'finv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'دعوة');
    const g = gname(m.game), busy = !!(S && S.code);
    el.innerHTML = `<div class="finv-top">${av(m.n, m.a, ' ring')}<div class="finv-tx"><small>دعوة من ربعك <i class="finv-env">${env}</i></small><b>${esc(m.n)} يبيك بغرفته</b>
      <div class="finv-chips">${g ? `<span class="y">${esc(g)}</span>` : ''}<span class="${m.lobby ? 'g' : ''}" dir="${m.lobby ? 'ltr' : 'rtl'}">${m.lobby ? `${m.cnt} / ${m.max}` : 'بنص جولة'}</span></div></div></div>
      <div class="finv-act"><button type="button" class="btn red" data-go>ادخل</button><button type="button" class="btn" data-no>مو الحين</button></div>
      <div class="finv-ft">${busy ? 'بتطلع من جولتك الحالية · ' : ''}${m.lobby ? '' : 'تدخل متفرج وتقعد الجولة الجاية · '}<button type="button" data-mu>اسكت دعواته ساعة</button></div>
      <div class="finv-bar"><i></i></div>`;
    document.body.appendChild(el);
    try { sfx('ding'); } catch {}
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); clearTimeout(t); };
    const t = setTimeout(close, 30000);
    el.querySelector('[data-no]').onclick = () => { api({ op: 'invans', pid: m.pid, ok: false }).catch(() => {}); close(); };
    el.querySelector('[data-mu]').onclick = () => { api({ op: 'invans', pid: m.pid, ok: false, mute: true }).catch(() => {}); toast(`ما بتجيك دعوات ${m.n} لمدة ساعة`); close(); };
    el.querySelector('[data-go]').onclick = () => {
      const name = myName() || (store.get('tarteeb-name') || ''); if (!name) { toast('اكتب اسمك أول'); return nameEl.focus(); }
      api({ op: 'invans', pid: m.pid, ok: true }).catch(() => {}); close();
      if (S && S.code) send({ t: 'leave' });
      session = {}; lastJoin = { t: 'join', name, code: m.code, itk: m.tk, av: myAv, dev: DEV, teamTok: window.teamTok && teamTok(), dtok: DC && DC.tok }; send(lastJoin);
    };
  };

  // شريط «ربعك الأونلاين» داخل لوبي غرفتك
  let FL = null, FT = 0, busy = false, last = '';
  const where = w => !w ? '' : w.world ? 'بعالم ترتيب' : w.game ? `${w.phase === 'lobby' ? 'باللوبي' : 'يلعب'} ${gname(w.game)}` : 'بالرئيسية';
  async function load() { if (busy) return; busy = true; try { const d = await api({ op: 'list' }); if (d && d.list) { FL = d.list; FT = Date.now(); } } catch {} busy = false; paint(); }
  function paint() {
    const box = document.getElementById('frStrip'), fb = document.getElementById('frInv'); if (!box) return;
    if (!(S && S.phase === 'lobby') || !FL) { box.hidden = true; if (fb) fb.hidden = false; return; }
    const here = new Set((S.players || []).concat(S.specs || []).map(p => p.cs && p.cs.pid).filter(Boolean)); // اللي دخل خلاص ما نعرضه
    const L = FL.filter(x => x.on && x.mut && !here.has(x.pid) && !(x.w && x.w.rc === S.code));
    if (!L.length) { box.hidden = true; if (fb) fb.hidden = false; last = ''; return; }
    if (fb) fb.hidden = true;
    const now = Date.now(), row = x => { const q = ST[x.pid], st = q && now - q.t < (q.s === 'sent' ? 35e3 : 20e3) ? q.s : '';
      return `<li data-p="${esc(x.pid)}">${av(x.n, x.a)}<div class="fs-tx"><b>${esc(x.n)}</b><small>${esc(where(x.w))}</small></div>${
        st === 'sent' ? `<span class="fs-sent"><i>${plane}</i>انرسلت</span>` : st === 'yes' ? '<span class="fs-chip yes">جاي</span>' : st === 'no' ? '<span class="fs-chip no">مشغول الحين</span>' : `<button type="button" class="btn sm yellow fs-go" data-iv="${esc(x.pid)}">ادعه</button>`}</li>`; };
    const free = L.filter(x => !ST[x.pid] || now - ST[x.pid].t > 35e3);
    const html = `<div class="fs-hd"><b>ربعك الأونلاين</b><span dir="ltr">${L.length}</span><button type="button" class="fs-more">كل ربعي</button></div><ul>${L.slice(0, 6).map(row).join('')}</ul>${free.length > 1 ? '<button type="button" class="btn sm fs-all">ادعهم كلهم</button>' : ''}`;
    if (html === last && !box.hidden) return; last = html;
    box.innerHTML = html; box.hidden = false;
    box.querySelector('.fs-more').onclick = () => openFriends();
    box.querySelectorAll('[data-iv]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await invite(b.dataset.iv); if (r.err) { if (!r.quiet) toast(r.err); b.disabled = false; } });
    const all = box.querySelector('.fs-all'); if (all) all.onclick = async () => { all.disabled = true; let n = 0; for (const x of free.slice(0, 10)) { const r = await invite(x.pid); if (!r.err) n++; } toast(n ? `انرسلت ${n} دعوات` : 'ما انرسلت ولا دعوة، جرّب بعد شوي'); };
  }
  window.frStrip = force => { if (!(S && S.phase === 'lobby')) return paint(); if (force || Date.now() - FT > 12e3) load(); else paint(); };
  setInterval(() => { if (S && S.phase === 'lobby' && !document.hidden) window.frStrip(); else paint(); }, 5000);
})();
