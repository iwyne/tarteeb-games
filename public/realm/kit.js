// ===== عدة البناء: قطع معمارية تندمج حسب الحي والخامة (رسمات قليلة) + شجر مكرر =====
import * as T from '../vendor/three.module.min.js';
import { rng, leafMat } from './mats.js';
const TAU = Math.PI * 2, V = new T.Vector3(), Nn = new T.Vector3();
export const TILE = { stone: 4, marble: 5, spire: 5, plaster: 5, star: 5, pave: 6, roof: 3, wood: 2, rock: 9, grass: 7 };
const C1 = new T.Color();

export class Kit {
  constructor(scene, M) { this.sc = scene; this.M = M; this.m = new Map(); this.f = new T.Matrix4(); this.base = 0; this.group = 'x'; this.lod = []; this.lamps = []; this.glows = []; this.circles = []; this.obbs = []; this.floors = []; this.seats = []; this.leaves = { leaf: [], flower: [] }; this.G = {}; this.meshes = []; this.r = rng(77); }
  // إطار محلي: كل القطع بعده تنحط بالنسبة له
  at(x, y, z, ry = 0) { this.f.makeRotationY(ry).setPosition(x, y, z); this.fx = x; this.fy = y; this.fz = z; this.fr = ry; this.base = y; return this; }
  w(x, z) { const c = Math.cos(this.fr), s = Math.sin(this.fr); return [this.fx + x * c + z * s, this.fz - x * s + z * c]; }
  add(geo, mat, x = 0, y = 0, z = 0, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), m = new T.Matrix4().compose(V.set(x, y, z).clone(), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new T.Vector3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
    g.applyMatrix4(m).applyMatrix4(this.f); if (o.flat) g.computeVertexNormals();
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, C = new Float32Array(n * 3), U = new Float32Array(n * 2), t = o.tile || TILE[mat] || 4; C1.set(o.c == null ? 0xffffff : o.c);
    const v = o.v == null ? .05 : o.v, k0 = 1 - v + this.r() * v * 2;
    for (let i = 0; i < n; i += 3) {
      const ax = Math.abs(N.getX(i) + N.getX(i + 1) + N.getX(i + 2)), ay = Math.abs(N.getY(i) + N.getY(i + 1) + N.getY(i + 2)), az = Math.abs(N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2));
      for (let j = i; j < i + 3; j++) {
        const X = P.getX(j), Y = P.getY(j), Z = P.getZ(j); if (ay > ax && ay > az) { U[j * 2] = X / t; U[j * 2 + 1] = Z / t; } else if (ax > az) { U[j * 2] = Z / t; U[j * 2 + 1] = Y / t; } else { U[j * 2] = X / t; U[j * 2 + 1] = Y / t; }
        let k = k0; if (!o.noao) { const q = Math.min(1, Math.max(0, (Y - this.base) / 1.8)); if (N.getY(j) < .6) k *= .62 + .38 * q; if (N.getY(j) < -.5) k *= .62; }
        C[j * 3] = C1.r * k; C[j * 3 + 1] = C1.g * k; C[j * 3 + 2] = C1.b * k;
      }
    }
    g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2));
    if (!geo.boundingSphere) geo.computeBoundingSphere(); const dt = o.det != null ? o.det : geo.boundingSphere.radius * Math.max(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1) < .5; const key = this.group + '|' + mat + (dt ? '|d' : ''); if (!this.m.has(key)) this.m.set(key, []); this.m.get(key).push(g); return this;
  }
  flush() {
    for (const [key, L] of this.m) {
      const [gr, mat, det] = key.split('|'); let n = 0; for (const g of L) n += g.attributes.position.count;
      const A = { position: 3, normal: 3, uv: 2, color: 3 }, geo = new T.BufferGeometry();
      for (const a in A) { const d = new Float32Array(n * A[a]); let o = 0; for (const g of L) { d.set(g.attributes[a].array, o); o += g.attributes[a].array.length; } geo.setAttribute(a, new T.BufferAttribute(d, A[a])); }
      L.forEach(g => g.dispose()); geo.computeBoundingSphere(); const me = new T.Mesh(geo, this.M[mat]); me.name = gr + '|' + mat; if (det) me.userData.det = 1; me.castShadow = !/glow|lamp|grass|pave|star|turf|earth/.test(mat); me.receiveShadow = true; me.matrixAutoUpdate = false; this.sc.add(me); this.meshes.push(me);
    }
    this.m.clear();
  }
  // هندسة محفوظة
  g(k, f) { return this.G[k] || (this.G[k] = f()); }
  box(mat, w, h, d, x, y, z, o) { return this.add(this.g('b', () => new T.BoxGeometry(1, 1, 1)), mat, x, y + h / 2, z, { ...o, sx: w, sy: h, sz: d }); }
  cyl(mat, r0, r1, h, x, y, z, o = {}) { const s = o.seg || 14; return this.add(this.g(`c${(r0 / r1).toFixed(2)},${s}`, () => new T.CylinderGeometry(r0 / r1, 1, 1, s)), mat, x, y + h / 2, z, { ...o, sx: r1, sy: h, sz: r1 }); }
  ball(mat, r, x, y, z, o = {}) { return this.add(this.g('s' + (o.seg || 12), () => new T.SphereGeometry(1, o.seg || 12, Math.round((o.seg || 12) * .7))), mat, x, y, z, { ...o, s: r }); }
  lathe(mat, pts, x, y, z, o = {}) { return this.add(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), o.seg || 24), mat, x, y, z, o); }
  torus(mat, R, r, x, y, z, o = {}) { if (r < .08 && o.det == null) o = { ...o, det: true }; return this.add(new T.TorusGeometry(R, r, o.ts || 8, o.seg || 40, o.arc || TAU), mat, x, y, z, o); }
  // تصادم
  circle(x, z, r, top = 99) { const [a, b] = this.w(x, z); this.circles.push({ x: a, z: b, r, top: this.fy + top, y0: this.fy - 1 }); return this; }
  wall(x, z, w, d, top = 99, ry = 0) { const [a, b] = this.w(x, z); this.obbs.push({ x: a, z: b, hw: w / 2, hd: d / 2, ry: this.fr + ry, c: Math.cos(this.fr + ry), s: Math.sin(this.fr + ry), top: this.fy + top, y0: this.fy - 1 }); return this; }
  floor(o) { this.floors.push(o); return this; }
  seat(x, y, z, ry) { const [a, b] = this.w(x, z); this.seats.push({ x: a, y: this.fy + y, z: b, ry: this.fr + ry }); return this; }
  lamp(x, y, z, pow = 1) { const [a, b] = this.w(x, z); this.lamps.push({ x: a, y: this.fy + y, z: b, p: pow, g: this.fy }); return this; }

  column(h, r, x, z, o = {}) {
    const y = o.y || 0, m = o.mat || 'marble';
    this.box(m, r * 3, r * .7, r * 3, x, y, z); this.lathe(m, [[r * 1.35, 0], [r * 1.35, r * .3], [r * 1.05, r * .55], [r, r * .8], [r * .88, h - r * 3.4], [r * 1.1, h - r * 3.2], [r * .95, h - r * 2.9], [r * 1.5, h - r * 1.3], [r * 1.55, h - r * 1.1]], x, y + r * .6, z, { seg: 14 });
    this.torus('brass', r * .98, r * .1, x, y + h - r * 2.75, z, { rx: Math.PI / 2, seg: 16, ts: 5 }); this.box(m, r * 3.3, r * .6, r * 3.3, x, y + h - r * .6, z); if (!o.free) this.circle(x, z, r * 1.5, y + h); return this;
  }
  // قوس مدبب بحدوة خفيفة: جدار فيه فتحة
  archGeo(w, h, W, H, d) {
    return this.g(`a${w},${h},${W},${H},${d}`, () => {
      const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(-W / 2, H); s.lineTo(W / 2, H); s.lineTo(W / 2, 0); s.lineTo(w / 2, 0); const sp = h - w * .72, a = w / 2;
      s.lineTo(a, sp); s.bezierCurveTo(a * 1.13, sp + w * .16, a * 1.02, sp + w * .4, 0, h); s.bezierCurveTo(-a * 1.02, sp + w * .4, -a * 1.13, sp + w * .16, -a, sp); s.lineTo(-a, 0); s.lineTo(-W / 2, 0);
      const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }); g.translate(0, 0, -d / 2); return g;
    });
  }
  arch(mat, w, h, W, H, d, x, y, z, ry = 0, trim = true) {
    this.add(this.archGeo(w, h, W, H, d), mat, x, y, z, { ry });
    if (trim) { const g = this.g(`t${w},${h}`, () => { const sp = h - w * .72, a = w / 2, p = new T.CurvePath(); p.add(new T.LineCurve3(new T.Vector3(a, 0, 0), new T.Vector3(a, sp, 0))); p.add(new T.CubicBezierCurve3(new T.Vector3(a, sp, 0), new T.Vector3(a * 1.13, sp + w * .16, 0), new T.Vector3(a * 1.02, sp + w * .4, 0), new T.Vector3(0, h, 0))); p.add(new T.CubicBezierCurve3(new T.Vector3(0, h, 0), new T.Vector3(-a * 1.02, sp + w * .4, 0), new T.Vector3(-a * 1.13, sp + w * .16, 0), new T.Vector3(-a, sp, 0))); p.add(new T.LineCurve3(new T.Vector3(-a, sp, 0), new T.Vector3(-a, 0, 0))); return new T.TubeGeometry(p, 30, Math.min(.09, w * .03), 5); });
      for (const s of [-1, 1]) this.add(g, 'brass', x + Math.sin(ry) * s * d / 2, y, z + Math.cos(ry) * s * d / 2, { ry, det: true }); }
    return this;
  }
  dome(r, x, y, z, o = {}) {
    const k = o.k || 1.25, P = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * Math.PI / 2; P.push([Math.max(.001, r * (Math.cos(a) * (1 + .12 * Math.sin(t * Math.PI)) * (1 - t * .02))), r * k * (Math.sin(a) * .82 + t * t * .18)]); }
    this.cyl(o.drum || 'marble', r * 1.02, r * 1.05, r * .28, x, y, z, { seg: 28 }); this.torus('brass', r * 1.03, r * .035 + .02, x, y + r * .28, z, { rx: Math.PI / 2, seg: 36, ts: 6 });
    this.lathe(o.mat || 'roof', P, x, y + r * .28, z, { seg: 32, c: o.c, tile: Math.max(2, r * .9) });
    const top = y + r * .28 + r * k; this.ball('brass', r * .09 + .05, x, top + r * .06, z); this.cyl('brass', .02 + r * .008, .04 + r * .02, r * .5, x, top + r * .1, z, { seg: 6 }); this.ball('brass', r * .05 + .03, x, top + r * .4, z, { seg: 8 });
    this.ball('brass', r * .035 + .02, x, top + r * .55, z, { seg: 8 }); return this;
  }
  balusters(pts, closed) { // درابزين على مسار
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), sl = Math.atan2(by - ay, L), mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2, LL = Math.hypot(L, by - ay);
      this.box('marble', .3, .14, LL + .1, mx, my + .92, mz, { ry, rx: -sl }); this.box('stone', .34, .2, LL + .06, mx, my, mz, { ry, rx: -sl });
      this.cyl('marble', .16, .2, 1.08, ax, ay, az, { seg: 8 }); this.ball('brass', .13, ax, ay + 1.18, az, { seg: 6 });
      const n = Math.max(1, Math.round(L / .74)); for (let k = 1; k < n; k++) { const t = k / n; this.add(this.g('bal', () => new T.LatheGeometry([[.05, 0], [.1, .22], [.045, .46], [.07, .72]].map(p => new T.Vector2(...p)), 5)), 'marble', ax + (bx - ax) * t, ay + (by - ay) * t + .2, az + (bz - az) * t); }
    } return this;
  }
  lantern(x, y, z, s = 1, chain = 0) { // فانوس معلق
    if (chain) this.cyl('brass', .012, .012, chain, x, y + .32 * s, z, { seg: 4 });
    this.lathe('brass', [[.02, .36], [.05, .3], [.17, .2], [.18, .17]], x, y, z, { seg: 6, s }); this.cyl('lamp', .13 * s, .16 * s, .32 * s, x, y - .15 * s, z, { seg: 6, noao: 1 }); this.lathe('brass', [[.19, -.15], [.12, -.2], [.02, -.3]], x, y, z, { seg: 6, s }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; this.box('brass', .015 * s, .34 * s, .015 * s, x + Math.cos(a) * .165 * s, y - .16 * s, z + Math.sin(a) * .165 * s); } return this.lamp(x, y, z, s);
  }
  post(x, z, h = 3.4) { // عمود إنارة
    this.cyl('dark', .3, .36, .3, x, 0, z, { seg: 8 }); this.lathe('dark', [[.2, .3], [.09, .8], [.065, h - .5], [.12, h - .3], [.05, h]], x, 0, z, { seg: 8 }); for (const s of [-1, 1]) { this.torus('brass', .3, .022, x + s * .3, h - .1, z, { arc: Math.PI, seg: 12, ts: 5 }); this.lantern(x + s * .6, h - .4, z, 1); } return this.circle(x, z, .32, h);
  }
  bench(x, z, ry, L = 2.2) {
    const [c, s] = [Math.cos(ry), Math.sin(ry)], q = (a, b) => [x + a * c + b * s, z - a * s + b * c]; const p = q(0, 0); this.box('marble', L, .12, .55, p[0], .42, p[1], { ry }); for (const k of [-1, 1]) { const e = q(k * (L / 2 - .25), 0); this.box('stone', .24, .42, .46, e[0], 0, e[1], { ry }); } const b = q(0, -.27); this.box('wood', L - .1, .1, .06, b[0], .72, b[1], { ry, rx: -.1 }); this.box('wood', L - .1, .1, .06, b[0], .88, b[1], { ry, rx: -.1 }); for (const k of [-1, 1]) { const e = q(k * (L / 2 - .15), -.25); this.box('brass', .05, .55, .05, e[0], .45, e[1], { ry, rx: -.1 }); }
    for (const k of L > 1.6 ? [-.55, .55] : [0]) { const e = q(k, .06); this.seat(e[0], .5, e[1], ry); } return this.wall(x, z, L, .6, .5, ry);
  }
  // شجر: جذع مدموج + ورق مكرر
  tree(x, z, h, kind = 'leaf', col = 0x5f8f4a, o = {}) {
    const [wx, wz] = this.w(x, z), y = this.fy, r = this.r, R = o.R || h * .36, th = h * (o.th || .48); let px = x, pz = z, a = r() * TAU;
    for (let i = 0; i < 4; i++) { const nx = px + Math.cos(a) * .12 * h * .1, nz = pz + Math.sin(a) * .12 * h * .1; this.cyl('wood', h * .028 * (1 - i * .16), h * .034 * (1 - i * .14), th / 4 + .08, (px + nx) / 2, i * th / 4, (pz + nz) / 2, { seg: 7, c: 0xb9a08c }); px = nx; pz = nz; a += 1.3; }
    for (let i = 0; i < 4; i++) { const b = i / 4 * TAU + a; this.add(this.g('br', () => new T.CylinderGeometry(.35, 1, 1, 6).translate(0, .5, 0)), 'wood', px, th * .92, pz, { sx: h * .018, sy: R * 1.1, sz: h * .018, ry: b, rx: .85, c: 0xb9a08c }); }
    const n = Math.round((o.n || 46 + h * 5) * 2.1), L = this.leaves[kind], c0 = new T.Color(col); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, f = r() * TAU, q = Math.sqrt(1 - u * u), d = .62 + r() * .42, dx = Math.cos(f) * q, dz = Math.sin(f) * q, dy = u; if (dy < -.55 && !o.full) continue; const c = c0.clone().multiplyScalar((.62 + (dy * .5 + .5) * .5) * (.88 + r() * .24)); L.push([wx + dx * R * d, y + th + R * (o.sy || .78) * .62 + dy * R * (o.sy || .78) * d, wz + dz * R * d, dx, dy * .8 + .35, dz, R * (.4 + r() * .2) * (o.ls || 1), c]); }
    return this.circle(x, z, h * .045 + .12, th);
  }
  cypress(x, z, h, col = 0x35604a) { const [wx, wz] = this.w(x, z), r = this.r, c0 = new T.Color(col); this.cyl('wood', .08, .12, h * .2, x, 0, z, { seg: 6 }); const n = Math.round(h * 26); for (let i = 0; i < n; i++) { const t = i / n, R = h * .115 * Math.sin(Math.PI * Math.pow(1 - t, .62)) + .05, f = i * 2.4 + r(), c = c0.clone().multiplyScalar(.7 + t * .4 + r() * .15); this.leaves.leaf.push([wx + Math.cos(f) * R, this.fy + h * (.1 + t * .88), wz + Math.sin(f) * R, Math.cos(f), .5, Math.sin(f), h * .135 * (1 - t * .5), c]); } return this.circle(x, z, h * .07, h); }
  hedge(x, z, L, ry, h = .9, col = 0x4a7d45, kind = 'leaf') { const c = Math.cos(ry), s = Math.sin(ry), r = this.r, c0 = new T.Color(col), n = Math.round(L * 9 * h); this.box('grass', L, h * .8, .55, x, 0, z, { ry, c: 0x9fb894 }); for (let i = 0; i < n; i++) { const a = (r() - .5) * L, b = r() < .5 ? -1 : 1, up = r() < .4, lx = a, lz = up ? (r() - .5) * .6 : b * .3, y = up ? h * .85 : r() * h * .85; const [wx, wz] = this.w(x + lx * c + lz * s, z - lx * s + lz * c); this.leaves[kind].push([wx, this.fy + y, wz, up ? 0 : b * s, up ? 1 : .4, up ? 0 : b * c, .5 + r() * .22, c0.clone().multiplyScalar(.65 + y / h * .35 + r() * .12)]); } return this.wall(x, z, L, .6, h, ry); }
  bloom(x, z, R, n, col, y = .22, s = .4) { const r = this.r, c0 = new T.Color(col); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, [wx, wz] = this.w(x + Math.cos(a) * d, z + Math.sin(a) * d); this.leaves.flower.push([wx, this.fy + y + r() * .2, wz, r() - .5, 1, r() - .5, s * (.7 + r() * .6), c0.clone().multiplyScalar(.8 + r() * .35)]); } return this; }
  palm(x, z, h) { const [wx, wz] = this.w(x, z), r = this.r; for (let i = 0; i < 9; i++) this.cyl('wood', h * .026, h * .034, h / 9 + .06, x + Math.sin(i * .2) * h * .02, i * h / 9, z, { seg: 8, c: 0xc2a588 });
    const g = this.g('frond', () => { const g = new T.PlaneGeometry(.95, 1, 4, 9); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i), xx = p.getX(i); p.setXYZ(i, xx * (Math.sin(Math.pow(t, .7) * Math.PI) * .8 + .05), t * (1 - t * .22), Math.abs(xx) * -.5 - t * t * .55); } g.computeVertexNormals(); return g; });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * .2, t = i % 2; this.add(g, 'cloth', x + Math.sin(1.6) * h * .02, h * .985, z, { ry: a, rx: -(1.05 + t * .4), sx: h * .095, sy: h * .4, sz: h * .34, c: [0x5a8c4c, 0x47763f][t], noao: 1 }); } return this.circle(x, z, h * .05, h); }
  plant() { // نحط الورق كله كـ instanced على مربعات حسب المكان
    for (const kind in this.leaves) {
      const cells = new Map(); for (const l of this.leaves[kind]) { const k = Math.round(l[0] / 48) + ',' + Math.round(l[2] / 48); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(l); }
      const g = new T.PlaneGeometry(1, 1), n = g.attributes.normal, mat = leafMat(kind); g.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3)); const m = new T.Matrix4(), q = new T.Quaternion(), z1 = new T.Vector3(0, 0, 1), roll = new T.Quaternion();
      for (const L0 of cells.values()) { const L = L0.map((l, i) => [(i * .618034) % 1, l]).sort((a, b) => a[0] - b[0]).map(q => q[1]), im = new T.InstancedMesh(g, mat, L.length); L.forEach((l, i) => { q.setFromUnitVectors(z1, Nn.set(l[3], l[4], l[5]).normalize()); roll.setFromAxisAngle(z1, i * 2.4); q.multiply(roll); im.setMatrixAt(i, m.compose(V.set(l[0], l[1], l[2]), q, new T.Vector3(l[6], l[6], l[6]))); im.setColorAt(i, l[7]); }); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); im.name = 'leaf|' + kind; this.sc.add(im); this.meshes.push(im); }
    }
  }
}

// يدمج الأولاد الثابتين مع أبوهم: كل خامة = أمر رسم واحد بدل عشرات
export function weld(m) {
  const by = new Map([[m.material, [m]]]); for (const c of [...m.children]) { if (!c.isMesh || c.children.length) continue; c.updateMatrix(); if (!by.has(c.material)) by.set(c.material, []); by.get(c.material).push(c); }
  for (const [mt, L] of by) { const G = L.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); if (o !== m) g.applyMatrix4(o.matrix); return g; }), n = G.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry(); for (const k of ['position', 'normal']) { const d = new Float32Array(n * 3); let i = 0; for (const g of G) { d.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(d, 3)); } G.forEach(g => g.dispose()); if (mt === m.material) { L.forEach(o => { if (o !== m) o.removeFromParent(); o.geometry.dispose(); }); m.geometry = out; } else { L.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); m.add(new T.Mesh(out, mt)); } }
  return m;
}
