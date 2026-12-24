/* مذاكِر — الباقات والحراسة:
   - باقة الدروس (99): كل الدروس. الباقة الكاملة (200): الدروس + المراجعات النهائية (وهي بس اللي معاها مفتاحها، js/sub.js).
   - صفحات المراجعات النهائية مابتترسمش أصلًا لغير باقة 200: بدلها عرض الاشتراك.
   - غير المشترك: رسالة بطريقة الدفع والتواصل، مرة كل يوم، ومايتكررش وهو بيتصفح. */
(function () {
  'use strict';
  const U = self.UI, App = self.App, Sub = self.Sub; if (!U || !App || !Sub) return;
  const { esc, Router, header, Char, toast, haptic, $, $$ } = U;
  const N = self.MZ_COUNTS || {}, T = Sub.PRICE, V = Sub.PRICE_VIP;
  const num = n => Number(n || 0).toLocaleString('en-US');
  const PLANS = Sub.PLANS = {
    term: { n: 'باقة الدروس', p: T, s: 'تذاكر المنهج كله', l: ['ملخص لكل درس في الـ6 مواد', num(N.questions) + ' سؤال، وكل إجابة بشرحها', 'شرح على السبورة بالصوت', 'سَنَد يجاوبك من منهجك، 20 رسالة في اليوم'] },
    vip: { n: 'الباقة الكاملة', p: V, s: 'الدروس، والمراجعات النهائية', l: ['كل اللي في باقة الدروس', 'رسايل سَنَد من غير حد', 'المراجعة النهائية لكل مادة', 'الامتحانات المتوقعة والمحاكاة بالتصحيح', 'سَنَد المحامي ومحكمة القانون', 'النماذج النهائية والماراثون'] }
  };
  const FINALS = { finals: 1, final: 1, marathon: 1, journey: 1, mock: 1, model: 1 };
  const waText = p => 'السلام عليكم، عايز أشترك في مذاكِر (' + PLANS[p].n + ' ' + PLANS[p].p + ' جنيه)';
  /** سطر الدفع والتواصل: واحد في كل البرنامج */
  Sub.payHTML = p => '<div class="of-pay"><div class="of-num"><span>حوّل ' + (p ? '<b>' + PLANS[p].p + ' جنيه</b> ' : '') + 'على</span><button type="button" data-cp="' + Sub.INSTAPAY + '" aria-label="انسخ رقم التحويل"><b dir="ltr">' + Sub.INSTAPAY + '</b><i>انسخ</i></button><span class="of-m"><em>فودافون كاش</em><em>إنستا باي</em></span></div>'
    + '<a class="of-wa" data-wa href="' + Sub.wa(waText(p || 'vip')) + '" target="_blank" rel="noopener noreferrer"><b>ابعت السكرين واتساب</b><span dir="ltr">' + Sub.WHATSAPP + '</span></a></div>';
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cp]'); if (!b) return; Sub.copy(b.dataset.cp); toast('اتنسخ الرقم', 'check'); haptic && haptic(); });

  const ticket = (k, cls) => { const p = PLANS[k]; return '<div class="pln ' + k + ' ' + (cls || '') + '"><div class="pln-h"><span><b>' + p.n + '</b><small>' + p.s + '</small></span><span class="pln-p"><b>' + p.p + '</b><small>جنيه للترم</small></span></div><ul>' + p.l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>'; };
  Sub.ticket = ticket;

  /** عرض المراجعات النهائية (لغير باقة 200) */
  Sub.finalsHTML = () => {
    const term = Sub.on();
    if (Sub.vipPending()) return '<div class="of-lock">' + Char.html('', 92) + '<h2>باقتك الكاملة بتتجهّز</h2><p>اتصل بالنت وافتح مذاكِر تاني، والمراجعات النهائية هتنزل لوحدها. لو ماظهرتش، اكتب كودك تاني أو كلّمنا.</p><a class="btn block" href="#subscribe?have=1">اكتب الكود</a><a class="btn block tint mt" href="' + Sub.wa('باقتي الكاملة في مذاكِر والمراجعات النهائية مش ظاهرة عندي') + '" target="_blank" rel="noopener noreferrer">كلّمنا واتساب</a></div>';
    return '<div class="of-lock">' + Char.html('', 92) + '<h2>' + (term ? 'فاضلك المراجعات النهائية' : 'المراجعات النهائية للباقة الكاملة') + '</h2><p>' + (term ? 'اشتراكك بيفتح كل الدروس. الباقة الكاملة بتزوّد عليها المراجعة والامتحانات المتوقعة.' : 'ليلة الامتحان محتاج حاجة واحدة مترتبة. ده اللي هتلاقيه هنا:') + '</p></div>'
      + ticket('vip') + (term ? '<a class="btn block" href="' + Sub.wa('أنا مشترك في باقة الدروس (99) في مذاكِر، وعايز أرقّي للباقة الكاملة') + '" target="_blank" rel="noopener noreferrer">رقّي اشتراكك على واتساب</a><p class="note center" dir="ltr">' + Sub.WHATSAPP + '</p>' : '<a class="btn block" href="#subscribe?plan=vip">اشترك في الباقة الكاملة</a><a class="btn block tint mt" href="#subscribe?have=1">معايا كود</a>');
  };
  Sub.vipWallHTML = () => '<div class="of-wrap">' + Sub.finalsHTML() + '</div>';
  Sub.wallHTML = (title, sub) => '<div class="card paywall">' + Char.html('', 64) + '<div class="pw-t"><b>' + esc(title || 'الجزء ده للمشتركين') + '</b><span>' + esc(sub || 'اشترك مرة واحدة وكل دروس الترم تتفتح.') + '</span></div><a class="btn block" href="#subscribe">شوف الباقات (من ' + T + ' جنيه)</a><a class="btn block tint mt" href="#subscribe?have=1">معايا كود</a></div>';

  /* الحارس: قبل ما أي صفحة تترسم (js/ui.js) */
  App.guard = (view, r) => {
    if (!FINALS[r.name] || Sub.vip()) return false;
    header(view, 'النهائي', { sub: 'المراجعات النهائية والامتحانات المتوقعة' });
    view.insertAdjacentHTML('beforeend', Sub.vipWallHTML()); return true;
  };
  /* المحادثة: اللي يسأل عن المراجعات والمحاكاة وهو مش معاه الباقة */
  App.finalsLock = text => {
    if (Sub.vip()) return null; const t = String(text || '');
    if (!/((?:ال)?مراجع(?:[هة]|ات) (?:ال)?نهائي|ماراثون|محاكا[هة]|محكم[هة] القانون|من المحكم|الامتحان المتوقع|امتحان متوقع|نموذج نهائي|النماذج النهائي|حتما هتيجي)/.test(t.replace(/[ًٌٍَُِّْ]/g, ''))) return null;
    return { text: 'دي من <b>المراجعات النهائية</b>، وهي في الباقة الكاملة (' + V + ' جنيه). ' + (Sub.on() ? 'اشتراكك دلوقتي بيفتح كل الدروس، ونقدر نذاكر منها حالًا.' : 'تقدر تشترك وتفتحها على طول.'), acts: Sub.on() ? [{ label: 'رقّي الباقة', href: '#finals' }, { label: 'ذاكرلي', say: 'ذاكرلي' }] : [{ label: 'شوف الباقات', href: '#subscribe' }], mood: 'nod' };
  };

  /* ---------- رسالة غير المشتركين ---------- */
  const day = () => new Date().toISOString().slice(0, 10);
  const typing = () => { const i = document.getElementById('chatIn'); return !!i && (document.activeElement === i || !!i.value || !!document.querySelector('.msg.me')); };
  const busy = () => typing() || document.querySelector('.sheet.on,.wn,.ln-root,.sn-root,.fm-root,.tour,.lock,.thx-ov,.award-pop');
  App.offerSheet = () => {
    const s = U.sheet({ title: 'افتح مذاكِر كله', cancelText: 'بعدين', body: '<div class="of-sheet">' + ticket('vip') + ticket('term') + Sub.payHTML('vip') + '<p class="note center">بعد التحويل بنبعتلك كود، وكل حاجة بتتفتح على جهازك. <a href="#subscribe" data-of-more>التفاصيل</a></p></div>' });
    const pick = k => { $$('.pln', s.el).forEach(x => x.classList.toggle('sel', x.classList.contains(k))); const o = $('.of-pay', s.el); o.outerHTML = Sub.payHTML(k); };
    $$('.pln', s.el).forEach(x => x.onclick = () => { haptic && haptic(); pick(x.classList.contains('vip') ? 'vip' : 'term'); }); pick('vip');
    $('[data-of-more]', s.el).onclick = e => { e.preventDefault(); s.close(false); setTimeout(() => Router.go('subscribe'), 280); };
  };
  function daily(n) {
    if (Sub.on() || !U.Store.data) return; let k; try { k = localStorage.getItem('mz:offerDay'); } catch (e) { return; }
    if (k === day() || !Router.cur || !/^(chat|home)$/.test(Router.cur.name)) return;
    if (busy()) { if (n < 15) setTimeout(() => daily(n + 1), 2000); return; }
    localStorage.setItem('mz:offerDay', day()); App.offerSheet();
  }
  App.offerCard = () => Sub.on() ? '' : '<a class="card tap ofcard mb" href="#subscribe"><span><b>كل المنهج مستنيك</b><small>الدروس بـ' + T + ' جنيه، ومع المراجعات النهائية بـ' + V + '</small></span><i>اشترك</i></a>';
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (r.name === 'home' && !Sub.on() && !view.querySelector('.ofcard')) { const h = view.querySelector('.hero'); if (h) h.insertAdjacentHTML('afterend', App.offerCard()); }
    if (r.name === 'chat' || r.name === 'home') setTimeout(() => daily(0), 3500);
  };
})();
