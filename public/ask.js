// ===== ورشة الأسئلة: اللاعب يكتب سؤال، وعلي يوافق عليه (السيرفر: ask.js) =====
(() => {
  const post = o => fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: DC && DC.tok, teamTok: window.teamTok ? teamTok() : null }, o)) }).then(r => r.json()).catch(() => ({ err: 'انقطع الاتصال' }));
  const E = s => esc(s == null ? '' : s), T = t => toast(t);
  const K = {
    surv: { t: 'استبيان', g: 'العائلة الترتيب وجوابك الترتيب', q: 'شي تلقاه بكل بيت سعودي', qh: 'السؤال', f: ['الأشهر', 'الثاني', 'الثالث', 'الرابع', 'الخامس (اختياري)', 'السادس (اختياري)'] },
    fib: { t: 'صدّقني', g: 'لعبة صدّقني', q: 'أول اسم لمدينة ____ كان يثرب', qh: 'معلومة حقيقية، وحط ____ مكان الجواب', f: ['الجواب الصح', 'كذبة تقنع', 'كذبة ثانية'] },
    elim: { t: 'اختيارات', g: 'مسابقة الإقصاء', q: 'كم عدد أركان الإسلام؟', qh: 'السؤال', f: ['الجواب الصح', 'غلط', 'غلط', 'غلط'] }
  };
  let V = null, TAB = 'new', KD = 'surv', DR = {};
  const form = (k, x, id) => `<div class="akf" data-id="${id || ''}"><label>${K[k].qh}<input data-f="q" maxlength="110" placeholder="${E(K[k].q)}" value="${E(x.q)}"></label><div class="akg">${K[k].f.map((l, i) => `<label>${l}<input data-f="${i}" maxlength="40" value="${E((x.a || [])[i])}"></label>`).join('')}</div>${k === 'elim' ? `<label>الصعوبة<select data-f="d">${[[1, 'سهل'], [2, 'وسط'], [3, 'صعب']].map(([v, t]) => `<option value="${v}"${(+x.d || 2) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>`;
  const read = (el, k) => ({ kind: k, q: el.querySelector('[data-f=q]').value, a: K[k].f.map((_, i) => el.querySelector(`[data-f="${i}"]`).value), d: (el.querySelector('[data-f=d]') || {}).value });
  function draw() {
    const tabs = [['new', 'اكتب سؤال'], ['mine', `أسئلتي (${V.mine.length})`], ...(V.boss ? [['queue', `المراجعة (${V.queue.length})`], ['live', `المقبولة (${V.total})`]] : [])];
    const st = { wait: ['ينتظر المراجعة', 'w'], ok: ['صار باللعبة', 'o'], no: ['انرفض', 'n'] };
    let h = '';
    if (TAB === 'new') h = V.can ? `<div class="akk">${Object.keys(K).map(k => `<button type="button" data-k="${k}" class="${k === KD ? 'on' : ''}"><b>${K[k].t}</b><small>${K[k].g}</small></button>`).join('')}</div>${form(KD, DR[KD] || {})}<button type="button" class="aks" data-go="add">أرسل السؤال</button><p class="memut">إذا انقبل: يدخل اللعبة واسمك معه، وتاخذ ${V.reward} رصيد.</p>` : '<div class="meempty"><b>العب 3 جولات أول</b><p>بعدها تقدر تكتب أسئلة وتدخل الألعاب باسمك.</p></div>';
    else if (TAB === 'mine') h = V.mine.length ? V.mine.map(x => `<div class="akq"><span class="akt ${st[x.st][1]}">${st[x.st][0]}</span><b>${E(x.q)}</b><small>${x.a.map(E).join('، ')}</small>${x.why ? `<small>السبب: ${E(x.why)}</small>` : ''}${x.st === 'wait' ? `<button type="button" data-del="${x.id}">اسحبه</button>` : ''}</div>`).join('') : '<div class="meempty"><b>ما كتبت أسئلة للحين</b></div>';
    else if (TAB === 'queue') h = V.queue.length ? V.queue.map(x => `<div class="akq rv" data-k="${x.k}"><div class="akh"><span class="akt w">${K[x.k].t}</span><small>من ${E(x.n)}</small></div>${form(x.k, x, x.id)}<div class="akb"><button type="button" class="y" data-ok="${x.id}">اقبله</button><button type="button" class="n" data-no="${x.id}">ارفضه</button></div></div>`).join('') : '<div class="meempty"><b>ما فيه أسئلة تنتظرك</b></div>';
    else h = V.live.length ? V.live.map(x => `<div class="akq"><div class="akh"><span class="akt o">${K[x.k].t}</span><small>من ${E(x.n)}</small></div><b>${E(x.q)}</b><small>${x.a.map(E).join('، ')}</small><button type="button" data-off="${x.id}">شيله من اللعبة</button></div>`).join('') : '<div class="meempty"><b>ما فيه أسئلة مقبولة للحين</b></div>';
    meOv(`<div class="ak"><h2>ورشة الأسئلة</h2><div class="aktabs">${tabs.map(([k, t]) => `<button type="button" data-t="${k}" class="${k === TAB ? 'on' : ''}">${t}</button>`).join('')}</div>${h}</div>`, 'mewide');
    const R = document.getElementById('meOv'), on = (s, f) => R.querySelectorAll(s).forEach(b => b.onclick = () => f(b)), keep = () => { const f = R.querySelector('.akf'); if (f && TAB === 'new') DR[KD] = read(f, KD); };
    on('[data-t]', b => { keep(); TAB = b.dataset.t; draw(); }); on('.akk [data-k]', b => { keep(); KD = b.dataset.k; draw(); });
    const act = async (o, ok) => { const r = await post(o); if (r.err) return T(r.err); T(ok); await load(); };
    on('[data-go]', async b => { b.disabled = true; const o = read(R.querySelector('.akf'), KD), r = await post({ op: 'add', ...o }); b.disabled = false; if (r.err) return T(r.err); DR[KD] = {}; TAB = 'mine'; T('وصل سؤالك، ينتظر المراجعة'); load(); });
    on('[data-del]', b => act({ op: 'del', id: +b.dataset.del }, 'انسحب')); on('[data-off]', b => act({ op: 'off', id: +b.dataset.off }, 'انشال من اللعبة'));
    on('[data-ok]', b => { const q = b.closest('.akq'); act({ op: 'ok', id: +b.dataset.ok, ...read(q.querySelector('.akf'), q.dataset.k) }, 'صار باللعبة'); });
    on('[data-no]', b => act({ op: 'no', id: +b.dataset.no }, 'انرفض'));
  }
  async function load() { V = await post({ op: 'view' }); if (V.err) return T(V.err); if (!V.boss && (TAB === 'queue' || TAB === 'live')) TAB = 'new'; draw(); }
  window.askOpen = t => { TAB = t || 'new'; meLoading(); load(); };
})();
