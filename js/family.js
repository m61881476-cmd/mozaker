/* عائلة سَنَد: كارت الإطلاق (لوحة بتتبدّل فوق، وتحتها العنوان و3 سطور وزرارين).
   - «family» = إعلان التحديث الكبير، مرة واحدة بس لكل جهاز، لحد آخر امتحان. وبعده كل موديل بينزل في ميعاده بنفس الكارت (js/season.js).
   - سَنَد المحامي وامتحاناته للباقة الكاملة: غيرهم بيشوف نفس الإعلان بكلام مناسب، وزرار على «امتحني».
   - ?family=family|law|mkt|stat|eco بيعرضه للتجربة، و ?at=… بيجرّب أي وقت. الصور: icons/f (خامات CC0 من ambientCG). */
(function () {
  'use strict';
  const U = self.UI, App = self.App, SE = App && App.Season; if (!U || !App || !SE) return;
  const { esc, Store, Router } = U, M = SE.MODELS, KEY = 'mz:family4';
  const SUB = { law: 'القانون', mkt: 'التسويق', stat: 'الإحصاء', eco: 'الاقتصاد' };
  const ART = { law: ['law1', 'law2'], mkt: ['mkt1', 'mkt2'], stat: ['stat1', 'stat2'], eco: ['eco1'] };
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const cur = () => { const x = self.MZBrief && MZBrief.current(at()); return x && M[x.id] ? x.id : ''; };
  const sub = () => !!(self.Sub && Sub.on());
  const vip = () => !!(self.Sub && Sub.vip());
  const ext = () => !!Store.data && Store.data.track === 'ext';
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  const P = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const IC = {
    scale: P('<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7a3.2 3.2 0 0 0 6 0zM19 7l-3 7a3.2 3.2 0 0 0 6 0z"/>'),
    swap: P('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>'),
    quiz: P('<path d="M9 5h11M9 12h11M9 19h11M3 5l1.4 1.4L7 4M3 12l1.4 1.4L7 11M3 19l1.4 1.4L7 18"/>'),
    book: P('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3"/>'),
    chat: P('<path d="M4 5h16v11H10l-5 4v-4H4z"/>')
  };
  /** السطور: أيقونة، عنوان، وشرح في سطر */
  const ROWS = {
    law: () => vip() ? [
      ['scale', 'المحكمة', 'بيديك القضية وتحكم، ويقولك صح ولا غلط وليه.'],
      ['book', 'من مقررك وبس', 'السؤال اللي برّه المنهج بيقولك إنه مش عليك.'],
      ['quiz', ext() ? 'على مقاس الانتساب' : 'المقالي بصياغته', ext() ? 'بيفرّق بين اللي عليك واللي ملغي من مقررك.' : 'القاعدة ومثالها، والجملة اللي بتتكتب.']
    ] : [['scale', 'سَنَد المحامي', 'محكمة وقضايا ومقالي بصياغته، مع الباقة الكاملة.'], ['quiz', 'أسئلة القانون', 'كل سؤال بشرحه، من صفحة «امتحني».'], ['swap', 'بعده التسويق', 'مذاكِر بيتحوّل لوحده أول ما الامتحان يخلص.']],
    mkt: () => [['quiz', 'أسئلة التسويق', 'صفحة «امتحني» بقت تسويق، وكل إجابة بشرحها.'], ['chat', 'اسأله بالعامية', 'المزيج التسويقي، أو التسعير، أو أي حتة تقف قدامك.'], ['swap', 'لحد امتحانه وبس', 'وبعده ' + SE.full(M.stat) + ' ياخد مكانه لوحده.']],
    stat: () => [['chat', 'ابعتله الأرقام', 'ويحسبلك الوسط والانحراف والارتباط خطوة خطوة.'], ['quiz', 'أسئلة الإحصاء', 'صفحة «امتحني» بقت إحصاء، وكل مسألة بحلها.'], ['swap', 'لحد امتحانه وبس', 'وبعده ' + SE.full(M.eco) + ' ياخد مكانه لوحده.']],
    eco: () => [['chat', 'المنحنيات والنموذج الكينزي', 'بيشرح المنحنى، وبيحل المضاعف خطوة خطوة.'], ['quiz', 'أسئلة الاقتصاد', 'صفحة «امتحني» بقت اقتصاد، وكل إجابة بشرحها.'], ['book', 'آخر مادة', 'بعدها الترم خلص.']]
  };
  function data(id) {
    if (id !== 'family') { const m = M[id], n = SE.full(m); return { slides: ART[id].map(a => [a, n]), h: 'ذاكر ' + SUB[id] + ' مع ' + n, p: 'موديل من عائلة سَنَد، معاك لحد الامتحان.', rows: ROWS[id](), go: !sub() ? 'شوف الباقات' : id === 'law' && !vip() ? 'ابدأ أسئلة القانون' : m.first.t, act: id }; }
    const c = cur() || 'law', ids = Object.keys(M), next = ids.slice(ids.indexOf(c) + 1), n = SE.full(M[c]), order = [c].concat(next);
    const slides = [['sanad', 'عائلة سَنَد']].concat(order.map(x => [ART[x][0], SE.full(M[x])]), order.filter(x => ART[x][1]).map(x => [ART[x][1], SE.full(M[x])]));
    const lk = c === 'law' && !vip();
    return { slides, h: 'لكل مادة سَنَد متخصص فيها', p: 'دلوقتي ' + n + '. ولما امتحان ' + SUB[c] + ' يخلص، اللي بعده ياخد مكانه لوحده.',
      rows: [
        [c === 'law' ? 'scale' : 'chat', n, c === 'law' ? (lk ? 'محكمة وقضايا ومقالي بصياغته، مع الباقة الكاملة.' : 'بيديك القضية وتحكم، ويقولك صح ولا غلط وليه.') : M[c].desc + '.'],
        ['quiz', '«امتحني» من الأول', 'بتفتح على مادة امتحانك، ودوسة واحدة وتبدأ.'],
        next.length ? ['swap', next.map(x => SE.full(M[x])).join(' و'), next.length > 1 ? 'كل واحد بينزل الساعة 12 بعد الامتحان اللي قبله.' : 'بينزل الساعة 12 بعد امتحان ' + SUB[c] + '.'] : ['book', 'آخر مادة', 'بعدها الترم خلص.']
      ], go: !sub() ? 'شوف الباقات' : lk ? 'جرّب «امتحني» الجديدة' : 'جرّب ' + n, act: c };
  }
  function run(id) {
    if (!sub()) return Router.go('subscribe');
    if (id === 'law' && !vip()) return Router.go('quiz');
    const f = M[id].first;
    if (f.say) { App.pendingSay = f.say; if (Router.cur && Router.cur.name === 'chat') Router.render(); else Router.go('chat'); }
    else Router.go(App.S && App.S(id) ? 'subject/' + id : 'chat');
  }
  function open(id) {
    if (id !== 'family' && !M[id]) return false;
    if (document.querySelector('.fm-root')) return false;
    const d = data(id), el = document.createElement('div'), back = document.activeElement; el.className = 'fm-root';
    el.innerHTML = '<div class="fm-scrim"></div><div class="fm-sheet" role="dialog" aria-modal="true" aria-labelledby="fm-h" tabindex="-1"><button class="fm-x" aria-label="اقفل">' + P('<path d="M6 6l12 12M18 6 6 18"/>') + '</button>'
      + '<div class="fm-art" aria-hidden="true">' + d.slides.map((s, i) => '<div class="fm-s' + (i ? '' : ' on') + '"><img src="icons/f/' + s[0] + '.webp" alt="" decoding="async"><b>' + esc(s[1]) + '</b></div>').join('') + '</div>'
      + '<div class="fm-b"><span class="fm-new">جديد</span><h2 id="fm-h">' + esc(d.h) + '</h2><p>' + esc(d.p) + '</p><ul>' + d.rows.map(r => '<li>' + IC[r[0]] + '<span><b>' + esc(r[1]) + '</b>' + esc(r[2]) + '</span></li>').join('') + '</ul>'
      + '</div><div class="fm-cta"><button class="fm-go">' + esc(d.go) + '</button><button class="fm-later">بعدين</button></div></div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    const S = [...el.querySelectorAll('.fm-s')], still = matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.motion === 'reduce';
    let i = 0; const tm = S.length > 1 && !still ? setInterval(() => { const n = (i + 1) % S.length, im = S[n].firstChild; if (!im.complete || !im.naturalWidth) return; S[i].classList.remove('on'); S[n].classList.add('on'); i = n; }, 1700) : 0;
    const key = e => { if (e.key === 'Escape') close(); };
    const close = () => { clearInterval(tm); removeEventListener('keydown', key); el.classList.remove('on'); setTimeout(() => el.remove(), 380); try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) { /* */ } };
    addEventListener('keydown', key); el.querySelector('.fm-sheet').focus({ preventScroll: true });
    el.querySelector('.fm-x').onclick = el.querySelector('.fm-later').onclick = el.querySelector('.fm-scrim').onclick = close;
    el.querySelector('.fm-go').onclick = () => { close(); run(d.act); };
    return true;
  }
  const busy = () => document.querySelector('.sheet.on, .wn, .ln-root, .sn-root, .fm-root, .tour, .lock, .award-pop, .nag, .thx-ov');
  let trying = false;
  function maybe(n) {
    if (seen() || !Store.data || !cur()) return void (trying = false);
    if (busy()) { if (n < 20) setTimeout(() => maybe(n + 1), 1500); else trying = false; return; }
    trying = false;
    if (!open('family')) return;
    /* الإعلان بيقدّم الموديل الحالي، فكارته لوحده مايظهرش وراه */
    try { localStorage.setItem(KEY, '1'); sessionStorage.setItem('mz:introNow', '1'); } catch (e) { /* */ }
    SE.markSeen(cur());
    /* الإعلان ده بدل كارت الإطلاق القديم (js/launch.js) */
    const d = Store.data; d.launched = Object.assign(d.launched || {}, { 'launch-3690': 1, 'launch-3690-tour': 1 }); Store.save();
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (!trying && !seen() && r && (r.name === 'chat' || r.name === 'home')) { trying = true; setTimeout(() => maybe(0), 1600); }
  };
  const q = /[?&]family=(family|law|mkt|stat|eco)\b/.exec(location.search);
  if (q) addEventListener('load', () => setTimeout(() => open(q[1]), 1200));
  App.Family = { open, pending: () => !seen() && !!cur() };
})();
