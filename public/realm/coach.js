// ===== إرشاد أول دخلة للمدينة: سطر واحد كل مرة، يخلص لما تسويه، وما يوقفك عن شي. مرة وحدة بس =====
import * as T from '../vendor/three.module.min.js';
const KEY = 'tarteeb-coach', D = Math.hypot, tev = k => { if (window.tev) window.tev(k); };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v15M5.500 12L12 18.500 18.500 12"/></svg>';
export function coach(R) {
  const ui = R.ui, o = ui.root, mob = R.mob, me = () => R.me_(); if (R.LS.get(KEY) || R.coach) return false;
  const G = R.L.gate, v = new T.Vector3(), st = { i: -1, t: 0, gap: .6 }; let yaw = R.yaw, p0 = me().g.position.clone(), turned = 0;
  const seen = k => ui.cur === k, near = () => D(me().g.position.x - G.x, me().g.position.z - G.z) < 9;
  // [النص، وش ينوّر، متى يخلص، أقصى مدة]
  const S = [
    [mob ? 'حرّك الدايرة اللي تحت وتمشي' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> أو الأسهم تمشّيك', mob ? '.joy' : null, () => D(me().g.position.x - p0.x, me().g.position.z - p0.z) > 3, 40],
    [mob ? 'اسحب الشاشة بأصبعك تلف حولك' : 'اسحب بالماوس تلف حولك، والعجلة تقرّب', null, () => turned > 1.1, 30],
    ['هذا بطلك. من هنا تغيّره ببلاش', '[data-p=studio]', () => seen('studio'), 13],
    ['الحق السهم للبوابة الكبيرة، فيها كل الألعاب', null, () => near() || seen('gate'), 60, G],
    ['من السوق تختار رفيق يمشي معك. جرّبه قبل ما تشتري', '[data-p=market]', () => seen('market'), 13],
    ['المدينة لك. الخريطة توديك وين ما تبي', '[data-p=map]', () => seen('map'), 11]
  ];
  const c = document.createElement('div'); c.className = 'cch'; c.setAttribute('role', 'status'); const a = document.createElement('div'); a.className = 'cmk'; a.hidden = true; a.innerHTML = ARROW + '<b></b>'; o.append(c, a);
  let hl = null; const light = s => { if (hl) hl.classList.remove('lit'); hl = s ? o.querySelector(s) : null; if (hl) hl.classList.add('lit'); };
  const end = k => { R.LS.set(KEY, 1); R.coach = null; light(); c.classList.add('bye'); a.remove(); setTimeout(() => c.remove(), 350); tev(k); };
  const show = () => { const s = S[st.i]; c.classList.remove('ok'); c.innerHTML = `<p>${s[0]}</p><i>${S.map((_, n) => `<u class="${n < st.i ? 'd' : n === st.i ? 'n' : ''}"></u>`).join('')}</i><button type="button">تخطَّ</button>`; c.querySelector('button').onclick = () => end('coach_skip'); c.hidden = false; light(s[1]); st.t = 0; yaw = R.yaw; turned = 0; p0 = me().g.position.clone(); };
  c.hidden = true;
  let lt = performance.now();
  R.coach = { end, tick() {
    const nw = performance.now(), dt = Math.min(1, (nw - lt) / 1000); lt = nw; // بالساعة، عشان الجوال البطيء ما يطوّل عليه
    if (!me() || R.zone !== 'realm') { c.hidden = a.hidden = true; return; }
    const busy = o.classList.contains('busy') || o.classList.contains('shot') || !!o.querySelector('.sty,.iv,.ch'); const s = S[st.i];
    if (s && s[2]()) { if (!st.done) { st.done = 1; st.gap = 1.1; c.classList.add('ok'); light(); a.hidden = true; } }
    if (busy) { c.hidden = a.hidden = true; return; } if (s && !st.done) c.hidden = false;
    if (st.gap > 0) { st.gap -= dt; if (st.gap > 0) return; if (st.i >= S.length - 1) return end('coach_ok'); st.i++; st.done = 0; return show(); }
    st.t += dt; const dy = Math.abs(R.yaw - yaw); yaw = R.yaw; if (dy < 1) turned += dy; if (st.t > s[3] && !st.done) { st.done = 1; st.gap = .3; a.hidden = true; light(); }
    // سهم فوق المكان المطلوب، ولو برا الشاشة يوقف على الطرف
    const g = s[4]; if (!g || st.done) { a.hidden = true; return; } a.hidden = false; v.set(g.x, 9, g.z).project(R.cam); const w = innerWidth, h = innerHeight, bk = v.z > 1; let x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; if (bk) { x = w - x; y = h * .7; } const X = Math.max(76, Math.min(w - 100, x)), Y = Math.max(168, Math.min(h * .6, y)), off = bk || x < 76 || x > w - 100; a.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; a.firstChild.style.transform = off ? `rotate(${(bk ? v.x < 0 : x > w - 100) ? -90 : 90}deg)` : ''; a.lastChild.textContent = Math.round(D(me().g.position.x - g.x, me().g.position.z - g.z)) + ' متر';
  } };
  return true;
}
