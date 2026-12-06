// أجواء رمضان بالرئيسية: فوانيس معلقة وهلال + عداد الفطور والسحور (بتوقيت الرياض، حساب فلكي تقريبي بطريقة أم القرى)
(() => {
  const top = document.querySelector('header.top'), hero = document.querySelector('#home .hero');
  if (!top || document.querySelector('.rmhang')) return;
  const lan = (x, len, col, dur, del, cls = '') => `<div class="ln ${cls}" style="${x};animation-duration:${dur}s;animation-delay:${del}s"><svg width="30" height="${len + 50}" viewBox="0 0 36 ${len + 56}"><line x1="18" y1="0" x2="18" y2="${len}" stroke="currentColor" stroke-width="2"/><path d="M6 ${len + 2}h24l-4 7v28l4 7h-24l4-7v-28z" fill="${col}" stroke="#2e2a1c" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 ${len + 16}h16M10 ${len + 28}h16" stroke="#2e2a1c" stroke-width="1.5"/><path d="M12 ${len + 2}l6-8l6 8" fill="${col}" stroke="#2e2a1c" stroke-width="2"/></svg></div>`;
  const moon = `<svg class="mn" style="left:max(8px,calc(50% - 640px))" width="54" height="54" viewBox="0 0 100 100"><path d="M62 10a40 40 0 1 0 28 62a32 32 0 1 1-28-62z" fill="#f2c14e" stroke="#2e2a1c" stroke-width="4" stroke-linejoin="round"/></svg>`;
  top.insertAdjacentHTML('afterend', `<div class="rmhang" aria-hidden="true" style="color:var(--ink)">${moon}${lan('left:max(64px,calc(50% - 590px))', 40, '#f2c14e', 3.4, 0, 'w')}${lan('left:max(110px,calc(50% - 545px))', 90, '#e98a3b', 4, .6, 'w')}${lan('right:max(10px,calc(50% - 600px))', 60, '#f2c14e', 3.8, .3)}${lan('right:max(56px,calc(50% - 555px))', 20, '#f1e7c6', 4.2, 1, 'w')}</div>`);
  if (!hero) return;
  const box = document.createElement('div'); box.className = 'rmcount'; box.setAttribute('aria-live', 'off'); hero.appendChild(box);
  // أوقات الفجر والمغرب للرياض
  const LAT = 24.7136, LNG = 46.6753, TZ = 3, rad = Math.PI / 180;
  function times(dayUtcMs) { // dayUtcMs = منتصف ليل اليوم بتوقيت الرياض
    const d = (dayUtcMs + TZ * 3600e3) / 864e5 + 2440587.5 - 2451545.0 + .5;
    const g = (357.529 + 0.98560028 * d) * rad, q = ((280.459 + 0.98564736 * d) % 360 + 360) % 360, L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
    const RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad / 15, D = Math.asin(Math.sin(e) * Math.sin(L));
    const fix = h => ((h % 24) + 24) % 24; let EqT = q / 15 - fix(RA); if (EqT > 12) EqT -= 24; if (EqT < -12) EqT += 24; const noon = 12 + TZ - LNG / 15 - EqT;
    const T = a => Math.acos((-Math.sin(a * rad) - Math.sin(D) * Math.sin(LAT * rad)) / (Math.cos(D) * Math.cos(LAT * rad))) / rad / 15;
    const at = h => dayUtcMs + h * 3600e3 - TZ * 3600e3 + TZ * 3600e3 - TZ * 3600e3;
    return { fajr: at(noon - T(18.5)), maghrib: at(noon + T(0.833)) + 60e3 };
  }
  const dayStart = t => { const r = new Date(t + TZ * 3600e3); return Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), r.getUTCDate()) - 0; };
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    if (!document.documentElement.dataset.world || !/^rm/.test(document.documentElement.dataset.world)) return;
    const now = Date.now(), d0 = dayStart(now), A = times(d0); let label, target;
    if (now < A.fajr) { label = 'باقي على السحور'; target = A.fajr; }
    else if (now < A.maghrib) { label = 'باقي على الفطور'; target = A.maghrib; }
    else { label = 'باقي على السحور'; target = times(d0 + 864e5).fajr; }
    const x = Math.max(0, Math.round((target - now) / 1000));
    box.innerHTML = `${label} <b>${pad(Math.floor(x / 3600))}:${pad(Math.floor(x % 3600 / 60))}:${pad(x % 60)}</b>`;
  }
  tick(); setInterval(tick, 1000);
})();
