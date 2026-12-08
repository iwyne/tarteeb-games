// يرسل أخطاء المتصفح للسيرفر (تنعرض بلوحة الإدارة ← أخطاء اللاعبين). ٥ تقارير بالكثير لكل صفحة، وبدون تكرار
(() => {
  let n = 0; const seen = new Set();
  const send = (msg, src, line, col, stack) => {
    msg = String(msg || '').slice(0, 300);
    if (/^Script error\.?$/i.test(msg.trim()) || /ResizeObserver loop|chrome-extension:|moz-extension:|safari-extension:/i.test(msg + ' ' + (src || ''))) return;
    const k = msg + src + line; if (!msg || seen.has(k) || n >= 5) return; seen.add(k); n++;
    let game = ''; try { game = (window.S && S.game) || document.body.dataset.game || ''; } catch {}
    const o = { msg, src: String(src || '').slice(0, 160), line: line | 0, col: col | 0, stack: String(stack || '').slice(0, 900), page: location.pathname + location.hash.slice(0, 20), game, ua: navigator.userAgent.slice(0, 160), vw: innerWidth + 'x' + innerHeight };
    try { const b = JSON.stringify(o); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/err', new Blob([b], { type: 'application/json' })))) fetch('/api/err', { method: 'POST', body: b, keepalive: true }).catch(() => {}); } catch {}
  };
  addEventListener('error', e => { if (e.message) send(e.message, e.filename, e.lineno, e.colno, e.error && e.error.stack); }, true);
  addEventListener('unhandledrejection', e => { const r = e.reason; send('Promise: ' + (r && r.message || r), r && r.fileName || '', 0, 0, r && r.stack); });
})();
