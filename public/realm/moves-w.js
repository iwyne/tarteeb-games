// ===== تجهيز الحركات بعيد عن الرسم: هيكل كل بطل ياخذ وقت، فنحسبه بخيط ثاني والفريم ما يوقف =====
import { readMoves, one, pack, unpack } from './moves.js';
let LIB = null, AN = null;
onmessage = e => {
  const m = e.data; if (m.buf) { LIB = readMoves(m.buf); AN = m.anims.map(unpack); return; }
  try { const C = one(m.S, AN, m.g, m.hid, LIB), ids = new Map(), L = [], names = {}, tr = new Set(); for (const k of Object.keys(C)) { const c = C[k]; if (!c || !c.tracks) continue; if (!ids.has(c)) { ids.set(c, L.length); L.push(pack(c)); } names[k] = ids.get(c); } for (const c of L) for (const t of c.t) { tr.add(t[2].buffer); tr.add(t[3].buffer); } postMessage({ id: m.id, L, names }, [...tr]); } catch (x) { postMessage({ id: m.id, err: String(x && x.message) }); }
};
