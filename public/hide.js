// ================= الغميضة: بيت سعودي ثري دي =================
// المتخبّي: منظور من ورا، يتنكّر بأي غرض قريب (E)، يقفل مكانه (R)، يصفّر (Q).
// الدوّار: منظور العين، يرمي النعال بالضغط. الخريطة والأغراض من hide-map.js (نفسها بالسيرفر).
const HD = { T: null, U: null, HC: null, r: null, scene: null, cam: null, ents: {}, me: { x: 17, z: 11 }, yaw: 0, pitch: -.15, keys: {}, joy: null, look: null, boxes: [], walls: [], built: false, loading: false, raf: 0, last: 0, lastSend: 0, ac: null, fx: [], gid: '', tgt: null, lockMv: false };
const hdg = () => S && S.game === 'hide' && S.g;
const HM = () => window.HIDEMAP;
const hdN = n => String(n); // أرقام إنجليزية (الصفر العربي يشبه النقطة)
const hdTime = ms => { const s = Math.ceil(ms / 1000); return hdN(Math.floor(s / 60)) + ':' + hdN(String(s % 60).padStart(2, '0')); };

// ---------- الأصوات (صفّارات وضربات) ----------
function hdAC() { try { const a = HD.ac || (HD.ac = new (window.AudioContext || window.webkitAudioContext)()); if (a.state === 'suspended') { const r = a.resume(); if (r && r.catch) r.catch(() => {}); } return a; } catch { return null; } }
function hdMuted() { try { return localStorage.getItem('tarteeb-mute') === '1'; } catch { return false; } }
function hdWhistle(kind, x, z) { // صوت التصفير، أعلى كل ما كان أقرب، ويمين/يسار حسب مكانه
  const ac = hdAC(); if (!ac || hdMuted()) return;
  const dx = x - HD.me.x, dz = z - HD.me.z, d = Math.hypot(dx, dz), vol = Math.max(.04, Math.min(.5, 2.2 / (1 + d * .45)));
  const rel = Math.atan2(dx, dz) - HD.yaw, pan = Math.max(-1, Math.min(1, -Math.sin(rel)));
  const t = ac.currentTime, g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  g.gain.setValueAtTime(0, t); (p ? g.connect(p).connect(ac.destination) : g.connect(ac.destination)); if (p) p.pan.value = pan;
  const tone = (f0, f1, a, b, type = 'sine') => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t + a); o.frequency.exponentialRampToValueAtTime(f1, t + b); const gg = ac.createGain(); gg.gain.setValueAtTime(0, t + a); gg.gain.linearRampToValueAtTime(vol, t + a + .02); gg.gain.linearRampToValueAtTime(0, t + b); o.connect(gg).connect(g); o.start(t + a); o.stop(t + b + .02); };
  g.gain.linearRampToValueAtTime(1, t + .01);
  if (kind === 0) { tone(1400, 2600, 0, .22); tone(2600, 1500, .25, .55); }
  else if (kind === 1) { tone(2200, 2200, 0, .12); tone(2200, 2200, .18, .3); tone(1700, 1700, .36, .6); }
  else if (kind === 2) { tone(500, 900, 0, .18, 'square'); tone(900, 420, .2, .45, 'square'); }
  else { tone(1800, 900, 0, .35, 'triangle'); tone(900, 1900, .38, .7, 'triangle'); }
}
const hdSfx = n => { try { sfx(n); } catch {} };

// ---------- بناء الأغراض (مجسمات بسيطة بحدود حبر) ----------
const HDC = { wood: 0x9a6a3c, dark: 0x5a3b22, brass: 0xd1a33c, red: 0xb3241c, cream: 0xf2e6cc, white: 0xf4f2ec, black: 0x1d1b19, grey: 0x8d8c88, steel: 0xc7cbd0, green: 0x3f8f3a, blue: 0x2a5bd7, sky: 0x8fc3e8, brown: 0xa77b4f, sand: 0xd9c095, terra: 0xb5563a, yellow: 0xf2c14e, navy: 0x1d2a4a };
function hdMat(c) { const k = 'm' + c; return HD.mats[k] || (HD.mats[k] = new HD.T.MeshLambertMaterial({ color: c })); }
function hdBuilders() {
  const T = HD.T;
  const add = (g, geo, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, hdMat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const bx = (g, w, h, d, c, x = 0, y = 0, z = 0, ry = 0) => add(g, new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, 0, ry);
  const cy = (g, rt, rb, h, c, x = 0, y = 0, z = 0, seg = 14) => add(g, new T.CylinderGeometry(rt, rb, h, seg), c, x, y + h / 2, z);
  const sp = (g, r, c, x, y, z, sy = 1) => { const m = add(g, new T.SphereGeometry(r, 10, 8), c, x, y, z); m.scale.y = sy; return m; };
  const legs = (g, w, d, h, c, t = .05) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, t, h, t, c, sx * (w / 2 - t), 0, sz * (d / 2 - t)); };
  const B = {
    dallah(g) { cy(g, .07, .1, .16, HDC.brass); cy(g, .04, .07, .08, HDC.brass, 0, .16); cy(g, .07, .04, .06, HDC.brass, 0, .24); add(g, new T.ConeGeometry(.05, .07, 12), HDC.brass, 0, .33, 0); add(g, new T.CylinderGeometry(.012, .02, .18, 6), HDC.brass, 0, .22, .1, 1.1); add(g, new T.TorusGeometry(.06, .012, 6, 12, Math.PI), HDC.dark, 0, .2, -.08, 0, Math.PI / 2, -Math.PI / 2); },
    tray(g) { cy(g, .25, .25, .03, HDC.steel, 0, 0, 0, 20); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; cy(g, .03, .022, .05, HDC.white, Math.cos(a) * .15, .03, Math.sin(a) * .15, 8); } },
    mabkhara(g) { bx(g, .2, .14, .2, HDC.dark); cy(g, .07, .09, .12, HDC.brass, 0, .14); cy(g, .1, .07, .06, HDC.dark, 0, .26); },
    masnad(g) { bx(g, .75, .46, .3, HDC.red); bx(g, .77, .08, .31, HDC.cream, 0, .2); bx(g, .77, .03, .31, HDC.black, 0, .12); },
    tarraha(g) { bx(g, 1.8, .14, .7, HDC.red); bx(g, 1.81, .03, .2, HDC.cream, 0, .12, .2); bx(g, 1.81, .02, .08, HDC.black, 0, .145, -.1); },
    tv(g) { bx(g, 1.3, .5, .45, HDC.dark); bx(g, 1.32, .03, .46, HDC.wood, 0, .5); bx(g, 1.2, .72, .06, HDC.black, 0, .56, .1); bx(g, 1.1, .62, .01, 0x2e4a66, 0, .61, .135); },
    sofa(g, w = 2.2) { bx(g, w, .42, .9, 0xc9b28c); bx(g, w, .5, .22, 0xb59a72, 0, .38, -.34); bx(g, .18, .25, .9, 0xb59a72, -w / 2 + .09, .42); bx(g, .18, .25, .9, 0xb59a72, w / 2 - .09, .42); for (let i = -1; i <= 1; i += 2) bx(g, w / 2 - .25, .1, .6, 0xd9c6a2, i * (w / 4 - .02), .42, .08); },
    armchair(g) { B.sofa(g, .95); },
    ctable(g) { bx(g, 1.2, .06, .7, HDC.wood, 0, .39); legs(g, 1.1, .6, .39, HDC.dark); bx(g, .9, .03, .45, HDC.dark, 0, .12); },
    plant(g) { cy(g, .2, .15, .35, HDC.terra); for (const [x, y, z, r] of [[0, .7, 0, .26], [.12, .9, .05, .18], [-.1, .95, -.05, .17], [0, 1.05, .08, .14]]) sp(g, r, HDC.green, x, y, z); },
    fridge(g) { bx(g, .8, 1.8, .7, HDC.white); bx(g, .8, .02, .02, HDC.grey, 0, 1.2, .35); bx(g, .03, .35, .04, HDC.grey, .3, 1.3, .37); bx(g, .03, .5, .04, HDC.grey, .3, .55, .37); },
    stove(g) { bx(g, .7, .88, .65, HDC.white); bx(g, .7, .03, .65, HDC.black, 0, .88); for (const [x, z] of [[-.17, -.15], [.17, -.15], [-.17, .15], [.17, .15]]) cy(g, .08, .08, .015, HDC.grey, x, .91, z); bx(g, .5, .35, .02, HDC.black, 0, .25, .33); },
    counter(g) { bx(g, 2.4, .88, .62, 0xe9e4da); bx(g, 2.44, .05, .66, 0x6b6560, 0, .88); for (let i = 0; i < 4; i++) bx(g, .02, .7, .02, HDC.grey, -1.2 + .6 * (i + .5), .1, .32); },
    pot(g) { cy(g, .25, .23, .32, HDC.steel, 0, 0, 0, 18); cy(g, .26, .26, .03, HDC.grey, 0, .32, 0, 18); cy(g, .03, .03, .05, HDC.black, 0, .35); bx(g, .65, .04, .05, HDC.black, 0, .25); },
    cooler(g) { cy(g, .16, .18, .72, HDC.white); cy(g, .15, .15, .34, 0x4fa6e0, 0, .72); cy(g, .05, .05, .04, 0x4fa6e0, 0, 1.06); bx(g, .04, .04, .05, HDC.red, -.05, .55, .17); bx(g, .04, .04, .05, HDC.blue, .05, .55, .17); },
    water(g) { bx(g, .45, .3, .3, 0xeaf3fb); bx(g, .46, .12, .31, HDC.blue, 0, .1); },
    bucket(g) { cy(g, .16, .13, .34, HDC.blue); add(g, new T.TorusGeometry(.15, .008, 4, 14, Math.PI), HDC.grey, 0, .34, 0); },
    dtable(g) { bx(g, 1.6, .05, .9, HDC.wood, 0, .71); legs(g, 1.5, .8, .71, HDC.dark, .06); },
    chair(g) { bx(g, .45, .05, .45, HDC.wood, 0, .45); legs(g, .42, .42, .45, HDC.dark, .04); bx(g, .45, .45, .05, HDC.wood, 0, .45, -.2); },
    bed(g) { bx(g, 1.7, .3, 2.1, HDC.wood); bx(g, 1.62, .2, 2, HDC.white, 0, .3); bx(g, 1.64, .12, 1.3, 0x7a4fb0, 0, .42, .35); bx(g, 1.7, .9, .08, HDC.dark, 0, 0, -1.03); },
    wardrobe(g) { bx(g, 1.6, 2.1, .6, HDC.wood); bx(g, .02, 1.9, .02, HDC.dark, 0, .1, .3); bx(g, .03, .3, .03, HDC.brass, -.06, 1, .31); bx(g, .03, .3, .03, HDC.brass, .06, 1, .31); },
    dresser(g) { bx(g, 1.1, .75, .45, HDC.wood); bx(g, .7, .7, .04, HDC.dark, 0, .75, -.18); bx(g, .62, .62, .01, 0xcfe3ef, 0, .79, -.155); for (const y of [.2, .5]) bx(g, .9, .02, .02, HDC.dark, 0, y, .23); },
    shoes(g) { bx(g, 1, .9, .35, 0xe8dcc4); bx(g, .02, .8, .02, HDC.grey, 0, .05, .18); bx(g, 1, .03, .36, HDC.wood, 0, .9); },
    suitcase(g) { bx(g, .45, .6, .26, 0x2b2b33); bx(g, .02, .6, .27, HDC.grey, -.12); bx(g, .02, .6, .27, HDC.grey, .12); bx(g, .2, .05, .04, HDC.black, 0, .62); },
    tire(g) { add(g, new T.TorusGeometry(.24, .09, 8, 18), HDC.black, 0, .33, 0); cy(g, .14, .14, .16, HDC.grey, 0, .25, 0).rotation.x = Math.PI / 2; },
    barrel(g) { cy(g, .29, .29, .9, HDC.blue, 0, 0, 0, 16); for (const y of [.25, .62]) cy(g, .3, .3, .04, 0x1d3f9a, 0, y, 0, 16); },
    bike(g) { for (const x of [-.55, .55]) add(g, new T.TorusGeometry(.3, .03, 6, 16), HDC.black, x, .33, 0, 0, 0, 0); add(g, new T.CylinderGeometry(.025, .025, 1, 6), HDC.red, 0, .55, 0, 0, 0, Math.PI / 2.4); add(g, new T.CylinderGeometry(.025, .025, .8, 6), HDC.red, -.1, .5, 0, 0, 0, -Math.PI / 3); bx(g, .25, .05, .1, HDC.black, -.2, .8); bx(g, .05, .3, .05, HDC.grey, .48, .6); bx(g, .45, .03, .03, HDC.grey, .48, .9); },
    box(g) { bx(g, .55, .45, .5, 0xc49a62); bx(g, .56, .02, .1, 0xe2c79a, 0, .44); },
    palm(g) { for (let i = 0; i < 9; i++) cy(g, .2 - i * .008, .22 - i * .008, .5, i % 2 ? 0x8a6a45 : 0x7a5a38, 0, i * .48, 0, 9); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, f = new T.Group(); f.position.set(0, 4.3, 0); f.rotation.y = a; g.add(f); const l = add(f, new T.BoxGeometry(.32, .04, 2), HDC.green, 0, 0, 1); l.rotation.x = .55; } sp(g, .28, 0xb8782e, 0, 4.1, 0); },
    car(g) { bx(g, 4.7, .95, 2, HDC.white, 0, .45); bx(g, 3, .75, 1.86, HDC.white, -.4, 1.35); bx(g, 3.02, .55, 1.88, 0x253247, -.4, 1.45); bx(g, 4.72, .12, 2.02, HDC.grey, 0, .5); for (const x of [-1.5, 1.5]) for (const z of [-.95, .95]) { const w = cy(g, .4, .4, .3, HDC.black, x, .25, z, 14); w.rotation.x = Math.PI / 2; w.position.y = .4; } bx(g, .1, .2, .5, 0xfff2a8, 2.35, .85, .6); bx(g, .1, .2, .5, 0xfff2a8, 2.35, .85, -.6); },
    grill(g) { legs(g, .8, .38, .5, HDC.black, .03); bx(g, .9, .2, .45, HDC.black, 0, .5); bx(g, .8, .04, .35, 0xff6a2a, 0, .68); for (let i = -2; i <= 2; i++) bx(g, .04, .02, .4, HDC.grey, i * .16, .72); },
    pchair(g) { bx(g, .55, .05, .5, HDC.white, 0, .42); legs(g, .5, .45, .42, HDC.white, .05); bx(g, .55, .42, .05, HDC.white, 0, .45, -.24); bx(g, .05, .2, .45, HDC.white, -.25, .45); bx(g, .05, .2, .45, HDC.white, .25, .45); },
    jerry(g) { bx(g, .3, .4, .2, HDC.red); cy(g, .03, .03, .06, HDC.black, .08, .4); bx(g, .12, .04, .04, HDC.black, -.05, .4); },
    lamp(g) { cy(g, .15, .17, .04, HDC.dark); cy(g, .02, .02, 1.15, HDC.brass, 0, .04); cy(g, .12, .2, .3, 0xf3e6c0, 0, 1.18); },
    dates(g) { cy(g, .15, .12, .03, HDC.white, 0, 0, 0, 16); for (let i = 0; i < 7; i++) sp(g, .03, 0x5a2a12, Math.cos(i) * .08 * (i % 2 + .3), .05, Math.sin(i) * .08 * (i % 2 + .3), 1.6); },
    thermos(g) { cy(g, .07, .07, .26, 0xd7b45c); cy(g, .05, .06, .06, HDC.dark, 0, .26); cy(g, .03, .03, .04, HDC.dark, 0, .32); },
    tent(g) { const c = 0x2b2622; bx(g, 4.4, 1.3, .08, c, 0, 0, -1.56); bx(g, .08, 1.3, 3.2, c, -2.16); bx(g, .08, 1.3, 3.2, c, 2.16); for (const s of [-1, 1]) { const m = bx(g, 4.5, .06, 1.8, c, 0, 0, 0); m.position.set(0, 1.75, s * .78); m.rotation.x = s * .55; } bx(g, 4.4, .12, .09, HDC.red, 0, 1, -1.5); bx(g, 4.4, .06, .09, HDC.cream, 0, .9, -1.5); bx(g, 3.6, .05, 2.4, HDC.red, 0, 0, 0); for (const x of [-1.2, 1.2]) bx(g, .9, .14, .6, HDC.red, x, 0, -1.1); },
    washer(g) { bx(g, .65, .9, .62, HDC.white); const d = cy(g, .2, .2, .03, 0x6d8aa0, 0, .42, .3, 18); d.rotation.x = Math.PI / 2; d.position.set(0, .45, .31); bx(g, .65, .1, .02, HDC.grey, 0, .78, .31); },
    broom(g) { cy(g, .015, .015, 1.1, HDC.wood, 0, .2); bx(g, .28, .2, .06, 0xd9b44a, 0, 0); },
    pillow(g) { const m = bx(g, .6, .2, .4, 0xf0e2c8); m.scale.y = .9; bx(g, .61, .04, .41, HDC.red, 0, .08); },
    quran(g) { for (const s of [-1, 1]) { const m = bx(g, .05, .5, .32, HDC.dark); m.rotation.z = s * .45; m.position.x = s * .08; } bx(g, .34, .04, .24, 0x1f6b3a, 0, .38).rotation.z = .2; },
    ac(g) { bx(g, 1, .3, .22, HDC.white); bx(g, .9, .03, .02, HDC.grey, 0, .05, .11); },
    rug(g) { bx(g, 3.2, .012, 2.2, 0x8a2a22); bx(g, 2.8, .014, 1.8, 0xc9a24a); bx(g, 2.5, .016, 1.5, 0x8a2a22); },
    gas(g) { cy(g, .16, .16, .48, 0x3a6fa8); cy(g, .1, .14, .08, 0x3a6fa8, 0, .48); cy(g, .03, .03, .06, HDC.brass, 0, .56); }
  };
  return B;
}
// يبني غرض مع حدود حبر (للمتنكرين والأغراض المتحركة)
function hdMake(k, outline = true) {
  const T = HD.T, g = new T.Group(); (HD.B[k] || HD.B.box)(g);
  if (outline) { const lines = []; g.updateMatrixWorld(true); g.traverse(m => { if (m.isMesh) { const e = new T.EdgesGeometry(m.geometry, 35); e.applyMatrix4(m.matrix); lines.push(e); } }); if (lines.length) g.add(new T.LineSegments(HD.U.mergeGeometries(lines), HD.ink)); }
  return g;
}

// ---------- الأرضيات ----------
function hdTex(kind) {
  const T = HD.T, c = document.createElement('canvas'), s = 256; c.width = c.height = s; const x = c.getContext('2d');
  const noise = (n, a, col) => { for (let i = 0; i < n; i++) { x.fillStyle = col; x.globalAlpha = Math.random() * a; x.fillRect(Math.random() * s, Math.random() * s, 2, 2); } x.globalAlpha = 1; };
  if (kind === 'carpet') { x.fillStyle = '#8f2119'; x.fillRect(0, 0, s, s); x.strokeStyle = '#d7a64a'; x.lineWidth = 5; x.strokeRect(10, 10, s - 20, s - 20); x.fillStyle = '#d7a64a'; x.save(); x.translate(s / 2, s / 2); x.rotate(Math.PI / 4); x.fillRect(-34, -34, 68, 68); x.fillStyle = '#16130f'; x.fillRect(-22, -22, 44, 44); x.fillStyle = '#f0e2c0'; x.fillRect(-10, -10, 20, 20); x.restore(); noise(900, .2, '#000'); }
  else if (kind === 'marble') { x.fillStyle = '#ece6db'; x.fillRect(0, 0, s, s); x.strokeStyle = '#cfc6b6'; x.lineWidth = 2; x.strokeRect(0, 0, s, s); x.strokeStyle = 'rgba(150,140,125,.35)'; x.lineWidth = 1; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(Math.random() * s, 0); x.bezierCurveTo(Math.random() * s, s / 3, Math.random() * s, s * .6, Math.random() * s, s); x.stroke(); } }
  else if (kind === 'tile') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4f4f0' : '#cfdde6'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#9fb0bb'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, s); x.moveTo(0, i * 64); x.lineTo(s, i * 64); x.stroke(); } }
  else if (kind === 'wood') { for (let i = 0; i < 8; i++) { x.fillStyle = ['#b98955', '#a87a49', '#c49461'][i % 3]; x.fillRect(0, i * 32, s, 32); x.fillStyle = '#6e4a2a'; x.fillRect(0, i * 32, s, 2); x.fillRect((i * 97) % s, i * 32, 2, 32); } noise(500, .2, '#3a2412'); }
  else if (kind === 'concrete') { x.fillStyle = '#a9a69f'; x.fillRect(0, 0, s, s); noise(3000, .25, '#55524c'); }
  else { x.fillStyle = '#e2cf9f'; x.fillRect(0, 0, s, s); noise(4000, .3, '#b89a62'); noise(1500, .3, '#fff6dc'); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- بناء البيت (الثابت كله ينجمع بمجسمات قليلة عشان الجوال) ----------
function hdBuild() {
  const T = HD.T, M = HM(), U = HD.U;
  const sc = HD.scene = new T.Scene(); sc.background = new T.Color(0x9fd0f0); sc.fog = new T.Fog(0x9fd0f0, 30, 70);
  sc.add(new T.HemisphereLight(0xeaf4ff, 0xc2a27a, 1.15)); sc.add(new T.AmbientLight(0xffffff, .45));
  const sun = new T.DirectionalLight(0xfff0d6, 1.7); sun.position.set(22, 30, 12); sun.target.position.set(16, 0, 13); sc.add(sun, sun.target);
  if (HD.shadows) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); sun.shadow.bias = -.0006; }
  // الأرضيات
  for (const r of M.ROOMS) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, t = hdTex(r.f); t.repeat.set(w / (r.f === 'carpet' ? 3 : r.f === 'tile' ? 2 : 2.5), d / (r.f === 'carpet' ? 3 : r.f === 'tile' ? 2 : 2.5));
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(r.x0 + w / 2, 0, r.z0 + d / 2); m.receiveShadow = true; sc.add(m);
  }
  const out = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshLambertMaterial({ color: 0xd8c08c })); out.rotation.x = -Math.PI / 2; out.position.set(16, -.02, 13); sc.add(out);
  // الثابت: نجمع حسب اللون
  const byMat = new Map(), lines = [];
  const put = (obj, outline = true) => { obj.updateMatrixWorld(true); obj.traverse(m => { if (!m.isMesh) return; const geo = m.geometry.clone().applyMatrix4(m.matrixWorld); const k = m.material.color.getHex(); if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(geo.index ? geo.toNonIndexed() : geo); if (outline) { const e = new T.EdgesGeometry(m.geometry, 35); e.applyMatrix4(m.matrixWorld); lines.push(e); } }); };
  // الجدران: بيج من جوا، وطوب للسور
  HD.walls = [];
  for (const b of M.WALLS) {
    const w = b[2] - b[0], d = b[3] - b[1], yard = (b[1] >= M.HOUSE - .2 && Math.abs(d) < .3 && b[1] > M.HOUSE) || b[0] < .2 && b[1] >= M.HOUSE || b[2] > M.W - .2 && b[1] >= M.HOUSE || b[1] > M.H - .2;
    const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(w, M.WALL_H, d), hdMat(yard ? 0xd8b98a : 0xf1e8d6)); m.position.set(b[0] + w / 2, M.WALL_H / 2, b[1] + d / 2); g.add(m);
    const cap = new T.Mesh(new T.BoxGeometry(w + .02, .12, d + .02), hdMat(yard ? 0xb38b5a : 0xc9b48e)); cap.position.set(b[0] + w / 2, M.WALL_H + .06, b[1] + d / 2); g.add(cap);
    if (!yard) { const sk = new T.Mesh(new T.BoxGeometry(w + .02, .14, d + .02), hdMat(0x8a6a45)); sk.position.set(b[0] + w / 2, .07, b[1] + d / 2); g.add(sk); }
    put(g); HD.walls.push(new T.Box3(new T.Vector3(b[0], 0, b[1]), new T.Vector3(b[2], M.WALL_H + .1, b[3])));
  }
  // واجهة البيت على الحوش: شبابيك، إطار الباب، وشرفات نجدية فوق
  const fac = new T.Group(), Z = M.HOUSE + .12;
  for (const x of [2.2, 8.5, 11, 21, 25, 29]) { const fr = new T.Mesh(new T.BoxGeometry(1.5, 1.2, .08), hdMat(0xf2e6cc)); fr.position.set(x, 1.55, Z); fac.add(fr); const gl = new T.Mesh(new T.BoxGeometry(1.25, .95, .1), hdMat(0x5f9ec7)); gl.position.set(x, 1.55, Z + .01); fac.add(gl); const bar = new T.Mesh(new T.BoxGeometry(.06, .95, .12), hdMat(0x1f5a3a)); bar.position.set(x, 1.55, Z + .02); fac.add(bar); }
  for (const [x0, x1] of [[16, 18], [4, 6]]) { const tp = new T.Mesh(new T.BoxGeometry(x1 - x0 + .5, .35, .3), hdMat(0x9a6a3c)); tp.position.set((x0 + x1) / 2, 2.35, M.HOUSE); fac.add(tp); for (const x of [x0 - .12, x1 + .12]) { const sd = new T.Mesh(new T.BoxGeometry(.24, 2.35, .3), hdMat(0x9a6a3c)); sd.position.set(x, 1.17, M.HOUSE); fac.add(sd); } }
  const tri = new T.CylinderGeometry(0, .32, .45, 3); for (let x = .3; x < M.W; x += .7) { const m = new T.Mesh(tri, hdMat(0xe9dcc0)); m.position.set(x, M.WALL_H + .35, M.HOUSE); m.rotation.y = Math.PI / 6; fac.add(m); }
  put(fac);
  // البوابة (حديد أخضر على السور تحت)
  const gate = new T.Group(); for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.BoxGeometry(.05, 2.2, .05), hdMat(0x1f5a3a)); m.position.set(25.5 + i * .3, 1.1, M.H - .22); gate.add(m); } const gb = new T.Mesh(new T.BoxGeometry(4.8, .12, .08), hdMat(0x1f5a3a)); gb.position.set(27.75, 2.2, M.H - .22); gate.add(gb); put(gate, false);
  // الأغراض الثابتة + صناديق الإصابة
  HD.boxes = [];
  for (const p of M.PROPS) {
    const o = hdMake(p.k, false); o.position.set(p.x, p.y || 0, p.z); o.rotation.y = p.r || 0; put(o);
    if (p.k === 'rug' || p.k === 'ac') continue;
    o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); b.min.y = Math.min(b.min.y, (p.y || 0)); HD.boxes.push({ b, k: p.k, p });
  }
  for (const [c, list] of byMat) { const m = new T.Mesh(U.mergeGeometries(list), hdMat(c)); m.castShadow = m.receiveShadow = true; sc.add(m); }
  sc.add(new T.LineSegments(U.mergeGeometries(lines), HD.ink));
  // النعال الطايرة + نقطة الهدف
  HD.ents = {}; HD.fx = [];
  HD.cam = new T.PerspectiveCamera(70, 1, .05, 120);
}
// الدوّار: حبة فول بغترة وعقال، ولونها حسب اللاعب
const HD_BEAN = [0xc8312a, 0x2a5bd7, 0x2f8f4e, 0x7b4fc9, 0xe07b1f, 0x1fa3a3];
function hdBean(col) {
  const T = HD.T, g = new T.Group(), L = {}, m = c => hdMat(c);
  const sph = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 18, 14), m(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); par.add(o); return o; };
  const b = new T.Mesh(new T.CapsuleGeometry(.42, .6, 6, 18), m(col)); b.position.y = .85; g.add(b);
  sph(g, .36, 0xf4f1ea, 0, .7, .14, 1, 1.2, .7);
  sph(g, .3, 0xffffff, 0, 1.12, .26, 1.1, .7, .6);
  for (const x of [-.1, .1]) sph(g, .07, 0x16130f, x, 1.14, .43);
  L.lA = new T.Group(); L.lA.position.set(-.42, .9, 0); g.add(L.lA); sph(L.lA, .11, col, 0, -.12, 0, 1, 1.4, 1);
  L.rA = new T.Group(); L.rA.position.set(.42, .9, 0); g.add(L.rA); sph(L.rA, .11, col, 0, -.12, 0, 1, 1.4, 1);
  const sd = hdSandal(); sd.scale.setScalar(.9); sd.position.set(0, -.28, .1); sd.rotation.x = -.6; L.rA.add(sd);
  L.lL = new T.Group(); L.lL.position.set(-.16, .22, 0); g.add(L.lL); sph(L.lL, .12, col, 0, -.06, .04, 1, .8, 1.3);
  L.rL = new T.Group(); L.rL.position.set(.16, .22, 0); g.add(L.rL); sph(L.rL, .12, col, 0, -.06, .04, 1, .8, 1.3);
  sph(g, .4, 0xf4f1ea, 0, 1.48, -.02, 1.05, .45, 1.05);
  for (let i = 0; i < 5; i++) sph(g, .035, 0xc8312a, -.24 + i * .12, 1.5, .33);
  const ag = new T.Mesh(new T.TorusGeometry(.3, .04, 8, 24), m(0x16130f)); ag.rotation.x = Math.PI / 2; ag.position.y = 1.6; g.add(ag);
  g.userData.bean = L; return g;
}
function hdSandal() {
  const T = HD.T, g = new T.Group();
  const s = new T.Mesh(new T.BoxGeometry(.11, .025, .27), hdMat(0x2a5bd7)); g.add(s);
  const st = new T.Mesh(new T.TorusGeometry(.05, .012, 5, 10, Math.PI), hdMat(0xf2c14e)); st.rotation.x = -Math.PI / 2; st.position.set(0, .01, -.04); g.add(st);
  return g;
}

// ---------- الشخصيات (للدوّارين) والمتنكرين ----------
function hdEnt(id, seek, k) {
  const T = HD.T, e = HD.ents[id] || (HD.ents[id] = { id, x: 0, z: 0, tx: 0, tz: 0, yaw: 0, tyaw: 0, obj: null, seek: null, k: null, ch: null, sp: 0 });
  if (e.seek === seek && e.k === k && e.obj) return e;
  if (e.obj) HD.scene.remove(e.obj);
  e.seek = seek; e.k = k; e.ch = null; e.bean = null;
  const g = new T.Group();
  if (seek) {
    const p = S.players.find(q => q.id === id);
    { const i = Math.max(0, S.players.findIndex(q => q.id === id)); const bg = hdBean(HD_BEAN[i % HD_BEAN.length]); g.add(bg); e.bean = bg.userData.bean; e.ch = null; }
    if (!e.ch && !e.bean) { const b = new T.Mesh(new T.CapsuleGeometry(.28, .9, 4, 8), hdMat(0xf4f2ec)); b.position.y = .75; g.add(b); const hd = new T.Mesh(new T.SphereGeometry(.2, 10, 8), hdMat(0xd9a882)); hd.position.y = 1.5; g.add(hd); }
    const tag = hdTag(p ? p.name : '؟'); tag.position.y = 2.05; g.add(tag);
  } else g.add(hdMake(k || 'box'));
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  HD.scene.add(g); e.obj = g; return e;
}
function hdTag(text) {
  const T = HD.T, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 64;
  x.font = '700 30px Tajawal, sans-serif'; const w = Math.min(250, x.measureText(text).width + 28);
  x.fillStyle = '#16130f'; x.beginPath(); x.roundRect((256 - w) / 2, 8, w, 46, 12); x.fill(); x.fillStyle = '#ffc928'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 32);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(1.1, .28, 1); s.renderOrder = 9; return s;
}

// ---------- الشبكة ----------
function net_hide(m) {
  const g = hdg(); if (!HD.scene) return;
  if (m.k === 'pos') {
    const seen = new Set();
    for (const [id, x, z, yaw, sk, k, fl] of m.a) {
      seen.add(id); if (fl & 1) { hdDrop(id); continue; }
      const mine = id === S.me;
      if (mine) { HD.myK = k; HD.lockMv = !!(fl & 2); HD.dizzy = !!(fl & 4); if (!HD.placed) { HD.me.x = x; HD.me.z = z; HD.yaw = sk ? yaw : yaw + Math.PI; HD.placed = true; } }
      if (mine && sk) continue; // الدوّار يشوف بعيونه
      const e = hdEnt(id, !!sk, k); e.tx = mine ? HD.me.x : x; e.tz = mine ? HD.me.z : z; e.tyaw = mine ? e.tyaw : yaw; if (!e.init) { e.x = e.tx; e.z = e.tz; e.yaw = e.tyaw; e.init = true; }
    }
    for (const id in HD.ents) if (!seen.has(id)) hdDrop(id);
  } else if (m.k === 'snap') { HD.me.x = m.x; HD.me.z = m.z; }
  else if (m.k === 'ev') {
    if (m.e === 'taunt') { hdWhistle(m.s, m.x, m.z); }
    else if (m.e === 'throw') hdThrow(m.by, m.x, m.z);
    else if (m.e === 'hit') { setTimeout(() => { hdSfx('slap'); hdShake(m.id === S.me ? .25 : 0); if (m.id === S.me) hdPop('انضربت بالنعال! باقي لك ' + hdN(m.hp) + ' ❤', 'bad'); else if (m.by === S.me) hdPop('صدت! 🎯', 'good'); }, 330); }
    else if (m.e === 'miss') setTimeout(() => { hdSfx('boing'); if (m.by === S.me) hdPop('غرض عادي… دخت شوي 😵', 'bad'); }, 330);
    else if (m.e === 'found') setTimeout(() => { hdSfx('ding'); hdRing(m.x, m.z, 0xe8362d); hdDrop(m.id); const p = S.players.find(q => q.id === m.id); hdPop(m.id === S.me ? 'انلقيت! 🙈' : `انلقى ${p ? p.name : ''} 🩴`, m.id === S.me ? 'bad' : ''); }, 340);
    else if (m.e === 'dis' && m.id === S.me) hdSfx('pop');
  }
  void g;
}
function hdDrop(id) { const e = HD.ents[id]; if (e && e.obj) HD.scene.remove(e.obj); delete HD.ents[id]; }
function hdRing(x, z, col) { const T = HD.T, m = new T.Mesh(new T.RingGeometry(.3, .42, 28), new T.MeshBasicMaterial({ color: col, transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z); HD.scene.add(m); HD.fx.push({ m, t: 0, d: 1.1, k: 'ring' }); }
function hdThrow(by, x, z) {
  const src = by === S.me ? { x: HD.me.x, z: HD.me.z } : HD.ents[by]; if (!src) return; if (HD.ents[by]) HD.ents[by].thrAt = performance.now();
  const s = hdSandal(); s.scale.setScalar(1.6); HD.scene.add(s); hdSfx('whoosh');
  HD.fx.push({ m: s, t: 0, d: .33, k: 'throw', a: [src.x, 1.4, src.z], b: [x, .5, z] });
}
function hdShake(k) { HD.shake = Math.max(HD.shake || 0, k); }
function hdPop(text, kind = '') { const w = document.getElementById('hdPops'); if (!w) return; const d = document.createElement('div'); d.className = 'hdpop ' + kind; d.textContent = text; w.appendChild(d); setTimeout(() => d.remove(), 2600); }

// ---------- التحكم ----------
function hdUI(body) {
  body.dataset.built = 'hide';
  body.innerHTML = `<div class="hdw" id="hdW"><div class="hdload" id="hdLoad"><b>نجهّز البيت…</b><i><em id="hdBar"></em></i></div>
    <div class="hdtop"><span id="hdPhase"></span><b id="hdClock"></b><span id="hdLeft"></span></div>
    <div class="hdrole" id="hdRole"></div><div class="hdcross" id="hdCross"></div><div class="hdtgt" id="hdTgt"></div>
    <div class="hdpops" id="hdPops"></div><div class="hdblind" id="hdBlind" hidden><b>غمّض… 🙈</b><span id="hdBlindT"></span><small>المتخبّين يتوزعون بالبيت</small></div>
    <div class="hdjoy" id="hdJoy" hidden><i></i></div>
    <div class="hdbtns" id="hdBtns"></div><div class="hdhelp" id="hdHelp"></div></div>`;
  const w = document.getElementById('hdW');
  w.addEventListener('contextmenu', e => e.preventDefault());
  // كيبورد
  if (!HD.kb) { HD.kb = 1; addEventListener('keydown', hdKey); addEventListener('keyup', hdKey); addEventListener('mousemove', e => { const w2 = document.getElementById('hdW'); if (w2 && document.pointerLockElement === w2) { HD.yaw -= e.movementX * .0026; HD.pitch = Math.max(-1.2, Math.min(.9, HD.pitch - e.movementY * .0022)); } }); }
  // ماوس: اضغط عشان تقفل المؤشر
  w.addEventListener('mousedown', e => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (e.target.closest('button')) return; if (isMob()) return; if (document.pointerLockElement !== w) { w.requestPointerLock && (p => p && p.catch && p.catch(() => {}))(w.requestPointerLock()); return; } if (e.button === 0) hdAction('throw'); });
  // لمس: يسار = جويستك، يمين = لف الكاميرا
  const touches = {};
  w.addEventListener('touchstart', e => { if ([...e.changedTouches].every(t => t.target.closest && t.target.closest('button,input,a'))) return; for (const t of e.changedTouches) { if (t.target.closest('button')) continue; const r = w.getBoundingClientRect(), left = t.clientX - r.left < r.width * .45; touches[t.identifier] = { left, x: t.clientX, y: t.clientY, ox: t.clientX, oy: t.clientY }; if (left) HD.joy = { x: 0, y: 0, ox: t.clientX - r.left, oy: t.clientY - r.top }; } e.preventDefault(); }, { passive: false });
  w.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const s = touches[t.identifier]; if (!s) continue; if (s.left) { const dx = t.clientX - s.ox, dy = t.clientY - s.oy, l = Math.hypot(dx, dy), k = Math.min(1, l / 55) / (l || 1); HD.joy = Object.assign(HD.joy || {}, { x: dx * k, y: dy * k }); } else { HD.yaw -= (t.clientX - s.x) * .006; HD.pitch = Math.max(-1.2, Math.min(.9, HD.pitch - (t.clientY - s.y) * .005)); s.x = t.clientX; s.y = t.clientY; } } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { const s = touches[t.identifier]; if (s && s.left) HD.joy = null; delete touches[t.identifier]; } };
  w.addEventListener('touchend', end); w.addEventListener('touchcancel', end);
}
function hdKey(e) {
  if (!hdg() || e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase(), down = e.type === 'keydown', map = { w: 'f', 'ص': 'f', arrowup: 'f', s: 'b', 'س': 'b', arrowdown: 'b', a: 'l', 'ش': 'l', arrowleft: 'l', d: 'r', 'ي': 'r', arrowright: 'r', shift: 'run' };
  if (map[k]) { HD.keys[map[k]] = down; e.preventDefault(); return; }
  if (!down || e.repeat) return;
  if (k === 'e' || k === 'ث') hdAction('dis'); else if (k === 'r' || k === 'ق') hdAction('lock'); else if (k === 'q' || k === 'ض') hdAction('taunt'); else if (k === ' ') hdAction('throw');
}
function hdAction(a) {
  const g = hdg(); if (!g || !g.me || g.me.found || S.phase !== 'play') return;
  if (a === 'dis' && !g.me.seek && HD.tgt && HD.tgt.k) { send({ t: 'dis', k: HD.tgt.k }); }
  else if (a === 'lock' && !g.me.seek) { send({ t: 'lock', v: !g.me.lock }); hdSfx('flick'); }
  else if (a === 'taunt' && !g.me.seek) send({ t: 'taunt' });
  else if (a === 'throw' && g.me.seek && g.sub === 'seek') {
    const now = performance.now(); if (now - (HD.thrown || 0) < 1500 || g.me.dizzy > 0) return; HD.thrown = now; document.body.classList.add('hdcd'); clearTimeout(HD.cdT); HD.cdT = setTimeout(() => document.body.classList.remove('hdcd'), 1500);
    const h = hdPick(16, true); const o = { t: 'hit' };
    if (h) { o.x = h.p.x; o.z = h.p.z; if (h.id) o.id = h.id; else if (h.obj) o.obj = 1; } else { const d = hdDir(); o.x = HD.me.x + d.x * 12; o.z = HD.me.z + d.z * 12; }
    send(o);
  }
}
function hdDir() { const T = HD.T, d = new T.Vector3(); HD.cam.getWorldDirection(d); return d; }
// وش اللي بنص الشاشة؟ (جدار يوقف، غرض، أو متخبّي)
function hdPick(range, ents) {
  const T = HD.T, ray = new T.Ray(HD.cam.position.clone(), hdDir()), v = new T.Vector3();
  let best = null; const test = (b, o) => { if (ray.intersectBox(b, v)) { const d = v.distanceTo(ray.origin); if (d <= range && (!best || d < best.d)) best = Object.assign({ d, p: v.clone() }, o); } };
  for (const b of HD.walls) test(b, { wall: 1 });
  for (const x of HD.boxes) test(x.b, { obj: 1, k: x.k, prop: x.p });
  if (ents) for (const id in HD.ents) { const e = HD.ents[id]; if (e.seek || id === S.me) continue; const t = HM().PT[e.k] || HM().PT.box, r = Math.max(t[1], t[3]) / 2 + .05; test(new T.Box3(new T.Vector3(e.x - r, 0, e.z - r), new T.Vector3(e.x + r, t[2] + .05, e.z + r)), { id, obj: 0 }); }
  return best && !best.wall ? best : null;
}

// ---------- كل فريم ----------
function hdFrame(t) {
  const w = document.getElementById('hdW'); if (!w || !HD.scene || !hdg()) { HD.raf = 0; return; }
  HD.raf = requestAnimationFrame(hdFrame);
  const dt = Math.min(.05, (t - (HD.last || t)) / 1000); HD.last = t;
  const g = hdg(), M = HM(), me = g.me, T = HD.T, cam = HD.cam;
  const r = HD.r, cw = w.clientWidth, ch = w.clientHeight; if (HD.cw !== cw || HD.ch !== ch) { HD.cw = cw; HD.ch = ch; r.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix(); }
  const seek = me && me.seek, blind = seek && (g.sub === 'hide' || g.sub === 'intro'), dead = !me || me.found || S.phase !== 'play';
  // الحركة
  let mx = 0, mz = 0;
  if (HD.keys.f) mz += 1; if (HD.keys.b) mz -= 1; if (HD.keys.l) mx -= 1; if (HD.keys.r) mx += 1;
  if (HD.joy) { mx += HD.joy.x; mz -= HD.joy.y; }
  const canMove = !blind && g.sub !== 'intro' && !(me && !seek && me.lock) && !HD.dizzy;
  const l = Math.hypot(mx, mz);
  if (l > .05 && (canMove || dead)) {
    const sp = (dead ? 7 : seek ? 4.6 : 4.2) * (HD.keys.run ? 1.15 : 1) * Math.min(1, l), fx = Math.sin(HD.yaw), fz = Math.cos(HD.yaw);
    const vx = (fx * mz - fz * mx) / Math.max(1, l) * sp * dt, vz = (fz * mz + fx * mx) / Math.max(1, l) * sp * dt;
    if (dead) { HD.me.x = Math.max(.5, Math.min(M.W - .5, HD.me.x + vx)); HD.me.z = Math.max(.5, Math.min(M.H - .5, HD.me.z + vz)); }
    else { if (M.walk(HD.me.x + vx, HD.me.z, .25)) HD.me.x += vx; if (M.walk(HD.me.x, HD.me.z + vz, .25)) HD.me.z += vz; }
  }
  if (!dead && t - HD.lastSend > 95) { const sig = HD.me.x.toFixed(2) + HD.me.z.toFixed(2) + HD.yaw.toFixed(2); if (sig !== HD.sig) { HD.sig = sig; HD.lastSend = t; send({ t: 'mv', x: +HD.me.x.toFixed(2), z: +HD.me.z.toFixed(2), yaw: +(seek ? HD.yaw : HD.yaw + Math.PI).toFixed(3) }); } }
  // الكيانات
  for (const id in HD.ents) {
    const e = HD.ents[id], mine = id === S.me;
    if (mine) { e.x = HD.me.x; e.z = HD.me.z; if (!me.lock) e.yaw = HD.yaw + Math.PI; }
    else { const k = 1 - Math.exp(-dt * 12); const ox = e.x, oz = e.z; e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; let dy = e.tyaw - e.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.yaw += dy * k; e.sp = Math.hypot(e.x - ox, e.z - oz) / Math.max(dt, .001); }
    e.obj.position.set(e.x, 0, e.z); e.obj.rotation.y = e.yaw;
    if (e.ch) { e.ch.play(e.sp > .6 ? 'Jog_Fwd_Loop' : 'Idle_Loop', .2); e.ch.update(dt); }
    if (e.bean) { const L = e.bean, run = e.sp > .6, w = Math.sin(performance.now() / 70); e.ph = (e.ph || 0); L.lA.rotation.x = run ? w * .9 : 0; L.lL.rotation.x = run ? -w * .7 : 0; L.rL.rotation.x = run ? w * .7 : 0; const th = performance.now() - (e.thrAt || 0); L.rA.rotation.x = th < 180 ? -2.6 : th < 330 ? .8 : run ? -w * .9 : 0; e.obj.position.y = run ? Math.abs(w) * .06 : 0; }
  }
  // الكاميرا
  HD.shake = Math.max(0, (HD.shake || 0) - dt * 1.5);
  const fx = Math.sin(HD.yaw), fz = Math.cos(HD.yaw), cp = Math.cos(HD.pitch);
  if (seek && !dead) { cam.position.set(HD.me.x, 1.62, HD.me.z); }
  else {
    const t0 = M.PT[HD.myK] || M.PT.box, hgt = dead ? 1.6 : Math.max(.7, t0[2] * .8 + .3), dist = dead ? 3.5 : Math.max(2.2, Math.max(t0[1], t0[3]) * 1.3 + 1.6);
    let d = dist; for (let s = .3; s <= dist; s += .15) { const x = HD.me.x - fx * cp * s, z = HD.me.z - fz * cp * s; if (!M.walk(x, z, .12, false)) { d = Math.max(.4, s - .25); break; } }
    cam.position.set(HD.me.x - fx * cp * d, hgt - Math.sin(HD.pitch) * d, HD.me.z - fz * cp * d);
  }
  if (seek && !dead) cam.lookAt(HD.me.x + fx * cp, 1.62 + Math.sin(HD.pitch), HD.me.z + fz * cp);
  else cam.lookAt(HD.me.x + fx * 1.2, (M.PT[HD.myK] || M.PT.box)[2] * .6 + Math.sin(HD.pitch) * 1.5, HD.me.z + fz * 1.2);
  if (HD.shake) cam.position.x += (Math.random() - .5) * HD.shake * .2;
  // المؤثرات
  for (let i = HD.fx.length - 1; i >= 0; i--) { const f = HD.fx[i]; f.t += dt; const k = Math.min(1, f.t / f.d);
    if (f.k === 'ring') { f.m.scale.setScalar(1 + k * 5); f.m.material.opacity = 1 - k; }
    else { f.m.position.set(f.a[0] + (f.b[0] - f.a[0]) * k, f.a[1] + (f.b[1] - f.a[1]) * k + Math.sin(k * Math.PI) * 1.2, f.a[2] + (f.b[2] - f.a[2]) * k); f.m.rotation.x += dt * 22; }
    if (k >= 1) { HD.scene.remove(f.m); HD.fx.splice(i, 1); } }
  // الهدف تحت المؤشر
  HD.tgt = null;
  if (me && !dead && !blind) {
    if (!seek) { // أقرب غرض قدامك (مخروط ٣٥ درجة تقريباً) يصلح تتنكر فيه
      let best = null, bs = 1e9;
      for (const x of HD.boxes) { if (!M.PT[x.k][4]) continue; const dx = x.p.x - HD.me.x, dz = x.p.z - HD.me.z, d = Math.hypot(dx, dz); if (d > 3.3 || d < .05) continue; let a = Math.atan2(dx, dz) - HD.yaw; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > .65) continue; const sc = d * (1 + a * 1.5); if (sc < bs) { bs = sc; best = x; } }
      if (best) HD.tgt = { k: best.k, prop: best.p };
    }
    else HD.tgt = hdPick(16, true);
  }
  const kn = HD.joy && document.querySelector('#hdJoy i'); if (kn || HD.knob) { const k2 = document.querySelector('#hdJoy i'); if (k2) k2.style.transform = HD.joy ? `translate(${HD.joy.x * 34}px,${HD.joy.y * 34}px)` : ''; HD.knob = !!HD.joy; }
  hdHud(g, me, dead, blind);
  r.render(HD.scene, cam);
}
function hdHud(g, me, dead, blind) {
  const M = HM(), $i = id => document.getElementById(id);
  const left = g.sub === 'seek' || g.sub === 'hide' ? Math.max(0, (HD.dl || 0) - Date.now()) : 0;
  $i('hdPhase').textContent = g.sub === 'intro' ? 'استعدوا' : g.sub === 'hide' ? 'وقت التخبية' : S.phase === 'over' ? 'انتهت' : 'الدوّارين يدوّرون';
  $i('hdClock').textContent = g.sub === 'intro' ? '' : hdTime(left);
  $i('hdLeft').textContent = `🙈 باقي ${hdN(g.left)} من ${hdN(g.total)}`;
  const bl = $i('hdBlind'); bl.hidden = !blind; if (blind) $i('hdBlindT').textContent = g.sub === 'hide' ? hdTime(left) : '';
  const tg = $i('hdTgt'), cr = $i('hdCross');
  cr.hidden = dead || !me; cr.className = 'hdcross' + (me && me.seek ? ' seek' : '') + (HD.tgt && me && me.seek ? ' on' : '') + (me && me.dizzy > 0 ? ' dizzy' : '');
  tg.textContent = !dead && me && !me.seek && HD.tgt ? `${M.PT[HD.tgt.k][0]}${HD.myK === HD.tgt.k ? ' ✓' : ''}` : '';
  const sig = [g.sub, me && me.seek, me && me.found, me && me.lock, HD.tgt && HD.tgt.k, HD.myK, S.phase, isMob()].join('|');
  if (HD.bsig === sig) return; HD.bsig = sig;
  const role = $i('hdRole');
  role.innerHTML = !me ? 'تتفرّج 👀' : me.found ? 'انلقيت 🙈 تقدر تتمشى وتتفرّج' : me.seek ? '<b>أنت دوّار 🩴</b> ارمِ النعال على أي غرض تشك إنه لاعب. الغلط يدوّخك!' : `<b>أنت متخبّي 🙈</b> متنكّر كـ ${M.PT[HD.myK] ? M.PT[HD.myK][0] : 'كرتون'}${me.lock ? ' · مقفّل' : ''}`;
  const mob = isMob(), B = [];
  if (me && !me.found && S.phase === 'play') {
    if (me.seek) B.push(`<button type="button" class="hdb big red" data-a="throw">🩴 ارمِ${mob ? '' : ' <kbd>ضغطة</kbd>'}</button>`);
    else {
      B.push(`<button type="button" class="hdb big" data-a="dis" ${HD.tgt && HD.tgt.k !== HD.myK ? '' : 'disabled'}>🎭 تنكّر${HD.tgt ? ' كـ ' + M.PT[HD.tgt.k][0] : ''}${mob ? '' : ' <kbd>E</kbd>'}</button>`);
      B.push(`<button type="button" class="hdb ${me.lock ? 'on' : ''}" data-a="lock">${me.lock ? '🔒 مقفّل' : '🔓 اقفل مكانك'}${mob ? '' : ' <kbd>R</kbd>'}</button>`);
      if (g.sub === 'seek') B.push(`<button type="button" class="hdb yel" data-a="taunt">😗 صفّر (+15)${mob ? '' : ' <kbd>Q</kbd>'}</button>`);
    }
  }
  const bb = $i('hdBtns'); bb.innerHTML = B.join('');
  bb.querySelectorAll('[data-a]').forEach(b => {
    // بالجوال: الضغطة تشتغل على طول (pointerdown) بدل ما تنتظر click اللي ممكن ينلغى مع اللمس على الشاشة
    let fired = 0;
    b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.pointerType === 'mouse' || b.disabled) return; e.preventDefault(); fired = performance.now(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 150); hdAction(b.dataset.a); });
    b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    b.onclick = e => { e.stopPropagation(); if (performance.now() - fired < 600) return; hdAction(b.dataset.a); };
  });
  $i('hdJoy').hidden = !mob;
  $i('hdHelp').textContent = mob ? '' : 'اضغط على الشاشة عشان تتحكم بالماوس · WASD للمشي · Esc تطلع';
}

// ---------- التحميل ----------
async function hdLoad() {
  if (HD.loading) return HD.loading;
  return HD.loading = (async () => {
    const bar = p => { const e = document.getElementById('hdBar'); if (e) e.style.width = Math.round(p * 100) + '%'; };
    bar(.1);
    const [T, U] = await Promise.all([import('./vendor/three.module.min.js'), import('./vendor/BufferGeometryUtils.js')]);
    HD.T = T; HD.U = U; HD.mats = {}; HD.ink = new T.LineBasicMaterial({ color: 0x16130f }); HD.B = hdBuilders(); bar(.4);
    HD.charsOk = false; // الدوّار صار حبة فول، ما نحتاج موديلات الشخصيات
    bar(.85);
    HD.shadows = !isMob();
    const r = HD.r = new T.WebGLRenderer({ antialias: !isMob(), powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, isMob() ? 1.25 : 1.5)); r.shadowMap.enabled = HD.shadows; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace; r.domElement.className = 'hdcv';
    hdBuild(); bar(1); HD.built = true; return true;
  })();
}
function renderHide(body) {
  if (body.dataset.built !== 'hide' || !document.getElementById('hdW')) { hdUI(body); HD.bsig = ''; }
  const g = hdg(); if (!g) return;
  if (HD.gid !== g.id) { HD.gid = g.id; HD.placed = false; HD.myK = (g.me && g.me.k) || 'box'; if (HD.scene) for (const id in HD.ents) hdDrop(id); try { const lk = JSON.parse(localStorage.getItem('tarteeb-look')); if (lk) send({ t: 'look', v: lk }); } catch {} }
  if (g.me && g.me.k) HD.myK = g.me.k;
  HD.dl = Date.now() + (g.sub === 'seek' ? g.endIn : g.sub === 'hide' ? g.hideIn : 0);
  hdLoad().then(() => {
    const w = document.getElementById('hdW'); if (!w) return;
    if (HD.r.domElement.parentNode !== w) { w.prepend(HD.r.domElement); HD.cw = 0; }
    const ld = document.getElementById('hdLoad'); if (ld) ld.hidden = true;
    if (!HD.raf) { HD.last = 0; HD.raf = requestAnimationFrame(hdFrame); }
  }).catch(e => { const ld = document.getElementById('hdLoad'); if (ld) ld.innerHTML = '<b>ما قدرنا نحمّل الثري دي على جهازك</b>'; console.error(e); });
}
function hideOverHtml(g) {
  const nm = id => { const p = S.players.find(q => q.id === id); return p ? esc(p.name) : '؟'; };
  const rows = (g.sc || []).slice().sort((a, b) => b[1] - a[1]).map(([id, sc, finds, tn, sk, fd]) => `<tr><td>${nm(id)}</td><td>${sk ? 'دوّار 🩴' : fd ? 'انلقى 🙈' : 'نجا 😎'}</td><td>${sk ? hdN(finds) + ' صيدة' : hdN(tn) + ' تصفيرة'}</td><td><b>${hdN(sc)}</b></td></tr>`).join('');
  const dis = (g.team || []).map(([id, k]) => `${nm(id)}: ${HM() && HM().PT[k] ? HM().PT[k][0] : k}`).join(' · ');
  return `<div class="hdover"><table><tr><th>اللاعب</th><th></th><th></th><th>النقاط</th></tr>${rows}</table>${dis ? `<small>كانوا متنكرين: ${dis}</small>` : ''}</div>`;
}
window.net_hide = net_hide; window.renderHide = renderHide; window.hideOverHtml = hideOverHtml;
