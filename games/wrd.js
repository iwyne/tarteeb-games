// وردل جماعي: كلمة سرية من خمس حروف، الكل يخمّن بنفس الوقت. الأسرع ياخذ نقاط أكثر (١٠/٧/٥/٣).
// كل لاعب يشوف حروفه وألوانها، وألوان صفوف الباقين بس (بدون حروفهم).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const WORDS = require('./wrd-words');
const SCALE = +process.env.WRD_SCALE || 1;
const ROUND_MS = 120000, SHOW_MS = 6000, INTRO_MS = 2500, PTS = [10, 7, 5, 3];
const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا');
const loose = s => norm(s).replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
let DICT = null;
function dict() {
  if (DICT) return DICT;
  DICT = new Set();
  try { zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'bomb-words.txt.gz'))).toString('utf8').split('\n').forEach(w => { w = loose(w.trim()); if ([...w].length === 5 && /^[ء-ي]{5}$/.test(w)) DICT.add(w); }); } catch (e) { console.error('wrd dict', e.message); }
  WORDS.forEach(([w]) => DICT.add(loose(w)));
  return DICT;
}
function score(g, s) {
  const r = Array(5).fill('b'), c = {};
  for (let i = 0; i < 5; i++) { if (g[i] === s[i]) r[i] = 'g'; else c[s[i]] = (c[s[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (r[i] !== 'g' && c[g[i]] > 0) { r[i] = 'y'; c[g[i]]--; }
  return r.join('');
}
module.exports = H => {
  const rnd = n => Math.random() * n | 0;
  const nm = (r, id) => (r.players.find(p => p.id === id) || {}).name || '؟';
  const st = (g, p) => g.pl[p.id] || (g.pl[p.id] = { rows: [], done: false, out: false, place: 0, pts: 0, t: 0 });
  const active = r => r.players.filter(p => !p.spec);
  function ask(r) {
    const g = r.g; g.k++;
    let c = WORDS.map((x, i) => i).filter(i => !g.used.has(i)); if (!c.length) { g.used.clear(); c = WORDS.map((x, i) => i); }
    const i = c[rnd(c.length)]; g.used.add(i);
    g.secret = [...WORDS[i][0]]; g.hint = WORDS[i][1]; g.sub = 'q'; g.at = Date.now(); g.endAt = g.at + ROUND_MS * SCALE; g.solved = []; g.pl = {}; g.ev = []; g.en = 0;
    g.bt.forEach(clearTimeout); g.bt = [];
    active(r).forEach(p => st(g, p));
    H.setTimer(r, ROUND_MS * SCALE, () => show(r));
    // البوتات: كل بوت يحدد كم محاولة يحتاج وكل كم ثانية يخمّن
    active(r).filter(p => p.bot).forEach(b => {
      const need = Math.random() < .2 ? 7 : 3 + rnd(4); let t = (2 + Math.random() * 5) * 1000 * SCALE;
      for (let k = 0; k < Math.min(need, 6); k++) {
        t += (8 + Math.random() * 12) * 1000 * SCALE;
        if (t > (ROUND_MS - 3000) * SCALE) break;
        const fin = k === need - 1;
        g.bt.push(setTimeout(() => { if (g.sub !== 'q' || g.k === undefined) return; let w; if (fin) w = g.secret; else { do { w = [...WORDS[rnd(WORDS.length)][0]]; } while (w.join('') === g.secret.join('')); } put(r, b, w); }, t));
      }
    });
    H.push(r);
  }
  function put(r, p, w) {
    const g = r.g; if (g.sub !== 'q') return 'no';
    const s = st(g, p); if (s.done || s.out || s.rows.length >= 6) return 'no';
    const res = score(w, g.secret);
    s.rows.push({ w: w.join ? w.join('') : w, res });
    if (res === 'ggggg') {
      const place = g.solved.length; s.done = true; s.place = place + 1; s.pts = PTS[Math.min(place, 3)]; s.t = Math.round((Date.now() - g.at) / 1000);
      g.solved.push(p.id); g.scores[p.id] = (g.scores[p.id] || 0) + s.pts;
      g.ev.push({ n: ++g.en, id: p.id, place: s.place, pts: s.pts });
      if (place === 0) H.log(r, `✅ ${p.name} أول واحد حل الكلمة (+${s.pts})`);
    } else if (s.rows.length >= 6) s.out = true;
    const need = active(r);
    if (need.length && need.every(q => { const x = st(g, q); return x.done || x.out; })) setTimeout(() => show(r), 1400); // ننتظر شوي عشان تنعرض الحركة
    H.push(r); return 'ok';
  }
  function show(r) {
    const g = r.g; if (g.sub !== 'q') return;
    g.sub = 'show'; g.bt.forEach(clearTimeout); g.bt = [];
    if (!g.solved.length) H.log(r, `⏱ محد حل الكلمة: «${g.secret.join('')}»`);
    H.setTimer(r, SHOW_MS * SCALE, () => g.k >= g.count ? end(r) : ask(r));
    H.push(r);
  }
  function end(r) {
    const g = r.g; r.phase = 'over'; g.sub = 'over'; g.bt.forEach(clearTimeout);
    const top = Math.max(0, ...r.players.map(p => g.scores[p.id] || 0)), ws = r.players.filter(p => (g.scores[p.id] || 0) === top && top > 0);
    r.winner = ws.map(p => p.name).join(' و ') || 'محد'; H.win(r, ws); H.setTimer(r, 0, null);
  }
  return {
    min: 1, max: 12,
    start(r) {
      const count = [3, 5, 8].includes(+r.opts.wrounds) ? +r.opts.wrounds : 5;
      r.g = { k: 0, count, used: new Set(), secret: [], hint: '', sub: 'intro', scores: {}, solved: [], pl: {}, ev: [], en: 0, bt: [], endAt: 0, at: 0 };
      r.players.forEach(p => { r.g.scores[p.id] = 0; });
      r.winner = null; r.phase = 'play'; dict();
      H.log(r, `🔤 وردل جماعي: ${count} جولات`);
      H.setTimer(r, INTRO_MS * SCALE, () => ask(r));
    },
    act(r, p, m) {
      const g = r.g; if (!g || r.phase !== 'play' || p.spec) return 'quiet';
      if (m.t !== 'wg' || g.sub !== 'q' || !H.rate(p, 'wg', 350)) return 'quiet';
      const w = [...norm(String(m.w || '').slice(0, 12))];
      if (w.length !== 5 || !w.every(c => /^[ء-ي]$/.test(c))) { H.sendTo(p, { t: 'gnet', g: 'wrd', k: 'bad', why: 'len' }); return 'quiet'; }
      const s = st(g, p); if (s.done || s.out) return 'quiet';
      if (!dict().has(loose(w.join(''))) && w.join('') !== g.secret.join('')) { H.sendTo(p, { t: 'gnet', g: 'wrd', k: 'bad', why: 'dict' }); return 'quiet'; }
      put(r, p, w); return 'quiet';
    },
    view(r, p) {
      const g = r.g; if (!g) return null;
      const rev = g.sub !== 'q', me = g.pl[p.id], el = Date.now() - g.at;
      const pls = {}; r.players.forEach(q => { const s = g.pl[q.id]; if (!s) return; pls[q.id] = { rows: s.rows.map(x => x.res), done: s.done, out: s.out, place: s.place, pts: s.pts, t: s.t, n: s.rows.length }; });
      return { sub: g.sub, k: g.k, count: g.count, mine: me ? me.rows.map(x => ({ w: x.w, res: x.res })) : [], pl: pls, scores: g.scores, ev: g.ev,
        secret: rev ? g.secret.join('') : null, hint: g.sub === 'q' && el > 40000 * SCALE ? g.hint : (rev ? g.hint : ''), hintIn: g.sub === 'q' ? Math.max(0, 40000 * SCALE - el) : 0,
        left: g.sub === 'q' ? Math.max(0, g.endAt - Date.now()) : 0, total: ROUND_MS * SCALE };
    },
    leave(r) { if (r.phase === 'play' && !r.players.length) end(r); }
  };
};
