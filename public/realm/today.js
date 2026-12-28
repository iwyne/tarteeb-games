// ===== اليوم بالأحياء: كل حي له شي واحد يتغير كل يوم. نفس الملف يشتغل بالسيرفر وبالمتصفح، واليوم هو اللي يختار =====
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.REALMTODAY = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  // أماكن الأغراض الضايعة [س، ع، ارتفاع]: كلها توصلها مشي. لو تغيّر شكل حي لازم تنحسب من جديد
  const SPOTS = {haven:[[232.8,78.2,3],[235.2,67,3],[246.4,68.6,3],[230.4,57.4,3],[230.4,72.6,3.3],[246.4,47,3],[249.6,58.2,3]],works:[[112.4,-103.8,4.2],[113.2,-87.8,4.2],[126.8,-110.2,4.5],[122,-115,4.2],[126.8,-102.2,4.5],[119.6,-79,4.2],[114,-97.4,4.2]],fashion:[[190,-72.2,6],[198,-87.4,6],[198,-81,6],[180.4,-85.8,6.3],[168.4,-65.8,6],[174.8,-58.6,6],[198.8,-73,6]],gallery:[[178,51.2,3.2],[170,68,3.2],[176.4,68.8,3.2],[184.4,79.2,3.5],[195.6,68,3.2],[175.6,79.2,3.5],[198.8,77.6,3.2]],guild:[[264.2,11.6,8],[258.6,18,8],[264.2,4.4,8],[269.8,-6,8.3],[237,6.8,8],[265,-15.6,8],[264.2,-2.8,8]],homes:[[73.2,6.4,4],[49.2,-5.6,4],[71.6,15.2,4],[46.8,8,4],[65.2,9.6,4],[60.4,5.6,4],[78,-8.8,4]],studio:[[-77.4,0,3.4],[-61.4,13.6,3],[-65.4,-0.8,3.4],[-54.2,-7.2,3],[-69.4,5.6,3.4],[-72.6,-5.6,3.4],[-47.8,-4.8,3]],cafe:[[-42.4,28.8,1.2],[-51.2,60.8,1.2],[-68,52,1.2],[-57.6,43.2,1.2],[-39.2,48,1.2],[-29.6,39.2,1.2],[-65.6,43.2,1.2]],arena:[[272.1,-40.5,6.4],[311.3,-54.1,6.4],[301.7,-60.5,6.4],[316.9,-48.5,6.4],[296.9,-21.3,6.4],[288.9,-58.1,6.4],[281.7,-34.1,6.4]]};
  // الحي: [الغرض، وش يقول صاحبه لما تلقاه، شكله]
  const SEEK = {
    haven: [['خروف حصة الضايع', "Hessa's lost sheep"], ['لقيته! كان بياكل ورد أحد غيري.', 'You found him! He was about to eat someone else\'s flowers.'], 'sheep'],
    works: [['ترس نورة', "Nora's gear"], ['هذا هو! آلتي كانت تمشي بالبركة من دونه.', 'That\'s the one! My machine was running on hope.'], 'gear'],
    fashion: [['مقص ليان', "Layan's scissors"], ['أخيرا. كنت أقص القماش بأسناني.', 'Finally. I was cutting cloth with my teeth.'], 'scissors'],
    gallery: [['مطرقة سالم', "Salem's hammer"], ['كل يوم أحطها بمكان ما أنساه، وأنساه.', 'Every day I put it somewhere I won\'t forget, and forget.'], 'hammer'],
    guild: [['ختم جابر', "Jaber's seal"], ['بدونه ما تطلع ولا مهمة. النقابة كلها كانت واقفة.', 'No quest leaves without it. The whole guild was stuck.'], 'seal'],
    homes: [['مفتاح بيت ضايع', 'A lost house key'], ['صاحبه ينام برا من أمس. وصّلناه له.', 'Its owner slept outside last night. We returned it.'], 'key'],
    studio: [['ريشة رسم', 'A paint brush'], ['ريشة مها. ترسم فيها كل شي إلا الظل.', 'Maha\'s brush. She paints everything with it but shadows.'], 'brush'],
    cafe: [['فنجان أم خالد', "Um Khalid's cup"], ['هذا فنجان جدتها. ما ينشرب فيه إلا لضيف.', 'It was her grandmother\'s. Only guests drink from it.'], 'cup'],
    arena: [['صافرة غانم', "Ghanem's whistle"], ['لعبوا جولة كاملة بدون حكم. تخيل.', 'They played a whole round without a referee. Imagine.'], 'whistle']
  };
  // ألغاز فارس: [السؤال، ثلاث إجابات، رقم الصح]
  const RID = [
    [['له أسنان وما يعض', 'It has teeth but never bites'], [['المشط', 'A comb'], ['المخدة', 'A pillow'], ['السلم', 'A ladder']], 0],
    [['كل ما أخذت منه كبر', 'The more you take from it, the bigger it gets'], [['البير', 'A well'], ['الحفرة', 'A hole'], ['الجبل', 'A mountain']], 1],
    [['يمشي بدون رجول ويبكي بدون عيون', 'It moves without legs and cries without eyes'], [['المركب', 'A boat'], ['الغيم', 'A cloud'], ['الظل', 'A shadow']], 1],
    [['بيت ما له باب ولا شباك', 'A house with no door and no window'], [['الخيمة', 'A tent'], ['الكهف', 'A cave'], ['البيضة', 'An egg']], 2],
    [['ينوّر الليل، وكل ليلة يصغر شوي', 'It lights the night and shrinks a little each time'], [['القمر', 'The moon'], ['الفانوس', 'A lantern'], ['النجمة', 'A star']], 0],
    [['كلما زاد نقص', 'The more it grows, the less remains'], [['المال', 'Money'], ['العمر', 'Age'], ['الموية', 'Water']], 1],
    [['لك وغيرك يستخدمه أكثر منك', 'It is yours, but others use it more'], [['بيتك', 'Your house'], ['رقمك السري', 'Your password'], ['اسمك', 'Your name']], 2],
    [['يتكلم كل اللغات وما عنده لسان', 'It speaks every language with no tongue'], [['الكتاب', 'A book'], ['الصدى', 'An echo'], ['الببغاء', 'A parrot']], 1],
    [['ينكسر لما تقول اسمه', 'It breaks when you say its name'], [['الصمت', 'Silence'], ['الزجاج', 'Glass'], ['السر', 'A secret']], 0],
    [['يدخل الموية وما يتبلل', 'It enters water and stays dry'], [['الإسفنج', 'A sponge'], ['الضوء', 'Light'], ['السمك', 'Fish']], 1],
    [['يطلع وينزل وهو بمكانه', 'It goes up and down without moving'], [['الدرج', 'Stairs'], ['الموج', 'Waves'], ['الطير', 'A bird']], 0],
    [['أخف من الريشة، وأقوى رجال ما يمسكه خمس دقايق', 'Lighter than a feather, yet no one can hold it five minutes'], [['الهوا', 'Wind'], ['الحبل', 'A rope'], ['النفس', 'Breath']], 2],
    [['عنده مدن بدون بيوت، وأنهار بدون موية', 'It has cities without houses and rivers without water'], [['الحلم', 'A dream'], ['الخريطة', 'A map'], ['الصحراء', 'A desert']], 1],
    [['قدامك دايم وما تشوفه', 'Always ahead of you, never seen'], [['بكرة', 'Tomorrow'], ['ظلك', 'Your shadow'], ['خشمك', 'Your nose']], 0],
    [['له رقبة وما له راس', 'It has a neck but no head'], [['الإبرة', 'A needle'], ['القارورة', 'A bottle'], ['المسمار', 'A nail']], 1],
    [['تأكل كل شي، ولو شربت ماتت', 'Feed it and it lives, give it water and it dies'], [['الشجرة', 'A tree'], ['الشمعة المطفية', 'An unlit candle'], ['النار', 'Fire']], 2],
    [['يروح ويرجع وما يتحرك من مكانه', 'It goes everywhere and never leaves its place'], [['الطريق', 'A road'], ['الباص', 'A bus'], ['الموج', 'A wave']], 0],
    [['تعطيه لأحد وتلتزم فيه أنت', 'You give it to someone, and you must keep it'], [['الهدية', 'A gift'], ['الوعد', 'A promise'], ['المفتاح', 'A key']], 1]
  ];
  const FISH = ['hamour', 'kanad', 'safi', 'shaari', 'zubaidi'], PAY = { seek: 5, fish: 10, race: 15, riddle: 8 };
  const h = s => { let v = 2166136261; for (const c of s) v = Math.imul(v ^ c.charCodeAt(0), 16777619) >>> 0; v ^= v >>> 13; v = Math.imul(v, 0x5bd1e995) >>> 0; return (v ^ v >>> 15) >>> 0; };
  // كل شي يخص يوم واحد. goods = بضاعة العوالم اللي ممكن تنعرض بالسوق
  function of(day, goods) {
    const o = { day, seek: {}, fish: FISH[h(day + 'f') % FISH.length], race: 26000 + h(day + 'r') % 5 * 2000, rid: h(day + 'q') % RID.length, item: goods && goods.length ? goods[h(day + 'm') % goods.length] : null }; for (const k in SEEK) { const S = SPOTS[k]; o.seek[k] = S[h(day + k) % S.length]; } return o;
  }
  const ALL = [...Object.keys(SEEK), 'harbor', 'runs', 'hakaya'];
  return { SPOTS, SEEK, RID, FISH, PAY, ALL, of };
});
