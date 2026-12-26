// الملفات المضغوطة الجاهزة: الضغط ثقيل على معالج السيرفر المجاني، فنسويه مرة وحدة وقت البناء (tools/warm.js) ونحفظه بمجلد .cache
// المفتاح بصمة المحتوى نفسه، فلو تغيّر الملف ينضغط من جديد لحاله
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), DIR = path.join(__dirname, '.cache'), B = zlib.constants;
let ok = true; try { fs.mkdirSync(DIR, { recursive: true }); } catch { ok = false; }
// make: يرجّع المحتوى النهائي (بعد التصغير). src: الأصل اللي نحسب منه البصمة
module.exports = (src, kind, make, q = 10) => {
  const f = path.join(DIR, crypto.createHash('sha1').update(kind + '|' + q + '|').update(src).digest('hex') + '.br'); let br = null, raw = null, gz;
  if (ok) try { br = fs.readFileSync(f); } catch {}
  if (!br) { raw = make(); br = zlib.brotliCompressSync(raw, { params: { [B.BROTLI_PARAM_QUALITY]: q, [B.BROTLI_PARAM_SIZE_HINT]: raw.length } }); if (ok) try { fs.writeFileSync(f + '.tmp', br); fs.renameSync(f + '.tmp', f); } catch {} }
  return { br, get raw() { return raw || (raw = zlib.brotliDecompressSync(br)); }, get gz() { return gz || (gz = zlib.gzipSync(this.raw, { level: 6 })); } };
};
