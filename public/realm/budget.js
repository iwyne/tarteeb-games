// ===== ميزانية الفريم: الصغير البعيد ما ينرسم، وورق الشجر يخف بالمسافة، والأشياء تنجهز بالكرت على دفعات قبل ما توصلها =====
// نستخدم layers بدل visible عشان ما نتعارض مع أي كود ثاني يخفي ويظهر
import * as T from '../vendor/three.module.min.js';
const V = new T.Vector3(), rad = o => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const e = o.matrixWorld.elements; return g.boundingSphere.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])); };
const bytes = g => { let n = g.index ? g.index.array.byteLength : 0; for (const k in g.attributes) n += (g.attributes[k].array || g.attributes[k].data.array).byteLength; return n; };
const shd = (o, v) => { o.userData.bs = v; v = v && o.d4 !== false && o.sh4 !== false; if (o.castShadow !== v) o.castShadow = v; };
export function budget(R) {
  const W = new WeakMap(), SM = [70, 46, 32], DT = [92, 60, 40], QL = [1, .8, .5]; let on = null;
  const of = w => { let s = W.get(w); if (!s) W.set(w, s = { L: [], LF: [], SH: [], seen: new Set(), up: new Set(), Q: [], i: 0, t: 0, n: -1 }); return s; };
  function scan(w) {
    const s = of(w), sc = w.scene; s.t = 6; if (s.seen.size > 6000) s.seen.clear();
    const go = o => {
      if (o.isBone || o.isSkinnedMesh || o.isLight || o.userData.nob) return; if ((o.isMesh || o.isPoints) && o.geometry && !s.seen.has(o)) {
        s.seen.add(o); if (o.isMesh) s.Q.push(o);
        if (o.isInstancedMesh) { if (o.name.startsWith('leaf')) { if (!o.boundingSphere) o.computeBoundingSphere(); s.LF.push(o); } }
        else if (o.frustumCulled !== false) { const r = rad(o), d = !!o.userData.det; if (r > 0 && (d || r < 14)) s.L.push({ o, d, r }); else if (o.castShadow && o.name.includes('|')) s.SH.push({ o, r, thin: /\|(brass|gild|spire|lamp|dark|star)$/.test(o.name) }); }
      } for (const c of o.children) go(c);
    }; for (const c of sc.children) go(c); s.L = s.L.filter(e => e.o.parent);
  }
  function near(s, c) { // نمر على ثمن القائمة كل فريم
    const L = s.L, n = Math.ceil(L.length / 8), q = R.q; for (let k = 0; k < n && L.length; k++) { const e = L[s.i = (s.i + 1) % L.length], o = e.o; V.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); if (e.d) { if (e.sh == null) e.sh = o.castShadow; shd(o, e.sh && q === 0); } const d = V.distanceTo(c) - (e.d ? e.r : 0), lim = (e.d ? DT[q] : Math.max(34, e.r * SM[q])) * (e.off ? .94 : 1); if (e.off !== d > lim) { e.off = d > lim; if (e.off) { e.m = o.layers.mask; o.layers.mask = 0; } else o.layers.mask = e.m || 1; } }
    if (s.SH.length) { const e = s.SH[s.sh = ((s.sh || 0) + 1) % s.SH.length], o = e.o, b = o.geometry.boundingSphere; shd(o, q === 0 || !e.thin && V.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(c) - b.radius < 24); }
    if (s.LF.length) { s.lf = ((s.lf || 0) + 1) % s.LF.length; const o = s.LF[s.lf], n0 = o.userData.n || (o.userData.n = o.count), d = Math.max(0, o.boundingSphere.center.distanceTo(c) - o.boundingSphere.radius), k = d < 30 ? 1 : Math.max(.34, 1 - (d - 30) / 130); o.count = Math.max(1, Math.round(n0 * QL[q] * Math.ceil(k * 10) / 10)); shd(o, q === 0 || d < 16); }
  }
  const held = [];
  function warm(s, c) { // نرسم صفر مثلثات من الجاي: كذا يطلع للكرت بدون ما ينشاف
    if (!s.Q.length) return; if (s.n < 0 || (s.w = (s.w || 0) - 1) < 0) { s.w = 90; s.n = 0; for (const o of s.Q) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); o.userData.wd = (o.isInstancedMesh && o.boundingSphere ? V.copy(o.boundingSphere.center) : V.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld)).distanceTo(c); } s.Q.sort((a, b) => b.userData.wd - a.userData.wd); }
    let b = 0, k = 0, tries = 24; const keep = []; while (s.Q.length && k < 4 && b < 4e5 && tries-- > 0) { const o = s.Q[s.Q.length - 1]; if (R.mob && o.userData.wd > 120) break; s.Q.pop(); if (!o.parent) continue; const g = o.geometry, m = o.material; if (s.up.has(g) && (Array.isArray(m) || s.up.has(m))) continue; let v = o, vis = true; while (v) { if (!v.visible) { vis = false; break; } v = v.parent; } if (!vis) { if ((o.userData.wt = (o.userData.wt || 0) + 1) < 4) keep.push(o); continue; } s.up.add(g); if (!Array.isArray(m)) s.up.add(m); held.push([o, o.frustumCulled, o.layers.mask, g.drawRange.start, g.drawRange.count]); o.frustumCulled = false; o.layers.mask = 1; g.setDrawRange(0, 0); b += bytes(g); k++; }
    if (keep.length) s.Q.unshift(...keep);
  }
  return {
    pre(dt) { const w = R.world; if (!w || !w.scene) return; const s = of(w), c = R.cam.position; if (on !== w) { on = w; s.t = 0; } if ((s.t -= dt) <= 0) scan(w); near(s, c); if (!R.hot) warm(s, c); },
    post() { for (const [o, f, m, a, n] of held) { o.frustumCulled = f; o.layers.mask = m; o.geometry.setDrawRange(a, n); } held.length = 0; },
    rescan() { if (R.world) of(R.world).t = 0; }, left: () => (R.world ? of(R.world).Q.length : 0), stat: () => { const s = of(R.world); return { small: s.L.length, off: s.L.filter(e => e.off).length, leaf: s.LF.length, wait: s.Q.length }; }
  };
}
