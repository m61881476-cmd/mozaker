/* عائلة سَنَد: كروت الإطلاق ورا بعض (لوحة فوق، وتحتها الكلام، والتالي). مابتتقفلش غير بـ«تمام» في آخر كارت.
   - «family» = إعلان التحديث الكبير، مرة واحدة بس لكل جهاز، لحد آخر امتحان. وبعده كل موديل بينزل في ميعاده بنفس الكارت (js/season.js).
   - سَنَد المحامي وامتحاناته للباقة الكاملة: غيرهم بيشوف نفس الكروت، ومكتوب إن المحكمة مع الباقة الكاملة.
   - ?family=family|law|mkt|stat|eco بيعرضه للتجربة، و ?at=… بيجرّب أي وقت. الصور: icons/f (خامات CC0 من ambientCG). */
(function () {
  'use strict';
  const U = self.UI, App = self.App, SE = App && App.Season; if (!U || !App || !SE) return;
  const { esc, Store } = U, M = SE.MODELS, KEY = 'mz:family5';
  const SUB = { law: 'القانون', mkt: 'التسويق', stat: 'الإحصاء', eco: 'الاقتصاد' };
  const ART = { law: ['law1', 'law2'], mkt: ['mkt1', 'mkt2'], stat: ['stat1', 'stat2'], eco: ['eco1'] };
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const cur = () => { const x = self.MZBrief && MZBrief.current(at()); return x && M[x.id] ? x.id : ''; };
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
  const day = d => { const t = new Date(d + 'T12:00:00+02:00'); return ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][t.getUTCDay()] + ' ' + t.getUTCDate() + '/' + (t.getUTCMonth() + 1); };
  const EX = id => MZBrief.EXAMS.find(x => x.id === id);
  const rows = a => '<ul class="fm-r">' + a.map(r => '<li>' + IC[r[0]] + '<span><b>' + esc(r[1]) + '</b>' + esc(r[2]) + '</span></li>').join('') + '</ul>';
  /** قضية تتجرّب جوه الكارت نفسه */
  const CASE = { q: 'محل أجهزة باع غسالة لواحد هيستعملها في بيته. العمل ده إيه؟', a: ['تجاري', 'مدني', 'مختلط'], ok: 2, why: 'تجاري بالنسبة للمحل، ومدني بالنسبة للي اشترى لبيته.' };
  const caseHTML = () => '<div class="fm-case"><p>' + esc(CASE.q) + '</p><div class="fm-as">' + CASE.a.map((x, i) => '<button data-a="' + i + '">' + esc(x) + '</button>').join('') + '</div><p class="fm-why" role="status"></p></div>';
  const lawRows = () => [['book', 'من مقررك وبس', 'السؤال اللي برّه المنهج بيقولك إنه مش عليك.'], ['quiz', ext() ? 'على مقاس الانتساب' : 'المقالي بصياغته', ext() ? 'بيفرّق بين اللي عليك واللي ملغي من مقررك.' : 'القاعدة ومثالها، والجملة اللي بتتكتب.']];
  const DO = {
    mkt: ['اسأله بالعامية', [['chat', 'أي حتة تقف قدامك', 'المزيج التسويقي، أو التسعير، أو سلوك المستهلك.'], ['quiz', '«امتحني» بقت تسويق', 'كل إجابة بشرحها.']]],
    stat: ['ابعتله الأرقام وهو يحسب', [['chat', 'خطوة خطوة', 'الوسط والانحراف والارتباط والانحدار، بالقانون والتعويض.'], ['quiz', '«امتحني» بقت إحصاء', 'كل مسألة بحلها.']]],
    eco: ['المنحنى يتفهم مش يتحفظ', [['chat', 'المنحنيات والنموذج الكينزي', 'بيشرح المنحنى، وبيحل المضاعف خطوة خطوة.'], ['quiz', '«امتحني» بقت اقتصاد', 'كل إجابة بشرحها.']]]
  };
  /** كارت المحامي: قضية تجرّبها بإيدك */
  const lawCard = () => ({ art: [['law1', SE.full(M.law)]], h: 'بيديك القضية، وإنت تحكم', p: 'جرّب واحدة دلوقتي.', body: caseHTML() + (vip() ? '' : '<p class="fm-note">المحكمة كلها مع الباقة الكاملة.</p>') });
  /** العيلة كلها بمواعيدها */
  function crew(c) {
    const ids = Object.keys(M), from = ids.indexOf(c), all = MZBrief.EXAMS;
    return '<ul class="fm-w">' + ids.slice(from).map((id, i) => { const pv = all[all.findIndex(x => x.id === id) - 1]; return '<li' + (i ? '' : ' class="on"') + '><i style="background-image:url(icons/f/' + ART[id][0] + '.webp)"></i><span><b>' + esc(SE.full(M[id])) + '</b>' + SUB[id] + '</span><em>' + (i ? esc(day(pv.d)) : 'دلوقتي') + '</em></li>'; }).join('') + '</ul>';
  }
  function cards(id) {
    if (id !== 'family') {
      const n = SE.full(M[id]), a = ART[id], one = { art: a.map(x => [x, n]), big: 1, h: 'ذاكر ' + SUB[id] + ' مع ' + n, p: 'من عائلة سَنَد. معاك لحد امتحان ' + SUB[id] + ' ' + day(EX(id).d) + '.' };
      return id === 'law' ? [one, lawCard(), { art: [['law2', n]], h: 'بيجاوب من منهجك', p: 'القانون التجاري وبس.', body: rows(lawRows()) }] : [one, { art: [[a[a.length - 1], n]], h: DO[id][0], p: 'متخصص في ' + SUB[id] + ' بس.', body: rows(DO[id][1]) }];
    }
    const c = cur() || 'law', ids = Object.keys(M).slice(Object.keys(M).indexOf(c));
    const slides = [['sanad', 'عائلة سَنَد']].concat(ids.map(x => [ART[x][0], SE.full(M[x])]), ids.filter(x => ART[x][1]).map(x => [ART[x][1], SE.full(M[x])]));
    return [
      { art: slides, big: 1, h: 'لكل مادة سَنَد متخصص فيها', p: 'كل واحد فاهم مادته وبس، ومعاك لحد امتحانها.' },
      c === 'law' ? lawCard() : { art: [[ART[c][0], SE.full(M[c])]], h: DO[c][0], p: 'متخصص في ' + SUB[c] + ' بس.', body: rows(DO[c][1]) },
      { art: [['stat2', SUB[c]]], h: 'دوسة واحدة وتبدأ', p: 'صفحة «امتحني» اتعملت من الأول.', body: rows([['quiz', 'مادة امتحانك قدامك', 'دلوقتي ' + SUB[c] + '، من غير ما تختار حاجة.'], ['swap', 'غلطاتك في مكان واحد', 'كل سؤال غلطت فيه بيرجعلك لحد ما تحلّه صح.']]) },
      { art: [['sanad', 'عائلة سَنَد']], small: 1, h: 'بيتبدّلوا لوحدهم', p: ids.length > 1 ? 'الساعة 12، بعد امتحان المادة اللي قبله.' : 'دي آخر مادة في الترم.', body: crew(c) }
    ];
  }
  /** الكارت مابيتقفلش غير بـ«تمام» في آخر واحد. وبيتحسب «اتشاف» ساعتها بس، فلو الصفحة عملت تحديث بيرجع على نفس الكارت */
  function open(id, done) {
    if (id !== 'family' && !M[id]) return false;
    if (document.querySelector('.fm-root')) return false;
    const C = cards(id), PK = 'mz:fmAt:' + id, back = document.activeElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.motion === 'reduce';
    let k = 0, tm = 0; try { k = Math.min(C.length - 1, +sessionStorage.getItem(PK) || 0); } catch (e) { /* */ }
    const el = document.createElement('div'); el.className = 'fm-root';
    el.innerHTML = '<div class="fm-scrim"></div><div class="fm-sheet" role="dialog" aria-modal="true" aria-labelledby="fm-h" tabindex="-1"><div class="fm-art" aria-hidden="true"></div><div class="fm-b" aria-live="polite"></div>'
      + '<div class="fm-cta"><div class="fm-dots" aria-hidden="true">' + C.map(() => '<i></i>').join('') + '</div><div class="fm-bt"><button class="fm-back">رجوع</button><button class="fm-go"></button></div></div></div>';
    document.body.appendChild(el);
    const off = [...document.body.children].filter(x => x !== el && x.tagName !== 'SCRIPT' && !x.inert); off.forEach(x => { x.inert = true; });
    const sh = el.querySelector('.fm-sheet'), art = el.querySelector('.fm-art'), b = el.querySelector('.fm-b'), go = el.querySelector('.fm-go'), bk = el.querySelector('.fm-back');
    C.forEach(c => c.art.forEach(s => { new Image().src = 'icons/f/' + s[0] + '.webp'; }));
    const show = dir => {
      const c = C[k], last = k === C.length - 1; clearInterval(tm); try { sessionStorage.setItem(PK, k); } catch (e) { /* */ }
      sh.dataset.size = c.big ? 'big' : c.small ? 'small' : '';
      const old = [...art.children], neu = c.art.map((s, i) => { const d = document.createElement('div'); d.className = 'fm-s'; d.innerHTML = '<img src="icons/f/' + s[0] + '.webp" alt=""><b>' + esc(s[1]) + '</b>'; art.appendChild(d); if (!i) { void d.offsetWidth; d.classList.add('on'); } return d; });
      old.forEach(x => x.classList.remove('on')); setTimeout(() => old.forEach(x => x.remove()), 500);
      b.innerHTML = '<div class="fm-p' + (dir ? (dir > 0 ? ' nx' : ' pv') : '') + '">' + (k ? '' : '<span class="fm-new">جديد</span>') + '<h2 id="fm-h">' + esc(c.h) + '</h2><p class="fm-l">' + esc(c.p) + '</p>' + (c.body || '') + '</div>';
      el.querySelectorAll('.fm-dots i').forEach((x, i) => x.classList.toggle('on', i === k));
      go.textContent = last ? 'تمام' : 'التالي'; bk.hidden = !k; sh.scrollTop = 0;
      let i = 0; if (neu.length > 1 && !still) tm = setInterval(() => { const n = (i + 1) % neu.length, im = neu[n].firstChild; if (!im.complete || !im.naturalWidth) return; neu[i].classList.remove('on'); neu[n].classList.add('on'); i = n; }, 1500);
      b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
        const ok = +x.dataset.a === CASE.ok; b.querySelectorAll('[data-a]').forEach(y => { y.classList.toggle('ok', +y.dataset.a === CASE.ok); y.classList.toggle('no', y === x && !ok); y.disabled = true; });
        b.querySelector('.fm-why').textContent = (ok ? 'صح. ' : 'لأ، مختلط. ') + CASE.why; try { U.haptic && U.haptic(ok ? 'success' : undefined); } catch (e) { /* */ }
        b.scrollTo({ top: b.scrollHeight, behavior: still ? 'auto' : 'smooth' });
      });
    };
    const step = d => { const n = k + d; if (n < 0 || n >= C.length) return; k = n; show(d); };
    go.onclick = () => {
      if (k < C.length - 1) return step(1);
      clearInterval(tm); off.forEach(x => { x.inert = false; }); try { sessionStorage.removeItem(PK); } catch (e) { /* */ }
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
    if (seen() || !Store.data || !cur()) return void (trying = false);
    if (busy()) { if (n < 20) setTimeout(() => maybe(n + 1), 1500); else trying = false; return; }
    trying = false;
    const c = cur();
    open('family', () => {
      /* الإعلان بيقدّم الموديل الحالي، فكارته لوحده مايظهرش وراه. وده كمان بدل كارت الإطلاق القديم (js/launch.js) */
      try { localStorage.setItem(KEY, '1'); } catch (e) { /* */ }
      SE.markSeen(c); const d = Store.data; d.launched = Object.assign(d.launched || {}, { 'launch-3690': 1, 'launch-3690-tour': 1 }); Store.save();
    });
    try { sessionStorage.setItem('mz:introNow', '1'); } catch (e) { /* */ }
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
