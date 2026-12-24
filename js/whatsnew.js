/* «الجديد في مذاكِر»: شيت غامق من تحت، فوق رسمة بخط الإيد بتترسم قدامك وسَنَد جنبها بيقولك الفكرة،
   وتحتها العنوان وسطرين وزرار واحد. بيظهر كل ما التطبيق يتفتح لحد ما تدوس «تمام» في آخر صفحة.
   تقلب بين الصفحات بالسحب أو بـ«التالي». لكل حاجة رسمتها. الرسومات بتاعتنا (SVG).
   تضيف جديد: حط عنصر في أول ITEMS بـ id جديد وتاريخ النهارده، و art من: phone, clock, paper, target, laptop. */
(function () {
  'use strict';
  const U = self.UI || {}, Char = U.Char, Router = U.Router;
  const ITEMS = [
    { id: 'law-court', date: '2026-12-22', until: '2026-12-26', art: 'target', href: 'try/law-court.html', tag: 'القانون التجاري', title: 'محكمة القانون ⚖️', body: 'سَنَد المحامي جهزلك المراجعة النهائية الكاملة، والخطة لحد السبت، والمقالي العشرة بإجاباتها، كل شعبة باللي يخصها. للمشتركين.', cap: 'ملفك كامل في مكان واحد' },
    { id: 'journey-2of6', date: '2026-12-22', art: 'paper', tag: 'مشوار الفاينل', title: '2 من 6 خلصوا 🎉', body: 'المحاسبة والإنتاج اتشطبوا في «مشوار الفاينل» في الرئيسية، والقانون هو الجاي.', cap: 'خطوة خطوة' },
    { id: 'look-3644', date: '2026-12-20', art: 'phone', title: 'مذاكِر بقى أنضف وأبسط', body: 'الرئيسية فيها المهم بس: الامتحان الجاي، «يلا نذاكر»، والمواد. والباقي في «حاجات تانية». وبقى فيه وضع غامق مريح بالليل.', cap: 'أبسط… وبالليل غامق 🌙' },
    { id: 'prod-hub', date: '2026-12-20', until: '2026-12-22', art: 'clock', href: 'try/prod-hub.html', tag: 'إدارة الإنتاج', title: 'غرفة امتحان الإنتاج', body: 'عد تنازلي للتلات، و3 امتحانات بالشرح، وكروت القوانين، وفخاخ الدكتور، كلها في مكان واحد.', cap: 'كل اللي تحتاجه في مكان واحد' },
    { id: 'prod-2023', date: '2026-12-20', until: '2026-12-22', art: 'paper', href: 'try/prod-2023.html', tag: 'إدارة الإنتاج', title: 'امتحان 2023 الحقيقي تفاعلي', body: 'نفس عبارات الدكتور، تجاوب صح ولا غلط وتشوف الشرح وخطوات الحل على طول.', cap: '«أقل قيمة في الصف الأول هي 11» صح؟' },
    { id: 'prod-expected', date: '2026-12-19', until: '2026-12-22', art: 'target', href: 'try/prod-expected-2027.html', tag: 'إدارة الإنتاج', title: 'الامتحان المتوقع 2027', body: '82 عبارة بأسلوب الدكتور على كل مسألة، ولكل واحدة شرح بيقولك ليه وإزاي تحسبها بسهولة.', cap: 'جاوب وشوف الشرح' },
    { id: 'prod-mock', date: '2026-12-19', until: '2026-12-22', art: 'laptop', href: 'try/prod-2027.html', tag: 'إدارة الإنتاج', title: 'امتحان المحاكاة بالوقت', body: '7 أسئلة بنفس شكل الامتحان، وفي الآخر درجتك وغلطاتك.', cap: 'حلّه كأنك في اللجنة' }
  ];
  const ACK = 'mz:wnAck';
  const acked = () => { try { return JSON.parse(localStorage.getItem(ACK) || '[]'); } catch (e) { return []; } };
  const ack = ids => { try { localStorage.setItem(ACK, JSON.stringify([...new Set([...acked(), ...ids])].slice(-200))); } catch (e) { /* */ } };
  const day = d => d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  function pending(now = new Date()) {
    const a = acked(), t = day(now);
    const vip = !!(self.Sub && Sub.vip());
    return ITEMS.filter(u => (vip || !/^try\//.test(u.href || '')) && !a.includes(u.id) && (!u.until || t <= u.until) && now - new Date(u.date + 'T00:00:00+02:00') < 14 * 864e5).slice(0, 5);
  }

  const P = (c, d) => '<path class="wn-d ' + c + '" pathLength="1" d="' + d + '"/>';
  const DOT = (x, y, r, inner) => '<g class="wn-dot" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#d97757"/>' + inner + '</g>';
  const TICK = d => '<path class="wn-d d6" pathLength="1" d="' + d + '" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  const ART = {
    /* موبايل فيه كروت بسيطة وهلال للوضع الغامق */
    phone: P('d1', 'M86 12 C 110 10, 136 10, 156 12 C 160 40, 160 104, 157 134 C 134 136, 108 136, 85 134 C 82 104, 82 40, 86 12 Z') + P('d2', 'M112 22 C 118 21, 124 21, 130 22')
      + P('d3', 'M96 38 C 112 37, 130 37, 146 38 C 147 46, 147 54, 146 60 C 130 61, 112 61, 96 60 C 95 52, 95 44, 96 38 Z')
      + P('d4', 'M96 72 C 112 71, 130 71, 146 72 C 147 80, 147 88, 146 94 C 130 95, 112 95, 96 94 C 95 86, 95 78, 96 72 Z')
      + P('d5', 'M98 108 C 110 107, 124 107, 136 108 M98 120 C 106 119, 114 119, 122 120 M190 30 C 178 34, 172 48, 178 60 C 184 70, 198 72, 206 64 C 194 64, 184 54, 186 42 C 187 37, 188 33, 190 30 Z'),
    phoneDot: DOT(54, 96, 15, TICK('M46 96.5 l 5.5 5.5 l 10 -11')),
    /* ساعة إيقاف وجنبها قايمة بتتعلّم */
    clock: P('d1', 'M88 38 C 110 38, 128 56, 128 78 C 128 100, 110 118, 88 118 C 66 118, 48 100, 48 78 C 48 56, 66 38, 88 38 Z') + P('d2', 'M80 28 C 84 27, 92 27, 96 28 M88 28 L 88 38 M118 44 l 6 -6')
      + P('d3', 'M88 78 L 88 52') + P('d4', 'M88 78 L 106 88') + P('d5', 'M146 46 h 12 v 12 h -12 z M166 52 C 176 51, 186 52, 196 52 M146 74 h 12 v 12 h -12 z M166 80 C 174 79, 184 80, 192 80 M149 52 l 3 3 l 5 -6 M149 80 l 3 3 l 5 -6'),
    clockDot: DOT(184, 108, 14, TICK('M177 108.5 l 5 5 l 9 -10')),
    /* ورقة امتحان مكتوب عليها 2023 وعلامة صح */
    paper: P('d1', 'M70 18 C 110 15, 140 16, 160 17 L 176 33 C 177 60, 177 100, 175 130 C 140 132, 100 133, 68 131 C 66 100, 66 50, 70 18 Z') + P('d2', 'M160 17 C 161 24, 161 30, 160 33 C 166 33, 171 33, 176 33')
      + P('d3', 'M86 40 c 2 -6 12 -6 12 0 c 0 5 -12 12 -12 14 h 12 M108 36 c -6 0 -6 18 0 18 c 6 0 6 -18 0 -18 M116 40 c 2 -6 12 -6 12 0 c 0 5 -12 12 -12 14 h 12 M134 37 c 4 -4 12 -2 10 4 c -1 3 -5 4 -7 4 c 4 0 9 2 8 6 c -1 6 -10 6 -12 2')
      + P('d4', 'M86 72 C 110 71, 130 72, 154 72') + P('d5', 'M86 88 C 104 87, 120 88, 138 88 M86 104 C 98 103, 110 104, 120 104'),
    paperDot: DOT(152, 106, 15, TICK('M144 106.5 l 5.5 5.5 l 10 -11')),
    /* نيشان وسهم داخل في النص */
    target: P('d1', 'M120 20 C 150 20, 172 44, 172 72 C 172 101, 148 124, 120 124 C 91 124, 68 100, 68 72 C 68 43, 92 20, 120 20 Z') + P('d2', 'M120 38 C 139 38, 154 53, 154 72 C 154 91, 139 106, 120 106 C 101 106, 86 91, 86 72 C 86 53, 101 38, 120 38 Z')
      + P('d3', 'M120 56 C 129 56, 136 63, 136 72 C 136 81, 129 88, 120 88 C 111 88, 104 81, 104 72 C 104 63, 111 56, 120 56 Z') + P('d4', 'M198 20 C 175 34, 150 50, 127 67') + P('d5', 'M198 20 l 3 -12 M198 20 l 12 -1 M190 25 l 3 -12 M190 25 l 12 -1'),
    targetDot: DOT(120, 72, 10, TICK('M115 72.5 l 3.5 3.5 l 6.5 -7')),
    /* لابتوب بيتكتب عليه وعلامة صح */
    laptop: P('d1', 'M62 16 C 100 13, 150 14, 178 16 C 181 40, 181 92, 179 118 C 140 120, 96 121, 61 118 C 59 88, 59 44, 62 16 Z') + P('d2', 'M44 124 C 100 122, 150 122, 196 124 C 198 128, 196 132, 190 133 C 140 134, 98 134, 50 133 C 44 132, 42 128, 44 124 Z')
      + P('d3', 'M80 58 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 l 4 -1')
      + P('d4', 'M82 86 C 100 84, 118 85, 136 86') + P('d5', 'M82 100 C 94 99, 104 99, 114 100'),
    laptopDot: DOT(150, 56, 17, TICK('M142 56.5 l 5.5 5.5 l 10 -11'))
  };
  const svg = a => '<svg viewBox="0 0 240 150" width="230" height="144" aria-hidden="true"><defs><filter id="wnwob"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>'
    + '<g filter="url(#wnwob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + (ART[a] || ART.laptop) + '</g>' + (ART[a + 'Dot'] || ART.laptopDot) + '</svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hap = () => { try { U.haptic && U.haptic(); } catch (e) { /* */ } };

  let el = null, list = [], k = 0;
  function close() { if (!el) return; const e = el; el = null; e.classList.add('out'); setTimeout(() => e.remove(), 320); }
  function page() {
    const u = list[k], last = k >= list.length - 1, sh = el.querySelector('.wn-sheet');
    sh.querySelector('.wn-art').innerHTML = svg(u.art);
    sh.querySelector('.wn-cap').textContent = u.cap || 'افتحه وجرّب';
    sh.querySelector('.wn-tx').innerHTML = '<small>الجديد في مذاكِر' + (u.tag ? ' · ' + esc(u.tag) : '') + '</small><b>' + esc(u.title) + '</b><p>' + esc(u.body) + '</p>';
    ['.wn-art', '.wn-cap', '.wn-tx'].forEach(q => { const n = sh.querySelector(q); n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; });
    sh.querySelector('.wn-go').textContent = last ? 'تمام' : 'التالي';
    const op = sh.querySelector('.wn-open'); op.hidden = !u.href;
    sh.querySelector('.wn-dots').innerHTML = list.length > 1 ? list.map((x, j) => '<button class="' + (j === k ? 'on' : '') + '" data-j="' + j + '" aria-label="صفحة ' + (j + 1) + ' من ' + list.length + '"></button>').join('') + '<small>' + (k + 1) + ' من ' + list.length + '</small>' : '';
    sh.classList.remove('paused'); sh.querySelector('.wn-pp').innerHTML = PAUSE; sh.querySelector('.wn-pp').setAttribute('aria-label', 'وقّف الرسمة');
    const c = sh.querySelector('.wn-char .char'); if (c && Char && Char.act) setTimeout(() => { try { Char.act(c, 'happy'); } catch (e) { /* */ } }, 400);
  }
  const PAUSE = '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M7 4.5v11M13 4.5v11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const PLAY = '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M7 4.5v11l9-5.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const go = d => { const n = Math.max(0, Math.min(list.length - 1, k + d)); if (n !== k) { k = n; hap(); page(); } };

  function show() {
    /* إعلان «عائلة سَنَد» أهم: مانفتحش أخبار قديمة قبله أو وراه في نفس الزيارة */
    try { if (document.querySelector('.fm-root') || (App.Family && App.Family.pending()) || (App.Season && App.Season.due && App.Season.due()) || sessionStorage.getItem('mz:introNow')) return; } catch (e) { /* */ }
    if (el || document.hidden || document.querySelector('.ln-root')) return; /* شيت الإطلاق الكبير الأول */
    list = pending(); if (!list.length) return; k = 0;
    el = document.createElement('div'); el.className = 'wn';
    el.innerHTML = '<div class="wn-scrim"></div><div class="wn-sheet" role="dialog" aria-modal="true" aria-label="الجديد في مذاكِر" tabindex="-1">'
      + '<div class="wn-top"><button class="wn-pp" aria-label="وقّف الرسمة">' + PAUSE + '</button><div class="wn-art"></div>'
      + '<div class="wn-say"><span class="wn-char">' + (Char ? Char.html('', 46) : '') + '</span><span class="wn-cap"></span></div></div>'
      + '<div class="wn-tx"></div><button class="wn-go"></button><div class="wn-row"><button class="wn-open">افتحه دلوقتي</button><div class="wn-dots"></div></div></div>';
    document.body.appendChild(el);
    const sh = el.querySelector('.wn-sheet');
    page(); setTimeout(() => sh.focus({ preventScroll: true }), 50);
    sh.querySelector('.wn-go').onclick = () => { hap(); if (k >= list.length - 1) { ack(list.map(x => x.id)); close(); } else go(1); };
    sh.querySelector('.wn-open').onclick = () => { const u = list[k]; if (!u.href) return; close(); location.href = u.href; };
    sh.querySelector('.wn-pp').onclick = () => { const p = sh.classList.toggle('paused'); sh.querySelector('.wn-pp').innerHTML = p ? PLAY : PAUSE; sh.querySelector('.wn-pp').setAttribute('aria-label', p ? 'شغّل الرسمة' : 'وقّف الرسمة'); };
    sh.querySelector('.wn-dots').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { k = +b.dataset.j; page(); } };
    /* السحب: يمين = اللي بعده (عربي)، شمال = اللي قبله */
    let x0 = null;
    sh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; });
    sh.addEventListener('pointermove', e => { if (x0 != null) sh.style.setProperty('--dx', (e.clientX - x0) + 'px'); });
    const up = e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; sh.style.setProperty('--dx', '0px'); if (dx > 50) go(1); else if (dx < -50) go(-1); };
    sh.addEventListener('pointerup', up); sh.addEventListener('pointercancel', up);
    sh.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1); });
  }

  /* بيظهر أول ما الرئيسية تترسم، وكمان لما ترجع للتطبيق بعد ما كان في الخلفية */
  let shown = false;
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (r && (r.name === 'home' || r.name === 'chat') && !shown) { shown = true; setTimeout(show, 900); }
  };
  let hid = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hid = Date.now(); return; }
    if (hid && Date.now() - hid > 60e3 && Router && Router.cur && (Router.cur.name === 'home' || Router.cur.name === 'chat')) setTimeout(show, 600);
  });
  App.WhatsNew = { show, pending, ITEMS };
  App.afterLaunch = () => { if (Router && Router.cur && (Router.cur.name === 'home' || Router.cur.name === 'chat')) show(); };
})();

/* الكيبورد: أول ما تدوس على خانة كتابة بنخفي الشريط اللي تحت (html.kb) عشان الشاشة ماتتنططش، ونرجّعه لما تخلص */
(function () {
  'use strict';
  const typing = el => el && (el.isContentEditable || (el.tagName === 'TEXTAREA') || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|file|color)$/i.test(el.type)));
  const root = document.documentElement;
  document.addEventListener('focusin', e => { if (typing(e.target)) root.classList.add('kb'); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!typing(document.activeElement)) root.classList.remove('kb'); }, 120));
  /* أندرويد ساعات بيقفل الكيبورد بزرار الرجوع والخانة لسه عليها التركيز: نعرف من مقاس الشاشة */
  const vv = window.visualViewport; let top = 0;
  if (vv) vv.addEventListener('resize', () => { top = Math.max(top, vv.height); if (root.classList.contains('kb') && vv.height > top * 0.9) { const a = document.activeElement; if (typing(a)) a.blur(); } });
})();
