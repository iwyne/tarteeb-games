// ===== ثبات الفريمات =====
// 1) الدقة تنزل وترتفع بدرجات صغيرة ما تنشاف  2) بعدها نخفف الظل والتفاصيل بدون إعادة تجهيز الخامات  3) وإذا الجهاز ما يلحق نثبتها على نص سرعة الشاشة: ثابت أحلى من يطلع وينزل
export const STEPS = [1, .9, .8, .7, .6];
export function pace(R) {
  const S = { s: 0, div: 1, per: 16.7, raw: [], t0: 0, bad: 0, good: 0, wait: 10, tried: 0, last: 0, ema: 16.7, hist: [], cpu: 0, cap: 0 };
  const SNAP = [6.06, 6.94, 8.33, 11.1, 13.3, 16.67], P = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
  const minDiv = () => (S.cap === 30 ? Math.max(1, Math.round(32 / S.per)) : Math.max(1, Math.ceil(15 / S.per - .15))); // شاشات 120 و144 نمشيها على 60 أو 72
  const base = () => { S.div = Math.max(S.div, minDiv()); };
  function reset() { S.raw.length = 0; S.hist.length = 0; S.bad = S.good = 0; S.t0 = 0; S.last = 0; }
  const api = {
    S, reset, get scale() { return STEPS[S.s]; }, get target() { return S.per * S.div; }, get fps() { return Math.round(1000 / S.ema); },
    setCap(c) { S.cap = c; S.div = minDiv(); S.s = 0; S.wait = 10; reset(); R.rescale(); },
    // نرسم هالفريم أو نتخطاه عشان الفواصل تصير متساوية
    skip(n) { const g = n - (S.rn || n); S.rn = n; if (g > 3 && g < 60) { S.raw.push(g); if (S.raw.length > 90) S.raw.shift(); } if (S.div < 2) return false; return n - S.last < S.per * S.div - S.per * .5; },
    drew(n, hot) {
      const d = n - S.last; S.last = n; if (!(d > 3 && d < 250)) return; S.ema += (d - S.ema) * .06; if (hot) { S.hist.length = 0; S.t0 = n; return; } S.hist.push(d); if (!S.t0) S.t0 = n; if (n - S.t0 < 1300 || S.hist.length < 12) return; S.t0 = n;
      const H = S.hist.splice(0).sort((a, b) => a - b), med = P(H, .5), hi = P(H, .85), avg = H.reduce((a, b) => a + b, 0) / H.length; const raw = [...S.raw].sort((a, b) => a - b), p10 = P(raw, .1) || 16.7; for (const q of SNAP) if (p10 < q * 1.08) { if (q < S.per - .3 || S.per === 16.7 && q < 16) { S.per = q; base(); } break; }
      const T = S.per * S.div, slow = avg > T * 1.16; if (S.lockRef && med > 32 && med < 34.6 && hi - med < 2.5) { /* الجوال نفسه مثبتها على 30 (توفير الطاقة): ما نخرب الدقة */ S.bad = 0; return; }
      if (slow) { S.good = 0; S.bad++; if (S.up && n - S.up < 6000) { S.up = 0; S.wait = Math.min(240, S.wait * 2.2); down(avg / T, true); return; } if (S.bad >= 2 || avg > T * 1.7) { S.bad = 0; down(avg / T); } }
      else { S.bad = 0; S.good += 1.3; if (S.good > S.wait) { S.good = 0; up(n); } }
      function down(k) {
        if (S.s < STEPS.length - 1) { // لو تنزيل الدقة ما فرق، فالمشكلة مو بالكرت
          if (S.ref && S.s >= 2 && avg > S.ref * .93) { if (med > 32 && med < 34.6 && hi - med < 2.5) { S.lockRef = 1; S.s = 0; R.rescale(); return; } S.ref = 0; if (R.softer()) return; } if (S.s === 0) S.ref = avg; S.s = Math.min(STEPS.length - 1, S.s + (k > 1.5 ? 2 : 1)); return R.rescale();
        } if (R.softer()) return; if (S.div * S.per < 30 && avg > T * 1.16) { S.div++; while (S.div * S.per < 21) S.div++; S.s = Math.max(0, S.s - 1); R.rescale(); }
      }
      function up(n) { if (S.div > minDiv() && S.wait < 40) { S.up = n; S.div--; return; } if (S.s > 0) { S.up = n; S.s--; R.rescale(); } else if (R.harder && R.harder()) S.up = n; }
    }
  }; return api;
}
