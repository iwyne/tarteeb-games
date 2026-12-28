// ===== قراءة قطع الشخصيات ودمجها. بدون three، عشان يشتغل بالخيط الثاني =====
export function parse(buf) {
  const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl;
  for (const k in H.parts) {
    const e = H.parts[k], n = e.n, q = new Uint16Array(buf, o + e.p, n * 3), P = new Float32Array(n * 3), s = e.sz / 65535; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = e.lo[j] + q[i + n * j] * s;
    const pl = (C, off, m) => { const a = new C(buf, o + off, n * m), b = new C(n * m); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b[i * m + j] = a[i + n * j]; return b; };
    const X = {}; for (const x in e.x) { const [sc, c, io, vo] = e.x[x], d = new Uint16Array(buf, o + io, c), v = new Int8Array(buf, o + vo, c * 3), I = new Uint32Array(c), D = new Float32Array(c * 3); let a = 0; for (let i = 0; i < c; i++) { a += d[i]; I[i] = a; for (let j = 0; j < 3; j++) D[i * 3 + j] = v[i + c * j] / 127 * sc; } X[x] = { I, D }; }
    H.parts[k] = { n, P, Q: e.q != null ? pl(Uint16Array, e.q, 2) : null, N: pl(Int8Array, e.N, 3), C: pl(Uint8Array, e.c, 3), M: pl(Uint8Array, e.m, 6), U: pl(Uint8Array, e.u, 2), J: pl(Uint8Array, e.ji, 4), W: pl(Uint8Array, e.jw, 4), I: e.i.map(([off, c]) => { const d = e.w || n < 32000 ? new Int16Array(buf, o + off, c) : new Int32Array(buf, o + off, c), r = new Uint32Array(c); let a = 0; for (let i = 0; i < c; i++) { a += d[i]; if (e.w) a &= 65535; r[i] = a; } return r; }), X };
  }
  return H;
}
const NIGHT = { 3: [21, 18, 34], 4: [36, 30, 58], 5: [84, 224, 210], 6: [14, 12, 24], 7: [47, 184, 172], 8: [26, 22, 44] }; // عباية الغريب
const hatLine = az => 21 - 16 * (1 - Math.cos(az)) / 2 - 4 * Math.sin(az) ** 2;
function squash(S, x, y, z, out) { const dx = x - S.c[0], dy = y - S.c[1], dz = z - S.c[2], r = Math.hypot(dx, dy, dz), el = Math.asin(dy / r) * 57.2958, az = Math.atan2(dx, dz); let k = (el - hatLine(az) + 6) / 9; if (k <= 0) return; k = Math.min(1, k); const a = Math.min(71.99, (az * 57.2958 + 180) / 5), e = Math.max(0, Math.min(29.99, (el + 60) / 5)), R = S.R[Math.round(e)][Math.round(a)] + .006, nr = Math.min(r, R + (1 - k) * .03); const f = nr / r; out[0] = S.c[0] + dx * f; out[1] = S.c[1] + dy * f; out[2] = S.c[2] + dz * f; }
// S = [[القطعة، خيارات]…]، o = {lod, pal, fc, he, npc, scalp}
export function merge(S, o0) {
  const { lod, pal, fc, he, npc } = o0, use = [], tmp = [0, 0, 0]; let nv = 0, ni = 0;
  for (const [p, o] of S) { // نختار مستوى التفاصيل ونرمي النقاط اللي ما تنستخدم
    let I = p.I[lod]; if (o && o.above) { const J = []; for (let i = 0; i < I.length; i += 3) if (p.P[I[i] * 3 + 1] > o.above || p.P[I[i + 1] * 3 + 1] > o.above || p.P[I[i + 2] * 3 + 1] > o.above) J.push(I[i], I[i + 1], I[i + 2]); I = J; } if (o && o.below) { const J = []; for (let i = 0; i < I.length; i += 3) if (p.P[I[i] * 3 + 1] < o.below) J.push(I[i], I[i + 1], I[i + 2]); I = J; }
    let mp = null, or = null, n = p.n; if (lod || I.length !== p.I[lod].length) { mp = new Int32Array(p.n).fill(-1); or = []; for (let i = 0; i < I.length; i++) if (mp[I[i]] < 0) { mp[I[i]] = or.length; or.push(I[i]); } n = or.length; } use.push([p, o, I, mp, or, n, nv]); nv += n; ni += I.length;
  }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4), B = new Uint8Array(nv * 4), J = new Uint8Array(nv * 4), K = new Uint8Array(nv * 4), UQ = he || npc ? new Uint16Array(nv * 2) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let ii = 0; const face = []; const mul = he === 8 ? .87 : 1, lft = he === 10 ? [13, 10, 24] : [0, 0, 0]; // قماش أليورا الأبيض ما يحترق بالضو، وأسود نيرون ما يضيع بالليل
  use.forEach(([p, o, Ix, mp, or, n, b], pi) => {
    const D = fc && p.X[fc], src = D ? p.P.slice() : p.P; if (D) for (let i = 0; i < D.I.length; i++) for (let j = 0; j < 3; j++) src[D.I[i] * 3 + j] += D.D[i * 3 + j];
    for (let v = 0; v < n; v++) {
      const s = or ? or[v] : v, d = b + v; let x = src[s * 3], y = src[s * 3 + 1], z = src[s * 3 + 2]; if (o && o.hat) { tmp[0] = x; tmp[1] = y; tmp[2] = z; squash(o0.scalp, x, y, z, tmp); [x, y, z] = tmp; } P[d * 3] = x; P[d * 3 + 1] = y; P[d * 3 + 2] = z;
      N[d * 4] = p.N[s * 3]; N[d * 4 + 1] = p.N[s * 3 + 1]; N[d * 4 + 2] = p.N[s * 3 + 2]; const sl = p.M[s * 6], cl = o && o.night ? NIGHT[sl] || pal[sl] : pal[sl]; for (let j = 0; j < 3; j++) C[d * 4 + j] = Math.min(255, cl[j] * p.C[s * 3 + j] * 1.5 / 255 * mul + lft[j]); C[d * 4 + 3] = p.M[s * 6 + 5];
      A[d * 4] = o && o.white && p.M[s * 6 + 1] === 15 ? 2 : p.M[s * 6 + 1]; A[d * 4 + 1] = p.M[s * 6 + 2]; A[d * 4 + 2] = p.M[s * 6 + 3]; A[d * 4 + 3] = p.M[s * 6 + 4]; B[d * 4] = p.U[s * 2]; B[d * 4 + 1] = p.U[s * 2 + 1]; B[d * 4 + 2] = sl; B[d * 4 + 3] = x > 0 ? 1 : 0; for (let j = 0; j < 4; j++) { J[d * 4 + j] = p.J[s * 4 + j]; K[d * 4 + j] = p.W[s * 4 + j]; } if (UQ && p.Q) { UQ[d * 2] = p.Q[s * 2]; UQ[d * 2 + 1] = p.Q[s * 2 + 1]; }
    }
    for (let i = 0; i < Ix.length; i++) I[ii++] = b + (mp ? mp[Ix[i]] : Ix[i]);
    if (!lod && !mp && (p.X.blink || p.X.smile)) face.push([b, p.X]);
  });
  let fn = 0; for (const [b, X] of face) for (const k in X) if (k.length > 2) for (const i of X[k].I) fn = Math.max(fn, b + i + 1);
  return { P, N, C, A, B, J, K, UQ, I, face, fn, base: fn ? P.slice(0, fn * 3) : null, tris: ni / 3 };
}
