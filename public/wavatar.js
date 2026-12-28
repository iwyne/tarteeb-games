// ===== شخصيات عالم ترتيب (نسخة بليندر): هيكل عظمي + حركات + قطع لبس كثيرة من ملف واحد wchar/av.glb =====
// الملف يتسوى بسكربت بليندر (tools/blender-avatar.py). كل قطعة mesh باسم ثابت، والشخصية تتركّب بدمج القطع الظاهرة بـ mesh وحدة
// (رسمات قليلة للجوال) وتتلوّن حسب الشكل. الحركات من الملف: وقوف، مشي، هرولة، ركض، رقص، تحية، قعدة.
// LOD: لما تبعد الكاميرا تختفي الحدود السوداء وتخف تحديثات الحركة.
import * as T from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

export const SKIN = ['#f6dcc8', '#ecc3a3', '#dba57c', '#c68b5e', '#a8734f', '#8a5a3a', '#6b4129', '#4e2e1c'];
export const EYEC = ['#4a2a14', '#1b1512', '#2f6b3a', '#2a5bd7', '#8a7a3a', '#8a8f96'];
export const HAIRC = ['#1b1512', '#3a2416', '#6b4423', '#a8743a', '#d9b26a', '#b8462e', '#d8d4cc', '#3d5bd6', '#d14a8a', '#1f9d55'];
export const OCOL = ['#f4f1ea', '#1a1a1f', '#6b4a2e', '#c9b48a', '#2a5bd7', '#1f9d55', '#e8362d', '#ffc928', '#8a4fd6', '#ff8a1f', '#5fd0c0', '#ff7aa8', '#1c6a70', '#342a6b', '#141f3c', '#e0604a', '#26242b', '#7a1522', '#8fa3b8', '#39594a'];
export const O2 = ['#2b2b33', '#2a1c12', '#4a5a7a', '#c9b48a', '#1f3a2a', '#7a1f2a', '#f4f1ea', '#6a6a6a', '#2a5bd7', '#e8362d', '#efe6d2', '#b9b0dc', '#6d0f1c', '#e9e2d6', '#3e5a86'];
export const SHOEC = ['#3a2a22', '#f4f1ea', '#1a1a1f', '#e8362d', '#2a5bd7', '#c9a25a', '#1f9d55', '#ff8a1f', '#5a3620', '#e8b93c', '#4a3f7a'];
export const HDC = ['#1a1a1f', '#f4f1ea', '#e8362d', '#2a5bd7', '#1f9d55', '#ffc928', '#8a4fd6', '#ff7aa8', '#6b4a2e', '#5fd0c0', '#3a4236', '#6d0f1c', '#3b5a8a', '#2b2024'];
export const TRIM = ['#d1a04a', '#c3c8d2', '#c98a6a', '#2f9aa0', '#e9dcc2', '#8b6cf0', '#c93a4a', '#2a2a30'];
export const LIPS = ['', '#b5524e', '#8f2438', '#d9747a', '#6b3a3a'];
export const OPTS = {
  g: ['ولد', 'بنت'], ey: ['عادية', 'مبسوط', 'نعسان'], br: ['عادية', 'حادة', 'عريضة'], mo: ['ابتسامة', 'ضحكة', 'مستغرب'],
  hr: ['قصير', 'كيرلي', 'طويل', 'كعكة', 'مشوّك', 'بدون', 'طويل ناعم', 'ظفيرة نجود', 'قصة راكان', 'كعكتين دانة', 'ذيل غسق'], bd: ['بدون', 'سكسوكة', 'كاملة', 'شنب', 'خفيفة'],
  ok: ['ثوب', 'ثوب + بشت', 'ثوب + فروة', 'عباية', 'هودي', 'تيشيرت', 'جاكيت', 'رياضي', 'زي القائدة', 'بشت التيم', 'معطف نجود', 'رداء سديم', 'بومبر راكان', 'حلة سلطان', 'جاكيت دانة', 'معطف غسق'], lw: ['بنطلون', 'شورت', 'ضيّق نجود', 'كارقو راكان', 'شورت دانة', 'بنطلون غسق'], sh: ['نعال', 'جزمة رياضية', 'بوت', 'بوت طويل', 'بوت نجود', 'خف سديم', 'سنيكر راكان', 'حذاء سلطان', 'بوت دانة', 'بوت غسق'],
  hd: ['شماغ أحمر', 'غترة بيضاء', 'شيلة', 'كاب', 'طاقية شتوية', 'تاج', 'سماعات', 'بدون', 'كاب ضابط', 'تاج الكريستال', 'خوذة الغواص', 'هلال سديم', 'نظارة غوص دانة', 'إكليل غسق'], fc: ['وجه 1', 'وجه 2', 'وجه 3', 'وجه 4', 'وجه 5', 'وجه 6'], id: ['عادية', 'رحّالة', 'هادية', 'رايقة', 'ملكية', 'مرحة', 'غامضة'], gl: ['بدون', 'طبية', 'شمسية'], bg: ['بدون', 'شنطة ظهر'], pet: ['بدون', 'قطة', 'صقر', 'غزال', 'خروف', 'فانوس تايه', 'تنين صغير', 'بومة', 'سمكة هوا', 'فنك', 'شفنين القلب'], bk: ['بدون', 'رداء المدينة', 'أجنحة لؤلؤ', 'أجنحة الليل', 'جعبة الخرائط', 'عباية الغريب', 'وشاح الموكب', 'جناح الخفاش', 'شنطة الرحّال', 'جناح الشفق'], hl: ['بدون', 'هالة نحاس', 'نجوم مرتبة', 'تاج البرج', 'تاج البلاط', 'قرون الظل', 'ريشة الشمس', 'مدار النجمة'], tr: ['بدون', 'أثر البتلات', 'أثر الشرار', 'أثر الغبار الذهبي', 'أثر النجوم'], ht: ['قصير', 'متوسط', 'طويل'], bw: ['نحيف', 'متوسط', 'عريض']
};
export const LIM = { he: 11, of: 6, fc: 6, id: 7, tc: TRIM.length, lp: LIPS.length, bk: 10, hl: 8, tr: 5, ht: 3, bw: 3, pet: 11, pa: 8, g: 2, sk: SKIN.length, ey: 3, ec: EYEC.length, br: 3, mo: 3, hr: 11, hc: HAIRC.length, bd: 5, ok: 16, oc: OCOL.length, o2: O2.length, lw: 6, sh: 10, sc: SHOEC.length, hd: 14, hdc: HDC.length, gl: 3, bg: 2, bgc: HDC.length };
export const DEF = { he: 0, of: 0, fc: 0, id: 0, tc: 0, lp: 0, bk: 0, hl: 0, tr: 0, ht: 1, bw: 1, pet: 0, pa: 0, g: 0, sk: 3, ey: 0, ec: 0, br: 0, mo: 0, hr: 0, hc: 0, bd: 0, ok: 0, oc: 0, o2: 0, lw: 0, sh: 0, sc: 0, hd: 1, hdc: 0, gl: 0, bg: 0, bgc: 0 };
// اللي يحتاج غرض من الباس (نفس أسماء prog.js)
export const NEED = { 'ok:1': 'av:bisht', 'hd:5': 'av:crown', 'hd:0': 'av:shmagh-red', 'gl:2': 'av:shades', 'ok:8': 'av:officer', 'hd:8': 'av:officer', 'ok:9': 'av:tm-bisht', 'hd:9': 'av:tm-crown', 'hd:10': 'av:helmet' };
// وش يفتح كل غرض (يطلع تحت القفل)
export const HOW = { 'av:officer': 'ينفتح لما توصل رانك ماسي بأي لعبة', 'av:tm-bisht': 'لتيم ترتيب بس', 'av:tm-crown': 'لتيم ترتيب بس' };
// الأبطال الستة: طقم كامل جاهز، وكل قطعة فيه تنلبس لحالها بعد
export const HEROES = [
  { n: 'نجود', t: 'الرحّالة', d: 'تعرف الطريق قبل الخريطة.', l: { g: 1, fc: 0, sk: 3, ec: 4, ey: 0, br: 0, mo: 0, lp: 1, hr: 7, hc: 1, ok: 10, oc: 12, o2: 10, tc: 0, lw: 2, sh: 4, sc: 8, bgc: 8, hd: 7, id: 1, ht: 1, bw: 1 } },
  { n: 'سديم', t: 'حارسة الليل', d: 'هدوؤها يسبق النجوم.', l: { g: 1, fc: 5, sk: 1, ec: 3, ey: 0, br: 1, mo: 0, lp: 3, hr: 6, hc: 6, ok: 11, oc: 13, o2: 11, tc: 0, lw: 2, sh: 5, sc: 10, hd: 11, id: 2, ht: 2, bw: 0 } },
  { n: 'راكان', t: 'ولد الحي', d: 'السماعة على رقبته والحي كله يعرفه.', l: { g: 0, fc: 0, sk: 3, ec: 0, ey: 1, br: 0, mo: 1, bd: 4, hr: 8, hc: 0, ok: 12, oc: 15, o2: 6, tc: 3, lw: 3, sh: 6, sc: 1, bgc: 10, hd: 7, id: 3, ht: 1, bw: 1 } },
  { n: 'سلطان', t: 'شيخ المجلس', d: 'يدخل ويهدا المكان.', l: { g: 0, fc: 1, sk: 4, ec: 1, ey: 0, br: 2, mo: 0, bd: 2, hr: 0, hc: 0, ok: 13, oc: 14, o2: 6, tc: 0, sh: 7, sc: 2, bgc: 11, hd: 1, id: 4, ht: 2, bw: 2 } },
  { n: 'دانة', t: 'غواصة اللؤلؤ', d: 'تضحك تحت الموية.', l: { g: 1, fc: 2, sk: 2, ec: 2, ey: 1, br: 1, mo: 1, lp: 3, hr: 9, hc: 5, ok: 14, oc: 15, o2: 10, tc: 3, lw: 4, sh: 8, sc: 9, bgc: 12, hd: 12, id: 5, ht: 0, bw: 1 } },
  { n: 'غسق', t: 'ظل السوق', d: 'ما يتكلم إلا وقت الحاجة.', l: { g: 0, fc: 5, sk: 1, ec: 5, ey: 0, br: 1, mo: 0, hr: 10, hc: 0, ok: 15, oc: 16, o2: 12, tc: 1, lw: 5, sh: 9, sc: 2, bgc: 13, hd: 7, id: 6, ht: 2, bw: 0 } },
  // بطلة عالم الظل: ما تنباع، تنفتح لما تكمل اكتشافات عالمها
  { n: 'قرمز', t: 'ناسجة الجسور', d: 'ربطت أربع جزر بخيط واحد.', ex: 1, l: { g: 1, fc: 1, sk: 0, ec: 3, ey: 0, br: 1, mo: 0, lp: 2, hr: 6, hc: 6, ok: 11, oc: 1, o2: 5, tc: 0, lw: 2, sh: 5, sc: 2, hd: 7, id: 0, ht: 1, bw: 0 } },
  // وملكة التاج، وحارس الفجر، وساحر الشفق: كل واحد له طريقه بعالمه، وما ينباعون
  { n: 'أليورا', t: 'ملكة التاج الأبيض', d: 'كلمتها وحدة، وتسمع الكل قبلها.', ex: 1, l: { g: 1, fc: 5, sk: 0, ec: 3, ey: 0, br: 1, mo: 0, lp: 3, hr: 6, hc: 6, ok: 11, oc: 13, o2: 11, tc: 1, lw: 2, sh: 5, sc: 10, hd: 5, id: 0, ht: 1, bw: 0 } },
  { n: 'آزر', t: 'درع الفجر', d: 'يوقف قدامك وقت الخطر، ووراك وقت الفرح.', ex: 1, l: { g: 0, fc: 1, sk: 1, ec: 5, ey: 0, br: 2, mo: 0, hr: 8, hc: 6, ok: 15, oc: 6, o2: 6, tc: 1, lw: 5, sh: 9, sc: 2, hd: 7, id: 0, ht: 2, bw: 2 } },
  { n: 'نيرون', t: 'حارس الخسوف', d: 'يشوف الخط اللي بين الضو والظل.', ex: 1, l: { g: 0, fc: 5, sk: 1, ec: 3, ey: 0, br: 1, mo: 0, hr: 10, hc: 0, ok: 15, oc: 13, o2: 12, tc: 1, lw: 5, sh: 9, sc: 2, hd: 7, id: 0, ht: 2, bw: 0 } }
];
// العالم القديم ما يعرف القطع الجديدة: يلبس أقرب شي لها
const OLDW = l => ({ ...l, ok: l.ok > 9 ? [6, 3, 6, 1, 4, 8][l.ok - 10] : l.ok, lw: l.lw > 1 ? (l.lw === 4 ? 1 : 0) : l.lw, sh: l.sh > 3 ? [3, 0, 1, 2, 2, 3][l.sh - 4] : l.sh, hr: l.hr > 6 ? [2, 4, 3, 2][l.hr - 7] : l.hr, hd: l.hd > 10 ? 7 : l.hd, bd: l.bd > 3 ? 1 : l.bd });
// الشكل القديم (قبل بليندر) يتحوّل للجديد
function migrate(l) {
  if (!l || l.v === 2) return l;
  if (!Object.keys(l).length) return l;
  const m = (a, v) => a[+v] != null ? a[+v] : undefined;
  return { v: 2, he: l.he, of: l.of, g: l.g, sk: m([0, 2, 3, 4, 6, 7], l.sk), ey: m([0, 1, 0, 2], l.ey), mo: l.mo, hr: l.hr, hc: m([0, 2, 2, 4, 5, 6, 7, 8], l.hc), bd: l.bd, ok: m([0, 2, 1, 3, 4, 6, 7], l.ok), oc: m([0, 2, 1, 4, 5, 6, 7, 8], l.oc), hd: m([0, 1, 1, 2, 3, 4, 5, 7], l.hd), gl: l.gl, bg: l.bg, lw: l.ok === 6 ? 1 : 0, sh: l.ok === 4 || l.ok === 6 ? 1 : 0 };
}
export const clean = l0 => { const l = migrate(l0 && typeof l0 === 'object' ? l0 : {}) || {}, o = { v: 2 }; for (const k in LIM) { const v = +l[k]; o[k] = Number.isInteger(v) && v >= 0 && v < LIM[k] ? v : DEF[k]; } return o; };
// كل لاعب له بطل من الستة: اللي ما اختار، يتحدد له الأقرب لشكله القديم (والشكل القديم يبقى محفوظ بنفس الخانات)
export const heroOf = l => l.he || (l.g ? (l.ok === 3 || l.ok === 11 || l.hd === 2 ? 2 : [4, 5, 7, 14].includes(l.ok) ? 5 : 1) : [15, 8].includes(l.ok) || l.hd === 13 ? 6 : l.ok < 3 || l.ok === 9 || l.ok === 13 ? 4 : 3);
export function fromName(s) {
  let h = 7; for (const c of String(s || 'x')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = n => { const v = h % n; h = (Math.imul(h, 1103515245) + 12345) >>> 0; return v; };
  const g = r(2), ok = g ? [3, 3, 3, 4, 5][r(5)] : [0, 0, 0, 1, 2, 4, 5, 6, 7][r(9)];
  return clean({ v: 2, g, sk: 1 + r(6), ey: r(3), ec: r(3), br: r(3), mo: r(2), hr: g ? 2 + r(2) : r(3), hc: r(4), bd: g ? 0 : r(4), ok, oc: ok === 3 || ok <= 2 ? 0 : 1 + r(11), o2: r(6), lw: ok === 7 ? 1 : 0, sh: ok <= 3 ? 0 : 1 + r(2), sc: r(4), hd: g ? (ok === 3 ? 2 : [2, 4, 6, 7][r(4)]) : ok <= 2 ? 1 : [1, 3, 4, 7][r(4)], hdc: r(6), gl: r(5) === 0 ? 1 : 0, bg: 0, bgc: r(6) });
}

// ---------- تحميل القالب ----------
const URL_GLB = '/wchar/av.glb?v=5';
let TPL = null, LOADING = null, CAM = null;
export const setCam = c => { CAM = c; };
// الجودة (من world.js): 0 عالية، 1 وسط، 2 خفيفة، تقرّب مسافات الـ LOD وتشيل الحدود السوداء عن البعيدين
let LODS = [17, 34];
export const setQuality = q => { LODS = [[17, 34], [12, 24], [7, 16]][q] || LODS; };
export function load() {
  if (LOADING) return LOADING;
  LOADING = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(URL_GLB).then(g => {
    g.scene.updateMatrixWorld(true);
    const rig = g.scene.getObjectByName('rig'); let sk0 = null; const parts = {};
    g.scene.traverse(o => { if (o.isSkinnedMesh && !sk0) sk0 = o.skeleton; });
    const names = sk0.bones.map(b => b.name), idx = Object.fromEntries(names.map((n, i) => [n, i]));
    // الضغط (meshopt) يحط تحويل لكل قطعة داخل inverseBindMatrices، فنرجّع كل القطع لنفس الفضاء قبل الدمج
    const inv = sk0.bones.map(b => b.matrixWorld.clone().invert());
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const pn = o.parent && o.parent !== rig && o.parent.name !== 'rig' ? o.parent.name : o.name;
      const remap = o.skeleton.bones.map(b => idx[b.name]);
      const D = o.skeleton.bones[0].matrixWorld.clone().multiply(o.skeleton.boneInverses[0]);
      (parts[pn] || (parts[pn] = [])).push({ geo: flat(o.geometry, remap, D), mat: o.material.name, col: '#' + o.material.color.getHexString() });
    });
    TPL = { rig, bones: names, inv, parts, clips: g.animations };
    return TPL;
  });
  return LOADING;
}
// نحوّل كل قطعة لمصفوفات عادية (عشان الدمج يكون سهل وسريع)
const _v = new T.Vector3();
function flat(geo, remap, D) {
  const NM = new T.Matrix3().getNormalMatrix(D);
  const a = geo.attributes, n = a.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(a.position, i).applyMatrix4(D); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z;
    _v.fromBufferAttribute(a.normal, i).applyMatrix3(NM).normalize(); N[i * 3] = _v.x; N[i * 3 + 1] = _v.y; N[i * 3 + 2] = _v.z;
    if (a.uv) { U[i * 2] = a.uv.getX(i); U[i * 2 + 1] = a.uv.getY(i); }
    for (let k = 0; k < 4; k++) { SI[i * 4 + k] = remap[a.skinIndex.getComponent(i, k)] || 0; SW[i * 4 + k] = a.skinWeight.getComponent(i, k); }
  }
  const I = geo.index ? Array.from(geo.index.array) : [...Array(n).keys()];
  return { P, N, U, SI, SW, I: Uint32Array.from(I), n };
}
function merge(list) { // list: [[flat,...] لكل مجموعة لون]
  let nv = 0, ni = 0; for (const grp of list) for (const f of grp) { nv += f.n; ni += f.I.length; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4), I = new Uint32Array(ni);
  const geo = new T.BufferGeometry(); let v = 0, k = 0;
  list.forEach((grp, gi) => {
    const k0 = k;
    for (const f of grp) { P.set(f.P, v * 3); N.set(f.N, v * 3); U.set(f.U, v * 2); SI.set(f.SI, v * 4); SW.set(f.SW, v * 4); for (let j = 0; j < f.I.length; j++) I[k++] = f.I[j] + v; v += f.n; }
    geo.addGroup(k0, k - k0, gi);
  });
  geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2));
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(SW, 4)); geo.setIndex(new T.BufferAttribute(I, 1));
  geo.computeBoundingSphere(); geo.boundingSphere.radius = 2; return geo;
}

// ---------- خامات ----------
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const MC = {};
let PBR = false; export const setPBR = v => { PBR = v; }; // المدينة الجديدة: خامات تستقبل نور المدينة بدل رسم الكرتون
const M = (c, map) => { if (PBR) { const k = 'p' + c + (map ? 'm' : ''); return MC[k] || (MC[k] = new T.MeshStandardMaterial({ color: new T.Color(c), roughness: .74, side: T.DoubleSide, map: map || null })); } const k = c + (map ? 'm' : ''); return MC[k] || (MC[k] = new T.MeshToonMaterial({ color: new T.Color(c), gradientMap: grad, side: T.DoubleSide, map: map || null })); };
// خامة التيم: لون يتموّج بين الوردي والبنفسجي والسماوي والنعناعي حسب زاوية الشوف والوقت (مثل الكريستال)
const IRI_T = { value: 0 }; let IRI_M = null, IRI_RAF = 0;
const IRI = () => {
  if (IRI_M) return IRI_M;
  IRI_M = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: grad, side: T.DoubleSide });
  IRI_M.onBeforeCompile = sh => {
    sh.uniforms.uT = IRI_T;
    sh.fragmentShader = 'uniform float uT;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
      float h = fract(fr * 1.3 + uT * 0.12 + vViewPosition.y * 0.35);
      vec3 P0 = vec3(1.0, 0.24, 0.55), P1 = vec3(0.48, 0.36, 1.0), P2 = vec3(0.13, 0.83, 0.93), P3 = vec3(0.24, 0.94, 0.65);
      float q = h * 4.0; vec3 c = q < 1.0 ? mix(P0, P1, q) : q < 2.0 ? mix(P1, P2, q - 1.0) : q < 3.0 ? mix(P2, P3, q - 2.0) : mix(P3, P0, q - 3.0);
      diffuseColor.rgb = mix(c, vec3(1.0), pow(fr, 3.0) * 0.5);
      totalEmissiveRadiance += c * 0.38;`);
  };
  const tick = () => { IRI_T.value = performance.now() / 1000; IRI_RAF = requestAnimationFrame(tick); }; if (!IRI_RAF) tick();
  return IRI_M;
};
const INK = new T.MeshBasicMaterial({ color: 0x16130f, side: T.BackSide });
INK.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += objectNormal * 0.0042;'); };
let RED = null;
const redMap = () => RED || (RED = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#c81e28'; for (let i = 0; i < 64; i += 8) for (let j = 0; j < 64; j += 8) if (((i + j) / 8) % 2 === 0) x.fillRect(i, j, 7, 7); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3.2, 3.2); t.colorSpace = T.SRGBColorSpace; return t; })());

// ---------- تركيب الشكل ----------
const FACE = /^(eyes_|brow_|mouth_|glasses_)/;
export function partsOf(L0) {
  const L = OLDW(L0);
  const P = ['b_base', 'headm', 'eyes_' + L.ey, 'brow_' + L.br, 'mouth_' + L.mo], k = L.ok;
  if (k === 9) P.push('thobe', 'thobe_collar', 'bisht', 'bisht_trim@tm');
  else if (k <= 3) { if (k === 3) P.push('abaya'); else { P.push('thobe', 'thobe_collar'); if (k === 1) P.push('bisht', 'bisht_trim'); if (k === 2) P.push('farwa', 'farwa_fur'); } }
  else if (k === 8) P.push('officer_jacket', 'officer_gold', 'officer_tie', 'cape', 'cape_in', 'sword', 'gloves', 'pants');
  else { P.push(['hoodie', 'tshirt', 'jacket', 'jersey'][k - 4]); if (k === 4) P.push('hoodie_hood'); if (k === 5 || k === 7) P.push('b_farm'); P.push(L.lw ? 'shorts' : 'pants'); if (L.lw) P.push('b_shin'); }
  if (PBR && (k <= 3 || k === 9)) P.push('b_farm'); // بدون الحدود السودا يبان المعصم فاضي
  P.push(k === 8 ? 'boots_tall' : ['sandals', 'sneakers', 'boots', 'boots_tall'][L.sh]); if (L.sh === 0 && k !== 8) P.push('b_feet');
  const hd = L.hd;
  if (hd > 2 && hd !== 10 && L.hr !== 5) P.push(L.hr === 6 ? 'hair_5' : 'hair_' + ((hd === 3 || hd === 4) && (L.hr === 1 || L.hr === 4) ? 0 : L.hr));
  if (!L.g && L.bd) P.push(...[[], ['beard_1'], ['beard_2', 'mus'], ['mus']][L.bd]);
  if (hd <= 1) P.push('shmagh', 'agal'); else if (hd === 2) P.push('shayla'); else if (hd < 7) P.push(['cap', 'beanie', 'crown', 'headphones'][hd - 3]); else if (hd === 8) P.push('officer_cap'); else if (hd === 9) P.push('crown@tm');
  if (L.gl) P.push('glasses_' + L.gl); if (L.bg) P.push('backpack');
  return P;
}
// صنف اللون لكل قطعة/خامة
function cls(part, mat) {
  if (part.endsWith('@tm')) return 'iri'; // قطع التيم: خامة تتلوّن
  if (mat === 'skin') return 'skin'; if (mat === 'hair') return 'hair'; if (mat === 'k_iris') return 'iris';
  if (/^(cap|beanie|shayla|headphones)$/.test(part)) return 'hdc'; if (part === 'shmagh') return 'shmagh'; if (part === 'backpack') return 'bag';
  if (mat === 'main' || mat === 'second' || mat === 'shoe') return mat;
  return 'k:' + mat;
}
function colorOf(c, L, fixed) {
  switch (c) {
    case 'skin': return SKIN[L.sk]; case 'hair': return HAIRC[L.hc]; case 'iris': return EYEC[L.ec];
    case 'main': return (L.ok === 3 || L.ok === 8) && L.oc === 0 ? '#1a1a1f' : OCOL[L.oc];
    case 'second': return L.ok === 9 ? '#17142a' : L.ok === 8 && L.o2 === 0 ? '#4a5233' : O2[L.o2]; case 'shoe': return SHOEC[L.sc]; case 'hdc': return HDC[L.hdc]; case 'bag': return HDC[L.bgc];
    case 'shmagh': return '#ffffff';
  }
  return fixed;
}
const GEO = new Map();
function geoFor(L) {
  const P = partsOf(L), key = P.join(','); let e = GEO.get(key); if (e) return e;
  const groups = new Map(), ink = [];
  for (const pn of P) for (const s of TPL.parts[pn.replace('@tm', '')] || []) {
    const c = cls(pn, s.mat); if (!groups.has(c)) groups.set(c, { list: [], fixed: s.col }); groups.get(c).list.push(s.geo);
    if (!FACE.test(pn)) ink.push(s.geo);
  }
  const cs = [...groups.keys()];
  e = { cs, fixed: cs.map(c => groups.get(c).fixed), geo: merge(cs.map(c => groups.get(c).list)), ink: merge([ink]) };
  if (GEO.size > 60) GEO.delete(GEO.keys().next().value);
  GEO.set(key, e); return e;
}
function cloneBones(o) { const b = o.clone(false); b.children.length = 0; for (const c of o.children) if (c.isBone) b.add(cloneBones(c)); return b; }
let EXT = null; export const setExt = f => { EXT = f; }; export const tpl = () => TPL; // إضافات المدينة الجديدة (realm/acc.js)
export const CLIP = ['Idle', 'Walk', 'Jog', 'Run', 'Dance', 'Wave', 'Sit', 'Chair'];  // 6 قعدة على الأرض، 7 على كرسي/مرجيحة/جمل  // زي القائدة: التحية عسكرية (Salute)
const SCALE = 1.2; // نفس طول الشخصيات القديمة تقريباً

// خوذة الغواص (هدية الباس): تنركب على عظمة الراس، والشباك قدامه مفتوح يبان منه الوجه
let HG = null;
function helmet(head, rg) {
  if (!HG) { const s = (r, a = 24, b = 18) => new T.SphereGeometry(r, a, b), t = (r, q) => new T.TorusGeometry(r, q, 10, 32); HG = { b: s(1, 32, 24), t1: t(1, .1), nut: s(1, 10, 8), cy: new T.CylinderGeometry(1, 1, 1, 14), sh: (() => { const g = new T.SphereGeometry(1, 40, 26), p = g.attributes.position, I = [], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const c = [0, 1, 2].map(k => ix[i + k]), z = c.reduce((q, k) => q + p.getZ(k), 0) / 3, x = c.reduce((q, k) => q + p.getX(k), 0) / 3, y = c.reduce((q, k) => q + p.getY(k), 0) / 3; if (z > 0 && Math.hypot(x, y + .04) < .56 || y < -.86) continue; I.push(...c); } const n = g.clone(); n.setIndex(I); return n; })() }; }
  const cu = M('#d9743a'), br = M('#f0b84e'), gl = M('#0f2c40'), G = new T.Group(), add = (g, m, p, sc, r) => { const o = new T.Mesh(g, m); o.position.set(...p); Array.isArray(sc) ? o.scale.set(...sc) : o.scale.setScalar(sc); if (r) o.rotation.set(...r); o.castShadow = true; G.add(o); return o; };
  add(HG.sh, cu, [0, 0, 0], 1); const k = add(HG.sh, HG.ink ||= new T.MeshBasicMaterial({ color: 0x16130f, side: T.BackSide }), [0, 0, 0], 1.035); k.castShadow = false; add(HG.t1, br, [0, -.04, .83], [.58, .58, .8]); add(HG.t1, br, [0, -.86, 0], [.66, .66, 1.3], [Math.PI / 2, 0, 0]); add(HG.cy, br, [0, 1.06, 0], [.17, .24, .17]); add(HG.nut, br, [0, 1.2, 0], .2);
  for (const x of [-1, 1]) { add(HG.t1, br, [x * .9, .06, .2], [.28, .28, .7], [0, x * 1.35, 0]); add(HG.b, gl, [x * .86, .06, .2], [.08, .25, .25]); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(HG.nut, br, [Math.cos(a) * .58, -.04 + Math.sin(a) * .58, .9], .055); }
  // حجم ومكان الراس من القالب نفسه
  if (!HG.fit) { const B = new T.Box3(); for (const s of TPL.parts.headm || []) for (let i = 0; i < s.geo.n; i++) B.expandByPoint(tmp.fromArray(s.geo.P, i * 3)); HG.fit = B; } const c = HG.fit.getCenter(new T.Vector3()), z = HG.fit.getSize(new T.Vector3()), R = Math.max(z.x, z.y, z.z) * .5 * 1.32, inv = TPL.inv[TPL.bones.indexOf('head')], m = new T.Matrix4().multiplyMatrices(inv, new T.Matrix4().compose(c, new T.Quaternion(), new T.Vector3(R, R, R))); m.decompose(G.position, G.quaternion, G.scale); head.add(G);
}
export function build(L0) {
  const L = clean(L0), root = new T.Group();
  const ch = { root, look: L, head: null, set(a) { st.a = a; if (st.mx) play(a); }, update(dt) { tick(dt); } };
  const st = { a: 0, mx: null, act: null, acts: {}, acc: 0, lod: 0, ink: null, n: 0 };
  const play = a => {
    const nm = a === 5 && L.ok === 8 ? 'Salute' : CLIP[a] || 'Idle', act = st.acts[nm] || (st.acts[nm] = st.mx.clipAction(TPL.clips.find(c => c.name === nm)));
    if (st.act === act) return; act.reset().setEffectiveWeight(1).play(); if (st.act) st.act.crossFadeTo(act, .22, false); st.act = act;
  };
  const tick = dt => {
    if (!st.mx) return;
    if (CAM && ++st.n % 10 === 0) { // LOD كل عشر فريمات
      const d = CAM.position.distanceTo(root.getWorldPosition(tmp)); st.lod = d > LODS[1] ? 2 : d > LODS[0] ? 1 : 0; st.ink.visible = !PBR && st.lod === 0;
    }
    st.acc += dt; const every = st.lod === 2 ? 4 : st.lod === 1 ? 2 : 1;
    if (st.n % every) return; st.mx.update(st.acc); st.acc = 0;
    if (st.girl) st.girl(); if (st.ext) st.ext(dt);
  };
  const make = () => {
    const e = geoFor(L), rg = new T.Group(), rb = cloneBones(TPL.rig.children.find(c => c.isBone) || TPL.rig.getObjectByName('root'));
    rg.add(rb); const byName = {}; rb.traverse(b => { byName[b.name] = b; });
    const skel = new T.Skeleton(TPL.bones.map(n => byName[n]), TPL.inv);
    const mats = e.cs.map((c, i) => c === 'iri' ? IRI() : c === 'shmagh' ? M(L.hd === 0 ? '#ffffff' : '#ffffff', L.hd === 0 ? redMap() : null) : M(colorOf(c, L, e.fixed[i])));
    const m = new T.SkinnedMesh(e.geo, mats); m.frustumCulled = false; m.castShadow = true; rg.add(m); m.bind(skel, new T.Matrix4());
    const ink = new T.SkinnedMesh(e.ink, INK); ink.frustumCulled = false; rg.add(ink); ink.bind(skel, new T.Matrix4()); ink.visible = !PBR;
    { const h = [.92, 1, 1.08][L.ht], w = [.93, 1, 1.09][L.bw]; rg.scale.set(SCALE * h * w, SCALE * h, SCALE * h * w); } root.add(rg); st.ink = ink; ch.head = byName.head;
    st.mx = new T.AnimationMixer(rg); if (L.hd === 10) helmet(byName.head, rg);
    if (L.g) { const c = byName.chest, h = byName.head; st.girl = () => { c.scale.set(.9, 1, .93); h.scale.setScalar(1.03); }; }
    if (EXT) st.ext = EXT(byName, rg, L, ch);
    play(st.a); st.mx.update(Math.random() * 2); if (st.girl) st.girl();
  };
  if (TPL) make(); else load().then(make).catch(e => console.warn('avatar', e));
  return ch;
}
const tmp = new T.Vector3();
