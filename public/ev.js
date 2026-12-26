// عدّاد بسيط لأحداث التشغيل: اسم الحدث بس، بدون اسمك ولا حسابك ولا جهازك (mon.js)
(() => {
  const seen = {};
  window.tev = (k, many) => { if (!many && seen[k]) return; seen[k] = 1; try { const b = new Blob([JSON.stringify({ k })], { type: 'application/json' }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/ev', b))) fetch('/api/ev', { method: 'POST', body: b, keepalive: true }).catch(() => {}); } catch {} };
  addEventListener('error', e => { const t = e.target; if (t && t !== window && /^(SCRIPT|LINK)$/.test(t.tagName)) tev('js_fail'); }, true); // ملف سكربت أو ستايل ما نزل
})();
