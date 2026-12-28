// ===== مدينة ترتيب: المحرك (تحميل، رسم، حركة، كاميرتين، شبكة). الشاشات بملفات لحالها =====
import * as T from '../vendor/three.module.min.js';
import * as AV from './hero.js';
import { mats, waterMesh, U } from './mats.js';
import { PLAN } from './shore.js';
import { buildCity, Ground } from './city.js';
import { buildEast } from './east.js';
import { live } from './east-live.js';
import { Sky } from './sky.js';
import * as ACC from './acc.js';
import * as PET from './pets.js';
import { makeUI } from './ui.js';
import { Sound } from './sound.js';
import { buildHome } from './home.js';
import { play } from './play.js';
import { tier } from './log.js';
import { coach } from './coach.js';
import { dayview } from './dayview.js';
import { guide, later, gotPet } from './guide.js';
import { budget } from './budget.js';
import { pace } from './pace.js';
import { Trails } from './gear4.js';
import { gate4 } from './realms-gate.js';
const tev = (k, m) => { if (window.tev) window.tev(k, m); };
const TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

export const R = { T, AV, ACC, PET, LS, open: false, ren: null, cam: null, P: new Map(), me: null, zone: '', L: null, cat: null, world: null, city: null, M: null, mob: matchMedia('(pointer:coarse)').matches, keys: {}, stick: { x: 0, y: 0, on: false, id: null }, yaw: Math.PI, pitch: .2, dist: 6.4, want: 6.4, fp: false, sit: null, emote: 0, vy: 0, jump: false, spots: [], near: null, home: null, bal: 0, pid: null, blk: [], q: null, freeze: false, camHook: null, stat: { fps: 0 } };
R.post = (u, o) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ dev: DEV, dtok: (typeof DC !== 'undefined' && DC && DC.tok) || null }, o)) }).then(r => r.json()).catch(() => ({ err: 'ما وصلنا للسيرفر، جرّب مرة ثانية' }));
R.me_ = () => R.P.get(R.me);
R.off = 0; R.now = () => Date.now() + R.off; // ساعة السيرفر: المركب والمراجيح بنفس المكان عند الكل
R.wx = { get night() { return U.night.value; }, get wet() { return U.wet.value; } };
R.gname = g => (typeof GNAME !== 'undefined' && GNAME[g]) || g;
R.gcol = g => (typeof LBCOL !== 'undefined' && LBCOL[g]) || '#1f7f85';

// ---------- الجودة ----------
const QK = 'tarteeb-rq', QA = LS.get('tarteeb-rqa'); R.qMode = LS.get(QK, 'auto'); R.q = R.qMode === 'auto' ? (R.mob || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 0) : R.qMode; if (R.qMode === 'auto' && QA && Date.now() - QA.t < 3 * 864e5) R.q = Math.max(R.q, QA.q); // اللي عرفناه عن جهازه آخر مرة
R.setQ = v => { R.qMode = v; if (v !== 'auto') R.q = v; LS.set(QK, v); applyQ(); };
function applyQ() {
  const r = R.ren, q = R.q; if (!r) return; R.soft = 0; ratio(); size(); r.shadowMap.enabled = q < 2; r.shadowMap.autoUpdate = q < 2; r.shadowMap.needsUpdate = true; AV.setQuality(q); PET.setQuality(q);
  for (const w of [R.city, R.homeW, R.w4]) if (w) { const s = w.sky.sun, n = q === 0 && !R.mob ? 2048 : 1024; if (s.shadow.mapSize.x !== n) { s.shadow.mapSize.set(n, n); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } } s.castShadow = q < 2; s.shadow.intensity = 1; w.sky.area(q ? 38 : 46); if (w.lamps) w.sky.lamps(w.lamps, [R.mob ? 3 : 5, 2, 0][q]); w.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); }
}
function size() { const w = innerWidth, h = innerHeight; R.ren.setSize(w, h); R.cam.aspect = w / h; R.fov = w < h ? 70 : 58; R.cam.fov = R.fov; R.cam.updateProjectionMatrix(); }
const ratio = () => R.ren.setPixelRatio(Math.min(devicePixelRatio || 1, [1.6, R.mob ? 1.25 : 1.2, .85][R.soft ? R.q0 : R.q]) * R.pace.scale);
R.pace = pace(R); R.pace.setCap && (R.pace.S.cap = LS.get('tarteeb-rcap', 0)); R.budget = budget(R);
R.rescale = () => { R.rs = 1; }; // تنطبق ببداية الفريم الجاي عشان الشاشة ما ترمش
R.setCap = c => { LS.set('tarteeb-rcap', c); R.pace.setCap(c); };
// تخفيف وأنت تلعب: بدون تغيير بالخامات ولا بعدد الأنوار، لأن هذا يوقف الشاشة ثواني. التخفيف الكامل يصير بالدخلة الجاية
R.softer = () => { if (R.qMode !== 'auto' || R.q > 1) return false; if (!R.soft) { R.soft = 1; R.q0 = R.q; } R.q++; LS.set('tarteeb-rqa', { q: R.q, t: Date.now() }); AV.setQuality(R.q); PET.setQuality(R.q); const r = R.ren, w = R.world; if (R.q === 2) { r.shadowMap.autoUpdate = false; if (w) { w.sky.sun.shadow.intensity = 0; w.sky.soft = 1; } } return true; };
let fw = { n: 0, t: 0, bad: 0 };
function watch(n) { R.pace.drew(n, !!(R.cine || R.alt || R.ui.loading() || document.hidden)); fw.n++; if (n - fw.t < 1000) return; R.stat.fps = Math.round(fw.n * 1000 / (n - fw.t)); fw.n = 0; fw.t = n; R.stat.calls = R.ren.info.render.calls; if (R.q === 2 && R.stat.fps < 20 && !document.hidden && !R.cine) { if (++fw.bad === 4) tev('slow'); } else fw.bad = 0; }

// ---------- انعكاس المباني على الموية (الجودة العالية بس) ----------
const RF = { rt: null, cam: new T.PerspectiveCamera(), pl: new T.Plane(), v4: new T.Vector4(), q: new T.Vector4() };
function reflect(w) {
  const wm = w.water, u = wm.material.uniforms, on = R.q === 0 && !R.mob && R.cam.position.y > wm.position.y + .3; u.uRefOn.value = on ? 1 : 0; if (!on) return; if (!RF.rt) RF.rt = new T.WebGLRenderTarget(640, 360, { type: T.HalfFloatType }); const c = R.cam, m = RF.cam, y = wm.position.y;
  m.fov = c.fov; m.aspect = c.aspect; m.near = c.near; m.far = 260; m.updateProjectionMatrix(); const d = c.getWorldDirection(new T.Vector3()), p = c.position; m.position.set(p.x, 2 * y - p.y, p.z); m.up.set(0, 1, 0); m.lookAt(p.x + d.x, 2 * y - p.y - d.y, p.z + d.z); m.updateMatrixWorld();
  // مستوى القص على سطح الموية
  RF.pl.set(new T.Vector3(0, 1, 0), -y).applyMatrix4(m.matrixWorldInverse); const cp = RF.v4.set(RF.pl.normal.x, RF.pl.normal.y, RF.pl.normal.z, RF.pl.constant), P = m.projectionMatrix.elements, q = RF.q.set((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
  u.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse); u.uRef.value = null; const vis = [wm, w.sky.mesh, w.sky.rain, w.sky.pool]; const was = vis.map(o => o && o.visible); vis.forEach(o => { if (o) o.visible = false; }); const sa = R.ren.shadowMap.autoUpdate, nu = R.ren.shadowMap.needsUpdate; R.ren.shadowMap.autoUpdate = false; R.ren.shadowMap.needsUpdate = false; const cc = R.ren.getClearAlpha(); R.ren.setClearAlpha(0);
  R.ren.setRenderTarget(RF.rt); R.ren.clear(); R.ren.render(w.scene, m); R.ren.setRenderTarget(null); R.ren.setClearAlpha(cc); R.ren.shadowMap.autoUpdate = sa; R.ren.shadowMap.needsUpdate = nu; vis.forEach((o, i) => { if (o) o.visible = was[i]; }); u.uRef.value = RF.rt.texture;
}

// ---------- التجهيز ----------
function init() {
  if (R.ren) return; const r = R.ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.type = T.PCFSoftShadowMap; R.cam = new T.PerspectiveCamera(58, 1, .08, 900); R.ui.root.prepend(r.domElement); addEventListener('resize', () => { if (R.open) size(); }); size(); input(r.domElement);
  r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (R.open) { R.ui.load('الجوال وقّف الرسم', 'سكّر المدينة وافتحها مرة ثانية', true); } });
}
export function face(g) { // وجه لوح اللعبة
  const c = document.createElement('canvas'); c.width = 192; c.height = 294; const x = c.getContext('2d'), k = new T.Color(R.gcol(g)); x.fillStyle = '#' + k.clone().multiplyScalar(.8).getHexString(); x.fillRect(0, 0, 192, 294); const gr = x.createLinearGradient(0, 0, 0, 294); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.6, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = gr; x.fillRect(0, 0, 192, 294); x.strokeStyle = '#e0bd7c'; x.lineWidth = 7; x.strokeRect(9, 9, 174, 276); x.lineWidth = 2; x.strokeRect(18, 18, 156, 258);
  x.save(); x.translate(96, 104); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (const a of [0, Math.PI / 4]) { x.save(); x.rotate(a); x.strokeRect(-34, -34, 68, 68); x.restore(); } x.restore();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; const n = R.gname(g), W = n.split(' '); x.font = '400 62px Lalezar, Tajawal, sans-serif'; x.fillText([...n][0], 96, 110); const L = n.length > 9 && W.length > 1 ? [W.slice(0, Math.ceil(W.length / 2)).join(' '), W.slice(Math.ceil(W.length / 2)).join(' ')] : [n]; let fs = 40; x.font = `400 ${fs}px Lalezar, Tajawal, sans-serif`; while (fs > 18 && Math.max(...L.map(l => x.measureText(l).width)) > 146) { fs -= 2; x.font = `400 ${fs}px Lalezar, Tajawal, sans-serif`; } L.forEach((l, i) => x.fillText(l, 96, 216 + (i - (L.length - 1) / 2) * fs * .98)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const out = () => R.zone === 'realm' || R.zone === 'realms'; // برا البيوت: المدينة والعوالم الأربعة
const FC = {}; R.face = g => FC[g] || (FC[g] = face(g));
R.games = () => typeof GNAME !== 'undefined' ? Object.keys(GNAME) : [];
function world(scene, L, isles, plan) { const sky = new Sky(scene, R.ren, { mob: R.mob, M: R.M, inside: !out() }), water = waterMesh(isles, L.water, R.q > 0, plan || PLAN.make(L)); scene.add(water); return { scene, sky, water, tick: [] }; }
function makeCity() {
  if (R.city) return R.city; const sc = new T.Scene(), C = buildCity(sc, R.M, R.L, { games: R.games(), face: R.face, U }); const w = R.city = world(sc, R.L, R.L.isles); Object.assign(w, { C, lamps: C.K.lamps, ground: new Ground(C.K, R.L, C.pond), tick: C.tick, circles: C.K.circles }); sc.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.dyn && o.name.includes('|')) o.updateMatrixWorld(); });
  // الجواهر المخفية
  const g = new T.OctahedronGeometry(.26), m = new T.MeshStandardMaterial({ color: 0xff8fc0, emissive: 0xff4f9a, emissiveIntensity: .8, roughness: .08, metalness: .1 }); w.relics = R.L.relics.map(([x, z, h], i) => { const o = new T.Mesh(g, m); o.scale.y = 1.5; o.position.set(x, h + 1.1, z); sc.add(o); return o; }); w.tick.push((t, dt) => w.relics.forEach((o, i) => { if (o.visible) { o.rotation.y += dt * 1.6; o.position.y = R.L.relics[i][2] + 1.1 + Math.sin(t * 2 + i) * .12; } }));
  gate4(R, w); w.play = play(R, w); east(w); return w;
}
// الضفة الجديدة تنبني على دفعات بعد ما تفتح المدينة، فالدخلة الأولى ما تطول
function east(w) {
  const E = w.east = buildEast(w.scene, R.M, R.L, { sign: R.sign, U }, w.C); w.eastP = E.run().then(() => { w.ground.add(E.K); w.lamps = [...w.lamps, ...E.K.lamps]; const s = w.sky; for (const k of ['pool', 'halo']) if (s[k]) { s[k].removeFromParent(); s[k].geometry.dispose(); s[k] = null; } s.lamps(w.lamps, [R.mob ? 3 : 5, 2, 0][R.q]); w.live = live(R, w, E); w.day = dayview(R, w); w.tick.push((t, dt) => w.day.tick(t, dt)); if (R.zone === 'realm') w.live.enter(); if (R.sound.srcs) R.sound.srcs = null; if (R.zone === 'realm') spots(); R.budget.rescan(); return compile(w).then(() => E); }).catch(e => { console.error('east', e); tev('city_fail'); });
}

// ---------- اللاعبين ----------
function addP(p) {
  delP(p.id); const ch = AV.build(p.look || {}), g = new T.Group(); g.add(ch.root); g.position.set(p.x, p.y || 0, p.z); g.rotation.y = p.ry; R.world.scene.add(g); g.rotation.order = 'YXZ'; const o = { ...p, ch, g, tx: p.x, tz: p.z, ty: p.y || 0, try: p.ry, anim: -1, na: p.a || 0 }; o.tag = R.ui.tag(o); const k = p.look && +p.look.pet; if (k) { o.pet = PET.makeComp(k); o.pet.g.position.set(p.x + .8, p.y || 0, p.z - .8); R.world.scene.add(o.pet.g); R.ui.ptag(o); } ch.me = p.id === R.me; R.P.set(p.id, o); anim(o, p.a || 0); return o;
}
function delP(id) { const o = R.P.get(id); if (!o) return; o.ch.dispose(); o.g.removeFromParent(); if (o.pet) { o.pet.dispose(); o.pet.g.removeFromParent(); } if (o.ptg) o.ptg.remove(); o.tag.remove(); R.P.delete(id); }
function anim(o, a) { if (o.anim === a) return; o.anim = a; o.ch.set(a); }
R.relook = look => { const o = R.me_(); if (!o) return; const p = { id: o.id, n: o.n, pid: o.pid, look, pn: look.pet && R.cat && R.cat.pn ? R.cat.pn[look.pet] : null, x: o.g.position.x, y: o.g.position.y, z: o.g.position.z, ry: o.g.rotation.y, a: 0, rk: o.rk, tt: o.tt, tb: o.tb, ctt: o.ctt }; addP(p); };

// ---------- المناطق ----------
R.go = zone => {
  if (R.editing) R.editing.end(); R.ui.close(); if (/^m:|^plaza$|^city$/.test(zone)) return old(zone); R.ui.load(zone === 'realm' ? 'مدينة ترتيب' : zone === 'realms' ? 'العوالم الأربعة' : 'نفتح الباب', zone === 'realm' ? 'نجهّز الجزر…' : zone === 'realms' ? 'نمد الجسور…' : 'لحظة…'); const from = R.zone;
  if (zone === 'realms' && !R.mk4) return void import('./realms.js').then(m => { R.mk4 = m.make; R.L4 = m.L; if (R.open) R.go(zone); }).catch(e => { console.error('realms', e); R.ui.load('ما قدرنا نفتح العوالم', 'النت ضعيف أو الموقع يتحدث. جرّب بعد شوي.', true); });
  send({ t: 'wjoin', zone, from, v: 2, b: 1, name: (typeof myName === 'function' && myName()) || (typeof DC !== 'undefined' && DC && DC.n) || '', dev: DEV, dtok: (typeof DC !== 'undefined' && DC && DC.tok) || null, look: LS.get('tarteeb-wav') || AV.fromName((typeof myName === 'function' && myName()) || DEV) }); clearTimeout(R.jt); R.jt = setTimeout(() => { if (R.open && R.ui.loading()) R.ui.load('الاتصال بطيء', 'نحاول مرة ثانية…', true); }, 12000);
};
// الساحة القديمة وألعاب الحركة تشتغل بمحركها، ولما تطلع ترجع للمدينة
function old(zone) { close(); window.realmBack = () => { window.realmBack = null; setTimeout(() => window.openWorld(), 60); }; import('../world.js').then(M => M.open(zone)); }
// نجهّز خامات الليل والنهار مع بعض: عدد الأنوار يتغير بينهم، وبدون هذا المدينة توقف لحظة وقت المغرب
async function compile(w) { const L = w.sky.pts, was = L.map(p => p.visible), go = v => { L.forEach(p => { p.visible = v; }); const q = R.ren.compileAsync(w.scene, R.cam).catch(() => {}); L.forEach((p, i) => { p.visible = was[i]; }); return q; }; if (L.length) await go(!was[0]); await go(was[0]); }
// وش لعبت وفزت من آخر مرة دخلت المدينة (لتعليقات أهلها)
function recent(g) { const old = LS.get('tarteeb-wrec', null); R.rec = null; if (old) for (const k in g) { const a = old[k] || [0, 0], w = g[k][1] - a[1], n = g[k][0] - a[0]; if (w > 0 && !(R.rec && R.rec.w)) R.rec = { g: k, w: 1 }; else if (n > 0 && !R.rec) R.rec = { g: k, w: 0 }; } LS.set('tarteeb-wrec', g); }
async function state(m) {
  if (m.now) R.off = m.now - Date.now(); if (R.scoping) R.scoping(); R.vx = R.vz = 0; R.dip = 0;
  clearTimeout(R.jt); for (const id of [...R.P.keys()]) delP(id); const prev = R.zone; if (prev === 'realms' && R.w4) R.w4.leave(); R.zone = m.zone; R.L0 = R.L0 || R.L; R.L = m.zone === 'realms' ? R.L4 : R.L0; R.isle = null; R.me = m.you; R.sock = typeof ws !== 'undefined' ? ws : null; R.pid = m.pid || R.pid; R.bal = m.bal; if (m.rec) recent(m.rec); R.home = m.home; R.sit = null; R.emote = 0; R.vy = 0; R.near = null; R.camHook = null; R.freeze = false; R.deco = m.deco;
  try { if (R.city && R.city.live && prev === 'realm') R.city.live.leave(); if (m.zone === 'realm') { R.world = makeCity(); if (R.city.live) setTimeout(() => R.city.live.enter(), 0); } else if (m.zone === 'realms') R.world = R.w4 || (R.w4 = R.mk4(R, world)); else { if (R.homeW) R.homeW.dispose(); const sc = new T.Scene(); const w = world(sc, R.L, [{ x: 0, z: 1, r: 13 }]); R.homeW = R.world = Object.assign(w, buildHome(R, sc, w)); } } catch (e) { console.error('realm', e); tev('city_fail'); return R.ui.load('ما قدرنا نبني المكان', 'جرّب مرة ثانية، ولو تكررت بلّغنا من المساعدة.', true); }
  applyQ(); m.ps.forEach(addP); const me = R.me_(); me.y = me.g.position.y; R.safe = [me.g.position.x, me.y, me.g.position.z]; R.yaw = me.g.rotation.y; R.pitch = .16; R.dist = R.want; R.ui.bal(); R.ui.zone(); R.sound.zone(m.zone); if (R.ui.onZone) R.ui.onZone(m);
  if (m.zone === 'realms') { await R.w4.ready; if (R.zone !== 'realms') return; applyQ(); R.w4.enter(); }
  spots(); send({ t: 'wq', op: 'view' }); await compile(R.world); if (!R.open) return;
  if (m.zone === 'realm') { fronts(); if (!prev || prev === 'x') cinema(); tev('city_ok'); } R.ui.load(null);
}
// دخلة المدينة: مرة طويلة لأول زيارة، وبعدها ثانيتين، وأي لمسة تتخطاها
function cinema() { const first = !LS.get('tarteeb-realm-seen'); LS.set('tarteeb-realm-seen', 1); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tour(first); return; } const me = R.me_().g.position; const A = first ? [[74, 46, 122], [-34, 34, 74], [-10, 12, 34], [2, 5.4, 82]] : [[9, 13, 100], [3, 6.4, 87]], B = first ? [[20, 4, 0], [0, 12, -50], [0, 16, -92], [0, 9, -40]] : [[0, 10, -30], [0, 7, 10]]; R.cine = { t: 0, d: first ? 9 : 2.2, p: new T.CatmullRomCurve3(A.map(a => new T.Vector3(...a))), l: new T.CatmullRomCurve3(B.map(a => new T.Vector3(...a))), first }; R.ui.root.classList.add('cine'); R.ui.title(first ? 'مدينة ترتيب' : ''); }
function endCine() { if (!R.cine) return; const f = R.cine.first; R.cine = null; R.blend = { t: 0, p: R.cam.position.clone(), q: R.cam.quaternion.clone() }; R.ui.root.classList.remove('cine'); R.ui.title(''); tour(f); }
// أول دخلة: راشد يمشي معك. ولو طلعت بنصها يكمل معك المرة الجاية
function tour(first) { try { if ((first || LS.get('tarteeb-tour', 0) > 0) && guide(R)) return; } catch (e) { console.error('guide', e); if (first && coach(R)) return; } if (first) R.ui.guide(); else later(R); }
R.endCine = endCine;
async function fronts() { const C = R.city.C, d = await R.post('/api/world/fronts', {}); if (R.zone !== 'realm') return; (R.frontO || []).forEach(o => { o.removeFromParent(); o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); }); R.frontO = []; R.fronts = d.list || []; C.houses.forEach((h, i) => { const f = R.fronts[i]; const m = new T.Mesh(new T.PlaneGeometry(1.9, .42), new T.MeshBasicMaterial({ map: R.sign(f ? 'بيت ' + f.n : 'بيت فاضي', f ? '#f0d6a4' : '#8fa0bd') })); m.position.set(h.sx + Math.sin(h.ry) * .1, h.sy, h.sz + Math.cos(h.ry) * .1); m.rotation.y = h.ry; R.city.scene.add(m); R.frontO.push(m); }); souq(); }
R.sign = (t, col = '#f0d6a4', w = 512, h = 112) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#12233f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c79a55'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = col; let fs = h * .56; do { x.font = `400 ${fs}px Lalezar, Tajawal, sans-serif`; fs -= 3; } while (x.measureText(t).width > w - 40 && fs > 14); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(t, w / 2, h / 2 + 4); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx; };
async function souq() { const d = await fetch('/api/world/souq').then(r => r.json()).catch(() => null); if (!d || R.zone !== 'realm') return; R.souq = d; const C = R.city; if (C.sq) { C.sq.removeFromParent(); C.sq.traverse(o => { if (o.material) { o.material.map && o.material.map.dispose(); o.geometry.dispose(); } }); } const G = C.sq = new T.Group(), ld = new T.TextureLoader(); for (const s of C.C.shops) { const o = d.shops[s.i], m = new T.Mesh(new T.PlaneGeometry(2.7, .5), new T.MeshBasicMaterial({ map: R.sign(o ? (o.title || 'دكان ' + o.n) : 'للبيع', o ? '#f0d6a4' : '#8fa0bd') })); m.position.set(s.sx, s.y + 2.95, s.sz); m.rotation.y = s.ry; G.add(m); if (o) (o.arts || []).forEach((a, k) => { const t = ld.load(`/gal/${encodeURIComponent(a.d)}/${a.i}.img`); t.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(.72, .54), new T.MeshBasicMaterial({ map: t })), e = (k - 1) * .85; q.position.set(s.sx + Math.cos(s.ry) * e - Math.sin(s.ry) * 1.45, s.y + 2.05, s.sz - Math.sin(s.ry) * e - Math.cos(s.ry) * 1.45); q.rotation.y = s.ry; G.add(q); }); } C.scene.add(G); }
R.souqLoad = souq;

// ---------- أشياء تتفاعل معها ----------
function spots() {
  const S = R.spots = []; if (R.zone !== 'realm') return S.push(...(R.world.spots || [])); const C = R.city.C, L = R.L, add = (id, x, y, z, r, n, b, f) => S.push({ id, x, y, z, r, n, b, f });
  add('gate', L.gate.x, L.tower.b, L.gate.z + 2.6, 6.2, 'البوابة الكبيرة', 'اختر لعبة', () => R.ui.open('gate')); add('studio', C.podium.x, C.podium.y, C.podium.z, 3.4, 'منصة المشغل', 'غيّر شكلك', () => R.ui.open('studio')); add('fount', 0, R.city.C.I.heart.h, 0, 7, 'بركة الحظ', 'هدية اليوم', daily);
  for (const s of C.stores) add('st' + s.id, s.x, s.y, s.z, 3, { wear: 'متجر الأجنحة والأردية', gear: 'متجر الهالات', home: 'متجر البيوت', life: 'متجر الرفقاء والحركات' }[s.id], 'تسوّق', () => R.ui.open('market', s.id)); for (const s of C.shops) add('sh' + s.i, s.x, s.y, s.z, 1.7, () => { const o = R.souq && R.souq.shops[s.i]; return o ? o.title || 'دكان ' + o.n : 'دكان للبيع'; }, () => R.souq && R.souq.shops[s.i] ? 'شوفه' : 'اشترِه', () => R.ui.open('stall', s.i));
  C.houses.forEach((h, i) => add('ho' + i, h.x, h.y, h.z, 1.9, () => R.fronts && R.fronts[i] ? 'بيت ' + R.fronts[i].n : 'بيت فاضي', () => R.fronts && R.fronts[i] ? 'زره' : '', () => { const f = R.fronts && R.fronts[i]; if (f) R.go('h:' + f.pid); })); add('mine', C.myHome.x, C.myHome.y, C.myHome.z, 2.6, 'بيتك', 'ادخل', () => R.goHome());
  { const g = R.city.gate4; add('gate4', g.x, g.y, g.z, 2.4, 'بوابة العوالم الأربعة', 'ادخل', () => R.go('realms')); }
  add('old', C.old.x, C.old.y, C.old.z, 2.6, 'القوس المنسي', 'ارجع للساحة القديمة', () => R.go('plaza')); C.order.forEach(o => add('lm' + o.i, o.x, o.h, o.z, 2, 'رتّب القناديل من الصغير للكبير', 'ولّعه', () => send({ t: 'wq', op: 'lamp', i: o.i }))); R.city.play.spots(S); if (R.city.live) R.city.live.spots(S); if (R.city.day) R.city.day.spots(S); C.K.seats.forEach((s, i) => S.push({ id: 'se' + i, x: s.x, y: s.y - .5, z: s.z, r: s.swing ? 1.5 : 1.15, n: '', b: 'اقعد', seat: s, f: () => sitOn(s), low: 1 }));
}
// التنقل السريع: الشاشة تغمق، السيرفر ينقلك، وتفتح
R.realms = id => { if (R.zone === 'realms') return id && R.travel(id); R.r4to = id; R.go('realms'); };
R.travel = id => { if (R.zone === 'realms') { R.ui.fade(true); R.sound.at('portal2', null, .45); return void setTimeout(() => send({ t: 'w4', op: 'go', i: id }), 260); } if (R.zone !== 'realm') return R.go('realm'); R.ui.fade(true); R.sound.at('portal2', null, .45); setTimeout(() => send({ t: 'wq', op: 'go', i: id }), 260); };
R.goHome = () => { if (!R.pid) return R.ui.say('العب جولة وحدة أول عشان يصير لك بيت'); R.go('h:' + R.pid); };
async function daily() { const r = await R.post('/api/world/daily', {}); if (r.err) return R.ui.say(r.err); R.bal = r.bal; R.ui.bal(); R.ui.say(`هدية اليوم: ${r.c} رصيد`); R.sound.fx('money-coins-pour', .5); send({ t: 'wq', op: 'view' }); }
function sitOn(s) { if (!s.boat) for (const o of R.P.values()) if (o.id !== R.me && Math.hypot(o.g.position.x - s.x, o.g.position.z - s.z) < .5) return R.ui.say('المكان مشغول'); const me = R.me_(); R.sit = s; R.emote = 0; me.g.position.set(s.x, s.y - .44, s.z); me.y = s.y - .44; me.g.rotation.y = s.ry; me.g.rotation.z = 0; R.vx = R.vz = 0; if (s.mv) ride(me, s); R.sound.fx('foley-wood-touch', .3); }
// مقعد يتحرك (مركب أو مرجيحة)
function ride(me, s) { const q = s.mv(); me.g.position.set(q[0], q[1] - (s.boat ? 0 : .44), q[2]); me.y = me.g.position.y; if (q[3] != null) me.g.rotation.y = q[3]; }
R.respot = spots; R.step = step; R.near_ = nearest; R.sitHere = sitOn; R.requal = applyQ;
function stand() { const me = R.me_(), s = R.sit; if (!s) return; R.sit = null; const x = s.x + Math.sin(s.ry) * .75, z = s.z + Math.cos(s.ry) * .75, g = R.world.ground.at(x, z, s.y + .4); me.y = g == null ? s.y - .5 : g; me.g.position.set(g == null ? s.x : x, me.y, g == null ? s.z : z); }

// ---------- الحركة ----------
R.doEmote = a => { R.sit && stand(); R.emote = a; R.emoteT = performance.now() + (a === 6 || a === 13 ? 6e5 : a === 4 ? 12000 : a === 31 || a === 32 ? 24000 : a === 10 ? 2300 : a > 41 && a < 45 ? 2400 : a === 45 ? 6e5 : 4200); };
let stepT = 0;
function step(dt) {
  const me = R.me_(); if (!me || !R.world.ground || R.still) return; const k = R.keys, G = R.world.ground, p = me.g.position; let ix = (k.d || k.arrowright || k['ي'] ? 1 : 0) - (k.a || k.arrowleft || k['ش'] ? 1 : 0), iz = (k.s || k.arrowdown || k['س'] ? 1 : 0) - (k.w || k.arrowup || k['ص'] ? 1 : 0); if (R.stick.on) { ix = R.stick.x; iz = R.stick.y; } if (R.freeze || R.cine) { ix = iz = 0; R.jump = false; }
  const mag = Math.min(1, Math.hypot(ix, iz)); if (R.sit) { if ((mag > .3 || R.jump) && !R.sit.boat) { R.jump = false; stand(); } else { R.jump = false; if (R.sit.mv) ride(me, R.sit); anim(me, 7); return move(me, 7); } }
  let y = me.y, a = 0; const g0 = G.at(p.x, p.z, y), air = g0 == null || y > g0 + .12, run = R.stick.on ? mag > .82 : !k.shift, home = !out(), sp = (run ? (home ? 4.4 : 6.6) : 2.6) * (R.stick.on ? Math.max(.5, mag) : 1);
  // تسارع وتوقف طبيعي بدل السرعة الفورية، وبالهوا التحكم أخف
  const an = Math.atan2(-ix, -iz) + R.yaw, gx = mag > .12 ? Math.sin(an) * sp : 0, gz = mag > .12 ? Math.cos(an) * sp : 0, ac = 1 - Math.exp(-dt * (air ? 4 : mag > .12 ? 11 : 15)); R.vx = (R.vx || 0) + (gx - (R.vx || 0)) * ac; R.vz = (R.vz || 0) + (gz - (R.vz || 0)) * ac; const vv = Math.hypot(R.vx, R.vz);
  if (vv > .25) {
    const dx = R.vx * dt, dz = R.vz * dt, tr = (x, z) => { const q = G.push(x, z, y); return (air || G.at(q[0], q[1], y) != null) ? q : null; }; const q = tr(p.x + dx, p.z + dz) || tr(p.x + dx, p.z) || tr(p.x, p.z + dz); if (q) { p.x = q[0]; p.z = q[1]; } else { R.vx *= .7; R.vz *= .7; }
    if (!R.fp && mag > .12) me.g.rotation.y += wrap(an - me.g.rotation.y) * Math.min(1, dt * 11); if (mag > .12 || vv > 1.2) { a = vv > 5 ? 3 : vv > 2.9 ? 2 : 1; R.emote = 0; } stepT += vv * dt; if (stepT > (vv > 5 ? 1.75 : .95) && !air) { stepT = 0; R.sound.step(p, true, vv > 5); if (me.ch.look.tr) R.trailAt(me.ch.look.tr, p.x, y, p.z, vv > 5); if (vv > 5 && R.world.play) { const s = R.surface(p); if (s !== 'stone') R.world.play.life.puff(p.x, y, p.z, .5); } }
  } else if (R.emote && performance.now() < R.emoteT) a = R.emote; else R.emote = 0;
  if (R.fp) me.g.rotation.y = R.yaw;
  const g = G.at(p.x, p.z, y), on = g != null && y <= g + .04; const nw = performance.now(); if (on) R.coy = nw; if (R.jump) R.jb = nw; R.jump = false; // سماح بسيط: نطة قبل الأرض بشوي أو بعد الحافة بشوي تنحسب
  if (nw - (R.jb || 0) < 140 && nw - (R.coy || 0) < 130 && R.vy <= 0) { R.vy = 7.4; R.jb = R.coy = 0; R.sound.fx('swish-soft', .25); if (R.world.play) R.world.play.life.puff(p.x, y, p.z, .7); }
  if (on && R.vy <= 0) { if (R.vy < -3) land(p, g); y = g; R.vy = 0; } else if (g != null && R.vy <= 0 && y - g < .34 && !air) { y = g; R.vy = 0; } else { R.vy -= 19 * dt; y += R.vy * dt; if (g != null && y <= g && R.vy <= 0) { land(p, g); y = g; R.vy = 0; } }
  if (y < R.L.water - 1) { R.sound.at('splash', null, .7); R.ui.say('طحت بالموية'); R.vx = R.vz = 0; p.set(...[R.safe[0], 0, R.safe[2]]); y = R.safe[1] + .2; R.vy = 0; } else if (on && (R.safeT = (R.safeT || 0) + dt) > .5) { R.safeT = 0; R.safe = [p.x, y, p.z]; }
  if (g == null || y > g + .3) a = 8; me.y = y; p.y = y; anim(me, a); move(me, a);
}
function land(p, y) { const k = Math.min(1, -R.vy / 14); if (k < .2) return; R.dip = Math.max(R.dip || 0, k * .34); R.sound.step(p, true, true); if (R.world.play) R.world.play.life.puff(p.x, y, p.z, .6 + k * 1.4); }
// نوع الأرض تحتك (لصوت الخطوة والغبار)
R.surface = p => { if (R.zone === 'realms') return R.w4.surface(p); if (R.zone !== 'realm') return ['wood', 'stone', 'stone', 'grass'][(R.home && R.home.st && R.home.st.f) || 0] || 'wood'; for (const i of R.L.isles) { const PN = R.city.C.P; if (!PN.inside(i.id, p.x, p.z, .3)) continue; const d = Math.hypot(p.x - i.x, p.z - i.z); if (i.id === 'homes' || i.id === 'garden' || i.id === 'haven') return R.city.C.S.free(i.id, ...PN.local(i.id, p.x, p.z), .4) && d > (i.id === 'homes' ? 9.4 : 10.4) ? 'grass' : 'stone'; if (i.id === 'secret') return d > 3.4 ? 'grass' : 'stone'; return 'stone'; } const a = R.L.isles.find(i => i.id === 'arrive'), q = R.L.pier, n = Math.atan2(p.z - a.z, p.x - a.x); return Math.abs(wrap(n - q.a)) < .2 && Math.hypot(p.x - a.x, p.z - a.z) < q.r + q.len + 2 ? 'wood' : 'stone'; };
function move(me, a) { const n = performance.now(), p = me.g.position, s = `${p.x.toFixed(2)},${p.z.toFixed(2)},${me.y.toFixed(2)},${a},${me.g.rotation.y.toFixed(1)}`; if (n - (R.mT || 0) > 95 && s !== R.mS) { R.mT = n; R.mS = s; send({ t: 'wmv', x: p.x, z: p.z, y: me.y, ry: me.g.rotation.y, a }); } }
// أثر الخطوة (gear4.js): خيط نقاط واحد لكل مكان
R.trailAt = (k, x, y, z, run) => { if (R.q > 1 && k === 5) return; const w = R.world; (w.trails || (w.trails = new Trails(w.scene))).drop(k, x, y, z, run); };
let rkT = 0; // الزحمة: أقرب 4 بكامل تفاصيلهم، والباقي أخف
function crowd(dt) { if ((rkT -= dt) > 0) return; rkT = .6; const A = [...R.P.values()].filter(o => o.id !== R.me).map(o => [o, o.g.position.distanceToSquared(R.cam.position)]).sort((a, b) => a[1] - b[1]), n = [4, 2, 0][R.q], m = [14, 8, 5][R.q]; const c = [44, 24, 14][R.q], pc = [24, 12, 6][R.q]; A.forEach(([o], i) => { o.ch.minLod = i >= m ? 2 : i >= n ? 1 : 0; o.cut = i >= c; o.pcut = i >= pc; }); }
function remote(dt) { crowd(dt); const f = R.world.ground ? (x, z, y) => R.world.ground.at(x, z, y) : null; for (const o of R.P.values()) { if (o.id !== R.me) { const k = 1 - Math.exp(-dt * 11), p = o.g.position; if (Math.hypot(o.tx - p.x, o.tz - p.z) > 9) p.set(o.tx, o.ty, o.tz); p.x += (o.tx - p.x) * k; p.z += (o.tz - p.z) * k; p.y += (o.ty - p.y) * k; o.g.rotation.y += wrap(o.try - o.g.rotation.y) * k; anim(o, o.na); if ((o.anim === 1 || o.anim === 2 || o.anim === 3) && p.distanceToSquared(R.cam.position) < 180) { o.stp = (o.stp || 0) + dt * (o.anim === 3 ? 3.7 : 2.4); if (o.stp > 1) { o.stp = 0; R.sound.step(p, false, o.anim === 3); if (o.ch.look.tr) R.trailAt(o.ch.look.tr, p.x, p.y, p.z, o.anim === 3); } } } { const w = wrap(o.g.rotation.y - (o.lry ?? o.g.rotation.y)) / Math.max(dt, .001); o.lry = o.g.rotation.y; const k = o.anim === 3 ? cl(-w * .035, -.16, .16) : 0; o.g.rotation.z += (k - o.g.rotation.z) * Math.min(1, dt * 7); } const far = o.g.position.distanceToSquared(R.cam.position); o.g.visible = far < 14400 && !o.cut && !(o.id === R.me && R.hideMe); if (far < 14400 && !o.cut) { // الزحمة: الأبعد يطلع اسمه بس
      if (far < 400) gaze(o, dt); else o.ch.target = null; o.ch.update(dt); } if (o.pet) { o.pet.g.visible = far < 3600 && !o.pcut; if (o.pet.g.visible) PET.stepComp(o.pet, o, dt, f); } } }

// كل شخصية تلتفت لأقرب شخص قدامها (واللي يتكلم أولى)، ولو ما فيه أحد تناظر رفيقها أحياناً
function gaze(o, dt) {
  if ((o.gzT = (o.gzT || Math.random()) - dt) < 0) { o.gzT = .5 + Math.random() * .5; const p = o.g.position, fx = Math.sin(o.g.rotation.y), fz = Math.cos(o.g.rotation.y); let b = null, bs = 5.2; for (const q of R.P.values()) { if (q === o) continue; const x = q.g.position.x - p.x, z = q.g.position.z - p.z, d = Math.hypot(x, z); if (d > 5.5 || d < .3 || Math.abs(q.g.position.y - p.y) > 2 || (x * fx + z * fz) / d < -.05) continue; const s = d - (q.ch.talk > 0 ? 3 : 0); if (s < bs) { bs = s; b = q; } } o.gz = b || (o.pet && !o.ch.st.a && Math.sin(performance.now() / 4000 + o.id) > .55 ? 'pet' : null); }
  const v = o.gzv || (o.gzv = new T.Vector3()); if (o.gz === 'pet' && o.pet) { v.copy(o.pet.g.position); v.y += .3; o.ch.target = v; } else if (o.gz && R.P.has(o.gz.id)) { v.copy(o.gz.g.position); v.y += 1.62; o.ch.target = v; } else o.ch.target = null;
}

// ---------- الكاميرا: من ورا ومن العين ----------
R.toggleCam = v => { R.fp = v == null ? !R.fp : v; if (!R.fp) { R.want = Math.max(R.want, 4.5); R.pitch = cl(R.pitch, -.2, 1.2); if (document.pointerLockElement) document.exitPointerLock(); } R.ui.cam(); LS.set('tarteeb-rfp', R.fp); };
const hp = new T.Vector3(), wp = new T.Vector3(), look = new T.Vector3(), qa = new T.Quaternion(), mx = new T.Matrix4();
function camera(dt, t) {
  const c = R.cam, me = R.me_(); if (!me) return; if (R.cine) { const s = R.cine; s.t += dt; const u = Math.min(1, s.t / s.d), e = u * u * (3 - 2 * u); s.p.getPoint(e, c.position); s.l.getPoint(e, look); c.lookAt(look); R.hideMe = false; if (u >= 1) endCine(); return; }
  if (R.camHook && R.camHook(c, dt)) { R.hideMe = !!R.scoping; return; }
  const p = me.g.position, hgt = (me.ch ? AV.eyeH(me.ch.look) + .02 : 1.72) - (me.anim === 6 ? .75 : me.anim === 7 ? .3 : 0), goal = R.fp ? 0 : R.want; R.dist += (goal - R.dist) * (1 - Math.exp(-dt * 9)); R.dip = (R.dip || 0) * Math.exp(-dt * 7); hp.set(p.x, p.y + hgt - (R.fp ? R.dip * .6 : R.dip), p.z); const P = R.pitch, cp = Math.cos(P), dir = wp.set(Math.sin(R.yaw) * cp, -Math.sin(P), Math.cos(R.yaw) * cp); let D = R.dist, G = R.world.ground;
  if (D > .3 && G) { const n = 16; let hit = D; for (let i = 2; i <= n; i++) { const d = D * i / n, x = hp.x - dir.x * d, y = hp.y - dir.y * d + .12, z = hp.z - dir.z * d, f = G.at(x, z, y + .4); if (G.solid(x, y, z) || (f != null && y < f + .25) || y < R.L.water + .35 || (R.world.wall && R.world.wall(x, y, z))) { hit = Math.max(.7, D * (i - 1) / n); break; } } R.block = hit < (R.block ?? D) ? hit : Math.min(hit, (R.block ?? D) + dt * 7); D = Math.min(D, R.block); }
  R.hideMe = D < .85; const sh = D > 1 ? .28 * Math.min(1, D / 4) : 0; c.position.set(hp.x - dir.x * D + Math.cos(R.yaw) * -sh, hp.y - dir.y * D + (D > 1 ? .18 : .02), hp.z - dir.z * D + Math.sin(R.yaw) * sh); if (R.fp && R.dist < .3 && me.anim && me.anim < 4) c.position.y += Math.sin(t * (me.anim === 3 ? 13 : 8)) * .022; look.copy(c.position).addScaledVector(dir, 10); mx.lookAt(c.position, look, c.up); qa.setFromRotationMatrix(mx);
  if (R.blend) { R.blend.t += dt / 1.1; const u = Math.min(1, R.blend.t), e = u * u * (3 - 2 * u); c.position.lerpVectors(R.blend.p, c.position, e); c.quaternion.slerpQuaternions(R.blend.q, qa, e); if (u >= 1) R.blend = null; } else c.quaternion.copy(qa); const fv = (R.fp && R.dist < 1 ? R.fov + 8 : R.fov) + (!R.sit && Math.hypot(R.vx || 0, R.vz || 0) > 5.6 ? 4 : 0); if (Math.abs(c.fov - fv) > .1) { c.fov += (fv - c.fov) * Math.min(1, dt * 8); c.updateProjectionMatrix(); }
}
function input(cv) {
  let d = null, pinch = 0, moved = 0; const pts = new Map(), turn = (dx, dy, k) => { R.yaw -= dx * k; R.pitch = R.fp ? cl(R.pitch + dy * k * .85, -1.35, 1.35) : cl(R.pitch + dy * k * .7, -.22, 1.25); };
  cv.addEventListener('pointerdown', e => { if (R.cine) return endCine(); R.sound.wake(); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { d = e.pointerId; moved = 0; } else { const a = [...pts.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
  addEventListener('pointermove', e => { if (!R.open) return; if (R.onHover) R.onHover(e); if (document.pointerLockElement === cv) return turn(e.movementX, e.movementY, .0026); const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 2) { const a = [...pts.values()], q = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (R.onZoom) R.onZoom((pinch - q) * .02); else zoom((pinch - q) * .025); pinch = q; return; } moved += Math.abs(dx) + Math.abs(dy); if (R.onDrag) return R.onDrag(dx, dy, e); turn(dx, dy, e.pointerType === 'touch' ? .0062 : .0052); });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (e.pointerId === d && moved < 9 && e.type === 'pointerup') tap(e); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const zoom = v => { if (R.fp) { if (v > .2) { R.toggleCam(false); R.want = 3; } return; } R.want = cl(R.want + v, 1.6, 13); if (R.want <= 1.7 && v < 0) { R.want = 5; R.toggleCam(true); } };
  cv.addEventListener('wheel', e => { e.preventDefault(); if (R.onZoom) R.onZoom(e.deltaY * .003); else zoom(e.deltaY * .006); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (!R.open) return; if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { if (e.key === 'Escape') e.target.blur(); return; } if (R.cine) return endCine(); const k = e.key.toLowerCase(); if (R.dlg) { e.preventDefault(); if (k === 'escape') R.city.live.story.stop(); else if (['e', 'ث', ' ', 'enter'].includes(k) && !e.repeat && R.city.live.story.next) R.city.live.story.next(); return; } if (R.acts && R.acts.mine && (k === 'f' || k === 'ب') && !e.repeat) return R.acts.fire(); if (R.acts && R.acts.fsh && k === ' ') { e.preventDefault(); return R.acts.pull(); } if (R.onKey && R.onKey(k, e)) return e.preventDefault(); R.keys[k] = 1; if (e.repeat) return; if (k === ' ') { R.jump = true; e.preventDefault(); } else if (k === 'e' || k === 'ث') use(); else if (k === 'v' || k === 'ر') R.toggleCam(); else if (k === 'm' || k === 'ة') R.ui.toggle('map'); else if (k === 'escape') R.ui.back(); else if (k === 'enter') { R.ui.chat(); e.preventDefault(); } else if (k.startsWith('arrow')) e.preventDefault(); });
  addEventListener('keyup', e => { R.keys[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { R.keys = {}; R.stick.on = false; });
}
const use = R.use = () => { if (R.sit) return R.sit.off ? R.sit.off() : stand(); if (R.near) { const m = R.me_(); if (m && m.ch.gesture && m.anim === 0) m.ch.gesture(40, 1.1); R.near.f(); } };
function tap(e) { // لمست لاعب؟ أو الأرض وأنت بنظر العين (يقفل الماوس)
  if (R.onTap && R.onTap(e)) return; let b = null; { const o = R.me_(), g = o && o.pet && o.pet.g; if (g && g.visible && !R.fp) { wp.copy(g.position); wp.y += .3; const ds = wp.distanceTo(R.cam.position); wp.project(R.cam); if (wp.z < 1 && Math.hypot(e.clientX - (wp.x + 1) / 2 * innerWidth, e.clientY - (1 - wp.y) / 2 * innerHeight) < Math.max(24, innerHeight / ds * .32)) { if (o.pet.act !== 'love') PET.act(o.pet, 'greet'); return R.ui.open('comp'); } } }
  { let q = null; for (const o of R.P.values()) { if (o.id === R.me || !o.pet || !o.pet.g.visible) continue; const me = R.me_(); if (!me || o.pet.g.position.distanceToSquared(me.g.position) > 30) continue; wp.copy(o.pet.g.position); wp.y += .3; const ds = wp.distanceTo(R.cam.position); wp.project(R.cam); if (wp.z > 1) continue; const d = Math.hypot(e.clientX - (wp.x + 1) / 2 * innerWidth, e.clientY - (1 - wp.y) / 2 * innerHeight); if (d < Math.max(22, innerHeight / ds * .24) && (!q || d < q.d)) q = { o, d }; } if (q) return void send({ t: 'wq', op: 'pet', id: q.o.id }); } for (const o of R.P.values()) { if (o.id === R.me) continue; wp.set(o.g.position.x, o.g.position.y + 1.1, o.g.position.z); const ds = wp.distanceTo(R.cam.position); wp.project(R.cam); if (wp.z > 1) continue; const sx = (wp.x + 1) / 2 * innerWidth, sy = (1 - wp.y) / 2 * innerHeight, h = innerHeight / ds * 1.05, d = Math.hypot((e.clientX - sx) * 1.8, e.clientY - sy); if (d < Math.max(26, h) && (!b || ds < b.ds)) b = { o, ds }; } if (b) return R.ui.open('player', b.o); if (R.fp && !R.mob && R.ren.domElement.requestPointerLock) { try { const q = R.ren.domElement.requestPointerLock(); q && q.catch && q.catch(() => {}); } catch {} }
}
// لو انقطع النت ورجع (اتصال جديد) ندخل المكان من جديد
function nearest() { const me = R.me_(); if (!me) return; { const s = typeof ws !== 'undefined' && ws; if (s && s.readyState === 1 && s !== R.sock) { const old = R.sock; R.sock = s; if (old) { R.ui.say('رجع النت، ندخلك من جديد'); return R.go(R.zone); } } } const p = me.g.position; let b = null; if (!R.sit && !R.freeze) for (const s of R.spots) { if (Math.abs(s.y - me.y) > 1.6 || (s.on && !s.on())) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d > s.r) continue; const sc = d / s.r + (s.low ? .35 : 0) - (s.hi && s.hi() ? .7 : 0); if (!b || sc < b.sc) b = { s, sc }; } const n = b && b.s; if (n !== R.near || R.sit !== R.sitWas) { R.near = n; R.sitWas = R.sit; R.ui.prompt(); } else if ((n && n.dyn) || (R.sit && R.sit.n)) R.ui.prompt(true);
  if (R.zone === 'realm' && R.q_) { R.L.relics.forEach((r, i) => { const o = R.city.relics[i]; if (o.visible && Math.hypot(r[0] - p.x, r[1] - p.z) < 1.7 && Math.abs(r[2] - me.y) < 2 && performance.now() - (o.userData.t || 0) > 1500) { o.userData.t = performance.now(); send({ t: 'wq', op: 'relic', i }); } }); const i = R.city.C.P.isleAt(p.x, p.z); if (i && i.id !== R.isle) { const f = R.isle; R.isle = i.id; if (f != null || !R.cine) R.ui.place(i.n, R.city.day && R.city.day.hint(i.id)); R.ui.zone(); } }
  const po = R.zone === 'realm' && R.city.C.portal.material.uniforms.uK; if (po) R.gk = R.near && R.near.id === 'gate' ? 1 : .3; }

// ---------- الشبكة ----------
function bin(b) { // أماكن اللاعبين ثنائية (world.js: pack)
  if (!R.open) return; const d = new DataView(b); if (d.getUint8(0) !== 1) return;
  for (let o = 1; o + 12 <= d.byteLength; o += 12) { const id = d.getUint32(o, true); if (id === R.me) continue; const p = R.P.get(id); if (p) { p.tx = d.getInt16(o + 4, true) / 100; p.tz = d.getInt16(o + 6, true) / 100; p.ty = d.getInt16(o + 8, true) / 100; p.try = d.getUint8(o + 10) / 256 * TAU; p.na = d.getUint8(o + 11); } }
}
function net(m) {
  if (!R.open) return; const t = m.t; if (t === 'wst') return state(m); if (t === 'wadd') { if (R.world) addP(m.p); return; } if (t === 'wdel') return delP(m.id);
  if (t === 'wp') { for (const [id, x, z, ry, a, y] of m.p) { if (id === R.me) continue; const o = R.P.get(id); if (o) { o.tx = x; o.tz = z; o.ty = y || 0; o.try = ry; o.na = a; } } return; }
  if (t === 'wpos') { const me = R.me_(); R.ui.fade(false); if (me) { R.vx = R.vz = 0; me.g.rotation.z = 0; me.g.position.set(m.x, m.y, m.z); me.y = m.y; R.vy = 0; R.sit = null; R.safe = [m.x, m.y, m.z]; if (m.ry != null) { me.g.rotation.y = m.ry; R.yaw = m.ry; } } return; }
  if (t === 'wsay') { const o = R.P.get(m.id); if (o && !R.blk.includes(o.pid)) { R.ui.bubble(o, m.x); o.ch.talk = Math.min(5, .8 + String(m.x || '').length * .07); if (m.id !== R.me) R.sound.fx('pop-small-in', .25); } return; }
  if (t === 'wlk') { const o = R.P.get(m.id); if (o) { const me = o.id === R.me && R.sit; addP({ ...o, look: m.look, x: o.g.position.x, y: o.g.position.y, z: o.g.position.z, ry: o.g.rotation.y, a: Math.max(0, o.anim), tt: 'tt' in m ? m.tt : o.tt, tb: 'tb' in m ? m.tb : o.tb, ctt: 'ctt' in m ? m.ctt : o.ctt, pn: 'pn' in m ? m.pn : o.pn }); const q = R.P.get(m.id); q.y = o.y; q.tx = o.tx; q.tz = o.tz; q.ty = o.ty; } return; }
  if (t === 'wsync') { if (m.a >= 4 && m.a !== 7 && m.a !== 8) R.doEmote(m.a); return; }
  if (t === 'wsouq') return void (R.zone === 'realm' && souq()); if (t === 'wblk') { R.blk = m.list; return; }
  if (t === 'wpgo') { close(); try { pickGame(m.g); } catch {} const c = document.getElementById('code'), j = document.getElementById('join'); if (c && j) { c.value = m.code; j.click(); } return; }
  if (t === 'wfx') { if (m.k === 'pet') { const o = R.P.get(m.id); if (o && o.pet) { PET.touch(o.pet); R.ui.hearts(o.pet.g.position); R.sound.pet(o.pet.kind, o.pet.g.position); } } else if (m.k === 'pc' || m.k === 'pp') { const o = R.P.get(m.id); if (o && o.pet) { if (m.k === 'pc') { PET.call(o.pet); R.sound.pet(o.pet.kind, o.pet.g.position); } else PET.act(o.pet, 'play'); } } else if (m.k === 'pn') { const o = R.P.get(m.id); if (o) { o.pn = m.n; R.ui.ptag(o); } } else if (R.zone === 'realm' && R.city.play) R.city.play.fx(m); return; }
  if (t === 'wq') return quest(m); if (t === 'werr') { if (m.deny) { R.ui.load(null); if (!R.zone) R.go('realm'); } return R.ui.say(m.x); }
  if (t === 'we') { if (R.city && R.city.live) R.city.live.net(m); return; }
  if (t === 'w4') { if (R.w4 && R.zone === 'realms') R.w4.net(m); return; }
  if (R.ui.net(m)) return; if (R.world && R.world.net) R.world.net(m);
}
function quest(m) {
  if (m.k === 'first') return gotPet(R, m); if (m.k === 'rid') { R.q_ = m.q; return R.city && R.city.day && R.city.day.rid(m); }
  if (m.q) { R.q_ = m.q; if (R.city) R.city.relics.forEach((o, i) => { o.visible = !m.q.relics.includes(i); }); } if (m.bal != null) { R.bal = m.bal; R.ui.bal(); }
  if (m.k === 'relic') { R.ui.reward(m.all ? 'جمعت كل الجواهر' : `جوهرة ${m.q.relics.length} من ${m.q.relicN}`, m.got); R.sound.fx('notification-success-sparkle', .5); }
  if (m.ev && m.ev.length) { m.ev.forEach(e => R.ui.reward(e.g === 'ach' ? `إنجاز: ${e.n}، ${tier(e.tier)}` : e.all ? (e.g === 'week' ? 'خلّصت مهام الأسبوع' : 'خلّصت مهام اليوم') : e.n, e.got, e.g)); R.sound.fx('notification-success-flourish', .45); }
  if (m.k === 'find') { const f = R.L.finds.find(q => q.id === m.i); R.ui.story(f, m.got); R.sound.fx('notification-success-sparkle', .5); }
  if (m.k === 'pn' && R.cat) { R.cat.pn = m.pn; R.ui.say('انحفظ الاسم'); if (R.ui.cur === 'comp') R.ui.open('comp'); else if (R.ui.cur === 'petview') { const q = document.querySelector('#rl .pvw'); if (q && q.redraw) q.redraw(); } }
  if (m.k === 'lamp') { R.city.C.order.forEach(o => { o.m.material.emissiveIntensity = m.done || m.seq.includes(o.i) ? 1.6 : 0; }); if (m.bad) { R.ui.say('مو هذا الترتيب، من الأول'); R.sound.fx('notification-error-soft', .4); } else if (m.done) { R.ui.reward('رتّبت القناديل', m.got); R.sound.fx('shimmer-long-bright', .5); setTimeout(() => R.city.C.order.forEach(o => { o.m.material.emissiveIntensity = 0; }), 6000); } else R.sound.fx('foley-glass-touch', .5, 1 + m.seq.length * .12); }
  if (m.k === 'td' && R.city && R.city.day) R.city.day.got(m);
  R.ui.quests();
}

// ---------- الدورة ----------
let last = 0, nt = 0, fr = 0;
function loop(n) {
  if (!R.open) return; R.raf = requestAnimationFrame(loop); if (R.pace.skip(n)) return; if (R.rs) { R.rs = 0; ratio(); } const dt = Math.min(.05, (n - last) / 1000 || .016), t = n / 1000; last = n; const w = R.world; if (!w || !R.me_() || document.hidden) return; fr++; if (R.alt) { remote(0); R.alt.update(dt, t); R.ren.render(R.alt.scene, R.alt.cam); R.sound.tick(dt); return watch(n); }
  const py = w.play; if (py) py.pre(dt, t); if (w.live) w.live.pre(dt); step(dt); remote(dt); if (w.trails) w.trails.tick(dt, R.ren.domElement.height * .5 / Math.tan(R.cam.fov * Math.PI / 360)); PET.tick(dt, R.ren.domElement.height * .5 / Math.tan(R.cam.fov * Math.PI / 360)); camera(dt, t); for (const f of w.tick) f(t, dt); if (w.live) w.live.tick(t, dt); if ((nt -= dt) < 0) { nt = .12; nearest(); R.ui.slow(); } if (R.coach && !R.cine) R.coach.tick(dt); if (R.zone === 'realm' && w.bye) w.bye(dt); if (R.zone === 'realm') { const u = w.C.portal.material.uniforms.uK; u.value += ((R.gk || .3) - u.value) * Math.min(1, dt * 2.4); }
  w.sky.update(dt, t, R.cine ? R.cam.position.clone().setY(2).lerp(new T.Vector3(0, 2, 0), .5) : R.me_().g.position); if (py) py.post(dt, t); const u = w.water.material.uniforms; u.uFogC.value.copy(w.scene.fog.color); u.uFog.value.set(w.scene.fog.near, w.scene.fog.far); R.budget.pre(dt); reflect(w); R.ren.render(w.scene, R.cam); R.budget.post(); R.ui.tags(dt); R.sound.tick(dt); watch(n);
}
export async function open(zone = 'realm') {
  if (R.open) return; R.ui = R.ui || makeUI(R); R.sound = R.sound || new Sound(R); R.open = true; R.zone = ''; R.ui.show(); tev('city'); const slow = LS.get('tarteeb-realm-seen') ? '' : ' أول مرة تاخذ ثواني'; R.ui.load('مدينة ترتيب', 'نجهّز الجزر…' + slow); document.body.classList.add('wopen');
  try { init(); R.L = R.L || await fetch('/realm/layout.json').then(r => r.json()); const cat = await R.post('/api/world/realm', {}); window.OLD_ROSTER = !!cat.old; window.OLD_PETS = !!cat.oldp; if (cat.items) { R.cat = cat; R.own = new Set(cat.own || []); R.items = new Set(); (cat.items || []).forEach(() => {}); R.blk = cat.blk || []; } R.meta = R.meta || await fetch('/api/world/meta').then(r => r.json()); await (document.fonts ? Promise.race([Promise.all(['400 40px Lalezar', '700 16px Tajawal'].map(f => document.fonts.load(f, 'ترتيب'))), new Promise(r => setTimeout(r, 2500))]) : 0); await new Promise(r => setTimeout(r, 30)); R.M = R.M || mats(R.mob); if (R.open) R.ui.load('مدينة ترتيب', 'نجهّز الأبطال…' + slow); await AV.load(); AV.setCam(R.cam); PET.setCam(R.cam); PET.setQuality(R.q); AV.setExt(ACC.ext); } catch (e) { console.error('realm', e); tev('city_fail'); const gl = /webgl/i.test(e && e.message || ''); return R.ui.load('ما قدرنا نفتح المدينة', gl ? 'متصفحك موقّف الرسم ثلاثي الأبعاد. جرّب متصفح ثاني، وباقي الألعاب تشتغل عندك عادي.' : !navigator.onLine ? 'أنت بدون نت الحين.' : 'النت ضعيف أو الموقع يتحدث. جرّب بعد شوي.', true); }
  if (!R.open) return; R.fp = !!LS.get('tarteeb-rfp', false); R.ui.cam(); R.want = 6.4; window.worldNet = net; window.worldBin = bin; cancelAnimationFrame(R.raf); last = performance.now(); fw.t = last; fw.n = 0; R.pace.reset(); R.raf = requestAnimationFrame(loop); R.go(zone === 'plaza' ? 'realm' : zone);
}
export function close() {
  if (!R.open) return; if (R.city && R.city.live) R.city.live.leave(); if (R.zone === 'realms' && R.w4) R.w4.leave(); R.L = R.L0 || R.L; R.open = false; cancelAnimationFrame(R.raf); clearTimeout(R.jt); if (R.editing) R.editing.end(); if (R.scoping) R.scoping(); R.ui.close(); R.ui.hide(); R.sound.stop(); document.body.classList.remove('wopen'); if (document.pointerLockElement) document.exitPointerLock(); try { send({ t: 'wleave' }); } catch {} for (const id of [...R.P.keys()]) delP(id); if (R.homeW) { R.homeW.dispose(); R.homeW = null; } R.keys = {}; R.cine = null; R.zone = ''; R.isle = null;
}
R.exit = close; R.retry = () => { close(); setTimeout(() => open(), 80); }; export const _R = R;
