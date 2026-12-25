// راس الملف: صحن فيه صورتك والشروخ والذهب، حوله حلقة ربعك، وتحته سدو آخر 28 يوم.
// البيانات من plate.js بالسيرفر (u.pl). الصحن 3D من vendor/three، ولو الجهاز ما يشغّله يبقى مرسوم مسطّح.
(() => {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, N = 1024, CR = '#f3e7cd', CR0 = CR, BK = '#1b1512', nacreOf = u => !!(u.eq && u.eq.pl === 'pl:nacre'); // صحن الصدف (هدية الباس)
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const PAL = [['#1d5c8c', '#123f6b', '#0c2c50', '#0a2140', '#c4532e'], ['#2f8a72', '#1c6554', '#124538', '#0c3329', '#e0a12c'], ['#a63a2c', '#82261d', '#5c1712', '#45100d', '#e9c877'], ['#6a4a9c', '#4b3178', '#332056', '#251541', '#e58b3a'], ['#2391a3', '#176a7c', '#0f4856', '#0a3440', '#e8743b']];
  const FC = ['#e4623a', '#f1e2b8', '#63b7a4', '#d99a2e', '#c8d6c0', '#d9756a'], GC = ['#c3272b', '#e08a1e', '#2f7d55', '#2a5bb0', '#8a3b8f', '#1f8f97', '#b8452f', '#5a6b2a'];
  const ago = d => d <= 0 ? 'اليوم' : d === 1 ? 'أمس' : d === 2 ? 'قبل يومين' : d <= 10 ? `قبل ${d} أيام` : `قبل ${d} يوم`;
  const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // نقشة اليوم حسب اللعبة: 4 أشكال و8 ألوان
  const knot = (g, i, j) => { const h = hash(g), c = GC[(h >>> 3) % 8], k = h % 4, m = i % 10, a = Math.abs(m - 4.5); return k === 0 ? (a < (j % 10) / 2 ? CR : c) : k === 1 ? ((j + Math.floor(Math.abs(m - 5))) % 5 < 2 ? BK : c) : k === 2 ? (a + Math.abs(j - 4.5) < 2.2 ? '#e0b04a' : a + Math.abs(j - 4.5) < 4.6 ? CR : c) : ((m >> 1) + (j >> 1)) % 2 ? CR : c; };
  const thread = (x, px, py, w, h, c, up) => { x.fillStyle = c; x.fillRect(px, py, w + .4, h + .4); x.fillStyle = up ? '#ffffff2b' : '#0000002e'; x.fillRect(px, py, w, h * .42); };

  // ===== رسم الصحن على صورة (لون، ومعدن وخشونة، وبروز) =====
  function plateArt(u, pic) {
    const nc = nacreOf(u), CR = nc ? '#c08a2a' : CR0, x = mk(N), c = N / 2, p = nc ? ['#fdeef6', '#e6d6f4', '#cfe8ee', '#f0cfe0', '#d9a43a'] : PAL[u.team ? 0 : hash(u.pid) % PAL.length], g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, p[0]); g.addColorStop(.55, p[1]); g.addColorStop(.8, p[2]); g.addColorStop(1, p[3]); x.fillStyle = g; x.fillRect(0, 0, N, N); if (nc) for (let i = 0; i < 26; i++) { x.save(); x.translate(c, c); x.rotate(i * 2.4); x.globalAlpha = .16; x.fillStyle = ['#ffb3dc', '#a9e8ff', '#c9ffd9', '#ffe9a8', '#cdb6ff'][i % 5]; x.beginPath(); x.ellipse(0, 150 + i * 14, 300, 46 + i % 4 * 16, .3, 0, TAU); x.fill(); x.restore(); } x.save(); x.translate(c, c); x.strokeStyle = CR;
    for (const [q, w] of [[438, 7], [330, 5], [316, 2]]) { x.lineWidth = w; x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); }
    for (let i = 0; i < 36; i++) { x.save(); x.rotate(i / 36 * TAU); x.fillStyle = CR; x.beginPath(); x.moveTo(-30, -344); x.lineTo(30, -344); x.lineTo(0, -396); x.fill(); x.fillStyle = p[4]; x.beginPath(); x.moveTo(13, -422); x.lineTo(61, -422); x.lineTo(37, -380); x.fill(); x.restore(); }
    x.beginPath(); x.arc(0, 0, 216, 0, TAU); x.save(); x.clip(); if (pic) { const s = Math.max(432 / pic.width, 432 / pic.height); x.drawImage(pic, -pic.width * s / 2, -pic.height * s / 2, pic.width * s, pic.height * s); } else { x.fillStyle = (u.lc && u.lc.h) || '#ff9aa8'; x.fillRect(-216, -216, 432, 432); x.fillStyle = '#16130f'; x.font = '400 270px Lalezar,Tajawal,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...String(u.n || '؟').trim()][0] || '؟', 0, 22); } x.restore(); x.lineWidth = 10; x.stroke(); x.restore(); return x.canvas;
  }
  function crack(q) {
    const r = rng(q.s), c = N / 2, a0 = hash(q.p) % 628 / 100 + (r() - .5) * .9, L = [];
    const go = (px, py, a, len, d0, w) => { const P = [[px, py, d0]]; let d = d0; while (len > 0) { const s = 12 + r() * 24; a += (r() - .5) * .75; px += Math.cos(a) * s; py += Math.sin(a) * s; d += s; len -= s; const z = Math.hypot(px - c, py - c); if (z > c || z < 226) break; P.push([px, py, d]); if (w > 1 && r() < .16 && len > 90) go(px, py, a + (r() < .5 ? -1 : 1) * (.6 + r() * .6), len * .55 * r() + 60, d, w * .6); } L.push({ P, w }); };
    go(c + Math.cos(a0) * c * .985, c + Math.sin(a0) * c * .985, a0 + Math.PI + (r() < .5 ? -1 : 1) * (.5 + r() * .5), 480 + r() * 330, 0, 3.6); return { q, L, max: Math.max(1, ...L.map(l => l.P[l.P.length - 1][2])), p: 1, g: q.x ? 1 : 0 };
  }
  const line = (x, l, d) => { x.beginPath(); l.P.forEach((p, i) => { if (!i) return x.moveTo(p[0], p[1]); const o = l.P[i - 1]; if (o[2] > d) return; const k = clamp((d - o[2]) / (p[2] - o[2])); x.lineTo(mix(o[0], p[0], k), mix(o[1], p[1], k)); }); x.stroke(); };
  function paint(A) {
    const { col: a, mr: b, bp: h } = A; a.drawImage(A.base, 0, 0); b.fillStyle = 'rgb(0,62,0)'; b.fillRect(0, 0, N, N); h.fillStyle = '#808080'; h.fillRect(0, 0, N, N); for (const x of [a, b, h]) x.lineCap = x.lineJoin = 'round';
    for (const q of A.cr) for (const l of q.L) { const d = q.p * q.max; for (const [x, w, s] of [[a, 7, '#d9cdb52e'], [a, 3, '#05080c'], [b, 3, 'rgb(0,240,0)'], [h, 3, '#000']]) { x.lineWidth = l.w + w; x.strokeStyle = s; line(x, l, d); } if (q.g > 0) { const e = q.g * q.max, w = l.w * 3.3 + 3; for (const [x, z, s] of [[a, w, '#ffc24a'], [b, w, 'rgb(0,58,255)'], [h, w, '#b0b0b0'], [h, w * .55, '#f4f4f4']]) { x.lineWidth = z; x.strokeStyle = s; line(x, l, e); } } }
    (A.tx || []).forEach(t => t.needsUpdate = true);
  }

  // ===== الصحن 3D =====
  async function build3d(A, gl) {
    const T = await import('./vendor/three.module.min.js'); if (!gl.isConnected) return null;
    const R = new T.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'low-power' }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.45; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0, 0);
    const s = new T.Scene(), c = new T.PerspectiveCamera(32, 1, .1, 60), pm = new T.PMREMGenerator(R), es = new T.Scene(); es.background = new T.Color('#3a3128');
    for (const [q, k, p, z] of [['#fff4dc', 11, [0, 9, 1.5], [7, 3]], ['#ffd9a0', 6, [-7, 1, 3], [2, 7]], ['#bcd4ff', 5, [7, 2, 2], [2, 6]], ['#fff', 6, [-3.5, 7, 7], [2.4, .5]]]) { const m = new T.Mesh(new T.PlaneGeometry(...z), new T.MeshBasicMaterial({ color: new T.Color(q).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); }
    const env = pm.fromScene(es, .03); s.environment = env.texture; s.environmentIntensity = 1.35;
    A.tx = [A.col, A.mr, A.bp].map(q => { const t = new T.CanvasTexture(q.canvas); t.anisotropy = 4; return t; }); A.tx[0].colorSpace = T.SRGBColorSpace;
    const pr = [[0, 0], [.9, 0], [1.35, .03], [1.6, .16], [1.76, .3], [2.2, .42], [2.3, .47], [2.34, .43], [2.3, .37], [1.8, .2], [1.5, -.08], [1.1, -.14], [1.05, -.26], [.95, -.26], [.9, -.14], [0, -.14]], cu = new T.CatmullRomCurve3(pr.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal').getPoints(110).map(p => new T.Vector2(Math.max(0, p.x), p.y)), g = new T.LatheGeometry(cu, 128), P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 4.72 + .5, .5 - P.getZ(i) / 4.72);
    const m = new T.MeshPhysicalMaterial({ map: A.tx[0], metalnessMap: A.tx[1], roughnessMap: A.tx[1], bumpMap: A.tx[2], bumpScale: 2.2, metalness: 1, roughness: 1, clearcoat: .7, clearcoatRoughness: .12, side: T.DoubleSide, ...(A.nc ? { iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 520], roughness: .7, clearcoat: 1 } : {}) }), o = new T.Mesh(g, m); o.rotation.x = Math.PI / 2; o.castShadow = o.receiveShadow = true; const G = new T.Group(); G.add(o); s.add(G);
    const wall = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .3 })); wall.position.z = -.75; wall.receiveShadow = true; s.add(wall);
    const l = new T.DirectionalLight('#fff0d6', 7); l.position.set(-2.2, 3.4, 9); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const k = l.shadow.camera; k.left = k.bottom = -4; k.right = k.top = 4; l.shadow.radius = 6; l.shadow.normalBias = .02; s.add(l);
    return { draw(w, h, d, cy, rx, ry, glow) { if (this.w !== w || this.h !== h) { this.w = w; this.h = h; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); c.aspect = w / h; } const tn = Math.tan(16 * Math.PI / 180), u = d / 4.68; c.position.set(0, (cy - h / 2) / u, h / (2 * tn * u)); c.updateProjectionMatrix(); G.rotation.set(rx, ry, 0); l.intensity = 7 + 9 * glow; R.render(s, c); }, free() { env.dispose(); pm.dispose(); g.dispose(); m.dispose(); A.tx.forEach(t => t.dispose()); es.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); R.dispose(); R.forceContextLoss && R.forceContextLoss(); } };
  }

  // ===== الراس كامل =====
  // h = العنصر، u = الملف، o = {mine, gname, patch(i), open(pid)}
  window.plHero = async (h, u, o) => {
    const pl = u.pl || { ck: [], fr: [], wv: [] }, box = h.querySelector('.ph-st'), cv = h.querySelector('.ph-2d'), gl = h.querySelector('.ph-gl'), lm = h.querySelector('.ph-lm'), say = h.querySelector('.ph-say'), ls = h.querySelector('.ph-ls'), x = cv.getContext('2d'), me = o.mine;
    const gold = pl.ck.filter(q => q.x).length, open = pl.ck.length - gold; let W = 0, H = 0, D = 1, G = null, three = null, rx = -.36, ry = .2, tx = rx, ty = ry, glow = 0, busy = 0, act = 0, raf = 0, last = 0, seen = true, hold = 0; const hit = [];
    const tell = (t, b, f) => { say.textContent = t; if (b) { const e = document.createElement('button'); e.type = 'button'; e.textContent = b; e.onclick = f; say.append(' ', e); } };
    const rest = () => tell(pl.ck.length ? (open ? `${gold} من ${pl.ck.length} شروخ صارت ذهب` : pl.ck.length === 1 ? 'شرخ واحد، وصار ذهب' : `كل الشروخ صارت ذهب`) : pl.fr.length ? 'الصحن سليم، ما انكسر للحين' : me ? 'العب مع ربعك ويطلعون على الحلقة' : 'ما لعب مع أحد هالشهر');
    rest();
    const A = { base: null, col: mk(N), mr: mk(N), bp: mk(N), cr: pl.ck.map(crack), tx: null, nc: nacreOf(u) }; let pic = null;
    if (u.a) pic = await new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); setTimeout(() => r(null), 3500); i.src = u.a; });
    if (!cv.isConnected) return; try { await document.fonts.load('400 40px Lalezar', 'أ'); } catch {} if (!cv.isConnected) return; A.base = plateArt(u, pic); try { A.base.getContext('2d').getImageData(0, 0, 1, 1); } catch { A.base = plateArt(u, null); pic = null; }
    if (u.a && !pic) { const i = new Image(); i.className = 'ph-av'; i.alt = ''; i.src = u.a; i.onerror = () => i.remove(); box.append(i); } // صورة ما تسمح ننسخها: نحطها فوق الصحن
    // آخر مرة فتحت ملفك: لو صار شي جديد نوريك إياه يتحرك
    const Qn = []; if (me) { let L = null; try { L = JSON.parse(localStorage.getItem('tarteeb-plate') || 'null'); } catch {} if (L) A.cr.forEach(q => { if (!(q.q.s in L)) { q.p = 0; if (q.g) { q.g = 0; Qn.push([q, 'p'], [q, 'g']); } else Qn.push([q, 'p']); } else if (q.g && !L[q.q.s]) { q.g = 0; Qn.push([q, 'g']); } }); try { localStorage.setItem('tarteeb-plate', JSON.stringify(Object.fromEntries(pl.ck.map(q => [q.s, q.x])))); } catch {} if (calm) { A.cr.forEach(q => { q.p = 1; q.g = q.q.x; }); Qn.length = 0; } }
    paint(A);

    const ring = () => {
      const { cx, cy, r, ri } = G; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = '#0004'; x.beginPath(); x.arc(cx + 3, cy + 7, r + 1, 0, TAU); x.fill();
      const g = x.createConicGradient ? x.createConicGradient(.6, cx, cy) : x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); ['#7a5418', '#f3d58a', '#a8782a', '#5f4012', '#e6bf68', '#8d6420', '#f7e0a0', '#7a5418'].forEach((c, i, L) => g.addColorStop(i / (L.length - 1), c)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.fillStyle = '#1a0f0a'; x.beginPath(); x.arc(cx, cy, ri, 0, TAU); x.fill();
      x.strokeStyle = '#2a1a04'; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU - Math.PI / 2, n = i % 7 ? 7 : 12; x.lineWidth = i % 7 ? 1 : 3; x.beginPath(); x.moveTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); x.lineTo(cx + Math.cos(a) * (r - n), cy + Math.sin(a) * (r - n)); x.stroke(); }
      if (!three) { x.save(); x.beginPath(); x.arc(cx, cy, ri * .9, 0, TAU); x.clip(); x.drawImage(A.col.canvas, cx - ri * .9, cy - ri * .9, ri * 1.8, ri * 1.8); x.restore(); }
      // مكان كل واحد = كم يوم من آخر مرة لعبتوا. لو قربوا من بعض نباعد بينهم
      const z = Math.max(16, r * .125), md = z * 2.15 / ((r + ri) / 2), L = pl.fr.map((f, i) => ({ f, c: FC[i % 6], a: (f.d + .5) / 28 * TAU })).sort((a, b) => a.a - b.a); for (let k = 0; k < 8; k++) for (let i = 1; i < L.length; i++) { const q = md - (L[i].a - L[i - 1].a); if (q > 0) L[i].a += q; } if (L.length > 1) { const q = L[L.length - 1].a - L[0].a - (TAU - md); if (q > 0) L.forEach((e, i) => e.a = L[0].a + i * (TAU - md) / (L.length - 1)); }
      hit.length = 0; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const e of L) { const a = e.a - Math.PI / 2, q = (r + ri) / 2, X = cx + Math.cos(a) * q, Y = cy + Math.sin(a) * q; x.fillStyle = '#0006'; x.beginPath(); x.arc(X + 1.5, Y + 3, z, 0, TAU); x.fill(); x.fillStyle = e.c; x.beginPath(); x.arc(X, Y, z, 0, TAU); x.fill(); x.fillStyle = '#1a120a'; let t = [...e.f.n.trim().split(/\s+/)[0]].slice(0, 8).join(''), s = z * .8; do { x.font = `800 ${s}px Tajawal,sans-serif`; s -= .5; } while (x.measureText(t).width > z * 1.75 && s > 8); x.fillText(t, X, Y + 1); hit.push([X, Y, z + 6, e.f]); }
    };
    const loom = () => {
      const w = lm.clientWidth, hh = lm.clientHeight, c = lm.getContext('2d'); lm.width = w * D; lm.height = hh * D; c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#1a0a08'; c.fillRect(0, 0, w, hh); const dw = w / 28, cw = dw / 5, ch = hh / 10;
      pl.wv.forEach((v, i) => { const X = w - (i + 1) * dw; if (!v || v === 1) { c.strokeStyle = v ? '#d9c7a0aa' : '#d9c7a033'; c.lineWidth = 1; for (let j = 0; j < 3; j++) { const q = X + (j + .5) * dw / 3; c.beginPath(); c.moveTo(q, 0); c.quadraticCurveTo(q + (v ? (j - 1) * 3 : 0), hh / 2, q, hh); c.stroke(); } return; } const by = v.by && FC[hash(v.by) % 6]; for (let j = 0; j < 10; j++) for (let k = 0; k < 5; k++) thread(c, X + k * cw, j * ch, cw, ch, by ? (j % 5 ? by : CR) : knot(v, j, k * 2 + (k > 2 ? 1 : 0)), (j + k) & 1); });
    };
    const fit = () => { const w = box.clientWidth, hh = box.clientHeight; if (!w || (w === W && hh === H)) return; W = w; H = hh; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; const r = Math.min(W * .44, (H - 20) / 2); G = { cx: W / 2, cy: H / 2 - 2, r, ri: r * .83 }; box.style.setProperty('--av', r * .62 + 'px'); ring(); loom(); wake(1); };
    const wake = s => { act = Math.max(act, s); if (!raf && cv.isConnected) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    // نرسم بس وقت الحركة. إذا هدا الصحن نوقف عشان البطارية
    const loop = n => {
      raf = 0; if (!cv.isConnected) return stop(); const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; act -= dt; glow = Math.max(0, glow - dt * .8);
      if (!busy && Qn.length && three && seen) { const [q, k] = Qn.shift(); busy = { q, k, t: 0 }; tell(k === 'p' ? `انكسرت من ${q.q.n}` : `أخذت ثارك من ${q.q.n}`); try { sfx.play(k === 'p' ? 'k/impact-medium-firm' : 'k/shimmer-long-soft', { gain: .6 }); } catch {} }
      if (busy) { busy.t += dt / (busy.k === 'p' ? .55 : 1.8); const k = clamp(busy.t); busy.q[busy.k] = busy.k === 'p' ? 1 - (1 - k) ** 3 : k * k * (3 - 2 * k); paint(A); if (k >= 1) { if (busy.k === 'g') glow = 1; busy = 0; act = 2; if (!Qn.length) setTimeout(() => cv.isConnected && rest(), 2200); } }
      if (!hold) { tx += (-.36 - tx) * dt * 1.6; ty += (.2 - ty) * dt * 1.6; } rx += (tx - rx) * Math.min(1, dt * 12); ry += (ty - ry) * Math.min(1, dt * 12); if (three && seen) three.draw(W, H, G.ri * 1.8, G.cy, rx, ry, glow); if (act > 0 || busy || Qn.length && three || hold) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(fit), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(.2); }), stop = () => { ro.disconnect(); io.disconnect(); if (three) { three.free(); three = null; } };
    ro.observe(box); io.observe(box); fit();
    const gone = new MutationObserver(() => { if (!cv.isConnected || (cv.closest('#meOv') || {}).hidden) { gone.disconnect(); stop(); } }); const mo = document.getElementById('meOv'); if (mo) gone.observe(mo, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    build3d(A, gl).then(t => { if (!t) return; if (!cv.isConnected) return t.free(); three = t; gl.classList.add('on'); ring(); wake(3); }).catch(e => { console.warn('plate', e && e.message); A.cr.forEach(q => { q.p = 1; q.g = q.q.x; }); Qn.length = 0; paint(A); ring(); });

    // اللمس: يمين ويسار يلف الصحن، والضغطة على واحد أو على الصحن
    let P = null; box.onpointerdown = e => { P = { x: e.clientX, y: e.clientY, m: 0 }; }; box.onpointermove = e => { if (!P) return; const dx = e.clientX - P.x, dy = e.clientY - P.y; P.m += Math.abs(dx) + Math.abs(dy); P.x = e.clientX; P.y = e.clientY; if (P.m > 6) { if (!hold) { hold = 1; try { box.setPointerCapture(e.pointerId); } catch {} } ty = clamp(ty + dx * .008, -.95, .95); tx = clamp(tx + dy * .008, -.95, .95); wake(3); } };
    box.onpointerup = e => { const q = P; P = null; hold = 0; wake(3); if (!q || q.m > 6) return; const b = box.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top, f = hit.find(k => Math.hypot(X - k[0], Y - k[1]) < k[2]); if (f) return tell(`${f[3].n}: ${f[3].c === 1 ? 'جولة وحدة' : f[3].c === 2 ? 'جولتين' : f[3].c <= 10 ? f[3].c + ' جولات' : f[3].c + ' جولة'} سوا، آخرها ${ago(f[3].d)}`, 'شوف ملفه', () => o.open(f[3].p)); if (Math.hypot(X - G.cx, Y - G.cy) < G.ri) list(); }; box.onpointercancel = () => { P = null; hold = 0; wake(2); };
    const list = () => { if (!pl.ck.length) return rest(); ls.hidden = !ls.hidden; if (ls.hidden) return; ls.textContent = ''; for (const q of pl.ck.slice().reverse()) { const b = document.createElement('button'); b.type = 'button'; b.className = q.x ? 'g' : ''; const t = document.createElement('b'), s = document.createElement('small'), i = document.createElement('i'); t.textContent = q.n; s.textContent = `${o.gname(q.g)}، ${ago(q.d)}`; i.textContent = q.x ? 'صار ذهب' : me ? 'ينتظر ثارك' : 'للحين مكسور'; b.append(t, s, i); b.onclick = () => o.open(q.p); ls.append(b); } };
    h.querySelector('.ph-btn') && (h.querySelector('.ph-btn').onclick = list);
    lm.onclick = e => { const b = lm.getBoundingClientRect(), i = clamp(Math.floor((b.right - e.clientX) / b.width * 28), 0, 27), v = pl.wv[i]; if (!v) return tell(i ? `${ago(i)}: قبل ما يبدأ السدو` : 'اليوم: ما فيه جولات للحين'); if (v.by) return tell(`${ago(i)}: رقعة من ${v.by}`); if (v !== 1) return tell(`${ago(i)}: ${o.gname(v)}`); if (me) return tell(`${ago(i)}: يوم غياب. يرقّعه واحد من ربعك من ملفك`); tell(`${ago(i)}: يوم غياب.`, 'رقّعه', async ev => { ev.target.disabled = true; const r = await o.patch(i); if (r.err) return tell(r.err); pl.wv = r.pl.wv; loom(); tell(`رقّعته، وباقي لك ${r.left === 1 ? 'رقعة وحدة' : r.left ? r.left + ' رقعات' : 'ولا رقعة'} هالأسبوع`); try { sfx('chime'); } catch {} }); };
  };
})();
