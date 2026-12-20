/* معاينة الشكل الأبسط: ترتيب خفيف للرئيسية بعد ما تترسم، من غير ما نلمس أي منطق (الاشتراك والتقدّم زي ما هم).
   - شريط صغير فوق بيقول إن دي معاينة.
   - كارت «الربط» بينزل تحت في «حاجات تانية» بدل ما ياخد مكان فوق.
   - اسم تاب «المراجعات النهائية» بقى «النهائي» عشان الشريط يبقى أنضف. */
(function () {
  'use strict';
  const view = document.getElementById('view');
  if (!view) return;
  document.querySelectorAll('.tabbar a[data-tab="finals"]').forEach(a => { const t = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = 'النهائي'; });
  function tidy() {
    if (!view.querySelector('.pv-bar')) view.insertAdjacentHTML('afterbegin', '<div class="pv-bar">👀 دي معاينة للشكل الجديد. كل حاجة شغالة عادي، والتطبيق الأصلي ماتغيرش.</div>');
    const cn = view.querySelector('.cn-card'), more = view.querySelector('details.more');
    if (cn && more && !more.contains(cn)) more.appendChild(cn);
  }
  new MutationObserver(() => { if (!view.querySelector('.pv-bar') || view.querySelector('.cn-card:not(details .cn-card)')) tidy(); }).observe(view, { childList: true });
  tidy();
})();
