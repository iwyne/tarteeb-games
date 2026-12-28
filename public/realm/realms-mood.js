// ===== جو كل عالم: لون السما والضباب والشمس حسب مكانك، ويتبدّل بنعومة وأنت تعبر الجسر =====
import './plan.js';
import './w4.js';
const W4 = globalThis.REALMS4;
export function mood(T) {
  const C = h => new T.Color(h), D = {
    royal: { zen: C(0x3a7fd0), hor: C(0xffe9cc), glow: C(0xffe0a8), sun: C(0xfff0d2), si: 1.06, amb: C(0xdfe4f2), gnd: C(0xb8a68c), ai: 1.12, ex: 1.02, night: 0, lamp: 0, cloud: .42, fn: 110, ff: 460, k: .45 },
    shadow: { zen: C(0x1c0f36), hor: C(0x8a2d4e), glow: C(0xff4a58), sun: C(0xe08aa8), si: 1.05, amb: C(0xa88ad8), gnd: C(0x6a3050), ai: 2.3, ex: 1.24, night: .72, lamp: 1, cloud: .7, fn: 46, ff: 250, k: .92 },
    dawn: { zen: C(0x5f8fd0), hor: C(0xffb574), glow: C(0xff8a3a), sun: C(0xffbe7c), si: 1.3, amb: C(0xf2d4c4), gnd: C(0xd09a68), ai: 1.3, ex: 1.05, night: 0, lamp: .22, cloud: .4, fn: 100, ff: 420, k: .86 },
    dusk: { zen: C(0x1d2266), hor: C(0xc07ac0), glow: C(0xff9ac0), sun: C(0xb0a4ff), si: .6, amb: C(0xa6a6dc), gnd: C(0x4a5078), ai: 1.9, ex: 1.18, night: .6, lamp: .95, cloud: .34, fn: 70, ff: 330, k: .88 }
  }, cur = { w: 0, id: '', zen: C(0), hor: C(0), glow: C(0), sun: C(0), amb: C(0), gnd: C(0), si: 1, ai: 1, ex: 1, night: 0, lamp: 0, cloud: .45, fn: 95, ff: 430, k: 0 };
  return p => { let id = null, w = 0; for (const k in D) { const i = W4.I[k], d = Math.hypot(p.x - i.x, p.z - i.z) - W4.edge(k, p.x, p.z), q = Math.min(1, Math.max(0, (26 - d) / 30)); if (q > w) { w = q; id = k; } } if (!id) { cur.w = 0; return cur; } const d = D[id]; for (const k in d) cur[k] = d[k]; cur.id = id; cur.w = w * w * (3 - 2 * w); return cur; };
}
