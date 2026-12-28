// ===== خامات المدينة: كلها مرسومة بالكود (ما فيه صور تنحمّل) + السما والموية =====
import * as T from '../vendor/three.module.min.js';

export function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

// ضجيج يتكرر على الحواف (عشان الخامة تنرصّ بدون خط)
function noiseTile(n, per, seed) {
  const r = rng(seed), G = new Float32Array(per * per); for (let i = 0; i < G.length; i++) G[i] = r();
  const o = new Float32Array(n * n), f = per / n;
  for (let y = 0; y < n; y++) { const fy = y * f, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty), a = iy % per * per, b = (iy + 1) % per * per;
    for (let x = 0; x < n; x++) { const fx = x * f, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx), c = ix % per, d = (ix + 1) % per; const p = G[a + c] + (G[a + d] - G[a + c]) * sx, q = G[b + c] + (G[b + d] - G[b + c]) * sx; o[y * n + x] = p + (q - p) * sy; } }
  return o;
}
export function fbm(n, per, oct, seed) { const o = new Float32Array(n * n); let a = .5, t = 0; for (let k = 0; k < oct; k++) { const m = noiseTile(n, per << k, seed + k * 13); for (let i = 0; i < o.length; i++) o[i] += m[i] * a; t += a; a *= .5; } for (let i = 0; i < o.length; i++) o[i] /= t; return o; }

// من ارتفاع + لون → خامة لون + نتوء + خشونة
export function make(n, fn, { bump = 2, rep = 1 } = {}) {
  const H = new Float32Array(n * n), C = new Uint8ClampedArray(n * n * 4), R = new Uint8ClampedArray(n * n * 4), out = [0, 0, 0, 0, 0];
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { fn(x / n, y / n, i, out); H[i] = out[0]; C[i * 4] = out[1]; C[i * 4 + 1] = out[2]; C[i * 4 + 2] = out[3]; C[i * 4 + 3] = 255; const g = out[4] * 255; R[i * 4] = 255; R[i * 4 + 1] = g; R[i * 4 + 2] = 0; R[i * 4 + 3] = 255; }
  const NM = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * bump * n / 256, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * bump * n / 256, l = 1 / Math.hypot(dx, dy, 1); NM[i * 4] = (-dx * l * .5 + .5) * 255; NM[i * 4 + 1] = (dy * l * .5 + .5) * 255; NM[i * 4 + 2] = (l * .5 + .5) * 255; NM[i * 4 + 3] = 255; }
  const tx = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(d, n, n), 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: tx(C, true), normalMap: tx(NM), roughnessMap: tx(R) };
}
const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const mixc = (o, a, b, t) => { o[1] = a[0] + (b[0] - a[0]) * t; o[2] = a[1] + (b[1] - a[1]) * t; o[3] = a[2] + (b[2] - a[2]) * t; };

export const U = { night: { value: 0 }, lit: { value: 0 }, time: { value: 0 }, wet: { value: 0 }, wind: { value: 1 }, sunDir: { value: new T.Vector3(0, 1, 0) } };
let LIB = null;
export function mats(low) {
  if (LIB) return LIB;
  const n = low ? 256 : 512, f4 = fbm(n, 4, 5, 3), f8 = fbm(n, 8, 5, 21), f16 = fbm(n, 16, 4, 77), M = {};
  const std = (t, o) => new T.MeshStandardMaterial({ vertexColors: true, ...t, ...o });
  // حجر مقصوص: صفوف متبادلة، وكل حجر درجته
  { const A = hex(0xbfb9bd), B = hex(0x8f93a6), W = 4, RW = 8; const r = rng(5), tone = Array.from({ length: 64 }, () => r());
    M.stone = std(make(n, (u, v, i, o) => { const row = v * RW | 0, uu = (u * W + (row % 2) * .5) % W, c = uu | 0, x = uu - c, y = v * RW - row, e = Math.min(Math.min(x, 1 - x) * 2, Math.min(y, 1 - y)), j = clamp((e - .035) / .06), t = tone[(row * 7 + c * 3) % 64]; o[0] = j * .5 + f8[i] * .28; mixc(o, A, B, clamp(t * .7 + (f4[i] - .5) * 1.1)); const k = .62 + j * .38; o[1] *= k; o[2] *= k; o[3] *= k * 1.02; o[4] = .72 + (1 - j) * .2 + (f16[i] - .5) * .2; }, { bump: 3.2 }), { roughness: 1, normalScale: new T.Vector2(.9, .9) }); }
  // رخام لؤلؤي بعروق نحاسية خفيفة
  { const A = hex(0xe3e0e4), B = hex(0xaeb3c6), G = hex(0xa98350);
    M.marble = std(make(n, (u, v, i, o) => { const w = Math.abs(Math.sin((u * 2 + v * 3 + (f4[i] - .5) * 3.2) * Math.PI * 2)), a = Math.pow(1 - w, 9), w2 = Math.abs(Math.sin((u * 3 - v * 2 + (f8[i] - .5) * 2.6 + .3) * Math.PI * 2)), b = Math.pow(1 - w2, 22); o[0] = .5 - a * .05; mixc(o, A, B, clamp(a * .8 + (f4[i] - .5) * .7)); const k = b * .55; o[1] += (G[0] - o[1]) * k; o[2] += (G[1] - o[2]) * k; o[3] += (G[2] - o[3]) * k; o[4] = .26 + (f16[i] - .5) * .16; }, { bump: 1 }), { roughness: 1 }); }
  // جدار مطلي ناعم
  { const A = hex(0xddd6d6), B = hex(0xbdb9c6); M.plaster = std(make(n, (u, v, i, o) => { o[0] = f16[i] * .5 + f4[i] * .4; mixc(o, A, B, clamp((f4[i] - .35) * 1.6)); o[4] = .86; }, { bump: 1.4 }), { roughness: 1 }); }
  // أرضية: نجمة ثمانية متكررة (رخام + فيروزي + نحاس)
  { const S = hex(0xb9bccb), D = hex(0x1d6670), L = hex(0x7f88a6), G = hex(0xb48a4a);
    M.star = std(make(n, (u, v, i, o) => { const q = 2, x = (u * q % 1) - .5, y = (v * q % 1) - .5, ax = Math.abs(x), ay = Math.abs(y), s = Math.min(Math.max(ax, ay), (ax + ay) * .7071), ln = (d, w) => clamp(1 - Math.abs(d) / w), cx = .5 - ax, cy = .5 - ay, dc = Math.max(cx, cy), dd = (cx + cy) * .7071, sc = Math.min(dc, dd); let c = S, gr = 0; if (s < .15) c = D; else if (s < .27) c = L; if (sc < .11) c = D; const e = Math.max(ln(s - .15, .009), ln(s - .27, .009), ln(sc - .11, .009)); o[0] = .5 - e * .25 + f16[i] * .06; mixc(o, c, hex(0xffffff), clamp((f8[i] - .5) * .5)); if (e > .1) { const k = e; o[1] += (G[0] - o[1]) * k; o[2] += (G[1] - o[2]) * k; o[3] += (G[2] - o[3]) * k; } o[4] = c === D ? .24 : .38 + (f8[i] - .5) * .3; }, { bump: 2 }), { roughness: 1 }); }
  // بلاط الممرات
  { const A = hex(0xa9a7b4), B = hex(0x7c8094), r = rng(9), tone = Array.from({ length: 81 }, () => r()); M.pave = std(make(n, (u, v, i, o) => { const q = 6, X = u * q, Y = v * q, a = (X + Y) , b = (X - Y + q), ia = Math.floor(a), ib = Math.floor(b), x = a - ia, y = b - ib, e = Math.min(x, 1 - x, y, 1 - y), j = clamp((e - .03) / .06), t = tone[((ia % q + q) % q) * 9 + ((ib % q + q) % q)]; o[0] = j * .4 + f8[i] * .25; mixc(o, A, B, clamp(t * .75 + (f4[i] - .5) * .9)); const k = .66 + j * .34; o[1] *= k; o[2] *= k; o[3] *= k; o[4] = .6 + (f16[i] - .5) * .3; }, { bump: 2.6 }), { roughness: 1 }); }
  // سقف فيروزي مزجّج (حراشف)
  { const A = hex(0x1f7f85), B = hex(0x0e4f63), C = hex(0x3fb3a8), r = rng(31), tone = Array.from({ length: 97 }, () => r()); M.roof = std(make(n, (u, v, i, o) => { const q = 8, Y = v * q, best = [0, 0]; let h = -1, t = 0; for (let k = 0; k < 2; k++) { const row = Math.floor(Y) - k, X = u * q + (row & 1) * .5, cx = Math.floor(X), dx = X - cx - .5, dy = Y - row; const lim = 1 + Math.sqrt(Math.max(0, .25 - dx * dx)) * 1.1 - .1; if (dy < lim) { h = 1 - dy * .42 - k * .02; t = tone[(((row + q) % q) * 11 + (cx % q)) % 97]; if (lim - dy < .06) h -= .3; break; } } if (h < 0) h = .1; o[0] = h * .8; mixc(o, A, B, clamp(t * 1.1)); if (t > .86) mixc(o, C, A, .3); const k = .55 + h * .5; o[1] *= k; o[2] *= k; o[3] *= k; o[4] = .2 + t * .16; }, { bump: 3 }), { roughness: 1 }); }
  { const A = hex(0x7d5233), B = hex(0x55341f); M.wood = std(make(n, (u, v, i, o) => { const p = Math.floor(u * 5), e = Math.min(u * 5 - p, 1 - u * 5 + p), g = Math.sin((v * 2 + f4[i] * 1.2 + p) * 40 + f16[i] * 6) * .5 + .5, j = clamp(e / .04); o[0] = j * .4 + g * .14; mixc(o, A, B, clamp(g * .5 + (p % 2) * .25)); const k = .55 + j * .45; o[1] *= k; o[2] *= k; o[3] *= k; o[4] = .62; }, { bump: 2 }), { roughness: 1 }); }
  { const A = hex(0x8d8f9c), B = hex(0x565b6e), G = hex(0x6f8a5c); M.rock = std(make(n, (u, v, i, o) => { const s = Math.abs(Math.sin((v * 7 + (f4[i] - .5) * 2.4) * Math.PI)), c = Math.pow(s, .5); o[0] = c * .6 + f8[i] * .8; mixc(o, B, A, clamp(o[0] * .85)); if (f4[i] > .58) { const k = clamp((f4[i] - .58) * 5) * .7; o[1] += (G[0] - o[1]) * k; o[2] += (G[1] - o[2]) * k; o[3] += (G[2] - o[3]) * k; } o[4] = .92; }, { bump: 5 }), { roughness: 1 }); }
  { const A = hex(0x5d7d4e), B = hex(0x4b6b48), C = hex(0x7d9560); M.grass = std(make(n, (u, v, i, o) => { o[0] = f16[i]; mixc(o, A, B, clamp((f4[i] - .25) * 1.6)); { const k = clamp((f16[i] - .5) * 2.4) * .5; o[1] += (C[0] - o[1]) * k; o[2] += (C[1] - o[2]) * k; o[3] += (C[2] - o[3]) * k; } o[4] = .95; }, { bump: 3 }), { roughness: 1 }); }
  // رخام البرج والبوابة: ينوّر بالليل نور خفيف
  M.spire = M.marble.clone(); M.spire.emissive = new T.Color(0xffc18a); M.spire.emissiveMap = M.marble.map; M.spire.emissiveIntensity = 0;
  M.brass = std({}, { color: 0xc79a55, metalness: 1, roughness: .28 });
  M.dark = std({}, { color: 0x232a3d, metalness: .4, roughness: .45 });
  M.cloth = std({}, { roughness: .9, side: T.DoubleSide });
  M.glass = std({}, { color: 0x1d3a55, roughness: .08, metalness: .6 });
  // شبابيك تولّع بالليل، ونور المصابيح، وطاقة البوابة
  M.win = new T.MeshStandardMaterial({ vertexColors: true, color: 0x31435f, emissive: 0xffb765, roughness: .2, metalness: .3 });
  M.lamp = new T.MeshStandardMaterial({ vertexColors: true, color: 0xfff1d6, emissive: 0xffcf8a, roughness: .5 });
  M.glow = new T.MeshBasicMaterial({ vertexColors: true });
  for (const k of ['star', 'pave', 'marble', 'spire', 'stone', 'roof']) wet(M[k]);
  for (const k in M) M[k].name = k;
  return LIB = M;
}
// المطر يخلّي الأرض تلمع بدل ما يكون طبقة فوق الشاشة
function wet(m) { m.onBeforeCompile = s => { s.uniforms.uWet = U.wet; s.fragmentShader = 'uniform float uWet;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, roughnessFactor*.3, uWet); diffuseColor.rgb *= 1.0 - uWet*.28;'); }; m.customProgramCacheKey = () => 'wet'; }

// ---------- أوراق الشجر ----------
export function leafTex(kind) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), fl = kind === 'flower', r = rng(fl ? 8 : 4);
  for (let i = 0; i < (fl ? 300 : 105); i++) {
    const a = r() * 6.283, d = Math.pow(r(), .6) * 104, px = N / 2 + Math.cos(a) * d, py = N / 2 + Math.sin(a) * d, k = i / (fl ? 300 : 105), L = 105 + k * 120 + r() * 30; x.save(); x.translate(px, py); x.rotate(a + (r() - .5) * 2); x.fillStyle = `rgb(${L},${L},${L})`;
    if (fl) { for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(Math.cos(q * 1.2566) * 4, Math.sin(q * 1.2566) * 4, 4.6, 3, q * 1.2566, 0, 6.283); x.fill(); } x.fillStyle = `rgb(${L * .62},${L * .62},${L * .62})`; x.beginPath(); x.arc(0, 0, 1.6, 0, 6.283); x.fill(); }
    else { x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(-2, -12, 18, 0); x.quadraticCurveTo(-2, 12, -17, 0); x.fill(); x.strokeStyle = `rgb(${L * .68},${L * .68},${L * .68})`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-15, 0); x.lineTo(16, 0); x.stroke(); }
    x.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function leafMat(kind) {
  const m = new T.MeshStandardMaterial({ map: leafTex(kind), alphaTest: .42, side: T.DoubleSide, roughness: .8, vertexColors: true });
  m.onBeforeCompile = s => { s.uniforms.uTime = U.time; s.uniforms.uWind = U.wind;
    s.vertexShader = 'uniform float uTime, uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 wp = position; 
      #ifdef USE_INSTANCING
        wp = (instanceMatrix * vec4(position,1.)).xyz;
      #endif
      float w = sin(uTime*1.3 + wp.x*.5 + wp.z*.4) * .05 + sin(uTime*3.1 + wp.x*2. + wp.y*1.7) * .018; transformed.xz += w * uWind * smoothstep(.2, 3., position.y + 1.); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * .05;'); };
  return m;
}

// ---------- السما (نفس الدالة تستخدمها الموية للانعكاس) ----------
export const SKY = { sun: U.sunDir, zen: { value: new T.Color() }, hor: { value: new T.Color() }, glow: { value: new T.Color() }, night: U.night, time: U.time, cloud: { value: .45 } };
export const SKY_GLSL = `
uniform vec3 sSun, sZen, sHor, sGlow; uniform float sNight, sTime, sCloud;
float h21(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
vec3 skyBase(vec3 d){ float y=max(d.y,0.); vec3 c=mix(sHor,sZen,pow(clamp(y*1.25,0.,1.),.55)); float s=max(dot(d,sSun),0.); c+=sGlow*(pow(s,6.)*.35+pow(s,60.)*.5)*smoothstep(-.12,.1,sSun.y); return c; }
vec3 skyFull(vec3 d){ vec3 c=skyBase(d); float s=max(dot(d,sSun),0.); 
  if(d.y>0.){ vec2 st=d.xz/(d.y+.25); vec2 g=floor(st*90.); float r=h21(g); vec2 o=fract(st*90.)-.5; c+=sNight*smoothstep(.986,1.,r)*smoothstep(.35,.0,length(o))*(.6+.4*sin(sTime*2.+r*400.))*vec3(.9,.95,1.2)*smoothstep(0.,.25,d.y);
    float band=fb(st*1.4+3.)*exp(-pow(st.x*.7+st.y*.35-.2,2.)*2.2); c+=sNight*band*.12*vec3(.55,.6,1.)*smoothstep(0.,.22,d.y); }
  c+=vec3(1.,.93,.8)*smoothstep(.99965,.9998,s)*6.*smoothstep(-.03,.02,sSun.y);
  vec3 m=normalize(vec3(-.45,.5,-.74)); float md=dot(d,m); float disc=smoothstep(.9986,.9988,md); float cut=smoothstep(.9984,.9988,dot(d,normalize(m+vec3(.028,.012,0.)))); c+=sNight*(disc*(1.-cut)*vec3(1.5,1.5,1.35)+pow(max(md,0.),220.)*.18);
  if(d.y>.01){ vec2 p=d.xz/(d.y+.12)*1.5+vec2(sTime*.006,sTime*.002); float n=fb(p), k=smoothstep(.78-sCloud*.5,1.02-sCloud*.42,n+fb(p*2.7)*.18); float lit=clamp(fb(p+sSun.xz*.22)-n+.55,0.,1.); vec3 cc=mix(sHor*.75+.04,mix(sHor,vec3(1.),.55)+sGlow*.35,lit); cc=mix(cc,sZen*1.7+.012,sNight*.85); c=mix(c,cc,k*smoothstep(.01,.2,d.y)*.88); }
  return c; }`;
const skyU = () => ({ sSun: SKY.sun, sZen: SKY.zen, sHor: SKY.hor, sGlow: SKY.glow, sNight: SKY.night, sTime: SKY.time, sCloud: SKY.cloud });
export function skyMesh() {
  const m = new T.Mesh(new T.SphereGeometry(1, 40, 24), new T.ShaderMaterial({ uniforms: skyU(), side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; ${SKY_GLSL} void main(){ vec3 d=normalize(vD); vec3 c=skyFull(d.y<0.?normalize(vec3(d.x,0.,d.z)):d); gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n }`.replace(' #include <tone', '\n#include <tone') }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
// ---------- الموية ----------
export function waterMesh(isles, y, low, plan) { const SZ = 760, sm = plan ? shoreMap(plan, SZ) : null;
  const list = isles.slice(0, 24), u = { ...skyU(), uI: { value: Array.from({ length: 24 }, (_, i) => list[i] ? new T.Vector3(list[i].x, list[i].z, list[i].r) : new T.Vector3(999, 999, 1)) }, uFogC: { value: new T.Color() }, uFog: { value: new T.Vector2(90, 420) }, uRef: { value: null }, uRefOn: { value: 0 }, uRM: { value: new T.Matrix4() }, uRain: U.wet, uSh: { value: sm } };
  const m = new T.Mesh(new T.RingGeometry(.1, 620, 96, 24), new T.ShaderMaterial({ uniforms: u, transparent: false,
    vertexShader: 'varying vec3 vW; varying vec4 vR; uniform mat4 uRM; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=uRM*w; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `precision highp float; varying vec3 vW; varying vec4 vR; uniform vec3 uI[24], uFogC; uniform vec2 uFog; uniform sampler2D uRef; uniform sampler2D uSh; uniform float uRefOn, uRain; ${SKY_GLSL}
    float hgt(vec2 p){ return vn(p*.55+sTime*vec2(.25,.12))*.6+vn(p*1.3-sTime*vec2(.2,.35))*.3+vn(p*3.1+sTime*vec2(.5,-.3))*.14; }
    void main(){ vec3 V=vW-cameraPosition; float D=length(V); V/=D; vec2 p=vW.xz; float e=.12, far=1./(1.+D*.022); float h=hgt(p); vec3 N=normalize(vec3((h-hgt(p+vec2(e,0.)))/e*.34*far,1.,(h-hgt(p+vec2(0.,e)))/e*.34*far));
      ${low ? '' : 'if(uRain>.05){ vec2 q=p*1.6; vec2 c=floor(q); float t=fract(sTime*.9+h21(c)); float d=length(fract(q)-.5); N.xz+=sin((d-t*.5)*42.)*smoothstep(.06,.0,abs(d-t*.5))*(1.-t)*uRain*.35*far; N=normalize(N);} '}
      ${sm ? `vec2 su=p/${SZ}.+.5; float dI=(su.x<0.||su.y<0.||su.x>1.||su.y>1.)?24.:texture2D(uSh,su).r*30.-6.;` : 'float dI=1e3; for(int i=0;i<24;i++){ dI=min(dI,length(p-uI[i].xy)-uI[i].z); }'}
      vec3 R=reflect(V,N); R.y=abs(R.y); vec3 sky=${low ? 'skyBase(R)' : 'skyFull(R)'}; 
      if(uRefOn>.5){ vec2 uv=vR.xy/vR.w+N.xz*.045; vec4 rf=texture2D(uRef,clamp(uv,.002,.998)); sky=mix(sky,rf.rgb,rf.a); }
      float F=.03+.97*pow(1.-max(dot(-V,N),0.),5.); float day=1.-sNight; vec3 deep=mix(vec3(.006,.02,.05),vec3(.012,.13,.19),day), shal=mix(vec3(.01,.06,.09),vec3(.06,.42,.42),day);
      vec3 body=mix(shal,deep,smoothstep(0.,13.,dI)); vec3 c=mix(body,sky,clamp(F+.05,0.,1.)); float s=max(dot(R,sSun),0.); c+=sGlow*pow(s,420.)*5.*smoothstep(0.,.06,sSun.y);
      float w=dI+vn(p*1.4+sTime*.3)*1.1; float fo=smoothstep(.5,.0,abs(fract(w*.42-sTime*.16)-.5)-.36)*smoothstep(4.6,.2,dI)*smoothstep(.35,.62,vn(p*2.6-sTime*.2)); fo=max(fo,smoothstep(1.,.1,dI+vn(p*3.+sTime*.5)*.7)); c=mix(c,mix(vec3(.12,.16,.24),vec3(.93,.97,1.),day),fo*.75);
      c=mix(c,uFogC,smoothstep(uFog.x,uFog.y,D)*.9); c=mix(c,skyFull(normalize(vec3(V.x,0.02,V.z))),smoothstep(280.,600.,D)); gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 }` }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.frustumCulled = false; return m;
}

// شلال من حافة الجزيرة، ودوامة البوابة
export function fallMat() { return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...skyU() }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; ${SKY_GLSL} void main(){ float n=vn(vec2(vU.x*9.,vU.y*3.+sTime*2.6))*.6+vn(vec2(vU.x*26.,vU.y*7.+sTime*4.))*.4; float e=smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x); float a=e*(.45+n*.75)*smoothstep(0.,.1,vU.y+n*.08); vec3 c=mix(vec3(.35,.72,.8),vec3(1.),smoothstep(.42,.75,n))*mix(1.,.3,sNight); gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); }
export function portalMat() { return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...skyU(), uK: { value: .35 }, uC: { value: new T.Color(0x3fd0c4) } }, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vP; uniform float uK; uniform vec3 uC; ${SKY_GLSL}
void main(){ vec2 p=vP; float r=length(p)/4.6, a=atan(p.y,p.x); float t=sTime*(.25+uK*.5); float q=a*1.25+log(r+.08)*2.4-t*1.6; float s=abs(sin(q*2.+fb(vec2(cos(a),sin(a))*(1.1+r*1.6)+vec2(t,-t*1.2))*3.2)); float ray=pow(s,3.); float n=fb(vec2(cos(a),sin(a))*r*3.+t); 
 vec3 c=mix(vec3(.02,.09,.16),uC*.55,n); c+=uC*ray*(.3+uK*.6); c+=vec3(1.,.9,.7)*pow(max(0.,1.-r),5.)*(.35+uK*.8); float edge=smoothstep(1.,.86,r); c+=uC*smoothstep(.72,1.,r)*1.1; gl_FragColor=vec4(c,edge*(.82+uK*.18));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); }

// خريطة المسافة عن الشاطئ (للون الموية والرغوة): صورة صغيرة بدل حساب كل الجزر لكل نقطة
export function shoreMap(P, size) {
  const n = 256, D = new Float32Array(n * n), I = P.L.isles; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * size - size / 2, z = (j + .5) / n * size - size / 2; let m = 60; for (const s of I) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d > 120) continue; m = Math.min(m, d - P.edge(s.id, Math.atan2(dz, dx))); } D[j * n + i] = Math.max(-6, m); }
  const t = new T.DataTexture(new Uint8Array(n * n).map((_, i) => Math.round((D[i] + 6) / 30 * 255) > 255 ? 255 : Math.round((D[i] + 6) / 30 * 255)), n, n, T.RedFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
