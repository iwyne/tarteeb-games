// ================= زومبي الديرة: حارة مهجورة بالليل =================
// ثري دي من فوق. ليل وضباب، كشافات اللاعبين هي النور الوحيد، ولمبات الشارع ترمش.
// الزومبي القريبين شخصيات متحركة (مشي، خرمشة، موت)، والبعيدين قطع InstancedMesh عشان الجوال.
// بعد الرسم فيه فلتر سينمائي (تحبب، تظليل الأطراف، ألوان باردة، ودم لما تنعض).
const ZD = { ents: {}, zs: {}, dying: [], drops: {}, keys: {}, aim: 0, me: { x: 30, z: 35 }, mv: null, st: null, fire: false, last: 0, sent: 0, raf: 0, gid: '', snd: {}, nades: [] };
const zdg = () => S && S.game === 'zombie' && S.g;
const ZM = () => window.ZMAP.get(ZD.mapId || 'hara');
const ZW = { axe: ['فاس', '🪓'], bat: ['مضرب مسامير', '🏏'], spear: ['رمح', '🔱'], pistol: ['مسدس', '🔫'], shotgun: ['شوزن', '💥'], ak: ['رشاش', '🔥'], sniper: ['قناصة', '🎯'], fire: ['قاذف طراطيع', '🎆'], mg: ['رشاش ثقيل', '⚙️'], gold: ['مسدس ذهبي', '🌟'], saw: ['منشار', '🪚'], rail: ['ريلغن', '⚡'], dragon: ['نفّاث النار', '🐉'], laser: ['ليزر ترتيب', '✴️'], sword: ['سيف ترتيب', '🗡️'], claw: ['مخالب', '🧟'] };
const ZSHOP = [['shotgun', 500, 'شوزن', 'قوي من قريب'], ['ak', 900, 'رشاش', 'سريع وذخيرته كثيرة'], ['sniper', 1200, 'قناصة', 'تخترق 5 زومبي'], ['fire', 1600, 'قاذف طراطيع', 'ينفجر ألعاب نارية'], ['nade', 250, '3 قنابل', 'G ترميها'], ['ammo', 250, 'ذخيرة', 'تعبّي كل أسلحتك'], ['heal', 150, 'علاج', 'صحتك كاملة'], ['armor', 700, 'درع', 'يشيل 60% من العض'], ['wire', 300, 'سلك شائك', 'يبطّئهم ويجرحهم · T تحطه'], ['barrel', 250, 'برميل متفجر', 'ينفجر لو قربوا · T تحطه'], ['wall', 200, 'حاجز خشب', 'يسد الطريق لين يكسرونه · T تحطه'], ['air', 2500, 'غارة جوية', 'طيارة تقصف قدامك · R'], ['dog', 1500, 'كلب', 'يلحقك ويعض الزومبي حولك'], ['bat', 400, 'مضرب مسامير', 'ضرب قريب، يصيب أكثر من واحد'], ['axe', 650, 'فاس', 'ضربة قوية تشق اللي قدامك'], ['spear', 700, 'رمح', 'يطعن بخط طويل ويخترقهم']];
const ZW_RANGE = { axe: 2.6, bat: 2.4, spear: 3.6, pistol: 14, gold: 15, shotgun: 8, ak: 16, mg: 16, sniper: 30, fire: 18, rail: 30, dragon: 7, laser: 22, sword: 3, saw: 3 };
const ZUGP = [450, 750, 1100], ZNM = { d: 'كلب زومبي', a: 'المدرّع', c: 'الزاحف', m: 'أم الزومبي', k: 'العمدة', g: 'حارس المقبرة', s: 'الشيبة' };
const zdT = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const zdName = id => { const p = S.players.find(q => q.id === id); return p ? p.name : '؟'; };
const zdRnd = (a, b) => a + Math.random() * (b - a);

// ================= الصوت =================
function zdAC() { try { const a = ZD.ac || (ZD.ac = new (window.AudioContext || window.webkitAudioContext)()); if (a.state === 'suspended') { const r = a.resume(); if (r && r.catch) r.catch(() => {}); } return a; } catch { return null; } }
function zdOut(ac) { if (ZD.out && ZD.out.context === ac) return ZD.out; ZD.out = ac.createGain(); ZD.out.connect(ac.destination); try { ZD.recDest = ac.createMediaStreamDestination(); ZD.out.connect(ZD.recDest); } catch { ZD.recDest = null; } return ZD.out; }
function zdMuted() { try { return localStorage.getItem('tarteeb-mute') === '1'; } catch { return false; } }
const ZSND = ['growl_0', 'growl_1', 'growl_2', 'growl_3', 'growl_4', 'growl_5', 'growl_6', 'moan_0', 'moan_1', 'moan_2', 'moan_3', 'moan_4', 'scream_0', 'scream_1', 'scream_2', 'scream_3', 'scream_4', 'heart_loop', 'wind', 'amb_main', 'amb_crows', 'hit_0', 'hit_1', 'hit_2', 'hit_3', 'hit_4', 'js_0', 'js_1', 'js_2', 'rise_0', 'drip', 'laugh_1'];
const ZSND2 = ['gore_0', 'gore_1', 'gore_2', 'gore_3', 'knife_0', 'knife_1', 'knife_2', 'knife_3', 'sting_0', 'sting_1', 'sting_2', 'sting_3', 'metal_0', 'metal_1'];
function zdLoadSounds() { const ac = zdAC(); if (!ac || ZD.sndL) return; ZD.sndL = 1; for (const n of ZSND2) fetch('zsnd/' + n + '.mp3?v=1').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { ZD.snd[n] = buf; }).catch(() => {}); for (const n of ZSND) fetch('haunt/snd/' + n + '.mp3?v=1').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { ZD.snd[n] = buf; if (n === 'wind' || n === 'amb_main') zdAmb(); }).catch(() => {}); }
function zdPlay(n, x, z, vol = 1, rate = 1, loop = false) {
  const ac = zdAC(), buf = ZD.snd[n]; if (!ac || !buf || zdMuted() || ZD.silent) return null;
  const d = x == null ? 0 : Math.hypot(x - ZD.me.x, z - ZD.me.z), v = vol * (x == null ? 1 : Math.max(0, Math.min(1, 7 / (5 + d * 1.2))));
  if (v < .03 && !loop) return null;
  const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  s.buffer = buf; s.playbackRate.value = rate; s.loop = loop; g.gain.value = v;
  if (p) { p.pan.value = x == null ? 0 : Math.max(-1, Math.min(1, (x - ZD.me.x) / 12)); s.connect(g).connect(p).connect(zdOut(ac)); } else s.connect(g).connect(zdOut(ac));
  s.start(); return { s, g };
}
function zdAmb() { if (ZD.ambOn || !ZD.snd.wind || !ZD.snd.amb_main) return; ZD.ambOn = 1; ZD.amb1 = zdPlay('wind', null, null, .22, 1, true); ZD.amb2 = zdPlay('amb_main', null, null, .3, 1, true); }
function zdAmbStop() { for (const k of ['amb1', 'amb2', 'heart']) { try { ZD[k] && ZD[k].s.stop(); } catch {} ZD[k] = null; } ZD.ambOn = 0; }
function zdNoise(ac, dur) { const k = 'n' + dur; if (ZD[k]) return ZD[k]; const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ZD[k] = b; }
const ZKIT = { boom: [['k/boom-hit-strong', 1.6]], nade: [['k/boom-hit-strong', 1.6]], fireworks: [['k/celebration-fireworks', 1]], gas: [['k/appear-burst', 1.3], ['k/bass-rumble-short', .8]], horn: [['k/cinematic-metal-big', 1.1]], buy: [['k/money-register', .8]], pick: [['k/pop-large-bubble', .8]], click: [['k/mechanical-latch-light', .8]], whoosh: [['k/whoosh-fast-medium', .8]], down: [['k/digital-power-down', .9]], up: [['k/notification-success-soft', .8]] };
function zdSyn(kind, x, z, vol = 1) { // الأسلحة والانفجارات (مولّدة)
  const ac = zdAC(); if (!ac || zdMuted() || ZD.silent) return;
  const d = x == null ? 0 : Math.hypot(x - ZD.me.x, z - ZD.me.z), v = vol * Math.max(.05, Math.min(1, 6 / (4 + d))); if (v < .06) return;
  const t = ac.currentTime, out = ac.createGain(); out.gain.value = v; out.connect(zdOut(ac));
  if (ZKIT[kind]) { ZKIT[kind].forEach(([f, gain]) => sfx.play(f, { gain, to: out })); return; } // من مكتبة الأصوات
  if (!ZD.rev || ZD.rev.context !== ac) { const n = ac.sampleRate * 1.4, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } ZD.rev = ac.createConvolver(); ZD.rev.buffer = ir; ZD.revG = ac.createGain(); ZD.revG.gain.value = .32; ZD.rev.connect(ZD.revG); ZD.revG.connect(zdOut(ac)); }
  const GUN = ['pistol', 'shotgun', 'ak', 'sniper', 'mg', 'gold', 'rail', 'laser', 'dragon', 'saw'];
  if (GUN.includes(kind)) { out.connect(ZD.rev); const ck = ac.createBufferSource(); ck.buffer = zdNoise(ac, .1); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3500; const cg = ac.createGain(); cg.gain.setValueAtTime(kind === 'laser' ? .05 : .55, t); cg.gain.exponentialRampToValueAtTime(.001, t + .02); ck.connect(hp); hp.connect(cg); cg.connect(out); ck.start(t); ck.stop(t + .03); }
  if (kind === 'mg') kind = 'ak'; else if (kind === 'gold') kind = 'pistol';
  if (kind === 'rail') { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(120, t + .35); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); g.connect(out); o.start(t); o.stop(t + .42); kind = 'sniper'; }
  if (kind === 'laser') { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1600, t); o.frequency.exponentialRampToValueAtTime(500, t + .09); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g); g.connect(out); o.start(t); o.stop(t + .11); return; }
  if (kind === 'dragon') kind = 'fire';
  const nz = (dur, f, q, g0, type = 'lowpass', at = 0) => { const s = ac.createBufferSource(); s.buffer = zdNoise(ac, Math.max(.05, Math.ceil(dur * 10) / 10)); const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.setValueAtTime(g0, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + dur); s.connect(fl).connect(g).connect(out); s.start(t + at); s.stop(t + at + dur + .02); };
  const tone = (f0, f1, dur, g0, type = 'sine', at = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + at + dur); const g = ac.createGain(); g.gain.setValueAtTime(g0, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + dur); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + dur + .02); };
  if (kind === 'pistol') { nz(.14, 2600, .7, .6); tone(170, 55, .12, .6); nz(.4, 500, .3, .12, 'lowpass', .05); nz(.03, 6000, 2, .08, 'bandpass', .06); }
  else if (kind === 'shotgun') { nz(.35, 1500, .5, .9); tone(110, 35, .3, .9); nz(.7, 400, .3, .25, 'lowpass', .06); nz(.05, 2500, 3, .18, 'bandpass', .35); nz(.05, 1800, 3, .15, 'bandpass', .45); }
  else if (kind === 'ak') { nz(.09, 2200, .8, .5); tone(150, 60, .08, .45); }
  else if (kind === 'sniper') { nz(.06, 5000, .5, .8, 'highpass'); tone(240, 45, .4, .8); nz(.9, 500, .4, .25, 'lowpass', .08); }
  else if (kind === 'fire') { tone(320, 80, .3, .6, 'triangle'); nz(.25, 900, .5, .35); }
  else if (kind === 'boom' || kind === 'nade') { nz(1.2, 420, .3, 1.1); tone(65, 25, .9, 1.1); nz(1.6, 200, .3, .4, 'lowpass', .2); }
  else if (kind === 'fireworks') { nz(.8, 600, .3, .8); for (let i = 0; i < 8; i++) nz(.07, 4200, 1, .4, 'highpass', .25 + i * .08 + Math.random() * .06); }
  else if (kind === 'gas') { nz(.8, 300, .3, 1); tone(55, 22, .7, .9, 'sawtooth'); }
  else if (kind === 'horn') { tone(73, 70, 2.2, .45, 'sawtooth'); tone(110, 104, 2.2, .3, 'sawtooth'); tone(55, 52, 2.4, .35, 'sine'); }
  else if (kind === 'buy') { tone(1300, 1300, .08, .3, 'square'); tone(1750, 1750, .2, .3, 'square', .09); }
  else if (kind === 'pick') { tone(500, 1000, .2, .3, 'triangle'); }
  else if (kind === 'click') { tone(1800, 1200, .03, .25, 'square'); }
  else if (kind === 'whoosh') { nz(.35, 900, 1.2, .5, 'bandpass'); }
  else if (kind === 'down') { tone(300, 60, 1.2, .45, 'sawtooth'); }
  else if (kind === 'up') { tone(500, 1000, .3, .3, 'triangle'); tone(750, 1500, .3, .25, 'triangle', .12); }
}
const zdGrowl = (x, z, v = .7) => zdPlay(['growl_0', 'growl_1', 'growl_2', 'growl_3', 'growl_4', 'growl_5', 'growl_6', 'moan_0', 'moan_1', 'moan_2', 'moan_3', 'moan_4'][Math.random() * 12 | 0], x, z, v, zdRnd(.85, 1.1));

// ================= خامات مرسومة بالكود =================
function zdCv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function zdTex(c, rep = 1) { const T = ZD.T, t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function zdGrime(x, w, h, n, col, a = .3, r0 = 6, r1 = 40) { for (let i = 0; i < n; i++) { const r = zdRnd(r0, r1), px = Math.random() * w, py = Math.random() * h, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col.replace('A', a * Math.random())); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); } }
function zdSpeck(x, w, h, n, col) { for (let i = 0; i < n; i++) { x.fillStyle = col.replace('A', Math.random() * .25); x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
function zdCrack(x, w, h, n) { x.strokeStyle = 'rgba(20,15,10,.55)'; x.lineWidth = 1.2; for (let i = 0; i < n; i++) { let px = Math.random() * w, py = Math.random() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 7; k++) { px += zdRnd(-14, 14); py += zdRnd(-4, 16); x.lineTo(px, py); } x.stroke(); } }
function zdTextures() {
  const X = ZD.X = {};
  const plaster = (base) => zdCv(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); zdSpeck(x, w, h, 4000, 'rgba(0,0,0,A)'); zdSpeck(x, w, h, 2000, 'rgba(255,255,255,A)'); zdGrime(x, w, h, 16, 'rgba(40,30,20,A)', .35); zdCrack(x, w, h, 4); const g = x.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, 'rgba(30,20,10,0)'); g.addColorStop(1, 'rgba(30,20,10,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const px = Math.random() * w; const g2 = x.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(40,30,20,.4)'); g2.addColorStop(1, 'rgba(40,30,20,0)'); x.fillStyle = g2; x.fillRect(px, 0, zdRnd(2, 6), zdRnd(30, 120)); } });
  X.walls = ['#a89880', '#9a8c74', '#b0a28a', '#8e8270', '#a39478'].map(c => zdTex(plaster(c)));
  X.mosque = zdTex(plaster('#c8c2b4'));
  X.roof = zdTex(zdCv(256, 256, (x, w, h) => { x.fillStyle = '#6a6258'; x.fillRect(0, 0, w, h); zdSpeck(x, w, h, 5000, 'rgba(0,0,0,A)'); zdGrime(x, w, h, 20, 'rgba(20,15,10,A)', .5, 10, 60); zdCrack(x, w, h, 6); }));
  X.asphalt = zdCv(256, 1024, (x, w, h) => { x.fillStyle = '#1f2024'; x.fillRect(0, 0, w, h); zdSpeck(x, w, h, 3000, 'rgba(255,255,255,A)'); zdSpeck(x, w, h, 6000, 'rgba(0,0,0,A)'); zdGrime(x, w, h, 30, 'rgba(0,0,0,A)', .6, 10, 50); zdCrack(x, w, h, 14); x.fillStyle = 'rgba(200,160,60,.55)'; for (let y = 0; y < h; y += 128) if (Math.random() < .8) x.fillRect(w / 2 - 4, y + zdRnd(0, 10), 8, zdRnd(40, 66)); x.fillStyle = 'rgba(190,185,170,.45)'; x.fillRect(8, 0, 6, h); x.fillRect(w - 14, 0, 6, h); zdGrime(x, w, h, 6, 'rgba(70,5,5,A)', .7, 8, 30); });
  X.dirt = zdTex(zdCv(256, 256, (x, w, h) => { x.fillStyle = '#4a3c2c'; x.fillRect(0, 0, w, h); zdSpeck(x, w, h, 5000, 'rgba(0,0,0,A)'); zdSpeck(x, w, h, 1200, 'rgba(200,170,120,A)'); zdGrime(x, w, h, 24, 'rgba(15,10,5,A)', .5, 10, 70); }), 22);
  X.blood = zdTex(zdCv(128, 128, (x, w) => { for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(${zdRnd(70, 120) | 0},${zdRnd(0, 10) | 0},${zdRnd(0, 10) | 0},${zdRnd(.6, .95)})`; x.beginPath(); x.ellipse(w / 2 + zdRnd(-28, 28), w / 2 + zdRnd(-28, 28), zdRnd(4, 22), zdRnd(4, 16), Math.random() * 3, 0, 7); x.fill(); } for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(90,5,5,.8)'; x.beginPath(); x.arc(w / 2 + zdRnd(-60, 60), w / 2 + zdRnd(-60, 60), zdRnd(1, 3), 0, 7); x.fill(); } }));
  X.scorch = zdTex(zdCv(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.6, 'rgba(10,8,6,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
  X.soft = zdTex(zdCv(64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
  X.mist = zdTex(zdCv(256, 256, (x, w, h) => { zdGrime(x, w, h, 40, 'rgba(160,175,200,A)', .35, 20, 80); }));
  X.win = zdTex(zdCv(64, 64, (x, w, h) => { x.fillStyle = '#0c1016'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,140,170,.15)'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * .6, 0); x.lineTo(w, 0); x.lineTo(w * .3, h); x.fill(); x.strokeStyle = '#2a2420'; x.lineWidth = 6; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); }));
  X.lit = zdTex(zdCv(64, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffcf7a'); g.addColorStop(1, '#c2702a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,20,10,.7)'; x.fillRect(w * .15, h * .3, w * .25, h * .7); x.strokeStyle = '#2a2420'; x.lineWidth = 6; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); }));
  X.graf = ['ساعدونا', 'لا تطلعون بالليل', 'المسجد آمن؟', 'خطر 🚫', 'وين راحوا؟', 'هم يسمعونكم'].map(t => zdTex(zdCv(512, 160, (x, w, h) => { x.font = '700 76px Tajawal, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(150,10,10,.9)'; x.shadowColor = 'rgba(150,10,10,.6)'; x.shadowBlur = 8; x.fillText(t, w / 2, h / 2); x.shadowBlur = 0; for (let i = 0; i < 9; i++) { const px = zdRnd(w * .15, w * .85); x.fillRect(px, h / 2 + 18, 3, zdRnd(14, 60)); } })));
}

// ================= المواد =================
function zdM(key, opt) { if (ZD.mats[key]) return ZD.mats[key]; const T = ZD.T, C = ZD.hq ? T.MeshStandardMaterial : T.MeshLambertMaterial, o = Object.assign({}, opt); if (!ZD.hq) { delete o.roughness; delete o.metalness; } else { if (o.roughness == null) o.roughness = .92; if (o.metalness == null) o.metalness = 0; } return ZD.mats[key] = new C(o); }
const zdC = c => zdM('c' + c, { color: c });
// صندوق بإحداثيات خامة بالمتر (عشان الخامة ما تتمطط)
function zdBoxUV(w, h, d, s = 3) { const g = new ZD.T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); } return g; }
function zdKit(g) {
  const T = ZD.T;
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, typeof mat === 'number' ? zdC(mat) : mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  return { g, add, bx: (w, h, d, c, x = 0, y = 0, z = 0, ry = 0) => add(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, 0, ry), cy: (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 12) => add(new T.CylinderGeometry(rt, rb, h, seg), c, x, y + h / 2, z), sp: (r, c, x, y, z) => add(new T.SphereGeometry(r, 10, 8), c, x, y, z) };
}

// ================= بناء الحارة =================
function zdBuild() {
  const T = ZD.T, M = ZM(), U = ZD.U, X = ZD.X;
  const sc = ZD.scene = new T.Scene();
  sc.background = new T.CanvasTexture(zdCv(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#02030a'); g.addColorStop(.6, '#0a1020'); g.addColorStop(1, '#141a28'); x.fillStyle = g; x.fillRect(0, 0, w, h); }));
  sc.fog = new T.FogExp2(0x0a0e18, ZD.hq ? .04 : .045);
  ZD.hemi = new T.HemisphereLight(0x4a5a84, 0x140e0a, .75); sc.add(ZD.hemi);
  const moon = ZD.moon = new T.DirectionalLight(0xa8bce8, 1.15); moon.position.set(10, 30, -14); moon.target.position.set(30, 0, 30); sc.add(moon, moon.target);
  if (ZD.hq) { moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 110 }); moon.shadow.bias = -.0008; }
  // الأرض والشوارع
  const gnd = new T.Mesh(new T.PlaneGeometry(160, 160), zdM('dirt', { map: X.dirt })); gnd.rotation.x = -Math.PI / 2; gnd.position.set(30, 0, 30); gnd.receiveShadow = true; sc.add(gnd);
  const road = (w, d, x, z, rot) => { const t = zdTex(X.asphalt); t.repeat.set(1, d / 12); if (rot) { t.center.set(.5, .5); t.rotation = Math.PI / 2; t.repeat.set(1, w / 12); } const m = new T.Mesh(new T.PlaneGeometry(w, d), zdM('road' + rot, { map: t, roughness: .75 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.receiveShadow = true; sc.add(m); };
  const D = M.deco || {}; for (const rd of D.roads || []) road(...rd);
  if (D.ground) gnd.material = zdM('dirt' + D.ground, { map: X.dirt, color: D.ground + 0x7f7f7f });
  if (D.plat) { const [a, b, c, d] = D.plat, pl = new T.Mesh(new T.BoxGeometry(c - a, .3, d - b), zdM('plat', { color: 0x6a6660, roughness: .9 })); pl.position.set((a + c) / 2, .15, (b + d) / 2); pl.receiveShadow = true; sc.add(pl); const ed = new T.Mesh(new T.BoxGeometry(c - a, .02, .35), zdM('platY', { color: 0xc8a020, emissive: 0x302000 })); ed.position.set((a + c) / 2, .31, b + .2); sc.add(ed); }
  for (const z of D.rails || []) { const rl = new T.Group(), RK = zdKit(rl); for (const dz of [-.7, .7]) RK.bx(62, .12, .1, 0x5a5650, 30, 0, z + dz); for (let x = -1; x < 61; x += 1.1) RK.bx(.25, .08, 2, 0x3a2a1e, x, 0, z); sc.add(rl); }
  // الثابت كله ينجمع حسب المادة
  const byMat = new Map();
  const put = obj => { obj.updateMatrixWorld(true); obj.traverse(m => { if (!m.isMesh) return; let geo = m.geometry.clone().applyMatrix4(m.matrixWorld); if (geo.index) geo = geo.toNonIndexed(); if (!geo.attributes.uv) return; const k = m.material.uuid; if (!byMat.has(k)) byMat.set(k, { mat: m.material, list: [] }); byMat.get(k).list.push(geo); }); };
  ZD.fires = []; ZD.sources = []; // مصادر نور: [x, y, z, لون، شدة، نوع]
  const roofM = zdM('roof', { map: X.roof }), winM = zdM('win', { map: X.win, roughness: .3 }), litM = zdM('lit', { map: X.lit, emissive: 0xffaa55, emissiveMap: X.lit, emissiveIntensity: 1 }), trimM = zdC(0x5a4a3a);
  const graf = [];
  M.R.forEach((r, i) => {
    const [x0, z0, x1, z1, k, h] = r, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = new T.Group(), K = zdKit(g);
    if (k === 'house' || k === 'shop' || k === 'kiosk' || k === 'mosque' || k === 'hall') {
      const wm = k === 'mosque' ? zdM('mosq', { map: X.mosque }) : zdM('wall' + (i % 5), { map: X.walls[i % 5] });
      K.add(zdBoxUV(w, h, d), wm, cx, h / 2, cz);
      K.add(new T.BoxGeometry(w - .2, .05, d - .2), roofM, cx, h + .02, cz);
      K.add(zdBoxUV(w + .12, .3, d + .12), trimM, cx, h - .1, cz);
      const tri = new T.CylinderGeometry(0, .16, .28, 3);
      for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .6); for (let q = 0; q <= n; q++) K.add(tri, wm, ax + (bx - ax) * q / n, h + .14, az + (bz - az) * q / n, 0, Math.PI / 6); }
      if (k === 'house') for (const [ax, az, bx, bz, nx, nz] of [[x0, z0, x1, z0, 0, -1], [x0, z1, x1, z1, 0, 1], [x0, z0, x0, z1, -1, 0], [x1, z0, x1, z1, 1, 0]]) {
        const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 3.2);
        for (let q = 1; q < n; q++) { const px = ax + (bx - ax) * q / n + nx * .03, pz = az + (bz - az) * q / n + nz * .03, lit = Math.random() < .12 && k === 'house'; const wmesh = K.add(new T.BoxGeometry(nx ? .05 : 1, .95, nz ? .05 : 1), lit ? litM : winM, px, h * .58, pz); if (lit) ZD.sources.push([px + nx * 1.2, h * .55, pz + nz * 1.2, 0xffa050, 5, 'win']); void wmesh; }
        if (k === 'house' && Math.abs(nz) && L > 6) K.bx(1.2, 2.1, .08, 0x2a1a10, cx, 0, nz > 0 ? z1 + .04 : z0 - .04);
      }
      // كتابات على الجدران اللي على الشارع
      if (k === 'house' && Math.random() < .55) { const face = z1 === 26 || z1 === 59 ? [cx, z1 + .03, 0] : z0 === 34 ? [cx, z0 - .03, Math.PI] : x1 === 26 ? [x1 + .03, cz, Math.PI / 2] : x0 === 34 ? [x0 - .03, cz, -Math.PI / 2] : null; if (face) graf.push([face[0], face[1], face[2], i]); }
      if (k === 'mosque') { K.add(new T.SphereGeometry(3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), zdM('dome', { color: 0x1f5a48, roughness: .5, metalness: .3 }), cx, h, cz); K.cy(.07, .07, 1, 0xb89a50, cx, h + 3, cz); K.add(new T.TorusGeometry(.28, .05, 6, 16, Math.PI * 1.4), zdM('gold', { color: 0xc9a24a, metalness: .8, roughness: .3 }), cx, h + 4.2, cz, 0, 0, -.6);
        const mx = x0 + 1, mz = z0 + 1; K.add(zdBoxUV(1.3, 7.5, 1.3), zdM('mosq', { map: X.mosque }), mx, 3.75, mz); K.cy(.95, .95, .3, 0x5a4a3a, mx, 6.2, mz); K.cy(.45, .45, 1.2, 0xc8c2b4, mx, 7.5, mz); K.add(new T.ConeGeometry(.55, 1.2, 12), zdM('dome', {}), mx, 9.3, mz); ZD.sources.push([mx, 7.2, mz + .8, 0x5affa0, 4, 'mosque']);
        for (let a = 0; a < 5; a++) K.add(new T.BoxGeometry(1, 2.4, .08), litM, x0 + 1.5 + a * 1.9, 1.8, z1 + .04); ZD.sources.push([cx, 1.6, z1 + 1.5, 0xffb060, 7, 'win']); }
      if (k === 'hall') { const sg = new T.Mesh(new T.BoxGeometry(Math.min(14, w * .6), 1.6, .25), zdM('hallsign' + M.id, { map: zdTex(zdCv(512, 64, (x, w2, h2) => { x.fillStyle = '#101418'; x.fillRect(0, 0, w2, h2); x.font = '700 42px Tajawal, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = M.deco.cross ? '#ff4a3a' : '#7ad0ff'; x.fillText(M.deco.sign || '', w2 / 2, h2 / 2 + 2); })), emissive: 0xffffff, emissiveIntensity: .5 })); sg.position.set(cx, h - 1, z1 + .15); K.g.add(sg); ZD.sources.push([cx, h - 1, z1 + 1.5, M.deco.cross ? 0xff4a3a : 0x7ad0ff, 9, 'shop']);
        for (let a = 0; a < 4; a++) K.add(new T.BoxGeometry(1.6, 2.6, .06), litM, cx - 4 + a * 2.6, 1.4, z1 + .04); K.bx(4, .25, 2.4, 0x3a3a3a, cx, 3, z1 + 1.2); if (M.deco.cross) { K.bx(.5, 2, .2, 0xd01010, x1 - 3, h + .4, cz); K.bx(2, .5, .2, 0xd01010, x1 - 3, h + 1.1, cz); } }
      if (k === 'shop') { const sign = new T.Mesh(new T.BoxGeometry(8, 1.1, .2), zdM('shopsign', { map: zdTex(zdCv(512, 72, (x, w2, h2) => { x.fillStyle = '#0d2a18'; x.fillRect(0, 0, w2, h2); x.font = '700 46px Tajawal, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#5affa0'; x.shadowColor = '#5affa0'; x.shadowBlur = 16; x.fillText('بقالة الحارة · أسلحة', w2 / 2, h2 / 2 + 3); })), emissive: 0x5affa0, emissiveIntensity: .25 })); sign.position.set(cx, h - .7, z1 + .14); g.add(sign);
        K.add(new T.BoxGeometry(7, 2.2, .06), litM, cx, 1.4, z1 + .04); ZD.sources.push([cx, 2.6, z1 + 1.2, 0x7affb0, 10, 'shop']); }
      if (k === 'kiosk') { K.add(new T.BoxGeometry(2.6, 1.8, .06), litM, cx, 1.3, z0 - .04); K.add(new T.BoxGeometry(9, .3, 9), zdC(0x9a9a9a), 39.6, 4.35, 39.6); K.add(new T.BoxGeometry(9.1, .22, 9.1), zdC(0x7a1010), 39.6, 4.1, 39.6); ZD.sources.push([39.6, 3.9, 39.6, 0xe8f0ff, 9, 'canopy']); }
    }
    else if (k === 'stall') { const cols = [0xb02a2a, 0x2a6ab0, 0xd0a020, 0x2a8a4a, 0x8a3ab0], c = cols[i % cols.length]; K.bx(w, .9, d, 0x5a4030, cx, 0, cz); for (const [px, pz] of [[x0 + .1, z0 + .1], [x1 - .1, z0 + .1], [x0 + .1, z1 - .1], [x1 - .1, z1 - .1]]) K.bx(.08, h + .5, .08, 0x3a2a1a, px, 0, pz); K.add(new T.BoxGeometry(w + .5, .06, d + .5), zdM('cloth' + c, { color: c, roughness: 1, side: T.DoubleSide }), cx, h + .5, cz, .12); for (let q = 0; q < 4; q++) K.sp(.13, [0xd06020, 0x60a030, 0xd0c040, 0x903020][q], x0 + .4 + q * (w - .8) / 3, .98, cz); }
    else if (k === 'train') { const tm = zdM('train' + (i % 2), { color: i % 2 ? 0x2a4a6a : 0x6a2a24, roughness: .5, metalness: .5 }); K.add(new T.BoxGeometry(w, h - .6, d), tm, cx, .6 + (h - .6) / 2, cz); K.add(new T.BoxGeometry(w + .05, .35, d + .05), zdC(0xc8c0b0), cx, h - .7, cz); for (let x = x0 + 1.4; x < x1 - 1; x += 2.2) for (const zz of [z0 - .03, z1 + .03]) K.add(new T.BoxGeometry(1.3, .9, .05), Math.random() < .15 ? litM : winM, x, 2.1, zz); for (const xx of [x0 + 1.5, x1 - 1.5]) for (const zz of [z0 + .3, z1 - .3]) { const wh = K.add(new T.CylinderGeometry(.42, .42, .25, 12), 0x111111, xx, .45, zz); wh.rotation.x = Math.PI / 2; } }
    else if (k === 'pump') { K.bx(w, h, d, 0x6a1010, cx, 0, cz); K.bx(w + .4, .2, d + .4, 0x555555, cx, 0, cz); }
    else if (k === 'pillar') K.bx(w, 4.2, d, 0x8a8a8a, cx, 0, cz);
    else if (k === 'tankleg') K.bx(w, h, d, 0x555a60, cx, 0, cz);
    else if (k === 'fence') { K.bx(w, .7, d, 0x6a5a48, cx, 0, cz); K.bx(w, .5, d * .3, 0x2a3a2a, cx, .7, cz); }
    else if (k === 'car') { if (M.meta.car && x0 === M.meta.car[0] && z0 === M.meta.car[1]) ZD.jeepAt = [cx, cz]; else zdCar(K, cx, cz, d > w, i); }
    else if (k === 'dump') { K.bx(w, h, d, 0x1f3a24, cx, 0, cz); K.bx(w + .1, .1, d + .1, 0x0f2014, cx, h, cz); for (let q = 0; q < 3; q++) K.sp(zdRnd(.3, .45), 0x0a0a0a, cx + zdRnd(-1, 1) + (w > d ? 0 : 1.1), .3, cz + zdRnd(-.8, .8)); }
    else if (k === 'island') { K.cy(2, 2.1, .3, 0x3a3228, cx, 0, cz, 24); zdPalm(K, cx, cz, .3, true); }
    put(g);
  });
  // الكتابات (مو مدموجة عشان كل وحدة لها خامة)
  for (const [x, z, ry, i] of graf) { const m = new T.Mesh(new T.PlaneGeometry(3.6, 1.1), new T.MeshLambertMaterial({ map: X.graf[i % X.graf.length], transparent: true, depthWrite: false })); m.position.set(x, 1.7, z); m.rotation.y = ry; sc.add(m); }
  // خزان، مرمى، أعمدة إنارة، براميل نار، أكياس جثث، حواجز
  if (D.hara) { const g = new T.Group(), K = zdKit(g); K.cy(2, 2, 2.4, 0x6a7078, 7.2, 5, 53.2, 18); K.add(new T.ConeGeometry(2.1, .8, 18), zdC(0x3a4a5a), 7.2, 7.8, 53.2); for (const gx of [4, 22]) { K.bx(.15, 2.2, .15, 0x9a9a9a, gx, 0, 44); K.bx(.15, 2.2, .15, 0x9a9a9a, gx, 0, 50); K.bx(.15, .15, 6.1, 0x9a9a9a, gx, 2.2, 47); } put(g); }
  ZD.lamps = [];
  { const g = new T.Group(), K = zdKit(g); for (const [x, z, ddx, ddz] of D.lamps || [[26.6, 10], [33.4, 20], [26.6, 40], [33.4, 50], [10, 26.6], [20, 33.4], [40, 26.6], [50, 33.4]]) { const dx = ddx !== undefined ? ddx : x < 26.7 ? 1 : x > 33.3 ? -1 : 0, dz = ddz !== undefined ? ddz : z < 26.7 ? 1 : z > 33.3 ? -1 : 0; K.cy(.08, .1, 5, 0x2a2c30, x, 0, z, 8); K.bx(Math.abs(dx) * 1.2 + .08, .08, Math.abs(dz) * 1.2 + .08, 0x2a2c30, x + dx * .6, 5, z + dz * .6); const bx = x + dx * 1.15, bz = z + dz * 1.15; K.sp(.16, 0x1a1a1a, bx, 4.9, bz); ZD.lamps.push([bx, bz]); ZD.sources.push([bx, 4.7, bz, 0xffb060, 16, 'lamp', Math.random()]); } put(g); }
  ZD.bulbs = ZD.lamps.map(([x, z]) => { const b = new T.Mesh(new T.SphereGeometry(.16, 8, 6), new T.MeshBasicMaterial({ color: 0xffd090 })); b.position.set(x, 4.88, z); sc.add(b); return b; });
  { const g = new T.Group(), K = zdKit(g); for (const [x, z] of D.fires || [[12.8, 26.6], [33.6, 12.4], [26.4, 46.5], [46.2, 33.6], [19, 36.5], [41, 29.6]]) { K.cy(.32, .3, .9, 0x3a2a20, x, 0, z, 12); K.cy(.33, .33, .06, 0x2a1a10, x, .3, z, 12); K.cy(.33, .33, .06, 0x2a1a10, x, .65, z, 12); ZD.fires.push([x, z]); ZD.sources.push([x, 1.4, z, 0xff6a20, 14, 'fire', Math.random() * 10]); } put(g); }
  { const g = new T.Group(), K = zdKit(g); for (const [x, z, r] of D.bodies || [[25.8, 19, .2], [34.2, 41, 1.4], [12, 33.8, 1.6], [47, 26.2, .1], [3, 26.4, 1.5], [58, 33.7, 1.4]]) { const b = K.add(new T.CapsuleGeometry(.28, 1.3, 4, 8), 0x15171a, x, .26, z, 0, r, Math.PI / 2); b.scale.set(1, 1, .7); } put(g); }
  if (D.hara) { const g = new T.Group(), K = zdKit(g); for (const [x, z, ry] of [[30, 3, 0], [3, 30, Math.PI / 2], [57, 30, Math.PI / 2], [30, 57, 0]]) { const bg = new T.Group(); bg.position.set(x, 0, z); bg.rotation.y = ry; g.add(bg); const B = zdKit(bg); for (const sx of [-1.4, 1.4]) { B.bx(.08, 1, .6, 0x3a3a3a, sx, 0, 0); } for (let q = 0; q < 2; q++) for (let s = 0; s < 6; s++) B.bx(.48, .22, .06, s % 2 ? 0xd0d0d0 : 0x9a1a1a, -1.2 + s * .48, .55 + q * .3, 0); } put(g); }
  // بيوت ورا حدود الحارة
  { const g = new T.Group(), K = zdKit(g); for (let a = -12; a < 72; a += 6) for (const [x, z] of [[a, -5], [a, 65], [-5, a], [65, a]]) { if (M.ENTRY.some(e => Math.hypot(e[0] - Math.max(0, Math.min(60, x)), e[1] - Math.max(0, Math.min(60, z))) < 4)) continue; const hh = 3 + ((a * 7) % 3); K.add(zdBoxUV(5.4, hh, 5.4), zdM('wall' + ((a / 6 | 0) % 5 + 5) % 5, { map: X.walls[((a / 6 | 0) % 5 + 5) % 5] }), x, hh / 2, z); } put(g); }
  for (const { mat, list } of byMat.values()) { const m = new T.Mesh(U.mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; sc.add(m); }
  // بقع دم على الأرض من قبل
  for (let i = 0; i < 18; i++) { const m = new T.Mesh(new T.PlaneGeometry(zdRnd(1.2, 2.6), zdRnd(1.2, 2.6)), new T.MeshLambertMaterial({ map: X.blood, transparent: true, depthWrite: false, opacity: .85 })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6; const onRoad = D.hara && Math.random() < .5; m.position.set(onRoad ? zdRnd(27.5, 32.5) : zdRnd(3, 57), .04, onRoad ? zdRnd(3, 57) : zdRnd(27.5, 32.5)); sc.add(m); }
  // ضباب على الأرض
  ZD.mist = []; for (let i = 0; i < (ZD.hq ? 10 : 5); i++) { const m = new T.Mesh(new T.PlaneGeometry(24, 24), new T.MeshBasicMaterial({ map: X.mist, transparent: true, opacity: .16, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(zdRnd(5, 55), .35 + i * .04, zdRnd(5, 55)); m.userData.v = [zdRnd(-.3, .3), zdRnd(-.3, .3)]; sc.add(m); ZD.mist.push(m); }
  // مناطق الشراء: نور أخضر على الأرض
  for (const s of M.SHOPS) { const m = new T.Mesh(new T.PlaneGeometry(s.x1 - s.x0, s.z1 - s.z0), new T.MeshBasicMaterial({ color: 0x3fd07a, transparent: true, opacity: .14, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((s.x0 + s.x1) / 2, .06, (s.z0 + s.z1) / 2); sc.add(m); }
  zdLights(); zdZombieMeshes(); zdFxPools(); zdPost();
  ZD.cam = new T.PerspectiveCamera(46, 1, .5, 160);
}
function zdCar(K, cx, cz, along, i) {
  const T = ZD.T, cg = new T.Group(), C = zdKit(cg), kind = i % 8 === 0 ? 'police' : i % 8 === 3 ? 'amb' : i % 3 === 1 ? 'burnt' : 'car';
  const col = kind === 'police' ? 0xe8e8e8 : kind === 'amb' ? 0xe0e0d8 : kind === 'burnt' ? 0x1a1614 : [0x6a6a6a, 0x2a2e38, 0x5a1a14, 0x8a7a5a][i % 4];
  const paint = zdM('car' + col, { color: col, roughness: kind === 'burnt' ? 1 : .45, metalness: kind === 'burnt' ? 0 : .4 });
  C.add(new T.BoxGeometry(4.4, .85, 1.9), paint, 0, .78, 0); C.add(new T.BoxGeometry(2.6, .7, 1.8), paint, -.3, 1.55, 0); C.add(new T.BoxGeometry(2.62, .5, 1.82), zdM('glass', { color: kind === 'burnt' ? 0x050505 : 0x0a1018, roughness: .15, metalness: .6 }), -.3, 1.6, 0);
  for (const sx of [-1.4, 1.4]) for (const sz of [-.9, .9]) { const wh = C.add(new T.CylinderGeometry(.36, .36, .28, 12), 0x0a0a0a, sx, .36, sz); wh.rotation.x = Math.PI / 2; }
  if (kind === 'police') { C.add(new T.BoxGeometry(4.42, .25, 1.92), 0x14203a, 0, .7, 0); C.bx(.3, .14, 1.2, 0x222222, -.3, 1.9, 0); }
  if (kind === 'amb') { C.add(new T.BoxGeometry(4.42, .18, 1.92), 0xb01010, 0, .95, 0); }
  cg.position.set(cx, 0, cz); cg.rotation.y = (along ? Math.PI / 2 : 0) + zdRnd(-.15, .15); K.g.add(cg);
  if (kind === 'police') { cg.updateMatrixWorld(true); const p = new T.Vector3(-.3, 2.1, 0).applyMatrix4(cg.matrixWorld); ZD.sources.push([p.x, p.y, p.z, 0xff2020, 22, 'police', 0]); ZD.police = p; }
  if (kind === 'burnt') { ZD.sources.push([cx, 1.2, cz, 0xff5a10, 10, 'fire', Math.random() * 10]); ZD.fires.push([cx, cz, 1]); }
}
function zdPalm(K, x, z, y0, dead) { const T = ZD.T; for (let i = 0; i < 8; i++) K.cy(.19 - i * .007, .21 - i * .007, .5, i % 2 ? 0x3a2a1a : 0x2e2014, x, y0 + i * .48, z, 8); for (let i = 0; i < 8; i++) { const f = new T.Group(); f.position.set(x, y0 + 3.85, z); f.rotation.y = i / 8 * Math.PI * 2; const l = new T.Mesh(new T.BoxGeometry(.3, .04, 1.9), zdC(dead ? 0x3a3a1a : 0x1f3a1a)); l.position.set(0, 0, .95); l.rotation.x = dead ? 1 : .5; f.add(l); K.g.add(f); } }

// ================= الأنوار (عددها ثابت عشان ما يعيد بناء الشيدر) =================
function zdLights() {
  const T = ZD.T, sc = ZD.scene, nS = ZD.hq ? 4 : 2, nP = ZD.hq ? 6 : 3;
  ZD.spots = []; for (let i = 0; i < nS; i++) { const s = new T.SpotLight(0xfff0d0, 0, 24, .5, .55, 1.3); s.position.set(30, 1.7, 30); sc.add(s, s.target); if (i === 0 && ZD.hq) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = .5; s.shadow.camera.far = 24; s.shadow.bias = -.002; } ZD.spots.push(s); }
  ZD.pts = []; for (let i = 0; i < nP; i++) { const p = new T.PointLight(0xffaa55, 0, 11, 1.4); p.position.set(30, -10, 30); sc.add(p); ZD.pts.push(p); }
  ZD.flashL = new T.PointLight(0xffc070, 0, 14, 1.3); ZD.flashL.position.set(30, -10, 30); sc.add(ZD.flashL);
  ZD.boomL = new T.PointLight(0xffa040, 0, 22, 1.2); ZD.boomL.position.set(30, -10, 30); sc.add(ZD.boomL);
}
function zdWeather(g, t, dt) {
  const T = ZD.T, wx = g.wev === 'bloodrain' ? 'rain' : g.wx || 'clear', sc = ZD.scene; if (ZD.rain) ZD.rain.material.color.setHex(g.wev === 'bloodrain' ? 0xc81818 : 0x8aa0c8);
  if (ZD.wx !== wx) { ZD.wx = wx; ZD.fogC = ZD.fogC || sc.fog.color.getHex(); ZD.fogD = ZD.fogD || sc.fog.density; sc.fog.color.setHex(wx === 'storm' ? 0x3a2a18 : wx === 'rain' ? 0x0a0e14 : ZD.fogC); sc.fog.density = ZD.fogD * (wx === 'storm' ? 1.9 : wx === 'rain' ? 1.25 : 1);
    if (ZD.rain) ZD.rain.visible = wx === 'rain'; ZD.nextBolt = t + 4000; zdPlay('wind', null, null, wx === 'storm' ? .5 : 0); }
  const cx = ZD.cx || 30, cz = ZD.cz || 30;
  if (wx === 'storm') { for (let i = 0; i < (ZD.hq ? 5 : 2); i++) zdEmit(ZD.ash, cx + zdRnd(-18, 18), zdRnd(.3, 5), cz + zdRnd(-14, 14), 1, [0xb08a5a, 0x8a6a40, 0xc8a070], 6, .2, 2.4, -.02); }
  if (wx === 'rain') {
    if (!ZD.rain) { const n = ZD.hq ? 900 : 400, pos = new Float32Array(n * 6); ZD.rainV = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = zdRnd(-20, 20), y = zdRnd(0, 14), z = zdRnd(-16, 16); pos.set([x, y, z, x - .05, y + .6, z], i * 6); ZD.rainV[i * 3] = x; ZD.rainV[i * 3 + 1] = y; ZD.rainV[i * 3 + 2] = z; }
      const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.BufferAttribute(pos, 3)); ZD.rain = new T.LineSegments(gm, new T.LineBasicMaterial({ color: 0x8aa0c8, transparent: true, opacity: .35, depthWrite: false })); ZD.rain.frustumCulled = false; sc.add(ZD.rain); }
    ZD.rain.position.set(cx, 0, cz); const P = ZD.rain.geometry.attributes.position.array, V = ZD.rainV;
    for (let i = 0; i < V.length / 3; i++) { V[i * 3 + 1] -= dt * 22; if (V[i * 3 + 1] < 0) V[i * 3 + 1] += 14; const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2]; P[i * 6] = x; P[i * 6 + 1] = y; P[i * 6 + 2] = z; P[i * 6 + 3] = x - .05; P[i * 6 + 4] = y + .6; P[i * 6 + 5] = z; }
    ZD.rain.geometry.attributes.position.needsUpdate = true;
    if (t > (ZD.nextBolt || 0)) { ZD.nextBolt = t + 6000 + Math.random() * 9000; ZD.flashP = 1.1; ZD.hemi.intensity += 2.5; setTimeout(() => { ZD.flashP = .8; }, 140); setTimeout(() => zdSyn('boom', cx, cz - 30, .5), 500 + Math.random() * 1200); }
  }
}
function zdJeep() { // الجيب (وضع الهروب): ينبني لحاله عشان يتحرك
  if (ZD.kitOk) { // بيك أب مدرّع من الحزمة
    const T = ZD.T, g = new T.Group(), L = new T.SpotLight(0xfff0d0, 0, 22, .55, .5, 1.2); L.position.set(2.2, 1, 0); L.target.position.set(9, 0, 0); g.add(L, L.target); g.userData.L = L;
    ZD.KIT.car().then(m => g.add(m)).catch(() => {}); return g;
  }
  const T = ZD.T, g = new T.Group(), C = zdKit(g), paint = zdM('jeep', { color: 0x3a4a2a, roughness: .6, metalness: .3 });
  C.add(new T.BoxGeometry(4.2, .9, 1.9), paint, 0, .8, 0); C.add(new T.BoxGeometry(2, .75, 1.8), paint, -.6, 1.6, 0); C.add(new T.BoxGeometry(2.02, .5, 1.82), zdM('glass', {}), -.6, 1.62, 0);
  for (const sx of [-1.35, 1.35]) for (const sz of [-.95, .95]) { const wh = C.add(new T.CylinderGeometry(.42, .42, .32, 12), 0x0a0a0a, sx, .42, sz); wh.rotation.x = Math.PI / 2; }
  C.add(new T.BoxGeometry(.3, .5, .4), zdC(0x2a2a2a), -2.2, 1, 0); for (const sz of [-.6, .6]) C.add(new T.BoxGeometry(.06, .18, .3), zdM('hl', { color: 0xfff0c0, emissive: 0xfff0c0, emissiveIntensity: 2 }), 2.12, .95, sz);
  const L = new T.SpotLight(0xfff0d0, 0, 22, .55, .5, 1.2); L.position.set(2.2, 1, 0); L.target.position.set(9, 0, 0); g.add(L, L.target); g.userData.L = L;
  return g;
}
function zdJeepTick(g, dt, t) {
  if (!ZD.jeepAt) return; if (!ZD.jeep) { ZD.jeep = zdJeep(); ZD.scene.add(ZD.jeep); ZD.jeep.position.set(ZD.jeepAt[0], 0, ZD.jeepAt[1]); ZD.jeep.rotation.y = 0; }
  const c = ZD.car; if (c) { const k = 1 - Math.exp(-dt * 10); ZD.jeep.position.x += (c[0] - ZD.jeep.position.x) * k; ZD.jeep.position.z += (c[1] - ZD.jeep.position.z) * k; let da = (c[2] - Math.PI / 2) - ZD.jeep.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); ZD.jeep.rotation.y += da * k; ZD.jeep.userData.L.intensity = 60; }
  else { ZD.jeep.position.set(ZD.jeepAt[0], 0, ZD.jeepAt[1]); ZD.jeep.rotation.y = 0; ZD.jeep.userData.L.intensity = 0; }
}
function zdLightsTick(t, cx, cz) {
  // نختار أقرب مصادر النور للكاميرا كل شوي
  if (!ZD.lsT || t - ZD.lsT > 300) { ZD.lsT = t; ZD.near = ZD.sources.map(s => [Math.hypot(s[0] - cx, s[2] - cz) - (s[5] === 'police' ? 6 : 0), s]).sort((a, b) => a[0] - b[0]).slice(0, ZD.pts.length).map(x => x[1]); }
  const dk = ZD.darkUntil && performance.now() < ZD.darkUntil || (zdg() || {}).wev === 'blackout';
  ZD.pts.forEach((p, i) => { const s = ZD.near[i]; if (!s || dk) { p.intensity = 0; return; } p.position.set(s[0], s[1], s[2]); let k = s[4];
    if (s[5] === 'fire') { k *= .7 + Math.sin(t / 60 + s[6]) * .15 + Math.random() * .25; p.color.setHex(0xff6a20); }
    else if (s[5] === 'lamp') { const f = (t / 1000 + s[6] * 7) % 7; k *= f < .25 ? (Math.random() < .5 ? .05 : 1) : f < .4 ? .2 : 1; p.color.setHex(0xffb060); }
    else if (s[5] === 'police') { const ph = Math.floor(t / 180) % 4; p.color.setHex(ph < 2 ? 0xff1a1a : 0x2a4aff); k *= ph % 2 ? .3 : 1; }
    else p.color.setHex(s[3]);
    p.intensity = k * (ZD.hq ? 1 : 1.4); p.distance = s[5] === 'police' ? 13 : s[5] === 'lamp' ? 10 : 9; });
  ZD.bulbs.forEach((b, i) => { const s = ZD.sources.find(q => q[5] === 'lamp' && Math.abs(q[0] - ZD.lamps[i][0]) < .01 && Math.abs(q[2] - ZD.lamps[i][1]) < .01); const f = s ? (t / 1000 + s[6] * 7) % 7 : 1; b.material.color.setHex(f < .25 && Math.random() < .5 ? 0x222222 : 0xffd090); });
  ZD.flashL.intensity = Math.max(0, ZD.flashL.intensity - 900 * (ZD.dt || .016));
  ZD.boomL.intensity = Math.max(0, ZD.boomL.intensity - 260 * (ZD.dt || .016));
}

// ================= الفلتر السينمائي =================
function zdPost() {
  const T = ZD.T;
  ZD.rt = new T.WebGLRenderTarget(4, 4, { samples: ZD.hq ? 4 : 0, type: T.HalfFloatType });
  ZD.pq = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { tD: { value: ZD.rt.texture }, uT: { value: 0 }, uHurt: { value: 0 }, uLow: { value: 0 }, uAsp: { value: 1 }, uFlash: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tD; uniform float uT, uHurt, uLow, uAsp, uFlash; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uT * 7.13) * 43758.5453); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){
        vec2 c = v - .5; float r = length(c * vec2(uAsp, 1.)); float ab = (.0015 + uHurt * .006) * r;
        vec3 col = vec3(texture2D(tD, v + c * ab).r, texture2D(tD, v).g, texture2D(tD, v - c * ab).b);
        col *= 1.6; col = pow(aces(col), vec3(1. / 2.2));        // للعرض أول، وبعدين التلوين
        float l = dot(col, vec3(.299, .587, .114));
        col = mix(vec3(l), col, .78);                           // ألوان باهتة
        col *= mix(vec3(.82, .95, 1.06), vec3(1.08, .98, .86), smoothstep(.15, .7, l)); // ظلال زرقا وأضواء دافية
        col = (col - .45) * 1.2 + .45;
        col *= 1. - smoothstep(.5, 1.1, r) * .75;             // تظليل الأطراف
        float pulse = uLow * (.55 + .45 * sin(uT * 6.)); float edge = smoothstep(.35, .95, r);
        col = mix(col, vec3(.45, 0., 0.), clamp(edge * (uHurt * 1.2 + pulse * .8), 0., .85));
        col += (h(v * 800.) - .5) * .035;                        // تحبب الفيلم
        col += uFlash * vec3(1., .85, .6);
        gl_FragColor = vec4(max(col, 0.), 1.);
      }`, depthTest: false, depthWrite: false }));
  ZD.pscene = new T.Scene(); ZD.pscene.add(ZD.pq); ZD.pcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
}

// ================= الزومبي =================
// القريبين: شخصيات haunt-chars (شكل الوحش) بحركات المشي والخرمشة والموت. الباقي InstancedMesh.
function zdZombiePool() {
  const T = ZD.T, HC = ZD.HC; ZD.zpool = { n: [], h: [], k: [], a: [], m: [], g: [], s: [], d: [], c: [] }; if (!ZD.charsOk) return;
  const mk = (type, i) => { if (ZD.kitOk) return zdKitSlot(type, i); const look = Object.assign({}, HC.DEFAULT_LOOK, type === 'g' ? { mf: 2, ms: 3, me: 1, mt: 2 } : type === 's' ? { mf: 1, ms: 0, me: 0, mt: 2 } : type === 'a' ? { mf: 0, ms: 1, me: 2, mt: 2 } : type === 'm' ? { mf: 1, ms: 3, me: 1, mt: 1 } : type === 'h' ? { mf: 1, ms: i % 4, me: 1, mt: 1 } : type === 'k' ? { mf: 0, ms: 2, me: 0, mt: 2 } : { mf: [3, 3, 0, 3, 2, 3][i % 6], ms: i % 4, me: [0, 2, 0, 1][i % 4], mt: i % 3 === 0 ? 1 : 0 });
    const ch = HC.makeChar(HC.cleanLook(look), true), g = new T.Group(); ch.root.rotation.y = 0; g.add(ch.root); g.visible = false; ZD.scene.add(g);
    const ec = HC.MEYES[look.me][1]; const eye = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: ec === '#000000' ? 0xff2010 : ec, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); eye.scale.set(.5, .5, 1); eye.position.set(0, 1.75, .25); g.add(eye);
    if (type === 'a') { const K = zdKit(g); K.add(new T.BoxGeometry(.85, 1.1, .08), zdM('riot', { color: 0x30363c, roughness: .35, metalness: .8 }), 0, 1.05, .55); K.add(new T.BoxGeometry(.6, .12, .09), zdM('riotw', { color: 0xd8d0c0, roughness: .6 }), 0, 1.35, .6); }
    if (type === 'g') { const K = zdKit(g); K.cy(.12, .16, .35, 0x2a2a2a, .55, 1.1, .35, 8); const lan = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x5aff8a, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); lan.scale.set(1.4, 1.4, 1); lan.position.set(.55, 1.3, .35); g.add(lan); }
    if (type === 's') { const gl = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0xd8e0ff, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false })); gl.scale.set(3, 3, 1); gl.position.y = 1.4; g.add(gl); }
    if (type === 'm') { const gl = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x7aff3a, transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false })); gl.scale.set(3.4, 3.4, 1); gl.position.y = 1.2; g.add(gl); }
    ch.play('Zombie_Walk_Fwd_Loop', 0); return { ch, g, eye, zid: null, type, act: '', until: 0 }; };
  const nN = ZD.hq ? 14 : 7, nH = ZD.hq ? 2 : 1, nK = ZD.hq ? 2 : 1;
  for (let i = 0; i < nN; i++) ZD.zpool.n.push(mk('n', i)); for (let i = 0; i < nH; i++) ZD.zpool.h.push(mk('h', i)); for (let i = 0; i < nK; i++) ZD.zpool.k.push(mk('k', i)); for (let i = 0; i < (ZD.hq ? 3 : 2); i++) ZD.zpool.a.push(mk('a', i)); for (let i = 0; i < (ZD.hq ? 2 : 1); i++) ZD.zpool.m.push(mk('m', i)); ZD.zpool.g.push(mk('g', 0)); ZD.zpool.s.push(mk('s', 0));
  if (ZD.kitOk) { for (let i = nN; i < (ZD.hq ? 22 : 11); i++) ZD.zpool.n.push(mk('n', i)); for (let i = 0; i < (ZD.hq ? 4 : 3); i++) ZD.zpool.d.push(mk('d', i)); for (let i = 0; i < (ZD.hq ? 4 : 2); i++) ZD.zpool.c.push(mk('c', i)); }
}
// زومبي من حزمة Zombie Apocalypse Kit (zkit.js)
function zdKitSlot(type, i) {
  const T = ZD.T, ch = ZD.KIT.zombie(type, i), g = new T.Group(); g.add(ch.root); g.visible = false; ZD.scene.add(g);
  const crawl = ch.kind === 'z_Ribcage', dogK = type === 'd';
  const eye = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: type === 'k' ? 0xff2010 : type === 'm' ? 0x9aff3a : dogK ? 0xff3010 : 0xffd040, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); eye.scale.set(.4, .4, 1); eye.position.set(0, dogK ? .62 : crawl ? .35 : 1.28, dogK ? .62 : .28); g.add(eye);
  if (type === 'a') { const K = zdKit(g); K.add(new T.BoxGeometry(.7, .9, .08), zdM('riot', { color: 0x30363c, roughness: .35, metalness: .8 }), 0, .8, .45); K.add(new T.BoxGeometry(.5, .1, .09), zdM('riotw', { color: 0xd8d0c0, roughness: .6 }), 0, 1.05, .5); }
  if (type === 'g') { const K = zdKit(g); K.cy(.1, .13, .3, 0x2a2a2a, .45, .9, .3, 8); const lan = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x5aff8a, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); lan.scale.set(1.3, 1.3, 1); lan.position.set(.45, 1.05, .3); g.add(lan); }
  if (type === 's' || type === 'm') { const gl = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: type === 's' ? 0xd8e0ff : 0x7aff3a, transparent: true, opacity: type === 's' ? .35 : .45, blending: T.AdditiveBlending, depthWrite: false })); gl.scale.set(3, 3, 1); gl.position.y = 1.1; g.add(gl); }
  return { ch, g, eye, zid: null, type, act: '', until: 0, kit: true, crawl, dogK };
}
const ZPK = ['h', 'k', 'a', 'm', 'g', 's', 'd', 'c'], zdPoolOf = k => ZD.zpool[ZPK.includes(k) ? k : 'n'];
function zdAssign(cx, cz) {
  if (!ZD.zpool) return;
  for (const key of ['n', 'h', 'k', 'a', 'm', 'g', 's', 'd', 'c']) {
    const pool = ZD.zpool[key], live = Object.values(ZD.zs).filter(o => (key === 'n' ? !ZPK.includes(o.k) : o.k === key)).map(o => [Math.hypot(o.x - cx, o.z - cz), o]).sort((a, b) => a[0] - b[0]).slice(0, pool.length).map(x => x[1]);
    const want = new Set(live.map(o => o.id));
    for (const s of pool) if (s.zid != null && !s.dying && !want.has(s.zid)) { const o = ZD.zs[s.zid]; if (o) o.slot = null; s.zid = null; s.g.visible = false; }
    for (const o of live) { if (o.slot) continue; const s = pool.find(q => q.zid == null && !q.dying); if (!s) break; s.zid = o.id; o.slot = s; s.g.visible = true; s.act = ''; }
  }
}
function zdSlotAnim(s, o, dt, t) {
  const k = o.k, sc = k === 'k' ? 1.75 : k === 'g' ? 1.6 : k === 's' ? 1.5 : k === 'm' ? 1.55 : k === 'a' ? 1.12 : k === 'b' ? 1.18 : k === 'f' || k === 'c' ? .95 : 1.05, crawl = k === 'c' && !o.dead;
  if (!s.kit) { s.ch.root.rotation.x = crawl ? 1.25 : 0; s.ch.root.position.y = crawl ? .32 : 0; } s.eye.material.color.setHex(crawl ? 0x601808 : s.eye.userData.c || (s.eye.userData.c = s.eye.material.color.getHex()));
  if (k === 'x' && !s.gold) { s.gold = new ZD.T.Sprite(new ZD.T.SpriteMaterial({ map: ZD.X.soft, color: 0xffc928, transparent: true, opacity: .8, blending: ZD.T.AdditiveBlending, depthWrite: false })); s.gold.scale.set(2.6, 2.6, 1); s.gold.position.y = 1.1; s.g.add(s.gold); } if (s.gold) s.gold.visible = k === 'x' && !o.dead;
  const ks = s.kit ? (s.dogK ? .95 : s.crawl ? 1.25 : 1.3) : 1; s.g.position.set(o.x, o.sink || 0, o.z); s.g.rotation.y = o.yaw; s.g.scale.set(sc * ks * (k === 'b' || k === 'm' ? 1.35 : 1), sc * ks, sc * ks * (k === 'b' || k === 'm' ? 1.25 : 1));
  let a = 'Zombie_Walk_Fwd_Loop', sp = k === 'f' ? 2.3 : k === 'b' ? .75 : k === 'k' ? (o.charge > t ? 2.6 : .9) : k === 'h' ? 1.5 : k === 'c' ? 1.9 : k === 'm' ? .6 : 1.15;
  if (s.kit && !o.dead && (o.sp || 0) >= .2) { a = s.dogK || k === 'f' || k === 'h' || o.charge > t ? 'Run' : s.crawl ? 'Crawl' : 'Walk'; sp = s.dogK ? Math.max(.8, (o.sp || 4) / 4.5) : k === 'f' || k === 'h' ? 1 : sp * .85; }
  if (o.dead) { a = 'Death01'; sp = 1; } else if (o.atk > t) { a = 'Zombie_Scratch'; sp = 1.4; } else if (o.hitT > t) { a = 'Hit_Knockback'; sp = 1.6; } else if ((o.sp || 0) < .2) { a = 'Zombie_Idle_Loop'; sp = 1; }
  s.ch.play(a, .18, sp); s.act = a;
  s.ch.update(dt);
  s.eye.visible = !o.dead; s.eye.material.opacity = .7 + Math.sin(t / 90 + o.id) * .3;
}
function zdZombieMeshes() {
  const T = ZD.T, N = 90, mk = (geo, mat, n = N) => { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.count = 0; m.castShadow = true; m.frustumCulled = false; m.setColorAt(0, new T.Color()); ZD.scene.add(m); return m; };
  const box = (w, h, d, py) => { const g = new T.BoxGeometry(w, h, d); g.translate(0, py, 0); return g; };
  const mat = zdM('zinst', { color: 0xffffff, roughness: 1 });
  ZD.zi = { torso: mk(box(.5, .62, .3, 0), mat), head: mk(box(.32, .34, .32, 0), mat), armL: mk(box(.13, .62, .13, -.28), mat), armR: mk(box(.13, .62, .13, -.28), mat), legL: mk(box(.16, .72, .16, -.34), mat), legR: mk(box(.16, .72, .16, -.34), mat),
    eye: mk(new T.BoxGeometry(.07, .05, .02), new T.MeshBasicMaterial({ color: 0xffffff }), N * 2) };
  ZD.zm = { M: new T.Matrix4(), B: new T.Matrix4(), P: new T.Matrix4(), Q: new T.Quaternion(), E: new T.Euler(), V: new T.Vector3(), S: new T.Vector3(), C: new T.Color() };
}
const ZCLOTH = [0x3a3428, 0x2a2e30, 0x4a3a2a, 0x302820, 0x5a4a3a, 0x242a22], ZSKIN = [0x5a6a4a, 0x6a7058, 0x4e5a44, 0x76705a];
function zdDrawInst(t, list) {
  const I = ZD.zi, Z = ZD.zm; let n = 0, ne = 0;
  const set = (mesh, idx, col) => { mesh.setMatrixAt(idx, Z.M); Z.C.setHex(col); mesh.setColorAt(idx, Z.C); };
  for (const z of list) {
    if (n >= 90) break;
    const h = z.hash, big = z.k === 'k' || z.k === 'g' || z.k === 's' ? 1.7 : z.k === 'm' ? 1.6 : z.k === 'a' ? 1.08 : 1, fat = z.k === 'b' || z.k === 'm' ? 1.45 : 1, flash = z.flash > t, cloth = flash ? 0xffffff : z.k === 'x' ? 0xffc928 : z.k === 'a' ? 0x5a646c : z.k === 'm' ? 0x3a4a22 : ZCLOTH[h % 6], skin = flash ? 0xffffff : ZSKIN[(h >> 3) % 4], ph = z.ph, sw = Math.sin(ph), lean = z.k === 'f' ? .35 : .15;
    Z.B.makeTranslation(z.x, z.sink || 0, z.z); Z.M.makeRotationY(z.yaw); Z.B.multiply(Z.M); if (z.fall) { Z.M.makeRotationX(-z.fall * 1.45); Z.B.multiply(Z.M); } else if (z.k === 'c') { Z.M.makeTranslation(0, .32, 0); Z.B.multiply(Z.M); Z.M.makeRotationX(1.25); Z.B.multiply(Z.M); } Z.M.makeScale(big * fat, big, big); Z.B.multiply(Z.M);
    const part = (x, y, zz, rx, rz) => { Z.E.set(rx, 0, rz); Z.Q.setFromEuler(Z.E); Z.V.set(x, y, zz); Z.S.set(1, 1, 1); Z.P.compose(Z.V, Z.Q, Z.S); Z.M.multiplyMatrices(Z.B, Z.P); };
    part(0, 1.08, Math.sin(lean) * .3, lean, Math.sin(ph * .5) * .06); set(I.torso, n, cloth);
    part(Math.sin(ph * .7) * .05, 1.58, lean * .9, lean + .2, Math.sin(t / 700 + h) * .3); set(I.head, n, skin);
    part(-.33, 1.34, .08, -1.35 + sw * .18, -.1); set(I.armL, n, skin); part(.33, 1.34, .08, -1.35 - sw * .18, .1); set(I.armR, n, skin);
    part(-.13, .72, 0, sw * .55, 0); set(I.legL, n, 0x1a1816); part(.13, .72, 0, -sw * .55, 0); set(I.legR, n, 0x1a1816);
    if (!z.fall) for (const ex of [-.07, .07]) { part(ex, 1.62, lean * .9 + .17, lean + .2, 0); I.eye.setMatrixAt(ne, Z.M); Z.C.setHex(z.k === 'k' ? 0xff2010 : z.k === 'c' ? 0x601808 : z.k === 'm' ? 0x9aff3a : 0xffe040); I.eye.setColorAt(ne++, Z.C); }
    n++;
  }
  for (const k in I) { const m = I[k]; m.count = k === 'eye' ? ne : n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}

// ================= اللاعبين =================
function zdGun(k, sk) {
  const T = ZD.T, g = new T.Group(), K = zdKit(g), SK = sk && window.ZMETA && ZMETA.SKINS[sk], blk = SK ? zdM('gun_' + sk, Object.assign({ color: SK.col, roughness: SK.metal ? .25 : .45, metalness: SK.metal ? .9 : .6 }, SK.emi ? { emissive: SK.col, emissiveIntensity: .7 } : {})) : zdM('gunm', { color: 0x1a1a1c, roughness: .4, metalness: .7 });
  const glow = c => zdM('gl' + c, { color: c, emissive: c, emissiveIntensity: 1.4 });
  if (k === 'rail') { K.add(new T.BoxGeometry(.08, .1, 1), blk, 0, 0, .3); for (const z of [.1, .3, .5]) K.add(new T.TorusGeometry(.07, .018, 6, 14), glow(0x3ab8ff), 0, 0, z); return g; }
  if (k === 'dragon') { K.add(new T.CylinderGeometry(.11, .08, .7, 12), blk, 0, 0, .15, Math.PI / 2); K.add(new T.CylinderGeometry(.06, .11, .12, 12), glow(0xff5a1a), 0, 0, .55, Math.PI / 2); return g; }
  if (k === 'laser') { K.add(new T.BoxGeometry(.08, .1, .7), blk, 0, 0, .2); K.add(new T.CylinderGeometry(.025, .025, .5, 8), glow(0xffe060), 0, .07, .25, Math.PI / 2); return g; }
  if (k === 'sword') { K.add(new T.BoxGeometry(.04, .09, 1.1), glow(0xffd040), 0, 0, .55); K.add(new T.BoxGeometry(.2, .05, .05), blk, 0, 0, 0); return g; }
  if (k === 'pistol') { K.add(new T.BoxGeometry(.06, .1, .22), blk, 0, 0, .04); K.add(new T.BoxGeometry(.05, .12, .06), blk, 0, -.1, -.03); }
  else if (k === 'shotgun') { K.add(new T.BoxGeometry(.07, .08, .7), blk, 0, 0, .2); K.bx(.06, .14, .22, 0x4a2a14, 0, -.15, -.18); }
  else if (k === 'ak') { K.add(new T.BoxGeometry(.07, .1, .62), blk, 0, 0, .18); K.bx(.06, .2, .07, 0x4a2a14, 0, -.25, .14); K.bx(.06, .12, .24, 0x4a2a14, 0, -.1, -.2); }
  else if (k === 'sniper') { K.add(new T.BoxGeometry(.06, .08, .95), zdM('gung', { color: 0x2a3424, roughness: .6, metalness: .3 }), 0, 0, .3); K.add(new T.CylinderGeometry(.035, .035, .25, 8), blk, 0, .08, .12, Math.PI / 2); }
  else { K.add(new T.CylinderGeometry(.09, .09, .65, 10), zdM('gunr', { color: 0x8a1010, roughness: .5 }), 0, 0, .1, Math.PI / 2); K.add(new T.CylinderGeometry(.1, .1, .06, 10), 0xc9a24a, 0, 0, .43, Math.PI / 2); }
  return g;
}
function zdPlayerObj(id) {
  const T = ZD.T, g = new T.Group(), body = new T.Group(), p = S.players.find(q => q.id === id); g.add(body);
  let ch = null;
  if (ZD.kitOk) { try { ch = ZD.KIT.survivor('abu'); ch.root.scale.setScalar(1.25); body.add(ch.root); } catch { ch = null; } }
  else if (ZD.charsOk) { try { ch = ZD.HC.makeChar(ZD.HC.cleanLook((p && p.lk) || ZD.HC.DEFAULT_LOOK)); ch.root.rotation.y = 0; ch.root.scale.setScalar(1.2); body.add(ch.root); } catch { ch = null; } }
  if (!ch) { const K = zdKit(body); K.bx(.5, .8, .3, 0xd8d0c0, 0, .7); K.sp(.2, 0xb08060, 0, 1.7, 0); }
  const gun = new T.Group(); gun.position.set(-.2, 1.36, .42); gun.scale.setScalar(1.3); body.add(gun);
  const ring = new T.Mesh(new T.RingGeometry(.55, .64, 28), new T.MeshBasicMaterial({ color: id === S.me ? 0xffc928 : 0x7fd6ff, transparent: true, opacity: .5, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
  const tag = zdTag(p ? p.name : '؟', id === S.me); tag.position.y = 2.7; g.add(tag);
  const shield = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x6ab8ff, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })); shield.scale.set(3, 3, 1); shield.position.y = 1.1; shield.visible = false; g.add(shield);
  const hp = new T.Sprite(new T.SpriteMaterial({ color: 0x1fa35c, depthTest: false })); hp.center.set(0, .5); hp.scale.set(.9, .07, 1); hp.position.set(-.45, 2.5, 0); hp.renderOrder = 8; g.add(hp);
  return { g, body, ch, gun, gk: '', hp, ring, tag, shield, kch: ZD.kitOk ? 'abu' : '' };
}
function zdZomify(e, id, on) { // لاعب يصير زومبي (أو يرجع)
  const T = ZD.T, HC = ZD.HC; e.zomB = on; e.chr = ''; if (e.ch) e.body.remove(e.ch.root);
  if (ZD.kitOk) { const h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0); e.ch = on ? ZD.KIT.zombiePlayer(h) : ZD.KIT.survivor(e.char || 'abu'); e.kch = on ? '' : e.char || 'abu'; e.ch.root.scale.setScalar(1.3); e.body.add(e.ch.root); if (on && !e.zeye) { e.zeye = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x7aff3a, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); e.zeye.scale.set(.55, .55, 1); e.zeye.position.set(0, 1.55, .3); e.body.add(e.zeye); } if (e.zeye) e.zeye.visible = on; }
  else if (on && ZD.charsOk) { const h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0); e.ch = HC.makeChar(HC.cleanLook(Object.assign({}, HC.DEFAULT_LOOK, { mf: 3, ms: h % 4, me: 1, mt: h % 3 === 0 ? 1 : 0 })), true); e.ch.root.rotation.y = 0; e.ch.root.scale.setScalar(1.25); e.body.add(e.ch.root);
    if (!e.zeye) { e.zeye = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0x7aff3a, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); e.zeye.scale.set(.6, .6, 1); e.zeye.position.set(0, 2.05, .3); e.body.add(e.zeye); } e.zeye.visible = true; }
  else if (ZD.charsOk) { const p = S.players.find(q => q.id === id); e.ch = HC.makeChar(HC.cleanLook((p && p.lk) || HC.DEFAULT_LOOK)); e.ch.root.rotation.y = 0; e.ch.root.scale.setScalar(1.2); e.body.add(e.ch.root); if (e.zeye) e.zeye.visible = false; }
  e.gun.visible = !on; e.ring.material.color.setHex(on ? 0x7aff3a : id === S.me ? 0xffc928 : 0x7fd6ff);
}
// مسك السلاح: بعد الحركة نوجّه الذراعين للسلاح (اليمين على المقبض واليسار قدام لو السلاح طويل)
function zdRot(bone, q) { // تدوير عظمة بزاوية بالعالم
  const pq = ZD._q2 || (ZD._q2 = new ZD.T.Quaternion()); bone.parent.getWorldQuaternion(pq); const inv = pq.clone().invert(); bone.quaternion.premultiply(inv.multiply(q).multiply(pq)); bone.updateMatrixWorld(true);
}
function zdArmTo(B, up, mid, lo, tgt) { // IK بعظمتين: نثني الكوع عشان المسافة، وبعدين نوجّه الكتف
  const T = ZD.T, U = B[up], E = B[mid], H = B[lo]; if (!U || !E || !H) return;
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); U.getWorldPosition(a); E.getWorldPosition(b); H.getWorldPosition(c);
  const l1 = a.distanceTo(b), l2 = b.distanceTo(c), d = Math.max(.05, Math.min(l1 + l2 - .01, a.distanceTo(tgt)));
  const ba = a.clone().sub(b).normalize(), bc = c.clone().sub(b).normalize(), cur = Math.acos(Math.max(-1, Math.min(1, ba.dot(bc)))), want = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  let ax = bc.clone().cross(ba); if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0); ax.normalize(); zdRot(E, new T.Quaternion().setFromAxisAngle(ax, cur - want));
  H.getWorldPosition(c); const q = new T.Quaternion().setFromUnitVectors(c.sub(a).normalize(), tgt.clone().sub(a).normalize()); zdRot(U, q);
}
function zdHoldGun(e) {
  const B = e.ch.bones; if (!B || !B.upperarm_r) return; const T = ZD.T;
  e.body.updateMatrixWorld(true); const grip = new T.Vector3(-.17, 1.32, .36), fore = new T.Vector3(-.12, 1.4, .74), long = !['pistol', 'gold', 'sword', 'saw'].includes(e.gk ? e.gk.replace(/(std|desert|camo|blood|neon|gold|void|tarteeb|crown|sand|frost|toxic|ember|ocean|rose)$/, '') : 'pistol');
  zdArmTo(B, 'upperarm_r', 'lowerarm_r', 'hand_r', e.body.localToWorld(grip.clone()));
  zdArmTo(B, 'upperarm_l', 'lowerarm_l', 'hand_l', e.body.localToWorld(long ? fore.clone() : grip.clone().add(new T.Vector3(.1, -.02, .02))));
}
// سلاح الحزمة باليد (المسدس والشوزن والرشاش والقناصة والمنشار)، والباقي (الريلغن والليزر...) نركّبه عند اليد
const ZMELEE = { axe: 'Slash', bat: 'Slash', spear: 'Stab' };
const ZKW = { axe: 'Axe', bat: 'WoodenBat_Barbed', spear: 'Spear', pistol: 'Pistol', gold: 'Pistol', shotgun: 'Shotgun', ak: 'Rifle', sniper: 'Rifle', mg: 'SMG', saw: 'WoodenBat_Saw', knife: 'Knife' };
function zdKitGun(e) {
  const base = String(e.w || 'pistol'), sk = e.gk ? e.gk.slice(base.length) : '', want = e.zomB || e.st ? null : ZKW[base] || null;
  const SK = sk && window.ZMETA && ZMETA.SKINS[sk], tint = base === 'gold' ? [0xffd040, [0x6a4a00, .6]] : SK ? [SK.col, SK.emi ? [SK.col, .6] : null] : null;
  e.kw = want; e.ch.weapon(want, tint);
  if (!want && e.ch.bones.hand_r && !e.zomB) { const v = ZD._v4 || (ZD._v4 = new ZD.T.Vector3()); e.ch.bones.hand_r.getWorldPosition(v); e.body.worldToLocal(v); e.gun.position.set(v.x, v.y, v.z + .1); }
}
// الكلاب المساعدة (اشتريتها من البقالة)
function zdDogs(list, dt) {
  const T = ZD.T, seen = new Set(); ZD.dogs = ZD.dogs || {};
  for (const [id, x, z, yaw, a] of list || []) { seen.add(id); let d = ZD.dogs[id];
    if (!d) { const g = new T.Group(); let ch = null; if (ZD.kitOk) { ch = ZD.KIT.dog(); ch.root.scale.setScalar(.95); g.add(ch.root); } else { const K = zdKit(g); K.bx(.3, .3, .8, 0x6a4a2a, 0, .45, 0); K.bx(.25, .25, .3, 0x6a4a2a, 0, .65, .45); }
      const tag = zdTag('كلب ' + zdName(id), false); tag.scale.multiplyScalar(.7); tag.position.y = 1.5; g.add(tag); ZD.scene.add(g); d = ZD.dogs[id] = { g, ch, x, z, tx: x, tz: z, yaw, tyaw: yaw, a }; }
    d.tx = x; d.tz = z; d.tyaw = yaw; d.a = a; }
  for (const id in ZD.dogs) if (!seen.has(id)) { ZD.scene.remove(ZD.dogs[id].g); delete ZD.dogs[id]; }
}
function zdDogsTick(dt) {
  if (!ZD.dogs) return; const k = 1 - Math.exp(-dt * 12);
  for (const d of Object.values(ZD.dogs)) { d.x += (d.tx - d.x) * k; d.z += (d.tz - d.z) * k; let da = d.tyaw - d.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); d.yaw += da * k; d.g.position.set(d.x, 0, d.z); d.g.rotation.y = d.yaw;
    if (d.ch) { if (d.a === 2) { const ac = d.ch.play('Attack', .1, 1.5); if (ac && !ac.isRunning()) ac.reset().play(); } else d.ch.play(d.a === 1 ? 'Run' : 'Idle', .2, 1); d.ch.update(dt); } }
}
// إكسسوارات كل شخصية (شماغ، غترة، كاب، خوذة، طرحة...) تمشي مع راس اللاعب
const ZACC = { abu: 'shemagh', sultan: 'ghutra', noura: 'veil', muhannad: 'cap', saleh: 'helmet', umsalem: 'veil', captain: 'beret', ghost: 'hood', tarteeb: 'crown' };
function zdAccBuild(kind) {
  const T = ZD.T, g = new T.Group(), K = zdKit(g), red = zdM('shemR', { map: zdTex(zdCv(64, 64, (x) => { x.fillStyle = '#f2eee6'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#c0141c'; x.lineWidth = 4; for (let i = -64; i < 128; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } })), roughness: 1 });
  const cloth = c => zdM('acc' + c, { color: c, roughness: .95 }), agal = () => { const r = K.add(new T.TorusGeometry(.13, .022, 6, 18), cloth(0x0a0a0a), 0, .12, 0, Math.PI / 2); r.scale.set(1, 1, 1); };
  if (kind === 'shemagh' || kind === 'ghutra') { const m = kind === 'shemagh' ? red : cloth(0xf4f2ec); K.add(new T.SphereGeometry(.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.9), m, 0, .02, -.005); const back = K.add(new T.ConeGeometry(.16, .4, 12, 1, true), m, 0, -.14, -.12); back.scale.set(.9, 1, .55); agal(); }
  else if (kind === 'veil') { K.add(new T.SphereGeometry(.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.7), cloth(0x141218), 0, 0, -.01); const b2 = K.add(new T.ConeGeometry(.22, .5, 12, 1, true), cloth(0x141218), 0, -.2, -.05); b2.scale.set(1, 1, .75); }
  else if (kind === 'cap') { K.add(new T.SphereGeometry(.145, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), cloth(0x1a3a6a), 0, .04, 0); K.add(new T.BoxGeometry(.2, .02, .14), cloth(0x1a3a6a), 0, .06, .14); }
  else if (kind === 'helmet') { K.add(new T.SphereGeometry(.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), zdM('helm', { color: 0x3a4a2a, roughness: .7, metalness: .2 }), 0, .03, 0); K.add(new T.BoxGeometry(.2, .05, .02), cloth(0x111111), 0, .05, .15); }
  else if (kind === 'beret') { const b3 = K.add(new T.CylinderGeometry(.16, .15, .06, 14), cloth(0x6a1418), .02, .12, 0, 0, 0, -.18); b3.scale.set(1, 1, 1.05); K.add(new T.BoxGeometry(.04, .04, .01), zdM('badge', { color: 0xd4a53a, metalness: .9, roughness: .3 }), -.06, .12, .15); }
  else if (kind === 'hood') { const h2 = K.add(new T.SphereGeometry(.19, 12, 10, 0, Math.PI * 2, 0, Math.PI / 1.5), cloth(0x16161c), 0, 0, -.03); h2.scale.set(1, 1.1, 1.05); }
  else if (kind === 'crown') { K.add(new T.TorusGeometry(.12, .02, 6, 18), zdM('crown', { color: 0xffc928, emissive: 0x6a4a00, metalness: .9, roughness: .25 }), 0, .14, 0, Math.PI / 2); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; K.add(new T.ConeGeometry(.025, .07, 5), zdM('crown', {}), Math.sin(a) * .12, .19, Math.cos(a) * .12); } }
  // صدرية تكتيكية للكل
  const vest = new T.Group(), VK = zdKit(vest); VK.add(new T.BoxGeometry(.4, .34, .26), zdM('vest', { color: 0x2a2e26, roughness: .9 }), 0, 0, 0); for (const x of [-.1, 0, .1]) VK.add(new T.BoxGeometry(.08, .1, .05), zdM('vestp', { color: 0x3a3e32, roughness: 1 }), x, -.06, .15);
  return { head: g, vest };
}
function zdAccTick(e) {
  const ch = window.ZMETA && e.char, kind = e.zomB ? '' : ZACC[ch] || '';
  if (e.accK !== kind) { if (e.acc) { e.body.remove(e.acc.head); e.body.remove(e.acc.vest); } e.acc = null; e.accK = kind; if (kind && e.ch) { e.acc = zdAccBuild(kind); e.body.add(e.acc.head, e.acc.vest); if (e.ch.kit) { e.acc.head.scale.setScalar(2.05); e.acc.vest.scale.setScalar(.8); } } }
  if (!e.acc || !e.ch || !e.ch.bones) return; const B = e.ch.bones, v = ZD._v3 || (ZD._v3 = new ZD.T.Vector3());
  e.acc.head.visible = e.acc.vest.visible = e.body.visible && e.st !== 2;
  if (B.Head) { B.Head.getWorldPosition(v); e.body.worldToLocal(v); e.acc.head.position.copy(v).add(e.ch.kit ? ZD._hoffK || (ZD._hoffK = new ZD.T.Vector3(0, .36, .02)) : ZD._hoff || (ZD._hoff = new ZD.T.Vector3(0, .1, .01))); e.acc.head.rotation.x = e.st === 1 ? -1.35 : 0; }
  if (B.spine_03) { B.spine_03.getWorldPosition(v); e.body.worldToLocal(v); e.acc.vest.position.copy(v).add(ZD._voff || (ZD._voff = new ZD.T.Vector3(0, .02, .03))); e.acc.vest.rotation.x = e.st === 1 ? -1.35 : 0; }
}
function zdTag(text, me) {
  const T = ZD.T, c = zdCv(256, 64, (x) => { x.font = '700 28px Tajawal, sans-serif'; const w = Math.min(250, x.measureText(text).width + 24); x.fillStyle = 'rgba(10,6,6,.75)'; x.beginPath(); x.roundRect((256 - w) / 2, 10, w, 42, 10); x.fill(); x.fillStyle = me ? '#ffc928' : '#d8d0c0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 32); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(1.3, .33, 1); s.renderOrder = 9; return s;
}

// ================= المؤثرات =================
function zdParts(n, size, blending, soft) {
  const T = ZD.T, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const p = new T.Points(g, new T.PointsMaterial({ size, vertexColors: true, transparent: true, depthWrite: false, blending, map: soft ? ZD.X.soft : null, opacity: soft ? .55 : 1 })); p.frustumCulled = false; ZD.scene.add(p);
  return { p, v: new Float32Array(n * 5), i: 0, n };
}
function zdEmit(S2, x, y, z, n, cols, sp, up, life = 1, grav = 9, drag = 0) { const P = S2.p.geometry.attributes.position.array, C = S2.p.geometry.attributes.color.array, c = new ZD.T.Color(); for (let i = 0; i < n; i++) { const k = S2.i++ % S2.n; P[k * 3] = x + zdRnd(-.1, .1); P[k * 3 + 1] = y; P[k * 3 + 2] = z + zdRnd(-.1, .1); const a = Math.random() * 6.28, s = Math.random() * sp; S2.v[k * 5] = Math.cos(a) * s; S2.v[k * 5 + 1] = up * zdRnd(.3, 1); S2.v[k * 5 + 2] = Math.sin(a) * s; S2.v[k * 5 + 3] = life * zdRnd(.6, 1.3); S2.v[k * 5 + 4] = grav; c.setHex(cols[i % cols.length]); C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b; } void drag; }
function zdPartsTick(S2, dt) { const P = S2.p.geometry.attributes.position.array; for (let k = 0; k < S2.n; k++) { if (S2.v[k * 5 + 3] <= 0) { if (P[k * 3 + 1] > -50) P[k * 3 + 1] = -99; continue; } S2.v[k * 5 + 3] -= dt; S2.v[k * 5 + 1] -= S2.v[k * 5 + 4] * dt; P[k * 3] += S2.v[k * 5] * dt; P[k * 3 + 1] = Math.max(.03, P[k * 3 + 1] + S2.v[k * 5 + 1] * dt); P[k * 3 + 2] += S2.v[k * 5 + 2] * dt; if (P[k * 3 + 1] <= .03) { S2.v[k * 5] *= .8; S2.v[k * 5 + 2] *= .8; } } S2.p.geometry.attributes.position.needsUpdate = true; S2.p.geometry.attributes.color.needsUpdate = true; }
function zdFxPools() {
  const T = ZD.T;
  ZD.tr = []; for (let i = 0; i < 48; i++) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(6), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, blending: T.AdditiveBlending })); l.frustumCulled = false; ZD.scene.add(l); ZD.tr.push({ l, t: 0 }); }
  ZD.bl = []; for (let i = 0; i < 70; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshLambertMaterial({ map: ZD.X.blood, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .045 + i * .0004; ZD.scene.add(m); ZD.bl.push({ m, t: 0 }); } ZD.bi = 0;
  ZD.sp = zdParts(500, .18, T.AdditiveBlending); ZD.gore = zdParts(400, .14, T.NormalBlending); ZD.smoke = zdParts(260, 2.2, T.NormalBlending, true); ZD.ash = zdParts(300, .06, T.NormalBlending);
  ZD.flash = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0xffc070, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); ZD.flash.scale.set(0, 0, 0); ZD.scene.add(ZD.flash);
  ZD.projM = []; ZD.dropM = {};
}
function zdTracer(x0, z0, x1, z1, col) { const p = ZD.tr.find(x => x.t <= 0) || ZD.tr[0]; const a = p.l.geometry.attributes.position.array; a[0] = x0; a[1] = 1.3; a[2] = z0; a[3] = x1; a[4] = 1.1; a[5] = z1; p.l.geometry.attributes.position.needsUpdate = true; p.l.material.color.setHex(col || 0xffe08a); p.t = .07; }
function zdDecal(x, z, s = 1, scorch) { const b = ZD.bl[ZD.bi++ % ZD.bl.length]; b.m.material.map = scorch ? ZD.X.scorch : ZD.X.blood; b.m.position.x = x + zdRnd(-.3, .3); b.m.position.z = z + zdRnd(-.3, .3); b.m.rotation.z = Math.random() * 6; b.m.scale.setScalar(s * zdRnd(.7, 1.3)); b.t = 30; }
function zdBloodHit(x, z, n = 10) { zdEmit(ZD.gore, x, 1.2, z, n, [0x6a0606, 0x8a0a0a, 0x3a0202], 3, 3, .9, 12); }
function zdCrate(x, z) { const T = ZD.T, g = new T.Group(), K = zdKit(g); K.bx(1.1, .8, 1.1, 0x3a4a2a, 0, 0, 0); K.bx(1.14, .1, 1.14, 0x2a3420, 0, .35, 0); K.bx(.1, .82, 1.14, 0x2a3420, 0, 0, 0); const para = K.add(new T.SphereGeometry(1.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), zdM('chute', { color: 0xd8c8a0, side: T.DoubleSide }), 0, 3.2, 0); g.userData.para = para; g.position.set(x, 24, z); ZD.scene.add(g); return g; }

// ================= الشبكة =================
function net_zombie(m) {
  if (!ZD.scene) return;
  const now = performance.now();
  if (m.k === 's') {
    const seen = new Set();
    ZD.car = m.car || null;
    for (const [id, x, z, a, hp, st, w, f, ch, fl, skn, ttl] of m.p) {
      if (ZD.ents[id]) ZD.ents[id].char = ch;
      seen.add(id); const e = ZD.ents[id] || (ZD.ents[id] = Object.assign(zdPlayerObj(id), { x, z, tx: x, tz: z, aim: a, ta: a }));
      if (!e.g.parent) ZD.scene.add(e.g);
      e.tx = x; e.tz = z; e.ta = a; e.hpp = hp; e.st = st; e.w = w; e.f = f; e.fl = fl || 0;
      if (ch && e.chr !== ch && window.ZMETA && ZMETA.CHARS[ch]) { e.chr = ch; e.g.remove(e.tag); e.tag = zdTag(e.zomB ? zdName(id) + ' · زومبي' : zdName(id) + (e.ttl ? ' «' + e.ttl + '»' : ' · ' + ZMETA.CHARS[ch].n), id === S.me); e.tag.position.y = 2.7; e.g.add(e.tag); }
      if (id === S.me && (!ZD.placed || st || (fl & 16))) { ZD.me.x = x; ZD.me.z = z; ZD.placed = true; }
      if (!!(fl & 8) !== !!e.zomB) zdZomify(e, id, !!(fl & 8));
      if (e.ttl !== (ttl || '')) { e.ttl = ttl || ''; e.chr = ''; }
      const sk = skn || ''; if (!e.zomB && e.gk !== w + sk) { e.gk = w + sk; e.gun.clear(); e.gun.add(zdGun(w, sk)); }
    }
    for (const id in ZD.ents) if (!seen.has(id)) { ZD.scene.remove(ZD.ents[id].g); delete ZD.ents[id]; }
    const zs = new Set();
    for (const [id, x, z, yaw, k, hp] of m.z) { zs.add(id); let o = ZD.zs[id]; if (!o) { o = ZD.zs[id] = { id, x, z, tx: x, tz: z, yaw, tyaw: yaw, k, hp, ph: Math.random() * 6, hash: (id * 2654435761) >>> 0, flash: 0 }; if (Math.random() < .3) zdGrowl(x, z, .5); } o.tx = x; o.tz = z; o.tyaw = yaw; o.hp = hp; }
    for (const id in ZD.zs) if (!zs.has(+id)) { const o = ZD.zs[id]; if (o.slot) { o.slot.g.visible = false; o.slot.zid = null; } delete ZD.zs[id]; }
    const ds = new Set();
    for (const [id, k, x, z] of m.d) { ds.add(id); if (!ZD.dropM[id]) { const g = k === 'crate' ? (ZD.crateM && Math.hypot(ZD.crateM.position.x - x, ZD.crateM.position.z - z) < .5 ? ZD.crateM : zdCrate(x, z)) : zdDropObj(k); if (k !== 'crate') { g.position.set(x, 0, z); ZD.scene.add(g); } g.userData.k = k; ZD.dropM[id] = g; } }
    for (const id in ZD.dropM) if (!ds.has(+id)) { const g = ZD.dropM[id]; ZD.scene.remove(g); if (g === ZD.crateM) ZD.crateM = null; delete ZD.dropM[id]; }
    const ts = new Set(); ZD.trapM = ZD.trapM || {};
    zdDogs(m.dg, 0);
    for (const [id, k, x, z] of m.tp || []) { ts.add(id); if (!ZD.trapM[id]) { const g = zdTrapObj(k); g.position.set(x, 0, z); ZD.scene.add(g); ZD.trapM[id] = g; } }
    for (const id in ZD.trapM) if (!ts.has(+id)) { ZD.scene.remove(ZD.trapM[id]); delete ZD.trapM[id]; }
    ZD.burn = m.bn || [];
    while (ZD.projM.length < m.pr.length) { const s = new ZD.T.Mesh(new ZD.T.SphereGeometry(.15, 8, 6), new ZD.T.MeshBasicMaterial({ color: 0xff6a2a })); ZD.scene.add(s); ZD.projM.push(s); }
    ZD.projM.forEach((s, i) => { s.visible = i < m.pr.length; if (s.visible) { s.position.set(m.pr[i][0], 1.2, m.pr[i][1]); zdEmit(ZD.sp, m.pr[i][0], 1.2, m.pr[i][1], 3, [0xffc928, 0xff5a2a], .6, .5, .4, 1); } });
  } else if (m.k === 'snap') { ZD.me.x = m.x; ZD.me.z = m.z; }
  else if (m.k === 'ev') zdEvent(m, now);
}
function zdEvent(m, now) {
  const e = m.e, T = ZD.T;
  if (e === 'knife') { const P = ZD.ents[m.id]; zdPlay('knife_' + (Math.random() * 4 | 0), P ? P.x : null, P ? P.z : null, .9); if (m.hit) zdPlay('gore_' + (Math.random() * 4 | 0), P ? P.x : null, P ? P.z : null, .8); if (P) { P.slash = now; const fx = P.x + Math.sin(m.a) * 1.1, fz = P.z + Math.cos(m.a) * 1.1; zdEmit(ZD.sp, fx, 1.1, fz, 6, [0xe8e8f0], 2, 1, .15, 0); if (m.hit) zdBloodHit(fx, fz, 14); } return; }
  if (e === 'wev') { const T2 = { blackout: ['انقطعت الكهرباء', 'الحارة كلها ظلام بهالموجة'], bloodrain: ['مطر دم', 'الزومبي أقوى بهالموجة'], rush: ['هجمة', 'كل الزومبي سريعين بهالموجة'] }[m.k]; if (T2) { zdBanner(T2[0], T2[1], true); zdSay(T2[0]); zdPlay('sting_' + (Math.random() * 4 | 0), null, null, .7); } return; }
  if (e === 'goldz') { if (m.spawn) { zdPop('زومبي ذهبي بالحارة! صيده قبل لا يهرب', 'good'); zdSay('زومبي ذهبي'); zdPlay('rise_0', null, null, .6, 1.6); } else { zdBanner('صدت الذهبي!', m.by === S.me ? 'لك صندوق ذهبي بنهاية الجولة' : esc(zdName(m.by)) + ' صاده'); } return; }
  if (e === 'goldgone') { zdPop('الزومبي الذهبي هرب', 'bad'); return; }
  if (e === 'rp') { if (m.id === S.me) zdPop('ترقية: ' + ({ vamp: 'مصّاص', rico: 'اختراق', rate: 'رمي أسرع', dmg: 'ضرر أكثر', spd: 'أسرع', hp: 'صحة أكثر', crit: 'ضربة قاضية', blast: 'قتلات تنفجر', thorn: 'شوك', nade: 'قنابل', cash: 'ريالات', armor: 'درع' })[m.k] + ' ' + m.lv, 'good'); return; }
  if (e === 'air') { zdSay('غارة جوية!'); zdAirFx(m.x, m.z, m.a); return; }
  if (e === 'tod') { zdBanner(m.night ? 'نزل الليل' : 'طلع الغروب', m.night ? 'الزومبي بالليل أسرع وعضّتهم أقوى' : 'الزومبي رجعوا لطبيعتهم'); zdSay(m.night ? 'نزل الليل، انتبهوا' : ''); return; }
  if (e === 'wallhit') { if (Math.random() < .4) zdPlay('metal_' + (Math.random() * 2 | 0), m.x, m.z, .5); zdEmit(ZD.sp, m.x, .9, m.z, 3, [0x8a6a40], 1.5, 1.5, .4, 9); return; }
  if (e === 'wallbreak') { zdSyn('boom', m.x, m.z, .3); zdEmit(ZD.sp, m.x, .8, m.z, 18, [0x8a6a40, 0x5a4028], 3, 3, .9, 10); zdPop('انكسر حاجز!', 'bad'); return; }
  if (e === 'shot' && ZMELEE[m.w]) { // ضرب قريب: صوت وحركة ضرب ودم، بدون رصاص
    const P = ZD.ents[m.id]; zdPlay('knife_' + (Math.random() * 4 | 0), P ? P.x : m.x, P ? P.z : m.z, m.id === S.me ? .9 : .5, .8);
    if (P && P.ch && P.ch.kit) { P.atkT = now + 380; const ac = P.ch.play(ZMELEE[m.w], .05, 1.7); if (ac) ac.reset().play(); }
    for (const [x, z, hit] of m.a) if (hit) { zdBloodHit(x, z, 14); if (Math.random() < .5) zdPlay('gore_' + (Math.random() * 4 | 0), x, z, .6); const zz = Object.values(ZD.zs).find(o => Math.hypot(o.x - x, o.z - z) < 1.2); if (zz) { zz.flash = now + 60; zz.hitT = now + 220; } }
    if (m.id === S.me) ZD.shake = Math.max(ZD.shake || 0, .08);
  } else if (e === 'shot') {
    const P = ZD.ents[m.id], mine = m.id === S.me; zdSyn(m.w, P ? P.x : m.x, P ? P.z : m.z, mine ? .85 : .5);
    if (P) { P.kick = now; const fx = P.x + Math.sin(P.aim) * .9, fz = P.z + Math.cos(P.aim) * .9; ZD.flash.position.set(fx, 1.45, fz); ZD.flash.scale.setScalar(m.w === 'shotgun' ? 1.6 : 1.1); ZD.flashT = .05; ZD.flashL.position.set(fx, 1.6, fz); ZD.flashL.intensity = m.w === 'shotgun' || m.w === 'sniper' ? 60 : 40; zdEmit(ZD.sp, fx, 1.4, fz, 3, [0xffd080], 1.2, 1, .12, 0); if (mine) ZD.shake = Math.max(ZD.shake || 0, m.w === 'shotgun' || m.w === 'sniper' ? .22 : m.w === 'fire' ? .16 : .06); }
    for (const [x, z, hit] of m.a) { zdTracer(m.x, m.z, x, z, m.w === 'sniper' ? 0xbfe8ff : 0xffd070); if (hit) { zdBloodHit(x, z, m.w === 'sniper' ? 18 : 8); if (Math.random() < .5) zdDecal(x, z, .5); const zz = Object.values(ZD.zs).find(o => Math.hypot(o.x - x, o.z - z) < 1); if (zz) { zz.flash = now + 60; zz.hitT = now + 220; } if (Math.random() < .35) zdPlay('gore_' + (Math.random() * 4 | 0), x, z, .55); if (Math.random() < .25) zdPlay('hit_' + (Math.random() * 5 | 0), x, z, .35); } else zdEmit(ZD.sp, x, 1.1, z, 4, [0xffe0a0, 0xaaaaaa], 2, 2, .3, 9); }
  }
  else if (e === 'die') { if (['k', 'g', 's', 'm'].includes(m.zk)) { ZD.slowUntil = now + 700; ZD.shake = Math.max(ZD.shake || 0, .9); zdSay('طاح!'); }
    const o = ZD.zs[m.z]; if (o) { delete ZD.zs[m.z]; o.dead = true; o.dieT = 0; o.fall = .01; if (o.slot) o.slot.dying = true; ZD.dying.push(o); } zdBloodHit(m.x, m.z2, m.zk === 'k' ? 60 : 24); zdDecal(m.x, m.z2, m.zk === 'k' ? 3 : 1.4); if (Math.random() < .5) zdGrowl(m.x, m.z2, .6); if (m.by === S.me) zdCombo(now, m.zk); }
  else if (e === 'boom') { { const dd = Math.hypot((m.x || 0) - ZD.me.x, (m.z || 0) - ZD.me.z); if (dd < 9) ZD.shake = Math.max(ZD.shake || 0, .7 * (1 - dd / 9)); } const fw = m.kind === 'fire', gas = m.kind === 'gas'; zdSyn(fw ? 'fireworks' : gas ? 'gas' : 'boom', m.x, m.z, 1);
    zdEmit(ZD.sp, m.x, 1, m.z, fw ? 140 : 70, fw ? [0xff3a5a, 0xffc928, 0x3ad1ff, 0x7aff5a, 0xff7ad8, 0xffffff] : gas ? [0x9ae05a, 0x5a8a2a] : [0xffc060, 0xff6a20, 0xffffff], fw ? 9 : 7, fw ? 9 : 6, fw ? 1.5 : .9, 6);
    zdEmit(ZD.smoke, m.x, 1, m.z, 18, gas ? [0x3a5a2a] : [0x2a2624, 0x3a3430], 2.2, 1.5, 3.5, -.6); zdDecal(m.x, m.z, gas ? 2.5 : 3, !gas);
    ZD.boomL.position.set(m.x, 2.5, m.z); ZD.boomL.color.setHex(fw ? 0xff6ad8 : gas ? 0x9aff5a : 0xffa040); ZD.boomL.intensity = 160;
    const d = Math.hypot(m.x - ZD.me.x, m.z - ZD.me.z); ZD.shake = Math.max(ZD.shake || 0, Math.max(0, .7 - d * .04)); ZD.flashP = Math.max(ZD.flashP || 0, Math.max(0, .35 - d * .025)); }
  else if (e === 'bite') { const o = ZD.zs[m.z]; if (o) { o.atk = now + 600; zdGrowl(o.x, o.z, .55); } if (m.id === S.me) { ZD.hurt = now; ZD.shake = Math.max(ZD.shake || 0, .2); zdPlay('hit_' + (5 + Math.random() * 4 | 0), null, null, .5); } }
  else if (e === 'scream') { zdPlay('scream_' + (Math.random() * 5 | 0), m.x, m.z2, 1.2); zdRing(m.x, m.z2, 0xff2020, 9); ZD.shake = Math.max(ZD.shake || 0, .25); }
  else if (e === 'charge') { const o = ZD.zs[m.z]; if (o) { o.charge = now + 900; zdPlay('growl_' + (Math.random() * 7 | 0), o.x, o.z, 1.3, .6); } ZD.shake = Math.max(ZD.shake || 0, .3); }
  else if (e === 'nade') { const T2 = ZD.T, n = new T2.Mesh(new T2.SphereGeometry(.13, 8, 6), zdC(0x2a3a1a)); ZD.scene.add(n); ZD.nades.push({ m: n, t: 0, a: [m.x, m.z], b: [m.tx, m.tz] }); zdSyn('whoosh', m.x, m.z, .6); }
  else if (e === 'abil') { const P = ZD.ents[m.id], C = window.ZMETA && ZMETA.CHARS[m.c]; if (C) zdPop(`${m.id === S.me ? '' : zdName(m.id) + ': '}⚡ ${C.ab}`, 'good');
    if (m.c === 'abu' || m.c === 'noura') { zdRing(m.x, m.z, 0x3aff7a, m.c === 'noura' ? 8 : 6); zdEmit(ZD.sp, m.x, 1, m.z, 40, [0x3aff7a, 0xb0ffc0], 3, 3, 1, -1); zdSyn('up', m.x, m.z, .8); }
    else if (m.c === 'sultan') { zdRing(m.x, m.z, 0xff7a1a, 3); zdSyn('horn', m.x, m.z, .3); }
    else if (m.c === 'muhannad') { zdEmit(ZD.smoke, m.x, .5, m.z, 8, [0x8a7a6a], 1.2, .5, 1, 0); zdSyn('whoosh', m.x, m.z, 1); }
    else if (m.c === 'saleh') { zdRing(m.x, m.z, 0x6ab8ff, 3); zdSyn('fire', m.x, m.z, .5); }
    else if (m.c === 'umsalem') { const T2 = ZD.T, n = new T2.Mesh(new T2.CylinderGeometry(.25, .2, .3, 10), zdC(0x8a8a8a)); ZD.scene.add(n); ZD.nades.push({ m: n, t: 0, a: [m.x, m.z], b: [m.tx, m.tz] }); zdSyn('whoosh', m.x, m.z, .7); setTimeout(() => zdSyn('gas', m.tx, m.tz, .7), 900); }
    else if (m.c === 'captain') { zdPlay('rise_0', null, null, .7, 1.4); for (const [px, pz] of m.pts || []) zdRing(px, pz, 0xff2020, 3); }
    else if (m.c === 'ghost') { zdEmit(ZD.smoke, m.x, 1, m.z, 14, [0x3a3a5a], 1.5, 1, 1.5, -.3); zdPlay('laugh_1', m.x, m.z, .4, 1.2); } }
  else if (e === 'shove') { const P = ZD.ents[m.id]; if (P) { zdSyn('whoosh', P.x, P.z, .8); zdRing(P.x + Math.sin(P.aim) * 1, P.z + Math.cos(P.aim) * 1, 0xd8d0c0, 2.2); } if (m.n) zdPlay('hit_' + (Math.random() * 4 | 0), P ? P.x : null, P ? P.z : null, .6); }
  else if (e === 'crate') { ZD.crateM = zdCrate(m.x, m.z); ZD.crateFlare = [m.x, m.z, now + 60000]; zdPop('📦 نزل صندوق إمداد! دوّروا الدخان الأحمر', 'good'); zdPlay('rise_0', null, null, .6); }
  else if (e === 'wave' && (m.boss || m.mom)) { zdCine(m.boss ? m.bk || 'k' : 'm', m.w); zdSyn('horn'); zdPlay('js_' + (Math.random() * 3 | 0), null, null, 1); }
  else if (e === 'wave') { zdSay(m.w <= 10 ? 'الموجة ' + ZORD[m.w] : 'الموجة ' + m.w); zdSyn('horn'); zdPlay(m.boss ? 'js_' + (Math.random() * 3 | 0) : 'scream_' + (Math.random() * 5 | 0), null, null, m.boss ? 1 : .35, m.boss ? 1 : .7); zdBanner(`الموجة ${m.w}`, m.boss ? 'العمدة صحى…' : ['يسمعونكم…', 'لا تتفرقون', 'الحارة ما تنام', 'جايين من كل مكان'][m.w % 4], !!m.boss); }
  else if (e === 'clear') { zdBanner(`نجيتوا من الموجة ${m.w}`, 'عندكم 20 ثانية · البقالة مفتوحة'); zdPlay('drip', null, null, .5); }
  else if (e === 'down') { zdSyn('down'); if (m.id === S.me) ZD.hurt = now; else zdPop(`${zdName(m.id)} طاح! روح جنبه قوّمه`, 'bad'); }
  else if (e === 'up') { zdSyn('up'); zdPop(m.id === S.me ? `${zdName(m.by)} قوّمك` : `${zdName(m.by)} قوّم ${zdName(m.id)}`, 'good'); }
  else if (e === 'dead') { zdPop(m.id === S.me ? 'متّ… ترجع الموجة الجاية' : `${zdName(m.id)} مات`, 'bad'); zdPlay('laugh_1', null, null, .25, .7); }
  else if (e === 'buy') { if (m.id === S.me) { zdSyn('buy'); zdPop(m.it === 'upg' ? `طوّرت ${ZW[m.w] ? ZW[m.w][0] : ''} (مستوى ${m.lv})` : 'اشتريت ' + (ZW[m.it] ? ZW[m.it][0] : ({ ammo: 'ذخيرة', heal: 'علاج', armor: 'درع', nade: '3 قنابل', wire: 'سلك شائك · اضغط T تحطه', barrel: 'برميل · اضغط T تحطه', wall: 'حاجز خشب · اضغط T تحطه', air: 'غارة جوية · صوّب واضغط R' })[m.it]), 'good'); } }
  else if (e === 'raise') { for (const [x, z] of m.pts || []) { zdRing(x, z, 0x5aff8a, 1.6); zdEmit(ZD.smoke, x, .3, z, 6, [0x2a4a2a], 1, .6, 1.2, 0); } zdPlay('rise_0', null, null, .7); }
  else if (e === 'dark') { ZD.darkUntil = now + (m.ms || 6000); zdPlay('scream_' + (Math.random() * 5 | 0), null, null, 1); zdPop('الشيبة طفّى الأنوار!', 'bad'); ZD.shake = .5; }
  else if (e === 'turn') { const E2 = ZD.ents[m.id]; if (E2) zdEmit(ZD.gore, E2.x, 1, E2.z, 30, [0x6a0606, 0x4a6a1a], 3, 3, .8, 10); zdPlay('growl_' + (Math.random() * 7 | 0), null, null, .9); if (m.id === S.me) zdBanner('صرت زومبي!', 'كُل الناس قبل لا يطيحونك', true); else zdPop(zdName(m.id) + ' صار زومبي', 'bad'); }
  else if (e === 'claw') { const E2 = ZD.ents[m.id]; zdSyn('whoosh', E2 ? E2.x : 0, E2 ? E2.z : 0, .6); if (m.hit === S.me) { ZD.hurt = now; ZD.shake = .3; } if (m.hit && ZD.ents[m.hit]) { const H2 = ZD.ents[m.hit]; zdEmit(ZD.gore, H2.x, 1.2, H2.z, 10, [0x8a0808], 2, 2, .5, 9); } }
  else if (e === 'lunge') { zdSyn('whoosh', m.x, m.z, .8); zdGrowl(m.x, m.z, .8); }
  else if (e === 'pzdie') { zdEmit(ZD.gore, m.x, 1, m.z, 26, [0x6a0606, 0x3a0404], 3, 3, .9, 10); zdDecal(m.x, m.z, 1.3); if (m.id === S.me) zdPop('طاحوك! ترجع بعد 6 ثواني', 'bad'); }
  else if (e === 'pzup') { if (m.id === S.me) zdPop('رجعت! كُلهم', 'good'); }
  else if (e === 'drive') { zdSyn('horn'); if (m.id === S.me) zdBanner('انت السوّاق!', 'سوق للمخرج (النور الأخضر) بالأسهم أو الجويستك'); else zdPop(zdName(m.id) + ' يسوق الجيب', 'good'); }
  else if (e === 'splat') { zdEmit(ZD.gore, m.x, .6, m.z, 14, [0x6a0606], 3, 2, .6, 9); zdDecal(m.x, m.z, 1); }
  else if (e === 'trap') { zdSyn('click', m.x, m.z, .8); zdEmit(ZD.smoke, m.x, .3, m.z, 6, [0x5a5048], .8, .5, 1, 0); }
  else if (e === 'part') { zdSyn('pick'); zdPlay('rise_0', null, null, .5, 1.3); zdPop(`${zdName(m.id)} لقى قطعة ${m.n}/3` + (m.n >= 3 ? ' · روحوا الجيب!' : ''), 'good'); if (m.n >= 3) zdBanner('القطع كاملة', 'الجيب جنب البقالة · وقفوا جنبه لين يشتغل'); }
  else if (e === 'escape') { zdSyn('horn'); zdBanner('هربتوا!', 'الجيب طلع من الحارة'); }
  else if (e === 'objhit') { if (!ZD.objWarn || now - ZD.objWarn > 6000) { ZD.objWarn = now; zdPop('الزومبي يكسرون باب المسجد!', 'bad'); } { const mo = ZM().meta.obj; zdEmit(ZD.sp, mo[0], 1, mo[1] - .4, 8, [0xc0a080, 0x6a5a40], 2, 2, .5, 9); } }
  else if (e === 'objdown') { zdBanner('انكسر الباب', 'المسجد طاح…', true); ZD.shake = .8; }
  else if (e === 'birth') { zdRing(m.x, m.z2, 0x7aff3a, 3); zdEmit(ZD.gore, m.x, .8, m.z2, 30, [0x4a6a1a, 0x6a0606], 3, 3, .8, 10); zdDecal(m.x, m.z2, 1.6); zdGrowl(m.x, m.z2, .9); }
  else if (e === 'pick' && m.it === 'note') { zdNote(m.n, m.id); }
  else if (e === 'pick') { if (m.id === S.me) { zdSyn('pick'); zdPop({ tamr: 'تمر! +45 صحة', dallah: 'دلة قهوة! أسرع ☕', ammo: 'ذخيرة كاملة', crate: 'صندوق إمداد! ' + (m.w && ZW[m.w] ? ZW[m.w][0] + ' + ' : '') + 'درع وقنابل' }[m.it], 'good'); } if (m.it === 'crate') ZD.crateFlare = null; }
}
function zdCine(k, w) {
  ZD.cine = { k, until: performance.now() + 3000 }; zdPlay('sting_' + (Math.random() * 4 | 0), null, null, .9); zdSay(ZNM[k] + ' جاي!'); const c = document.getElementById('zdCine'); if (!c) return;
  c.querySelector('b').textContent = ZNM[k]; c.querySelector('small').textContent = k === 'g' ? `الموجة ${w} · يقوّم الموتى` : k === 's' ? `الموجة ${w} · إذا صرخ تنطفي الأنوار` : k === 'k' ? `الموجة ${w} · صحى من قبره` : `الموجة ${w} · كل شوي تولد زومبي`; c.className = 'zdcine on ' + (k === 'm' ? 'mom' : ''); clearTimeout(ZD.cineT); ZD.cineT = setTimeout(() => { c.className = 'zdcine'; }, 3000);
}
function zdNote(n, by) {
  const t = window.ZMETA && ZMETA.NOTES[n]; if (!t) return; zdPlay('drip', null, null, .5); const d = document.getElementById('zdNoteBox'); if (!d) return;
  d.innerHTML = `<small>${by === S.me ? 'لقيت ورقة' : esc(zdName(by)) + ' لقى ورقة'} · ${n + 1}/${ZMETA.NOTES.length}</small><p>${esc(t)}</p>`; d.hidden = false; clearTimeout(ZD.noteT); ZD.noteT = setTimeout(() => { d.hidden = true; }, 7000);
}
function zdAliDraw() {
  const p = document.getElementById('zdAli'), g = zdg(); if (!p || !g || !g.me) return; ZD.aliTo = ZD.aliTo && (g.sc || []).some(x => x[0] === ZD.aliTo) ? ZD.aliTo : S.me;
  const W = Object.keys(ZW).filter(w => w !== 'pistol' && w !== 'claw'), adm = (a, o) => send(Object.assign({ t: 'adm', a, to: ZD.aliTo }, o || {}));
  p.innerHTML = `<div class="zdalih"><b>لوحة علي</b><button type="button" data-x>✕</button></div>
    <label>اللاعب <select id="zdAliTo">${(g.sc || []).map(x => `<option value="${esc(x[0])}"${x[0] === ZD.aliTo ? ' selected' : ''}>${esc(x[0] === S.me ? 'انت' : zdName(x[0]))}${x[6] ? ' (زومبي)' : ''}</option>`).join('')}</select></label>
    <div class="zdalig"><button data-a="money" data-n="1000">+1000 ريال</button><button data-a="money" data-n="-1000">-1000 ريال</button><button data-a="nades" data-n="5">+5 قنابل</button><button data-a="nades" data-n="-99">شيل القنابل</button>
    <button data-a="heal">عالج / قوّم</button><button data-a="god">خلود (تشغيل/إطفاء)</button><button data-a="dog">أعطه كلب</button><button data-a="take">شيل سلاحه اللي بيده</button><button data-a="down" class="red">طيّحه</button></div>
    <label>أعطه سلاح <select id="zdAliW">${W.map(w => `<option value="${w}">${ZW[w][0]}</option>`).join('')}</select></label><button type="button" data-a="weap" class="wide">أعطه</button>
    <div class="zdalig"><button data-a="killall" data-all>اقتل كل الزومبي</button><button data-a="skip" data-all>خلّص الموجة</button><button data-a="boss" data-k="k" data-all>طلّع العمدة</button><button data-a="boss" data-k="g" data-all>طلّع الحارس</button><button data-a="boss" data-k="s" data-all>طلّع الشيبة</button></div>`;
  p.querySelector('[data-x]').onclick = () => { p.hidden = true; };
  p.querySelector('#zdAliTo').onchange = e => { ZD.aliTo = e.target.value; };
  p.querySelectorAll('[data-a]').forEach(b => b.onclick = e => { e.stopPropagation(); const a = b.dataset.a; adm(a, { n: +b.dataset.n || 0, w: a === 'weap' ? p.querySelector('#zdAliW').value : undefined, k: b.dataset.k }); zdPop('تم', 'good'); });
  p.addEventListener('mousedown', e => e.stopPropagation()); p.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
}
// المذيع: صوت عربي من المتصفح (لو فيه صوت عربي بالجهاز)
function zdSay(text) {
  if (!text || zdMuted() || ZD.silent || !window.speechSynthesis) return; try { const vs = speechSynthesis.getVoices(), v = vs.find(x => /^ar(-SA)?/i.test(x.lang) && /SA/i.test(x.lang)) || vs.find(x => /^ar/i.test(x.lang)); if (!v) return; const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .95; u.pitch = .7; u.volume = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
const ZORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
function zdKnife() { const g = zdg(); if (!g || !g.me || g.me.down || g.me.dead || g.me.zom) return; send({ t: 'knife', a: +ZD.aim.toFixed(3) }); }
function zdAirFx(x, z, a) { // طيارة تعدّي فوق النقطة وعلامة حمرا بالأرض
  const T = ZD.T, mk = new T.Mesh(new T.RingGeometry(3, 3.3, 40), new T.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false })); mk.rotation.x = -Math.PI / 2; mk.position.set(x, .08, z); ZD.scene.add(mk);
  const jet = new T.Group(), K = zdKit(jet); K.add(new T.ConeGeometry(.5, 4, 8), zdC(0x3a3e44), 0, 0, 0, Math.PI / 2); K.add(new T.BoxGeometry(5, .12, 1.4), zdC(0x2a2e34), 0, 0, -.3); K.add(new T.BoxGeometry(1.6, .1, .7), zdC(0x2a2e34), 0, .2, -1.6);
  jet.rotation.y = a; ZD.scene.add(jet); const t0 = performance.now(), dx = Math.sin(a), dz = Math.cos(a); zdSyn('gas', x, z, .4);
  const step = () => { const k = (performance.now() - t0) / 3200; if (k > 1) { ZD.scene.remove(jet); ZD.scene.remove(mk); return; } const d = (k - .5) * 80; jet.position.set(x + dx * d, 14, z + dz * d); mk.material.opacity = .8 * (1 - k) * (.6 + .4 * Math.sin(k * 40)); requestAnimationFrame(step); }; step();
}
function zdAir() { const g = zdg(); if (!g || !g.me || !(g.me.air > 0)) return zdPop('اشتر غارة من البقالة', ''); const d = 11, x = ZD.me.x + Math.sin(ZD.aim) * d, z = ZD.me.z + Math.cos(ZD.aim) * d; send({ t: 'air', x: +x.toFixed(1), z: +z.toFixed(1) }); }
function zdRPDraw(me) { // اختيار الترقية بالاستراحة
  const el = document.getElementById('zdRP'); if (!el) return; const o = me && me.offer; if (!o) { el.hidden = true; el.dataset.k = ''; return; } const key = o.map(x => x[0]).join() + (zdg().wave || 0); if (ZD.rpDone === key) { el.hidden = true; return; } if (el.dataset.k === key && !el.hidden) return; el.dataset.k = key; el.hidden = false;
  el.innerHTML = `<b>اختر ترقية</b><div>${o.map(([k, d, lv], i) => `<button type="button" data-i="${i}"><em>${'★'.repeat(lv)}</em>${esc(d)}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-i]').forEach(b => { b.onclick = e => { e.stopPropagation(); send({ t: 'rp', i: +b.dataset.i }); el.hidden = true; ZD.rpDone = key; }; b.onmousedown = e => e.stopPropagation(); });
}
function zdTrap() { const g = zdg(); if (!g || !g.me || !(g.me.tinv || []).length) return zdPop('ما عندك فخاخ · اشترها من البقالة', ''); send({ t: 'trap', k: g.me.tinv[0], a: +ZD.aim.toFixed(3) }); }
// ===== آخر ١٠ ثواني: مسجّلين يتبادلون، واحد منهم دايم فيه ١٠ ثواني أو أكثر =====
function zdRecMime() { for (const t of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']) try { if (MediaRecorder.isTypeSupported(t)) return t; } catch {} return ''; }
function zdRecStart() {
  if (ZD.recIv || !window.MediaRecorder || !ZD.r || !ZD.r.domElement.captureStream) return;
  const mime = zdRecMime(); if (!mime) return; ZD.recMime = mime;
  let stream; try { stream = ZD.r.domElement.captureStream(isMob() ? 24 : 30); if (ZD.recDest) for (const tr of ZD.recDest.stream.getAudioTracks()) stream.addTrack(tr); } catch { return; }
  ZD.recStream = stream; ZD.recs = [];
  const one = () => { try { const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: isMob() ? 1500000 : 2800000 }), o = { mr, ch: [], t0: performance.now() }; mr.ondataavailable = e => { if (e.data && e.data.size) o.ch.push(e.data); }; mr.start(1000); ZD.recs.push(o);
    while (ZD.recs.length > 2) { const x = ZD.recs.shift(); try { x.mr.ondataavailable = null; x.mr.stop(); } catch {} } } catch {} };
  one(); ZD.recIv = setInterval(() => { if (!ZD.raf) return zdRecStop(); if (!ZD.recFreeze) one(); }, 10000);
}
function zdRecStop() { clearInterval(ZD.recIv); ZD.recIv = 0; for (const x of ZD.recs || []) try { x.mr.ondataavailable = null; x.mr.stop(); } catch {} ZD.recs = []; }
function zdRecClip() { // ترجع وعد بالمقطع
  const o = (ZD.recs || []).slice().sort((a, b) => a.t0 - b.t0)[0]; if (!o) return Promise.resolve(null);
  return new Promise(res => { const done = () => res(o.ch.length ? new Blob(o.ch, { type: ZD.recMime.split(';')[0] }) : null); try { o.mr.onstop = done; o.mr.ondataavailable = e => { if (e.data && e.data.size) o.ch.push(e.data); }; o.mr.stop(); } catch { done(); } ZD.recs = ZD.recs.filter(x => x !== o); });
}
async function zdClip() {
  const blob = ZD.endClip ? await ZD.endClip : await zdRecClip(); if (!ZD.endClip && blob) ZD.endClip = Promise.resolve(blob);
  if (!blob) return toast('التسجيل ما يشتغل على متصفحك');
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', name = 'zombie-clip-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.' + ext, url = URL.createObjectURL(blob);
  let ov = document.getElementById('zdClipOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'zdClipOv'; ov.className = 'zaov'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="zaclip"><b>آخر لحظاتكم بالحارة</b><video src="${url}" controls autoplay muted playsinline loop></video><div class="zarow"><a class="btn red" href="${url}" download="${name}">تحميل</a>${navigator.canShare ? '<button type="button" class="btn" id="zdShare">مشاركة</button>' : ''}<button type="button" class="btn" id="zdClipUp">ارفعه لمقاطع الأسبوع</button><button type="button" class="btn" id="zdClipX">سكّر</button></div></div>`;
  ov.querySelector('#zdClipUp').onclick = e => { if (window.zaUpClip) zaUpClip(blob, e.target); };
  ov.hidden = false; ov.querySelector('#zdClipX').onclick = () => { ov.hidden = true; ov.innerHTML = ''; };
  const sh = ov.querySelector('#zdShare'); if (sh) sh.onclick = () => { const f = new File([blob], name, { type: blob.type }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'زومبي الديرة' }).catch(() => {}); else toast('متصفحك ما يشارك فيديو، حمّله'); };
}
window.zdClip = zdClip;
function zdRing(x, z, col, r) { const T = ZD.T, m = new T.Mesh(new T.RingGeometry(.6, .8, 36), new T.MeshBasicMaterial({ color: col, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(x, .08, z); ZD.scene.add(m); (ZD.rings = ZD.rings || []).push({ m, t: 0, r }); }
function zdCombo(now, k) { if (now - (ZD.cbT || 0) > 1600) ZD.cb = 0; ZD.cb = (ZD.cb || 0) + 1; ZD.cbT = now; const txt = k === 'k' ? 'طيّحت العمدة! 👑' : ZD.cb === 3 ? 'ثلاثية!' : ZD.cb === 5 ? 'مجزرة!' : ZD.cb === 8 ? 'وحش الحارة!' : ZD.cb === 12 ? 'ما أحد يوقفك!' : ''; if (txt) { const el = document.getElementById('zdCombo'); if (el) { el.textContent = txt; el.className = 'zdcombo'; void el.offsetWidth; el.className = 'zdcombo on'; } } }
function zdTrapObj(k) {
  const T = ZD.T, g = new T.Group(), K = zdKit(g);
  if (k === 'wall') { const wd = zdM('plank', { color: 0x7a5a38, roughness: 1 }); for (let i = 0; i < 4; i++) K.add(new T.BoxGeometry(1.9, .22, .08), wd, 0, .25 + i * .3, 0, 0, 0, (i % 2 ? .05 : -.05)); for (const x of [-.8, .8]) K.add(new T.BoxGeometry(.14, 1.3, .14), zdC(0x4a3420), x, .65, -.06); K.add(new T.BoxGeometry(2, .12, .06), zdC(0x5a4028), 0, .7, .06, 0, 0, .55); return g; }
  if (k === 'barrel') { K.cy(.32, .32, .9, 0x8a1a10, 0, 0, 0, 14); K.cy(.33, .33, .06, 0x2a2a2a, 0, .3, 0, 14); K.cy(.33, .33, .06, 0x2a2a2a, 0, .62, 0, 14); K.bx(.3, .14, .02, 0xffc928, 0, .45, .32); const gl = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: 0xff3a1a, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false })); gl.scale.set(1.6, 1.6, 1); gl.position.y = .5; g.add(gl); }
  else { const wm = zdM('wire', { color: 0x8a8a8a, roughness: .4, metalness: .8 }); for (let i = 0; i < 3; i++) K.add(new T.TorusGeometry(.42, .025, 4, 18), wm, -.7 + i * .7, .4, 0, 0, Math.PI / 2 + .25 * (i - 1)); K.add(new T.CylinderGeometry(.03, .03, 1.9, 4), wm, 0, .4, 0, 0, 0, Math.PI / 2); for (const x of [-1, 1]) K.add(new T.CylinderGeometry(.035, .035, .85, 5), zdC(0x4a3a2a), x, .42, 0); }
  return g;
}
function zdDropObj(k) {
  const T = ZD.T, g = new T.Group(), inner = new T.Group(), K = zdKit(inner); g.add(inner); g.userData.inner = inner;
  if (k === 'part') { K.add(new T.TorusGeometry(.22, .08, 6, 10), zdM('part', { color: 0x9a8a70, roughness: .35, metalness: .85 }), 0, .1, 0, Math.PI / 2); K.cy(.08, .08, .4, 0x5a5a5a, 0, -.1, 0, 8); K.bx(.3, .08, .08, 0xff7a1a, 0, .3, 0); }
  else if (k === 'note') { K.add(new T.PlaneGeometry(.42, .55), zdM('note', { color: 0xe8dcc0, side: T.DoubleSide, roughness: 1 }), 0, .1, 0, -.3); }
  else if (k === 'tamr') { K.cy(.32, .26, .06, 0xd8d0c0, 0, 0, 0, 16); for (let i = 0; i < 7; i++) K.sp(.07, 0x3a1a0a, Math.cos(i) * .16 * (i % 2 + .4), .1, Math.sin(i) * .16 * (i % 2 + .4)).scale.y = 1.5; }
  else if (k === 'dallah') { const br = zdM('gold', { color: 0xc9a24a, metalness: .8, roughness: .3 }); K.add(new T.CylinderGeometry(.14, .2, .32, 12), br, 0, .16, 0); K.add(new T.CylinderGeometry(.08, .14, .16, 12), br, 0, .4, 0); K.add(new T.ConeGeometry(.1, .14, 12), br, 0, .55, 0); }
  else { K.bx(.6, .38, .4, 0x2a3a1a); K.bx(.62, .06, .1, 0xc9a24a, 0, .25, 0); }
  inner.scale.setScalar(1.3); inner.position.y = .5;
  const glow = new T.Sprite(new T.SpriteMaterial({ map: ZD.X.soft, color: k === 'tamr' ? 0x3aff7a : k === 'dallah' ? 0xffc928 : k === 'part' ? 0xff8a1a : k === 'note' ? 0xfff0c0 : 0x7fd6ff, transparent: true, opacity: .6, blending: T.AdditiveBlending, depthWrite: false })); glow.scale.set(2, 2, 1); glow.position.y = .6; g.add(glow);
  return g;
}

// ================= الواجهة والتحكم =================
function zdUI(body) {
  body.dataset.built = 'zombie';
  body.innerHTML = `<div class="zdw" id="zdW"><div class="zdload" id="zdLoad"><b>الحارة نايمة… لا تصحّونها</b><i><em id="zdBar"></em></i><small>حط سماعات 🎧</small></div>
    <canvas class="zdmini" id="zdMini" width="140" height="140"></canvas>
    <div class="zdtop" id="zdTop"></div>
    <div class="zdme" id="zdMe"><div class="zdhp"><i id="zdHp"></i><s id="zdAr"></s><span id="zdHpT"></span></div><b id="zdMoney"></b></div>
    <div class="zdguns" id="zdGuns"></div>
    <div class="zdbanner" id="zdBan" hidden><b></b><small></small></div><div class="zdcombo" id="zdCombo"></div><div class="zdcine" id="zdCine"><i></i><i></i><b></b><small></small></div><div class="zdnote" id="zdNoteBox" hidden></div><div class="zdobj" id="zdObj" hidden></div><div class="zdrp" id="zdRP" hidden></div>
    <div class="zdpops" id="zdPops"></div>
    <div class="zddown" id="zdDown" hidden><b>طحت…</b><span id="zdDownT"></span><small>ربعك يقدرون يقوّمونك لو وقفوا جنبك</small><i><em id="zdRev"></em></i></div>
    <div class="zdacts" id="zdActs"><button type="button" class="zda abil" id="zdAbil"><b id="zdAbI">⚡</b><i id="zdAbCd"></i><kbd>E</kbd></button><button type="button" class="zda" id="zdNade">💣<em id="zdNadeN"></em><kbd>G</kbd></button><button type="button" class="zda" id="zdShove">✋<kbd>F</kbd></button><button type="button" class="zda" id="zdKnife">🔪<kbd>V</kbd></button><button type="button" class="zda" id="zdAir" hidden>✈️<em id="zdAirN"></em><kbd>R</kbd></button><button type="button" class="zda" id="zdTrap" hidden>🪤<em id="zdTrapN"></em><kbd>T</kbd></button></div><button type="button" class="zdclipb" id="zdClipB" title="آخر 10 ثواني">🎬 آخر 10 ثواني</button><button type="button" class="zdalib" id="zdAliB" hidden>👑 لوحة علي</button><div class="zdali" id="zdAli" hidden></div>
    <button type="button" class="zdshopb" id="zdShopB" hidden>🛒 البقالة <kbd>B</kbd></button>
    <div class="zdshop" id="zdShop" hidden></div>
    <div class="zdstick l" id="zdSL" hidden><i></i></div><div class="zdstick r" id="zdSR" hidden><i></i></div>
    <div class="zdhelp" id="zdHelp">WASD تمشي · الماوس تصوّب · اضغط مطوّل ترمي · E قدرتك · G قنبلة · F دفّة · Q تبدّل السلاح · B البقالة · T فخ · V سكين</div></div>`;
  const w = document.getElementById('zdW');
  w.addEventListener('contextmenu', e => e.preventDefault());
  if (!ZD.kb) { ZD.kb = 1; addEventListener('keydown', zdKey); addEventListener('keyup', zdKey); addEventListener('mouseup', () => zdFire(false)); }
  w.addEventListener('mousemove', e => { const r = w.getBoundingClientRect(); ZD.mouse = [(e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; });
  w.addEventListener('mousedown', e => { zdAC(); zdLoadSounds(); if (isMob() || e.target.closest('button,.zdshop')) return; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (e.button === 0) zdFire(true); else if (e.button === 2) zdNade(); });
  const T0 = {};
  w.addEventListener('touchstart', e => { zdAC(); zdLoadSounds(); for (const t of e.changedTouches) { if (t.target.closest('button,.zdshop')) continue; const r = w.getBoundingClientRect(), left = t.clientX - r.left < r.width / 2; T0[t.identifier] = { left, ox: t.clientX, oy: t.clientY }; const st = document.getElementById(left ? 'zdSL' : 'zdSR'); st.hidden = false; st.style.left = (t.clientX - r.left) + 'px'; st.style.top = (t.clientY - r.top) + 'px'; st.firstChild.style.transform = ''; } e.preventDefault(); }, { passive: false });
  w.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const s = T0[t.identifier]; if (!s) continue; const dx = t.clientX - s.ox, dy = t.clientY - s.oy, l = Math.hypot(dx, dy), k = Math.min(1, l / 55) / (l || 1), v = [dx * k, dy * k]; document.getElementById(s.left ? 'zdSL' : 'zdSR').firstChild.style.transform = `translate(${v[0] * 40}px,${v[1] * 40}px)`; if (s.left) ZD.mv = v; else { ZD.st = v; if (Math.hypot(v[0], v[1]) > .3) { ZD.aim = zdAssist(Math.atan2(v[0], v[1])); zdFire(true); } else zdFire(false); } } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { const s = T0[t.identifier]; if (!s) continue; if (s.left) ZD.mv = null; else { ZD.st = null; zdFire(false); } document.getElementById(s.left ? 'zdSL' : 'zdSR').hidden = true; delete T0[t.identifier]; } };
  w.addEventListener('touchend', end); w.addEventListener('touchcancel', end);
  document.getElementById('zdShopB').onclick = e => { e.stopPropagation(); zdShop(); };
  document.getElementById('zdNade').onclick = e => { e.stopPropagation(); zdNade(); };
  document.getElementById('zdAbil').onclick = e => { e.stopPropagation(); zdAbil(); };
  document.getElementById('zdKnife').onclick = e => { e.stopPropagation(); zdKnife(); };
  document.getElementById('zdAir').onclick = e => { e.stopPropagation(); zdAir(); };
  document.getElementById('zdTrap').onclick = e => { e.stopPropagation(); zdTrap(); };
  document.getElementById('zdAliB').onclick = e => { e.stopPropagation(); const p = document.getElementById('zdAli'); p.hidden = !p.hidden; if (!p.hidden) zdAliDraw(); };
  document.getElementById('zdClipB').onclick = e => { e.stopPropagation(); ZD.endClip = null; zdClip(); };
  document.getElementById('zdShove').onclick = e => { e.stopPropagation(); send({ t: 'shove', a: +ZD.aim.toFixed(3) }); };
}
function zdAbil() { const d = ZD.aimPt ? Math.hypot(ZD.aimPt[0] - ZD.me.x, ZD.aimPt[1] - ZD.me.z) : 8; send({ t: 'abil', a: +ZD.aim.toFixed(3), d: +Math.min(12, d).toFixed(1) }); }
function zdNade() { const d = ZD.aimPt ? Math.hypot(ZD.aimPt[0] - ZD.me.x, ZD.aimPt[1] - ZD.me.z) : 9; send({ t: 'nade', a: +ZD.aim.toFixed(3), d: +Math.min(14, d).toFixed(1) }); }
function zdAssist(a) { let best = a, bs = .38; for (const o of Object.values(ZD.zs)) { const dx = o.x - ZD.me.x, dz = o.z - ZD.me.z, d = Math.hypot(dx, dz); if (d > 15) continue; let da = Math.atan2(dx, dz) - a; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da < bs) { bs = da; best = Math.atan2(dx, dz); } } return best; }
function zdFire(on) { if (ZD.fire === on) return; ZD.fire = on; send({ t: 'fire', on, a: +ZD.aim.toFixed(3) }); }
function zdKey(e) {
  if (!zdg() || (e.target.closest && e.target.closest('input,textarea'))) return;
  const k = e.key.toLowerCase(), down = e.type === 'keydown', map = { w: 'f', 'ص': 'f', arrowup: 'f', s: 'b', 'س': 'b', arrowdown: 'b', a: 'l', 'ش': 'l', arrowleft: 'l', d: 'r', 'ي': 'r', arrowright: 'r' };
  if (map[k]) { ZD.keys[map[k]] = down; e.preventDefault(); return; }
  if (!down || e.repeat) return;
  zdAC(); zdLoadSounds();
  if (k === 'q' || k === 'ض') send({ t: 'sw' });
  else if (k >= '1' && k <= '3') send({ t: 'sw', i: +k - 1 });
  else if (k === 'b' || k === 'لا') zdShop();
  else if (k === 'e' || k === 'ث') zdAbil();
  else if (k === 'g' || k === 'ل') zdNade();
  else if (k === 't' || k === 'ف') zdTrap();
  else if (k === 'v' || k === 'ر') zdKnife();
  else if (k === 'r' || k === 'ق') zdAir();
  else if (k === 'f' || k === 'ب' || k === ' ') { send({ t: 'shove', a: +ZD.aim.toFixed(3) }); e.preventDefault(); }
  else if (k === 'escape') { const sh = document.getElementById('zdShop'); if (sh) sh.hidden = true; }
}
function zdShop(force) {
  const g = zdg(), sh = document.getElementById('zdShop'); if (!g || !g.me || !sh) return;
  if (!force && !sh.hidden) { sh.hidden = true; return; }
  if (!g.me.shop) { sh.hidden = true; zdPop('روح البقالة أو المحطة (النور الأخضر)', ''); return; }
  sh.hidden = false; const me = g.me;
  sh.innerHTML = `<div class="zdsh"><b>بقالة الحارة</b><span>معك ${me.money} ريال</span><button type="button" class="zdx">✕</button></div>${(() => { const wk = me.w[me.cur], lv = (me.ug || {})[wk] || 0, p = ZUGP[lv]; return `<button type="button" class="zdit zdup" data-k="upg" ${lv >= 3 || me.money < p ? 'disabled' : ''}><span>🔧</span><b>طاولة التطوير: ${ZW[wk] ? ZW[wk][0] : ''} ${'★'.repeat(lv)}${'☆'.repeat(3 - lv)}</b><small>${lv >= 3 ? 'وصل الحد · طلقاته تبطّئ الزومبي' : 'ضرر +25% وسرعة +12%' + (lv === 2 ? ' · والثالث يبطّئهم' : '') + ' (لين تخلص الجولة)'}</small><em>${lv >= 3 ? '-' : p}</em></button>`; })()}<div class="zdsl">${ZSHOP.map(([k, p, n, d]) => { const have = me.w.includes(k); return `<button type="button" class="zdit" data-k="${k}" ${me.money < p ? 'disabled' : ''}><span>${ZW[k] ? ZW[k][1] : k === 'nade' ? '💣' : k === 'ammo' ? '📦' : k === 'heal' ? '🌴' : k === 'wire' ? '🪤' : k === 'barrel' ? '🛢️' : k === 'wall' ? '🪵' : k === 'air' ? '✈️' : '🛡️'}</span><b>${n}${have ? ' (تعبئة)' : ''}</b><small>${d}</small><em>${p}</em></button>`; }).join('')}</div>`;
  sh.querySelector('.zdx').onclick = () => { sh.hidden = true; };
  sh.querySelectorAll('[data-k]').forEach(b => b.onclick = e => { e.stopPropagation(); send({ t: 'buy', k: b.dataset.k }); setTimeout(() => zdShop(true), 250); });
}
function zdBanner(t, s, boss) { const b = document.getElementById('zdBan'); if (!b) return; b.hidden = false; b.className = 'zdbanner' + (boss ? ' boss' : ''); b.querySelector('b').textContent = t; b.querySelector('small').textContent = s; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(ZD.banT); ZD.banT = setTimeout(() => { b.hidden = true; }, 3600); }
function zdPop(text, kind = '') { const w = document.getElementById('zdPops'); if (!w) return; const d = document.createElement('div'); d.className = 'zdpop ' + kind; d.textContent = text; w.appendChild(d); setTimeout(() => d.remove(), 2600); while (w.children.length > 4) w.firstChild.remove(); }

// ================= كل فريم =================
function zdFrame(t) {
  const w = document.getElementById('zdW'); if (!w || !ZD.scene || !zdg()) { ZD.raf = 0; zdAmbStop(); document.body.classList.remove('zdark'); return; }
  ZD.raf = requestAnimationFrame(zdFrame);
  const raw = (t - (ZD.last || t)) / 1000, dt = ZD.dt = Math.min(.05, raw) * (ZD.slowUntil && t < ZD.slowUntil ? .25 : 1), dtm = Math.min(.12, raw); ZD.last = t;
  const g = zdg(), M = ZM(), me = g.me, T = ZD.T, cam = ZD.cam, r = ZD.r;
  // الجولة خلصت: نكمّل ثانيتين (عشان المقطع واللقطة الأخيرة) وبعدها كل شي يسكت ويوقف
  if (g.win || S.phase !== 'play') { if (!ZD.endAt) ZD.endAt = t; if (t - ZD.endAt > 2200) { ZD.silent = 1; zdAmbStop(); cancelAnimationFrame(ZD.raf); ZD.raf = 0; ZD.stopped = 1; return; } }
  const cw = w.clientWidth, ch = w.clientHeight; if (ZD.cw !== cw || ZD.ch !== ch) { ZD.cw = cw; ZD.ch = ch; r.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix(); const pr = r.getPixelRatio(); ZD.rt.setSize(Math.floor(cw * pr), Math.floor(ch * pr)); ZD.pq.material.uniforms.uAsp.value = cw / ch; }
  const alive = me && !me.down && !me.dead && S.phase === 'play';
  let mx = 0, mz = 0; if (ZD.keys.f) mz -= 1; if (ZD.keys.b) mz += 1; if (ZD.keys.l) mx -= 1; if (ZD.keys.r) mx += 1;
  if (ZD.mv) { mx += ZD.mv[0]; mz += ZD.mv[1]; }
  const l = Math.hypot(mx, mz);
  const inCar = me && me.inCar;
  if (g.diff === 'easy' && alive && !inCar && me && !me.zom) { // السهل: لو الأيم على زومبي يطلق لحاله
    const wd = (ZW_RANGE[me.w && me.w[me.cur]] || 12); let want = false; for (const o of Object.values(ZD.zs)) { if (o.dead) continue; const dx = o.x - ZD.me.x, dz = o.z - ZD.me.z, d = Math.hypot(dx, dz); if (d > wd) continue; let da = Math.atan2(dx, dz) - ZD.aim; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da < Math.max(.12, .55 / Math.max(1, d))) { want = true; break; } }
    if (want && !ZD.fire) { ZD.autoF = 1; zdFire(true); } else if (!want && ZD.autoF && ZD.fire) { ZD.autoF = 0; zdFire(false); } }
  if (inCar && ZD.car && ZD.car[4] === S.me && t - (ZD.dsent || 0) > 90) { ZD.dsent = t; send({ t: 'drv', x: +(l > .05 ? mx / Math.max(1, l) : 0).toFixed(2), z: +(l > .05 ? mz / Math.max(1, l) : 0).toFixed(2) }); }
  if (alive && !inCar && l > .05) { const sp = (me.buff > 0 ? 6.4 : 5.1) * Math.min(1, l) * dtm, vx = mx / l * sp, vz = mz / l * sp; if (M.walk(ZD.me.x + vx, ZD.me.z, .32)) ZD.me.x += vx; if (M.walk(ZD.me.x, ZD.me.z + vz, .32)) ZD.me.z += vz; }
  if (alive && ZD.mouse && !isMob()) { const rc = ZD.rc || (ZD.rc = new T.Raycaster()); rc.setFromCamera({ x: ZD.mouse[0], y: ZD.mouse[1] }, cam); const pl = ZD.plane || (ZD.plane = new T.Plane(new T.Vector3(0, 1, 0), -1.1)), hit = ZD.hv || (ZD.hv = new T.Vector3()); if (rc.ray.intersectPlane(pl, hit)) { ZD.aim = Math.atan2(hit.x - ZD.me.x, hit.z - ZD.me.z); ZD.aimPt = [hit.x, hit.z]; } }
  else if (alive && isMob() && !ZD.st && l > .2) ZD.aim = Math.atan2(mx, mz);
  if (alive && !inCar && t - ZD.sent > 66) { const sig = ZD.me.x.toFixed(2) + ZD.me.z.toFixed(2) + ZD.aim.toFixed(2); if (sig !== ZD.sig) { ZD.sig = sig; ZD.sent = t; send({ t: 'mv', x: +ZD.me.x.toFixed(2), z: +ZD.me.z.toFixed(2), a: +ZD.aim.toFixed(3) }); } }
  // اللاعبين + كشافاتهم
  const k12 = 1 - Math.exp(-dt * 12); let si = 0;
  const plist = Object.entries(ZD.ents).sort((a, b) => (a[0] === S.me ? -1 : b[0] === S.me ? 1 : 0));
  for (const [id, e] of plist) {
    const mine = id === S.me;
    if (mine && alive) { e.x = ZD.me.x; e.z = ZD.me.z; e.aim = ZD.aim; } else { e.x += (e.tx - e.x) * k12; e.z += (e.tz - e.z) * k12; let da = e.ta - e.aim; da = Math.atan2(Math.sin(da), Math.cos(da)); e.aim += da * k12; }
    const vx = e.x - (e.px ?? e.x), vz = e.z - (e.pz ?? e.z), spd = Math.hypot(vx, vz) / Math.max(dt, .001); e.px = e.x; e.pz = e.z; e.sp = (e.sp || 0) * .8 + spd * .2;
    if (spd > .5) { const ma = Math.atan2(vx, vz); let dd = ma - (e.mva ?? ma); dd = Math.atan2(Math.sin(dd), Math.cos(dd)); e.mva = (e.mva ?? ma) + dd * Math.min(1, dt * 10); }
    // الاتجاه: الجسم يطالع وين يصوّب، ولو يمشي ورا يرجع لورا (مو يركض للقدام بالمقلوب)، ولو يمشي جنب يلتفت شوي
    let rel = e.sp > .8 && e.mva != null ? Math.atan2(Math.sin(e.mva - e.aim), Math.cos(e.mva - e.aim)) : 0; const back = Math.abs(rel) > 1.95, side = !back && Math.abs(rel) > .6;
    const yawOff = e.zomB ? rel : side ? Math.sign(rel) * Math.min(.75, Math.abs(rel) - .45) : 0; e.yo = (e.yo || 0) + (yawOff - (e.yo || 0)) * Math.min(1, dt * 10);
    e.g.position.set(e.x, 0, e.z); e.body.rotation.y = e.aim + e.yo;
    if (ZD.kitOk && e.ch && !e.zomB && e.char && e.kch !== e.char) { e.body.remove(e.ch.root); e.ch = ZD.KIT.survivor(e.char); e.ch.root.scale.setScalar(1.25); e.body.add(e.ch.root); e.kch = e.char; e.kw = null; if (e.acc) { e.body.remove(e.acc.head); e.body.remove(e.acc.vest); e.acc = null; e.accK = null; } }
    if (e.ch) { e.ch.root.rotation.x = e.st === 1 ? -1.35 : 0; e.ch.root.position.y = e.st === 1 ? .25 : 0;
      const run = e.sp > .8, sp2 = Math.min(1.4, e.sp / 4);
      if (!(e.atkT > t)) e.ch.play(e.zomB ? (run ? 'Zombie_Walk_Fwd_Loop' : 'Zombie_Idle_Loop') : e.st ? 'Idle_Loop' : run ? (back ? 'Jog_Fwd_Loop#b' : 'Jog_Fwd_Loop') : 'Idle_Loop', .2, run ? (e.zomB ? Math.min(2.2, e.sp / 2.2) : back ? -Math.max(.8, sp2) : sp2) : 1);
      e.ch.update(dt); if (e.ch.kit) zdKitGun(e); else if (!e.zomB && !e.st) zdHoldGun(e); }
    zdAccTick(e);
    if (!e.zomB && e.ch) { const hp = (e.hpp ?? 100) / 100; if (!e.bl) { const sm = new ZD.T.SpriteMaterial({ map: ZD.X.soft, color: 0x8a0606, transparent: true, opacity: 0, depthWrite: false }); e.bl = new ZD.T.Sprite(sm); e.bl.scale.set(.7, .9, 1); e.bl.position.set(0, 1.25, .2); e.body.add(e.bl); }
      e.bl.material.opacity = e.st ? .8 : Math.max(0, (1 - hp) * .85); e.bl.scale.set(.5 + (1 - hp) * .5, .6 + (1 - hp) * .6, 1); }
    e.g.visible = e.st !== 2; e.gun.visible = !e.st && !e.kw; e.gun.position.z = .42 - (e.kick && t - e.kick < 60 ? .1 : 0);
    e.hp.scale.x = Math.max(.01, (e.hpp || 0) / 100) * .9; e.hp.material.color.setHex(e.hpp > 50 ? 0x1fa35c : e.hpp > 25 ? 0xffc928 : 0xe8362d);
    e.ring.material.color.setHex(e.st === 1 ? 0xe8362d : e.fl & 4 ? 0xff7a1a : mine ? 0xffc928 : 0x7fd6ff);
    e.shield.visible = !!(e.fl & 1); if (e.fl & 1) e.shield.material.opacity = .4 + Math.sin(t / 120) * .15;
    e.body.visible = !(e.fl & 2) || (mine ? Math.floor(t / 150) % 2 === 0 : Math.floor(t / 90) % 7 === 0);
    const s = ZD.spots[si]; if (s && !e.st) { si++; s.position.set(e.x + Math.sin(e.aim) * .3, 1.75, e.z + Math.cos(e.aim) * .3); s.target.position.set(e.x + Math.sin(e.aim) * 9, 0, e.z + Math.cos(e.aim) * 9); s.intensity = (mine ? 95 : 60) * (.95 + Math.random() * .05); }
  }
  for (; si < ZD.spots.length; si++) ZD.spots[si].intensity = 0;
  // الزومبي
  for (const o of Object.values(ZD.zs)) { const ox = o.x, oz = o.z; o.x += (o.tx - o.x) * k12; o.z += (o.tz - o.z) * k12; let da = o.tyaw - o.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); o.yaw += da * k12; o.sp = Math.hypot(o.x - ox, o.z - oz) / Math.max(dt, .001); o.ph += dt * (2 + o.sp * (o.k === 'f' ? 3.2 : 2.6)); }
  for (let i = ZD.dying.length - 1; i >= 0; i--) { const o = ZD.dying[i]; o.dieT += dt; o.fall = Math.min(1, o.dieT / .45); if (o.dieT > 2.4) o.sink = -(o.dieT - 2.4) * .9; if (o.dieT > 3.6) { if (o.slot) { o.slot.dying = false; o.slot.zid = null; o.slot.g.visible = false; } ZD.dying.splice(i, 1); } }
  const cx0 = ZD.cx ?? ZD.me.x, cz0 = ZD.cz ?? ZD.me.z;
  if (!ZD.asT || t - ZD.asT > 250) { ZD.asT = t; zdAssign(cx0, cz0); }
  const inst = [];
  for (const o of Object.values(ZD.zs)) { if (o.slot) zdSlotAnim(o.slot, o, dt, t); else inst.push(o); }
  for (const o of ZD.dying) { if (o.slot) zdSlotAnim(o.slot, o, dt, t); else inst.push(o); }
  zdDrawInst(t, inst); zdDogsTick(dt);
  // آهات الزومبي
  if (Math.random() < dt * .9) { const near = Object.values(ZD.zs).filter(o => Math.hypot(o.x - ZD.me.x, o.z - ZD.me.z) < 14); if (near.length) { const o = near[Math.random() * near.length | 0]; zdGrowl(o.x, o.z, .55); } }
  if (Math.random() < dt * .03) zdPlay(Math.random() < .5 ? 'amb_crows' : 'scream_' + (Math.random() * 5 | 0), null, null, .12, .6);
  // نبض القلب لما صحتك قليلة
  const low = me && !me.dead && (me.down || me.hp / me.maxhp < .3); if (low && !ZD.heart && ZD.snd.heart_loop) ZD.heart = zdPlay('heart_loop', null, null, .7, 1, true); else if (!low && ZD.heart) { try { ZD.heart.s.stop(); } catch {} ZD.heart = null; }
  // المؤثرات
  for (const p of ZD.tr) if (p.t > 0) { p.t -= dt; p.l.material.opacity = Math.max(0, p.t / .07); }
  for (const b of ZD.bl) if (b.t > 0) { b.t -= dt; b.m.material.opacity = Math.min(.9, b.t / 5); }
  zdPartsTick(ZD.sp, dt); zdPartsTick(ZD.gore, dt); zdPartsTick(ZD.smoke, dt); zdPartsTick(ZD.ash, dt);
  if (Math.random() < .5) for (const [fx, fz, car] of ZD.fires) if (Math.hypot(fx - cx0, fz - cz0) < 22) { zdEmit(ZD.sp, fx, car ? 1.3 : .95, fz, 1, [0xff6a1a, 0xffa030, 0xff3a0a], .25, 2.2, .6, -1); if (Math.random() < .25) zdEmit(ZD.smoke, fx, 1.6, fz, 1, [0x1a1816], .2, 1.4, 3, -.2); }
  for (const [bx, bz, br] of ZD.burn || []) { for (let q = 0; q < 3; q++) { const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * br; zdEmit(ZD.sp, bx + Math.cos(a) * rr, .1, bz + Math.sin(a) * rr, 1, [0xff6a1a, 0xffa030, 0xff2a0a], .2, 2.6, .55, -1.5); } if (Math.random() < .3) zdEmit(ZD.smoke, bx, .8, bz, 1, [0x1a1210], .4, 1.2, 2.5, -.2); ZD.boomL.position.set(bx, 1.5, bz); ZD.boomL.color.setHex(0xff5a10); ZD.boomL.intensity = Math.max(ZD.boomL.intensity, 30 + Math.random() * 15); }
  if (ZD.crateFlare && performance.now() < ZD.crateFlare[2] && Math.random() < .6) zdEmit(ZD.smoke, ZD.crateFlare[0], .8, ZD.crateFlare[1], 1, [0xa01818, 0x801010], .3, 2.5, 4, -.25);
  if (Math.random() < .4) zdEmit(ZD.ash, cx0 + zdRnd(-16, 16), zdRnd(3, 8), cz0 + zdRnd(-12, 12), 1, [0x9a9690, 0x6a6660], .3, -.3, 6, .05);
  ZD.flashT = (ZD.flashT || 0) - dt; if (ZD.flashT <= 0) ZD.flash.scale.setScalar(0);
  for (const id in ZD.dropM) { const g2 = ZD.dropM[id]; if (g2.userData.k === 'crate') { if (g2.position.y > 0) { g2.position.y = Math.max(0, g2.position.y - dt * 7); if (!g2.position.y) { g2.remove(g2.userData.para); zdSyn('boom', g2.position.x, g2.position.z, .3); } } } else { g2.userData.inner.rotation.y += dt * 2; g2.userData.inner.position.y = .5 + Math.sin(t / 300 + +id) * .12; } }
  for (let i = ZD.nades.length - 1; i >= 0; i--) { const n = ZD.nades[i]; n.t += dt; const k = Math.min(1, n.t / .9); n.m.position.set(n.a[0] + (n.b[0] - n.a[0]) * k, 1.2 + Math.sin(k * Math.PI) * 2.5 - k * 1.1, n.a[1] + (n.b[1] - n.a[1]) * k); if (n.t > 1.05) { ZD.scene.remove(n.m); ZD.nades.splice(i, 1); } }
  if (ZD.rings) for (let i = ZD.rings.length - 1; i >= 0; i--) { const rg = ZD.rings[i]; rg.t += dt; const k = rg.t / .6; rg.m.scale.setScalar(1 + k * rg.r); rg.m.material.opacity = Math.max(0, 1 - k); if (k >= 1) { ZD.scene.remove(rg.m); ZD.rings.splice(i, 1); } }
  for (const m of ZD.mist) { m.position.x += m.userData.v[0] * dt; m.position.z += m.userData.v[1] * dt; if (m.position.x < -5 || m.position.x > 65) m.userData.v[0] *= -1; if (m.position.z < -5 || m.position.z > 65) m.userData.v[1] *= -1; }
  // الكاميرا
  let fx = ZD.me.x, fz = ZD.me.z;
  if (me && me.dead) { const o = Object.values(ZD.ents).find(e => !e.st); if (o) { fx = o.x; fz = o.z; } }
  const lead = alive ? 1.6 : 0; fx += Math.sin(ZD.aim) * lead; fz += Math.cos(ZD.aim) * lead;
  ZD.cx = ZD.cx == null ? fx : ZD.cx + (fx - ZD.cx) * Math.min(1, dt * 5); ZD.cz = ZD.cz == null ? fz : ZD.cz + (fz - ZD.cz) * Math.min(1, dt * 5);
  let cin = ZD.cine && performance.now() < ZD.cine.until ? Object.values(ZD.zs).find(o => o.k === ZD.cine.k) : null;
  if (cin) { ZD.cx += (cin.x - ZD.cx) * Math.min(1, dtm * 6); ZD.cz += (cin.z - ZD.cz) * Math.min(1, dtm * 6); }
  const mob = isMob(), port = cam.aspect < .8, H2 = (cin ? 7.5 : port ? 20 : mob ? 15.5 : 13.5) * (ZD.zoomT || 1), B2 = (cin ? 5.5 : port ? 6 : mob ? 5.4 : 4.8) * (ZD.zoomT || 1);
  ZD.camH = ZD.camH == null ? H2 : ZD.camH + (H2 - ZD.camH) * Math.min(1, dt * 3); ZD.camB = ZD.camB == null ? B2 : ZD.camB + (B2 - ZD.camB) * Math.min(1, dt * 3);
  ZD.shake = Math.max(0, (ZD.shake || 0) - dt * 1.3);
  cam.position.set(ZD.cx + (Math.random() - .5) * ZD.shake, ZD.camH, ZD.cz + ZD.camB + (Math.random() - .5) * ZD.shake);
  cam.lookAt(ZD.cx, cin ? 1.2 : ZD.zoomT ? 1 : 0, ZD.cz + .5);
  zdLightsTick(t, ZD.cx, ZD.cz);
  if (ZD.hq) { ZD.moon.position.set(ZD.cx - 20, 30, ZD.cz - 44); ZD.moon.target.position.set(ZD.cx, 0, ZD.cz); }
  // كل ما زادت الموجات صار أظلم
  const dark = Math.min(1, (g.wave || 0) / 12), dk = (ZD.darkUntil && t < ZD.darkUntil || g.wev === 'blackout' ? .15 : 1) * (g.night ? .55 : 1); ZD.hemi.intensity = (.75 - dark * .3) * dk; ZD.moon.intensity = (1.15 - dark * .55) * dk; ZD.moon.color.setHex(g.night ? 0xff8a7a : 0xa8bce8);
  zdWeather(g, t, dt);
  zdJeepTick(g, dt, t);
  if (ZD.mk) { ZD.mk.obj.visible = g.mode === 'stand'; ZD.mk.car.visible = g.mode === 'escape' && g.got >= 3 && !g.drive; const pz = 1 + Math.sin(t / 250) * .15; ZD.mk.obj.scale.setScalar(pz); ZD.mk.car.scale.setScalar(pz); ZD.mk.carB.visible = ZD.mk.car.visible; }
  else { const mkR = (x, z, col, r) => { const m = new T.Mesh(new T.RingGeometry(r, r + .18, 40), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(x, .07, z); ZD.scene.add(m); return m; };
    const mm = ZM().meta, cc = [(mm.car[0] + mm.car[2]) / 2, (mm.car[1] + mm.car[3]) / 2]; ZD.mk = { obj: mkR(mm.obj[0], mm.obj[1] + .2, 0xffc928, 1.6), car: mkR(cc[0], cc[1], 0x3aff7a, 3) }; const b = new T.Mesh(new T.CylinderGeometry(.5, .5, 30, 12, 1, true), new T.MeshBasicMaterial({ color: 0x3aff7a, transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); b.position.set(cc[0], 15, cc[1]); ZD.scene.add(b); ZD.mk.carB = b; }
  if (g.drive && g.drive.ex) { if (!ZD.exitB) { const b2 = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 30, 16, 1, true), new T.MeshBasicMaterial({ color: 0x3aff7a, transparent: true, opacity: .18, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); ZD.scene.add(b2); ZD.exitB = b2; } ZD.exitB.position.set(g.drive.ex[0], 15, g.drive.ex[1]); ZD.exitB.visible = true; } else if (ZD.exitB) ZD.exitB.visible = false;
  if (g.win && !ZD.endClip && ZD.recs && ZD.recs.length) { ZD.recFreeze = 1; ZD.endClip = new Promise(res => setTimeout(() => zdRecClip().then(res), 1800)); }
  zdHud(g, me, t);
  const U2 = ZD.pq.material.uniforms; U2.uT.value = t / 1000; U2.uHurt.value = ZD.hurt && t - ZD.hurt < 700 ? 1 - (t - ZD.hurt) / 700 : 0; U2.uLow.value = low ? 1 : 0; ZD.flashP = Math.max(0, (ZD.flashP || 0) - dt * 1.5); U2.uFlash.value = ZD.flashP;
  r.setRenderTarget(ZD.rt); r.render(ZD.scene, cam); r.setRenderTarget(null); r.render(ZD.pscene, ZD.pcam);
}
function zdHud(g, me, t) {
  const $i = id => document.getElementById(id);
  const left = Math.max(0, (ZD.bt || 0) - Date.now());
  const md = ({ stand: ' · آخر صمود', escape: ' · هروب', pvz: ' · زومبي ضد ناس', night: ' · ليلة كاملة', siege: ' · الحصار', weekly: ' · تحدي الأسبوع' })[g.mode] || '' ; const dn = ({ easy: ' · سهل', hard: ' · صعب', nightmare: ' · كابوس' })[g.diff] || '';
  document.body.classList.toggle('zdzom', !!(me && me.zom));
  $i('zdTop').innerHTML = (g.sub === 'intro' ? `<b>استعدوا</b><span>${zdT(left)}</span>` : g.sub === 'break' ? `<b>استراحة</b><span>الموجة ${g.wave + 1} بعد ${zdT(left)}</span>` : `<b>الموجة ${g.wave}${g.waves ? '/' + g.waves : ''}</b><span>🧟 ${g.left}</span>`).replace('</b>', md + dn + (g.night ? ' · ليل' : '') + '</b>');
  { const ob = $i('zdObj'); if (g.mode === 'stand' && g.obj) { ob.hidden = false; const pc = Math.max(0, g.obj[0] / g.obj[1] * 100); ob.innerHTML = `<b>${esc(g.objN || 'باب المسجد')}</b><i><em style="width:${pc}%" class="${pc < 30 ? 'low' : ''}"></em></i>`; } else if (g.mode === 'escape' && g.drive) { ob.hidden = false; ob.innerHTML = `<b>الجيب · ${g.drive.drv === S.me ? 'انت تسوق' : esc(zdName(g.drive.drv)) + ' يسوق'}</b><i><em style="width:${g.drive.hp}%" class="${g.drive.hp < 30 ? 'low' : ''}"></em></i>`; } else if (g.mode === 'pvz') { ob.hidden = false; const zc = (g.sc || []).filter(x => x[6]).length, hc = (g.sc || []).length - zc; ob.innerHTML = `<b>ناس ${hc} · زومبي ${zc}</b>${me && me.zom ? `<small>${me.zrIn > 0 ? 'ترجع بعد ' + Math.ceil(me.zrIn / 1000) : 'انت زومبي: اضغط تخرمش، E تنقض'}</small>` : '<small>اللي يطيح ١٥ ثانية يصير زومبي</small>'}`; } else if (g.mode === 'escape') { ob.hidden = false; ob.innerHTML = g.got >= 3 ? `<b>صلّحوا الجيب</b><i><em style="width:${g.fix}%"></em></i>` : `<b>القطع ${g.got}/3</b><small>دوّروها بالحارة (النور البرتقالي)</small>`; } else if (g.mode === 'weekly' && g.ruleN) { ob.hidden = false; ob.innerHTML = `<b>«${esc(g.ruleN[0])}»</b><small>${esc(g.ruleN[1])}</small>`; } else ob.hidden = true; }
  if (me) {
    $i('zdHp').style.width = Math.max(0, me.hp / me.maxhp * 100) + '%'; $i('zdAr').style.width = (me.armor || 0) + '%'; $i('zdHpT').textContent = me.hp + (me.armor ? ' · درع ' + me.armor : '');
    $i('zdHp').className = me.hp / me.maxhp < .3 ? 'low' : '';
    $i('zdMoney').textContent = me.money + ' ريال' + (me.buff > 0 ? ' · ☕' : '');
    { const C = window.ZMETA && ZMETA.CHARS[me.char], left2 = Math.max(0, me.cdIn - (Date.now() - ZD.stAt)), ab = $i('zdAbil'); if (C) { $i('zdAbI').textContent = ({ abu: '🤝', sultan: '🔥', noura: '🩺', muhannad: '💨', saleh: '🛡️', umsalem: '🍲', captain: '✈️', ghost: '👻' })[me.char] || '⚡'; ab.title = C.ab; } $i('zdAbCd').style.height = (me.cdMax ? left2 / me.cdMax * 100 : 0) + '%'; ab.classList.toggle('ready', left2 <= 0 && !me.down && !me.dead); }
    if (me.zom) $i('zdAbI').textContent = '🧟';
    $i('zdNadeN').textContent = me.nades || 0; $i('zdNade').disabled = !me.nades;
    $i('zdAliB').hidden = !me.ali; if (me.god) $i('zdAliB').textContent = '👑 لوحة علي · خلود'; else $i('zdAliB').textContent = '👑 لوحة علي';
    zdRPDraw(me); $i('zdAir').hidden = !me.air; $i('zdAirN').textContent = me.air || '';
    { const tn = (me.tinv || []).length; $i('zdTrap').hidden = !tn; $i('zdTrapN').textContent = tn; }
    const dn = $i('zdDown'); dn.hidden = !me.down; if (me.down) { $i('zdDownT').textContent = zdT(Math.max(0, me.downIn - (Date.now() - ZD.stAt))); $i('zdRev').style.width = me.rev + '%'; }
    const sig = me.w.join(',') + me.cur + me.ammo.join(',');
    if (ZD.gsig !== sig) { ZD.gsig = sig; $i('zdGuns').innerHTML = me.w.map((k, i) => `<button type="button" class="zdg ${i === me.cur ? 'on' : ''}" data-i="${i}"><span>${(ZW[k] || ['', '❔'])[1]}</span><b>${(ZW[k] || [k])[0]}</b><small>${me.ammo[i] < 0 ? '∞' : me.ammo[i]}</small><kbd>${i + 1}</kbd></button>`).join(''); $i('zdGuns').querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); send({ t: 'sw', i: +b.dataset.i }); zdSyn('click'); }); }
    $i('zdShopB').hidden = !me.shop || me.down || me.dead;
    if (!me.shop && !$i('zdShop').hidden) $i('zdShop').hidden = true;
  }
  $i('zdHelp').hidden = isMob() || (g.wave > 1);
  if (!ZD.mt || t - ZD.mt > 120) { ZD.mt = t; const c = $i('zdMini'), x = c.getContext('2d'), M = ZM(), s = c.width / 60;
    if (!ZD.miniBg) { const b = zdCv(c.width, c.width, (bx, w) => { bx.fillStyle = '#16130f'; bx.fillRect(0, 0, w, w); bx.fillStyle = '#2a2a2e'; for (const [rw, rd, rx, rz] of (M.deco || {}).roads || []) bx.fillRect((rx - rw / 2) * s, (rz - rd / 2) * s, rw * s, rd * s); for (const r2 of M.S) { bx.fillStyle = r2[4] === 'mosque' ? '#1f5a48' : r2[4] === 'shop' ? '#1f6b3a' : r2[4] === 'car' || r2[4] === 'dump' ? '#3a3a3a' : '#4a3e32'; bx.fillRect(r2[0] * s, r2[1] * s, (r2[2] - r2[0]) * s, (r2[3] - r2[1]) * s); } for (const sh of M.SHOPS) { bx.fillStyle = '#3fd07a'; bx.fillRect(sh.x0 * s, sh.z0 * s, (sh.x1 - sh.x0) * s, (sh.z1 - sh.z0) * s); } }); ZD.miniBg = b; }
    x.drawImage(ZD.miniBg, 0, 0); for (const o of Object.values(ZD.zs)) { x.fillStyle = o.k === 'x' ? '#ffd84a' : o.k === 'k' || o.k === 'g' || o.k === 's' ? '#ff2a1a' : o.k === 'm' ? '#7aff3a' : o.k === 'c' ? '#5a1010' : '#b01010'; x.beginPath(); x.arc(o.x * s, o.z * s, 'kmgs'.includes(o.k) ? 4.5 : 2, 0, 7); x.fill(); }
    for (const id in ZD.dropM) { const g2 = ZD.dropM[id], k = g2.userData.k; if (k === 'part' || k === 'note') { x.fillStyle = k === 'part' ? (Math.floor(t / 400) % 2 ? '#ff8a1a' : '#ffd080') : '#e8dcc0'; x.fillRect(g2.position.x * s - 2.5, g2.position.z * s - 2.5, 5, 5); } }
    if (g.mode === 'escape' && g.got >= 3) { x.strokeStyle = Math.floor(t / 300) % 2 ? '#ffc928' : '#fff'; x.lineWidth = 2; const mc = M.meta.car; x.strokeRect(mc[0] * s - 2, mc[1] * s - 2, (mc[2] - mc[0]) * s + 4, (mc[3] - mc[1]) * s + 4); }
    if (g.drive && g.drive.ex) { x.fillStyle = Math.floor(t / 300) % 2 ? '#3aff7a' : '#fff'; x.beginPath(); x.arc(g.drive.ex[0] * s, g.drive.ex[1] * s, 5, 0, 7); x.fill(); }
    if (g.mode === 'stand') { x.fillStyle = '#ffc928'; x.beginPath(); x.arc(M.meta.obj[0] * s, M.meta.obj[1] * s, 3.5, 0, 7); x.fill(); }
    if (ZD.crateFlare) { x.fillStyle = Math.floor(t / 300) % 2 ? '#ff4040' : '#fff'; x.fillRect(ZD.crateFlare[0] * s - 3, ZD.crateFlare[1] * s - 3, 6, 6); }
    for (const id in ZD.ents) { const e = ZD.ents[id]; x.fillStyle = id === S.me ? '#ffc928' : e.st === 1 ? '#ff7ad8' : '#7fd6ff'; x.beginPath(); x.arc(e.x * s, e.z * s, 3.5, 0, 7); x.fill(); } }
}

// ================= التحميل =================
async function zdLoad() {
  if (ZD.loading) return ZD.loading;
  return ZD.loading = (async () => {
    const bar = p => { const e = document.getElementById('zdBar'); if (e) e.style.width = Math.round(p * 100) + '%'; };
    bar(.1);
    const [T, U] = await Promise.all([import('./vendor/three.module.min.js'), import('./vendor/BufferGeometryUtils.js')]);
    ZD.T = T; ZD.U = U; ZD.mats = {}; ZD.hq = !isMob(); bar(.3);
    try { ZD.KIT = await import('./zkit.js'); await ZD.KIT.load(); ZD.kitOk = true; ZD.charsOk = true; } catch (e) { console.warn('kit', e); ZD.kitOk = false; }
    if (!ZD.kitOk) try { ZD.HC = await import('./haunt-chars.js'); await ZD.HC.load(); ZD.charsOk = true; } catch (e) { console.warn('chars', e); ZD.charsOk = false; }
    bar(.7);
    const r = ZD.r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, isMob() ? 1.2 : 1.5)); r.shadowMap.enabled = ZD.hq; r.shadowMap.type = T.PCFSoftShadowMap; r.outputColorSpace = T.SRGBColorSpace; r.domElement.className = 'zdcv';
    zdTextures(); ZD.mapId = ZD.builtMap = (zdg() || {}).map || 'hara'; zdBuild(); bar(.9); try { zdZombiePool(); } catch (e) { console.warn('zpool', e); ZD.zpool = null; }
    bar(1); return true;
  })();
}
function zdRebuild(id) { // خريطة ثانية: نبني المشهد من جديد
  const old = ZD.scene; ZD.mapId = id; ZD.builtMap = id;
  for (const k of ['jeep', 'jeepAt', 'mk', 'exitB', 'rain', 'wx', 'miniBg', 'crateM', 'crateFlare', 'near', 'lsT', 'fogC', 'fogD']) ZD[k] = null; ZD.trapM = {};
  zdBuild(); try { zdZombiePool(); } catch (e) { console.warn('zpool', e); ZD.zpool = null; } ZD.cw = 0;
  if (old) old.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  ZD.ents = {}; ZD.zs = {}; ZD.dying = []; ZD.dogs = {};
}
function renderZombie(body) {
  if (body.dataset.built !== 'zombie' || !document.getElementById('zdW')) { zdUI(body); ZD.gsig = ''; }
  const g = zdg(); if (!g) return;
  if (ZD.gid !== g.id) { ZD.gid = g.id; ZD.placed = false; ZD.cx = null; ZD.crateFlare = null; ZD.endClip = null; ZD.recFreeze = 0; ZD.endAt = 0; ZD.silent = 0; ZD.stopped = 0; zdRecStop(); if (ZD.trapM) { for (const id in ZD.trapM) ZD.scene && ZD.scene.remove(ZD.trapM[id]); ZD.trapM = {}; } if (ZD.scene) { for (const id in ZD.ents) ZD.scene.remove(ZD.ents[id].g); ZD.ents = {}; for (const o of Object.values(ZD.zs).concat(ZD.dying)) if (o.slot) { o.slot.g.visible = false; o.slot.zid = null; o.slot.dying = false; } ZD.zs = {}; ZD.dying = []; for (const id in ZD.dogs || {}) ZD.scene.remove(ZD.dogs[id].g); ZD.dogs = {}; } try { const lk = JSON.parse(localStorage.getItem('tarteeb-look')); if (lk) send({ t: 'look', v: lk }); } catch {} }
  ZD.bt = Date.now() + (g.breakIn || 0); ZD.stAt = Date.now();
  document.body.classList.add('zdark');
  zdLoad().then(() => {
    const w = document.getElementById('zdW'); if (!w) return;
    if ((g.map || 'hara') !== ZD.builtMap) zdRebuild(g.map || 'hara');
    if (ZD.r.domElement.parentNode !== w) { w.prepend(ZD.r.domElement); ZD.cw = 0; }
    const ld = document.getElementById('zdLoad'); if (ld) ld.hidden = true;
    zdLoadSounds(); zdAmb();
    if (!ZD.raf && !ZD.stopped) { ZD.last = 0; ZD.raf = requestAnimationFrame(zdFrame); }
    if (S.phase === 'play' && !g.win) zdRecStart();
  }).catch(e => { const ld = document.getElementById('zdLoad'); if (ld) ld.innerHTML = '<b>ما قدرنا نحمّل الثري دي على جهازك</b>'; console.error(e); });
}
window.net_zombie = net_zombie; window.renderZombie = renderZombie;
