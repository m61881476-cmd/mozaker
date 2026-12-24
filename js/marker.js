/* مذاكِر — الهايلايتر في الملخص: أهم كلمة في كل سطر عليها خط فسفوري كأنه بالقلم، وبيتعلّم وإنت بتنزل في الصفحة.
   الطالب بيختار اللون أو يقفله من السطر اللي فوق الملخص، واختياره بيتحفظ. */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const { Store, haptic } = U, COL = { yellow: 'أصفر', green: 'أخضر', pink: 'وردي', off: 'من غير' };
  const cur = () => { const s = (Store.data && Store.data.settings) || {}; return COL[s.marker] ? s.marker : 'yellow'; };
  let io = null;
  /** أول كلمة مهمة في كل سطر بس، عشان الصفحة ماتبقاش كلها ألوان */
  function pick(root) {
    root.querySelectorAll('p, li, td').forEach(b => {
      if (b.dataset.mk || b.closest('blockquote, th')) return; b.dataset.mk = '1';
      const s = [...b.querySelectorAll('strong')].find(x => x.closest('p, li, td') === b && x.textContent.trim().length > 1 && x.textContent.length <= 60);
      if (s) { s.classList.add('mk'); io ? io.observe(s) : s.classList.add('in'); }
    });
  }
  const paint = () => document.querySelectorAll('.prose').forEach(x => { x.dataset.marker = cur(); });
  function tools(art) {
    if (art.previousElementSibling && art.previousElementSibling.classList.contains('mk-bar')) return;
    const b = document.createElement('div'); b.className = 'mk-bar'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'لون الهايلايتر');
    b.innerHTML = '<span>الهايلايتر</span>' + Object.keys(COL).map(k => '<button data-mc="' + k + '" aria-label="' + COL[k] + '" aria-pressed="' + (k === cur()) + '"></button>').join('');
    b.onclick = e => { const x = e.target.closest('[data-mc]'); if (!x) return; Store.data.settings.marker = x.dataset.mc; Store.save(); haptic && haptic(); b.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); paint(); };
    art.before(b);
  }
  function run() { const P = document.querySelectorAll('#view .prose'); if (!P.length) return; P.forEach(pick); paint(); const a = document.getElementById('lessonText'); if (a) tools(a); }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (io) io.disconnect(); io = 'IntersectionObserver' in self ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
    run();
  };
  let t = 0; const v = document.getElementById('view');
  if (v) new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { if (document.querySelector('#view .prose')) run(); }, 120); }).observe(v, { childList: true, subtree: true });
})();
