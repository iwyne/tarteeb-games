// ===== بوابة الرفقاء: الجدد هم الأساس، والقدامى محفوظين ويرجعون بـ OLD_PETS=1 من السيرفر =====
import * as N from './comps.js';
import * as O from './pets-old.js';
const old = () => !!window.OLD_PETS, M = p => (old() && (p && p.kind || p) !== 10 ? O : N); // رفيق القلب جديد، ما له نسخة قديمة
export const PETS = N.PETS, isOld = old, img = i => `/realm/ch/t/${old() && +i !== 10 ? 'pet' : 'cp'}${i}.webp`;
export const setCam = c => { N.setCam(c); O.setCam(c); }, setQuality = q => N.setQuality(q);
export const makeComp = k => M(+k).makeComp(k), stepComp = (...a) => M(a[0]).stepComp(...a), step = (...a) => M(a[0]).step(...a);
export const tick = (dt, h) => N.tick(dt, h);
export const touch = p => { if (old()) p.happy = 3; else N.touch(p); }, call = p => { if (!old()) return N.call(p); p.happy = 2; }, act = (p, n) => { if (old()) p.happy = 2.4; else { p.idle = 0; N.doAct(p, n); } };
