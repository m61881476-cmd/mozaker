/* مذاكِر — نبرة سَنَد: رد ناشف ومتريّق لاسم معيّن (الاسم متشفّر هنا، بأي ترتيب وبأي كتابة عربي أو إنجليزي).
   النبرة بس اللي بتتغير: الإجابة نفسها بتفضل صح وكاملة، ومفيش شتيمة ولا اتهام. */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const H = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const KEY = ['d0b92971', 'a77a1ea3'];
  /** هيكل الكلمة: الحروف الساكنة بس، ومن غير تكرار (فأي طريقة كتابة بتوصل لنفس الهيكل) */
  const bones = w => w.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0652\u0670ـ]/g, '').replace(/[ظذ]/g, 'ز').replace(/پ/g, 'ب').replace(/p/g, 'b').replace(/[^a-zء-ي]/g, '').replace(/[aeiouyw]/g, '').replace(/[اأإآىيةهوءئؤ]/g, '').replace(/(.)\1+/g, '$1');
  const hit = w => { const b = bones(w); return b.length >= 3 && (KEY.includes(H(b.slice(0, 3))) || KEY.includes(H(b.slice(-3)))); };
  /* كل كلمة لوحدها، وكمان كلمتين ورا بعض لازقين (لو كتبه مفصول) */
  const isIt = n => { const w = String(n || '').split(/[\s_.\-]+/).filter(Boolean); return w.some(hit) || w.some((x, i) => i && bones(w[i - 1]).length < 3 && hit(w[i - 1] + x)); };
  let memo = ['', false];
  const on = () => { const d = U.Store.data || {}, l = (self.Sub && Sub.info && Sub.info()) || {}, k = (d.name || '') + '|' + (l.name || ''); if (memo[0] !== k) memo = [k, isIt(d.name) || isIt(l.name)]; return memo[1]; };
  const HI = ['أهلًا. عايز إيه؟ اختصر.', 'إنت تاني؟ قول وخلّصني.', 'نعم؟ عندي ناس بتذاكر بجد مستنياني.', 'آه، إنت. اتفضل، بسرعة بس.'];
  const PRE = ['ماشي، خد. وماتتعودش.', 'السؤال ده إجابته في الملخص. بس يلا.', 'أهو. ركّز عشان مش هعيد.', 'كل ده ومش عارفها؟ طيب.', 'هجاوبك عشان شغلي مش أكتر.', 'يا صبر. اتفضل.', 'سألت السؤال ده وإنت مقتنع؟ عمومًا:', 'خد الإجابة وسيبني في حالي.'];
  const END = ['خلاص؟ في حاجة تانية ولا أمشي؟', 'المرة الجاية افتح الكتاب الأول.', '', '', 'العفو. مع إنك ماقلتش شكرًا.', ''];
  let i = Math.floor(Math.random() * 8), j = 0;
  const line = t => '<p class="tn">' + t + '</p>';
  /** بيغلّف الرد بالنبرة */
  function wrap(r, text) {
    if (!r || !on()) return r;
    const n = ' ' + self.Engine.norm(text || '') + ' ';
    if (/ (ازيك|عامل ايه|اهلا|هاي|السلام عليكم|صباح|مساء|hi|hello|الو) /.test(n)) return Object.assign({}, r, { text: HI[i++ % HI.length], speak: undefined, mood: 'nod' });
    if (/ (شكرا|تسلم|متشكر|thanks) /.test(n)) return Object.assign({}, r, { text: 'العفو. يلا بقى.', speak: undefined, mood: 'nod' });
    const e = END[j++ % END.length];
    return Object.assign({}, r, { text: line(PRE[i++ % PRE.length]) + r.text + (e ? line(e) : ''), mood: 'nod' });
  }
  App.Tone = { on, wrap, isIt, hello: () => (on() ? HI[0] : null), pre: () => (on() ? PRE[i++ % PRE.length] : null) };
})();
