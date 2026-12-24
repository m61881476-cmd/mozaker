/* مذاكِر — إطار البرنامج: اسم سَنَد الحالي والعد التنازلي فوق المحادثة، ولون شريط المتصفح مع المظهر */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const ymd = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  function next() {
    const L = (self.MZBrief && self.MZBrief.EXAMS) || [], t = at(), x = L.find(e => Date.parse(e.d + 'T12:00:00+02:00') > t); if (!x) return null;
    const k = Math.round((Date.parse(x.d) - Date.parse(ymd(t))) / 864e5);
    return { n: x.n, w: k <= 0 ? 'النهارده' : k === 1 ? 'بكرة' : k === 2 ? 'بعد يومين' : 'بعد ' + k + (k <= 10 ? ' أيام' : ' يوم') };
  }
  const paint = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); };
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r); paint();
    if (r.name === 'home') { const c = view.querySelector('.sn-chip'); if (c) c.hidden = true; }
    if (r.name !== 'chat') return;
    const d = view.querySelector('#tbDay'), x = next(); if (d && x) { d.hidden = false; d.innerHTML = '<b>' + U.esc(x.n) + '</b><small>' + U.esc(x.w) + '</small>'; }
    const chip = view.querySelector('.sn-chip'), nb = view.querySelector('#tbName');
    if (chip && nb) { nb.querySelector('b').textContent = chip.querySelector('b').textContent.replace(/^\S+\s/, ''); chip.hidden = true; nb.onclick = () => chip.click(); }
  };
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paint);
})();
