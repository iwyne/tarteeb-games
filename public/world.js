// ================= عالم ترتيب | ساحة ثري دي + بيت لكل لاعب =================
// موديول ES ينحمّل بس لما تضغط «عالم ترتيب» (openWorld بـ app.js). الشخصيات من haunt-chars.js، والسيرفر world.js (رسائل w*).
import * as T from './vendor/three.module.min.js';
import * as AV from './wavatar.js';
import { buildCity, CITY_H, GATE, SHOPS } from './wcity.js';
import * as MGC from './wgames.js';
import * as PL from './wplay.js';
let HCm = null; const HC = () => HCm || (HCm = import('./haunt-chars.js'));

const W = { ren: null, scene: null, cam: null, clock: new T.Clock(), raf: 0, open: false, me: null, P: new Map(), meta: null, zone: '', home: null, deco: 'none',
  keys: {}, stick: { x: 0, y: 0, on: false }, yaw: Math.PI, pitch: .42, dist: 7, colliders: [], portals: [], furnObjs: new Map(), edit: null, sendT: 0, lastSent: '', ui: null, glbCache: {}, fireLights: [], waters: [], mob: matchMedia('(pointer:coarse)').matches };
const PORTALS = ['uno', 'ludo', 'baloot', 'jackaroo', 'chess', 'outside', 'sus', 'bomb', 'rxg', 'hive', 'feud', 'flags', 'haunt', 'art'];
const N = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const ES = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
const post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: (typeof DC !== 'undefined' && DC && DC.tok) || null }, o)) }).then(r => r.json());
const lam = c => new T.MeshLambertMaterial({ color: c });
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// ---------- الواجهة ----------
const CSS = `
#wOv{position:fixed;inset:0;z-index:95;background:#0d0b09;color:#16130f;font-family:Tajawal,sans-serif;font-weight:700;touch-action:none;user-select:none;-webkit-user-select:none}
#wOv canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#wOv .wtop{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;pointer-events:none}
#wOv .wtop>*{pointer-events:auto}
#wOv .wb{border:3px solid #16130f;border-radius:12px;background:#fffaf0;color:#16130f;padding:7px 12px;font:400 1.05rem Lalezar,Tajawal,sans-serif;box-shadow:3px 3px 0 #16130f;cursor:pointer;white-space:nowrap}
#wOv .wb.y{background:#ffc928}#wOv .wb.r{background:#ff5a52;color:#fff}#wOv .wb:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #16130f}
#wOv .wzone{background:#16130f;color:#ffc928;border:3px solid #ffc928;border-radius:12px;padding:5px 12px;font:400 1.1rem Lalezar,Tajawal,sans-serif}
#wOv .wsp{flex:1}
#wOv .wtags{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#wOv .wtag{position:absolute;transform:translate(-50%,-100%);display:grid;justify-items:center;gap:3px;white-space:nowrap}
#wOv .wtag b{background:#16130fcc;color:#fff;border-radius:8px;padding:1px 8px;font-size:.82rem}
#wOv .wtag b.me{background:#ffc928;color:#16130f}
#wOv .wtag i.rkdot{display:inline-block;width:.75em;height:.85em;margin-inline-end:4px;vertical-align:-1px;border:2px solid #fff;border-radius:2px 2px 50% 50%}
#wOv .wtag small{background:#16130f;color:#ffc928;border-radius:6px;padding:0 6px;font-size:.68rem}
#wOv .wtag.tm b{color:#fff;border:1.5px solid transparent;background:linear-gradient(#14111fe6,#14111fe6) padding-box,conic-gradient(from var(--tma),#ff3d8b,#7b5cff,#22d3ee,#3ef0a6,#ff3d8b) border-box;animation:tmspin 3.5s linear infinite;box-shadow:0 0 10px #7b5cff88}
#wOv .wtag.tm b.me{color:#fff}
#wOv .wtag small.tmt{background:#14111f;color:#a98bff;border:1px solid #7b5cff88}
#wOv .wbub{background:#fff;border:2.5px solid #16130f;border-radius:14px;padding:4px 10px;max-width:220px;white-space:normal;text-align:center;font-size:.9rem;box-shadow:2px 2px 0 #16130f;animation:wpop .25s}
@keyframes wpop{from{transform:scale(.6);opacity:0}}
#wOv .wbot{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;width:min(560px,calc(100% - 24px))}
#wOv .wbot input{flex:1;min-width:0;border:3px solid #16130f;border-radius:12px;padding:9px 12px;font:700 15px Tajawal;background:#fffaf0}
#wOv .wemo{position:absolute;bottom:66px;left:50%;transform:translateX(-50%);display:flex;gap:6px}
#wOv .wstick{position:absolute;left:18px;bottom:76px;width:120px;height:120px;border-radius:50%;background:#fff3;border:3px solid #fff8;display:none}
#wOv .wstick i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#fffaf0;border:3px solid #16130f}
#wOv.mob .wstick{display:block}
#wOv .wrun{position:absolute;right:18px;bottom:96px;display:none}#wOv.mob .wrun{display:block}
#wOv .wpanel{position:absolute;top:64px;right:10px;bottom:70px;width:min(340px,calc(100% - 20px));background:#fffaf0;border:3px solid #16130f;border-radius:16px;box-shadow:5px 5px 0 #16130f;padding:12px;overflow:auto;display:none}
#wOv .wpanel.on{display:block}
#wOv .wpanel h3{margin:0 0 8px;font:400 1.5rem Lalezar,Tajawal,sans-serif}
#wOv .wrow{margin:8px 0}#wOv .wrow>span{display:block;font-size:.85rem;margin-bottom:4px}
#wOv .wopts{display:flex;flex-wrap:wrap;gap:5px}
#wOv .wopts button{border:2.5px solid #16130f;border-radius:10px;background:#fff;padding:4px 9px;font:700 .85rem Tajawal;cursor:pointer;min-width:30px;min-height:30px}
#wOv .wopts button.on{background:#16130f;color:#ffc928}
#wOv .wopts button.lock{opacity:.45;cursor:not-allowed}
#wOv .wopts button.sw{width:30px;padding:0}
#wOv .wfurn{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#wOv .wfurn button{border:2.5px solid #16130f;border-radius:10px;background:#fff;padding:6px 4px;font:700 .78rem Tajawal;cursor:pointer;display:grid;gap:2px}
#wOv .wfurn button.on{background:#ffc928}#wOv .wfurn button small{font-size:.7rem;opacity:.75}#wOv .wfurn button.buy{background:#f1ece2}
#wOv .wprompt{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:#fffaf0;border:3px solid #16130f;border-radius:16px;box-shadow:5px 5px 0 #16130f;padding:12px 16px;text-align:center;display:none}
#wOv .wprompt.on{display:block}#wOv .wprompt b{display:block;font:400 1.4rem Lalezar,Tajawal,sans-serif;margin-bottom:8px}
#wOv .wload{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:#ffc928;background:#0d0b09;font:400 2rem Lalezar,Tajawal,sans-serif}
#wOv .wload small{font:700 .95rem Tajawal;color:#f2ead8}
#wOv .whud{position:absolute;top:58px;left:50%;transform:translateX(-50%);background:#fffaf0;border:3px solid #16130f;border-radius:16px;box-shadow:4px 4px 0 #16130f;padding:8px 14px;text-align:center;display:none;gap:4px;min-width:200px;max-width:calc(100% - 20px)}
#wOv .whud.on{display:grid}#wOv .whud b{font:400 1.25rem Lalezar,Tajawal,sans-serif}#wOv .whud small{opacity:.75}#wOv .whud .wev{opacity:1;color:#f0c65a;font-weight:800}#wOv .wevb{background:linear-gradient(135deg,#3a2a12,#5a3a12);border:1px solid #f0c65a88;border-radius:12px;padding:9px 11px;margin:0 0 10px;color:#f2ead8;font-size:.9rem}#wOv .wevb b{color:#f0c65a;display:block;font-size:1rem}#wOv .wgl button.ev{border-color:#f0c65a;box-shadow:0 0 0 1px #f0c65a inset}#wOv .whud i{font-style:normal}
#wOv .whud .wbig{font:400 2.6rem Lalezar,Tajawal,sans-serif;line-height:1}#wOv .whud ol{margin:2px 0 0;padding:0 18px 0 0;text-align:right}#wOv .whud li.w{color:#c08a00}
#wOv .wblind{position:absolute;inset:0;background:#0d0b09;display:none;place-content:center;color:#ffc928;font:400 2rem Lalezar,Tajawal,sans-serif;text-align:center;pointer-events:none}#wOv .wblind.on{display:grid}
#wOv .wact{position:absolute;right:18px;bottom:150px;display:flex;flex-direction:column;gap:8px;z-index:1}#wOv .wpanel{z-index:6}#wOv .wpanel input[type=checkbox]{width:auto;flex:none;margin:0}#wOv:not(.mob) .wact #wJump{display:none}
#wOv .wact .wb{min-width:64px;padding:12px 10px}
#wOv .wgl{display:grid;gap:8px}#wOv .wgl button{display:flex;justify-content:space-between;align-items:center;border:3px solid #16130f;border-radius:12px;background:#fff;padding:10px 12px;font:700 1rem Tajawal;cursor:pointer;box-shadow:3px 3px 0 #16130f}#wOv .wgl button small{opacity:.7}
#wOv .wedit{position:absolute;bottom:70px;left:50%;transform:translateX(-50%);display:none;gap:6px}#wOv .wedit.on{display:flex}
@media (max-width:600px){#wOv .whud{top:104px;padding:6px 10px;min-width:170px}#wOv .whud .wbig{font-size:2rem}#wOv .wb{padding:5px 9px;font-size:.92rem}#wOv .wpanel{top:auto;bottom:10px;height:52%;right:10px;left:10px;width:auto}}
#wOv.photo>*:not(canvas):not(.wphoto):not(.wtags):not(.wpanel){display:none!important}#wOv.photo.notag .wtags{display:none}
#wOv .wphoto{display:none;position:absolute;left:50%;bottom:14px;transform:translateX(-50%);gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;background:#0f1a14d9;border:1px solid #c9a24a66;border-radius:14px;padding:8px 10px;pointer-events:auto;max-width:96vw}#wOv.photo .wphoto{display:flex}#wOv .wphoto label{display:flex;gap:6px;align-items:center;color:#f2ead8;font:700 .9rem Tajawal}#wOv .wphoto input{width:110px}
#wOv .wshot img{width:100%;border-radius:10px;border:1px solid #c9a24a55;display:block;margin:8px 0}
`;
function ui() {
  if (W.ui) return W.ui;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const o = document.createElement('div'); o.id = 'wOv'; o.className = W.mob ? 'mob' : '';
  o.innerHTML = `<div class="wtags" id="wTags"></div>
    <div class="wtop"><button class="wb r" id="wExit">طلوع</button><span class="wzone" id="wZone">الساحة</span><span class="wsp"></span>
      <button class="wb" id="wPlaza" hidden>الساحة</button><button class="wb" id="wCityB">المدينة</button><button class="wb y" id="wGamesB">ألعاب</button><button class="wb" id="wSetB" title="الإعدادات">⚙</button><button class="wb" id="wHomeB">بيتي</button><button class="wb" id="wHomes">البيوت</button><button class="wb y" id="wLookB">شخصيتي</button><button class="wb" id="wPhotoB" title="وضع التصوير">صوّر</button><button class="wb" id="wLike" hidden>♥ ٠</button><button class="wb y" id="wEditB" hidden>زيّن</button></div>
    <div class="wemo"><button class="wb" data-emo="4">رقصة</button><button class="wb" data-emo="5">تحية</button><button class="wb" data-emo="6">قعدة</button></div>
    <form class="wbot" id="wSay"><input id="wSayIn" maxlength="80" placeholder="قل شي…" autocomplete="off"><button class="wb y">قول</button></form>
    <div class="wstick" id="wStick"><i></i></div><button class="wb wrun" id="wRun">ركض</button>
    <div class="wpanel" id="wPanel"></div><div class="wprompt" id="wPrompt"></div><div class="whud" id="wHud"></div><div class="wblind" id="wBlind">غمّض عيونك…<small style="font:700 1rem Tajawal;color:#f2ead8">الباقين يتخبّون</small></div>
    <div class="wact"><button class="wb y" id="wKick" hidden>شوت</button><button class="wb" id="wJump">نط</button></div>
    <div class="wedit" id="wEdit"><button class="wb" id="wRot">لف</button><button class="wb r" id="wDel">شيل</button><button class="wb y" id="wDone">تم</button></div>
    <div class="wphoto" id="wPhoto"><button class="wb" data-pose="0">وقوف</button><button class="wb" data-pose="5">تحية</button><button class="wb" data-pose="4">رقصة</button><button class="wb" data-pose="6">قعدة</button><button class="wb" id="wPNames">الأسماء: تطلع</button><label>قرّب<input type="range" id="wPZoom" min="3" max="30" step=".5"></label><button class="wb y" id="wSnap">التقط</button><button class="wb r" id="wPExit">خلاص</button></div>
    <div class="wload" id="wLoad">عالم ترتيب<small>نجهّز العالم…</small></div>`;
  document.body.appendChild(o); W.ui = o;
  const $ = id => o.querySelector('#' + id);
  $('wExit').onclick = close;
  $('wPlaza').onclick = () => go('plaza');
  $('wCityB').onclick = () => go('city');
  $('wGamesB').onclick = gamesPanel;
  $('wSetB').onclick = qPanel;
  $('wKick').onclick = () => send({ t: 'wgm', op: 'kick' });
  const jb = $('wJump'); jb.addEventListener('touchstart', e => { e.preventDefault(); W.jumpReq = true; }, { passive: false }); jb.onclick = () => { W.jumpReq = true; };
  $('wHomeB').onclick = () => { if (!W.pid) return toast('العب جولة وحدة أول عشان يصير لك بيت'); go('h:' + W.pid); };
  $('wHomes').onclick = homesPanel;
  $('wLookB').onclick = lookPanel;
  photoUI($);
  $('wLike').onclick = () => send({ t: 'wlike' });
  $('wEditB').onclick = () => furnPanel();
  $('wSay').onsubmit = e => { e.preventDefault(); const i = $('wSayIn'), v = i.value.trim(); if (v) send({ t: 'wsay', x: v }); i.value = ''; i.blur(); };
  o.querySelectorAll('[data-emo]').forEach(b => b.onclick = () => { W.emote = +b.dataset.emo; W.emoteT = performance.now() + (W.emote === 6 ? 60000 : 4500); });
  // عصا الجوال
  const sk = $('wStick'), kn = sk.querySelector('i');
  const stk = e => { const r = sk.getBoundingClientRect(), t = [...e.touches].find(t => t.identifier === W.stick.id); if (!t) return; let x = (t.clientX - r.left - r.width / 2) / (r.width / 2), y = (t.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } W.stick.x = x; W.stick.y = y; kn.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  sk.addEventListener('touchstart', e => { e.preventDefault(); W.stick.on = true; W.stick.id = e.changedTouches[0].identifier; stk(e); }, { passive: false });
  sk.addEventListener('touchmove', e => { e.preventDefault(); stk(e); }, { passive: false });
  const end = e => { if ([...e.changedTouches].some(t => t.identifier === W.stick.id)) { W.stick.on = false; W.stick.x = W.stick.y = 0; kn.style.transform = ''; } };
  sk.addEventListener('touchend', end); sk.addEventListener('touchcancel', end);
  const rn = $('wRun'); rn.addEventListener('touchstart', e => { e.preventDefault(); W.run = !W.run; rn.classList.toggle('y', W.run); }, { passive: false });
  $('wRot').onclick = () => { if (W.edit && W.edit.ghost) { W.edit.r = (W.edit.r || 0) + Math.PI / 4; W.edit.ghost.rotation.y = W.edit.r; } else if (W.edit && W.edit.sel) { const it = W.home.items.find(q => q.i === W.edit.sel); if (it) send({ t: 'whome', op: 'mv', i: it.i, x: it.x, z: it.z, r: (it.r || 0) + Math.PI / 4 }); } };
  $('wDel').onclick = () => { if (W.edit && W.edit.sel) { send({ t: 'whome', op: 'del', i: W.edit.sel }); W.edit.sel = null; } else stopPlace(); };
  $('wDone').onclick = () => { stopPlace(); W.edit = null; $('wEdit').classList.remove('on'); panel(null); };
  return o;
}
const $w = id => W.ui.querySelector('#' + id);
function panel(html) { const p = $w('wPanel'); if (!html) { p.classList.remove('on'); p.innerHTML = ''; return null; } p.innerHTML = `<button class="wb" style="float:left" id="wPx">✕</button>${html}`; p.classList.add('on'); $w('wPx').onclick = () => { panel(null); if (W.edit) { stopPlace(); W.edit = null; $w('wEdit').classList.remove('on'); } }; return p; }

// ---------- الرندر ----------
// ---------- الجودة: تلقائي (ينزل لو الفريمات قليلة) أو يختارها اللاعب ----------
const QN = ['عالية', 'وسط', 'خفيفة'];
const QS = (() => { try { return JSON.parse(localStorage.getItem('tarteeb-wq')) || 'auto'; } catch { return 'auto'; } })();
W.qMode = QS; W.q = QS === 'auto' ? ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 1 : 0) : +QS;
function applyQ() {
  const r = W.ren, q = W.q; if (!r) return;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, [W.mob ? 1.3 : 1.75, W.mob ? 1 : 1.25, .8][q]));
  const sh = q === 0 && !W.mob; if (r.shadowMap.enabled !== sh) { r.shadowMap.enabled = sh; W.scene && W.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); }
  let pi = 0; if (W.scene) W.scene.traverse(o => { if (o.isPointLight) { o.visible = q === 0 ? pi < 10 : q === 1 ? pi < 4 : false; pi++; } if (o.isDirectionalLight) o.castShadow = sh; }); // أضواء النقطة غالية على الجوال
  AV.setQuality(q); if (W.rs) W.rs();
}
function fpsWatch(dt) { // ينزل الجودة لو الجهاز ما يلحق
  const now = performance.now(), f = W.fw || (W.fw = { n: 0, t0: now, bad: 0 }); f.n++;
  if (now - f.t0 < 3000) return; const fps = f.n * 1000 / (now - f.t0); f.n = 0; f.t0 = now; if (W.fpsEl) W.fpsEl.textContent = Math.round(fps) + ' fps';
  if (W.qMode !== 'auto' || W.q >= 2 || document.hidden) return;
  if (fps < 24) { if (++f.bad >= 2) { f.bad = 0; W.q++; applyQ(); toast('خففنا الرسم عشان العالم يمشي أسرع'); } } else f.bad = 0;
}
function qPanel() {
  const p = panel(`<h3>الإعدادات</h3><small>جودة الرسم</small><div class="wgl">${[['auto', 'تلقائي (ينزل لو جوالك ثقل)'], ['0', 'عالية'], ['1', 'وسط'], ['2', 'خفيفة (للجوالات الضعيفة)']].map(([v, n]) => `<button data-q="${v}"${String(W.qMode) === v ? ' style="background:#ffc928"' : ''}><span>${n}</span>${W.qMode === 'auto' && v === 'auto' ? `<small>الحين: ${QN[W.q]}</small>` : ''}</button>`).join('')}</div>
    <label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;margin-top:10px;font-size:.9rem;border:0;background:none;box-shadow:none;padding:0"><input type="checkbox" id="wFpsC"${W.fpsEl ? ' checked' : ''}> اعرض سرعة الرسم (fps)</label>`);
  p.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const v = b.dataset.q; W.qMode = v === 'auto' ? 'auto' : +v; if (v !== 'auto') W.q = +v; try { localStorage.setItem('tarteeb-wq', JSON.stringify(W.qMode)); } catch {} applyQ(); qPanel(); });
  p.querySelector('#wFpsC').onchange = e => { if (e.target.checked) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:8px;bottom:8px;background:#000a;color:#fff;font:700 12px monospace;padding:3px 6px;border-radius:6px;pointer-events:none'; d.textContent = '…'; W.ui.appendChild(d); W.fpsEl = d; } else { W.fpsEl && W.fpsEl.remove(); W.fpsEl = null; } };
}
function initGL() {
  if (W.ren) return;
  const ren = W.ren = new T.WebGLRenderer({ antialias: !W.mob, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, W.mob ? 1.3 : 1.75)); ren.outputColorSpace = T.SRGBColorSpace;
  ren.shadowMap.enabled = !W.mob; ren.shadowMap.type = T.PCFSoftShadowMap;
  W.ui.prepend(ren.domElement);
  W.cam = new T.PerspectiveCamera(55, 1, .1, 400);
  const rs = W.rs = () => { const w = innerWidth, h = innerHeight; ren.setSize(w, h); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); };
  addEventListener('resize', rs); rs(); applyQ();
  // الكاميرا: سحب يلف، عجلة/قرصة تقرّب
  const cv = ren.domElement; let drag = null, pinch = null, moved = 0;
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && W.stick.on && e.clientX < innerWidth / 2) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = 0; });
  addEventListener('pointermove', e => { if (W.edit) hoverPlace(e); if (!drag || e.pointerId !== drag.id || pinch) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; W.yaw -= dx * .006; W.pitch = Math.max(.08, Math.min(1.2, W.pitch + dy * .004)); });
  addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) { if (moved < 8) tap(e); drag = null; } });
  cv.addEventListener('wheel', e => { W.dist = Math.max(3, Math.min(16, W.dist + e.deltaY * .01)); }, { passive: true });
  cv.addEventListener('touchstart', e => { if (e.touches.length === 2) { pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); drag = null; } }, { passive: true });
  cv.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); W.dist = Math.max(3, Math.min(16, W.dist * pinch / d)); pinch = d; } }, { passive: true });
  cv.addEventListener('touchend', () => { pinch = null; });
  addEventListener('keydown', e => { if (!W.open || (e.target.tagName === 'INPUT' && W.ui.contains(e.target))) return; W.keys[e.key.toLowerCase()] = 1; if (e.key === ' ') { W.jumpReq = true; e.preventDefault(); } if (e.key.toLowerCase() === 'f' && !$w('wKick').hidden) send({ t: 'wgm', op: 'kick' }); if (e.key === 'Enter') { $w('wSayIn').focus(); e.preventDefault(); } if (e.key === 'Escape') { if (W.edit) $w('wDone').click(); else panel(null); } });
  addEventListener('keyup', e => { W.keys[e.key.toLowerCase()] = 0; });
}

// ---------- الساحة ----------
function sky(sc, night) {
  sc.background = ctex(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0a0f2a'); g.addColorStop(.6, '#1d2350'); g.addColorStop(1, '#4a3a5c'); } else { g.addColorStop(0, '#5fa8e8'); g.addColorStop(.6, '#a9d4f2'); g.addColorStop(1, '#f6e3c2'); } x.fillStyle = g; x.fillRect(0, 0, w, h); });
  sc.fog = new T.Fog(night ? 0x1d2350 : 0xf0dcc0, 60, 170);
  sc.add(new T.HemisphereLight(night ? 0x9aa6e8 : 0xfff2dc, night ? 0x3a2c20 : 0x8a6a4a, night ? 1.6 : 1.6));
  if (night) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2, x = Math.cos(a) * 15, z = Math.sin(a) * 15; const p = new T.Mesh(new T.CylinderGeometry(.08, .1, 3.4, 6), lam(0x16130f)); p.position.set(x, 1.7, z); sc.add(p); const b = new T.Mesh(new T.SphereGeometry(.28, 10, 8), new T.MeshBasicMaterial({ color: 0xffe0a0 })); b.position.set(x, 3.5, z); sc.add(b); const L = new T.PointLight(0xffc880, 6, 16, 1.5); L.position.set(x, 3.4, z); sc.add(L); W.colliders.push({ x, z, r: .2 }); }
  const sun = new T.DirectionalLight(night ? 0x9aa8ff : 0xfff0d0, night ? .7 : 1.8); sun.position.set(25, 40, 15); sun.castShadow = !W.mob;
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); sun.shadow.mapSize.set(2048, 2048); sc.add(sun);
}
const isNight = () => { const h = new Date(Date.now() + 3 * 3600e3).getUTCHours(); return h >= 18 || h < 6; };
function palm(sc, x, z, s = 1) {
  const g = new T.Group(); const trunkM = lam(0x8a6a44), leafM = new T.MeshLambertMaterial({ color: 0x3f8a3a, side: T.DoubleSide });
  for (let i = 0; i < 6; i++) { const seg = new T.Mesh(new T.CylinderGeometry(.22 - i * .015, .26 - i * .015, .9, 7), trunkM); seg.position.set(Math.sin(i * .3) * .15 * i * .2, .45 + i * .85, 0); seg.rotation.z = i * .025; seg.castShadow = true; g.add(seg); }
  for (let i = 0; i < 8; i++) { const lf = new T.Mesh(new T.PlaneGeometry(.7, 3.2, 1, 4), leafM); const p = lf.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); p.setZ(j, -((y + 1.6) ** 2) * .18); } lf.geometry.computeVertexNormals(); lf.position.set(0, 5.2, 0); lf.rotation.set(-1.1, i * Math.PI / 4, 0, 'YXZ'); lf.translateY(1.4); lf.castShadow = true; g.add(lf); }
  g.position.set(x, 0, z); g.scale.setScalar(s); sc.add(g); W.colliders.push({ x, z, r: .5 * s });
}
function label(text, col, w = 512, h = 128) {
  return ctex(w, h, (x) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.strokeStyle = '#16130f'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#16130f'; x.font = `${Math.round(h * .52)}px Lalezar, Tajawal, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, w / 2, h / 2 + 4); });
}
function buildPlaza() {
  const sc = W.scene = new T.Scene(); W.colliders = []; W.boxes = []; W.portals = []; W.fireLights = []; W.waters = [];
  const night = isNight(); sky(sc, night);
  // الأرض: رمل + دائرة حجر + ممرات
  const sand = ctex(512, 512, (x, w, h) => { x.fillStyle = '#e8cfa0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = Math.random() < .5 ? '#dcbf8c' : '#f2dcb2'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  sand.wrapS = sand.wrapT = T.RepeatWrapping; sand.repeat.set(14, 14);
  const ground = new T.Mesh(new T.CircleGeometry(120, 64), new T.MeshLambertMaterial({ map: sand })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
  const tiles = ctex(512, 512, (x, w, h) => { x.fillStyle = '#d9c3a0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b89c74'; x.lineWidth = 6; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(5, 5);
  const plaza = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshLambertMaterial({ map: tiles })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .02; plaza.receiveShadow = true; sc.add(plaza);
  // سور نجدي (طين) بشرفات مثلثة، وبوابة جنوبية
  const mud = lam(0xc89a68), mudD = lam(0xa87a4c);
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2; if (Math.abs(((a + Math.PI * 1.5) % (Math.PI * 2)) - Math.PI) < .13) continue; // فتحة البوابة جهة الكاميرا
    const R = 36, seg = new T.Mesh(new T.BoxGeometry(4.8, 3.2, 1.2), mud); seg.position.set(Math.cos(a) * R, 1.6, Math.sin(a) * R); seg.rotation.y = -a + Math.PI / 2; seg.castShadow = seg.receiveShadow = true; sc.add(seg);
    for (let j = -1; j <= 1; j++) { const tri = new T.Mesh(new T.ConeGeometry(.42, .8, 4), mudD); tri.position.copy(seg.position).add(new T.Vector3(-Math.sin(a) * j * 1.5, 1.95, Math.cos(a) * j * 1.5)); tri.rotation.y = -a + Math.PI / 4; sc.add(tri); }
  }
  // النافورة بالنص
  const stone = lam(0xe6dccb);
  const f1 = new T.Mesh(new T.CylinderGeometry(4.2, 4.5, .8, 32), stone); f1.position.y = .4; f1.castShadow = f1.receiveShadow = true; sc.add(f1);
  const wat = new T.Mesh(new T.CircleGeometry(3.8, 32), new T.MeshLambertMaterial({ color: 0x4fb3d9, emissive: 0x0a3a55 })); wat.rotation.x = -Math.PI / 2; wat.position.y = .78; sc.add(wat); W.waters.push(wat);
  const f2 = new T.Mesh(new T.CylinderGeometry(.6, .9, 2.6, 16), stone); f2.position.y = 1.7; sc.add(f2);
  const f3 = new T.Mesh(new T.CylinderGeometry(1.8, 1.2, .35, 24), stone); f3.position.y = 3; sc.add(f3);
  const jet = new T.Mesh(new T.ConeGeometry(.5, 1.6, 12, 1, true), new T.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: .6 })); jet.position.y = 3.9; sc.add(jet); W.jet = jet;
  W.colliders.push({ x: 0, z: 0, r: 4.7 });
  // النخل
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26; if (Math.abs(a - Math.PI / 2) < .4) continue; palm(sc, Math.cos(a) * 31, Math.sin(a) * 31, .9 + (i % 3) * .12); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; palm(sc, Math.cos(a) * 8.5, Math.sin(a) * 8.5, .75); }
  // أبواب الألعاب: أقواس حول الساحة
  const col = g => (typeof LBCOL !== 'undefined' && LBCOL[g]) || '#ffc928';
  PORTALS.forEach((g, i) => {
    const a = (i / PORTALS.length) * Math.PI * 2 + Math.PI / 2 + .22, R = 22, x = Math.cos(a) * R, z = Math.sin(a) * R;
    const grp = new T.Group(); grp.position.set(x, 0, z); grp.rotation.y = -a - Math.PI / 2;
    const pm = lam(0xfffaf0), dark = lam(0x16130f);
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(.55, 3.6, .55), pm); p.position.set(s * 1.5, 1.8, 0); p.castShadow = true; grp.add(p); const b = new T.Mesh(new T.BoxGeometry(.7, .3, .7), dark); b.position.set(s * 1.5, .15, 0); grp.add(b); }
    const top = new T.Mesh(new T.BoxGeometry(4.2, .95, .6), [dark, dark, dark, dark, new T.MeshBasicMaterial({ map: label(gname(g), col(g)) }), new T.MeshBasicMaterial({ map: label(gname(g), col(g)) })]); top.position.y = 4; top.castShadow = true; grp.add(top);
    const glow = new T.Mesh(new T.PlaneGeometry(2.45, 3.4), new T.MeshBasicMaterial({ color: new T.Color(col(g)), transparent: true, opacity: .35, side: T.DoubleSide })); glow.position.y = 1.75; grp.add(glow);
    sc.add(grp); W.portals.push({ g, x, z, glow });
    W.colliders.push({ x: x + Math.cos(a + Math.PI / 2) * 1.5, z: z + Math.sin(a + Math.PI / 2) * 1.5, r: .45 }, { x: x - Math.cos(a + Math.PI / 2) * 1.5, z: z - Math.sin(a + Math.PI / 2) * 1.5, r: .45 });
  });
  // لوحة الموسم (ترتيب الأسبوع)
  const board = new T.Mesh(new T.BoxGeometry(6, 3.6, .3), [lam(0x16130f), lam(0x16130f), lam(0x16130f), lam(0x16130f), new T.MeshBasicMaterial({ color: 0xffffff }), lam(0x16130f)]);
  board.position.set(0, 3.2, -13); sc.add(board); W.board = board;
  for (const s of [-1, 1]) { const l = new T.Mesh(new T.BoxGeometry(.3, 1.6, .3), lam(0x16130f)); l.position.set(s * 2.6, .8, -13); sc.add(l); }
  W.colliders.push({ x: -2.6, z: -13, r: .4 }, { x: 2.6, z: -13, r: .4 }, { x: 0, z: -13, r: .5 });
  fetch('/api/lb?per=week').then(r => r.json()).then(d => {
    board.material[4] = new T.MeshBasicMaterial({ map: ctex(640, 384, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#16130f'; x.fillRect(0, 0, w, 74); x.fillStyle = '#ffc928'; x.font = '46px Lalezar, sans-serif'; x.textAlign = 'center'; x.direction = 'rtl'; x.fillText('أبطال الأسبوع', w / 2, 52); x.font = '34px Lalezar, sans-serif'; (d.list || []).slice(0, 5).forEach((p, i) => { x.fillStyle = i ? '#16130f' : '#c08a00'; x.textAlign = 'right'; x.fillText(`${N(i + 1)}. ${p.n}`, w - 30, 128 + i * 54); x.textAlign = 'left'; x.fillText(N(p.v), 30, 128 + i * 54); }); if (!(d.list || []).length) { x.textAlign = 'center'; x.fillText('العبوا وكونوا أول أبطال الأسبوع', w / 2, 210); } }) });
  }).catch(() => {});
  // بيت «البيوت»: باب يوديك لبيتك
  const hs = new T.Group(); hs.position.set(13, 0, -6); hs.rotation.y = -Math.PI / 3;
  const hb = new T.Mesh(new T.BoxGeometry(5, 4, 4), mud); hb.position.y = 2; hb.castShadow = hb.receiveShadow = true; hs.add(hb);
  const door = new T.Mesh(new T.BoxGeometry(1.6, 2.6, .1), lam(0x6b3a1c)); door.position.set(0, 1.3, 2.02); hs.add(door);
  const sign = new T.Mesh(new T.PlaneGeometry(3.4, .85), new T.MeshBasicMaterial({ map: label('بيتي', '#ffc928', 384, 96) })); sign.position.set(0, 3.2, 2.03); hs.add(sign);
  sc.add(hs); W.colliders.push({ x: 13, z: -6, r: 2.9 });
  const dp = new T.Vector3(0, 0, 3).applyAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 3); W.homeDoor = { x: 13 + dp.x, z: -6 + dp.z };
  // بوابة المدينة (فتحة السور الشمالية)
  const cs = new T.Mesh(new T.PlaneGeometry(5, 1.2), new T.MeshBasicMaterial({ map: label('مدينة ترتيب', '#ffc928', 512, 112), side: T.DoubleSide })); cs.position.set(0, 4.4, -35.2); sc.add(cs);
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.9, 1.1, 5.6, 14), mud); p.position.set(s * 3.6, 2.8, -36); p.castShadow = true; sc.add(p); W.colliders.push({ x: s * 3.6, z: -36, r: 1.1 }); }
  const lin = new T.Mesh(new T.BoxGeometry(8.4, 1, 1.4), mud); lin.position.set(0, 5.4, -36); sc.add(lin);
  W.cityDoor = { x: 0, z: -33.6 };
  PL.build(sc, { W, fire, sadu, palm });
  decorate(sc, 'plaza');
  return sc;
}
// زينة المواسم
function decorate(sc, where) {
  const d = W.deco, R = where === 'plaza';
  if (d === 'winter') {
    // كشتة: خيام وشبّة نار وإضاءات
    const spots = R ? [[-14, 8], [-18, -4], [16, 10]] : [[W.meta.homeW / 2 - 2, -W.meta.homeD / 2 + 2]];
    spots.forEach(([x, z], i) => { if (i < 2 || !R) fire(sc, x, z); if (R) tent(sc, x + 3.2, z + 1.5, i * 1.3); });
    if (R) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(.12, 6, 6), new T.MeshBasicMaterial({ color: [0xffd27a, 0xff6a5a, 0x7fd6ff, 0x9fe39a][i % 4] })); b.position.set(Math.cos(a) * 29.5, 3.2 + Math.sin(i * 1.7) * .15, Math.sin(a) * 29.5); sc.add(b); }
  } else if (d === 'ramadan') {
    for (let i = 0; i < (R ? 16 : 4); i++) { const a = i / 16 * Math.PI * 2; fanoos(sc, R ? Math.cos(a) * 12 : -6 + i * 4, R ? 3.5 : 2.4, R ? Math.sin(a) * 12 : -W.meta.homeD / 2 + .8); }
    if (R) { const cr = new T.Mesh(new T.TorusGeometry(2, .35, 8, 32, Math.PI * 1.3), new T.MeshBasicMaterial({ color: 0xffd27a })); cr.position.set(0, 9, -20); sc.add(cr); }
  } else if (d === 'national') {
    for (let i = 0; i < (R ? 14 : 3); i++) { const a = i / 14 * Math.PI * 2; flag(sc, R ? Math.cos(a) * 27 : -5 + i * 5, R ? Math.sin(a) * 27 : -W.meta.homeD / 2 + .8); }
  } else if (d === 'halloween') {
    for (let i = 0; i < (R ? 18 : 4); i++) { const a = i / 18 * Math.PI * 2; pumpkin(sc, R ? Math.cos(a) * 18 : -5 + i * 3.4, R ? Math.sin(a) * 18 : -W.meta.homeD / 2 + 1); }
    if (R) { sc.fog = new T.Fog(0x2a1838, 20, 90); }
  }
}
function fire(sc, x, z) {
  const g = new T.Group(); g.position.set(x, 0, z);
  for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.CylinderGeometry(.14, .14, 1.1, 6), lam(0x5a3a22)); s.rotation.set(Math.PI / 2 - .5, i * Math.PI / 3, 0); s.position.y = .25; g.add(s); }
  const fl = new T.Mesh(new T.ConeGeometry(.45, 1.2, 8), new T.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: .9 })); fl.position.y = .8; g.add(fl);
  const fl2 = new T.Mesh(new T.ConeGeometry(.25, .8, 8), new T.MeshBasicMaterial({ color: 0xffe08a })); fl2.position.y = .7; g.add(fl2);
  const L = new T.PointLight(0xff9a3a, 3, 12, 1.4); L.position.y = 1.5; g.add(L); sc.add(g); W.fireLights.push({ L, fl }); W.colliders.push({ x, z, r: .8 });
}
function tent(sc, x, z, ry) { const t = new T.Mesh(new T.ConeGeometry(2.4, 2.6, 4, 1, true), new T.MeshLambertMaterial({ color: 0x3a2a22, side: T.DoubleSide })); t.position.set(x, 1.3, z); t.rotation.y = ry; t.castShadow = true; sc.add(t); const st = new T.Mesh(new T.PlaneGeometry(3, .5), new T.MeshLambertMaterial({ map: sadu(), side: T.DoubleSide })); st.position.set(x, .6, z); st.rotation.y = ry; sc.add(st); W.colliders.push({ x, z, r: 1.8 }); }
function fanoos(sc, x, y, z) { const g = new T.Group(); const body = new T.Mesh(new T.CylinderGeometry(.22, .3, .6, 6), new T.MeshBasicMaterial({ color: 0xffc94a })); g.add(body); const top = new T.Mesh(new T.ConeGeometry(.3, .35, 6), lam(0x8a5a1c)); top.position.y = .45; g.add(top); g.position.set(x, y, z); sc.add(g); }
function flag(sc, x, z) { const p = new T.Mesh(new T.CylinderGeometry(.06, .06, 4.5, 6), lam(0xdddddd)); p.position.set(x, 2.25, z); sc.add(p); const f = new T.Mesh(new T.PlaneGeometry(1.8, 1.1), new T.MeshLambertMaterial({ color: 0x0b7a3a, side: T.DoubleSide })); f.position.set(x + .9, 3.8, z); sc.add(f); W.colliders.push({ x, z, r: .2 }); }
function pumpkin(sc, x, z) { const p = new T.Mesh(new T.SphereGeometry(.45, 10, 8), new T.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0x401800 })); p.scale.y = .78; p.position.set(x, .35, z); sc.add(p); const s = new T.Mesh(new T.CylinderGeometry(.05, .07, .2, 5), lam(0x3a6a2a)); s.position.set(x, .75, z); sc.add(s); }
let SADU = null;
function sadu() { return SADU || (SADU = ctex(256, 64, (x, w, h) => { x.fillStyle = '#8a1c1c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ead8'; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, h / 2); x.lineTo(i + 16, 8); x.lineTo(i + 32, h / 2); x.lineTo(i + 16, h - 8); x.fill(); } x.fillStyle = '#16130f'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6); x.fillStyle = '#ffc928'; for (let i = 8; i < w; i += 32) x.fillRect(i + 4, h / 2 - 3, 8, 6); })); }

// ---------- البيت ----------
function buildHome() {
  const sc = W.scene = new T.Scene(); W.colliders = []; W.boxes = []; W.portals = []; W.fireLights = []; W.waters = []; W.furnObjs = new Map();
  sc.background = new T.Color(0x2a2118);
  sc.add(new T.HemisphereLight(0xfff0dc, 0x5a4030, 1.7));
  const L = new T.DirectionalLight(0xffeed8, 1.3); L.position.set(6, 12, 8); L.castShadow = !W.mob; Object.assign(L.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sc.add(L);
  const { homeW: HW, homeD: HD } = W.meta;
  const wood = ctex(512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#a8743f', '#9a6a38', '#b07b45', '#94653a'][i % 4]; x.fillRect(0, i * 64, w, 64); x.fillStyle = '#7a5229'; x.fillRect(0, i * 64, w, 3); for (let j = 0; j < 3; j++) x.fillRect(((i * 97 + j * 173) % w), i * 64, 3, 64); } });
  wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(HW / 4, HD / 4);
  const fl = new T.Mesh(new T.PlaneGeometry(HW, HD), new T.MeshLambertMaterial({ map: wood })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.name = 'floor'; sc.add(fl); W.floor = fl;
  const wm = lam(0xe8d8bc), trim = lam(0x8a5a2b);
  const wall = (w, h, x, z, ry) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .3), wm); m.position.set(x, h / 2, z); m.rotation.y = ry; m.receiveShadow = true; sc.add(m); const t = new T.Mesh(new T.BoxGeometry(w, .3, .34), trim); t.position.set(x, .15, z); t.rotation.y = ry; sc.add(t); };
  wall(HW, 3.2, 0, -HD / 2, 0); wall(HD, 3.2, -HW / 2, 0, Math.PI / 2); wall(HD, 3.2, HW / 2, 0, Math.PI / 2); wall(HW, .7, 0, HD / 2, 0);
  // شبابيك نجدية مثلثة على الجدار الخلفي
  for (const i of [-2, -1, 1, 2]) { const w = new T.Mesh(new T.PlaneGeometry(.9, 1.2), new T.MeshBasicMaterial({ color: isNight() ? 0x26305a : 0xbfe3ff })); w.position.set(i * 3, 2, -HD / 2 + .16); sc.add(w); const tr = new T.Mesh(new T.ConeGeometry(.3, .4, 3), trim); tr.position.set(i * 3, 2.9, -HD / 2 + .2); sc.add(tr); }
  const name = new T.Mesh(new T.PlaneGeometry(4.2, .8), new T.MeshBasicMaterial({ map: label('بيت ' + W.home.n, '#ffc928', 512, 96) })); name.position.set(0, 2.85, -HD / 2 + .17); sc.add(name);
  decorate(sc, 'home');
  W.home.items.forEach(addFurn);
  return sc;
}
// الأثاث: موديلات القصر أو أشكال مبنية
const glb = f => W.glbCache[f] || (W.glbCache[f] = HC().then(h => h.loadGLB('haunt/props/' + f + '.glb')).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g.scene; }));
function prim(k) {
  const g = new T.Group();
  if (k === 'rug') { const m = new T.Mesh(new T.PlaneGeometry(3, 2), new T.MeshLambertMaterial({ map: sadu() })); m.rotation.x = -Math.PI / 2; m.position.y = .02; g.add(m); }
  else if (k === 'cush') { const b = new T.Mesh(new T.BoxGeometry(2.2, .35, .8), lam(0x8a1c1c)); b.position.y = .18; g.add(b); const bk = new T.Mesh(new T.BoxGeometry(2.2, .6, .25), new T.MeshLambertMaterial({ map: sadu() })); bk.position.set(0, .55, -.3); g.add(bk); }
  else if (k === 'palm') { const p = new T.Mesh(new T.CylinderGeometry(.35, .28, .6, 10), lam(0xc0673a)); p.position.y = .3; g.add(p); for (let i = 0; i < 6; i++) { const lf = new T.Mesh(new T.ConeGeometry(.12, 1.3, 4), lam(0x3f8a3a)); lf.position.y = 1; lf.rotation.set(.8, i, 0, 'YXZ'); lf.translateY(.4); g.add(lf); } }
  else if (k === 'dallah') { const tray = new T.Mesh(new T.CylinderGeometry(.45, .45, .04, 20), lam(0xc9a227)); tray.position.y = .02; g.add(tray); const d = new T.Mesh(new T.CylinderGeometry(.1, .17, .35, 12), lam(0xd4b04a)); d.position.y = .22; g.add(d); const sp = new T.Mesh(new T.ConeGeometry(.04, .25, 6), lam(0xd4b04a)); sp.position.set(.16, .35, 0); sp.rotation.z = -1; g.add(sp); for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.CylinderGeometry(.05, .035, .06, 8), lam(0xffffff)); c.position.set(Math.cos(i * 1.2 + 2) * .3, .07, Math.sin(i * 1.2 + 2) * .3); g.add(c); } }
  else if (k === 'trophy') { const tc = { br: 0xc98a55, si: 0xb8c2cc, go: 0xffc928, pl: 0x5fd0c0, di: 0x7fb2ff, le: 0xff5a7a }[W.home.best && W.home.best.tid] || 0xd9cfbf; const b = new T.Mesh(new T.BoxGeometry(.5, .35, .5), lam(0x16130f)); b.position.y = .17; g.add(b); const c = new T.Mesh(new T.CylinderGeometry(.28, .1, .5, 16), new T.MeshLambertMaterial({ color: tc, emissive: tc, emissiveIntensity: .15 })); c.position.y = .6; g.add(c); for (const s of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(.12, .03, 6, 12), lam(tc)); h.position.set(s * .3, .65, 0); h.rotation.y = Math.PI / 2; g.add(h); } }
  else if (k === 'tent') { const t = new T.Mesh(new T.ConeGeometry(1.6, 2, 4, 1, true), new T.MeshLambertMaterial({ color: 0x3a2a22, side: T.DoubleSide })); t.position.y = 1; g.add(t); }
  else if (k === 'fire') { for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.CylinderGeometry(.08, .08, .7, 6), lam(0x5a3a22)); s.rotation.set(Math.PI / 2 - .5, i * 1.25, 0); s.position.y = .15; g.add(s); } const fl = new T.Mesh(new T.ConeGeometry(.28, .8, 8), new T.MeshBasicMaterial({ color: 0xff8a1f })); fl.position.y = .5; g.add(fl); const L = new T.PointLight(0xff9a3a, 2, 7, 1.4); L.position.y = 1; g.add(L); W.fireLights.push({ L, fl }); }
  else if (k === 'fanoos') { const b = new T.Mesh(new T.CylinderGeometry(.18, .25, .5, 6), new T.MeshBasicMaterial({ color: 0xffc94a })); b.position.y = .25; g.add(b); const t = new T.Mesh(new T.ConeGeometry(.25, .3, 6), lam(0x8a5a1c)); t.position.y = .65; g.add(t); }
  else if (k === 'flag') { const p = new T.Mesh(new T.CylinderGeometry(.04, .04, 2.2, 6), lam(0xdddddd)); p.position.y = 1.1; g.add(p); const f = new T.Mesh(new T.PlaneGeometry(1, .6), new T.MeshLambertMaterial({ color: 0x0b7a3a, side: T.DoubleSide })); f.position.set(.5, 1.9, 0); g.add(f); }
  else if (k === 'pumpkin') { const p = new T.Mesh(new T.SphereGeometry(.35, 10, 8), new T.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0x401800 })); p.scale.y = .78; p.position.y = .27; g.add(p); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function fitTo(obj, size) { const b = new T.Box3().setFromObject(obj), s = b.getSize(new T.Vector3()), m = Math.max(s.x, s.z); if (m > 0) obj.scale.multiplyScalar(size / m); const b2 = new T.Box3().setFromObject(obj); obj.position.y -= b2.min.y; }
const FSIZE = { sofa: 2.2, arm: 1, tv: 1.1, shelf: 1.6, books: .8, chess: .7, chest: 1.1, clock: .8, bed: 2.2, cab: 1.3, mirror: 1, bust: .6, heater: 1.2, crate: .8, barrel: .7, tbl: 1.6, chair: .6, lamp: .4 };
async function furnObj(fid) {
  const f = W.meta.furn.find(x => x.id === fid); if (!f) return new T.Group();
  if (f.f.startsWith('p:')) return prim(f.f.slice(2));
  try { const src = await glb(f.f), o = src.clone(true), g = new T.Group(); g.add(o); fitTo(o, FSIZE[fid] || 1); return g; } catch { return prim('crate'); }
}
async function addFurn(it) {
  const o = await furnObj(it.f); o.position.set(it.x, 0, it.z); o.rotation.y = it.r || 0; o.userData.i = it.i;
  const old = W.furnObjs.get(it.i); if (old) W.scene.remove(old);
  W.furnObjs.set(it.i, o); W.scene.add(o);
}
function syncHome(items) {
  const keep = new Set(items.map(x => x.i));
  for (const [i, o] of W.furnObjs) if (!keep.has(i)) { W.scene.remove(o); W.furnObjs.delete(i); }
  items.forEach(it => { const o = W.furnObjs.get(it.i); if (o) { o.position.set(it.x, 0, it.z); o.rotation.y = it.r || 0; } else addFurn(it); });
  W.home.items = items;
}

// ---------- الشخصيات ----------
function nameTag(p) {
  const d = document.createElement('div'); d.className = 'wtag';
  const rkc = { br: '#c98a55', si: '#b8c2cc', go: '#ffc928', pl: '#5fd0c0', di: '#7fb2ff', le: '#ff5a7a' }[p.rk];
  if (p.tb) d.classList.add('tm');
  d.innerHTML = `<span class="wbubs"></span>${p.tt ? `<small class="${String(p.tt).startsWith('tt:tm-') ? 'tmt' : ''}">${ES(p.tt === 'tt:custom' ? p.ctt || '' : (window.TTNAME || {})[p.tt] || '')}</small>` : ''}<b class="${p.id === W.me ? 'me' : ''}">${p.tb && window.tmBadge ? tmBadge(p.tb) : ''}${rkc ? `<i class="rkdot" style="background:${rkc}"></i>` : ''}${ES(p.n)}</b>`;
  $w('wTags').appendChild(d); return d;
}
function addPlayer(p) {
  if (W.P.has(p.id)) removePlayer(p.id);
  const ch = AV.build(p.look || {}); const g = new T.Group(); g.add(ch.root); g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.ry;
  W.scene.add(g);
  const o = { ...p, ch, g, tag: nameTag(p), tx: p.x, tz: p.z, ty: p.y || 0, y: p.y || 0, try: p.ry, anim: -1 };
  if (W.zone === 'm:camel') { const cols = [0xc8935a, 0xe0b98a, 0x8a5a32, 0xf0dcc0, 0xa06a3a]; let hsh = 0; for (const c of String(p.id)) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0; o.camel = PL.makeCamel(sadu(), cols[hsh % cols.length]); g.add(o.camel.g); ch.root.position.y = 2.05; o.lx = p.x; o.lz = p.z; } // كل واحد على جمل
  const pk = p.look && +p.look.pet; if (pk && !MGC.isGame(W.zone)) { o.pet = PL.makePet(pk); o.pet.g.position.set(p.x + .8, 0, p.z - .8); W.scene.add(o.pet.g); } // الحيوان الأليف
  if (p.tb) { o.aura = tmAura(); g.add(o.aura); } // هالة تيم ترتيب تحت رجوله
  W.P.set(p.id, o); setAnim(o, p.a || 0); return o;
}
let AURA_TEX = null;
function tmAura() {
  if (!AURA_TEX) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), cols = ['#ff3d8b', '#7b5cff', '#22d3ee', '#3ef0a6'];
    for (let i = 0; i < 360; i += 2) { const a = i * Math.PI / 180, col = cols[Math.floor(i / 90) % 4]; x.strokeStyle = col; x.globalAlpha = 1; x.lineWidth = 16; x.beginPath(); x.arc(128, 128, 100, a, a + .05); x.stroke(); }
    const r = x.createRadialGradient(128, 128, 30, 128, 128, 112); r.addColorStop(0, 'rgba(123,92,255,0)'); r.addColorStop(.75, 'rgba(123,92,255,.35)'); r.addColorStop(1, 'rgba(34,211,238,0)'); x.globalAlpha = 1; x.fillStyle = r; x.fillRect(0, 0, 256, 256);
    AURA_TEX = new T.CanvasTexture(c); }
  const m = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ map: AURA_TEX, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .05; m.renderOrder = 2; m.onBeforeRender = () => { m.rotation.z = performance.now() / 1600; const k = 1 + Math.sin(performance.now() / 500) * .05; m.scale.set(k, k, 1); };
  return m;
}
function removePlayer(id) { const o = W.P.get(id); if (!o) return; o.g.traverse(q => { if (q.isSkinnedMesh) q.skeleton.dispose(); }); W.scene.remove(o.g); if (o.pet) W.scene.remove(o.pet.g); o.tag.remove(); W.P.delete(id); }
function buildCityScene() {
  const sc = W.scene = new T.Scene(); W.colliders = []; W.boxes = []; W.portals = []; W.fireLights = []; W.waters = []; W.jet = null; W.board = null;
  const night = isNight(); sky(sc, night);
  sc.traverse(o => { if (o.isDirectionalLight) Object.assign(o.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52 }); });
  buildCity(sc, { W, palm, fire, label, night });
  W.souqG = null; loadSouq();
  return sc;
}
function buildGameScene(zone) {
  const sc = W.scene = new T.Scene(); W.portals = []; W.fireLights = []; W.waters = []; W.jet = null; W.board = null;
  MGC.build(sc, zone, { W, palm, label, fire, me: () => W.P.get(W.me), teleport, knock, send, toast, hudEl: () => $w('wHud') });
  return sc;
}
async function gamesPanel() {
  const d = await fetch('/api/world/mg').then(r => r.json()).catch(() => ({ list: [] }));
  const desc = { ball: 'فريقين، أول واحد يجيب ٥ أهداف', race: 'نط الحواجز وأول واحد يوصل', camel: 'كل واحد على جمل، لفّتين حول المضمار', hide: 'واحد يدوّر والباقي يتخبّون', lava: 'لا تطيح بالحمم، آخر واحد يفوز' };
  const ev = d.ev, evIn = ev && Math.max(0, ev.in), dd = Math.floor(evIn / 864e5), hh = Math.floor(evIn % 864e5 / 36e5), mi = Math.ceil(evIn % 36e5 / 6e4);
  const evh = ev ? `<div class="wevb">${ev.live ? `<b>بطولة الأسبوع شغّالة الحين: ${ES(ev.n)}</b>الجوايز ×٣ والأول ياخذ لقب «بطل الأسبوع». تخلص بعد ${N(Math.ceil((ev.end - Date.now()) / 6e4))} دقيقة` : `<b>بطولة الأسبوع الجاية: ${ES(ev.n)}</b>كل خميس الساعة ٩ بالليل. باقي ${dd ? N(dd) + ' يوم و' : ''}${N(hh)} ساعة${dd ? '' : ' و' + N(mi) + ' دقيقة'} · الجوايز ×٣ ولقب «بطل الأسبوع»`}</div>` : '';
  const p = panel(`<h3>ألعاب الحركة</h3>${evh}<p style="margin:0 0 8px;font-size:.85rem">الفايز ياخذ رصيد. تقدر تتدرّب لحالك بالسباق والحمم والكورة والهجن.</p><div class="wgl">${(d.list || []).map(g => `<button data-z="${g.z}"${ev && ev.live && ev.z === g.z ? ' class="ev"' : ''}><span>${g.n}<br><small>${desc[g.k] || ''}</small></span><small>${g.c ? N(g.c) + ' لاعب' : 'فاضية'}</small></button>`).join('')}</div>`);
  p.querySelectorAll('[data-z]').forEach(b => b.onclick = () => go(b.dataset.z));
}
function setAnim(o, a) { if (o.anim === a) return; o.anim = a; o.ch.set(a); }
const tmpV = new T.Vector3();

// ---------- المناطق ----------
async function go(zone) {
  if (W.edit) { stopPlace(); W.edit = null; }
  panel(null); $w('wLoad').style.display = 'grid'; $w('wLoad').innerHTML = `عالم ترتيب<small>${zone === 'plaza' ? 'نروح الساحة…' : zone === 'city' ? 'ندخل المدينة…' : MGC.isGame(zone) ? 'ندخل اللعبة…' : 'ندخل البيت…'}</small>`;
  send({ t: 'wjoin', zone, from: W.zone, name: (typeof myName === 'function' && myName()) || (typeof DC !== 'undefined' && DC && DC.n) || '', dev: DEV, dtok: (typeof DC !== 'undefined' && DC && DC.tok) || null, look: LS.get('tarteeb-wav') || AV.fromName((typeof myName === 'function' && myName()) || DEV) });
}
function onState(m) {
  for (const id of [...W.P.keys()]) removePlayer(id);
  W.zone = m.zone; W.me = m.you; W.deco = new URLSearchParams(location.search).get('deco') || m.deco; W.home = m.home; W.pid = m.pid || W.pid; W.bal = m.bal;
  if (W.scene) W.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  MGC.leave(); PL.leave(); W.ride = null; W.vy = 0; W.push = null; $w('wHud').classList.remove('on'); $w('wBlind').classList.remove('on');
  if (m.zone === 'plaza') buildPlaza(); else if (m.zone === 'city') buildCityScene(); else if (MGC.isGame(m.zone)) buildGameScene(m.zone); else buildHome();
  applyQ();
  m.ps.forEach(addPlayer);
  { const me = W.P.get(W.me); if (me) me.y = me.g.position.y; }
  if (m.mg) MGC.state(m.mg); if (m.ball) { if (m.zone === 'plaza') PL.setBall(m.ball); else MGC.onMsg({ t: 'wgb', b: m.ball }); }
  const me = W.P.get(W.me); if (me) { W.yaw = me.g.rotation.y; }
  $w('wZone').textContent = m.zone === 'plaza' ? 'الساحة' : m.zone === 'city' ? 'المدينة' : m.mg ? m.mg.n : 'بيت ' + m.home.n;
  $w('wPlaza').hidden = m.zone === 'plaza'; $w('wCityB').hidden = m.zone === 'city';
  $w('wHomeB').hidden = !!(m.home && m.home.mine);
  $w('wEditB').hidden = !(m.home && m.home.mine);
  const lk = $w('wLike'); lk.hidden = !m.home || m.home.mine; if (m.home) { lk.textContent = `♥ ${N(m.home.likes)}`; lk.classList.toggle('y', !!m.home.liked); }
  $w('wLoad').style.display = 'none';
}
function net(m) {
  if (!W.open) return;
  if (m.t === 'wst') return onState(m);
  if (m.t === 'wpgo') { // دخلنا غرفة البوابة سوا
    const nm = typeof myName === 'function' && myName(); if (!nm) { toast('اكتب اسمك أول'); return; }
    close(); try { pickGame(m.g); } catch {}
    if (!m.host) toast(`${m.by || 'ربعك'} دخّلكم ${gname(m.g)}`);
    const c = document.getElementById('code'), j = document.getElementById('join'); if (c && j) { c.value = m.code; j.click(); }
    return;
  }
  if (m.t === 'wadd') { if (W.scene) addPlayer(m.p); return; }
  if (m.t === 'wdel') return removePlayer(m.id);
  if (m.t === 'wp') { for (const [id, x, z, ry, a, y] of m.p) { if (id === W.me) continue; const o = W.P.get(id); if (o) { o.tx = x; o.tz = z; o.ty = y || 0; o.try = ry; o.na = a; } } return; }
  if (m.t === 'wg') return MGC.state(m);
  if (m.t === 'wgb' && W.zone === 'plaza') return PL.setBall(m.b);
  if (['wgo', 'wgb', 'wgt', 'wgoal', 'wcaught'].includes(m.t)) return MGC.onMsg(m);
  if (m.t === 'wsay') { const o = W.P.get(m.id); if (!o) return; const b = document.createElement('div'); b.className = 'wbub'; b.textContent = m.x; const box = o.tag.querySelector('.wbubs'); box.innerHTML = ''; box.appendChild(b); clearTimeout(o.bt); o.bt = setTimeout(() => b.remove(), 6000); try { sfx('pop'); } catch {} return; }
  if (m.t === 'wsouq') { if (W.zone === 'city') loadSouq(); return; }
  if (m.t === 'wlk') { const o = W.P.get(m.id); if (o) { const p = { id: o.id, n: o.n, look: m.look, x: o.g.position.x, z: o.g.position.z, ry: o.g.rotation.y, a: o.anim, rk: o.rk, tt: 'tt' in m ? m.tt : o.tt, tb: 'tb' in m ? m.tb : o.tb, ctt: 'ctt' in m ? m.ctt : o.ctt, pid: o.pid }; removePlayer(m.id); addPlayer(p); } return; }
  if (m.t === 'whome') return syncHome(m.items);
  if (m.t === 'wlikes') { $w('wLike').textContent = `♥ ${N(m.n)}`; return; }
  if (m.t === 'wliked') { $w('wLike').classList.toggle('y', m.on); return; }
  if (m.t === 'werr') return toast(m.x);
}

// ---------- الحركة ----------
function collide(x, z, y = 0) {
  for (const c of W.colliders) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), r = c.r + .35; if (d < r && d > 1e-4) { x = c.x + dx / d * r; z = c.z + dz / d * r; } }
  for (const b of W.boxes || []) { // البيوت والجدران (مستطيلات)
    const r = .35; if (b.top != null && y >= b.top - .35) continue; if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) {
      const dl = x - (b.x0 - r), dr = b.x1 + r - x, dt = z - (b.z0 - r), db = b.z1 + r - z, m = Math.min(dl, dr, dt, db);
      if (m === dl) x = b.x0 - r; else if (m === dr) x = b.x1 + r; else if (m === dt) z = b.z0 - r; else z = b.z1 + r;
    }
  }
  if (W.zone === 'plaza') { const r = Math.hypot(x, z), R = W.meta.plazaR; if (r > R) { x *= R / r; z *= R / r; } }
  else if (W.zone === 'city') { const L = CITY_H - 1.3; x = Math.max(-L, Math.min(L, x)); z = Math.max(-L, Math.min(L, z)); }
  else if (MGC.isGame(W.zone)) { const B = { 'm:ball': [17, 11], 'm:race': [4.4, 46], 'm:camel': [46, 32] }[W.zone] || (W.zone.startsWith('m:hide') ? [21, 21] : [17, 17]); x = Math.max(-B[0], Math.min(B[0], x)); z = Math.max(-B[1], Math.min(B[1], z)); if (MGC.preRace()) z = Math.max(40, z); }
  else { const hw = W.meta.homeW / 2 - .5, hd = W.meta.homeD / 2 - .5; x = Math.max(-hw, Math.min(hw, x)); z = Math.max(-hd, Math.min(hd, z)); for (const o of W.furnObjs.values()) { const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz), r = .6; if (d < r && d > 1e-4) { x = o.position.x + dx / d * r; z = o.position.z + dz / d * r; } } }
  return [x, z];
}
let nearPortal = null, nearDoor = false, nearGate = '', nearThing = null, nearShopI = null;
function groundAt(x, z, y) { // الأرض تحتك: ٠، أو سطح/بلاطة، أو حمم
  if (MGC.isGame(W.zone)) return MGC.groundAt(x, z, y);
  let g = W.zone === 'plaza' ? PL.groundAt(x, z) : { h: 0 };
  for (const b of W.boxes || []) if (b.top != null && b.top <= y + .45 && b.top > g.h && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) g = { h: b.top };
  return g;
}
function teleport(x, y, z, ry) { const me = W.P.get(W.me); if (!me) return; me.g.position.set(x, y, z); me.y = y; W.vy = 0; W.push = null; W.ride = null; if (ry != null) { me.g.rotation.y = ry; W.yaw = ry; } W.lastSent = ''; }
function knock(vx, vz) { W.push = { vx, vz, t: .35 }; W.vy = Math.max(W.vy || 0, 4.5); }
function step(dt) {
  const me = W.P.get(W.me); if (!me) return;
  const k = W.keys; let ix = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), iz = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (W.stick.on) { ix = W.stick.x; iz = W.stick.y; }
  if (MGC.frozen()) { ix = iz = 0; W.jumpReq = false; }
  const mag = Math.min(1, Math.hypot(ix, iz)), run = k.shift || W.run || (W.stick.on && mag > .95);
  let a = 0, y = me.y || 0;
  // ركوب (مرجيحة/جمل): تتحرك معه، وأي حركة أو نطة تنزّلك
  if (W.ride) {
    if (mag > .3 || W.jumpReq) { const r = W.ride; W.ride = null; W.jumpReq = false; if (r === 'camel') { const c = PL.camelPos(); teleport(c.x + 1.8, 0, c.z, me.g.rotation.y); } else teleport(PL.SWING.x, 0, PL.SWING.z + 2.2, 0); }
    else {
      if (W.ride === 'swing') { const s = PL.swingSeat(); me.g.position.set(s.x, s.y - .62, s.z); me.y = s.y - .62; me.g.rotation.y = 0; }
      else { const c = PL.camelPos(); me.g.position.set(c.x, 2.05, c.z); me.y = 2.05; me.g.rotation.y = c.ry; }
      setAnim(me, 7); sendMove(me, 7); prompt(); return;
    }
  }
  if (mag > .12) {
    const cs = MGC.camelSpeed(run, me.g.position.x, me.g.position.z), ang = Math.atan2(-ix, -iz) + W.yaw, sp = (cs != null ? cs : run ? 6.2 : 3) * (W.stick.on ? Math.max(.45, mag) : 1);
    let [x, z] = collide(me.g.position.x + Math.sin(ang) * sp * dt, me.g.position.z + Math.cos(ang) * sp * dt, y);
    me.g.position.x = x; me.g.position.z = z;
    let d = ang - me.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.g.rotation.y += d * Math.min(1, dt * 12);
    a = run ? 3 : (W.stick.on && mag < .6 ? 1 : 2); if (!run && !W.stick.on) a = 1;
    W.emote = 0;
  } else if (W.emote && performance.now() < W.emoteT) a = W.emote; else W.emote = 0;
  // دفّة (صدمة عائق)
  if (W.push) { const [x, z] = collide(me.g.position.x + W.push.vx * dt, me.g.position.z + W.push.vz * dt, y); me.g.position.x = x; me.g.position.z = z; W.push.t -= dt; if (W.push.t <= 0) W.push = null; }
  // النطة والجاذبية
  const g = groundAt(me.g.position.x, me.g.position.z, y), onG = y <= g.h + .03;
  if (g.h > y && g.h - y < .62) y = g.h; // درجة صغيرة تطلعها
  if (MGC.isCamel()) W.jumpReq = false; // الجمل ما ينط
  if (W.jumpReq && onG) { W.vy = 7.2; try { sfx('pop'); } catch {} }
  W.jumpReq = false;
  W.vy = (W.vy || 0) - 20 * dt; y += W.vy * dt;
  if (y <= g.h) { if (g.b && W.vy < -2) { W.vy = g.b; try { sfx('pop'); } catch {} } else { y = g.h; W.vy = 0; } }
  if (y < -30) y = -30;
  me.y = y; me.g.position.y = y;
  if (y > g.h + .25) a = a === 3 ? 3 : 2;
  if (me.camel) a = 7;
  setAnim(me, a); sendMove(me, a);
  // قريب من باب لعبة؟
  if (W.zone === 'plaza') {
    let best = null; for (const p of W.portals) { const d = Math.hypot(p.x - me.g.position.x, p.z - me.g.position.z); if (d < 2.2 && (!best || d < best.d)) best = { ...p, d }; }
    const door = W.homeDoor && Math.hypot(W.homeDoor.x - me.g.position.x, W.homeDoor.z - me.g.position.z) < 2.2;
    const gate = W.cityDoor && Math.hypot(W.cityDoor.x - me.g.position.x, W.cityDoor.z - me.g.position.z) < 3 ? 'city' : '';
    const nt = !best && !door && !gate ? PL.near(me.g.position.x, me.g.position.z) : null;
    if ((best && best.g) !== (nearPortal && nearPortal.g) || (best && String(portalNear(best).length) !== $w('wPrompt').dataset.pn) || door !== nearDoor || gate !== nearGate || (nt && nt.id) !== (nearThing && nearThing.id)) { nearPortal = best; nearDoor = door; nearGate = gate; nearThing = nt; prompt(); }
  } else if (W.zone === 'city') {
    const gate = Math.hypot(GATE.x - me.g.position.x, GATE.z - me.g.position.z) < 3.2 ? 'plaza' : '';
    const shp = gate ? null : nearShop(me.g.position.x, me.g.position.z);
    if (gate !== nearGate || nearPortal || nearDoor || (shp && shp.i) !== (nearShopI && nearShopI.i)) { nearGate = gate; nearPortal = null; nearDoor = false; nearShopI = shp; prompt(); }
  } else if (nearPortal || nearDoor || nearGate || nearThing || nearShopI) { nearPortal = null; nearDoor = false; nearGate = ''; nearThing = null; nearShopI = null; prompt(); }
  const kb = $w('wKick'), canKick = MGC.kickable() || (W.zone === 'plaza' && PL.ballNear(me.g.position.x, me.g.position.z));
  if (kb.hidden === canKick) kb.hidden = !canKick;
}
function sendMove(me, a) { // نرسل ١٠ بالثانية لو تغيّر شي
  const now = performance.now(), sig = `${me.g.position.x.toFixed(2)},${me.g.position.z.toFixed(2)},${(me.y || 0).toFixed(2)},${a}`;
  if (now - W.sendT > 95 && sig !== W.lastSent) { W.sendT = now; W.lastSent = sig; send({ t: 'wmv', x: me.g.position.x, z: me.g.position.z, y: me.y || 0, ry: me.g.rotation.y, a }); }
}
function prompt() {
  const p = $w('wPrompt');
  if (nearPortal) { const ns = portalNear(nearPortal); p.innerHTML = `<b>${ES(gname(nearPortal.g))}</b>${ns.length ? `<small class="wpn">معك: ${ns.slice(0, 4).map(ES).join('، ')}${ns.length > 4 ? ' و' + (ns.length - 4) : ''}</small><button class="wb y" id="wGo">ادخلوا سوا (${ns.length + 1})</button>` : '<button class="wb y" id="wGo">سوّ غرفة والعب</button>'}`; p.classList.add('on'); p.dataset.pn = ns.length; $w('wGo').onclick = () => ns.length ? send({ t: 'wport', g: nearPortal.g }) : playGame(nearPortal.g); }
  else if (nearDoor) { p.innerHTML = `<b>بيتك</b><button class="wb y" id="wGo">ادخل</button>`; p.classList.add('on'); $w('wGo').onclick = () => $w('wHomeB').click(); }
  else if (nearGate) { p.innerHTML = `<b>${nearGate === 'city' ? 'مدينة ترتيب' : 'الساحة'}</b><button class="wb y" id="wGo">${nearGate === 'city' ? 'ادخل المدينة' : 'ارجع للساحة'}</button>`; p.classList.add('on'); $w('wGo').onclick = () => go(nearGate); }
  else if (W.ride) { p.innerHTML = `<b>${W.ride === 'camel' ? 'راكب الجمل' : 'تتمرجح'}</b><button class="wb" id="wGo">انزل</button>`; p.classList.add('on'); $w('wGo').onclick = () => { W.jumpReq = true; }; }
  else if (nearShopI && W.zone === 'city') { const o = W.souq && W.souq.shops[nearShopI.i]; p.innerHTML = `<b>${o ? ES(o.title || 'دكان ' + o.n) : 'دكان للبيع · ' + N((W.souq && W.souq.price) || 800)}</b><button class="wb y" id="wGo">${o ? 'شوف الدكان' : 'اشترِه'}</button>`; p.classList.add('on'); const sh = nearShopI; $w('wGo').onclick = () => shopPanel(sh); }
  else if (nearThing) { p.innerHTML = `<b>${nearThing.title}</b><button class="wb y" id="wGo">${nearThing.btn}</button>`; p.classList.add('on'); $w('wGo').onclick = () => useThing(nearThing.id); }
  else p.classList.remove('on');
}
async function useThing(id) {
  if (id === 'camel' || id === 'swing') { W.ride = id; W.emote = 0; prompt(); return; }
  if (id === 'coffee') { const me = W.P.get(W.me); if (me) { const a = Math.atan2(PL.COFFEE.x - me.g.position.x, PL.COFFEE.z - me.g.position.z); me.g.rotation.y = a; } W.emote = 6; W.emoteT = performance.now() + 60000; send({ t: 'wsay', x: ['صبّ القهوة', 'يا هلا بالقهوة', 'سمّ'][(Math.random() * 3) | 0] }); return; }
  if (id === 'chest') {
    const r = await post('/api/world/daily', {}).catch(e => ({ err: 'صار خطأ' }));
    if (r.ok) { PL.chestOpen(true); setTimeout(() => PL.chestOpen(false), 4000); toast(`صندوق اليوم: +${N(r.c)} رصيد`); try { sfx('win'); } catch {} W.bal = r.bal; } else toast(r.err || 'جرّب بعدين');
  }
}
// مين واقف معك عند البوابة (عشان تدخلون سوا)
function portalNear(pt) { const L = []; for (const o of W.P.values()) if (o.id !== W.me && Math.hypot(o.g.position.x - pt.x, o.g.position.z - pt.z) < 4) L.push(o.n || 'لاعب'); return L; }
function playGame(g) {
  close();
  try { pickGame(g); } catch {}
  const nm = typeof myName === 'function' && myName();
  if (nm) document.getElementById('create').click(); else { toast('اكتب اسمك وبعدين «سوّ غرفة»'); const n = document.getElementById('name'); if (n) n.focus(); }
}
function updateRemote(dt) {
  for (const o of W.P.values()) {
    if (o.id !== W.me) {
      const k = Math.min(1, dt * 10); o.g.position.x += (o.tx - o.g.position.x) * k; o.g.position.z += (o.tz - o.g.position.z) * k; o.g.position.y += ((o.ty || 0) - o.g.position.y) * k;
      let d = o.try - o.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.g.rotation.y += d * k;
      if (o.na != null) setAnim(o, o.na);
    }
    o.ch.update(dt);
  }
}
function camFollow(dt) {
  const me = W.P.get(W.me); if (!me) return;
  const t = me.g.position, D = W.edit ? Math.max(W.dist, 11) : W.dist, P = W.edit ? Math.max(W.pitch, .9) : W.pitch;
  const want = new T.Vector3(t.x - Math.sin(W.yaw) * Math.cos(P) * D, 1.5 + Math.sin(P) * D, t.z - Math.cos(W.yaw) * Math.cos(P) * D);
  if (W.zone === 'city' && W.dist < 30) { // الكاميرا ما تدخل البيوت ولا تطلع برا السور
    const L = CITY_H - .8, fx = t.x, fy = 1.5, fz = t.z; let k = 1;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14, px = fx + (want.x - fx) * u, py = fy + (want.y - fy) * u, pz = fz + (want.z - fz) * u;
      let hit = Math.abs(px) > L || Math.abs(pz) > L;
      if (!hit) for (const b of W.boxes) if (py < (b.h || 99) && px > b.x0 - .3 && px < b.x1 + .3 && pz > b.z0 - .3 && pz < b.z1 + .3) { hit = true; break; }
      if (hit) { k = Math.max(.12, (i - 1) / 14); break; }
    }
    if (k < 1) want.set(fx + (want.x - fx) * k, fy + (want.y - fy) * k, fz + (want.z - fz) * k);
  }
  want.y += t.y; W.cam.position.lerp(want, Math.min(1, dt * 8)); W.cam.lookAt(t.x, t.y + (me.camel ? 3 : 1.4), t.z);
}
function tags() {
  const w = innerWidth, h = innerHeight;
  for (const o of W.P.values()) {
    tmpV.set(o.g.position.x, o.g.position.y + (o.camel ? 4.7 : 2.65), o.g.position.z).project(W.cam);
    const vis = !MGC.tagHidden(o.id) && tmpV.z < 1 && Math.abs(tmpV.x) < 1.2 && Math.abs(tmpV.y) < 1.2 && o.g.position.distanceTo(W.cam.position) < 40;
    o.tag.style.display = vis ? '' : 'none';
    if (vis) o.tag.style.transform = `translate(${(tmpV.x + 1) / 2 * w}px,${(1 - tmpV.y) / 2 * h}px) translate(-50%,-100%)`;
    o.tag.style.left = '0'; o.tag.style.top = '0';
  }
}
function loop() {
  if (!W.open) return; W.raf = requestAnimationFrame(loop);
  const dt = Math.min(.05, W.clock.getDelta()), t = performance.now() / 1000;
  if (!W.scene) return;
  step(dt); updateRemote(dt); camFollow(dt); fpsWatch(dt);
  for (const o of W.P.values()) { if (o.pet) PL.petStep(o.pet, o, dt); if (o.camel) { const sp = Math.hypot(o.g.position.x - o.lx, o.g.position.z - o.lz) / Math.max(dt, 1e-3); o.lx = o.g.position.x; o.lz = o.g.position.z; o.csp = (o.csp || 0) + (sp - (o.csp || 0)) * Math.min(1, dt * 6); o.camel.walk(performance.now(), o.csp > .4 ? o.csp : 0); setAnim(o, 7); } }
  if (MGC.isGame(W.zone)) MGC.update(dt); else if (W.zone === 'plaza') PL.update(dt);
  for (const f of W.fireLights) { f.L.intensity = (f.L.userData.b || (f.L.userData.b = f.L.intensity)) * (.85 + Math.random() * .3); f.fl.scale.y = .9 + Math.sin(t * 13 + f.L.id) * .12; }
  if (W.jet) W.jet.scale.y = 1 + Math.sin(t * 6) * .08;
  for (const p of W.portals) p.glow.material.opacity = .28 + Math.sin(t * 2.4 + p.x) * .1 + (nearPortal && nearPortal.g === p.g ? .25 : 0);
  W.ren.render(W.scene, W.cam); tags();
}

// ---------- دكاكين السوق: كل لاعب يشتري دكان ويعرض فيه أحلى ٣ رسومات له ----------
async function loadSouq() {
  const d = await fetch('/api/world/souq').then(r => r.json()).catch(() => null); if (!d || W.zone !== 'city') return;
  W.souq = d; if (W.souqG) { W.scene.remove(W.souqG); W.souqG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); }
  const G = W.souqG = new T.Group(), ld = new T.TextureLoader(), frame = new T.MeshLambertMaterial({ color: 0x5a3a1e }), fg = new T.BoxGeometry(1, 1, .06);
  for (const sh of SHOPS) {
    const o = d.shops[sh.i], fz = sh.z + sh.s * 1.86, ry = sh.s > 0 ? 0 : Math.PI;
    const txt = o ? (o.title || 'دكان ' + o.n) : 'للبيع · ' + N(d.price);
    const sg = new T.Mesh(new T.PlaneGeometry(3.6, .55), new T.MeshBasicMaterial({ map: label(txt.slice(0, 22), o ? '#f0c65a' : '#e9dcc2', 512, 80) })); sg.position.set(sh.x, 3.62, fz + sh.s * .03); sg.rotation.y = ry; G.add(sg);
    if (!o) continue;
    (o.arts || []).forEach((a, k) => {
      const px = sh.x + [-1.45, 1.45, 0][k], py = [1.85, 1.85, 2.55][k], sz = k < 2 ? .85 : .6;
      const fr = new T.Mesh(fg, frame); fr.scale.set(sz + .1, sz + .1, 1); fr.position.set(px, py, fz); fr.rotation.y = ry; G.add(fr);
      const tex = ld.load(`/gal/${encodeURIComponent(a.d)}/${a.i}.img`); tex.colorSpace = T.SRGBColorSpace;
      const pic = new T.Mesh(new T.PlaneGeometry(sz, sz * .75), new T.MeshBasicMaterial({ map: tex })); pic.position.set(px, py, fz + sh.s * .04); pic.rotation.y = ry; G.add(pic);
    });
  }
  W.scene.add(G);
}
function nearShop(x, z) { let b = null; for (const sh of SHOPS) { const d = Math.hypot(sh.x - x, sh.z + sh.s * 3.3 - z); if (d < 1.9 && (!b || d < b.d)) b = { ...sh, d }; } return b; }
async function shopPanel(sh) {
  const d = W.souq || {}, o = d.shops && d.shops[sh.i];
  if (!o) {
    const mine = d.shops && Object.values(d.shops).some(x => x.pid === W.pid);
    panel(`<h3>دكان للبيع</h3><p>اشترِ هذا الدكان بـ ${N(d.price || 800)} نقطة، واسمك يطلع فوقه، وأحلى ٣ رسومات لك بالمرسم تنعرض فيه لكل اللي يمرّون بالسوق.</p>${mine ? '<small>عندك دكان، كل لاعب له دكان واحد بس</small>' : '<button class="wb y" id="wBuyShop">اشترِ الدكان</button>'}`);
    if ($w('wBuyShop')) $w('wBuyShop').onclick = async () => { const r = await post('/api/world/souq/buy', { i: sh.i }).catch(() => ({ err: 'صار خطأ' })); if (r.err) return toast(r.err); try { sfx('coin'); } catch {} toast('مبروك الدكان! ارسم بالمرسم وأحلى رسوماتك تنعرض فيه'); panel(null); loadSouq(); };
    return;
  }
  const own = W.pid && o.pid === W.pid;
  panel(`<h3>${ES(o.title || 'دكان ' + o.n)}</h3><p style="margin:0 0 8px">صاحبه: ${ES(o.n)}</p>${o.arts.length ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${o.arts.map(a => `<img src="/gal/${encodeURIComponent(a.d)}/${a.i}.img" alt="" style="width:100%;border-radius:8px;border:1px solid #c9a24a55">`).join('')}</div>` : '<small>ما عنده رسومات بالمعرض للحين</small>'}
    <div class="wopts" style="margin-top:10px"><a class="wb y" href="/gallery.html?pid=${encodeURIComponent(o.pid)}" target="_blank" rel="noopener" style="text-decoration:none">كل رسوماته</a></div>
    ${own ? `<div class="wrow" style="margin-top:10px"><span>اسم الدكان</span><div class="wopts"><input id="wShopT" maxlength="22" value="${ES(o.title || '')}" placeholder="مثلاً: رسومات علي" style="flex:1;min-width:0"><button class="wb" id="wShopS">احفظ</button></div></div>` : ''}`);
  if ($w('wShopS')) $w('wShopS').onclick = async () => { const r = await post('/api/world/souq/title', { title: $w('wShopT').value.trim() }).catch(() => ({ err: 'صار خطأ' })); if (r.err) return toast(r.err); toast('انحفظ'); panel(null); loadSouq(); };
}

// ---------- وضع التصوير ----------
function photoUI($) {
  const o = W.ui, z = $('wPZoom');
  $('wPhotoB').onclick = () => { panel(null); o.classList.add('photo'); W.photo = true; z.value = W.dist; };
  $('wPExit').onclick = () => { o.classList.remove('photo', 'notag'); W.photo = false; panel(null); W.emote = 0; };
  $('wPNames').onclick = e => { const h = o.classList.toggle('notag'); e.target.textContent = 'الأسماء: ' + (h ? 'مخفية' : 'تطلع'); };
  z.oninput = () => { W.dist = +z.value; };
  o.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => { const v = +b.dataset.pose; W.emote = v; W.emoteT = performance.now() + (v ? 6e5 : 0); });
  $('wSnap').onclick = snap;
}
function snap() {
  W.ren.render(W.scene, W.cam); // نرسم ونقرا بنفس اللحظة عشان الصورة ما تطلع فاضية
  const src = W.ren.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const s = c.width / innerWidth;
  if (!W.ui.classList.contains('notag')) { // الأسماء فوق الروس
    x.textAlign = 'center'; x.font = `800 ${14 * s}px Tajawal, sans-serif`;
    for (const p of W.P.values()) { tmpV.set(p.g.position.x, p.g.position.y + 2.65, p.g.position.z).project(W.cam); if (tmpV.z > 1 || Math.abs(tmpV.x) > 1 || Math.abs(tmpV.y) > 1) continue;
      const px = (tmpV.x + 1) / 2 * c.width, py = (1 - tmpV.y) / 2 * c.height; x.lineWidth = 4 * s; x.strokeStyle = '#0f1a14'; x.strokeText(p.n, px, py); x.fillStyle = p.id === W.me ? '#f0c65a' : '#fff'; x.fillText(p.n, px, py); }
  }
  const f = Math.max(18, c.width / 38); x.font = `900 ${f}px Tajawal, sans-serif`; x.textAlign = 'left'; x.lineWidth = f / 5; x.strokeStyle = '#0f1a14cc';
  x.strokeText('ترتيب', f * .8, c.height - f * .8); x.fillStyle = '#f0c65a'; x.fillText('ترتيب', f * .8, c.height - f * .8);
  try { sfx('pop'); } catch {}
  c.toBlob(b => {
    if (!b) return toast('ما قدرنا نصوّر');
    const u = URL.createObjectURL(b);
    panel(`<div class="wshot"><h3>صورتك</h3><img src="${u}" alt=""><div class="wopts"><a class="wb y" download="tarteeb-world.png" href="${u}" style="text-decoration:none">نزّلها</a>${navigator.canShare ? '<button class="wb" id="wShare">شاركها</button>' : ''}<button class="wb" id="wAgain">صوّر ثاني</button></div></div>`);
    const sh = $w('wShare'); if (sh) sh.onclick = () => { const fl = new File([b], 'tarteeb-world.png', { type: 'image/png' }); if (navigator.canShare({ files: [fl] })) navigator.share({ files: [fl], title: 'عالم ترتيب' }).catch(() => {}); else toast('جهازك ما يدعم المشاركة، نزّلها'); };
    $w('wAgain').onclick = () => panel(null);
  }, 'image/png');
}

// ---------- لوحات: الشخصية، البيوت، الأثاث ----------
async function lookPanel() {
  const me = await post('/api/world/me', {}).catch(() => ({})), own = new Set(me.own || []);
  const cur = W.P.get(W.me); let L = Object.assign({}, cur ? cur.ch.look : AV.DEF), tab = 0;
  const TABS = [['الوجه', [['g', 'الجسم'], ['sk', 'البشرة', AV.SKIN], ['ey', 'العيون'], ['ec', 'لون العيون', AV.EYEC], ['br', 'الحواجب'], ['mo', 'الفم'], ['bd', 'اللحية']]],
    ['الشعر والراس', [['hr', 'الشعر'], ['hc', 'لون الشعر', AV.HAIRC], ['hd', 'على الراس'], ['hdc', 'لون الشيلة والكاب والسماعات', AV.HDC]]],
    ['اللبس', [['ok', 'اللبس'], ['oc', 'اللون الأساسي', AV.OCOL], ['o2', 'اللون الثاني (البشت، البنطلون، الجاكيت)', AV.O2], ['lw', 'تحت (مع الهودي والتيشيرت والجاكيت والرياضي)']]],
    ['الجزمة والإكسسوارات', [['sh', 'الجزمة'], ['sc', 'لون الجزمة', AV.SHOEC], ['gl', 'نظارة'], ['bg', 'شنطة'], ['bgc', 'لون الشنطة', AV.HDC], ['pet', 'حيوان أليف (ينشرى بالرصيد)']]]];
  const PETID = [null, 'pet:cat', 'pet:falcon', 'pet:gazelle', 'pet:sheep'], pets = new Set(me.pets || []);
  const locked = (k, i) => { if (k === 'pet') return i > 0 && !pets.has(PETID[i]); const n = AV.NEED[k + ':' + i]; return n && !own.has(n); };
  const draw = () => {
    panel(`<h3>شخصيتي</h3><div class="wopts" style="margin-bottom:8px">${TABS.map((t, i) => `<button data-tab="${i}" class="${i === tab ? 'on' : ''}">${t[0]}</button>`).join('')}</div>
      ${TABS[tab][1].map(([k, t, cols]) => `<div class="wrow"><span>${t}</span><div class="wopts">${(cols || AV.OPTS[k]).map((v, i) => !cols && k === 'hd' && i === 10 && !own.has('av:helmet') && !window.S2ON ? '' : cols ? `<button class="sw${L[k] === i ? ' on' : ''}" data-k="${k}" data-v="${i}" style="background:${v}"></button>` : `<button data-k="${k}" data-v="${i}" class="${L[k] === i ? 'on' : ''}${locked(k, i) ? ' lock' : ''}">${ES(v)}${locked(k, i) ? (k === 'pet' ? ' · ' + PL.PET_P[i] : ' ●') : ''}</button>`).join('')}</div></div>`).join('')}
      <small style="display:block;margin:6px 0 10px;opacity:.75">● ينفتح من باس الموسم أو الرانك (اضغط عليه تعرف وش شرطه)</small><div class="wopts"><button id="wRnd">عشوائي</button><button class="on" id="wSaveLook">احفظ</button></div>`);
    W.ui.querySelectorAll('#wPanel [data-tab]').forEach(b => b.onclick = () => { tab = +b.dataset.tab; draw(); });
    W.ui.querySelectorAll('#wPanel [data-k]').forEach(b => b.onclick = async () => {
      if (b.classList.contains('lock')) {
        if (b.dataset.k === 'pet') { const v = +b.dataset.v, c = PL.PET_P[v]; if (!confirm(`تشتري «${AV.OPTS.pet[v]}» بـ ${c} نقطة؟ رصيدك ${me.bal || 0}`)) return; const r = await post('/api/world/pet', { p: v }).catch(() => ({ err: 'صار خطأ' })); if (r.err) return toast(r.err); try { sfx('coin'); } catch {} me.bal = r.bal; pets.add(PETID[v]); L.pet = v; preview(); draw(); return toast('صار عندك ' + AV.OPTS.pet[v] + '، احفظ شخصيتك'); }
        return toast(AV.HOW[AV.NEED[b.dataset.k + ':' + b.dataset.v]] || 'ينفتح من باس الموسم');
      }
      L[b.dataset.k] = +b.dataset.v; preview(); draw(); });
    $w('wRnd').onclick = () => { for (const k in AV.LIM) { let v, n = 0; do { v = Math.floor(Math.random() * AV.LIM[k]); } while (locked(k, v) && ++n < 20); L[k] = locked(k, v) ? 0 : v; } if (L.g) { L.bd = 0; } preview(); draw(); };
    $w('wSaveLook').onclick = () => { LS.set('tarteeb-wav', L); send({ t: 'wlook', look: L }); panel(null); toast('انحفظت شخصيتك'); };
  };
  const preview = () => { const o = W.P.get(W.me); if (!o) return; const p = { id: o.id, n: o.n, look: L, x: o.g.position.x, z: o.g.position.z, ry: o.g.rotation.y, a: 0, rk: o.rk, tt: o.tt, tb: o.tb, ctt: o.ctt }; removePlayer(o.id); addPlayer(p); W.yaw = p.ry + Math.PI; };
  draw(); W.yaw = (cur ? cur.g.rotation.y : 0) + Math.PI; W.dist = 4.5; W.pitch = .2;
}
async function homesPanel() {
  const d = await fetch('/api/world/homes').then(r => r.json()).catch(() => ({ list: [] }));
  const ps = [...W.P.values()].filter(o => o.pid && o.id !== W.me);
  panel(`<h3>البيوت</h3>${ps.length ? `<div class="wrow"><span>اللي بالمكان معك</span><div class="wopts">${ps.map(o => `<button data-h="${o.pid}">بيت ${ES(o.n)}</button>`).join('')}</div></div>` : ''}
    <div class="wrow"><span>أحلى البيوت (حسب القلوب)</span>${d.list.length ? `<div class="wopts">${d.list.map(x => `<button data-h="${x.pid}">${ES(x.n)} ♥ ${N(x.likes)}</button>`).join('')}</div>` : '<small>محد أخذ قلوب للحين، زيّن بيتك وخل الناس يزورونه</small>'}</div>
    ${W.pid ? '<button class="wb y" id="wMine">بيتي</button>' : ''}`);
  W.ui.querySelectorAll('#wPanel [data-h]').forEach(b => b.onclick = () => go('h:' + b.dataset.h));
  if ($w('wMine')) $w('wMine').onclick = () => go('h:' + W.pid);
}
async function furnPanel() {
  const me = await post('/api/world/me', {}).catch(() => ({})); const owned = new Set(me.furn || []); W.bal = me.bal;
  W.edit = W.edit || {}; $w('wEdit').classList.add('on');
  const F = W.meta.furn.filter(f => !f.deco || f.deco === W.deco || owned.has(f.id));
  panel(`<h3>زيّن بيتك</h3><small style="display:block;margin-bottom:8px">اختار غرض وحطه بالأرض. اضغط على غرض موجود عشان تلفه أو تشيله. رصيدك ${N(W.bal || 0)}</small>
    <div class="wfurn">${F.map(f => { const has = !f.c || owned.has(f.id); return `<button data-f="${f.id}" class="${has ? '' : 'buy'}${W.edit.f === f.id ? ' on' : ''}">${ES(f.n)}<small>${has ? (f.c ? 'عندك' : 'مجاني') : N(f.c) + ' نقطة'}</small></button>`; }).join('')}</div>`);
  W.ui.querySelectorAll('#wPanel [data-f]').forEach(b => b.onclick = async () => {
    const f = W.meta.furn.find(x => x.id === b.dataset.f);
    if (f.c && !owned.has(f.id)) { if (!confirm(`تشتري «${f.n}» بـ ${f.c} نقطة؟`)) return; const r = await post('/api/world/buy', { f: f.id }); if (r.err) return toast(r.err); try { sfx('coin'); } catch {} return furnPanel(); }
    startPlace(f.id); W.ui.querySelectorAll('#wPanel [data-f]').forEach(x => x.classList.toggle('on', x === b));
  });
}
const ray = new T.Raycaster(), mouse = new T.Vector2();
async function startPlace(fid) { stopPlace(); W.edit.f = fid; W.edit.sel = null; const g = await furnObj(fid); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .55; } }); W.edit.ghost = g; W.edit.r = 0; W.scene.add(g); if (W.mob) { const me = W.P.get(W.me); g.position.set(me.g.position.x + Math.sin(me.g.rotation.y) * 1.6, 0, me.g.position.z + Math.cos(me.g.rotation.y) * 1.6); } }
function stopPlace() { if (W.edit && W.edit.ghost) { W.scene.remove(W.edit.ghost); W.edit.ghost = null; } }
function floorHit(e) { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mouse, W.cam); const h = ray.intersectObject(W.floor); return h[0] ? h[0].point : null; }
function hoverPlace(e) { if (!W.edit || !W.edit.ghost || !W.floor) return; const p = floorHit(e); if (p) W.edit.ghost.position.set(Math.round(p.x * 2) / 2, 0, Math.round(p.z * 2) / 2); }
function tap(e) {
  if (!W.edit || W.zone === 'plaza') return;
  if (e.target !== W.ren.domElement) return;
  if (W.edit.ghost) { if (W.mob) { const p = floorHit(e); if (p) W.edit.ghost.position.set(Math.round(p.x * 2) / 2, 0, Math.round(p.z * 2) / 2); } send({ t: 'whome', op: 'add', f: W.edit.f, x: W.edit.ghost.position.x, z: W.edit.ghost.position.z, r: W.edit.r || 0 }); try { sfx('pop'); } catch {} return; }
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mouse, W.cam);
  const objs = [...W.furnObjs.values()], h = ray.intersectObjects(objs, true);
  if (h[0]) { let o = h[0].object; while (o && !o.userData.i) o = o.parent; if (o) { W.edit.sel = o.userData.i; toast('اخترت الغرض: لفّه أو شيله'); } }
  else if (W.edit.sel) { const p = floorHit(e), it = W.home.items.find(q => q.i === W.edit.sel); if (p && it) send({ t: 'whome', op: 'mv', i: it.i, x: Math.round(p.x * 2) / 2, z: Math.round(p.z * 2) / 2, r: it.r || 0 }); }
}

// ---------- فتح وسكر ----------
export async function open(zone = 'plaza') {
  ui(); W.ui.style.display = ''; W.open = true; try { document.activeElement && document.activeElement.blur(); } catch {} $w('wLoad').style.display = 'grid';
  document.body.classList.add('wopen');
  try {
    W.meta = W.meta || await fetch('/api/world/meta').then(r => r.json());
    if (new URLSearchParams(location.search).get('deco')) W.meta.deco = new URLSearchParams(location.search).get('deco');
  } catch (e) { $w('wLoad').innerHTML = 'ما قدرنا نحمّل العالم<small>جرّب مرة ثانية</small>'; return; }
  initGL(); W.clock.getDelta(); AV.setCam(W.cam);
  try { await AV.load(); } catch (e) { $w('wLoad').innerHTML = 'ما قدرنا نحمّل الشخصيات<small>جرّب مرة ثانية</small>'; return; }
  window.worldNet = net;
  cancelAnimationFrame(W.raf); loop();
  go(zone);
}
export function close() {
  const rb = window.realmBack; if (rb) setTimeout(rb, 0); W.open = false; cancelAnimationFrame(W.raf); if (W.ui) W.ui.style.display = 'none'; document.body.classList.remove('wopen');
  try { send({ t: 'wleave' }); } catch {}
  for (const id of [...W.P.keys()]) removePlayer(id);
}
export const _W = W; // للاختبار
