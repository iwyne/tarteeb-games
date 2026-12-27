// كل عملية (شراء، هدية، صندوق...) لها رقم X-Rid: وقتها ورقم عشوائي. لو انقطع الرد أو تأخر تأكيد الحفظ نعيد نفس الرقم، والسيرفر يرجّع نفس الجواب بدون ما يخصم مرتين.
// ما نغيّر الرقم إلا لو السيرفر قال dead: ما تنفذت ولا بتتنفذ. أي شي غيره نعيد نفس الرقم.
// وشريط صغير لما يكون الحفظ متعطل: الشراء موقف، واللعب عادي.
(() => {
  const F = window.fetch.bind(window), W = ms => new Promise(r => setTimeout(r, ms)), tr = x => { try { return typeof T === 'function' ? T(x) : x; } catch { return x; } };
  let off = 0; // فرق ساعة الجهاز عن السيرفر
  const rnd = () => { const b = new Uint8Array(12); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); }, id = () => (Date.now() + off).toString(36) + '-' + rnd();
  const clock = r => { const d = Date.parse(r.headers.get('Date') || ''); if (d) { const o = d - Date.now(); if (Math.abs(o - off) > 3000) off = Math.abs(o) > 3000 ? o : 0; } };
  let bar = null, down = false, wait = 0;
  function draw() {
    const txt = wait ? 'نتأكد إن عمليتك انحفظت، لا تعيدها' : down ? 'الحفظ متأخر شوي. الشراء موقف لين يرجع، واللعب عادي ونقاطك تنحفظ بعدها' : '';
    if (!txt) { if (bar) bar.hidden = true; return; } if (!document.body) return addEventListener('DOMContentLoaded', draw, { once: true });
    if (!bar) { bar = document.createElement('div'); bar.id = 'svBar'; bar.setAttribute('role', 'status'); bar.dir = 'rtl'; bar.style.cssText = 'position:fixed;z-index:2147483000;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:min(92vw,420px);box-sizing:border-box;padding:9px 16px;border-radius:12px;background:#7a4a00;color:#fff;font:600 14px/1.5 Tajawal,system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.35);pointer-events:none'; document.body.append(bar); }
    bar.textContent = tr(txt); bar.hidden = false;
  }
  window.svNet = ok => { down = !ok; draw(); };
  const mine = (u, o) => o && String(o.method).toUpperCase() === 'POST' && typeof u === 'string' && typeof o.body === 'string' && u.startsWith('/api/') && !/^\/api\/(err|ev|bug|token|rx|zclip)\b/.test(u);
  window.fetch = (u, o) => {
    if (!mine(u, o)) return typeof u === 'string' && u.startsWith('/api/') ? F(u, o).then(r => { clock(r); return r; }) : F(u, o);
    const t0 = Date.now(), end = t0 + 60e3; let rid = id(), miss = 0, busy = 0, held = false; // held: السيرفر قال وصلت، ننتظر التأكيد
    const go = async () => {
      for (;;) {
        let r; try { r = await F(u + (u.includes('?') ? '&' : '?') + '_r=' + rid, { ...o, headers: { ...o.headers, 'X-Rid': rid } }); } catch (e) { if (++miss > 2 && !(held && Date.now() < end)) throw e; await W(Math.min(3000, 700 * miss)); continue; } // الرد ضاع: نفس الرقم
        clock(r); if (r.headers.get('X-Unsaved')) { down = true; draw(); }
        if (r.status !== 503 && r.status !== 409) return r;
        let j = null; try { j = await r.clone().json(); } catch {} if (!j) return r;
        if (j.pend || (held && j.wait && !j.dead)) { if (Date.now() >= end) return r; if (!held) { held = true; wait++; draw(); } await W(2500); continue; }
        if (j.dead && Date.now() < end && busy++ < 2) { if (Number.isFinite(j.now)) off = j.now - Date.now(); else await W(1500); rid = id(); continue; } // السيرفر متأكد إنها ما تنفذت ولا بتتنفذ: رقم جديد بوقته
        if (j.wait && !j.dead && Date.now() < end && (miss || busy++ < 1)) { await W(1500); continue; } // يتجهّز: ما ندري وش صار قبل، فنفس الرقم
        return r;
      }
    };
    return go().finally(() => { if (held) { wait--; draw(); } });
  };
})();
