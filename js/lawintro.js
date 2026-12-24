/* ⚖️ كارت «بنقدّملك سَنَد المحامي»: إعلان بشكل إطلاق موديل جديد (مشهد غروب بملء الشاشة، الاسم فوق الأفق، وتحته الأرقام والمزايا).
   - بيظهر مرة واحدة بس، أول ما تفتح المحادثة أو المذاكرة، لحد امتحان القانون (السبت 26/12 الساعة 10 الصبح).
   - الأرقام حقيقية من محتوى القانون في مذاكِر (مش متألفة). الانتساب بيشوف شكل امتحانه بدل المقالي.
   - ?intro=law بيعرضه للتجربة، و ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { esc, Store, Router } = U;
  const KEY = 'mz:lawIntro1', END = Date.parse('2026-12-26T10:00:00+02:00');
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  const ext = () => { const d = Store.data; return !!d && d.track === 'ext'; };
  const first = () => { const d = Store.data; return d && d.name ? String(d.name).split(' ')[0] : ''; };

  /** من غير الباقة الكاملة: نفس التقديم، بس الزرار بيودّي للباقات (المحتوى نفسه مابيتفتحش) */
  const vip = () => !!(self.Sub && self.Sub.vip());
  function html() {
    const nm = first(), x = ext();
    const N = x ? [['352', 'سؤال بشرحه'], ['100', 'سؤال في المحاكاة'], ['2', 'محاكاة كاملة']] : [['322', 'سؤال بشرحه'], ['10', 'مقالي بإجابته'], ['2', 'محاكاة كاملة']];
    const F = [
      ['بيجاوب من مقررك بس', 'السؤال اللي برّه المنهج يقولك إنه مش عليك، فماتضيّعش وقت في حاجة مش جاية.'],
      ['بيديك القضية وتحكم', 'تاجر ولا لأ؟ تجاري ولا مدني؟ قول حكمك، وهو يقولك صح ولا غلط وليه.'],
      x ? ['على مقاس الانتساب', 'التأميم والتقادم الخمسي موجودين، والملغي عليك متعلّم عليه.'] : ['بيعلّمك تكتب المقالي', 'القاعدة، وبعدها مثال، وبعدها الصياغة اللي المصحح بيدوّر عليها.']
    ];
    return '<div class="li-sheet" role="dialog" aria-modal="true" aria-labelledby="li-t"><button class="li-x" aria-label="اقفل"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
      + '<div class="li-scene"><p class="li-k">مذاكِر بيقدّم</p><h2 class="li-t" id="li-t">سَنَد المحامي</h2><span class="li-s" aria-hidden="true"><img src="icons/sanad-lawyer.png" alt="" width="268" height="360"></span></div>'
      + '<div class="li-b"><p class="li-lead">' + (nm ? esc(nm) + '، ده' : 'ده') + ' سَنَد لما يلبس الروب. ذاكر القانون التجاري وبس، وهيفضل معاك لحد باب اللجنة يوم السبت.</p>'
      + '<div class="li-n">' + N.map(s => '<div><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span></div>').join('') + '</div>'
      + '<ul class="li-f">' + F.map(f => '<li><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></li>').join('') + '</ul></div>'
      + '<div class="li-cta"><button class="li-go">' + (vip() ? 'ابدأ أول قضية' : 'افتحه مع الباقة الكاملة') + '</button></div></div>';
  }
  function open(force) {
    if (document.querySelector('.li-root')) return;
    const el = document.createElement('div'); el.className = 'li-root'; el.innerHTML = html();
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (!force) try { localStorage.setItem(KEY, '1'); sessionStorage.setItem('mz:introNow', '1'); } catch (e) { /* */ }
    try { U.haptic && U.haptic('success'); } catch (e) { /* */ }
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 380); };
    el.querySelector('.li-x').onclick = close; el.onclick = e => { if (e.target === el) close(); };
    const esc1 = e => { if (e.key === 'Escape') { close(); removeEventListener('keydown', esc1); } }; addEventListener('keydown', esc1); const sh = el.querySelector('.li-sheet'); sh.tabIndex = -1; sh.focus({ preventScroll: true });
    el.querySelector('.li-go').onclick = () => { close(); if (!vip()) return Router.go('subscribe?plan=vip'); App.pendingSay = 'قضية من المحكمة'; if (Router.cur && Router.cur.name === 'chat') Router.render(); else Router.go('chat'); };
  }
  const busy = () => document.querySelector('.sheet.on, .wn, .ln-root, .sn-root, .tour, .lock, .award-pop, .nag');
  function maybe(tries) {
    if (seen() || at() >= END || !Store.data) return;
    if (busy()) { if (tries < 20) setTimeout(() => maybe(tries + 1), 1500); return; }
    open(false);
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (r && (r.name === 'chat' || r.name === 'home')) setTimeout(() => maybe(0), 1600);
  };
  if (/[?&]intro=law/.test(location.search)) addEventListener('load', () => setTimeout(() => open(true), 1200));
  App.LawIntro = { open: () => open(true) };
})();
