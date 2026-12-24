/* مذاكِر — الكيبورد والفتح (نفس طريقة دُفعة):
   - بنقيس الجزء الظاهر من الشاشة (visualViewport) في --vvh و --vvt، فالمحادثة تفضل بمقاسه والخانة لازقة فوق الكيبورد.
   - html.kb معناها الكيبورد طالع فعلًا: بنقارن بأطول مقاس شفناه، ومعاه خانة كتابة عليها التركيز. مابنشيلش التركيز من الخانة وهو بيطلع أبدًا.
   - أول فتحة للبرنامج بتبقى على المحادثة على طول، حتى لو الأيقونة قديمة وفيها #home. */
(function () {
  'use strict';
  try { if (!sessionStorage.getItem('mz:up')) { sessionStorage.setItem('mz:up', '1'); if (/^#?(home)?$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#chat'); } } catch (e) { /* */ }
  const root = document.documentElement, vv = window.visualViewport;
  const typing = el => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|file|color)$/i.test(el.type)));
  if (!vv) return;
  let raf = 0, tall = Math.max(innerHeight, vv.height), wide = innerWidth, was = false;
  const update = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (innerWidth !== wide) { wide = innerWidth; tall = vv.height; }
      const el = document.activeElement, on = typing(el);
      if (!on) tall = Math.max(tall, vv.height, innerHeight);
      const kb = on && (tall - vv.height > 120 || innerHeight - vv.height > 120);
      root.style.setProperty('--vvh', Math.round(vv.height) + 'px'); root.style.setProperty('--vvt', Math.round(vv.offsetTop) + 'px');
      root.classList.toggle('kb', kb);
      const chat = document.querySelector('.view.v-chat');
      if (chat && scrollY && getComputedStyle(chat).position === 'fixed') scrollTo(0, 0); /* الآيفون ساعات بيزق الصفحة لفوق */
      if (kb !== was) { was = kb; if (chat && kb && self.App && App.chatDown) App.chatDown(false); }
    });
  };
  const later = () => setTimeout(update, 60);
  vv.addEventListener('resize', update); vv.addEventListener('scroll', update); addEventListener('resize', update);
  document.addEventListener('focusin', later); document.addEventListener('focusout', later); addEventListener('hashchange', later);
  update();
})();
