// أصوات اللعبة: ملفات جاهزة (sounds/kit و sounds/sfx)
const sfx = (() => {
  let ctx, on = true, vol = 1, master = null;
  try { on = localStorage.getItem('tarteeb-mute') !== '1'; const v = parseFloat(localStorage.getItem('tarteeb-vol')); if (v >= 0 && v <= 1) vol = v; } catch {}
  // كل الأصوات تمر من هنا عشان نتحكم بالمستوى
  const out = c => { if (!master) { master = c.createGain(); master.gain.value = vol; master.connect(c.destination); } return master; };
  const ac = () => {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); }
    return ctx;
  };
  const clip = src => { let a; return () => { try { if (!a) { a = new Audio(src); a.preload = 'auto'; } a.currentTime = 0; a.volume = vol; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch {} }; };
  const bank = { unoCall: clip('sounds/uno.mp3'), unoWin: clip('sounds/win.mp3') };
  // ---- كل الأصوات ملفات: k/ = sounds/kit (SFX Kit)، h/ = haunt/snd، z/ = zsnd، b/ = beethoven، والباقي sounds/sfx. [الملفات، القوة، السرعة، أقصى مدة] ----
  const SMP = {
    // ورق وعملات (مسجّلة من قبل)
    card: [['card1', 'card2', 'card3'], .9], draw: [['slide1', 'slide2', 'slide3'], .8], shuffle: [['shuffle'], .75], fan: [['fan'], .8], shove: [['shove'], .8],
    bell: [['bell'], .6], whistle: [['whistle'], .55], coin: [['coin1', 'coin2'], .7], siren: [['siren'], .45], laugh: [['laugh'], .6], win: [['../win'], .8],
    // واجهة
    pop: [['k/pop-medium-bubble'], .6], gclick: [['k/click-tap-firm'], .6], tick: [['k/data-tick'], .75], beep: [['k/digital-blip-clear'], .5], nope: [['k/notification-failure-knock'], .6],
    turn: [['k/notification-alert-soft'], .55], ding: [['k/notification-success-clear'], .5], chime: [['k/notification-success-sparkle'], .5], uno: [['k/notification-success-flourish'], .6],
    penalty: [['k/notification-error-soft'], .6], lose: [['k/notification-failure-minor'], .7], catch: [['k/impact-medium-firm'], .9], scribble: [['k/writing-pencil-write'], .6], flick: [['k/mechanical-switch-light'], .6],
    marble: [['k/foley-wood-touch'], .8], boing: [['k/move-spring'], .6], whoosh: [['k/whoosh-medium-medium'], .7], static: [['k/digital-static'], .4, 1, .35], drum: [['k/cinematic-drum-big'], .8], tak: [['k/click-clap-soft'], .5], dum: [['k/impact-deep-soft'], .8],
    // ضربات ورعب
    bang: [['k/boom-hit-strong'], 1], smash: [['k/cinematic-slam-big'], .9], slam: [['k/impact-deep-hard'], .95], thud: [['k/impact-deep-firm'], .85], slap: [['k/click-clap-firm'], .9], kill: [['k/impact-heavy-hard'], .9], stab: [['z/knife_1', 'z/knife_2'], .8],
    alarm: [['k/digital-breach'], .4], alarm2: [['k/digital-denied'], .4], zap: [['k/digital-interference'], .55], sizzle: [['k/appear-dissolve'], .6], choke: [['k/notification-failure-low'], .7],
    thunder: [['k/cinematic-thunder-big'], .9], scream: [['h/scream_1', 'h/scream_3'], .8], whisper: [['h/breath_1', 'h/breath_3'], .7], heart: [['h/heart_loop'], .8, 1, .9], creak: [['h/creak_1', 'h/creak_3'], .6],
    step: [['k/impact-light-soft'], .5], step2: [['k/impact-light-soft'], .22], drone: [['k/bass-rumble-long'], .5], mbox: [['k/sting-minimal-long'], .5]
  };
  const BUF = {}, ASK = {}; let loading = false;
  const url = f => f[1] !== '/' ? 'sounds/sfx/' + f + '.mp3' : ({ k: 'sounds/kit/', h: 'haunt/snd/', z: 'zsnd/', b: 'sounds/beethoven/' })[f[0]] + f.slice(2) + '.mp3';
  const loadOne = f => ASK[f] || (ASK[f] = (() => { const c = ac(); if (!c) return Promise.resolve(null); return fetch(url(f)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); })).then(buf => BUF[f] = buf).catch(() => { delete ASK[f]; return null; }); })());
  // الأصوات اللي تتكرر نحمّلها مع أول لمسة، والباقي أول ما ينطلب
  function loadAll() { if (loading || !ac()) return; loading = true; ['card1', 'slide1', 'k/pop-medium-bubble', 'k/click-tap-firm', 'k/data-tick', 'k/notification-failure-knock', 'k/notification-alert-soft', 'k/notification-success-clear', 'k/whoosh-medium-medium'].forEach(loadOne); }
  // يشغّل ملف: gain القوة، rate السرعة، at بعد كم ثانية، max أقصى مدة، pan يمين/يسار، to مخرج ثاني (لعبة لها صوتها)
  function fire(f, o) {
    const T0 = performance.now(); let src = null, dead = false; const go = () => {
      if (dead) return; const b = BUF[f], c = o.to ? o.to.context : ac(); if (!b || !c) return; const late = (performance.now() - T0) / 1000; if (late > .6 + (o.at || 0)) return; // تأخر التحميل؟ ما نشغّل صوت فات وقته
      const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + Math.max(0, (o.at || 0) - late), v = o.gain == null ? 1 : o.gain; s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = v;
      if (o.max && o.max < b.duration / s.playbackRate.value) { g.gain.setValueAtTime(v, t + o.max * .7); g.gain.linearRampToValueAtTime(0.0001, t + o.max); }
      let n = s.connect(g); if (o.pan != null && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; n = g.connect(p); } n.connect(o.to || out(c)); s.start(t); src = s; if (o.max) s.stop(t + o.max + .02);
    };
    if (BUF[f]) go(); else loadOne(f).then(go);
    return { stop() { dead = true; if (src) try { src.stop(); } catch {} } };
  }
  function sample(name, o = {}) {
    const d = SMP[name]; if (!d) return false; const L = d[0].filter(f => BUF[f]); d[0].forEach(loadOne); const P = L.length ? L : d[0].slice(0, 1);
    fire(P[Math.random() * P.length | 0], Object.assign({}, o, { rate: (o.rate || d[2] || 1) * (1 + (Math.random() - .5) * .06), gain: (o.gain == null ? 1 : o.gain) * d[1], max: d[3] })); return true; // تغيير بسيط عشان ما يصير الصوت آلي
  }
  const api = (name, o) => { if (!on) return; if (sample(name, o)) return; if (bank[name]) bank[name](); };
  // توزيع ورق: ورقة ورا ورقة
  api.deal = (n = 6, gap = .075) => { if (!on) return; for (let i = 0; i < n; i++) sample('draw', { at: i * gap, gain: .8 }); };
  // خلط + توزيع (بداية جولة ورق)
  api.dealRound = (n = 7) => { if (!on) return; if (sample('shuffle')) setTimeout(() => api.deal(n), 650); else api.deal(n); };
  // ملف محدد مباشرة: sfx.play('k/whoosh-fast-hard', { gain: .5 })، و sfx.note(تردد) = جرس بنغمة معينة
  api.play = (f, o) => on ? fire(f, o || {}) : null; // يرجّع { stop } لو تبي توقفه
  api.note = (hz, o) => api.play('k/notification-attention-clear', Object.assign({ rate: hz / 1174 }, o));
  api.load = f => { loadOne(f); };
  // موسيقى تتكرر لين توقفها: const stop = sfx.loop('b/elise', .8). تمشي مع الكتم ومستوى الصوت
  api.loop = (f, gain = 1) => { let s = null, dead = false; const T0 = performance.now(); if (on) loadOne(f).then(b => { const c = ac(); if (dead || !b || !c) return; const g = c.createGain(); g.gain.value = gain; s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g).connect(out(c)); s.start(0, ((performance.now() - T0) / 1000) % b.duration); }); return () => { dead = true; if (s) { try { s.stop(); } catch {} s = null; } }; };
  api.on = () => on;
  api.vol = v => { if (v == null) return vol; vol = Math.max(0, Math.min(1, +v)); if (master) master.gain.value = vol; try { localStorage.setItem('tarteeb-vol', vol); } catch {} return vol; };
  api.toggle = () => { on = !on; try { localStorage.setItem('tarteeb-mute', on ? '0' : '1'); } catch {} return on; };
  addEventListener('pointerdown', () => { ac(); loadAll(); }, { once: true, passive: true });
  addEventListener('keydown', () => { ac(); loadAll(); }, { once: true });
  return api;
})();
