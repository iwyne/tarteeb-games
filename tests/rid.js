// رقم عملية مثل اللي يسويه المتصفح (public/save.js): وقت + عشوائي
module.exports = (t = Date.now()) => t.toString(36) + '-' + require('crypto').randomBytes(12).toString('hex');
