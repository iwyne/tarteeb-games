// ===== أهل المدينة بالمتصفح: مكانهم من ساعة السيرفر (sim.js)، والرسم للقريبين بس =====
import * as T from '../vendor/three.module.min.js';
import * as AV from './hero.js';
import { hold, carry } from './props.js';
import { line } from './folklines.js';
const S = globalThis.REALMSIM, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const CODE = { idle: 0, look: 37, talk: 23, work: 34, fish: 27, hammer: 26, read: 25, feed: 35, wave: 5, point: 24, cheer: 11, spin: 12, dance: 4, clap: 9, sit: 7, walk: 1, run: 3 };
const PROP = { fish: 'rod', hammer: 'hammer', read: 'book', feed: 'feed' }, OWN = { maha: { work: 'brush' }, turki: { walk: 'crate', work: 'crate' }, abusaud: { walk: 'cane', look: 'cane' }, umkhalid: { walk: 'tray', talk: 'tray', work: 'tray' }, rashid: {}, nora: { read: 'book' } };
export const EN = () => !!(window.I18N && I18N.lang === 'en'), tr = a => Array.isArray(a) ? a[EN() ? 1 : 0] || a[0] : a, who = id => { const n = S.NM[id], w = globalThis.REALMTALE.WHO[id]; return EN() ? w : [n.n, n.role]; };
export class Folk {
  constructor(R, sc) { this.R = R; this.sc = sc; this.H = {}; this.L = S.NPC.map(d => ({ d, id: d.id, n: d.id, ch: null, g: null, x: 0, y: 0, z: 0, ry: 0, a: 'idle', isl: d.home, seen: 0, ov: null, spot: null })); this.M = Object.fromEntries(this.L.map(o => [o.id, o])); this.hide = new Set(); }
  hold(id, h) { this.H[id] = h; }
  where(o, now) { const p = S.pose(o.id, now, this.H[o.id]); o.x = p[0]; o.z = p[1]; o.pf = p[2]; o.a = p[3]; o.isl = p[4]; return o; }
  make(o) { const g = o.g = new T.Group(), ch = o.ch = AV.build({ npc: o.id }); g.add(ch.root); g.scale.setScalar(o.d.sc || 1); g.rotation.order = 'YXZ'; this.sc.add(g); o.ry = o.pf || 0; o.cur = -1; const R = this.R, w = who(o.id), d = o.tag = document.createElement('div'); d.className = 'tag e-np'; d.dataset.nt = ''; d.innerHTML = `<span class="bbs"></span><i class="e-mk"></i><b>${w[0]}</b><small>${w[1]}</small>`; d.style.display = 'none'; R.ui.$('.tags').appendChild(d); o.lang = EN(); }
  drop(o) { if (!o.ch) return; o.ch.dispose(); o.g.removeFromParent(); o.tag.remove(); o.ch = o.g = o.tag = null; }
  clear() { this.L.forEach(o => this.drop(o)); }
  say(id, x, ms = 5200) { const o = this.M[id]; if (!o || !o.tag) return; const b = o.tag.querySelector('.bbs'); b.innerHTML = '<div class="bb"></div>'; b.firstChild.textContent = x; clearTimeout(o.bt); o.bt = setTimeout(() => { b.innerHTML = ''; }, ms); o.ch.talk = Math.min(4, .8 + x.length * .06); }
  act(id, code, ms) { const o = this.M[id]; if (o) o.ov = [code, performance.now() + ms]; }
  tick(t, dt, mark) {
    const R = this.R, now = R.now(), c = R.cam.position, G = R.city.ground, me = R.me_(), mp = me && me.g.position, V = this.V || (this.V = new T.Vector3()); if ((this.st = (this.st || 0) - dt) < 0) { this.st = .2; let mk = this.all ? 99 : 1; for (const o of this.L) { this.where(o, now); o.ds = (o.x - c.x) ** 2 + (o.z - c.z) ** 2; } const near = [...this.L].sort((a, b) => a.ds - b.ds), N = [14, 9, 5][R.q], F = [85, 62, 42][R.q] ** 2; near.forEach((o, i) => { const on = !this.hide.has(o.id) && (this.all || (i < N && o.ds < F)); if (on && !o.ch) { if (mk-- > 0) this.make(o); } else if (!on && o.ch && (this.hide.has(o.id) || i > N + 2 || o.ds > F * 1.3)) this.drop(o); if (o.ch) o.ch.minLod = this.all ? 0 : i > [9, 4, 2][R.q] ? 2 : i > [4, 1, -1][R.q] ? 1 : 0; }); }
    for (const o of this.L) {
      if (!o.ch) { if (o.ds < 900) this.where(o, now); continue; } this.where(o, now); const g = o.g, p = g.position; let y = G.at(o.x, o.z, (o.y || S.isle(o.isl).h) + 1.4); if (y == null) y = o.y || S.isle(o.isl).h; o.y = Math.abs(y - (o.y || y)) > 2 ? y : (o.y || y) + (y - (o.y || y)) * Math.min(1, dt * 12); p.set(o.x, o.y, o.z);
      const H = this.H[o.id], held = H && H.h, mv = o.a === 'walk' || o.a === 'run', q = held ? R.P.get(H.w) || me : null; let face = o.pf, code = CODE[o.a] ?? 0, tgt = null;
      if (held && o.a !== 'sit') { code = o.ch.talk > 0 ? 23 : 0; if (q) face = Math.atan2(q.g.position.x - o.x, q.g.position.z - o.z); }
      // اللي يقرب منه: يلتفت له، وإذا كان فاضي يحييه مرة
      let b = null, bd = 30; for (const u of R.P.values()) { const d = (u.g.position.x - o.x) ** 2 + (u.g.position.z - o.z) ** 2; if (d < bd && Math.abs(u.g.position.y - o.y) < 2) { bd = d; b = u; } } if (b) { tgt = V.set(b.g.position.x, b.g.position.y + 1.6, b.g.position.z).clone(); if (!held && !mv && b === me && bd < 16 && t - (o.gr || -99) > 45 && ['idle', 'look', 'talk'].includes(o.a)) { o.gr = t; o.ov = [5, performance.now() + 1900]; o.wave = t; if (t - (this.ct || -99) > 13 && !R.coach) { const x = line(R, o.id); if (x) { this.ct = t; this.say(o.id, x, 5600); } } } if (o.wave && t - o.wave < 2.4 && !mv && o.a !== 'sit') face = Math.atan2(b.g.position.x - o.x, b.g.position.z - o.z); }
      o.ch.target = tgt; if (o.ov) { if (performance.now() < o.ov[1] && !mv) code = o.ov[0]; else o.ov = null; } if (face != null) o.ry += wrap(face - o.ry) * Math.min(1, dt * (mv ? 9 : 5)); g.rotation.y = o.ry; if (code !== o.cur) { o.cur = code; o.ch.set(code); } if (o.a === 'sit' && !held) p.y -= 0;
      const vis = this.all || o.ds < 14400; g.visible = vis; if (!vis) { o.tag.style.display = 'none'; continue; } const act = held && o.a !== 'sit' ? 'idle' : o.a, pr = (OWN[o.id] && OWN[o.id][act]) || PROP[act] || null; hold(o.ch, pr); o.ch.update(dt); carry(o.ch);
      const d2 = p.distanceToSquared(c); V.set(p.x, p.y + (o.d.kid ? 1.42 : 2.02) * 1, p.z).project(R.cam); const on = !R.ui.noTags && !R.ui.root.classList.contains('cine') && !R.dlg && V.z < 1 && d2 < 900 && Math.abs(V.x) < 1.1; o.tag.style.display = on ? '' : 'none'; if (on) { o.tag.style.transform = `translate(${((V.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - V.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; const k = mark(o.id); if (k !== o.mk) { o.mk = k; o.tag.dataset.m = k || ''; } o.tag.classList.toggle('e-far', d2 > 170); if (o.lang !== EN()) { const w = who(o.id); o.lang = EN(); o.tag.querySelector('b').textContent = w[0]; o.tag.querySelector('small').textContent = w[1]; } }
    }
  }
}
