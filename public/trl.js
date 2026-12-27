// تريلر الموسم الثاني: يشتغل بعد ما يخلص الهاك، وينعاد من صفحة الموسم. طولي للجوال وعرضي للشاشات (public/vid/s2-film*.mp4)
// كل واحد له نسختين: 1080 للكل، و-lo (720) للنت الضعيف. لو علّق 1080 ينزل لـ720 من نفس الثانية. التريلر القديم باقي باسم s2-trailer*.mp4
(() => {
  let V = null, BOX = null, O = null, T1 = 0;
  const tall = () => innerHeight > innerWidth, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CSS = `#trOv{position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;font:700 17px/1.4 Tajawal,sans-serif;touch-action:none;overscroll-behavior:contain;animation:trIn .5s}#trOv.bye{opacity:0;transition:opacity .6s}@keyframes trIn{from{opacity:0}}
#trOv video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .5s}#trOv.on video{opacity:1}
#trOv button{font:inherit;color:#fff;cursor:pointer;border:0;border-radius:99px;min-height:44px;padding:0 18px;background:#0009}#trOv button:focus-visible{outline:3px solid #f2cf7a;outline-offset:2px}
#trOv .tb{position:absolute;inset:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) auto max(12px,env(safe-area-inset-left));display:flex;justify-content:space-between;transition:opacity .5s}#trOv.idle .tb{opacity:.45}
#trOv .go{position:absolute;inset:auto auto 14% 50%;transform:translateX(50%);background:#f2cf7a;color:#1a1408;font-size:20px;min-height:56px;padding:0 30px;white-space:nowrap}[dir=rtl] #trOv .go{inset:auto 50% 14% auto}
#trOv .ld{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;margin:0;font:400 44px/1.2 Lalezar,Tajawal,sans-serif}#trOv .ld i{width:160px;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,#f2cf7a,transparent) 0/60% 100% no-repeat #ffffff2b;animation:trLd 1.3s ease-in-out infinite}@keyframes trLd{from{background-position:-160% 0}to{background-position:260% 0}}
#trOv .br{position:absolute;inset:auto 0 0;height:3px;background:#ffffff26}#trOv .br i{display:block;height:100%;background:#f2cf7a;transform:scaleX(0);transform-origin:left}#trOv [hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){#trOv,#trOv .ld i{animation:none}}`;
  const slow = () => { const c = navigator.connection; return !!c && (c.saveData || /2g|3g/.test(c.effectiveType || '')); }; // downlink تقديره غلط أول ما يفتح، والتعليق يمسكه تحت
  const src = (up, lo) => 'vid/s2-film' + (up ? '-v' : '') + (lo ? '-lo' : '') + '.mp4';
  const make = () => { const v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v._up = tall(); v._lo = slow(); v.src = src(v._up, v._lo); return v; };
  // ينزل للنسخة الخفيفة ويكمل من نفس المكان
  const drop = (v, go) => { if (v._lo) return false; v._lo = v._sw = 1; const t = v.currentTime || 0, m = v.muted, vol = v.volume; v.src = src(v._up, 1); v.muted = m; v.volume = vol; if (t > .3) v.addEventListener('loadedmetadata', () => { try { v.currentTime = t; } catch {} }, { once: true }); if (go) v.play().catch(() => {}); return true; };
  window.trlWarm = () => { if (!V) { V = make(); V.load(); } }; // ينزل على نهاية القصة، فيشتغل على طول
  function shut() { if (!BOX) return; const b = BOX, v = V, f = O.back; BOX = V = O = null; clearTimeout(T1); removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', vis); window.NWAT = Date.now() + 15e3;
    b.classList.add('bye'); try { v.pause(); } catch {} setTimeout(() => { b.remove(); v.removeAttribute('src'); v.load(); }, 600); if (f) f(); }
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } };
  const vis = () => { if (!V || !BOX || !BOX.classList.contains('on')) return; if (document.hidden) V.pause(); else V.play().catch(() => {}); };
  // o.mute: يبدأ بدون صوت. o.back: وش يصير بعده (خلص، أو تخطاه، أو ما تحمّل)
  window.trlOpen = o => {
    if (BOX) return; O = o || {}; trlWarm(); window.NWAT = Date.now() + 9e7; const v = V;
    if (!document.getElementById('trCss')) { const s = document.createElement('style'); s.id = 'trCss'; s.textContent = CSS; document.head.append(s); }
    const b = BOX = document.createElement('div'); b.id = 'trOv'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'تريلر الموسم الثاني');
    b.innerHTML = '<p class="ld"><span>الموسم الثاني</span><i></i></p><div class="tb"><button type="button" class="sk">تخطَّ</button><button type="button" class="mu"></button></div><button type="button" class="go" hidden>شغّل التريلر</button><div class="br"><i></i></div>'; b.prepend(v); document.body.append(b);
    const q = s => b.querySelector(s), mu = () => { q('.mu').textContent = v.muted ? 'شغّل الصوت' : 'اكتم الصوت'; }, wake = () => { b.classList.remove('idle'); clearTimeout(T1); T1 = setTimeout(() => b.classList.add('idle'), 2600); };
    let vol = 1; try { const n = parseFloat(localStorage.getItem('tarteeb-vol')); if (n >= 0 && n <= 1) vol = n; } catch {} v.volume = vol; v.muted = !!O.mute || !vol;
    const ask = () => { q('.ld').hidden = false; q('.ld i').hidden = true; q('.go').hidden = false; q('.go').focus(); }, late = setTimeout(() => { if (BOX === b && !b.classList.contains('on') && q('.go').hidden) shut(); }, 2e4), soon = setTimeout(() => { if (BOX === b && !b.classList.contains('on') && q('.go').hidden) drop(v, 1); }, 7e3); // نت ضعيف: ننزّل الجودة، ولو ما فاد ما نعلّقه
    let stall = 0, hang = 0;
    const run = () => { q('.go').hidden = true; q('.ld i').hidden = false; q('.ld').hidden = false; v.play().then(mu).catch(e => { if (BOX !== b) return; if (e.name === 'NotAllowedError') ask(); else if (e.name !== 'AbortError' && !v._sw && !drop(v, 1)) shut(); }); };
    v.onplaying = () => { clearTimeout(late); clearTimeout(soon); clearTimeout(hang); b.classList.add('on'); q('.ld').hidden = true; wake(); }; v.onwaiting = () => { if (BOX !== b) return; q('.ld').hidden = false; if (!b.classList.contains('on') || v.seeking) return; clearTimeout(hang); if (++stall > 2) drop(v, 1); else hang = setTimeout(() => { if (BOX === b && v.readyState < 3) drop(v, 1); }, 3500); }; v.oncanplay = () => { if (b.classList.contains('on')) q('.ld').hidden = true; }; v.onended = shut; v.onerror = () => { if (BOX !== b || drop(v, 1)) return; clearTimeout(late); shut(); }; v.onvolumechange = mu;
    v.ontimeupdate = () => { if (v.duration) q('.br i').style.transform = `scaleX(${v.currentTime / v.duration})`; };
    q('.sk').onclick = shut; q('.go').onclick = run; q('.mu').onclick = () => { v.muted = !v.muted; if (!v.muted && !v.volume) v.volume = 1; }; b.onpointerdown = b.onpointermove = wake; addEventListener('keydown', key, true); document.addEventListener('visibilitychange', vis);
    mu(); wake(); if (v.error) { v.src = v.src; } if (calm()) ask(); else run();
  };
  window.trlClose = () => { if (O) O.back = null; shut(); };
})();
