// ================= عالم ترتيب — ساحة ثري دي + بيت لكل لاعب =================
// موديول ES ينحمّل بس لما تضغط «عالم ترتيب» (openWorld بـ app.js). الشخصيات من haunt-chars.js، والسيرفر world.js (رسائل w*).
import * as T from './vendor/three.module.min.js';
import * as HC from './haunt-chars.js';

const W = { ren: null, scene: null, cam: null, clock: new T.Clock(), raf: 0, open: false, me: null, P: new Map(), meta: null, zone: '', home: null, deco: 'none',
  keys: {}, stick: { x: 0, y: 0, on: false }, yaw: Math.PI, pitch: .42, dist: 7, colliders: [], portals: [], furnObjs: new Map(), edit: null, sendT: 0, lastSent: '', ui: null, glbCache: {}, fireLights: [], waters: [], mob: matchMedia('(pointer:coarse)').matches };
const ANIMS = ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Dance_Loop', 'Spell_Simple_Idle_Loop', 'Crouch_Fwd_Loop'];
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
#wOv .wedit{position:absolute;bottom:70px;left:50%;transform:translateX(-50%);display:none;gap:6px}#wOv .wedit.on{display:flex}
@media (max-width:600px){#wOv .wb{padding:5px 9px;font-size:.92rem}#wOv .wpanel{top:auto;bottom:10px;height:52%;right:10px;left:10px;width:auto}}
`;
function ui() {
  if (W.ui) return W.ui;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const o = document.createElement('div'); o.id = 'wOv'; o.className = W.mob ? 'mob' : '';
  o.innerHTML = `<div class="wtags" id="wTags"></div>
    <div class="wtop"><button class="wb r" id="wExit">طلوع</button><span class="wzone" id="wZone">الساحة</span><span class="wsp"></span>
      <button class="wb" id="wPlaza" hidden>الساحة</button><button class="wb" id="wHomeB">بيتي</button><button class="wb" id="wHomes">البيوت</button><button class="wb y" id="wLookB">شخصيتي</button><button class="wb" id="wLike" hidden>♥ ٠</button><button class="wb y" id="wEditB" hidden>زيّن</button></div>
    <div class="wemo"><button class="wb" data-emo="4">رقصة</button><button class="wb" data-emo="5">تحية</button><button class="wb" data-emo="6">قعدة</button></div>
    <form class="wbot" id="wSay"><input id="wSayIn" maxlength="80" placeholder="قل شي…" autocomplete="off"><button class="wb y">قول</button></form>
    <div class="wstick" id="wStick"><i></i></div><button class="wb wrun" id="wRun">ركض</button>
    <div class="wpanel" id="wPanel"></div><div class="wprompt" id="wPrompt"></div>
    <div class="wedit" id="wEdit"><button class="wb" id="wRot">لف</button><button class="wb r" id="wDel">شيل</button><button class="wb y" id="wDone">تم</button></div>
    <div class="wload" id="wLoad">عالم ترتيب<small>نجهّز العالم…</small></div>`;
  document.body.appendChild(o); W.ui = o;
  const $ = id => o.querySelector('#' + id);
  $('wExit').onclick = close;
  $('wPlaza').onclick = () => go('plaza');
  $('wHomeB').onclick = () => { if (!W.pid) return toast('العب جولة وحدة أول عشان يصير لك بيت'); go('h:' + W.pid); };
  $('wHomes').onclick = homesPanel;
  $('wLookB').onclick = lookPanel;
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
function initGL() {
  if (W.ren) return;
  const ren = W.ren = new T.WebGLRenderer({ antialias: !W.mob, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, W.mob ? 1.3 : 1.75)); ren.outputColorSpace = T.SRGBColorSpace;
  ren.shadowMap.enabled = !W.mob; ren.shadowMap.type = T.PCFSoftShadowMap;
  W.ui.prepend(ren.domElement);
  W.cam = new T.PerspectiveCamera(55, 1, .1, 400);
  const rs = () => { const w = innerWidth, h = innerHeight; ren.setSize(w, h); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); };
  addEventListener('resize', rs); rs();
  // الكاميرا: سحب يلف، عجلة/قرصة تقرّب
  const cv = ren.domElement; let drag = null, pinch = null, moved = 0;
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && W.stick.on && e.clientX < innerWidth / 2) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = 0; });
  addEventListener('pointermove', e => { if (W.edit) hoverPlace(e); if (!drag || e.pointerId !== drag.id || pinch) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; W.yaw -= dx * .006; W.pitch = Math.max(.08, Math.min(1.2, W.pitch + dy * .004)); });
  addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) { if (moved < 8) tap(e); drag = null; } });
  cv.addEventListener('wheel', e => { W.dist = Math.max(3, Math.min(16, W.dist + e.deltaY * .01)); }, { passive: true });
  cv.addEventListener('touchstart', e => { if (e.touches.length === 2) { pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); drag = null; } }, { passive: true });
  cv.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); W.dist = Math.max(3, Math.min(16, W.dist * pinch / d)); pinch = d; } }, { passive: true });
  cv.addEventListener('touchend', () => { pinch = null; });
  addEventListener('keydown', e => { if (!W.open || (e.target.tagName === 'INPUT' && W.ui.contains(e.target))) return; W.keys[e.key.toLowerCase()] = 1; if (e.key === 'Enter') { $w('wSayIn').focus(); e.preventDefault(); } if (e.key === 'Escape') { if (W.edit) $w('wDone').click(); else panel(null); } });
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
  const sc = W.scene = new T.Scene(); W.colliders = []; W.portals = []; W.fireLights = []; W.waters = [];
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
  const sc = W.scene = new T.Scene(); W.colliders = []; W.portals = []; W.fireLights = []; W.waters = []; W.furnObjs = new Map();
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
const glb = f => W.glbCache[f] || (W.glbCache[f] = HC.loadGLB('haunt/props/' + f + '.glb').then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g.scene; }));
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
const ACCN = { hd: 0, ey: 0, bd: 0 };
function accessories(acc) {
  const g = { head: new T.Group(), body: new T.Group() }; acc = acc || ACCN;
  const white = lam(0xf6f2ea), red = new T.MeshLambertMaterial({ map: ctex(64, 64, (x) => { x.fillStyle = '#f2efe8'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#c4161c'; for (let i = 0; i < 64; i += 8) for (let j = 0; j < 64; j += 8) if ((i + j) % 16 === 0) x.fillRect(i, j, 6, 6); }) }), black = lam(0x141414);
  if (acc.hd === 1 || acc.hd === 3) { // شماغ + عقال
    const m = acc.hd === 3 ? red : white;
    const cap = new T.Mesh(new T.SphereGeometry(.135, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), m); cap.position.y = .035; g.head.add(cap);
    const drape = new T.Mesh(new T.CylinderGeometry(.14, .24, .34, 16, 1, true, Math.PI * .25, Math.PI * 1.5), new T.MeshLambertMaterial({ map: m.map || null, color: m.map ? 0xffffff : 0xf6f2ea, side: T.DoubleSide })); drape.position.set(0, -.12, -.01); g.head.add(drape);
    const ag = new T.Mesh(new T.TorusGeometry(.12, .018, 6, 20), black); ag.rotation.x = Math.PI / 2; ag.position.y = .1; g.head.add(ag);
  } else if (acc.hd === 2) { const c = new T.Mesh(new T.SphereGeometry(.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0x2a5bd7)); c.position.y = .04; g.head.add(c); const b = new T.Mesh(new T.CylinderGeometry(.1, .1, .015, 16, 1, false, -Math.PI / 2, Math.PI), lam(0x2a5bd7)); b.position.set(0, .045, .1); g.head.add(b); }
  else if (acc.hd === 4) { const c = new T.Mesh(new T.CylinderGeometry(.12, .11, .1, 10, 1, true), new T.MeshLambertMaterial({ color: 0xffc928, emissive: 0x4a3600, side: T.DoubleSide })); c.position.y = .14; g.head.add(c); for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.ConeGeometry(.03, .08, 4), lam(0xffc928)); s.position.set(Math.cos(i * 1.257) * .115, .22, Math.sin(i * 1.257) * .115); g.head.add(s); } }
  else if (acc.hd === 5) { const c = new T.Mesh(new T.SphereGeometry(.14, 14, 8, 0, Math.PI * 2, 0, Math.PI * .55), new T.MeshLambertMaterial({ color: 0xc4161c })); c.position.y = .03; g.head.add(c); const p = new T.Mesh(new T.SphereGeometry(.045, 8, 6), lam(0xffffff)); p.position.y = .17; g.head.add(p); }
  if (acc.ey) { const m = acc.ey === 2 ? black : new T.MeshLambertMaterial({ color: 0x9fd8ff, transparent: true, opacity: .5 }); for (const s of [-1, 1]) { const l = new T.Mesh(new T.CircleGeometry(.032, 14), m); l.position.set(s * .045, -.01, .125); g.head.add(l); const r = new T.Mesh(new T.TorusGeometry(.033, .006, 4, 14), black); r.position.copy(l.position); g.head.add(r); } const br = new T.Mesh(new T.BoxGeometry(.03, .006, .006), black); br.position.set(0, -.005, .127); g.head.add(br); }
  if (acc.bd === 1) { const b = new T.Mesh(new T.CylinderGeometry(.2, .36, 1.05, 18, 1, true, Math.PI * .62, Math.PI * 1.76), new T.MeshLambertMaterial({ color: 0x2a1c12, side: T.DoubleSide })); b.position.y = -.48; g.body.add(b); for (const s of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(.025, 1, .02), lam(0xc9a227)); t.position.set(s * .13, -.45, .2); t.rotation.z = s * -.12; g.body.add(t); } }
  else if (acc.bd === 2) { const b = new T.Mesh(new T.BoxGeometry(.32, .38, .16), lam(0xff8a1f)); b.position.set(0, -.12, -.2); g.body.add(b); }
  return g;
}
function nameTag(p) {
  const d = document.createElement('div'); d.className = 'wtag';
  const rkc = { br: '#c98a55', si: '#b8c2cc', go: '#ffc928', pl: '#5fd0c0', di: '#7fb2ff', le: '#ff5a7a' }[p.rk];
  d.innerHTML = `<span class="wbubs"></span>${p.tt ? `<small>${ES({ 'tt:rookie': 'لاعب جديد', 'tt:veteran': 'محارب قديم', 'tt:legend': 'أسطورة الموسم', 'tt:slegend': 'أسطوري موسم' }[p.tt] || '')}</small>` : ''}<b class="${p.id === W.me ? 'me' : ''}">${rkc ? `<i class="rkdot" style="background:${rkc}"></i>` : ''}${ES(p.n)}</b>`;
  $w('wTags').appendChild(d); return d;
}
function addPlayer(p) {
  if (W.P.has(p.id)) removePlayer(p.id);
  const ch = HC.makeChar(p.look || {}); const g = new T.Group(); g.add(ch.root); g.position.set(p.x, 0, p.z); g.rotation.y = p.ry;
  W.scene.add(g);
  const acc = accessories(p.acc); W.scene.add(acc.head); W.scene.add(acc.body);
  const o = { ...p, ch, g, acc, tag: nameTag(p), tx: p.x, tz: p.z, try: p.ry, anim: -1 };
  W.P.set(p.id, o); setAnim(o, p.a || 0); return o;
}
function removePlayer(id) { const o = W.P.get(id); if (!o) return; W.scene.remove(o.g); W.scene.remove(o.acc.head); W.scene.remove(o.acc.body); o.tag.remove(); W.P.delete(id); }
function setAnim(o, a) { if (o.anim === a) return; o.anim = a; o.ch.play(ANIMS[a] || ANIMS[0], .25, a === 1 ? 1.1 : 1); }
const tmpV = new T.Vector3(), tmpQ = new T.Quaternion(), upQ = new T.Quaternion();
function placeAcc(o) {
  const B = o.ch.bones, hd = B.Head, sp = B.spine_03 || B.spine_02;
  if (hd) { hd.getWorldPosition(tmpV); o.acc.head.position.copy(tmpV).add(new T.Vector3(0, .1, 0)); o.acc.head.rotation.set(0, o.g.rotation.y, 0); }
  if (sp) { sp.getWorldPosition(tmpV); o.acc.body.position.copy(tmpV).add(new T.Vector3(0, .18, 0)); o.acc.body.rotation.set(0, o.g.rotation.y, 0); }
}

// شكل افتراضي ثابت من الاسم (لين يختار شكله)
function hashLook(s) { let h = 7; for (const c of String(s || 'x')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return HC.cleanLook({ b: h % 2, s: (h >> 2) % HC.SKINS.length, h: 1 + (h >> 4) % (HC.HAIRS.length - 1), hc: (h >> 7) % 3, o: 4 + (h >> 10) % 3, c1: (h >> 12) % HC.PAL.length, c2: (h >> 16) % HC.PAL.length, bd: (h >> 20) % 2 }); }
// ---------- المناطق ----------
async function go(zone) {
  if (W.edit) { stopPlace(); W.edit = null; }
  panel(null); $w('wLoad').style.display = 'grid'; $w('wLoad').innerHTML = `عالم ترتيب<small>${zone === 'plaza' ? 'نروح الساحة…' : 'ندخل البيت…'}</small>`;
  send({ t: 'wjoin', zone, name: (typeof myName === 'function' && myName()) || (typeof DC !== 'undefined' && DC && DC.n) || '', dev: DEV, dtok: (typeof DC !== 'undefined' && DC && DC.tok) || null, look: LS.get('tarteeb-wlook') || hashLook((typeof myName === 'function' && myName()) || DEV), acc: LS.get('tarteeb-wacc') || { hd: 1, ey: 0, bd: 0 } });
}
function onState(m) {
  for (const id of [...W.P.keys()]) removePlayer(id);
  W.zone = m.zone; W.me = m.you; W.deco = new URLSearchParams(location.search).get('deco') || m.deco; W.home = m.home; W.pid = m.pid || W.pid; W.bal = m.bal;
  if (W.scene) W.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  if (m.zone === 'plaza') buildPlaza(); else buildHome();
  m.ps.forEach(addPlayer);
  const me = W.P.get(W.me); if (me) { W.yaw = me.g.rotation.y; }
  $w('wZone').textContent = m.zone === 'plaza' ? 'الساحة' : 'بيت ' + m.home.n;
  $w('wPlaza').hidden = m.zone === 'plaza';
  $w('wHomeB').hidden = !!(m.home && m.home.mine);
  $w('wEditB').hidden = !(m.home && m.home.mine);
  const lk = $w('wLike'); lk.hidden = !m.home || m.home.mine; if (m.home) { lk.textContent = `♥ ${N(m.home.likes)}`; lk.classList.toggle('y', !!m.home.liked); }
  $w('wLoad').style.display = 'none';
}
function net(m) {
  if (!W.open) return;
  if (m.t === 'wst') return onState(m);
  if (m.t === 'wadd') { if (W.scene) addPlayer(m.p); return; }
  if (m.t === 'wdel') return removePlayer(m.id);
  if (m.t === 'wp') { for (const [id, x, z, ry, a] of m.p) { if (id === W.me) continue; const o = W.P.get(id); if (o) { o.tx = x; o.tz = z; o.try = ry; o.na = a; } } return; }
  if (m.t === 'wsay') { const o = W.P.get(m.id); if (!o) return; const b = document.createElement('div'); b.className = 'wbub'; b.textContent = m.x; const box = o.tag.querySelector('.wbubs'); box.innerHTML = ''; box.appendChild(b); clearTimeout(o.bt); o.bt = setTimeout(() => b.remove(), 6000); try { sfx('pop'); } catch {} return; }
  if (m.t === 'wlk') { const o = W.P.get(m.id); if (o) { const p = { id: o.id, n: o.n, look: m.look, acc: m.acc, x: o.g.position.x, z: o.g.position.z, ry: o.g.rotation.y, a: o.anim, rk: o.rk, tt: o.tt, pid: o.pid }; removePlayer(m.id); addPlayer(p); } return; }
  if (m.t === 'whome') return syncHome(m.items);
  if (m.t === 'wlikes') { $w('wLike').textContent = `♥ ${N(m.n)}`; return; }
  if (m.t === 'wliked') { $w('wLike').classList.toggle('y', m.on); return; }
  if (m.t === 'werr') return toast(m.x);
}

// ---------- الحركة ----------
function collide(x, z) {
  for (const c of W.colliders) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), r = c.r + .35; if (d < r && d > 1e-4) { x = c.x + dx / d * r; z = c.z + dz / d * r; } }
  if (W.zone === 'plaza') { const r = Math.hypot(x, z), R = W.meta.plazaR; if (r > R) { x *= R / r; z *= R / r; } }
  else { const hw = W.meta.homeW / 2 - .5, hd = W.meta.homeD / 2 - .5; x = Math.max(-hw, Math.min(hw, x)); z = Math.max(-hd, Math.min(hd, z)); for (const o of W.furnObjs.values()) { const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz), r = .6; if (d < r && d > 1e-4) { x = o.position.x + dx / d * r; z = o.position.z + dz / d * r; } } }
  return [x, z];
}
let nearPortal = null, nearDoor = false;
function step(dt) {
  const me = W.P.get(W.me); if (!me) return;
  const k = W.keys; let ix = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), iz = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (W.stick.on) { ix = W.stick.x; iz = W.stick.y; }
  const mag = Math.min(1, Math.hypot(ix, iz)), run = k.shift || W.run || (W.stick.on && mag > .95);
  let a = 0;
  if (mag > .12) {
    const ang = Math.atan2(-ix, -iz) + W.yaw, sp = (run ? 6.2 : 3) * (W.stick.on ? Math.max(.45, mag) : 1);
    let [x, z] = collide(me.g.position.x + Math.sin(ang) * sp * dt, me.g.position.z + Math.cos(ang) * sp * dt);
    me.g.position.x = x; me.g.position.z = z;
    let d = ang - me.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.g.rotation.y += d * Math.min(1, dt * 12);
    a = run ? 3 : (W.stick.on && mag < .6 ? 1 : 2); if (!run && !W.stick.on) a = 1;
    W.emote = 0;
  } else if (W.emote && performance.now() < W.emoteT) a = W.emote; else W.emote = 0;
  setAnim(me, a);
  // نرسل ١٠ بالثانية لو تغيّر شي
  const now = performance.now(), sig = `${me.g.position.x.toFixed(2)},${me.g.position.z.toFixed(2)},${a}`;
  if (now - W.sendT > 95 && sig !== W.lastSent) { W.sendT = now; W.lastSent = sig; send({ t: 'wmv', x: me.g.position.x, z: me.g.position.z, ry: me.g.rotation.y, a }); }
  // قريب من باب لعبة؟
  if (W.zone === 'plaza') {
    let best = null; for (const p of W.portals) { const d = Math.hypot(p.x - me.g.position.x, p.z - me.g.position.z); if (d < 2.2 && (!best || d < best.d)) best = { ...p, d }; }
    const door = W.homeDoor && Math.hypot(W.homeDoor.x - me.g.position.x, W.homeDoor.z - me.g.position.z) < 2.2;
    if ((best && best.g) !== (nearPortal && nearPortal.g) || door !== nearDoor) { nearPortal = best; nearDoor = door; prompt(); }
  } else if (nearPortal || nearDoor) { nearPortal = null; nearDoor = false; prompt(); }
}
function prompt() {
  const p = $w('wPrompt');
  if (nearPortal) { p.innerHTML = `<b>${ES(gname(nearPortal.g))}</b><button class="wb y" id="wGo">سوّ غرفة والعب</button>`; p.classList.add('on'); $w('wGo').onclick = () => playGame(nearPortal.g); }
  else if (nearDoor) { p.innerHTML = `<b>بيتك</b><button class="wb y" id="wGo">ادخل</button>`; p.classList.add('on'); $w('wGo').onclick = () => $w('wHomeB').click(); }
  else p.classList.remove('on');
}
function playGame(g) {
  close();
  try { pickGame(g); } catch {}
  const nm = typeof myName === 'function' && myName();
  if (nm) document.getElementById('create').click(); else { toast('اكتب اسمك وبعدين «سوّ غرفة»'); const n = document.getElementById('name'); if (n) n.focus(); }
}
function updateRemote(dt) {
  for (const o of W.P.values()) {
    if (o.id !== W.me) {
      const k = Math.min(1, dt * 10); o.g.position.x += (o.tx - o.g.position.x) * k; o.g.position.z += (o.tz - o.g.position.z) * k;
      let d = o.try - o.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.g.rotation.y += d * k;
      if (o.na != null) setAnim(o, o.na);
    }
    o.ch.update(dt); placeAcc(o);
  }
}
function camFollow(dt) {
  const me = W.P.get(W.me); if (!me) return;
  const t = me.g.position, D = W.edit ? Math.max(W.dist, 11) : W.dist, P = W.edit ? Math.max(W.pitch, .9) : W.pitch;
  const want = new T.Vector3(t.x - Math.sin(W.yaw) * Math.cos(P) * D, 1.5 + Math.sin(P) * D, t.z - Math.cos(W.yaw) * Math.cos(P) * D);
  W.cam.position.lerp(want, Math.min(1, dt * 8)); W.cam.lookAt(t.x, 1.4, t.z);
}
function tags() {
  const w = innerWidth, h = innerHeight;
  for (const o of W.P.values()) {
    tmpV.set(o.g.position.x, 2.25, o.g.position.z).project(W.cam);
    const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.2 && Math.abs(tmpV.y) < 1.2 && o.g.position.distanceTo(W.cam.position) < 40;
    o.tag.style.display = vis ? '' : 'none';
    if (vis) o.tag.style.transform = `translate(${(tmpV.x + 1) / 2 * w}px,${(1 - tmpV.y) / 2 * h}px) translate(-50%,-100%)`;
    o.tag.style.left = '0'; o.tag.style.top = '0';
  }
}
function loop() {
  if (!W.open) return; W.raf = requestAnimationFrame(loop);
  const dt = Math.min(.05, W.clock.getDelta()), t = performance.now() / 1000;
  if (!W.scene) return;
  step(dt); updateRemote(dt); camFollow(dt);
  for (const f of W.fireLights) { f.L.intensity = (f.L.userData.b || (f.L.userData.b = f.L.intensity)) * (.85 + Math.random() * .3); f.fl.scale.y = .9 + Math.sin(t * 13 + f.L.id) * .12; }
  if (W.jet) W.jet.scale.y = 1 + Math.sin(t * 6) * .08;
  for (const p of W.portals) p.glow.material.opacity = .28 + Math.sin(t * 2.4 + p.x) * .1 + (nearPortal && nearPortal.g === p.g ? .25 : 0);
  W.ren.render(W.scene, W.cam); tags();
}

// ---------- لوحات: الشخصية، البيوت، الأثاث ----------
async function lookPanel() {
  const me = await post('/api/world/me', {}).catch(() => ({})), own = new Set(me.own || []);
  const cur = W.P.get(W.me); let L = Object.assign({}, cur ? cur.look : HC.DEFAULT_LOOK), A = Object.assign({}, cur ? cur.acc : ACCN);
  const rows = [['b', 'الجسم', HC.BODIES], ['s', 'البشرة', HC.SKINS, 1], ['h', 'الشعر', HC.HAIRS.map(x => x.n)], ['hc', 'لون الشعر', HC.HAIRC, 1], ['o', 'اللبس', HC.OUTFITS.map(x => x.n)], ['c1', 'لون فوق', HC.PAL, 1], ['c2', 'لون تحت', HC.PAL, 1], ['bd', 'لحية', ['بدون', 'لحية']]];
  const draw = () => {
    const accRow = (k, t) => `<div class="wrow"><span>${t}</span><div class="wopts">${W.meta.acc[k].map((it, i) => { const lock = (it.need && !own.has(it.need)) || (it.deco && it.deco !== W.deco); return `<button data-a="${k}" data-v="${i}" class="${A[k] === i ? 'on' : ''}${lock ? ' lock' : ''}" title="${lock ? (it.need ? 'من باس الموسم' : 'بموسمه بس') : ''}">${ES(it.n)}${lock ? ' 🔒' : ''}</button>`; }).join('')}</div></div>`;
    panel(`<h3>شخصيتي</h3>${rows.map(([k, t, list, sw]) => `<div class="wrow"><span>${t}</span><div class="wopts">${list.map((v, i) => sw ? `<button class="sw${L[k] === i ? ' on' : ''}" data-k="${k}" data-v="${i}" style="background:${v}"></button>` : `<button data-k="${k}" data-v="${i}" class="${L[k] === i ? 'on' : ''}">${ES(v)}</button>`).join('')}</div></div>`).join('')}
      ${accRow('hd', 'على الراس')}${accRow('ey', 'نظارة')}${accRow('bd', 'على الجسم')}
      <small style="display:block;margin:6px 0 10px;opacity:.75">الأغراض المقفلة تنفتح من باس الموسم.</small><button class="wb y" id="wSaveLook">احفظ</button>`);
    W.ui.querySelectorAll('#wPanel [data-k]').forEach(b => b.onclick = () => { L[b.dataset.k] = +b.dataset.v; preview(); draw(); });
    W.ui.querySelectorAll('#wPanel [data-a]').forEach(b => b.onclick = () => { if (b.classList.contains('lock')) return toast(b.title); A[b.dataset.a] = +b.dataset.v; preview(); draw(); });
    $w('wSaveLook').onclick = () => { LS.set('tarteeb-wlook', L); LS.set('tarteeb-wacc', A); send({ t: 'wlook', look: L, acc: A }); panel(null); toast('انحفظت شخصيتك'); };
  };
  const preview = () => { const o = W.P.get(W.me); if (!o) return; const p = { id: o.id, n: o.n, look: L, acc: A, x: o.g.position.x, z: o.g.position.z, ry: o.g.rotation.y, a: 0, rk: o.rk, tt: o.tt }; removePlayer(o.id); addPlayer(p); W.yaw = p.ry + Math.PI; };
  draw();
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
    [W.meta] = await Promise.all([W.meta || fetch('/api/world/meta').then(r => r.json()), HC.load()]);
    if (new URLSearchParams(location.search).get('deco')) W.meta.deco = new URLSearchParams(location.search).get('deco');
  } catch (e) { $w('wLoad').innerHTML = 'ما قدرنا نحمّل العالم<small>جرّب مرة ثانية</small>'; return; }
  initGL(); W.clock.getDelta();
  window.worldNet = net;
  cancelAnimationFrame(W.raf); loop();
  go(zone);
}
export function close() {
  W.open = false; cancelAnimationFrame(W.raf); if (W.ui) W.ui.style.display = 'none'; document.body.classList.remove('wopen');
  try { send({ t: 'wleave' }); } catch {}
  for (const id of [...W.P.keys()]) removePlayer(id);
}
export const _W = W; // للاختبار
