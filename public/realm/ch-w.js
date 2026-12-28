// ===== خيط ثاني للشخصيات: يحمّل القطع ويقراها ويدمجها =====
import { parse, merge } from './ch.js';
const F = new Map(); let DIR = '', V = 0;
const get = f => { let p = F.get(f); if (p) { F.delete(f); F.set(f, p); return p; } p = fetch(DIR + f + '.bin?v=' + V).then(r => { if (!r.ok) throw new Error('ch ' + f); return r.arrayBuffer(); }).then(parse); p.catch(() => F.delete(f)); F.set(f, p); if (F.size > 40) F.delete(F.keys().next().value); return p; };
onmessage = async e => {
  const m = e.data; DIR = m.dir; V = m.v; try {
    if (m.op === 'file') return postMessage({ id: m.id, r: await get(m.f) });
    if (m.op === 'warm') { await Promise.all(m.F.map(get)); return postMessage({ id: m.id, r: 1 }); }
    const S = (await Promise.all(m.list.map(async ([f, k, x]) => [(await get(f)).parts[k], x]))).filter(q => q[0]), r = merge(S, m.o); if (m.sf) r.sk = (await get(m.sf)).sk; postMessage({ id: m.id, r }, [r.P, r.N, r.C, r.A, r.B, r.J, r.K, r.I, ...(r.UQ ? [r.UQ] : [])].map(a => a.buffer));
  } catch (x) { postMessage({ id: m.id, r: null }); }
};
