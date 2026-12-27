// تشفير اللي يطلع برا القاعدة (سطور اللوق والنسخ الاحتياطية): AES-256-GCM، والمفتاح من SESSION_SECRET بـ scrypt وملح لكل ملف
const crypto = require('crypto'), MAGIC = Buffer.from('TRTB1');
const secret = () => process.env.SESSION_SECRET || String(process.env.SUPABASE_KEY || '').trim().replace(/^['"]|['"]$/g, '');
const key = salt => { const S = secret(); if (!S) throw new Error('ما فيه سر للتشفير (SESSION_SECRET)'); return crypto.scryptSync('tarteeb-seal|' + S, salt, 32); };
module.exports = {
  seal(buf) { const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(salt), iv); c.setAAD(MAGIC); const z = Buffer.concat([c.update(buf), c.final()]); return Buffer.concat([MAGIC, salt, iv, c.getAuthTag(), z]); },
  // null لو الملف مو مشفّر. يرمي خطأ لو السر غلط أو الملف ملعوب فيه
  unseal(b) { if (!b.subarray(0, 5).equals(MAGIC)) return null; const d = crypto.createDecipheriv('aes-256-gcm', key(b.subarray(5, 21)), b.subarray(21, 33)); d.setAAD(MAGIC); d.setAuthTag(b.subarray(33, 49)); return Buffer.concat([d.update(b.subarray(49)), d.final()]); }
};
