// لونك: كل جولة تاخذ من لون اللي لعبت معه (sea.js بالسيرفر يحسبه ويجي مع كل لاعب cs.lc = {h: لونه، r: 'لون:نسبة,…'})
(() => {
  const calm = () => document.documentElement.classList.contains('lowfx') || matchMedia('(prefers-reduced-motion: reduce)').matches, HX = /^#[0-9a-f]{6}$/i, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = u => u * u * (3 - 2 * u), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const ring = r => { let a = 0; const L = String(r || '').split(',').map(x => x.split(':')).filter(x => HX.test(x[0]) && +x[1] > 0), t = L.reduce((s, x) => s + +x[1], 0) || 1; return L.length ? `conic-gradient(${L.map(([c, w]) => { const s = a; a += w / t * 100; return `${c} ${s.toFixed(1)}% ${a.toFixed(1)}%`; }).join()})` : ''; };
  const lc = p => p && !p.bot && p.cs && p.cs.lc && HX.test(p.cs.lc.h) ? p.cs.lc : null;
  // قائمة اللاعبين باللوبي (app.js)
  window.lonAt = p => { const c = lc(p); return c ? ` data-ln style="--lc:${c.h};--lr:${ring(c.r) || c.h}"` : ''; };
  window.lonOf = id => { const p = typeof S !== 'undefined' && S && S.players.find(x => x.id === id), c = lc(p); return c && c.h; };
  let OLD = {}, code = '', run = 0;
  window.lonAfter = S => {
    const cur = {}; S.players.forEach(p => { const c = lc(p); if (c) cur[p.id] = c.h; }); if (code !== S.code) { code = S.code; OLD = cur; return; }
    const ids = Object.keys(cur).filter(id => OLD[id]), pre = OLD, ch = ids.some(id => pre[id] !== cur[id]); OLD = cur; if (!ch || ids.length < 2 || calm()) return; wait(ids.slice(0, 8), pre, cur);
  };
  // ننتظر لين تروح شاشة اللعبة والنتيجة ويصير اللاعبين قدامه، وإلا يفوته الخلط
  let wt = 0; function wait(ids, pre, cur, n = 0) { clearTimeout(wt); wt = setTimeout(() => { const pl = document.querySelector('#plist'), L = pl && pl.offsetParent ? ids.map(id => pl.querySelector(`li[data-id="${CSS.escape(id)}"] .pav`)) : []; if (typeof S === 'undefined' || !S || S.phase !== 'lobby' || n > 150) return; const ok = L.length && L.every(Boolean) && L.filter(e => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && pl.contains(h); }).length > 1; ok ? blend(ids, pre, cur) : wait(ids, pre, cur, n + 1); }, 400); }
  // بعد الجولة: الألوان تتجمع وتختلط وترجع لأصحابها
  function blend(ids, pre, cur) {
    const pl = document.querySelector('#plist'), lob = document.querySelector('#lobby'); if (!pl || !lob || lob.hidden || !pl.clientWidth) return; const me = ++run, B = pl.getBoundingClientRect(), at = () => ids.map(id => pl.querySelector(`li[data-id="${CSS.escape(id)}"] .pav`));
    const pos = at().map(e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - B.left + r.width / 2, r.top - B.top + r.height / 2]; }); if (pos.some(p => !p)) return;
    const cv = document.createElement('canvas'), W = cv.width = Math.min(420, B.width >> 1), H = cv.height = Math.min(320, B.height >> 1), sx = W / B.width, sy = H / B.height, g = cv.getContext('2d'), n = ids.length, C0 = ids.map(i => rgb(pre[i])), C1 = ids.map(i => rgb(cur[i])), cx = pos.reduce((s, p) => s + p[0], 0) / n, cy = pos.reduce((s, p) => s + p[1], 0) / n; cv.className = 'lnblob'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = `width:${B.width}px;height:${B.height}px`; lob.appendChild(cv);
    const put = () => { const p = document.querySelector('#plist').getBoundingClientRect(), o = lob.getBoundingClientRect(); cv.style.left = p.left - o.left + 'px'; cv.style.top = p.top - o.top + 'px'; }; put(); if (getComputedStyle(lob).position === 'static') lob.style.position = 'relative';
    const t0 = performance.now(); try { sfx('pop'); } catch {} (function f(t) {
      const u = (t - t0) / 2200; if (me !== run || u >= 1 || lob.hidden || !cv.isConnected) { cv.remove(); return; } requestAnimationFrame(f); if (u < 0) return; const k = ease(clamp(u < .5 ? u / .42 : (1 - u) / .42)), P = pos.map((p, i) => { const a = u * 7 + i * TAU / n, r = (16 + n * 3) * k; return [mix(p[0], cx + Math.cos(a) * r, k) * sx, mix(p[1], cy + Math.sin(a) * r, k) * sy, (15 + 7 * k) * sx]; }), q = ease(clamp((u - .25) / .4)), C = C0.map((c, i) => c.map((v, j) => mix(v, C1[i][j], q)));
      const x0 = Math.max(0, Math.min(...P.map(p => p[0])) - 34 | 0), x1 = Math.min(W, Math.max(...P.map(p => p[0])) + 34 | 0), y0 = Math.max(0, Math.min(...P.map(p => p[1])) - 34 | 0), y1 = Math.min(H, Math.max(...P.map(p => p[1])) + 34 | 0), w = x1 - x0, h = y1 - y0; g.clearRect(0, 0, W, H); if (w < 1 || h < 1) return; const I = g.createImageData(w, h), D = I.data;
      for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) { let v = 0, z = 0, r = 0, gg = 0, b = 0; for (let i = 0; i < n; i++) { const dx = x + x0 - P[i][0], dy = y + y0 - P[i][1], m = P[i][2] ** 2 / (dx * dx + dy * dy + .5), s = m * m; v += m; z += s; r += C[i][0] * s; gg += C[i][1] * s; b += C[i][2] * s; } const a = clamp((v - .94) / .13); if (!a) continue; const s = clamp((v - 1) * .5, 0, .16); D[o] = mix(r / z, 255, s); D[o + 1] = mix(gg / z, 255, s); D[o + 2] = mix(b / z, 255, s); D[o + 3] = a * 255; } g.putImageData(I, x0, y0);
    })(t0);
  }
  // خانة «لونك» بالملف (me.js)
  window.lonBox = (u, mine) => { const c = u.lc; if (!c || !HX.test(c.h)) return ''; const L = [[mine ? 'أنت' : u.n, c.b, c.me, ''], ...(c.L || [])].filter(x => HX.test(x[1])).sort((a, b) => b[2] - a[2]), pc = w => Math.max(1, Math.round(w * 100)) + '%', o = (c.L || []).slice(0, 2);
    return `<div class="lnbox"><div class="lnh"><b>${mine ? 'لونك' : 'لونه'}</b><i style="background:${c.h}"></i></div><div class="lnbar">${L.map(x => `<i style="flex:${x[2]};background:${x[1]}"></i>`).join('')}</div><p>${o.length ? `${pc(c.me)} ${mine ? 'منك' : 'منه'}، ${o.map(x => `${pc(x[2])} من ${E(x[0])}`).join('، ')}.${c.near ? ` أقرب لون ${mine ? 'لك' : 'له'}: ${E(c.near[0])}.` : ''}` : mine ? 'صافي. العب جولة مع أحد وياخذ لونك من لونه.' : 'صافي، ما اختلط بأحد للحين.'}</p></div>`; };
})();
