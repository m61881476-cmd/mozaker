/* كروت «سَنَد المحامي»: 3 كروت ورا بعض، كل واحد رسمة بخط الإيد (js/ink.js) وتحتها الكلام والتالي.
   - مابتتقفلش غير بـ«تمام» في آخر كارت، وبتتحسب «اتشافت» ساعتها بس. لو الصفحة عملت تحديث بترجع على نفس الكارت.
   - بتظهر مرة واحدة، لحد امتحان القانون بس. المحكمة للباقة الكاملة، وغيرهم مكتوب لهم كده.
   - ?family=law بيعرضها للتجربة، و ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App, SE = App && App.Season; if (!U || !App || !SE || !App.Ink) return;
  const { esc, Store } = U, ink = App.Ink.svg, KEY = 'mz:lawyer1';
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const due = () => { const x = self.MZBrief && MZBrief.current(at()); return !!x && x.id === 'law'; };
  const vip = () => !!(self.Sub && Sub.vip());
  const ext = () => !!Store.data && Store.data.track === 'ext';
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  /** قضية تتجرّب جوه الكارت نفسه */
  const CASE = { q: 'محل أجهزة باع غسالة لواحد هيستعملها في بيته. العمل ده إيه؟', a: ['تجاري', 'مدني', 'مختلط'], ok: 2, why: 'تجاري بالنسبة للمحل، ومدني بالنسبة للي اشترى لبيته.' };
  const caseHTML = () => '<div class="fm-case"><p>' + esc(CASE.q) + '</p><div class="fm-as">' + CASE.a.map((x, i) => '<button data-a="' + i + '">' + esc(x) + '</button>').join('') + '</div><p class="fm-why" role="status"></p></div>';
  const rows = a => '<ul class="fm-r">' + a.map(r => '<li>' + ink(r[0]) + '<span><b>' + esc(r[1]) + '</b>' + esc(r[2]) + '</span></li>').join('') + '</ul>';
  const cards = () => [
    { art: 'law', big: 1, h: 'سَنَد المحامي', p: 'سَنَد لما يلبس الروب. معاك في القانون لحد الامتحان.' },
    { art: 'gavel', h: 'بيديك القضية، وإنت تحكم', p: 'جرّب واحدة دلوقتي.', body: caseHTML() + (vip() ? '' : '<p class="fm-note">المراجعة النهائية مع الباقة الكاملة.</p>') },
    { art: 'essay', small: 1, h: 'كل اللي محتاجه للقانون', p: '', body: rows([
      ['m_book', 'من مقررك وبس', 'اللي برّه المنهج بيقولك إنه مش عليك.'],
      ext() ? ['m_pen', 'على مقاس الانتساب', 'بيفرّق بين اللي عليك واللي ملغي من مقررك.'] : ['m_pen', 'المقالي بصياغته', 'القاعدة ومثالها، والجملة اللي بتتكتب.'],
      ['m_check', '«امتحني» من الأول', 'بتفتح على القانون، ودوسة واحدة وتبدأ.']]) }
  ];
  function open(done) {
    if (document.querySelector('.fm-root')) return false;
    const C = cards(), PK = 'mz:fmAt', back = document.activeElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.motion === 'reduce';
    let k = 0; try { k = Math.min(C.length - 1, +sessionStorage.getItem(PK) || 0); } catch (e) { /* */ }
    const el = document.createElement('div'); el.className = 'fm-root';
    el.innerHTML = '<div class="fm-scrim"></div><div class="fm-sheet" role="dialog" aria-modal="true" aria-labelledby="fm-h" tabindex="-1"><div class="fm-art"></div><div class="fm-b" aria-live="polite"></div>'
      + '<div class="fm-cta"><div class="fm-dots" aria-hidden="true">' + C.map(() => '<i></i>').join('') + '</div><div class="fm-bt"><button class="fm-back">رجوع</button><button class="fm-go"></button></div></div></div>';
    document.body.appendChild(el);
    const off = [...document.body.children].filter(x => x !== el && x.tagName !== 'SCRIPT' && !x.inert); off.forEach(x => { x.inert = true; });
    const sh = el.querySelector('.fm-sheet'), art = el.querySelector('.fm-art'), b = el.querySelector('.fm-b'), go = el.querySelector('.fm-go'), bk = el.querySelector('.fm-back');
    const show = dir => {
      const c = C[k]; try { sessionStorage.setItem(PK, k); } catch (e) { /* */ }
      sh.dataset.size = c.big ? 'big' : c.small ? 'small' : '';
      art.innerHTML = (c.big ? '<img src="icons/sanad-lawyer.png" alt="">' : '') + ink(c.art, still ? '' : 'draw');
      b.innerHTML = '<div class="fm-p' + (dir ? (dir > 0 ? ' nx' : ' pv') : '') + '"><h2 id="fm-h">' + esc(c.h) + '</h2>' + (c.p ? '<p class="fm-l">' + esc(c.p) + '</p>' : '') + (c.body || '') + '</div>'; b.scrollTop = 0;
      el.querySelectorAll('.fm-dots i').forEach((x, i) => x.classList.toggle('on', i === k));
      go.textContent = k === C.length - 1 ? 'تمام' : 'التالي'; bk.hidden = !k;
      b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
        const ok = +x.dataset.a === CASE.ok; b.querySelectorAll('[data-a]').forEach(y => { y.classList.toggle('ok', +y.dataset.a === CASE.ok); y.classList.toggle('no', y === x && !ok); y.disabled = true; });
        b.querySelector('.fm-why').textContent = (ok ? 'صح. ' : 'لأ، مختلط. ') + CASE.why; try { U.haptic && U.haptic(ok ? 'success' : undefined); } catch (e) { /* */ }
        b.scrollTo({ top: b.scrollHeight, behavior: still ? 'auto' : 'smooth' });
      });
    };
    const step = d => { const n = k + d; if (n < 0 || n >= C.length) return; k = n; show(d); };
    go.onclick = () => {
      if (k < C.length - 1) return step(1);
      off.forEach(x => { x.inert = false; }); try { sessionStorage.removeItem(PK); } catch (e) { /* */ }
      if (done) done(); el.classList.remove('on'); setTimeout(() => el.remove(), 420); try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) { /* */ }
    };
    bk.onclick = () => step(-1);
    let x0 = null, y0 = 0; sh.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    sh.addEventListener('touchend', e => { if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(t.clientY - y0)) step(dx > 0 ? 1 : -1); x0 = null; }, { passive: true });
    show(0); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); sh.focus({ preventScroll: true });
    return true;
  }
  const busy = () => (document.activeElement && document.activeElement.id === 'chatIn') || document.querySelector('.sheet.on, .wn, .ln-root, .sn-root, .fm-root, .tour, .lock, .award-pop, .nag, .thx-ov');
  let trying = false;
  function maybe(n) {
    if (seen() || !Store.data || !due()) return void (trying = false);
    if (busy()) { if (n < 20) setTimeout(() => maybe(n + 1), 1500); else trying = false; return; }
    trying = false;
    open(() => {
      try { localStorage.setItem(KEY, '1'); } catch (e) { /* */ }
      const d = Store.data; d.launched = Object.assign(d.launched || {}, { 'launch-3690': 1, 'launch-3690-tour': 1 }); Store.save(); /* بدل كارت الإطلاق القديم (js/launch.js) */
    });
    try { sessionStorage.setItem('mz:introNow', '1'); } catch (e) { /* */ }
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (!trying && !seen() && r && (r.name === 'chat' || r.name === 'home')) { trying = true; setTimeout(() => maybe(0), 1600); }
  };
  if (/[?&]family=law\b/.test(location.search)) addEventListener('load', () => setTimeout(() => open(), 1200));
  App.Family = { open, pending: () => !seen() && due() };
})();
