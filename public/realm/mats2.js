// ===== خامات العوالم الأربعة: كلها محايدة وتتلوّن حسب العالم، ومرسومة بالكود =====
import * as T from '../vendor/three.module.min.js';
import { rng, fbm, make, U } from './mats.js';
import { TILE } from './kit.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, V2 = (x, y) => new T.Vector2(x, y);
Object.assign(TILE, { ashlar: 5, slate: 3.2, tiles: 2.6, cobpave: 5, plank: 2.4, earth: 8, turf: 6, basalt: 5, crag: 11 });
let done = false;
export function mats2(M, low) {
  if (done) return M; done = true; const n = low ? 256 : 512, f4 = fbm(n, 4, 5, 113), f8 = fbm(n, 8, 5, 41), f16 = fbm(n, 16, 4, 187);
  const std = (t, o) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, ...t, ...o }), g = (o, v, h, r, w = 0) => { o[0] = h; o[1] = 255 * cl(v * (1 + w * .05)); o[2] = 255 * cl(v); o[3] = 255 * cl(v * (1 - w * .06)); o[4] = cl(r, .05, 1); };
  // حجر مقصوص كبير، كل صف بارتفاع مختلف
  { const r = rng(12), RH = [0, .14, .24, .4, .52, .62, .78, .88, 1], tone = Array.from({ length: 97 }, () => r());
    M.ashlar = std(make(n, (u, v, i, o) => { let row = 0; while (v >= RH[row + 1]) row++; const h = RH[row + 1] - RH[row], W = [3, 4, 2, 4, 5, 3, 4, 3][row], uu = (u * W + tone[row] * .9 + W) % W, c = uu | 0, x = uu - c, y = (v - RH[row]) / h, e = Math.min(Math.min(x, 1 - x) / W, Math.min(y, 1 - y) * h), j = cl((e - .004) / .008), t = tone[(row * 13 + c * 5) % 97], pit = f16[i] > .66 ? (f16[i] - .66) * 1.6 : 0; g(o, (.80 + t * .13 + (f4[i] - .5) * .22 - pit * .5) * (.60 + j * .40), j * .5 + f8[i] * .2 - pit, .74 + (1 - j) * .2, 1); }, { bump: 3 }), { normalScale: V2(.9, .9) }); }
  // بازلت: كتل غامقة بحواف مكسورة ولمعة خفيفة
  { const r = rng(77), tone = Array.from({ length: 97 }, () => r());
    M.basalt = std(make(n, (u, v, i, o) => { const RW = 7, W = 3, ro = v * RW | 0, uu = (u * W + (ro % 2) * .5 + tone[ro] * .22) % W, c = uu | 0, x = uu - c, y = v * RW - ro, e = Math.min(Math.min(x, 1 - x) * 2.2, Math.min(y, 1 - y)) + (f16[i] - .5) * .09, j = cl((e - .05) / .09), t = tone[(ro * 11 + c * 7) % 97]; g(o, (.62 + t * .22 + (f8[i] - .5) * .4) * (.46 + j * .54), j * .7 + f8[i] * .5, .50 + (f16[i] - .5) * .5 + (1 - j) * .3, 0); }, { bump: 4 }), { normalScale: V2(1.1, 1.1) }); }
  // سقف ألواح حجر متراكبة
  { const r = rng(5), tone = Array.from({ length: 131 }, () => r());
    M.slate = std(make(n, (u, v, i, o) => { const RW = 9, W = 7, Y = v * RW, ro = Y | 0, uu = (u * W + (ro % 2) * .5) % W, c = uu | 0, x = uu - c, y = Y - ro, t = tone[(ro * 17 + c * 3) % 131], gap = Math.min(x, 1 - x), j = cl((gap - .03) / .04), lip = y < .12 ? y / .12 : 1; g(o, (.66 + t * .26 + (f8[i] - .5) * .2) * (.45 + j * .55) * (.55 + lip * .45), (1 - y) * .5 * j + t * .12 + f16[i] * .1, .56 + t * .2, 0); }, { bump: 3.4 })); }
  // قرميد نص أسطواني
  { const r = rng(91), tone = Array.from({ length: 131 }, () => r());
    M.tiles = std(make(n, (u, v, i, o) => { const RW = 6, W = 8, Y = v * RW, ro = Y | 0, X = u * W, c = X | 0, x = X - c - .5, y = Y - ro, t = tone[(ro * 11 + c * 7) % 131], rnd = Math.sqrt(Math.max(0, .25 - x * x)) * 2, lip = y < .1 ? y / .1 : 1; g(o, (.62 + t * .3 + (f8[i] - .5) * .22) * (.42 + rnd * .58) * (.5 + lip * .5), rnd * .8 + (1 - y) * .25, .82, 0); }, { bump: 4 })); }
  // حصى مرصوف
  { const r = rng(33), P = Array.from({ length: 100 }, (_, i) => [(i % 10 + .2 + r() * .6) / 10, ((i / 10 | 0) + .2 + r() * .6) / 10, r()]);
    M.cobpave = std(make(n, (u, v, i, o) => { let a = 9, b = 9, t = 0; const cx = u * 10 | 0, cy = v * 10 | 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const p = P[((cy + w + 10) % 10) * 10 + (cx + q + 10) % 10], ox = (cx + q < 0 ? -1 : cx + q > 9 ? 1 : 0), oy = (cy + w < 0 ? -1 : cy + w > 9 ? 1 : 0), d = Math.hypot(p[0] + ox - u, p[1] + oy - v); if (d < a) { b = a; a = d; t = p[2]; } else if (d < b) b = d; } const e = (b - a) * 10, j = cl((e - .07) / .22); g(o, (.64 + t * .24 + (f16[i] - .5) * .14) * (.44 + j * .56), Math.sqrt(j) * .9, .7 + (1 - j) * .25, .6); }, { bump: 3 })); }
  // ألواح خشب فاتحة
  { const r = rng(19), tone = Array.from({ length: 16 }, () => r());
    M.plank = std(make(n, (u, v, i, o) => { const W = 6, p = u * W | 0, x = u * W - p, e = Math.min(x, 1 - x), j = cl(e / .05), y = (v + tone[p]) % 1, k = Math.sin((v * 1 + f4[i] * .9 + p * .37) * 60 + f16[i] * 5) * .5 + .5, nail = Math.hypot((x - .5) * 1.2, (y - .02) * W * 1.2) < .07 ? .4 : 0, end = y < .008 ? .5 : 1; g(o, (.60 + tone[p] * .22 + k * .12 - nail) * (.45 + j * .55) * end, j * .4 + k * .12, .76, 1); }, { bump: 2.2 })); }
  M.earth = std(make(n, (u, v, i, o) => g(o, .66 + (f8[i] - .5) * .5 + (f16[i] - .5) * .25, f8[i] * .6 + f16[i] * .5, .96, 1), { bump: 3 }));
  M.turf = std(make(n, (u, v, i, o) => { const b = f16[i], c = f4[i]; g(o, .74 + (b - .5) * .34 + (c - .5) * .34, b * .4 + c * .6, .95, 0); }, { bump: 2.4 }));
  M.crag = std(make(n, (u, v, i, o) => { const s = Math.abs(Math.sin((v * 6 + (f4[i] - .5) * 3.4 + u * 0) * Math.PI)), c = Math.pow(s, .55), k = cl((f8[i] - .56) * 7); g(o, (.40 + c * .34 + (f8[i] - .5) * .5) * (1 - k * .25), c * .7 + f8[i] * .9, .9, .3); }, { bump: 5 }), { normalScale: V2(1.2, 1.2) });
  M.steel = std({}, { color: 0xb9c0ce, metalness: .95, roughness: .3 }); M.iron = std({}, { color: 0x3a3642, metalness: .75, roughness: .48 }); M.gild = std({}, { color: 0xe2ae55, metalness: 1, roughness: .24, emissive: 0x6a4312, emissiveIntensity: .16 });
  // المضيء: لونه من لون النقطة نفسها. xlamp ينوّر أكثر بالليل، وxtal بلور شبه شفاف
  const em = (m, k0, k1, fx = '') => { m.onBeforeCompile = s => { s.uniforms.uNt = U.lit; s.uniforms.uTm = U.time; s.fragmentShader = 'uniform float uNt,uTm;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vColor.rgb * (${k0.toFixed(2)} + ${k1.toFixed(2)}*uNt);${fx}`); }; m.customProgramCacheKey = () => 'em' + k0 + '_' + k1 + fx.length; return m; };
  M.xlamp = em(std({}, { roughness: .5 }), .55, 2.1); M.xwin = em(std({}, { roughness: .16, metalness: .25 }), .16, 1.35);
  M.xtal = em(std({}, { roughness: .07, metalness: .1, transparent: false }), .22, .75, 'float fz=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.4); totalEmissiveRadiance += vColor.rgb*fz*(.8+.8*uNt)+vec3(1.)*fz*.12;');
  M.xglow = new T.MeshBasicMaterial({ vertexColors: true });
  M.silk = std({}, { roughness: .55, side: T.DoubleSide });
  for (const k of ['ashlar', 'basalt', 'slate', 'tiles', 'cobpave', 'plank', 'earth', 'turf', 'crag', 'steel', 'iron', 'gild', 'xlamp', 'xwin', 'xtal', 'xglow', 'silk']) M[k].name = k; return M;
}
