// زومبي الديرة: موديلات Zombie Apocalypse Kit من Quaternius (رخصة CC0، public/zkit/LICENSE.txt)
// الناجين (Matt, Shaun, Lis, Sam) والزومبي (Basic, Chubby, Arm, Ribcage) والكلب (German Shepherd).
// الحركات: الناجين كلهم ياخذون من s_anims.glb (نفس الهيكل)، والزومبي من z_Basic.glb، والزاحف (Ribcage) والكلب حركاتهم معهم.
// الواجهة نفس makeChar بالقصر: { root, bones, play(name, fade, speed), update(dt), anim } عشان zombie.js ما يتغير كثير.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import * as SkeletonUtils from './vendor/SkeletonUtils.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

const DIR = 'zkit/', V = '?v=1';
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const get = f => new Promise((ok, no) => loader.load(DIR + f + V, ok, undefined, no));
const A = { src: {}, clips: { s: {}, z: {}, r: {}, d: {} }, weap: {}, mats: {} };
export const WEAPONS = ['Axe', 'Guitar', 'Knife', 'Pistol', 'Rifle', 'Shotgun', 'SMG', 'Spear', 'WoodenBat_Barbed', 'WoodenBat_Saw'];

let ready = null; export const __A = A;
export function load() {
  return ready || (ready = (async () => {
    const names = ['s_Matt', 's_Shaun', 's_Lis', 's_Sam', 's_anims', 'z_Basic', 'z_Chubby', 'z_Arm', 'z_Ribcage', 'dog'];
    const L = await Promise.all(names.map(n => get(n + '.glb')));
    names.forEach((n, i) => { A.src[n] = L[i]; });
    for (const c of A.src.s_anims.animations) A.clips.s[c.name] = c;
    for (const c of A.src.z_Basic.animations) A.clips.z[c.name] = c;
    for (const c of A.src.z_Ribcage.animations) A.clips.r[c.name] = c;
    for (const c of A.src.dog.animations) A.clips.d[c.name] = c;
    // الأسلحة: موجودة بموديل Matt مركبة على عظمة اليد، ناخذ مكانها ونخفيها منه
    A.src.s_Matt.scene.traverse(o => { if (WEAPONS.includes(o.name)) A.weap[o.name] = o; });
    for (const k in A.src) A.src[k].scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    return true;
  })());
}

// أسماء حركات القصر القديمة ← حركات الحزمة (عشان الكود القديم يشتغل)
const MAP_S = { Idle_Loop: 'Idle_Gun', Jog_Fwd_Loop: 'Run_Gun', Walk_Loop: 'Walk_Gun', Death01: 'Death', Hit_Knockback: 'HitReact', Punch_Jab: 'Punch' };
const MAP_Z = { Zombie_Walk_Fwd_Loop: 'Walk', Zombie_Idle_Loop: 'Idle', Zombie_Scratch: 'Punch', Death01: 'Death', Hit_Knockback: 'HitReact', Idle_Loop: 'Idle', Jog_Fwd_Loop: 'Run' };
const MAP_R = { Zombie_Walk_Fwd_Loop: 'Crawl', Walk: 'Crawl', Run: 'Crawl', Zombie_Idle_Loop: 'Idle', Zombie_Scratch: 'HitReact', Punch: 'HitReact', Death01: 'Death', Hit_Knockback: 'HitReact' };
const MAP_D = { Zombie_Walk_Fwd_Loop: 'Run', Walk: 'Walk', Zombie_Idle_Loop: 'Idle', Zombie_Scratch: 'Attack', Punch: 'Attack', Death01: 'Death', Hit_Knockback: 'HitReact_Left', HitReact: 'HitReact_Left', Idle_Loop: 'Idle', Jog_Fwd_Loop: 'Run' };
const ONCE = /^(Death|HitReact|Punch|Attack|Stab|Slash|Wave|Idle_Attack|Run_Attack)/;

// خامة لكل لون (الأطلس نفسه مضروب باللون)
let glowOn = false;
function tinted(m, hex, emis) {
  if (hex == null && !emis) return m;
  const k = m.uuid + ':' + hex + ':' + (emis || ''); if (A.mats[k]) return A.mats[k];
  const c = m.clone(); if (hex != null) c.color = new THREE.Color(hex); if (emis) { c.emissive = new THREE.Color(emis[0]); c.emissiveIntensity = emis[1]; }
  else if (glowOn) { c.emissiveMap = c.map; c.emissive = new THREE.Color(0xffffff); c.emissiveIntensity = .22; } // يبانون شوي بالظلام
  return A.mats[k] = c;
}

function build(srcName, clipSet, map, opt = {}) {
  const src = A.src[srcName], root = SkeletonUtils.clone(src.scene), bones = {};
  root.traverse(o => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) { if (WEAPONS.includes(o.name)) o.visible = false; if (opt.tint != null || opt.emis) o.material = tinted(o.material, opt.tint, opt.emis); }
  });
  // أسماء العظام اللي يستخدمها zombie.js (الإكسسوارات والإيم)
  bones.spine_03 = bones.Torso || bones.Torso2 || bones.Body; if (!bones.Head) bones.Head = bones.Neck3 || bones.Neck;
  bones.hand_r = bones.Middle1L || null; // الحزمة ماسكة السلاح باليد اليسرى بالاسم (هي اليمين بالشكل)
  const wrap = new THREE.Group(); wrap.add(root); if (opt.scale) root.scale.setScalar(opt.scale);
  const mixer = new THREE.AnimationMixer(root), acts = {}, clips = A.clips[clipSet];
  let cur = null, curName = '';
  const ch = {
    root: wrap, inner: root, bones, mixer, kit: true, kind: opt.kind || srcName,
    play(name, fade = .25, speed = 1) {
      const back = name.endsWith('#b'), base = back ? name.slice(0, -2) : name, real = map[base] || base, c = clips[real]; if (!c) return;
      const key = real + (back ? '#b' : '');
      const a = acts[key] || (acts[key] = mixer.clipAction(back ? new THREE.AnimationClip(key, c.duration, c.tracks) : c));
      a.timeScale = back ? -Math.abs(speed) : speed;
      if (cur === a) return a;
      a.reset(); a.enabled = true; a.setEffectiveWeight(1);
      if (ONCE.test(real)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
      if (back) a.time = c.duration;
      if (cur) a.crossFadeFrom(cur, fade, false); a.play(); cur = a; curName = name; return a;
    },
    update(dt) { mixer.update(dt); },
    get anim() { return curName; },
    // السلاح باليد: اسم من WEAPONS أو null. يرجع العظمة عشان تقدر تركّب سلاح مرسوم
    weapon(w, tint) {
      if (ch.wk === w + ':' + tint) return; ch.wk = w + ':' + tint;
      if (ch.wm) { ch.wm.parent && ch.wm.parent.remove(ch.wm); ch.wm = null; }
      const src = w && A.weap[w], hand = bones.Middle1L; if (!src || !hand) return;
      const m = src.clone(true); m.visible = true; m.traverse(o => { if (o.isMesh) { o.visible = true; o.castShadow = true; if (tint) o.material = tinted(o.material, tint[0], tint[1]); } });
      m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale); hand.add(m); ch.wm = m;
    }
  };
  ch.play(opt.first || 'Idle', 0);
  return ch;
}

// الناجين: كل شخصية بالمتجر لها موديل ولون
export const SURV = { abu: ['s_Matt'], sultan: ['s_Shaun'], noura: ['s_Sam'], muhannad: ['s_Matt'], saleh: ['s_Shaun'], umsalem: ['s_Lis'], captain: ['s_Shaun'], tarteeb: ['s_Matt', null, [0x6a4a00, .35]], ghost: ['s_Sam', 0x9a9ab8] };
export function survivor(id) { const s = SURV[id] || SURV.abu; return build(s[0], 's', MAP_S, { tint: s[1], emis: s[2], first: 'Idle_Gun', kind: s[0] }); }

// الزومبي: n عادي، h جوعان (أحمر)، k العملاق، a المدرّع، m أم الزومبي، g الحارس، s الصارخ، c الزاحف، d كلب زومبي، x الذهبي
export function zombie(type, i = 0) { glowOn = true; try { return zombie0(type, i); } finally { glowOn = false; } }
function zombie0(type, i) {
  if (type === 'c') return build('z_Ribcage', 'r', MAP_R, { tint: 0x9a8a80, first: 'Crawl', kind: 'z_Ribcage' });
  if (type === 'd') return build('dog', 'd', MAP_D, { tint: 0x6a7258, emis: [0x2a0000, .3], first: 'Run', kind: 'zdog' });
  const pick = { k: 'z_Chubby', m: 'z_Chubby', a: 'z_Basic', g: 'z_Basic', s: 'z_Arm', h: 'z_Arm' }[type] || ['z_Basic', 'z_Arm', 'z_Basic', 'z_Chubby'][i % 4];
  // ألوان أوسخ وأغمق من الأصل عشان يصيرون مخيفين أكثر
  const tint = { h: 0xc07068, a: 0x9aa2a8, m: 0x98b878, s: 0xd0d4e0, g: 0xa0a898, k: 0xa89880, x: 0xffe08a }[type] ?? [0xaab898, 0xb8b0a4, 0x9eaa90, 0xaca498][i % 4];
  return build(pick, 'z', MAP_Z, { tint, first: 'Walk', kind: pick });
}
// كلب مساعد (مع اللاعب)
export function dog() { return build('dog', 'd', MAP_D, { first: 'Idle', kind: 'dog' }); }
// اللاعب لما يصير زومبي
export function zombiePlayer(h) { return build(['z_Basic', 'z_Arm'][h % 2], 'z', MAP_Z, { tint: 0x9ab088, first: 'Idle', kind: 'zp' }); }

// جيب الهروب: بيك أب مدرّع من الحزمة. نحطه على طول x ومقدمته لـ +x (مثل الجيب القديم) وطوله ٤٫٤
let carP = null;
export function car() {
  carP = carP || get('car.glb').then(gl => { const src = gl.scene; src.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); return src; });
  return carP.then(src => {
    const inner = src.clone(true), box = new THREE.Box3().setFromObject(inner), sz = box.getSize(new THREE.Vector3());
    const alongZ = sz.z > sz.x, len = Math.max(sz.x, sz.z), k = 4.4 / len, w = new THREE.Group(), pivot = new THREE.Group();
    const c = box.getCenter(new THREE.Vector3()); inner.position.set(-c.x, -box.min.y, -c.z); pivot.add(inner); pivot.scale.setScalar(k);
    pivot.rotation.y = alongZ ? Math.PI / 2 * CAR_FWD : (CAR_FWD < 0 ? Math.PI : 0); w.add(pivot); return w;
  });
}
export let CAR_FWD = 1; // +1 لو مقدمة الموديل لـ +z
