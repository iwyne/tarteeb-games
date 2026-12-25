// محرك الدخلات الـ3D: توهج، انعكاسات أرضية، ظلال، جسيمات. الدخلات نفسها بـ scenes.js
import * as T from '../vendor/three.module.min.js';
export { T };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
export const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, out3 = x => 1 - Math.pow(1 - clamp(x), 3), rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const back = x => { x = clamp(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){return .5*vn3(p)+.25*vn3(p*2.03)+.125*vn3(p*4.1)+.0625*vn3(p*8.2);}
float crack(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
`;
const cv = document.getElementById('enC');
const mob = matchMedia('(pointer:coarse)').matches;
export const Q = { hi: !mob, mob };
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 400), U = { t: { value: 0 } };
let W = 1, H = 1, scale = 1, fovBase = 50;
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== المعالجة: مشهد HDR ثم توهج 5 مستويات ثم تدريج الألوان =====
const fsG = new T.BufferGeometry(); fsG.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsM = new T.Mesh(fsG), fsS = new T.Scene(); fsM.frustumCulled = false; fsS.add(fsM);
const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pm = (f, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
const rt = (o = {}) => new T.WebGLRenderTarget(4, 4, Object.assign({ type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false }, o));
const main = rt({ depthBuffer: true, samples: 4 }), LV = mob ? 5 : 6, dn = Array.from({ length: LV }, () => rt()), up = Array.from({ length: LV - 1 }, () => rt());
const mDn = pm('uniform sampler2D a;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(a,u+o*px).rgb;return min(c,vec3(24.));}void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l);}gl_FragColor=vec4(c,1.);}', { a: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } });
const mUp = pm('uniform sampler2D a,b;uniform vec2 px;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(a,u+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c/16.+texture2D(b,u).rgb,1.);}', { a: { value: null }, b: { value: null }, px: { value: new T.Vector2() } });
export const GR = { bloom: { value: .16 }, exp: { value: 1 }, ca: { value: 0 }, tint: { value: new T.Color(1, 1, 1) }, sat: { value: 1.08 }, fade: { value: 1 } };
const mOut = pm(`uniform sampler2D a,b;uniform float bloom,exp,ca,sat,t,fade;uniform vec3 tint;
vec3 aces(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=(u-.5)*ca;vec3 c=vec3(texture2D(a,u+d).r,texture2D(a,u).g,texture2D(a,u-d).b)+texture2D(b,u).rgb*bloom;c*=exp*tint;float v=length((u-.5)*vec2(1.05,1.));c*=1.-smoothstep(.35,.95,v)*.7;
c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0),mix(vec3(l),c,sat))*fade;c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
c+=(fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c,1.);}`, Object.assign({ a: { value: null }, b: { value: null }, t: U.t }, GR));
const pass = (m, to) => { fsM.material = m; R.setRenderTarget(to); R.render(fsS, fsC); };

// ===== أرضية تعكس =====
const mirT = rt({ depthBuffer: true, samples: mob ? 0 : 2 }), mirC = new T.PerspectiveCamera(), mirU = { mir: { value: mirT.texture }, mvp: { value: new T.Matrix4() } }; let mirrors = [];
const clipP = new T.Plane(new T.Vector3(0, 1, 0), .02);
// frag يكتب: base (لون)، refl (قوة الانعكاس)، blur (خشونة)، glow (إضاءة ذاتية)
export function mirror(size, frag, un = {}, fog) {
  const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.ShaderMaterial({ transparent: false, uniforms: Object.assign({ t: U.t, fogC: { value: new T.Color(fog || '#000') }, fogD: { value: size * .42 } }, mirU, un),
    vertexShader: 'varying vec3 w;varying vec4 q;uniform mat4 mvp;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=mvp*p;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform sampler2D mir;uniform float t,fogD;uniform vec3 fogC;varying vec3 w;varying vec4 q;${NOISE}${un.decl || ''}
void main(){vec3 base=vec3(0),glow=vec3(0);float refl=.5,blur=.004;vec2 bump=vec2(0);vec2 p=w.xz;float r=length(p);${frag}
vec2 s=q.xy/q.w*.5+.5+bump;vec3 m=vec3(0);float jn=h21(gl_FragCoord.xy)*6.283;for(int i=0;i<6;i++){float a=jn+float(i)*1.047;m+=texture2D(mir,s+vec2(cos(a),sin(a)*1.6)*blur*(.4+float(i)*.2)).rgb;}m/=6.;
vec3 e=normalize(cameraPosition-w);float f=pow(1.-max(0.,e.y),3.);vec3 c=base+m*refl*(.25+.75*f)+glow;c=mix(c,fogC,smoothstep(fogD*.35,fogD,distance(cameraPosition.xz,p)));gl_FragColor=vec4(c,1.);}` }));
  delete m.material.uniforms.decl; m.rotation.x = -Math.PI / 2; m.isMir = true; scene.add(m); mirrors.push(m); return m;
}
function doMirror() {
  if (!mirrors.some(m => m.visible) || cam.position.y < .05) return; cam.updateMatrixWorld(); const d = cam.getWorldDirection(new T.Vector3()), e = cam.position;
  mirC.fov = cam.fov; mirC.aspect = cam.aspect; mirC.near = cam.near; mirC.far = cam.far; mirC.updateProjectionMatrix(); mirC.position.set(e.x, -e.y, e.z); mirC.up.set(0, 1, 0); mirC.lookAt(e.x + d.x, -e.y - d.y, e.z + d.z); mirC.updateMatrixWorld();
  mirU.mvp.value.multiplyMatrices(mirC.projectionMatrix, mirC.matrixWorldInverse); const vis = mirrors.map(m => m.visible); mirrors.forEach(m => m.visible = false); const hid = []; scene.traverse(o => { if (o.noMir && o.visible) { o.visible = false; hid.push(o); } });
  R.clippingPlanes = [clipP]; R.setRenderTarget(mirT); R.clear(); R.render(scene, mirC); R.clippingPlanes = []; mirrors.forEach((m, i) => m.visible = vis[i]); hid.forEach(o => o.visible = true);
}

// ===== جسيمات تنحسب بكرت الشاشة: كل جسيم يعرف متى انولد ووين راح =====
export class Parts {
  constructor(n, o = {}) {
    this.n = n; this.i = 0; const g = this.g = new T.BufferGeometry(), A = (k, s) => { const a = new T.BufferAttribute(new Float32Array(n * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.p = A('position', 3); this.v = A('vel', 3); this.d = A('dat', 4); this.c = A('col', 3); this.d.array.fill(-99); this.lo = 1e9; this.hi = -1;
    this.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.solid ? T.NormalBlending : T.AdditiveBlending, uniforms: { t: U.t, k: { value: 400 }, grav: { value: o.grav || 0 }, drag: { value: o.drag || .001 }, turb: { value: o.turb || 0 }, grow: { value: o.grow || 0 }, floor: { value: o.floor ? 1 : 0 }, al: { value: o.alpha || 1 } },
      vertexShader: `attribute vec3 vel,col;attribute vec4 dat;uniform float t,k,grav,drag,turb,grow,floor;varying vec3 c;varying float a,r;
void main(){float u=t-dat.x,l=u/dat.y;if(u<0.||l<0.||l>1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}float e=(1.-exp(-drag*u))/drag;vec3 p=position+vel*e;p.y-=.5*grav*u*u/(1.+drag*u*.5);
p+=turb*l*vec3(sin(u*3.+dat.w*40.),cos(u*2.3+dat.w*70.),sin(u*2.7+dat.w*90.));if(floor>.5)p.y=abs(p.y)*(p.y<0.?.12:1.);
vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(400.,k*dat.z*(1.+grow*l)/max(.3,-m.z));c=col;a=(1.-l)*min(1.,u*14.);a*=smoothstep(.2,1.2,-m.z);r=dat.w*6.283;}`,
      fragmentShader: o.solid ? `uniform float al;varying vec3 c;varying float a,r;${NOISE}void main(){vec2 p=gl_PointCoord-.5;float d=length(p);p=mat2(cos(r),sin(r),-sin(r),cos(r))*p;float s=smoothstep(.5,.05,d)*smoothstep(.15,.75,fbm(p*4.+r*9.)+.35-d*.4);gl_FragColor=vec4(c,s*a*al);}`
        : 'uniform float al;varying vec3 c;varying float a,r;void main(){float d=length(gl_PointCoord-.5)*2.;float s=max(0.,1.-d);gl_FragColor=vec4(c*(s*s+.9*smoothstep(.65,1.,s))*a*al,1.);}' }));
    this.m.frustumCulled = false; this.m.noMir = !!o.noMir; this.m.renderOrder = o.solid ? 2 : 3; scene.add(this.m); PS.push(this);
  }
  add(x, y, z, vx, vy, vz, life, size, col, k = 1, delay = 0) {
    const i = this.i; this.i = (i + 1) % this.n; this.p.setXYZ(i, x, y, z); this.v.setXYZ(i, vx, vy, vz); this.d.setXYZW(i, U.t.value + delay, life, size, Math.random()); TC.set(col); this.c.setXYZ(i, TC.r * k, TC.g * k, TC.b * k); this.dirty = 1;
  }
  // انفجار كروي
  burst(n, p, s0, s1, life, size, cols, k = 1, o = {}) { for (let i = 0; i < n; i++) { const u = rnd(o.up ? 0 : -1, 1), a = rnd(6.283), r = Math.sqrt(1 - u * u), s = rnd(s0, s1); this.add(p.x + Math.cos(a) * r * (o.r || 0), p.y + u * (o.r || 0), p.z + Math.sin(a) * r * (o.r || 0), Math.cos(a) * r * s, u * s * (o.y || 1) + (o.vy || 0), Math.sin(a) * r * s, life * rnd(.5, 1), size * rnd(.4, 1.3), pick(cols), k * rnd(.6, 1.4)); } }
  flush() { if (this.dirty) { this.dirty = 0; this.p.needsUpdate = this.v.needsUpdate = this.d.needsUpdate = this.c.needsUpdate = true; } }
}
const TC = new T.Color(); let PS = [];

// ===== بيئة للانعكاسات على المعادن: صناديق ضوء ملونة =====
const pmrem = new T.PMREMGenerator(R); let envT = null;
export function env(list, bg = '#05050a', k = 1) {
  const s = new T.Scene(); s.background = new T.Color(bg); const g = new T.BoxGeometry(1, 1, 1);
  list.forEach(([c, i, p, z]) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(...p); m.scale.set(...z); m.lookAt(0, 0, 0); s.add(m); });
  const r = pmrem.fromScene(s, .02); envT = r; scene.environment = r.texture; scene.environmentIntensity = k; s.traverse(o => o.material && o.material.dispose()); g.dispose();
}
// ===== قبة سما =====
export function sky(frag, un = {}) { const m = new T.Mesh(new T.SphereGeometry(180, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: Object.assign({ t: U.t }, un), vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float t;${NOISE}${Object.keys(un).map(k => `uniform ${un[k].ty || 'float'} ${k};`).join('')}
float stars(vec3 v,float s){vec3 p=v*s,i=floor(p);float h=h31(i);vec3 o=vec3(h31(i+3.1),h31(i+5.7),h31(i+9.3));float x=length(fract(p)-.2-.6*o);return step(.93,h)*smoothstep(.11,.0,x)*(.5+h31(i+1.3)*2.5);}
void main(){vec3 v=normalize(d),c=vec3(0);float y=v.y;${frag}gl_FragColor=vec4(c,1.);}` })); m.renderOrder = -10; m.frustumCulled = false; scene.add(m); return m; }
export const add = (g, m, p, par) => { const o = new T.Mesh(g, m); if (p) o.position.copy(p); (par || scene).add(o); return o; };
export const hdr = (c, k) => new T.Color(c).multiplyScalar(k);
export const glowM = (c, k = 3, o = {}) => new T.MeshBasicMaterial(Object.assign({ color: hdr(c, k) }, o));
export const metal = (c, r = .22, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: 1, roughness: r }, o));
export const shader = (vs, fs, un = {}, o = {}) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({ t: U.t }, un), vertexShader: vs, fragmentShader: 'uniform float t;' + NOISE + fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }, o));
export function sun(c, i, p, size = 14) { const l = new T.DirectionalLight(c, i); l.position.set(...p); l.castShadow = true; l.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); const s = l.shadow.camera; s.left = s.bottom = -size; s.right = s.top = size; s.far = 70; l.shadow.bias = -.0006; l.shadow.normalBias = .03; scene.add(l); return l; }
export const lamp = (c, i, p, d = 40) => { const l = new T.PointLight(c, i, d, 1.6); l.position.set(...p); scene.add(l); return l; };
// أنبوب يضيق، للقرون والمخالب واللهب
export function horn(pts, r0, r1, seg = 24, rad = 10, sq = 1) { const c = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(c, seg, 1, rad, false), P = g.attributes.position; for (let i = 0; i <= seg; i++) { const u = i / seg, o = c.getPointAt(u), r = mix(r0, r1, Math.pow(u, .8)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; P.setXYZ(k, o.x + (P.getX(k) - o.x) * r * sq, o.y + (P.getY(k) - o.y) * r, o.z + (P.getZ(k) - o.z) * r); } } g.computeVertexNormals(); return g; }
// برق: شريط متعرج
export function bolt(a, b, w = .05, col = '#bfefff', k = 9, jag = .5) { const n = 12, P = []; for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n), j = Math.sin(i / n * Math.PI) * jag; P.push(p.add(V(rnd(-j, j), rnd(-j, j), rnd(-j, j)))); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'catmullrom', 0), 36, w, 4); const m = add(g, glowM(col, k, { transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.born = U.t.value; BOLTS.push(m); return m; }
let BOLTS = [];
export const fx = { shake: 0, kick: 0 };

function size() { const d = Math.min(devicePixelRatio || 1, mob ? 1.6 : 2) * scale; W = Math.max(2, Math.round(innerWidth * d)); H = Math.max(2, Math.round(innerHeight * d)); R.setPixelRatio(1); R.setSize(W, H, false); main.setSize(W, H); let w = W, h = H; dn.forEach((t, i) => { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); t.setSize(w, h); if (up[i]) up[i].setSize(w, h); }); const q = mob ? .4 : .5; mirT.setSize(W * q | 0, H * q | 0); }
// بالجوال الطولي نوسّع العدسة عشان المشهد ما ينقص من الجنب
function lens(f) { fovBase = f; cam.aspect = innerWidth / innerHeight; const need = 2 * Math.atan(Math.tan(f * .9 * Math.PI / 360) / cam.aspect) * 180 / Math.PI; cam.fov = cam.aspect < 1 ? Math.min(84, Math.max(f, need)) : f; cam.updateProjectionMatrix(); }
export const setLens = lens;
addEventListener('resize', () => { if (cur) { size(); lens(fovBase); } });
function draw() {
  PS.forEach(p => { p.flush(); p.m.material.uniforms.k.value = H / Math.tan(cam.fov * Math.PI / 360) * .5; }); R.autoClear = true; doMirror(); R.setRenderTarget(main); R.clear(); R.render(scene, cam);
  let src = main; dn.forEach((d, i) => { mDn.uniforms.a.value = src.texture; mDn.uniforms.px.value.set(1 / src.width, 1 / src.height); mDn.uniforms.first.value = i ? 0 : 1; pass(mDn, d); src = d; });
  let s = dn[LV - 1]; for (let i = LV - 2; i >= 0; i--) { mUp.uniforms.a.value = s.texture; mUp.uniforms.b.value = dn[i].texture; mUp.uniforms.px.value.set(1 / s.width, 1 / s.height); pass(mUp, up[i]); s = up[i]; }
  mOut.uniforms.a.value = main.texture; mOut.uniforms.b.value = s.texture; pass(mOut, null);
}
let cur = null, S = null, t0 = 0, last = 0, raf = 0, done = null, slow = 0, frames = 0;
function clear() {
  const D = o => { o.geometry && o.geometry.dispose(); [].concat(o.material || []).forEach(m => { ['map', 'bumpMap', 'normalMap', 'emissiveMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); o.shadow && o.shadow.map && o.shadow.map.dispose(); o.isInstancedMesh && o.dispose(); };
  while (scene.children.length) { const o = scene.children[0]; scene.remove(o); o.traverse(D); } if (envT) { envT.dispose(); envT = null; } scene.environment = scene.background = scene.fog = null; PS = []; BOLTS = []; mirrors = []; GR.bloom.value = .16; GR.exp.value = 1; GR.ca.value = 0; GR.tint.value.set(1, 1, 1); GR.sat.value = 1.08; GR.fade.value = 1; fx.shake = fx.kick = 0; cam.up.set(0, 1, 0);
}
function stop() { ask++; cancelAnimationFrame(raf); if (!cur) return; cur = null; clear(); R.setRenderTarget(null); R.clear(); const d = done; done = null; d && d(); }
function step(t, dt) {
  U.t.value = t; cur.step(S, t, dt); BOLTS = BOLTS.filter(b => { const u = (t - b.born) / .16; b.material.opacity = Math.max(0, 1 - u) * (Math.random() < .25 ? .3 : 1); if (u > 1) { scene.remove(b); b.geometry.dispose(); b.material.dispose(); return false; } return true; });
  if (fx.shake > 0) { const s = fx.shake * fx.shake * .5; cam.position.x += Math.sin(t * 71) * s; cam.position.y += Math.sin(t * 93 + 1) * s; cam.rotation.z += Math.sin(t * 57) * s * .06; fx.shake = Math.max(0, fx.shake - dt * 1.3); } fx.kick = Math.max(0, fx.kick - dt * 1.8); GR.ca.value = fx.kick * .02; GR.fade.value = Math.min(1, t * 5) * (1 - sm(cur.dur, cur.dur + .5, t)); draw();
}
function loop(now) {
  raf = requestAnimationFrame(loop); const ms = now - last, dt = Math.min(.05, ms / 1000 || .016); last = now; if (!cur) return;
  if (document.hidden) { t0 += ms; return; } if (ms > 400) t0 += ms - 50; // تعليقة: نكمل من وين وقفنا
  // لو الجهاز ثقيل عليه ننزّل الدقة شوي شوي
  if (++frames > 12) { slow = slow * .92 + ms * .08; if (slow > 27 && scale > .5) { scale = Math.max(.5, scale * .82); slow = 16; frames = 0; size(); } }
  const t = (now - t0) / 1000; try { step(RM ? Math.max(t, cur.dur - 1.6) : t, dt); } catch (e) { console.error('entr', e); return stop(); } if (t > cur.dur + .5) stop();
}
export const NM = { n: '' };
let ask = 0;
export async function play(F, name, ctx) {
  const id = ++ask; if (F.load) await F.load(); if (id !== ask) return; clear(); NM.n = name; cur = F; S = { on: {}, c: ctx }; frames = 0; slow = 16; U.t.value = 0; size(); lens(F.fov || 50); F.init(S, ctx); R.compile(scene, cam); return new Promise(res => { done = res; t0 = last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
}
export { stop };
// للاختبار: نرسم لحظة محددة بخطوات ثابتة
export async function at(F, name, ctx, times, cb) { if (F.load) await F.load(); clear(); NM.n = name; cur = F; S = { on: {}, c: ctx }; size(); lens(F.fov || 50); F.init(S, ctx); let t = 0; const D = draw; for (const T1 of times) { while (t < T1 - .001) { t = Math.min(T1, t + .04); U.t.value = t; if (t < T1 - .001) { cur.step(S, t, .04); fx.shake = Math.max(0, fx.shake - .05); fx.kick = Math.max(0, fx.kick - .07); } else step(t, .04); } await cb(T1); } cur = null; }
