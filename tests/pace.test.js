// ثبات الفريمات على أجهزة وهمية: node tests/pace.test.js
const fs = require('fs'), path = require('path');
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '../public/realm/pace.js'), 'utf8'), { pace, STEPS } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  let ok = 0, bad = 0; const T = (n, c, x = '') => { c ? ok++ : bad++; console.log(c ? 'OK  ' : 'FAIL', n, x); };
  // gpu/cpu بالملي ثانية عند الدقة الكاملة. الشاشة ما تعرض إلا على نبضاتها
  function run({ hz, gpu, cpu, sec = 60, soft = [1, .72, .5], lock = 0, load = () => 1, cap = 0 }) {
    const R = { q: 0, changes: 0, rescale() { R.changes++; }, softer() { if (R.q > 1) return false; R.q++; return true; } }, P = R.pace = pace(R), per = 1000 / hz; if (cap) P.setCap(cap); let t = 0, busy = 0; const iv = []; let last = 0;
    while (t < sec * 1000) { t += lock || per; if (busy > t) continue; if (P.skip(t)) continue; const g = gpu * soft[R.q] * P.scale ** 2 * load(t / 1000), c = cpu * load(t / 1000); busy = t + Math.max(g, c) - (lock || per) * .02; P.drew(t, false); if (last) iv.push([t, t - last]); last = t; }
    const tail = iv.filter(x => x[0] > sec * 600).map(x => x[1]), avg = tail.reduce((a, b) => a + b, 0) / tail.length, mode = [...tail].sort((a, b) => a - b)[tail.length >> 1]; return { avg, mode, off: tail.filter(d => Math.abs(d - mode) > 3).length / tail.length, q: R.q, scale: P.scale, div: P.S.div, changes: R.changes, S: P.S };
  }
  const f = r => `${(1000 / r.avg).toFixed(0)} فريم، شاذ ${(r.off * 100).toFixed(1)}%، دقة ${r.scale}، q${r.q}، ÷${r.div}`; let r;
  r = run({ hz: 60, gpu: 9, cpu: 5 }); T('جهاز قوي: 60 بكامل الدقة', r.mode < 17 && r.off < .01 && r.scale === 1 && r.q === 0, f(r));
  r = run({ hz: 60, gpu: 22, cpu: 6 }); T('جهاز وسط: يوصل 60 بتنزيل الدقة بس', r.mode < 17 && r.off < .03 && r.scale < 1, f(r));
  r = run({ hz: 60, gpu: 60, cpu: 9 }); T('جهاز ضعيف: يثبت بدون رجفة', r.off < .04 && r.avg < 34, f(r));
  r = run({ hz: 60, gpu: 10, cpu: 24 }); T('المعالج هو البطيء: يثبت على 30 وما يخرب الدقة كلها', r.off < .06 && r.avg < 35, f(r));
  r = run({ hz: 120, gpu: 9, cpu: 5 }); T('شاشة 120: يمشي على 60 ثابتة', Math.abs(r.mode - 16.7) < 1 && r.off < .01, f(r));
  r = run({ hz: 144, gpu: 9, cpu: 5 }); T('شاشة 144: فواصل متساوية', r.off < .01 && r.mode > 12, f(r));
  r = run({ hz: 60, gpu: 9, cpu: 5, lock: 33.33 }); T('توفير الطاقة (30 من الجوال): ما تنزل الدقة بدون فايدة', r.scale === 1 && r.off < .01, f(r));
  r = run({ hz: 60, gpu: 9, cpu: 5, cap: 30 }); T('اختيار 30: ثابتة', Math.abs(r.mode - 33.3) < 1 && r.off < .01, f(r));
  r = run({ hz: 60, gpu: 13, cpu: 5, sec: 120, load: s => (s > 20 && s < 40 ? 1.8 : 1) }); T('زحمة مؤقتة: تنزل الدقة وترجع بعدها', r.scale > .85 && r.mode < 17 && r.off < .03, f(r));
  r = run({ hz: 60, gpu: 19.5, cpu: 6, sec: 180 }); T('على الحد: ما يقعد يطلع وينزل', r.changes < 14 && r.off < .05, f(r) + ' تغييرات ' + r.changes);
  console.log(bad ? `فشل ${bad}` : `تمام ${ok}`); process.exit(bad ? 1 : 0);
})();
