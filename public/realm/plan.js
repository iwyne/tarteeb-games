// ===== شكل الأرض والجسور: نفس الملف يشتغل بالسيرفر وبالمتصفح =====
// كل جزيرة لها: مركز، واجهة f (وين يطالع +ع)، وأجزاء lobes توسعها، وساحة وصول p تلتقي عندها طرقها.
// والجسر يمشي بخط مستقيم من ساحة لساحة، ويبدأ وينتهي عند حافة الأرض نفسها.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.REALMPLAN = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TAU = Math.PI * 2, N = 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function make(L) {
    const I = Object.fromEntries(L.isles.map(i => [i.id, i])), RR = {}, face = id => I[id].f || 0;
    const at = (id, x, z) => { const i = I[id], c = Math.cos(face(id)), s = Math.sin(face(id)); return [i.x + x * c + z * s, i.z - x * s + z * c]; };
    const local = (id, x, z) => { const i = I[id], c = Math.cos(face(id)), s = Math.sin(face(id)), a = x - i.x, b = z - i.z; return [a * c - b * s, a * s + b * c]; };
    // محيط الجزيرة: مسافة الحافة من المركز لكل زاوية (بالعالم)، منعّمة وفيها تعرّج خفيف
    function rim(id) {
      if (RR[id]) return RR[id]; const i = I[id], D = [[0, 0, i.r], ...(i.lobes || []).map(([x, z, r]) => { const p = at(id, x, z); return [p[0] - i.x, p[1] - i.z, r]; })], R = new Float32Array(N), Q = new Float32Array(N);
      for (let k = 0; k < N; k++) { const a = k / N * TAU, ux = Math.cos(a), uz = Math.sin(a); let m = 0; for (const [x, z, r] of D) { const b = x * ux + z * uz, c = x * x + z * z - r * r, d = b * b - c; if (d >= 0) m = Math.max(m, b + Math.sqrt(d)); } R[k] = m; }
      const W = (i.lobes || []).length ? 5 : 0; for (let k = 0; k < N; k++) { let s = 0, w = 0; for (let j = -W * 2; j <= W * 2; j++) { const g = W ? Math.exp(-j * j / (W * W)) : 1; s += R[(k + j + N) % N] * g; w += g; } const a = k / N * TAU; Q[k] = s / w + (i.wob == null ? .55 : i.wob) * (Math.sin(a * 5 + i.x * .3) * .6 + Math.sin(a * 9 + i.z * .7) * .4); } return RR[id] = Q;
    }
    const edge = (id, a) => { const R = rim(id), k = ((a / TAU % 1) + 1) % 1 * N, j = Math.floor(k), f = k - j; return R[j % N] * (1 - f) + R[(j + 1) % N] * f; };
    const inside = (id, x, z, pad = 0) => { const i = I[id], dx = x - i.x, dz = z - i.z, d = Math.hypot(dx, dz); return d < i.r * .5 || d < edge(id, Math.atan2(dz, dx)) + pad; };
    const isleAt = (x, z) => { for (const i of L.isles) if (Math.abs(x - i.x) < 60 && Math.abs(z - i.z) < 60 && inside(i.id, x, z)) return i; return null; };
    const anchor = (id, q) => { const p = q || I[id].p || [0, 0]; return at(id, p[0], p[1]); };
    // الجسور: [من، إلى، العرض، {a نقطة البداية المحلية، b نقطة النهاية، up ارتفاع زيادة، lock قفل}]
    const bridges = L.bridges.map(([a, b, w, o = {}], n) => {
      const P = anchor(a, o.a), Q = anchor(b, o.b), D = Math.hypot(Q[0] - P[0], Q[1] - P[1]), c = (Q[0] - P[0]) / D, s = (Q[1] - P[1]) / D, off = [-w / 2, 0, w / 2]; let s0 = D, s1 = 0;
      for (const q of off) { let t = 0; while (t < D && inside(a, P[0] + c * t - s * q, P[1] + s * t + c * q)) t += .1; s0 = Math.min(s0, t); t = D; while (t > 0 && inside(b, P[0] + c * t - s * q, P[1] + s * t + c * q)) t -= .1; s1 = Math.max(s1, t); }
      s0 -= .7; s1 += .7; const len = s1 - s0, ha = I[a].h, hb = I[b].h; return { n, a, b, w, x: P[0], z: P[1], c, s, an: Math.atan2(s, c), s0, s1, len, ha, hb, rise: .5 + len * .055 + (o.up || 0), up: o.up || 0, lock: o.lock || null, P, Q };
    });
    const hy = (B, t) => B.ha + (B.hb - B.ha) * t + Math.sin(t * Math.PI) * B.rise, pt = (B, d, q = 0) => [B.x + B.c * d - B.s * q, B.z + B.s * d + B.c * q];
    // فتحات الدرابزين: هل هالنقطة من الحافة قدام جسر؟
    const mouth = (id, x, z, e = .7) => bridges.some(B => { if (B.a !== id && B.b !== id) return false; const dx = x - B.x, dz = z - B.z, d = dx * B.c + dz * B.s, q = Math.abs(-dx * B.s + dz * B.c); return q < B.w / 2 + e && (B.a === id ? d > 0 && d < B.s1 : d > B.s0 && d < Math.hypot(B.Q[0] - B.P[0], B.Q[1] - B.P[1])); }) || (I[id].open || []).some(([lx, lz, w]) => { const p = at(id, lx, lz); return Math.hypot(p[0] - x, p[1] - z) < w / 2 + e; });
    const link = (a, b) => bridges.find(B => (B.a === a && B.b === b) || (B.a === b && B.b === a)), door = (a, b) => { const B = link(a, b); if (!B) return null; const u = pt(B, B.s0 - 1.6), v = pt(B, B.s1 + 1.6); return B.a === a ? [u, v] : [v, u]; };
    return { L, I, N, at, local, face, rim, edge, inside, isleAt, anchor, bridges, hy, pt, mouth, link, door, wrap };
  }
  return { make };
});
