// ===== محرك شخصيات ترتيب: يجمع القطع المنحوتة على هيكل واحد، بخامة وحدة، ويحركها =====
import * as T from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';
import * as W from '../wavatar.js';
import { clipsFor, CODES, readMoves } from './moves.js';
export const { SKIN, EYEC, HAIRC, OCOL, O2, SHOEC, HDC, OPTS, LIM, DEF, NEED, HOW, clean, fromName, TRIM, LIPS, HEROES, heroOf } = W;
let NM = null; export const npcMeta = () => NM; // أهل المدينة: ملف مدموج لكل واحد (n_<id>.bin) وألوانه بـ npc.json
export const skid = L => L.he ? 'k' + (L.he - 1) : L.g; let KM = null; export const heroMeta = () => KM; const OLD = () => !!window.OLD_ROSTER; // window.OLD_ROSTER يرجّع الشخصيات القديمة لو احتجنا
const DIR = '/realm/ch/', V3 = (...a) => new T.Vector3(...a), TAU = Math.PI * 2, SCALE = 1.0;
let CAM = null, QL = 0, LODS = [9, 22], META = null, CLIPS = null, READY = null; const SK = {};
export const setCam = c => { CAM = c; }; export const setQuality = q => { QL = q; LODS = [[9, 22], [6, 15], [3.5, 10]][q] || LODS; }; export const setPBR = () => {};

// ---------- قراءة ملف القطعة ----------
const FILES = new Map();
function parse(buf) {
  const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl;
  for (const k in H.parts) {
    const e = H.parts[k], n = e.n, q = new Uint16Array(buf, o + e.p, n * 3), P = new Float32Array(n * 3), s = e.sz / 65535; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = e.lo[j] + q[i + n * j] * s;
    const pl = (C, off, m) => { const a = new C(buf, o + off, n * m), b = new C(n * m); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b[i * m + j] = a[i + n * j]; return b; };
    const X = {}; for (const x in e.x) { const [sc, c, io, vo] = e.x[x], d = new Uint16Array(buf, o + io, c), v = new Int8Array(buf, o + vo, c * 3), I = new Uint32Array(c), D = new Float32Array(c * 3); let a = 0; for (let i = 0; i < c; i++) { a += d[i]; I[i] = a; for (let j = 0; j < 3; j++) D[i * 3 + j] = v[i + c * j] / 127 * sc; } X[x] = { I, D }; }
    H.parts[k] = { n, P, Q: e.q != null ? pl(Uint16Array, e.q, 2) : null, N: pl(Int8Array, e.N, 3), C: pl(Uint8Array, e.c, 3), M: pl(Uint8Array, e.m, 6), U: pl(Uint8Array, e.u, 2), J: pl(Uint8Array, e.ji, 4), W: pl(Uint8Array, e.jw, 4), I: e.i.map(([off, c]) => { const d = e.w || n < 32000 ? new Int16Array(buf, o + off, c) : new Int32Array(buf, o + off, c), r = new Uint32Array(c); let a = 0; for (let i = 0; i < c; i++) { a += d[i]; if (e.w) a &= 65535; r[i] = a; } return r; }), X };
  }
  return H;
}
export const file = f => { let p = FILES.get(f); if (p) { FILES.delete(f); FILES.set(f, p); return p; } p = fetch(DIR + f + '.bin?v=' + VER).then(r => { if (!r.ok) throw new Error('ch ' + f); return r.arrayBuffer(); }).then(b => (p.h = parse(b))); p.catch(() => FILES.delete(f)); FILES.set(f, p); if (FILES.size > 90) FILES.delete(FILES.keys().next().value); return p; };
const VER = 4;
export function load() {
  return READY || (READY = (async () => {
    const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const [m, km, a, nm, mv] = await Promise.all([OLD() ? fetch(DIR + 'meta.json?v=' + VER).then(r => r.json()) : {}, fetch(DIR + 'heroes.json?v=' + VER).then(r => r.json()), L.loadAsync('/haunt/anims.glb'), fetch(DIR + 'npc.json?v=' + VER).then(r => r.json()).catch(() => ({})), fetch(DIR.replace('ch/', '') + 'moves.bin?v=' + VER).then(r => r.arrayBuffer())]); NM = nm;
    META = m; KM = km; if (OLD()) for (const g of [0, 1]) bones(g, (await file('body' + g)).sk); CLIPS = clipsFor(SK, a.animations, readMoves(mv)); return true;
  })().catch(e => { READY = null; throw e; }));
}

function bones(id, sk) { if (SK[id]) return; SK[id] = sk; const M = []; sk.forEach((j, i) => { const l = new T.Matrix4().compose(V3().fromArray(j.t), new T.Quaternion().fromArray(j.r), V3().fromArray(j.s)); M[i] = j.p >= 0 ? M[j.p].clone().multiply(l) : l; j.b = M[i].clone().invert().toArray(); }); }

// ---------- وش القطع اللي يلبسها ----------
const RG = ['torso', 'uarm', 'farm', 'hand', 'thigh', 'shin', 'foot'];
function plan(L) {
  if (L.npc) { const k = 'n_' + L.npc; return { list: [[k, 'head'], [k, 'm']], lift: (NM[L.npc] || {}).lift || 0 }; }
  if (L.he) { const i = L.he - 1, k = 'k' + i, o = KM[i].o[L.of], F = o.f == null ? L.of : o.f, B = L.bk === 5 ? 1 : L.bk; return { list: [[k + 'h', 'head', i === 8 && L.of === 1 ? { below: 1.47 } : null], ...(i === 8 && L.of === 1 ? [] : [[k + 'h', 'eyes'], [k + 'h', 'lash'], [k + 'h', 'teeth']]), [`${k}_${F}`, 'm'], ...(B && B !== 6 || i > 5 ? [] : [[`${k}_${F}`, 'b']]), ...((B === 1 || B === 4) && i < 6 ? [[`${k}b${B}`, 'm', L.bk === 5 ? { night: 1 } : null]] : [])], lift: o.lift || 0 }; }
  const m = META[L.g], F = [], hide = new Set(), add = (k, o) => { if (!m[k]) return; F.push([L.g + '_' + k, 'm', o]); for (const h of m[k].hide || []) hide.add(h); };
  const sk = m['ok' + L.ok] && m['ok' + L.ok].skirt, sh = 'sh' + (L.ok === 8 ? 3 : L.sh), tall = m[sh] && m[sh].tall; add('ok' + L.ok); if (!sk) add('lw' + (L.ok === 8 ? 0 : L.lw), tall ? { above: .385 } : null); add(sh);
  const hd = L.hd, hat = hd === 3 || hd === 4 || hd === 8; if (hd > 2 && hd !== 10 && L.hr !== 5) add('hr' + L.hr, hat ? { hat: 1 } : null); if (hd !== 7) add('hd' + (hd === 1 ? 0 : hd), hd === 1 ? { white: 1 } : null); if (hd === 12 || hd === 10) { /* القناع فوق النظارة */ } else if (L.gl) add('gl' + L.gl);
  if (!L.g && L.bd && hd !== 2) add('bd' + L.bd); if (L.bg) add('bg1'); if (L.bk === 1 || L.bk === 4) add('bk' + L.bk);
  const B = [['body' + L.g, 'head'], ['body' + L.g, 'eyes'], ['body' + L.g, 'lash'], ['body' + L.g, 'brow' + L.br]]; for (const r of RG) if (!hide.has(r)) B.push(['body' + L.g, r]); return { list: [...B, ...F], lift: (m[sh] && m[sh].lift) || 0 };
}
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function palette(L) {
  if (L.npc) { const q = NM[L.npc].pal.slice(); if (L.pal) for (const k in L.pal) q[k] = L.pal[k]; return q.map(hex); } // pal: نفس المجسم بألوان ثانية (باعة العوالم)
  if (L.he) return KM[L.he - 1].o[L.of].pal.map(hex);
  const s = hex(SKIN[L.sk]), lp = LIPS[L.lp] ? hex(LIPS[L.lp]) : null, mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  return [[255, 255, 255], s, hex(HAIRC[L.hc]), hex((L.ok === 3 || L.ok === 8) && L.oc === 0 ? '#1d1c22' : OCOL[L.oc]), hex(L.ok === 9 ? '#1b1830' : L.ok === 8 && L.o2 === 0 ? '#3f4630' : O2[L.o2]), hex(TRIM[L.tc]), hex(SHOEC[L.sc]), hex(L.hd === 0 ? '#b5121f' : L.hd === 1 ? '#f7f5ef' : L.hd === 10 && !L.hdc ? '#c86f3a' : HDC[L.hdc]), hex(HDC[L.bgc]), hex(EYEC[L.ec]), lp ? mx(s, lp, .62) : s];
}
// قالب الطاقية: ينزل الشعر تحت الكاب
const hatLine = az => 21 - 16 * (1 - Math.cos(az)) / 2 - 4 * Math.sin(az) ** 2;
function squash(g, x, y, z, out) { const S = META[g].scalp, dx = x - S.c[0], dy = y - S.c[1], dz = z - S.c[2], r = Math.hypot(dx, dy, dz), el = Math.asin(dy / r) * 57.2958, az = Math.atan2(dx, dz); let k = (el - hatLine(az) + 6) / 9; if (k <= 0) return; k = Math.min(1, k); const a = Math.min(71.99, (az * 57.2958 + 180) / 5), e = Math.max(0, Math.min(29.99, (el + 60) / 5)), R = S.R[Math.round(e)][Math.round(a)] + .006, nr = Math.min(r, R + (1 - k) * .03); const f = nr / r; out[0] = S.c[0] + dx * f; out[1] = S.c[1] + dy * f; out[2] = S.c[2] + dz * f; }

const NIGHT = { 3: [21, 18, 34], 4: [36, 30, 58], 5: [84, 224, 210], 6: [14, 12, 24], 7: [47, 184, 172], 8: [26, 22, 44] }; // عباية الغريب
// ---------- الهندسة المدموجة ----------
const GEO = new Map(), GK = ['g', 'fc', 'br', 'ok', 'lw', 'sh', 'hd', 'hr', 'bd', 'gl', 'bg', 'bk', 'sk', 'ec', 'hc', 'oc', 'o2', 'sc', 'hdc', 'bgc', 'tc', 'lp'];
async function geoFor(L, lod) {
  const key = lod + '|' + (L.npc ? 'n' + L.npc + (L.pal ? JSON.stringify(L.pal) : '') : L.he ? ['k', L.he, L.of, L.bk === 1 || L.bk === 4 || L.bk === 5 ? L.bk : L.bk ? 9 : 0].join() : GK.map(k => L[k]).join(',')); let e = GEO.get(key); if (e) { e.ref++; return e; }
  const pl = plan(L), S = await Promise.all(pl.list.map(async ([f, k, o]) => [(await file(f)).parts[k], o, k])).then(q => q.filter(x => x[0])); if (L.he) bones(skid(L), (await file(skid(L) + 'h')).sk); else if (L.npc) bones(skid(L), (await file('n_' + L.npc)).sk);
  e = GEO.get(key); if (e) { e.ref++; return e; }
  const pal = palette(L), fc = L.fc && !L.he ? 'f' + L.fc : null, use = [], tmp = [0, 0, 0]; let nv = 0, ni = 0;
  for (const [p, o] of S) { // نختار مستوى التفاصيل ونرمي النقاط اللي ما تنستخدم
    let I = p.I[lod]; if (o && o.above) { const J = []; for (let i = 0; i < I.length; i += 3) if (p.P[I[i] * 3 + 1] > o.above || p.P[I[i + 1] * 3 + 1] > o.above || p.P[I[i + 2] * 3 + 1] > o.above) J.push(I[i], I[i + 1], I[i + 2]); I = J; } if (o && o.below) { const J = []; for (let i = 0; i < I.length; i += 3) if (p.P[I[i] * 3 + 1] < o.below) J.push(I[i], I[i + 1], I[i + 2]); I = J; }
    let mp = null, or = null, n = p.n; if (lod || I.length !== p.I[lod].length) { mp = new Int32Array(p.n).fill(-1); or = []; for (let i = 0; i < I.length; i++) if (mp[I[i]] < 0) { mp[I[i]] = or.length; or.push(I[i]); } n = or.length; } use.push([p, o, I, mp, or, n, nv]); nv += n; ni += I.length;
  }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4), B = new Uint8Array(nv * 4), J = new Uint8Array(nv * 4), K = new Uint8Array(nv * 4), UQ = L.he || L.npc ? new Uint16Array(nv * 2) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let ii = 0; const face = []; const mul = L.he === 8 ? .87 : 1, lft = L.he === 10 ? [13, 10, 24] : [0, 0, 0]; // قماش أليورا الأبيض ما يحترق بالضو، وأسود نيرون ما يضيع بالليل
  use.forEach(([p, o, Ix, mp, or, n, b], pi) => {
    const D = fc && p.X[fc], src = D ? p.P.slice() : p.P; if (D) for (let i = 0; i < D.I.length; i++) for (let j = 0; j < 3; j++) src[D.I[i] * 3 + j] += D.D[i * 3 + j];
    for (let v = 0; v < n; v++) {
      const s = or ? or[v] : v, d = b + v; let x = src[s * 3], y = src[s * 3 + 1], z = src[s * 3 + 2]; if (o && o.hat) { tmp[0] = x; tmp[1] = y; tmp[2] = z; squash(L.g, x, y, z, tmp); [x, y, z] = tmp; } P[d * 3] = x; P[d * 3 + 1] = y; P[d * 3 + 2] = z;
      N[d * 4] = p.N[s * 3]; N[d * 4 + 1] = p.N[s * 3 + 1]; N[d * 4 + 2] = p.N[s * 3 + 2]; const sl = p.M[s * 6], cl = o && o.night ? NIGHT[sl] || pal[sl] : pal[sl]; for (let j = 0; j < 3; j++) C[d * 4 + j] = Math.min(255, cl[j] * p.C[s * 3 + j] * 1.5 / 255 * mul + lft[j]); C[d * 4 + 3] = p.M[s * 6 + 5];
      A[d * 4] = o && o.white && p.M[s * 6 + 1] === 15 ? 2 : p.M[s * 6 + 1]; A[d * 4 + 1] = p.M[s * 6 + 2]; A[d * 4 + 2] = p.M[s * 6 + 3]; A[d * 4 + 3] = p.M[s * 6 + 4]; B[d * 4] = p.U[s * 2]; B[d * 4 + 1] = p.U[s * 2 + 1]; B[d * 4 + 2] = sl; B[d * 4 + 3] = x > 0 ? 1 : 0; for (let j = 0; j < 4; j++) { J[d * 4 + j] = p.J[s * 4 + j]; K[d * 4 + j] = p.W[s * 4 + j]; } if (UQ && p.Q) { UQ[d * 2] = p.Q[s * 2]; UQ[d * 2 + 1] = p.Q[s * 2 + 1]; }
    }
    for (let i = 0; i < Ix.length; i++) I[ii++] = b + (mp ? mp[Ix[i]] : Ix[i]);
    if (!lod && !mp && (p.X.blink || p.X.smile)) face.push([b, p.X]);
  });
  const g = new T.BufferGeometry(), at = (n, a, s, no) => g.setAttribute(n, new T.BufferAttribute(a, s, no)); at('position', P, 3); at('normal', N, 4, true); at('color', C, 4, true); at('aM', A, 4); at('aS', B, 4); at('skinIndex', J, 4); at('skinWeight', K, 4, true); if (UQ) at('aQ', UQ, 2, true); g.setIndex(new T.BufferAttribute(I, 1)); g.boundingSphere = new T.Sphere(V3(0, .95, 0), 1.5);
  let fn = 0; for (const [b, X] of face) for (const k in X) if (k.length > 2) for (const i of X[k].I) fn = Math.max(fn, b + i + 1); e = { g, key, ref: 1, face, fn, base: fn ? P.slice(0, fn * 3) : null, lift: pl.lift, tris: ni / 3 }; GEO.set(key, e); return e;
}
export function petGeo(p, lod) { // هندسة الرفيق من ملفه
  const n = p.n, C = new Uint8Array(n * 4), A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), N = new Int8Array(n * 4), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { C[i * 4 + j] = Math.min(255, p.C[i * 3 + j] * 1.5); N[i * 4 + j] = p.N[i * 3 + j]; } const m = i * 6; C[i * 4 + 3] = p.M[m + 5]; A[i * 4] = p.M[m + 1]; A[i * 4 + 1] = p.M[m + 2]; A[i * 4 + 2] = p.M[m + 3]; A[i * 4 + 3] = p.M[m + 4]; B[i * 4] = p.U[i * 2]; B[i * 4 + 1] = p.U[i * 2 + 1]; B[i * 4 + 3] = p.P[i * 3] > 0 ? 1 : 0; }
  const at = (k, a, s, no) => g.setAttribute(k, new T.BufferAttribute(a, s, no)); at('position', p.P, 3); at('normal', N, 4, true); at('color', C, 4, true); at('aM', A, 4); at('aS', B, 4); at('skinIndex', p.J, 4); at('skinWeight', p.W, 4, true); return p.I.map(I => { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new T.BufferAttribute(n > 65535 ? I : new Uint16Array(I), 1)); q.boundingSphere = new T.Sphere(new T.Vector3(0, .35, 0), 1.2); return q; });
}
function drop(e) { if (!e || --e.ref > 0) return; e.g.dispose(); GEO.delete(e.key); }

// ---------- الخامة ----------
const TIME = { value: 0 }; let TSTAMP = 0;
const VH = `attribute vec2 aQ; varying vec2 vQ; attribute vec4 aM; attribute vec4 aS; uniform vec3 uSw; uniform float uT; flat varying float vD; flat varying float vSl; varying vec4 vM; varying vec3 vB; varying vec2 vU; varying float vSd; flat varying float vLy;\n`;
const FH = `varying vec2 vQ; uniform sampler2D uFace; flat varying float vD; flat varying float vSl; varying vec4 vM; varying vec3 vB; varying vec2 vU; varying float vSd; flat varying float vLy; uniform float uT; uniform vec2 uGz; uniform float uHi; uniform float uLid; uniform vec3 uLc;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fd(float w){return 1.-smoothstep(.35,1.1,w);}
vec3 bump(vec3 n,vec3 p,float h,float k){vec3 a=dFdx(p),b=dFdy(p);vec2 d=vec2(dFdx(h),dFdy(h))*k;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);vec3 g=sign(det)*(d.x*r1+d.y*r2);return normalize(abs(det)*n-g);}\n`;
let WH = null; const WHITE = () => WH || (WH = new T.DataTexture(new Uint8Array([200, 170, 150, 255]), 1, 1), WH.needsUpdate = true, WH);
const FTX = new Map(); let FHQ = false; export const setFaceHQ = v => { FHQ = v; };
export function faceTex(i, hq) { const n = hq === 2, k = i + (hq || FHQ ? '' : 's'); let t = FTX.get(k); if (t) return t; t = new T.TextureLoader().load(DIR + (n ? i + 'f' : 'k' + i + (hq || FHQ ? 'f' : 'fs')) + '.webp?v=' + VER, q => { q.ok = 1; const w = q.wait || []; q.wait = null; w.forEach(f => f()); }); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; FTX.set(k, t); return t; }
// لين توصل صورة الوجه: لون بشرته نفسه، بدل وجه أسود
const TONE = {}, SKT = ['#d6a077', '#f0cdb8', '#bb8259', '#b5805b', '#f2cbae', '#e6c6b2', '#f2d6cd', '#f8ded6', '#eecdbc', '#efd6cc'];
function faceOn(u, L, t) { if (t.ok) { u.value = t; return; } const c = L.npc ? palette(L)[1] : hex(SKT[L.he - 1]), k = c.join(); if (!TONE[k]) { TONE[k] = new T.DataTexture(new Uint8Array([...c, 255]), 1, 1); TONE[k].colorSpace = T.SRGBColorSpace; TONE[k].needsUpdate = true; } u.value = TONE[k]; (t.wait || (t.wait = [])).push(() => { u.value = t; }); }
export function material() {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: 1, metalness: 0 }), u = { uT: TIME, uSw: { value: V3() }, uGz: { value: new T.Vector2() }, uHi: { value: 1.55 }, uLid: { value: 0 }, uLc: { value: new T.Vector3(-1, 0, 0) }, uFace: { value: WHITE() } }; m.userData.u = u; m.vertexColors = false;
  m.customProgramCacheKey = () => 'hero19';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VH + 'attribute vec4 color;\nvarying vec4 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aM.x; vQ=aQ; vSl=aS.z; vM=vec4(aM.y,aM.z,aM.w,0.)/255.; vB=position; vU=aS.xy/255.; vSd=aS.w; vLy=color.a*255.<3.5?floor(color.a*255.+.5):0.; vC=vec4(pow(color.rgb,vec3(2.2)),vLy>0.?0.:color.a);').replace('#include <project_vertex>', `#include <project_vertex>
      if(vLy>1.5){ vec4 bq=projectionMatrix*(mvPosition-vec4(0.,0.,vLy>2.5?.060:.034,0.)); gl_Position.z=bq.z*gl_Position.w/bq.w; }`).replace('#include <skinning_vertex>', `#include <skinning_vertex>
      { float w=vM.z; if(w>0.){ float w2=w*w; vec3 o=uSw*w; o.x+=sin(uT*1.7+position.y*5.+position.x*4.)*.012*w; o.z+=cos(uT*1.3+position.y*4.+position.x*7.)*.012*w+sin(position.x*14.+uT*4.)*length(uSw.xz)*.10*w2; transformed+=o; transformed.y+=length(uSw.xz)*w2*.32; } }`);
    s.fragmentShader = FH + 'varying vec4 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      if(vLy==1. && !gl_FrontFacing) discard;
      vec3 alb=vC.rgb; float rg=vM.x, mt=vM.y, hB=0., hK=0., aH=0., sheen=0.; vec3 emi=vec3(0.); int D=int(vD+.5); vec3 q=vB; float px=length(fwidth(q)); vec2 ez=vec2(0.);
      if(D==27){ alb*=texture2D(uFace,vQ).rgb; D=1; }
      if(D==1){ float a=ns(q*900.)*fd(px*900.); hB=a*.5+ns(q*260.)*.5*fd(px*260.); hK=.00013; alb=mix(alb,sqrt(alb)*.80,.07); rg+=(ns(q*70.)-.5)*.10; alb*=1.+(ns(q*34.)-.5)*vec3(.05,.085,.09); }
      else if(D==2){ float f=1500.; vec2 w=vec2(q.x+q.z,q.y)*f; float k=fd(px*f*.8); hB=(sin(w.x)*sin(w.y))*k; hK=.00045; alb*=.965+.07*ns(q*vec3(60.,240.,60.)); }
      else if(D==3){ float a=ns(q*430.)*.6*fd(px*400.)+ns(q*1050.)*.4*fd(px*1000.); hB=a; hK=.00075; rg+=(ns(q*34.)-.5)*.20; alb*=.84+.30*ns(q*22.); }
      else if(D==4){ float f=1250.; float x=(q.x+q.z)*f,y=q.y*f*1.1; float k=fd(px*f*.8); hB=abs(sin(x*.5))*.6+sin(y+abs(sin(x*.5))*2.6)*.4; hB*=k; hK=.0016; alb*=mix(1.,.90+.14*hB,k*.7); sheen=.10; }
      else if(D==5){ float f=1350.; float w=(q.x+q.z)*f+q.y*f*1.2; float k=fd(px*f*.8); hB=sin(w)*k; hK=.0006; alb*=.95+.10*ns(q*vec3(90.,30.,90.)); }
      else if(D==6){ hB=ns(q*vec3(40.,9.,40.)); hK=.0012; sheen=.34; alb*=.97+.05*ns(q*vec3(300.,40.,300.)); }
      else if(D==7){ float s=vU.x*22., fw=fwidth(s); float a=mix(.5,ns(vec3(s,vU.y*3.,1.)),fd(fw))*.6+mix(.5,ns(vec3(s*2.6,vU.y*4.,7.)),fd(fw*2.6))*.4; hB=a; hK=.0016*fd(fw*1.5); alb*=.60+.58*a; aH=1.; }
      else if(D==8){
        vec2 g=vU*2.-1.; if(uLc.x>=0.) g*=.66; vec3 Ve=normalize(vViewPosition); vec2 g0=g; g.x-=uGz.x; g.y-=uGz.y; float r=length(g), w=fwidth(r)+.004; vec3 Ne=normalize(vNormal); vec3 pv=Ve-Ne*dot(Ve,Ne); g+=vec2(pv.x,pv.y)*.10*(1.-smoothstep(.0,.5,r)); float r2=length(g), a=atan(g.y,g.x); vec3 ic=vC.rgb;
        float fb=ns(vec3(cos(a)*7.,sin(a)*7.,r2*5.))*.5+ns(vec3(cos(a)*17.,sin(a)*17.,r2*3.+4.))*.5, st=.5+.5*sin(a*44.+ns(vec3(a*6.,r2*9.,1.))*7.);
        vec3 ir=ic*(.50+.85*fb+.28*st*smoothstep(.16,.30,r2)); ir=mix(ir,ic*1.9+vec3(.03),smoothstep(.36,.20,r2)*smoothstep(.13,.21,r2)*.55); ir*=.55+1.25*smoothstep(.42,-.42,g.y); ir=mix(ir,ic*.10,smoothstep(.36,.50,r2)); ir=mix(ir,vec3(.004),1.-smoothstep(.165-w,.165+w,r2));
        vec3 sc=vec3(.80,.765,.75)*(1.-.34*smoothstep(.55,1.25,length(g0*vec2(.95,1.1)))); sc=mix(sc,sc*vec3(1.,.80,.77),smoothstep(.75,1.15,abs(g0.x))*.7); alb=mix(ir,sc,smoothstep(.485-w,.515+w,r)); float ao=smoothstep(.70,.06,g0.y+uLid*.6); alb*=mix(.26,1.,ao)*mix(.80,1.,smoothstep(-.75,-.35,g0.y)); rg=.22;
        vec2 c1=g-vec2(-.15,.19); float hl=1.-smoothstep(.070,.092,length(c1*vec2(1.,.86))); float h2=1.-smoothstep(.026,.044,length(g-vec2(.16,-.17))); emi+=vec3(.95)*hl*(.35+.65*ao)+vec3(.30)*h2+ic*.10*smoothstep(.46,.30,r2)*smoothstep(.16,.24,r2)*smoothstep(.1,-.4,g.y); if(uLc.x>=0.&&vU.y*2.-1.>1.02-2.02*uLid){ alb=uLc; emi=vec3(0.); rg=.8; } }
      else if(D==9){ rg+=(ns(q*vec3(120.,900.,120.))-.5)*.08+.04; alb*=.96+.10*ns(q*60.); mt*=.86; emi+=alb*.035; }
      else if(D==10){ float a=ns(q*vec3(420.,150.,420.)); hB=a; hK=.0026*fd(px*300.); alb*=.66+.55*a; sheen=.30; rg=.95; }
      else if(D==12){ float f=1700.; vec2 p=vec2(q.x+q.z*.6,q.y+q.z*.35)*62.; vec2 c=abs(fract(p)-.5); float dm=smoothstep(.06,.0,abs(c.x+c.y-.36))+smoothstep(.10,.05,length(fract(p)-.5)); dm=min(1.,dm)*fd(px*70.); float th=sin((q.x+q.y+q.z)*f)*fd(px*f*.8); hB=dm*1.4+th*.18; hK=.0014; alb*=.70+.42*dm+.06*th; rg-=.12*dm; mt=max(mt,.45); }
      else if(D==14){ if(mt>.98){ float e=length(fwidth(vB)); if(fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))<.74) discard; mt=0.; } sheen=.35; alb*=.55+.6*ns(q*90.); }
      else if(D==15){ vec2 p=abs(vNormal.y)>2.?q.xz:vec2(atan(q.x,q.z+.02)*.16,q.y+ (q.y>1.70?0.:0.)); p*=88.; float k=fd(px*88.); vec2 c=fract(p)-.5, i=floor(p); float t=step(.5,fract((i.x+i.y)*.5+.25)); float ln=max(smoothstep(.30,.36,abs(c.x)),smoothstep(.30,.36,abs(c.y))); float pt=max(t*(1.-ln*.35),ln*.55*(1.-t)*step(abs(abs(c.x)-abs(c.y)),.22)); alb=mix(vec3(.86,.83,.79),alb,mix(.52,pt,k)); hB=sin(p.x*18.)*sin(p.y*18.)*fd(px*1600.); hK=.0004; }
      else if(D==16){ float fr=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))); float h=fract(fr*1.2+uT*.10+q.y*1.7+q.x)*4.; vec3 c0=vec3(1.,.24,.55),c1=vec3(.48,.36,1.),c2=vec3(.13,.83,.93),c3=vec3(.24,.94,.65); alb=h<1.?mix(c0,c1,h):h<2.?mix(c1,c2,h-1.):h<3.?mix(c2,c3,h-2.):mix(c3,c0,h-3.); alb*=alb; emi+=alb*.45; rg=.25; }
      else if(D==17){ float f=1250.; float w=(q.x+q.z)*f-q.y*f*1.3; float k=fd(px*f*.8); hB=sin(w)*k; hK=.0009; float a=ns(q*vec3(210.,34.,210.)); alb*=.74+.40*a+.06*sin(w)*k; }
      else if(D==18){ vec2 p=vec2(q.x+q.z,q.y)*420.; float k=fd(px*200.); float d=smoothstep(.36,.26,length(fract(p)-.5)); hB=-d*k; hK=.0010; alb*=1.-.25*d*k; sheen=.08; }
      else if(D==19){ vec2 p=vU; float yy=min(p.y,1.-p.y), k=1.-smoothstep(.25,.7,fwidth(p.x)); vec2 c=vec2(p.x,(p.y-.5)*1.15); float w=fwidth(p.x)*.7+.015, a=atan(c.y,c.x), r=length(c), rs=.30*(.80+.20*cos(8.*a)); float star=max(1.-smoothstep(w,w*2.+.02,abs(r-rs)-.018),1.-smoothstep(.07,.07+w*1.6,r)); vec2 e=vec2(1.-p.x,c.y); float dm=abs(e.x)*.95+abs(e.y)*1.5; float dia=max(1.-smoothstep(w,w*2.+.02,abs(dm-.27)-.016),1.-smoothstep(.085,.085+w*1.6,dm)); float vine=1.-smoothstep(w*.8,w*1.8+.02,abs(abs(c.y)-.21*sin(clamp((p.x-.33)/.40,0.,1.)*3.1416))-.012); vine*=step(.33,p.x)*step(p.x,.73); float bd=smoothstep(.035,.055,yy)*(1.-smoothstep(.095,.115,yy)); float m=mix(.42,max(max(star,dia),max(vine,bd)),k); hB=m; hK=.0022*k; float th=sin((q.x+q.y*1.7+q.z)*2600.)*fd(px*2000.); alb=mix(alb*vec3(.20,.17,.19)+vec3(.004),alb*(1.08+.12*th),m); rg=mix(.75,.34,m); mt=mix(.1,.80,m); emi+=alb*.04*m; }
      else if(D==20){ float k=1.-smoothstep(.3,.8,fwidth(vU.x)); float ds=smoothstep(.22,.34,vU.x)*(1.-smoothstep(.20,.30,abs(vU.y-.5)))*k; hB=ds-.6*(1.-smoothstep(.0,.5,abs(vU.y-.5))); hK=.0012; alb=mix(alb*.80,alb*1.35+vec3(.05),ds); rg=.75; }
      else if(D==21){ sheen=1.05; rg=.92; alb*=.82+.22*ns(q*46.)+.06*ns(q*vec3(500.,900.,500.)); hB=ns(q*900.)*fd(px*900.); hK=.0002; }
      else if(D==22){ vec2 p=vec2(q.x*1.0+q.z*.35,q.y)*30.; float k=fd(px*46.); vec2 g=vec2(p.x,p.y*.62); vec2 c0=fract(g)-.5; vec2 c1=fract(g+.5)-.5; float og=abs(cos(g.x*3.1416)+cos(g.y*3.1416)); float ln=1.-smoothstep(.05,.13,og*.55); float a=atan(c0.y,c0.x), r=length(c0); float fl=1.-smoothstep(.0,.05,r-.24*(.72+.28*cos(6.*a))); float a2=atan(c1.y,c1.x),r2=length(c1); float f2=1.-smoothstep(.0,.04,r2-.13*(.7+.3*cos(4.*a2))); float m=mix(.3,min(1.,max(ln,max(fl,f2))),k); alb*=mix(.80,1.22,m); rg=mix(.66,.36,m); hB=m; hK=.0007*k; sheen=.38; mt=max(mt,m*.18); }
      else if(D==23){ hB=ns(q*vec3(48.,96.,48.))*.7+ns(q*170.)*.3; hK=.0030; sheen=.12; alb*=.95+.08*ns(q*30.); }
      else if(D==25){ float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6); alb=mix(alb,alb*mix(vec3(1.,.80,.88),vec3(.76,.95,1.),.5+.5*sin(f*7.+q.y*20.)),.55); sheen=.5; rg=.16; }
      else if(D==26){ vec2 p=vec2(q.x+q.z*.4,q.y)*vec2(64.,74.); float row=floor(p.y); p.x+=mod(row,2.)*.5; vec2 c=vec2(fract(p.x)-.5,fract(p.y)); float k=fd(px*110.); float r=length(vec2(c.x*1.05,c.y-1.05)); float sc=1.-smoothstep(.86,1.02,r); hB=mix(.5,sc*(1.2-r*.6),k); hK=.0040*k; alb*=mix(.9,.55+.55*sc,k); }
      emi+=alb*vC.a*1.6; diffuseColor.rgb=alb;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rg,.045,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(hK>0.) normal=bump(normal,-vViewPosition,hB,hK);`).replace('#include <emissivemap_fragment>', `
      vec3 Vv=normalize(vViewPosition); float ndv=clamp(dot(normal,Vv),0.,1.), fre=pow(1.-ndv,3.); totalEmissiveRadiance+=emi;`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 amb=irradiance+vec3(.05); vec3 dl=vec3(0.),dd=vec3(0.,1.,0.);
      #if NUM_DIR_LIGHTS > 0
        dd=directionalLights[0].direction; dl=directionalLights[0].color;
      #endif
        if(D==1){ float w=dot(normal,dd); reflectedLight.directDiffuse+=alb*vec3(1.,.42,.28)*dl*.10*smoothstep(-.55,.05,w)*(1.-smoothstep(.05,.6,w)); reflectedLight.indirectDiffuse*=vec3(1.10,.985,.93); reflectedLight.indirectDiffuse+=alb*vec3(1.,.55,.42)*amb*fre*.10; }
        if(aH>0.){ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float vx=dFdx(vU.y),vy=dFdy(vU.y); vec3 tg=dx*vy-dy*vx; tg=cross(normal,cross(tg,normal)); vec3 tt=dx*vx+dy*vy; tt-=normal*dot(tt,normal); tt=length(tt)>1e-9?normalize(tt+normal*(hB-.5)*.45):vec3(0.,1.,0.); vec3 H1=normalize(dd+Vv); float th=dot(tt,H1), s1=pow(max(0.,sqrt(1.-th*th)),90.), th2=dot(normalize(tt+normal*.16),H1), s2=pow(max(0.,sqrt(1.-th2*th2)),22.); float vis=smoothstep(-.15,.45,dot(normal,dd)); reflectedLight.directSpecular*=.35; reflectedLight.directSpecular+=dl*vis*(s1*.085+s2*(alb*.55+.012)*.42); vec3 up=normalize(vec3(.1,1.,.35)+Vv); float t3=dot(tt,up); reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*.45+amb*pow(max(0.,sqrt(1.-t3*t3)),26.)*(alb*.6+.02)*.35; }
        if(sheen>0.) reflectedLight.indirectDiffuse+=(alb*.7+.06)*amb*fre*sheen; if(D!=8) reflectedLight.indirectDiffuse+=alb*amb*pow(1.-ndv,5.)*.10; if(D==29){ reflectedLight.directDiffuse*=.22; reflectedLight.directSpecular*=.10; reflectedLight.indirectSpecular*=.4; } if(D==8) reflectedLight.directSpecular=min(reflectedLight.directSpecular*.35,vec3(.10)); if(uHi>1.) reflectedLight.indirectDiffuse+=alb*(amb*.30+vec3(.018,.020,.028))*(.35+.65*ndv); reflectedLight.indirectDiffuse*=uHi; }`);
  };
  return m;
}

// ---------- الشخصية ----------
function skeleton(g) {
  const S = SK[g], B = S.map(j => { const b = new T.Bone(); b.name = j.n; b.position.fromArray(j.t); b.quaternion.fromArray(j.r); b.scale.fromArray(j.s); return b; }), by = {}; let root = null; S.forEach((j, i) => { by[j.n] = B[i]; if (j.p >= 0) B[j.p].add(B[i]); else root = B[i]; }); return { sk: new T.Skeleton(B, S.map(j => new T.Matrix4().fromArray(j.b))), by, root };
}
// محور على عظمة بس اتجاهاته اتجاهات الجسم (للأجنحة والهالات)
export function anchor(by, name, g) { const j = SK[g].find(q => q.n === name), inv = new T.Matrix4().fromArray(j.b), p = V3().setFromMatrixPosition(inv.clone().invert()), o = new T.Group(), m = inv.clone().multiply(new T.Matrix4().makeTranslation(p.x, p.y, p.z)); m.decompose(o.position, o.quaternion, o.scale); by[name].add(o); return o; }
let EXT = null; export const setExt = f => { EXT = f; }; export const CLIP = CODES; export const tpl = () => (META ? { META, SK, CLIPS } : null);
const tv = V3(), tw = V3(), tq = new T.Quaternion(), tq2 = new T.Quaternion(), te = new T.Euler(), tm = new T.Matrix4();
const FACE = [[.10, 'warm'], [.12, 'cool'], [.16, 'joy'], [.08, 'warm'], [.18, 'joy'], [.04, 'cool'], [.08, 'warm'], [.10, 'warm'], [0, 'cool'], [.03, 'cool']]; // ابتسامة كل بطل وتعبيره وقت الظهور
const TB = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head']; // العظام اللي نلفها فوق الحركة، ترجع لأصلها كل فريم
export function build(L0) {
  const L = clean(L0); if (L0.npc) { Object.assign(L, { npc: L0.npc, pal: L0.pal || null, he: 0, id: 0, g: (NM && NM[L0.npc] || {}).g || 0, ht: 1, bw: 1, hd: 7, ok: 0, ey: 0, mo: 0, br: 0, hl: 0, bk: 0, pet: 0, fc: 0 }); } else if (OLD()) L.he = 0; else { L.he = heroOf(L); L.g = [1, 1, 0, 0, 1, 0, 1, 1, 0, 0][L.he - 1]; L.id = L.he; L.ey = L.mo = L.br = 0; } const root = new T.Group(), rg = new T.Group(); root.add(rg);
  const st = { a: 0, lod: -1, want: 0, e: null, mesh: null, mx: null, acts: {}, act: null, n: 0, acc: 0, dead: false, t: Math.random() * 20, bl: 1 + Math.random() * 3, sac: 0, gx: 0, gy: 0, tgx: 0, tgy: 0, hy: 0, hp: 0, sw: V3(), sv: V3(), last: null, sp: 0, ry: 0, turn: 0, W: {}, land: 0, ex: { smile: 0, open: 0, brow: 0, frown: 0, blink: 0 }, air: 0 };
  const ch = { root, look: L, head: null, by: null, ready: null, target: null, talk: 0, mood: null, st, get tris() { return st.e ? st.e.tris : 0; }, set(a) { const was = st.a; st.a = a; st.dir = 0; st.idle = 0; if (!st.mx) return; if (was === 8 && a !== 8 && st.airT > .16) { st.land = 1; if (a === 0) { play('Land'); return; } } if (was === 5 && a > 0 && a < 4 && st.act && st.act.time < 4) layer(CLIPS.pick(5, L), 1.3); play(a); }, gesture(a, s) { if (st.mx) layer(CLIPS.pick(a, L), s || 0); }, update: tick, dispose() { st.dead = true; if (st.e) drop(st.e); st.e = null; if (st.mx) st.mx.stopAllAction(); if (st.mesh) { st.mesh.skeleton.dispose(); st.mesh.material.dispose(); } }, setLod(n) { st.force = n; } };
  const sc = (L.he ? 1 : [.955, 1, 1.05][L.ht]) * SCALE * (L.g ? 1.03 : 1.04), bw = L.he ? 1 : [.95, 1, 1.05][L.bw]; rg.scale.set(sc * bw, sc, sc * bw);
  let S = null, by = null, base = {};
  // طبقة للنص الأعلى: تلويح أو كلام وهو يمشي. وزنها أعلى من الحركة الأساسية فتغطيها بدون ما تلمس الرجول
  const UPB = /^(spine_0[23]|clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb|neck|Head)/;
  function layer(c, s) { const k = 'U_' + c.name; let a = st.acts[k]; if (!a) { const u = new T.AnimationClip(k, c.duration, c.tracks.filter(t => UPB.test(t.name))); a = st.acts[k] = st.mx.clipAction(u); } if (st.up && st.up !== a) st.up.fadeOut(.2); a.reset().setLoop(T.LoopRepeat).setEffectiveWeight(1); a.play(); st.up = a; st.upT = s || c.duration; st.upW = st.upW || 0; }
  function play(a) {
    const nm = CLIPS.pick(a, L), key = nm.name; st.next = nm.userData && nm.userData.next; st.airT = 0; st.fall = 0; let c = st.acts[key]; if (!c) { c = st.acts[key] = st.mx.clipAction(nm); if (nm.userData && nm.userData.once) { c.setLoop(T.LoopOnce); c.clampWhenFinished = true; } } if (st.act === c) return; c.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play(); if (a > 0 && a < 4 && st.act && st.act.ph) { const o = st.act.getClip(); c.time = st.act.time / o.duration * c.getClip().duration; } c.ph = a > 0 && a < 4; if (st.act) { const f = a === 8 ? .09 : a === 'Land' ? .07 : typeof a === 'string' ? .32 : st.act.ph && !c.ph ? .30 : c.ph && !st.act.ph ? .20 : .26; st.act.crossFadeTo(c, f, false); } st.act = c; st.ref = nm.userData ? nm.userData.sp : 0;
  }
  async function want(n) { if (st.busy || st.dead) return; st.busy = true; try { const e = await geoFor(L, n); if (st.dead) { drop(e); return; } const old = st.e; st.e = e; st.lod = n; if (!st.mesh) make(e); else { st.mesh.geometry = e.g; } drop(old); rg.position.y = e.lift * sc; } catch (x) { console.warn('hero', x.message); st.fail = (st.fail || 0) + 1; } finally { st.busy = false; } }
  function make(e) {
    S = skeleton(skid(L)); by = ch.by = S.by; rg.add(S.root); const m = st.mesh = new T.SkinnedMesh(e.g, material()); m.castShadow = m.receiveShadow = true; if (L.he || L.npc) faceOn(m.material.userData.u.uFace, L, L.npc ? faceTex('n_' + L.npc, 2) : faceTex(L.he - 1, ch.hq)); if (ch.fill) m.material.userData.u.uHi.value = ch.fill; m.bind(S.sk, new T.Matrix4()); m.boundingSphere = new T.Sphere(V3(0, .95, 0), 1.6); rg.add(m); ch.head = by.Head; st.mx = new T.AnimationMixer(rg); if (EXT) st.ext = EXT(by, rg, L, ch); play(st.a); st.mx.update(Math.random() * 2); pose(0);
  }
  function pose(dt) { // طبقات فوق الحركة: الراس يلتفت، الهبوط، التنفس
    const f = st.lod < 2; if (!L.he) by.Head.scale.setScalar(L.g ? 1.045 : 1.075);
    if (f) {
      let hy = 0, hp = 0; if (ch.target && (st.a < 9 && st.a !== 6 || st.a > 19)) { by.Head.getWorldPosition(tv); tw.copy(ch.target).sub(tv); rg.getWorldQuaternion(tq); tw.applyQuaternion(tq.invert()); hy = Math.atan2(tw.x, tw.z); hp = -Math.atan2(tw.y, Math.hypot(tw.x, tw.z)); if (Math.abs(hy) > 1.75) hy = hp = 0; } st.lk = [hy, hp]; const my = Math.max(-1.05, Math.min(1.05, hy)), mp = Math.max(-.5, Math.min(.5, hp)), k = 1 - Math.exp(-dt * 5); st.hy += (my * .82 - st.hy) * k; st.hp += (mp * .8 - st.hp) * k;
      if (Math.abs(st.hy) + Math.abs(st.hp) > .004) for (const [n, w] of [['spine_03', .16], ['neck_01', .34], ['Head', .5]]) turn(by[n], st.hp * w, st.hy * w);
      if (st.land > 0) { st.land = Math.max(0, st.land - dt * 3.2); const q = Math.sin(Math.min(1, st.land) * Math.PI) * .085; by.pelvis.position.y -= 0; root.children[0].position.y = (st.e.lift - q * .0) * sc; }
      if (st.a < 4 && Math.abs(st.ac || 0) > .15) { const l = Math.max(-.16, Math.min(.16, st.ac * .022)); turn(by.spine_01, l * .5, 0); turn(by.spine_02, l * .5, 0); } // يميل مع الانطلاقة ويرجع لورا مع الوقفة
      if (st.land > 0 && st.a > 0) { const q = Math.sin(st.land * Math.PI) * .22; turn(by.spine_01, q * .5, 0); turn(by.spine_02, q * .5, 0); turn(by.neck_01, -q * .5, 0); }
      if (Math.abs(st.turn) > .02) turn(by.spine_02, 0, Math.max(-.3, Math.min(.3, st.turn * .12)), Math.max(-.12, Math.min(.12, -st.turn * .05 * Math.min(1, st.sp / 4))));
    }
  }
  // قرارات الحركة: اتجاه المشي، اللف بالمكان، تسلسل القفزة، وحركة عفوية وقت الوقوف
  function brain(d) {
    const A = st.act; if (!A) return; if (st.up) { st.upT -= d; const w = st.upT > .25 ? 1 : 0; st.upW += (w - st.upW) * Math.min(1, d * 9); st.up.setEffectiveWeight(st.upW * 24); if (!w && st.upW < .02) { st.up.stop(); st.up = null; } }
    if (st.a === 8) { st.airT += d; if (st.airT > 1.25 && !st.fall) { st.fall = 1; play('Fall'); st.fall = 1; st.airT = 1.3; } }
    if (st.next != null && A.loop === T.LoopOnce && A.time >= A.getClip().duration - .16) { const n = st.next, t = st.airT; play(n !== 0 ? n : st.a > 4 && CLIPS.pick(st.a, L) === A.getClip() ? 0 : st.a); st.airT = t; return; }
    if (st.a > 0 && st.a < 4 && st.sp > .6 && st.lv) { const a = Math.atan2(st.lv[0], st.lv[1]), q = Math.abs(a), dr = q < 1.05 ? (st.a === 1 && st.sp > (st.dir === 'Brisk' ? 1.35 : 1.6) ? 'Brisk' : 0) : q > 2.2 ? 'WalkB' : a > 0 ? 'StrL' : 'StrR'; if (dr !== st.dir) { st.dw = (st.dw || 0) + d; if (st.dw > .16) { st.dir = dr; st.dw = 0; play(dr || st.a); st.act.ph = 1; } } else st.dw = 0; }
    if (st.a === 0 && L.he) { const t = Math.abs(st.turn) > 1.1 && st.sp < .35 ? (st.turn > 0 ? 'TurnL' : 'TurnR') : 0; if (t !== (st.tn || 0)) { st.tw = (st.tw || 0) + d; if (st.tw > (t ? .10 : .22)) { st.tn = t; st.tw = 0; play(t || 0); } } else st.tw = 0; if (!t) { st.idle += d; if (st.idle > (st.fd || (st.fd = 9 + Math.random() * 10)) && !ch.still && !ch.target) { st.idle = 0; st.fd = 0; play('Fid'); } } }
  }
  function turn(b, x, y, z = 0) { b.parent.updateWorldMatrix(true, false); rg.getWorldQuaternion(tq); b.parent.getWorldQuaternion(tq2); const r = tq2.invert().multiply(tq); te.set(x, y, z, 'YXZ'); const d = new T.Quaternion().setFromEuler(te); b.quaternion.premultiply(r.clone().multiply(d).multiply(r.clone().invert())); }
  function facial(dt) {
    const e = st.e, X = st.ex; if (!e || !e.fn) return; if (e.own && e.own !== ch && e.ref > 1 && !ch.studio && !e.own.st.dead) return; e.own = ch; st.t += dt; st.bl -= dt; const b0 = L.he ? [.17, .18, .16, .20, .11, .24, .16, .15, .16, .24][L.he - 1] : L.npc ? .14 : [0, .12, .38][L.ey] || 0; let bl = b0; if (st.bl < .22) { const q = st.bl / .22; bl = Math.max(b0, q > .55 ? (1 - q) / .45 : q / .55); if (st.bl <= 0) st.bl = Math.random() < .16 ? .34 : 1.8 + Math.random() * 4.2; }
    st.sac -= dt; if (st.sac <= 0) { st.sac = .5 + Math.random() * 2.4; st.tgx = (Math.random() - .5) * .20; st.tgy = (Math.random() - .5) * .09; } let gx = st.tgx, gy = st.tgy; if (ch.target && st.lk && (st.lk[0] || st.lk[1])) { gx = Math.max(-.40, Math.min(.40, (st.lk[0] - st.hy) * .75)) + st.tgx * .3; gy = Math.max(-.20, Math.min(.20, -(st.lk[1] - st.hp) * .7)) + st.tgy * .3; } const k = 1 - Math.exp(-dt * 22); st.gx += (gx - st.gx) * k; st.gy += (gy - st.gy) * k; const u = st.mesh.material.userData.u; u.uGz.value.set(st.gx, st.gy); u.uLid.value = bl;
    const md = ch.mood || (st.a === 4 || st.a === 11 || st.a === 12 ? 'joy' : st.a === 5 ? 'warm' : st.a > 19 && L.he ? FACE[L.he - 1][1] : null), T0 = L.he ? { smile: FACE[L.he - 1][0], open: 0, brow: 0, frown: 0 } : { smile: [.30, .75, .10][L.mo] + (L.ey === 1 ? .15 : 0), open: [0, .12, .20][L.mo], brow: [0, .15, .85][L.mo], frown: L.br === 1 ? .35 : 0 }; if (md === 'joy') { T0.smile = 1; T0.open = .38 + .14 * Math.sin(st.t * 7); T0.brow = .5; T0.frown = 0; } else if (md === 'warm') { T0.smile = .85; T0.brow = .4; } else if (md === 'cool') { T0.frown = .6; T0.smile = .22; }
    if (ch.talk > 0) { ch.talk -= dt; T0.open = .18 + .30 * Math.abs(Math.sin(st.t * 11.3) * Math.sin(st.t * 6.1 + 1)); T0.brow += .25 * Math.sin(st.t * 2.3); } const kk = 1 - Math.exp(-dt * 9); let ch_ = Math.abs(X.blink - bl) > .01; X.blink = bl; for (const n in T0) { const d = T0[n] - X[n]; if (Math.abs(d) > .004) { X[n] += d * kk; ch_ = true; } } if (!ch_ && st.fg === e) return; st.fg = e;
    const at = e.g.attributes.position, P = at.array; P.set(e.base); for (const [b, M] of e.face) for (const n in X) { const w = X[n], D = M[n]; if (!D || w < .004) continue; const I = D.I, Q = D.D; for (let i = 0; i < I.length; i++) { const o = (b + I[i]) * 3; P[o] += Q[i * 3] * w; P[o + 1] += Q[i * 3 + 1] * w; P[o + 2] += Q[i * 3 + 2] * w; } } at.clearUpdateRanges(); at.addUpdateRange(0, e.fn * 3); at.needsUpdate = true;
  }
  function tick(dt) {
    if (st.dead || !META) return; const now = performance.now(); if (now - TSTAMP > 4) { TSTAMP = now; TIME.value = now / 1000 % 3600; }
    if (++st.n % 12 === 1 || !st.mesh) { let l = 0; if (st.force != null) l = st.force; else if (CAM) { const d = CAM.position.distanceTo(root.getWorldPosition(tv)); l = d > LODS[1] ? 2 : d > LODS[0] ? 1 : 0; if (st.lod >= 0 && l < st.lod && d > LODS[l] * .92) l = st.lod; if (QL === 2 && !ch.me && !ch.studio) l = Math.max(1, l); if (ch.minLod) l = Math.max(l, ch.minLod); } if (l !== st.lod && (st.fail || 0) < 4) want(l); }
    if (!st.mx) return; st.acc += dt; const every = st.lod === 2 ? 4 : st.lod === 1 ? 2 : 1; if (st.n % every) return; const d = Math.min(.12, st.acc); st.acc = 0;
    root.getWorldPosition(tw); const ry = root.parent ? root.parent.rotation.y : 0; if (st.last && d > 0) { const vx = (tw.x - st.last.x) / d, vz = (tw.z - st.last.z) / d, vy = (tw.y - st.last.y) / d, v = Math.min(12, Math.hypot(vx, vz)); { const c = Math.cos(ry), s_ = Math.sin(ry), k = Math.min(1, d * 9), l = st.lv || (st.lv = [0, 0]); l[0] += (vx * c - vz * s_ - l[0]) * k; l[1] += (vx * s_ + vz * c - l[1]) * k; const a = (l[1] - (st.fz || 0)) / d; st.fz = l[1]; st.ac = (st.ac || 0) + (Math.max(-9, Math.min(9, a)) - (st.ac || 0)) * Math.min(1, d * 6); } st.sp += (v - st.sp) * Math.min(1, d * 7); let dr = ry - st.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)) / d; st.turn += (Math.max(-6, Math.min(6, dr)) - st.turn) * Math.min(1, d * 6); // نابض للشعر والقماش
        rg.getWorldQuaternion(tq); tv.set(-Math.max(-9, Math.min(9, vx)), -Math.max(-7, Math.min(7, vy)) * .5, -Math.max(-9, Math.min(9, vz))).applyQuaternion(tq.invert()).multiplyScalar(.030); tv.x += -st.turn * .018; const s = 60, c = 9; for (const a of ['x', 'y', 'z']) { st.sv[a] += ((tv[a] - st.sw[a]) * s - st.sv[a] * c) * d; st.sw[a] += st.sv[a] * d; } st.sw.clampLength(0, .34); st.mesh.material.userData.u.uSw.value.copy(st.sw); if (st.act && st.act.ph && st.ref) st.act.timeScale = Math.max(.55, Math.min(2.05, st.sp / (st.ref * sc))) || 1; } st.last = (st.last || V3()).copy(tw); st.ry = ry;
    if (st.sv4) st.sv4.forEach((q, i) => by[TB[i]].quaternion.copy(q)); st.mx.update(d); st.sv4 = st.sv4 || TB.map(() => new T.Quaternion()); st.sv4.forEach((q, i) => q.copy(by[TB[i]].quaternion)); brain(d); pose(d); if (st.lod === 0) facial(d); if (st.ext) st.ext(d);
  }
  ch.ready = load().then(() => { if (!st.mesh) return want(st.force != null ? st.force : CAM && CAM.position.distanceTo(root.getWorldPosition(tv)) > LODS[1] ? 2 : 0); }).catch(e => console.warn('hero', e.message)); return ch;
}
const EYE = [1.657, 1.717, 1.703, 1.716, 1.564, 1.773, 1.655, 1.662, 1.728, 1.730]; export const eyeH = L => L.he ? EYE[L.he - 1] * (L.g ? 1.03 : 1.04) + .025 : [1.6, 1.74, 1.88][L.ht == null ? 1 : L.ht]; // ارتفاع العين لكل بطل
export const preload = async L => { await load(); const l = clean(L); if (!OLD()) l.he = heroOf(l); await Promise.all(plan(l).list.map(([f]) => file(f))); };
export const stats = () => { let t = 0, v = 0; for (const e of GEO.values()) { t += e.tris * e.ref; v += e.g.attributes.position.count; } return { geos: GEO.size, tris: t, verts: v, files: FILES.size }; };
