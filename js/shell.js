/* مذاكِر — إطار البرنامج: سَنَد فوق المحادثة، ولون شريط المتصفح مع المظهر */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const paint = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); };
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r); paint();
    if (r.name === 'home') { const c = view.querySelector('.sn-chip'); if (c) c.hidden = true; }
    if (r.name !== 'chat') return;
    const chip = view.querySelector('.sn-chip'), nb = view.querySelector('#tbName');
    if (chip) chip.hidden = true;
    if (nb) nb.onclick = () => { const c = nb.querySelector('.char'); if (c) U.Char.act(c, 'happy'); };
  };
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paint);
})();
