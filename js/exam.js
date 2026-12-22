/* مذاكِر — الامتحان المتوقع (#mock/<مادة>): تمارين كبيرة بأسئلة على تفاصيلها + سؤال مقالي بنموذج إجابة وتصحيح بالدرجات.
   المجاني بيجرّب أول جزئين، والـ VIP بياخد الامتحان كامل ومعاه: شرح كل سؤال على البورد، ترتيب اختيارات جديد كل محاولة،
   سجل المحاولات، وتشخيص الغلطات مع رابط الدرس. */
(function () {
  'use strict';
  const U = self.UI;
  const { $, $$, esc, icon, Store, Router, header, toast, Char, haptic, beep, confirmBox } = U;
  const D = () => Store.data;
  const AB = ['أ', 'ب', 'ج', 'د'];
  const isVip = () => !self.Sub || Sub.vip();
  const X = sid => { const s = App.S(sid); return s && s.exam ? { s, x: s.exam } : null; };
  const full = x => !!(x.full && isVip());
  const open = (x, c) => full(x) || (x.trial || []).includes(c.id) && !!c.qs;
  const N = x => x.n || x.cases.reduce((a, c) => a + (c.qs ? c.qs.length : c.n || 0), 0);
  /* الأرقام والعمليات الحسابية تتقري شمال ← يمين جوه الكلام العربي */
  const nx = t => esc(t).replace(/(\(?\d[\d,.]*\)?%?(?:\s*[−×÷+=]\s*\(?\d[\d,.]*\)?%?(?:\s*\/\s*\d+)?)+)/g, '<span class="xn">$1</span>');
  const st = id => { const d = D(); d.mock = d.mock || {}; return d.mock[id] || (d.mock[id] = { a: {}, f: {}, mode: 'exam', mins: 90, page: 0, essay: null, draft: '', rub: {}, start: 0, end: 0, done: false, seed: 1, hist: [], only: null, showAns: false }); };
  /* ترتيب الاختيارات بيتغير كل محاولة (للـ VIP)، والإجابة بتتحفظ برقم الاختيار الأصلي */
  const order = (R, q) => { if (!R.seed || R.seed === 1) return [0, 1, 2, 3]; let h = R.seed; for (const ch of q.id) h = (h * 31 + ch.charCodeAt(0)) % 2147483647; const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { h = (h * 48271) % 2147483647; const j = h % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const qsOf = (x, R) => { const all = x.cases.filter(c => c.qs && open(x, c)).flatMap(c => c.qs.map(q => Object.assign(q, { c }))); return R.only ? all.filter(q => R.only.includes(q.id)) : all; };
  const left = R => R.mins ? R.mins * 60 - (Date.now() - R.start) / 1000 : null;
  const fmt = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; };
  const essayScore = (x, R) => { const e = x.essays.find(y => y.id === R.essay); return e && e.rubric ? e.rubric.reduce((a, r, i) => a + (R.rub[e.id + i] ? r[1] : 0), 0) : 0; };
  let tick = null;

  /* كارت الامتحان في صفحة المادة والمراجعات النهائية */
  App.mockCard = s => {
    if (!s.exam || (s.exam.tr && (D().track || 'reg') !== s.exam.tr)) return '';
    const x = s.exam, R = (D().mock || {})[x.id], best = R && R.hist && R.hist.length ? Math.max(...R.hist.map(h => h.p)) : null;
    return '<a class="card tap mockcard mb" href="#mock/' + s.id + '">' + Char.html('', 54) + '<span style="flex:1"><b>🎯 الامتحان المتوقع' + (isVip() ? '' : ' <span class="pill">VIP</span>') + '</b>'
      + '<span class="note" style="display:block">' + N(x) + ' سؤال على تمارين الدكتور الكبيرة + سؤال مقالي بنموذج إجابة' + (best != null ? ' · أحسن نتيجة ' + best + '%' : '') + '</span></span>' + icon('chev', 'chev') + '</a>';
  };

  Router.on('mock', (view, r) => {
    clearInterval(tick);
    const f = X(r.args[0]); if (!f) return Router.go('finals', { replace: true });
    const { s, x } = f, R = st(x.id);
    header(view, 'الامتحان المتوقع', { back: { to: 'finals', label: 'المراجعات' } });
    if (x.tr && (D().track || 'reg') !== x.tr) { view.insertAdjacentHTML('beforeend', '<div class="empty">' + Char.html('', 80) + '<p>الامتحان ده معمول على منهج وأرقام <b>الانتظام</b>. لو إنت انتظام غيّر المسار من الإعدادات.</p></div>'); return; }
    if (!R.essay) R.essay = x.essays[0].id;
    const scr = r.q.v || (R.done ? 'res' : R.start ? 'exam' : 'intro');
    if (scr === 'intro') intro(view, s, x, R);
    else if (scr === 'res' && R.done) result(view, s, x, R);
    else exam(view, s, x, R);
  });

  /* ---------- البداية ---------- */
  function intro(view, s, x, R) {
    const F = full(x), n = N(x), nOpen = x.cases.filter(c => open(x, c)).reduce((a, c) => a + c.qs.length, 0);
    const has = R.start && !R.done && Object.keys(R.a).length;
    let h = '<div class="card mb xm-hero"><div class="xm-top">' + Char.html('', 64) + '<div><div class="note">' + esc(s.name) + ' · انتظام</div><b>' + esc(x.title) + '</b></div></div>'
      + '<p class="note" style="margin:10px 0 0">بشكل الامتحان: <b>تمارين كبيرة بأرقام الدكتور</b> والأسئلة على تفاصيلها، وبعدها <b>سؤال مقالي</b> بنموذج إجابة وتصحيح بالدرجات.</p>'
      + '<div class="xm-stats"><div><b>' + n + '</b>سؤال</div><div><b>' + x.cases.filter(c => c.id !== 'E' && c.id !== 'N').length + '</b>تمارين كبيرة</div><div><b>' + x.essays.length + '</b>مقالي</div><div><b>' + n * 3 + '</b>غلطة مشروحة</div></div></div>';
    h += '<div class="group-h">أجزاء الامتحان</div><div class="group">' + x.cases.map(c => '<div class="row' + (open(x, c) ? '' : ' locked') + '"><span class="ic" style="background:' + c.color + '">' + (open(x, c) ? '📋' : icon('lock')) + '</span><span class="tx"><b>' + esc(c.ch) + ': ' + esc(c.title) + '</b><small>' + (c.qs ? c.qs.length : c.n) + ' أسئلة · ' + esc(c.tag) + '</small></span>' + (open(x, c) ? '' : '<span class="pill">VIP</span>') + '</div>').join('')
      + '<div class="row' + (F ? '' : ' locked') + '"><span class="ic" style="background:#6d28d9">' + (F ? '✍️' : icon('lock')) + '</span><span class="tx"><b>السؤال المقالي</b><small>' + x.essays.length + ' تمارين كاملة بنموذج إجابة وتصحيح من 20</small></span>' + (F ? '' : '<span class="pill">VIP</span>') + '</div></div>';
    if (!F) h += Sub.vipWallHTML('الامتحان كامل للـ VIP', (nOpen ? 'ببلاش: أول جزئين (' + nOpen + ' سؤال). ' : '') + 'الـ VIP بياخد الـ ' + n + ' سؤال كلهم، والمقالي بنموذج الإجابة، وشرح كل سؤال على البورد، واختيارات بترتيب جديد كل محاولة، وسجل محاولاتك.');
    else h += '<div class="card mb xm-plus"><b>✨ معاك في VIP</b><ul><li>🎬 <b>شرح كل سؤال على البورد</b> بعد التصحيح</li><li>🔀 <b>ترتيب اختيارات جديد</b> كل محاولة، فمش هتحفظ الأماكن</li><li>📈 <b>سجل محاولاتك</b> وأحسن نتيجة</li><li>🧠 <b>تشخيص غلطاتك</b> ورابط للدرس اللي محتاج تراجعه</li></ul></div>';
    if (!F && !nOpen) { view.insertAdjacentHTML('beforeend', h); return; } /* مفيش أجزاء مفتوحة للمجاني: الحائط بس */
    h += '<div class="group-h">طريقة الحل</div><div class="seg" id="xmMode"><button data-m="exam" class="' + (R.mode === 'exam' ? 'on' : '') + '">⏱️ امتحان (الإجابات بعد التسليم)</button><button data-m="train" class="' + (R.mode === 'train' ? 'on' : '') + '">💡 تدريب (شرح فوري)</button></div>'
      + '<div class="group-h">الوقت</div><div class="seg" id="xmMins">' + [[60, 'ساعة'], [90, 'ساعة ونص'], [120, 'ساعتين'], [0, 'من غير وقت']].map(([m, t]) => '<button data-v="' + m + '" class="' + (R.mins === m ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
    h += has ? '<button class="btn block" id="xmResume">كمّل من مكانك (' + Object.keys(R.a).length + ') ←</button><button class="btn block tint mt" id="xmNew">ابدأ من الأول</button>' : '<button class="btn block" id="xmNew">ابدأ الامتحان ←</button>';
    if (R.hist && R.hist.length) h += '<div class="group-h">📈 محاولاتك</div><div class="group">' + R.hist.slice(-5).reverse().map(a => '<div class="row noicon"><span class="tx"><b>' + a.ok + ' من ' + a.n + ' (' + a.p + '%)' + (a.es != null ? ' · مقالي ' + a.es + '/20' : '') + '</b><small>' + new Date(a.t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + (a.only ? ' · حل الغلط بس' : '') + '</small></span></div>').join('') + '</div>';
    view.insertAdjacentHTML('beforeend', h);
    $$('#xmMode [data-m]').forEach(b => b.onclick = () => { R.mode = b.dataset.m; Store.save(); Router.render(); });
    $$('#xmMins [data-v]').forEach(b => b.onclick = () => { R.mins = +b.dataset.v; Store.save(); Router.render(); });
    const rs = $('#xmResume'); if (rs) rs.onclick = () => Router.go('mock/' + s.id + '?v=exam', { replace: true });
    $('#xmNew').onclick = () => { Object.assign(R, { a: {}, f: {}, page: 0, draft: '', rub: {}, start: Date.now(), end: 0, done: false, only: null, showAns: false, seed: full(x) ? 2 + Math.floor(Math.random() * 1e6) : 1, essay: full(x) ? x.essays[Math.floor(Math.random() * x.essays.length)].id : x.essays[0].id }); Store.save(); Router.go('mock/' + s.id + '?v=exam', { replace: true }); };
  }

  /* ---------- الامتحان ---------- */
  const pagesOf = (x, R) => { const ids = new Set(qsOf(x, R).map(q => q.c.id)); const p = x.cases.filter(c => ids.has(c.id)).map(c => ({ t: 'case', c })); if (!R.only && full(x)) p.push({ t: 'essay' }); return p; };
  function qHTML(x, R, q, num, review) {
    const a = R.a[q.id], show = review || (R.mode === 'train' && a != null), o = order(R, q);
    let h = '<div class="qcard xm-q" id="xq-' + q.id + '" style="--xc:' + q.c.color + '"><div class="xm-qh"><span class="mdl-n">' + num + '</span><div class="q" style="flex:1;margin:0">' + nx(q.q) + '</div>' + (review ? '' : '<button class="xm-flag' + (R.f[q.id] ? ' on' : '') + '" data-f="' + q.id + '" aria-label="علّم السؤال">🚩</button>') + '</div><div class="opts">';
    o.forEach((j, pos) => { let cl = ''; if (show) { if (j === q.a) cl = ' ok'; else if (j === a) cl = ' bad'; } else if (j === a) cl = ' sel';
      h += '<button class="opt' + cl + '" data-q="' + q.id + '" data-o="' + j + '"' + (show ? ' disabled' : '') + '><span class="k">' + AB[pos] + '</span><span>' + nx(q.o[j][0]) + '</span></button>'; });
    h += '</div>';
    if (show) {
      const L = j => AB[o.indexOf(j)];
      h += '<div class="xm-fb ' + (a === q.a ? 'ok' : 'no') + '">' + (a == null ? '<b>ماجاوبتش.</b> الصح (' + L(q.a) + ').' : a === q.a ? '<b>✔ صح.</b>' : '<b>✘ اخترت (' + L(a) + ')، والصح (' + L(q.a) + ').</b><span class="why">🔎 <b>غلطتك:</b> ' + nx(q.o[a][1]) + '</span>') + '<span class="ex">💡 ' + nx(q.e) + '</span>'
        + (full(x) && App.Board && App.Board.openQ ? '<button class="btn sm tint qbtn" data-qb="' + q.id + '">🎬 اشرحلي على البورد</button>' : '') + '</div>';
    }
    return h + '</div>';
  }
  function exam(view, s, x, R) {
    if (!R.start) { R.start = Date.now(); Store.save(); }
    const P = pagesOf(x, R); if (!P.length) return Router.go('mock/' + s.id + '?v=intro', { replace: true });
    if (R.page >= P.length) R.page = P.length - 1;
    const p = P[R.page], all = qsOf(x, R), ALL = x.cases.filter(c => c.qs).flatMap(c => c.qs), n = all.length;
    let h = '<div class="xm-bar"><div class="xm-tabs">' + P.map((pp, i) => pp.t === 'case' ? '<button class="xm-tab' + (i === R.page ? ' on' : '') + '" style="--xc:' + pp.c.color + '" data-p="' + i + '">' + esc(pp.c.ch) + ' <small>' + pp.c.qs.filter(q => R.a[q.id] != null && all.includes(q)).length + '/' + pp.c.qs.filter(q => all.includes(q)).length + '</small></button>' : '<button class="xm-tab' + (i === R.page ? ' on' : '') + '" style="--xc:#6d28d9" data-p="' + i + '">✍️ المقالي</button>').join('') + '</div>'
      + '<div class="xm-meta"><span id="xmCnt">' + all.filter(q => R.a[q.id] != null).length + ' من ' + n + '</span>' + (R.mins && !R.only ? '<span class="xm-timer" id="xmTm">' + fmt(left(R)) + '</span>' : '') + '<button class="btn sm tint" id="xmGrid">▦ كل الأسئلة</button></div></div>';
    if (p.t === 'case') {
      const c = p.c;
      h += '<div class="xm-ch" style="--xc:' + c.color + '"><small>الجزء ' + (x.cases.indexOf(c) + 1) + ' من ' + x.cases.length + ' · ' + esc(c.ch) + '</small><b>' + esc(c.title) + '</b><span>' + esc(c.tag) + '</span></div>'
        + '<details class="card mb xm-data" style="--xc:' + c.color + '" open><summary>📋 بيانات التمرين</summary><div class="xm-body">' + c.data + '</div></details>'
        + c.qs.filter(q => all.includes(q)).map(q => qHTML(x, R, q, ALL.indexOf(q) + 1)).join('');
    } else h += essayHTML(x, R);
    const last = R.page === P.length - 1;
    h += '<div class="btns mt">' + (R.page > 0 ? '<button class="btn gray" id="xmPrev">→ السابق</button>' : '') + (last ? '<button class="btn" id="xmSubmit">سلّم ✔</button>' : '<button class="btn" id="xmNext">' + (P[R.page + 1].t === 'essay' ? 'السؤال المقالي' : 'الجزء اللي بعده') + ' ←</button>') + '</div>';
    if (!full(x) && last) h += Sub.vipWallHTML('باقي الامتحان للـ VIP', 'خلصت التجربة 👏 الـ VIP بيكمّل ' + (N(x) - n) + ' سؤال تاني على الانضمام والانفصال وتوزيع 3 شركاء والنظري، والسؤال المقالي بنموذج الإجابة، وشرح كل سؤال على البورد.');
    if (p.t === 'case') h += '<button class="ex-fab" id="xmFab" style="background:' + p.c.color + '">📋 البيانات</button>';
    view.insertAdjacentHTML('beforeend', '<div class="xm-root">' + h + '</div>');
    $$('[data-p]', view).forEach(b => b.onclick = () => { R.page = +b.dataset.p; Store.save(); Router.render(); window.scrollTo(0, 0); });
    const go = d => { R.page += d; Store.save(); Router.render(); window.scrollTo(0, 0); };
    const nb = $('#xmNext'); if (nb) nb.onclick = () => go(1); const pb = $('#xmPrev'); if (pb) pb.onclick = () => go(-1);
    $('#xmGrid').onclick = () => gridSheet(s, x, R);
    const fab = $('#xmFab'); if (fab) fab.onclick = () => { haptic(); U.sheet({ title: '📋 ' + p.c.title, body: '<div class="xm-body xm-data" style="--xc:' + p.c.color + '">' + p.c.data + '</div>', doneText: 'رجوع للأسئلة', wide: true }); };
    const sb = $('#xmSubmit'); if (sb) sb.onclick = () => submit(s, x, R);
    const dr = $('#xmDraft'); if (dr) dr.oninput = () => { R.draft = dr.value; Store.save(); };
    $$('[data-e]', view).forEach(b => b.onclick = () => { R.essay = b.dataset.e; Store.save(); Router.render(); });
    bindQ($('.xm-root', view), s, x, R);
    if (R.mins && !R.only) tick = setInterval(() => { const l = left(R), el = $('#xmTm'); if (!el || !document.body.contains(el)) return clearInterval(tick); el.textContent = fmt(l); el.classList.toggle('warn', l < 300); if (l <= 0) { clearInterval(tick); finish(s, x, R, true); } }, 1000);
  }
  function bindQ(view, s, x, R) {
    view.addEventListener('click', e => {
      const fl = e.target.closest('[data-f]'); if (fl) { R.f[fl.dataset.f] = !R.f[fl.dataset.f]; Store.save(); fl.classList.toggle('on', !!R.f[fl.dataset.f]); return toast(R.f[fl.dataset.f] ? 'اتعلّم 🚩 ترجعله قبل التسليم' : 'اتشالت العلامة'); }
      const qb = e.target.closest('[data-qb]'); if (qb) return board(s, x, R, qb.dataset.qb);
      const b = e.target.closest('.opt[data-q]'); if (!b || b.disabled || R.done) return;
      const q = qsOf(x, R).find(y => y.id === b.dataset.q); if (!q) return;
      if (R.mode === 'train' && R.a[q.id] != null) return;
      R.a[q.id] = +b.dataset.o; Store.save(); haptic();
      const card = $('#xq-' + q.id), ALL = x.cases.filter(c => c.qs).flatMap(c => c.qs); card.outerHTML = qHTML(x, R, q, ALL.indexOf(q) + 1);
      if (R.mode === 'train') beep(R.a[q.id] === q.a ? 'ok' : 'bad');
      const all = qsOf(x, R), cnt = $('#xmCnt'); if (cnt) cnt.textContent = all.filter(y => R.a[y.id] != null).length + ' من ' + all.length;
      const tb = $('.xm-tab.on small'); if (tb) tb.textContent = q.c.qs.filter(y => R.a[y.id] != null && all.includes(y)).length + '/' + q.c.qs.filter(y => all.includes(y)).length;
    });
  }
  function essayHTML(x, R) {
    const e = x.essays.find(y => y.id === R.essay) || x.essays[0];
    return '<div class="xm-ch" style="--xc:#6d28d9"><small>السؤال المقالي · ' + esc(e.ch) + '</small><b>' + esc(e.title) + '</b><span>' + esc(e.src) + ' · من 20 درجة</span></div>'
      + '<div class="card mb xm-data" style="--xc:' + e.color + '"><div class="note" style="margin-bottom:8px">الامتحان فيه مقالي واحد، ودي اللي طلعتلك. ولو عايز تتدرب على غيره:</div><div class="seg">' + x.essays.map(y => '<button class="' + (y.id === e.id ? 'on' : '') + '" data-e="' + y.id + '">' + esc(y.ch) + '</button>').join('') + '</div><div class="xm-body">' + e.prompt + '</div></div>'
      + '<div class="card mb"><b>✍️ مسودتك</b><p class="note">حلّه في ورقة زي اللجنة بالظبط، أو اكتب أرقامك المهمة هنا. بعد التسليم هتشوف نموذج الإجابة وتصحح نفسك بالدرجات.</p><textarea class="input" id="xmDraft" rows="5" placeholder="مثلًا: صافي الأصول = … · الفرق = … · الميزانية = …">' + esc(R.draft || '') + '</textarea></div>';
  }
  function gridSheet(s, x, R) {
    const all = qsOf(x, R), ALL = x.cases.filter(c => c.qs).flatMap(c => c.qs);
    let h = '<div class="note" style="margin-bottom:6px">' + all.filter(q => R.a[q.id] != null).length + ' من ' + all.length + ' متجاوب · ' + all.filter(q => R.f[q.id]).length + ' 🚩</div>';
    x.cases.forEach(c => { const qs = (c.qs || []).filter(q => all.includes(q)); if (!qs.length) return;
      h += '<div class="xm-gl" style="--xc:' + c.color + '"><i></i>' + esc(c.ch) + ': ' + esc(c.title) + '</div><div class="xm-grid" style="--xc:' + c.color + '">' + qs.map(q => { const a = R.a[q.id]; const cl = R.done ? (a === q.a ? 'ok' : 'no') : a != null ? 'a' : ''; return '<button class="' + cl + (R.f[q.id] ? ' f' : '') + '" data-g="' + q.id + '">' + (ALL.indexOf(q) + 1) + '</button>'; }).join('') + '</div>'; });
    const sh = U.sheet({ title: 'كل الأسئلة', body: h, wide: true });
    $$('[data-g]', sh.body).forEach(b => b.onclick = () => { const q = all.find(y => y.id === b.dataset.g); sh.close(); R.page = pagesOf(x, R).findIndex(p => p.t === 'case' && p.c === q.c); Store.save(); Router.go('mock/' + s.id + '?v=' + (R.done ? 'res' : 'exam'), { replace: true }); setTimeout(() => { const el = $('#xq-' + q.id); el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80); });
  }
  async function submit(s, x, R) {
    const all = qsOf(x, R), left_ = all.filter(q => R.a[q.id] == null).length, fl = all.filter(q => R.f[q.id]).length;
    if ((left_ || fl) && !(await confirmBox((left_ ? 'فاضل ' + left_ + ' سؤال ماجاوبتش عليهم. ' : '') + (fl ? 'وعندك ' + fl + ' سؤال معلّم 🚩. ' : '') + 'أسلّم كده؟', { ok: 'سلّم' }))) return gridSheet(s, x, R);
    finish(s, x, R);
  }
  function finish(s, x, R, auto) {
    clearInterval(tick);
    const all = qsOf(x, R), ok = all.filter(q => R.a[q.id] === q.a).length;
    R.done = true; R.end = Date.now(); R.filter = 'all';
    R.hist = (R.hist || []).concat([{ t: Date.now(), ok, n: all.length, p: Math.round(ok / all.length * 100), only: !!R.only }]).slice(-20);
    App.logDay && App.logDay({ q: all.filter(q => R.a[q.id] != null).length, ok });
    Store.save();
    ok / all.length >= 0.75 ? (beep('ok'), haptic('success'), App.confetti && App.confetti(90)) : beep('bad');
    if (auto) toast('⏰ الوقت خلص واتسلّم تلقائي', 'info');
    Router.go('mock/' + s.id + '?v=res', { replace: true }); window.scrollTo(0, 0);
  }

  /* ---------- النتيجة ---------- */
  function result(view, s, x, R) {
    const all = qsOf(x, R), n = all.length, ok = all.filter(q => R.a[q.id] === q.a).length, p = ok / n, F = full(x), ALL = x.cases.filter(c => c.qs).flatMap(c => c.qs);
    const [vt, vc] = p >= .9 ? ['🏆 قافله! جاهز للامتحان', 'var(--green)'] : p >= .75 ? ['🔥 ممتاز، فاضل تظبيطات بسيطة', 'var(--accent)'] : p >= .6 ? ['👍 كويس، بس راجع أضعف جزء', 'var(--orange)'] : ['📚 محتاج مراجعة قبل الامتحان', 'var(--red)'];
    const es = essayScore(x, R), used = Math.round(((R.end || Date.now()) - R.start) / 1000), Rr = 64, C = 2 * Math.PI * Rr;
    let h = '<div class="card mb xm-res"><div class="xm-ring"><svg width="156" height="156" viewBox="0 0 156 156"><circle cx="78" cy="78" r="' + Rr + '" fill="none" stroke="var(--fill)" stroke-width="13"/><circle cx="78" cy="78" r="' + Rr + '" fill="none" stroke="' + vc + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + (C * p) + ' ' + C + '" transform="rotate(-90 78 78)"/></svg><div><b>' + ok + '<small>/' + n + '</small></b><span>' + Math.round(p * 100) + '%</span></div></div>'
      + '<div class="xm-verdict" style="color:' + vc + '">' + vt + '</div><div class="xm-kpis"><div><b>' + (n - ok) + '</b>غلط</div><div><b>' + fmt(used) + '</b>وقتك</div><div><b id="xmEk">' + (F && !R.only ? es + '/20' : '—') + '</b>المقالي</div></div></div>';
    let weak = null;
    h += '<div class="card mb"><b>📊 مستواك في كل جزء</b>' + x.cases.map(c => { const qs = (c.qs || []).filter(q => all.includes(q)); if (!qs.length) return ''; const k = qs.filter(q => R.a[q.id] === q.a).length, r2 = k / qs.length; if (!weak || r2 < weak.r) weak = { c, r: r2 };
      return '<div class="xm-br"><span>' + esc(c.ch) + '</span><i><em style="width:' + r2 * 100 + '%;background:' + c.color + '"></em></i><b>' + k + '/' + qs.length + '</b></div>'; }).join('');
    if (weak && weak.r < 1) { const L = s.lessons.find(l => l.id === weak.c.lesson); h += '<p class="note" style="margin:10px 0 0">🎯 <b>أضعف جزء: ' + esc(weak.c.ch) + '.</b> ' + (L ? 'راجع درس «' + esc(L.title) + '» وبعدين حل غلطك بس.' : '') + '</p>' + (L ? '<a class="btn sm tint mt" href="#lesson/' + L.id + '">📖 افتح الدرس</a>' : ''); }
    h += '</div>';
    const ms = all.filter(q => R.a[q.id] != null && R.a[q.id] !== q.a);
    if (ms.length) h += '<div class="card mb"><b>🧠 غلطاتك بالظبط</b><ul class="xm-mist">' + ms.map(q => '<li><span>' + (ALL.indexOf(q) + 1) + '</span>' + nx(q.o[R.a[q.id]][1]) + '</li>').join('') + '</ul></div>';
    if (F && !R.only) {
      const e = x.essays.find(y => y.id === R.essay) || x.essays[0];
      h += '<div class="card mb xm-data" style="--xc:' + e.color + '"><b>✍️ المقالي: ' + esc(e.title) + '</b>' + (R.draft ? '<div class="xm-hint"><b>مسودتك:</b><br>' + esc(R.draft).replace(/\n/g, '<br>') + '</div>' : '')
        + '<button class="btn block tint mt" id="xmAns">' + (R.showAns ? 'إخفاء نموذج الإجابة ▴' : 'اعرض نموذج الإجابة ▾') + '</button>' + (R.showAns ? '<div class="xm-body">' + e.answer + '</div>' : '')
        + '<div class="group-h">صحّح نفسك (علّم اللي عملته صح)</div><div class="xm-rub">' + e.rubric.map((rr, i) => '<label><input type="checkbox" data-r="' + e.id + i + '"' + (R.rub[e.id + i] ? ' checked' : '') + '><span>' + esc(rr[0]) + '</span><b>' + rr[1] + ' د</b></label>').join('') + '</div><p style="margin:10px 0 0"><b>درجتك في المقالي: <span id="xmEs">' + es + ' من 20</span></b></p></div>';
    }
    const wrongIds = all.filter(q => R.a[q.id] !== q.a).map(q => q.id);
    h += '<div class="btns mb">' + (wrongIds.length ? '<button class="btn" id="xmRetry">🔁 حل غلطك بس (' + wrongIds.length + ')</button>' : '') + '<button class="btn tint" id="xmShare">📤 شارك نتيجتك</button><button class="btn gray" id="xmHome">🆕 امتحان جديد</button></div>';
    if (!F) h += Sub.vipWallHTML('كمّل الامتحان كامل مع VIP', 'جبت ' + ok + ' من ' + n + ' في التجربة 👏 الـ VIP بيفتحلك ' + (N(x) - n) + ' سؤال تاني والمقالي بنموذج الإجابة وشرح كل سؤال على البورد.');
    const Fl = R.filter || 'all', list = all.filter(q => Fl === 'all' || (Fl === 'wrong' ? R.a[q.id] !== q.a : Fl === 'flag' ? R.f[q.id] : R.a[q.id] === q.a));
    h += '<div class="group-h">📝 مراجعة الإجابات</div><div class="seg" id="xmFl">' + [['all', 'الكل'], ['wrong', 'الغلط (' + (n - ok) + ')'], ['right', 'الصح (' + ok + ')'], ['flag', '🚩']].map(([k, t]) => '<button data-fl="' + k + '" class="' + (Fl === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
    let lc = null; list.forEach(q => { if (q.c !== lc) { lc = q.c; h += '<details class="card mb xm-data" style="--xc:' + q.c.color + '"><summary>📋 ' + esc(q.c.ch) + ': ' + esc(q.c.title) + '</summary><div class="xm-body">' + q.c.data + '</div></details>'; } h += qHTML(x, R, q, ALL.indexOf(q) + 1, true); });
    view.insertAdjacentHTML('beforeend', '<div class="xm-root">' + h + '</div>');
    $$('#xmFl [data-fl]').forEach(b => b.onclick = () => { R.filter = b.dataset.fl; Store.save(); Router.render(); });
    const an = $('#xmAns'); if (an) an.onclick = () => { R.showAns = !R.showAns; Store.save(); Router.render(); };
    $$('.xm-rub input').forEach(c => c.onchange = () => { R.rub[c.dataset.r] = c.checked; const v = essayScore(x, R); $('#xmEs').textContent = v + ' من 20'; $('#xmEk').textContent = v + '/20'; const h2 = R.hist[R.hist.length - 1]; if (h2 && !h2.only) h2.es = v; Store.save(); });
    const rt = $('#xmRetry'); if (rt) rt.onclick = () => { wrongIds.forEach(i => delete R.a[i]); Object.assign(R, { only: wrongIds, mode: 'train', done: false, page: 0, start: Date.now(), end: 0 }); Store.save(); Router.go('mock/' + s.id + '?v=exam', { replace: true }); window.scrollTo(0, 0); };
    $('#xmHome').onclick = () => { Object.assign(R, { start: 0, done: false, only: null, a: {}, f: {} }); Store.save(); Router.go('mock/' + s.id + '?v=intro', { replace: true }); };
    $('#xmShare').onclick = () => { const txt = 'جبت ' + ok + ' من ' + n + ' في الامتحان المتوقع لمحاسبة شركات الأشخاص على مذاكِر 🔥 تقدر تقفله؟\n' + location.origin + location.pathname; if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('اتنسخ ✔ ابعته لصحابك', 'check')); };
    bindQ($('.xm-root', view), s, x, R);
  }
  /* شرح السؤال على البورد: سند بيحل خطوة خطوة ويقولك اختيارك الغلط جه منين */
  function board(s, x, R, id) {
    const q = qsOf(x, R).find(y => y.id === id); if (!q || !App.Board || !App.Board.openQ) return; haptic();
    const o = order(R, q), tmp = document.createElement('div'); tmp.innerHTML = q.c.data;
    App.Board.openQ({ sid: s.id, title: 'سؤال ' + (x.cases.filter(c => c.qs).flatMap(c => c.qs).indexOf(q) + 1) + ' · ' + q.c.ch, q: q.q, opts: o.map(j => q.o[j][0]), ans: o.indexOf(q.a), explain: q.e,
      steps: q.e.split(/\s·\s|←/).map(t => t.trim()).filter(Boolean), traps: o.map(j => q.o[j][1] || ''), ctx: tmp.textContent.replace(/\s+/g, ' ').trim(), picked: R.a[q.id] != null ? o.indexOf(R.a[q.id]) : null });
  }
})();
