// الثيمات الكاملة (ديسمبر ٢٠٢٦): «المجلس» و«مباشر» يغيّرون الصفحة الرئيسية كلها، مو بس الألوان.
// اللوحة الحقيقية (.panel: الاسم، ديسكورد، سوّ غرفة، العب الحين، الكود) تنتقل لداخل الثيم وترجع لمكانها لما تغيّر الثيم،
// عشان كل الأزرار تبقى نفسها وتشتغل. وأول مرة يطلع للاعب يختار ستايله (الأصلي / المجلس / مباشر).
(() => {
  const FULL = ['majlis', 'live'];
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const gn = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let mounted = null, tmr = 0, rooms = [], feed = [];

  const theme = () => document.documentElement.dataset.theme || 'paper';
  const join = code => { const c = $('#code'), j = $('#join'); if (c && j) { c.value = code; j.click(); } };
  const create = () => { const b = $('#create'); if (b) b.click(); };

  function unmount() {
    if (!mounted) return;
    const panel = $('#skinRoot .panel'), top = $('.home-top');
    if (panel && top) top.appendChild(panel);
    const r = $('#skinRoot'); if (r) r.remove();
    document.body.classList.remove('skin-on'); clearInterval(tmr); mounted = null;
  }

  function mount(t) {
    unmount();
    const home = $('#home'), top = $('.home-top'), panel = top && top.querySelector('.panel'); if (!home || !panel) return;
    const root = document.createElement('div'); root.id = 'skinRoot'; root.className = 'skin-' + t;
    root.innerHTML = t === 'majlis' ? majlisHTML() : liveHTML();
    home.insertBefore(root, home.firstChild);
    root.querySelector('[data-slot=panel]').appendChild(panel);
    document.body.classList.add('skin-on'); mounted = t;
    root.querySelectorAll('[data-act=create]').forEach(b => b.onclick = create);
    root.querySelectorAll('[data-act=rnd]').forEach(b => b.onclick = () => { const r = $('#rndGame'); if (r) r.click(); });
    root.querySelectorAll('[data-act=games]').forEach(b => b.onclick = () => { const g = $('#allGames'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    tick(); clearInterval(tmr); tmr = setInterval(tick, 1000); load();
  }

  // ===== المجلس: زولية سدو من فوق، وأنت جالس والأماكن الفاضية تنتظر ربعك =====
  function majlisHTML() {
    const seats = Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 4, k = i % 2 ? 1.13 : 1; return `<div class="mj-seat${i ? ' free' : ' me'}" style="--x:${(50 + Math.cos(a) * 44 * k).toFixed(1)}%;--y:${(50 + Math.sin(a) * 42 * k).toFixed(1)}%;--d:${(i * .35).toFixed(2)}s">${i ? '<button type="button" data-act="create" aria-label="افتح المجلس وادعُ ربعك">+</button><small>مكان لربعك</small>' : '<span class="mj-av" data-me-av></span><small data-me-n>أنت</small>'}</div>`; }).join('');
    return `<div class="mj-wrap">
      <div class="mj-side">
        <h1 class="mj-h">اجلس،<br>الشلة تنتظرك</h1>
        <p class="mj-p">كل غرفة مجلس. افتح مجلسك وعط ربعك الكود، أو اجلس بمجلس مفتوح.</p>
        <div data-slot="panel"></div>
      </div>
      <div class="mj-scene" aria-label="مجلسك">
        <div class="mj-rug"><div class="mj-sadu"></div>
          <div class="mj-tray"><small>اللعبة</small><b data-game>أونو</b><button type="button" class="mj-open" data-act="create">افتح المجلس</button><button type="button" class="mj-link" data-act="games">غيّر اللعبة</button></div>
        </div>${seats}
      </div>
    </div>
    <div class="mj-rooms" data-rooms hidden><h2>مجالس مفتوحة الحين</h2><div class="mj-list" data-list></div></div>`;
  }

  // ===== مباشر: أسماء الألعاب تمشي ورا، واللوحة بالنص، وتحت الغرف الشغالة وشريط الفايزين =====
  function liveHTML() {
    const names = (typeof GNAME !== 'undefined' ? Object.values(GNAME) : ['أونو', 'المافيا', 'كلمة السر']).filter(Boolean);
    const row = (arr, cls) => { const s = arr.map((n, i) => `<span class="${i % 3 === 1 ? 'f' : i % 5 === 2 ? 'a' : ''}">${E(n)}</span>`).join(''); return `<div class="lv-row ${cls}">${s}${s}</div>`; };
    const third = Math.ceil(names.length / 3);
    return `<div class="lv-mq" aria-hidden="true">${row(names.slice(0, third), 'l')}${row(names.slice(third, third * 2), 'r')}${row(names.slice(third * 2), 'l s')}</div>
    <div class="lv-center">
      <div class="lv-card"><h1 class="lv-h">جمّع ربعك<br>والسهرة علينا</h1><div data-slot="panel"></div></div>
    </div>
    <div class="lv-now"><div class="lv-head"><i class="lv-dot"></i><h2>مباشر الحين</h2><span data-online></span></div><div class="lv-grid" data-list></div></div>
    <div class="lv-ticker"><div class="lv-tk" data-tk></div></div>`;
  }

  async function load() {
    try { rooms = ((await fetch('/api/rooms').then(r => r.json())).list) || []; } catch { rooms = []; }
    try { feed = ((await fetch('/api/site').then(r => r.json())).feed) || []; } catch { feed = []; }
    draw();
  }
  const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); return m < 60 ? `قبل ${m} دقيقة` : `قبل ${Math.round(m / 60)} ساعة`; };
  function draw() {
    const root = $('#skinRoot'); if (!root) return;
    const list = root.querySelector('[data-list]');
    if (mounted === 'majlis') {
      const box = root.querySelector('[data-rooms]'); box.hidden = !rooms.length;
      list.innerHTML = rooms.map(r => `<button type="button" class="mj-room" data-code="${E(r.code)}"><span class="mj-dots">${Array.from({ length: Math.min(r.max, 12) }, (_, i) => `<i class="${i < r.n ? 'on' : ''}"></i>`).join('')}</span><b>${E(gn(r.game))}</b><small>مجلس ${E(r.host)}، ${r.n} من ${r.max}</small><em>اجلس</em></button>`).join('');
    } else if (mounted === 'live') {
      list.innerHTML = rooms.length ? rooms.slice(0, 8).map(r => `<button type="button" class="lv-room" data-code="${E(r.code)}"><span class="lv-st"><i class="lv-dot"></i>تنتظر ${Math.max(0, r.max - r.n) ? 'لاعبين' : 'تبدأ'}</span><b>${E(gn(r.game))}</b><span class="lv-bar"><i style="width:${Math.round(r.n / r.max * 100)}%"></i></span><small>غرفة ${E(r.host)}، ${r.n} من ${r.max}</small></button>`).join('')
        : '<p class="lv-empty">ما فيه غرف مفتوحة الحين. سوّ غرفة وخلها عامة، وتطلع هنا للكل.</p>';
      const lines = feed.map(f => `${f.n.join(' و')} فاز ب${gn(f.g)} ${ago(f.t)}`).concat(rooms.slice(0, 4).map(r => `غرفة ${gn(r.game)} عند ${r.host} تبي ${Math.max(1, r.max - r.n)} لاعبين`));
      const L = lines.length ? lines : ['سوّ غرفة وعط ربعك الكود', 'لفّ «ما تدري وش تلعبون؟» لو محتارين', 'العب الحين يدخلك مع ناس من السيرفر'];
      const s = L.map(x => `<span>${E(x)}</span>`).join(''); root.querySelector('[data-tk]').innerHTML = s + s;
    }
    root.querySelectorAll('[data-code]').forEach(b => b.onclick = () => join(b.dataset.code));
  }
  function tick() {
    const root = $('#skinRoot'); if (!root) return;
    const g = $('#gname'); root.querySelectorAll('[data-game]').forEach(x => { if (g) x.textContent = g.textContent; });
    const nm = ($('#name') && $('#name').value.trim()) || 'أنت', av = $('#avBtn');
    root.querySelectorAll('[data-me-n]').forEach(x => x.textContent = nm);
    root.querySelectorAll('[data-me-av]').forEach(x => { if (av) x.innerHTML = av.innerHTML; });
    const on = $('#quickN'); root.querySelectorAll('[data-online]').forEach(x => x.textContent = on ? on.textContent : '');
  }
  function sync() { const t = theme(); if (FULL.includes(t)) { if (mounted !== t) mount(t); } else unmount(); }

  // ===== أول مرة: اختار ستايلك =====
  function askStyle(n = 0) {
    if (LS.get('tarteeb-skinask')) return;
    const h = $('#home'), sp = $('#splash');
    const busy = !h || h.hidden || (sp && !sp.hidden && !sp.classList.contains('out') && getComputedStyle(sp).display !== 'none') || document.querySelector('.overlay:not([hidden])');
    if (busy) { if (n < 300) setTimeout(() => askStyle(n + 1), 1500); return; }
    LS.set('tarteeb-skinask', '1');
    const ov = document.createElement('div'); ov.className = 'overlay skinask';
    const opt = (id, t, d) => `<button type="button" class="sk-opt" data-t="${id}"><span class="sk-prev sk-${id}"><i></i><i></i><i></i></span><b>${t}</b><small>${d}</small></button>`;
    ov.innerHTML = `<div class="box sk-box"><h3>اختار ستايل الموقع</h3><p>تقدر تغيّره بأي وقت من زر الألوان فوق.</p><div class="sk-row">${opt('majlis', 'المجلس', 'كل غرفة مجلس، والشلة جالسين حول الزولية')}${opt('live', 'مباشر', 'الألعاب تمشي، وتشوف وش يلعبون الحين')}${opt('paper', 'الأصلي', 'ستايل ترتيب الورقي')}</div></div>`;
    document.body.appendChild(ov);
    ov.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { try { setTheme(b.dataset.t); } catch {} ov.remove(); });
  }

  const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();
  ready(() => {
    sync();
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    setInterval(() => { if (mounted && !document.hidden && $('#home') && !$('#home').hidden) load(); }, 20000);
    setTimeout(askStyle, 2500);
  });
})();
