/* مذاكِر — نماذج «100 سؤال مهمين»: النموذج كله في صفحة واحدة زي فورم جوجل، تختار (أ ب ج د) وفي الآخر «صحّح» */
(function () {
  'use strict';
  const U = self.UI;
  const { $, $$, esc, icon, Store, Router, header, toast, Char, haptic, beep, confirmBox } = U;
  const D = () => Store.data;
  const L = 'أبجد';
  const st = mid => { const d = D(); d.models = d.models || {}; return d.models[mid] || (d.models[mid] = { a: {}, done: false, best: 0, last: 0, n: 0 }); };
  const find = (sid, mid) => { const s = App.S(sid); return s && (s.models || []).find(m => m.id === mid) ? { s, m: s.models.find(m => m.id === mid) } : null; };
  /* النماذج النهائية مقفولة لحد ما صاحب المنصة يفتحها (لسه بتجهز)، ولما تتفتح محتاجة اشتراك */
  const MODELS_OPEN = true;
  App.modelsOf = sid => { const s = App.S(sid); return (s && s.models) || []; };
  const isOwner = () => !!(self.Sub && Sub.who && Sub.who() === 'owner');
  const modelOpen = (s, m) => MODELS_OPEN || s.only || m.open || isOwner();
  App.modelOpen = modelOpen;

  /* كارت النموذج في صفحة المادة */
  App.modelCards = s => (s.models || []).map(m => {
    const r = (D().models || {})[m.id], n = m.n || m.qs.length;
    const sub = r && r.done ? 'آخر نتيجة ' + r.last + ' من ' + n + ' · أحسن نتيجة ' + r.best : r && Object.keys(r.a).length ? 'جاوبت ' + Object.keys(r.a).length + ' من ' + n + ' · كمّل من مكانك' : 'أسئلة متوقعة بنص المحاضرة · (أ) (ب) (ج) (د) والتصحيح في الآخر';
    return '<a class="card tap modelcard mb" href="#model/' + s.id + '/' + m.id + '"><span class="mc-ic">📝</span><span style="flex:1"><b>نموذج: ' + esc(m.title) + '</b><span class="note" style="display:block">' + esc(sub) + '</span></span>' + icon('chev', 'chev') + '</a>';
  }).join('');

  /* ---------- أوراق التمارين: كل تمرين بقصته وبياناته في جداول و«المطلوب»، قبل أسئلته على طول ---------- */
  const exTag = q => { const x = /^\(([أبجدهو])\)/.exec(q[0]); return x ? x[1] : null; };
  function exRanges(m) {
    if (!m.ex) return null; const R = {}; let rest = null;
    m.qs.forEach((q, i) => { const k = exTag(q); if (k && m.ex.some(e => e.k === k)) { const r = R[k] || (R[k] = { a: i, b: i }); r.b = i; } else { rest = rest || { a: i, b: i }; rest.b = i; } });
    return { R, rest };
  }
  const exBody = e => '<div class="prose ex-prose">' + U.md(e.md) + '</div>' + (e.req && e.req.length ? '<div class="ex-req"><b>✍️ المطلوب (حلّه على ورقة الأول):</b><ol>' + e.req.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>' : '');
  const exCard = (e, r) => '<div class="excard" id="ex-' + e.k + '"><div class="ex-h"><b>📋 التمرين (' + e.k + '): ' + esc(e.kind) + '</b><span>الأسئلة ' + (r.a + 1) + '–' + (r.b + 1) + '</span></div>' + exBody(e) + '<div class="ex-tip">✍️ امسك ورقة وقلم وحل المطلوب الأول، وبعدين جاوب الأسئلة اللي تحت وقارن بحلك.</div></div>';

  Router.on('model', (view, r) => {
    const f = find(r.args[0], r.args[1]); if (!f || !modelOpen(f.s, f.m) || (self.Sub && !Sub.vipFor(f.s.id))) return Router.go('finals', { replace: true });
    const { s, m } = f, all = m.n || m.qs.length, total = m.qs.length, locked = !m.full && total < all;
    const R = st(m.id), d = D();
    header(view, 'نموذج ' + s.short, { back: { to: 'subject/' + s.id, label: s.short } });
    const only = r.q.wrong === '1' && R.done;
    const XR = exRanges(m);
    let h = '<div class="card mb mdl-head"><div style="display:flex;gap:12px;align-items:center">' + Char.html('', 56) + '<div style="flex:1"><b>' + esc(m.title) + '</b>' + (XR ? '<div class="note">' + m.ex.length + ' تمارين، وكل تمرين قبل أسئلته على طول:</div>' : '<div class="note">' + esc(m.intro || '') + '</div>') + '</div></div>'
      + (XR ? '<div class="ex-index">' + m.ex.filter(e => XR.R[e.k]).map(e => '<a href="#" data-exgo="' + e.k + '">📋 (' + e.k + ') ' + esc(e.kind) + ' <small>س ' + (XR.R[e.k].a + 1) + '–' + (XR.R[e.k].b + 1) + '</small></a>').join('') + (XR.rest ? '<a href="#" data-exgo="rest">📝 قواعد <small>س ' + (XR.rest.a + 1) + '–' + (XR.rest.b + 1) + '</small></a>' : '') + '</div>' : '')
      + '<div class="mdl-how">اختار الإجابة الصح لكل سؤال: <b>(أ) (ب) (ج) (د)</b>. ماحدش هيقولك صح ولا غلط غير لما تدوس <b>«صحّح النموذج»</b> في الآخر، زي الامتحان بالظبط.</div></div>';
    if (R.done) {
      const pct = Math.round(R.last / total * 100), msg = pct >= 90 ? 'إيه ده! إنت جاهز للامتحان 🔥' : pct >= 75 ? 'حلو أوي 👏 راجع الغلط وهتقفلها' : pct >= 50 ? 'كويس، بس محتاج تراجع الغلط تحت كويس 💪' : 'ولا يهمك، ذاكر الفصول تاني وارجع حل النموذج 🤍';
      h += '<div class="card mb mdl-score">' + (pct >= 50 ? '<div class="medal m' + (pct >= 90 ? 1 : pct >= 75 ? 2 : 3) + '"><span>' + (pct >= 90 ? '🥇' : pct >= 75 ? '🥈' : '🥉') + '</span><small>' + (pct >= 90 ? 'ميدالية دهب' : pct >= 75 ? 'ميدالية فضة' : 'ميدالية برونز') + '</small></div>' : '') + '<div class="mdl-big">' + R.last + ' <small>من ' + total + '</small></div><div class="mdl-pct">' + pct + '%</div><div class="note">' + msg + (R.best > R.last ? ' · أحسن نتيجة ليك ' + R.best : '') + '</div>'
        + '<div class="btns mt"><a class="btn sm' + (only ? ' tint' : '') + '" href="#model/' + s.id + '/' + m.id + (only ? '' : '?wrong=1') + '">' + (only ? 'كل الأسئلة' : '❌ الغلط بس (' + (total - R.last) + ')') + '</a><button class="btn sm gray" id="mdlAgain">↻ حله من الأول</button></div></div>';
    }
    const shownEx = {};
    h += '<div class="mdl-list">';
    m.qs.forEach((q, i) => {
      const a = R.a[i], ok = a === q[2];
      if (only && ok) return;
      if (XR) { const k = exTag(q), e = k && m.ex.find(x => x.k === k);
        if (e && !shownEx[k]) { shownEx[k] = 1; h += exCard(e, XR.R[k]); }
        else if (!e && !shownEx.rest) { shownEx.rest = 1; h += '<div class="exsep" id="ex-rest">📝 أسئلة على القواعد والقيود من المنهج كله (من غير تمرين) · س ' + (XR.rest.a + 1) + '–' + (XR.rest.b + 1) + '</div>'; } }
      h += '<div class="qcard mdl-q' + (R.done ? (ok ? ' is-ok' : ' is-bad') : '') + '" data-i="' + i + '"' + (XR && exTag(q) ? ' data-ex="' + exTag(q) + '"' : '') + '><div class="q"><span class="mdl-n">' + (i + 1) + '</span>' + esc(q[0]) + '</div><div class="opts">'
        + q[1].map((o, k) => '<button class="opt' + (R.done ? (k === q[2] ? ' ok' : k === a ? ' bad' : '') : a === k ? ' sel' : '') + '" data-k="' + k + '"' + (R.done ? ' disabled' : '') + '><span class="k">' + L[k] + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>'
        + (R.done ? '<div class="mdl-fb">' + (ok ? '✓ صح' : a == null ? 'ماجاوبتش · الصح: <b>(' + L[q[2]] + ') ' + esc(q[1][q[2]]) + '</b>' : '✗ اخترت (' + L[a] + ') · الصح: <b>(' + L[q[2]] + ') ' + esc(q[1][q[2]]) + '</b>') + (q[3] ? '<div class="note">' + esc(q[3]) + '</div>' : '') + '<button class="btn sm tint qbtn" data-qb="' + i + '">🎬 اشرحلي على البورد</button></div>' : '') + '</div>';
    });
    h += '</div>';
    if (locked) h += Sub.wallHTML('باقي النموذج للمشتركين (' + (all - total) + ' سؤال)', 'دي أول ' + m.qs.length + ' أسئلة بس كتجربة. اشترك ويتفتحلك النموذج كامل بالتصحيح والشرح، ومعاه كل نماذج المواد التانية.');
    if (!R.done) h += '<div class="mdl-bar"><div class="mtrack" aria-hidden="true"><i id="mFill"></i><span class="mrun" id="mRun">' + Char.html('', 30) + '</span><b class="mflag">🏁</b></div><span id="mdlCnt"></span><button class="btn" id="mdlGo">صحّح النموذج</button></div>';
    if (XR) h += '<button class="ex-fab" id="exFab" hidden></button>';
    view.insertAdjacentHTML('beforeend', h);
    if (XR) {
      $$('[data-exgo]', view).forEach(b => b.onclick = e => { e.preventDefault(); const t = $('#ex-' + b.dataset.exgo); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      /* زرار «بيانات التمرين» بيظهر وإنت بتحل أسئلة تمرين وورقته مش قدامك، ويفتحها في نافذة */
      const fab = $('#exFab'); let cur = null;
      const upd = () => {
        const qs = [...view.querySelectorAll('.mdl-q[data-ex]')], mid = innerHeight * 0.45;
        let k = null; for (const q of qs) { const b = q.getBoundingClientRect(); if (b.top < mid && b.bottom > 0) k = q.dataset.ex; if (b.top > mid) break; }
        const card = k && $('#ex-' + k), vis = card && (() => { const b = card.getBoundingClientRect(); return b.bottom > 80 && b.top < innerHeight; })();
        if (!k || vis) { fab.hidden = true; return; }
        if (k !== cur) { cur = k; const e = m.ex.find(x => x.k === k); fab.innerHTML = '📋 بيانات التمرين (' + k + ')' + (e ? ' · ' + esc(e.kind) : ''); }
        fab.hidden = false;
      };
      fab.onclick = () => { const e = m.ex.find(x => x.k === cur); if (!e) return; haptic(); U.sheet({ title: '📋 التمرين (' + e.k + '): ' + e.kind, body: exBody(e), doneText: 'رجوع للأسئلة', wide: true }); };
      let tk = 0; const onS = () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; if (!document.body.contains(fab)) return removeEventListener('scroll', onS); upd(); }); };
      addEventListener('scroll', onS, { passive: true }); setTimeout(upd, 300);
    }

    const cnt = () => {
      const n = Object.keys(R.a).length, el = $('#mdlCnt'); if (el) el.innerHTML = 'جاوبت <b>' + n + '</b> من ' + m.qs.length;
      const p = n / m.qs.length * 100, f = $('#mFill'), rn = $('#mRun'); if (f) f.style.width = p + '%'; if (rn) rn.style.insetInlineStart = 'calc(' + p + '% - 15px)';
    };
    /* محطات على التراك: ربع ونص وتلت تربع وخط النهاية */
    const MS = { 25: ['🏃 ربع الماراثون! 25 سؤال خلصوا', 'كمّل كده، النفس طويل 💪'], 50: ['🔥 نص الماراثون! 50 سؤال', 'إنت في النص… مفيش رجوع 😤'], 75: ['⚡ فاضل ربع بس! 75 سؤال', 'شايف خط النهاية؟ 🏁'] };
    const milestone = n => {
      const t = m.qs.length, key = n === t ? 'end' : Math.round(n / t * 100); R.ms = R.ms || {};
      if (R.ms[key] || !(MS[key] || key === 'end')) return; R.ms[key] = 1; Store.save();
      const L = key === 'end' ? ['🏁 جاوبت كل الأسئلة!', 'دوس «صحّح النموذج» وشوف ميداليتك 🏅'] : MS[key];
      toast(L[0], 'star'); App.confetti && App.confetti(key === 'end' ? 120 : 50); beep('done');
      const rn = $('#mRun .char'); if (rn) { Char.act(rn, 'cheer'); }
      if (self.Pal && Pal.on && Pal.on()) { App.sanadMove && App.sanadMove(key === 'end' ? 'victory' : ['rocket', 'fire', 'bigjump'][[25, 50, 75].indexOf(key)] || 'cheer'); Pal.say(L[1], 'cheer', 3200, true); }
    };
    cnt();
    setTimeout(() => { const c = $('#mRun .char'); if (c && App.sanadDress) App.sanadDress(c, 'run'); }, 0);
    if (!R.done) $$('.mdl-q', view).forEach(box => box.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const i = +box.dataset.i, k = +b.dataset.k;
      const was = R.a[i] != null; R.a[i] = k; Store.save(); haptic(); if (!was) milestone(Object.keys(R.a).length);
      $$('.opt', box).forEach(x => x.classList.toggle('sel', x === b));
      cnt();
    }));
    const go = $('#mdlGo');
    if (go) go.onclick = async () => {
      const n = Object.keys(R.a).length, left = m.qs.length - n;
      if (left && !(await confirmBox('فاضل ' + left + ' سؤال ماجاوبتش عليهم. أصحّح كده؟', { ok: 'صحّح' }))) {
        const first = $$('.mdl-q', view).find(x => R.a[+x.dataset.i] == null); first && first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      let ok = 0; m.qs.forEach((q, i) => { if (R.a[i] === q[2]) ok++; });
      R.done = true; R.last = ok; R.best = Math.max(R.best || 0, ok); R.n = (R.n || 0) + 1; R.t = Date.now();
      App.logDay({ q: n, ok });
      Store.save();
      ok / m.qs.length >= 0.75 ? (beep('ok'), haptic('success'), App.confetti && App.confetti(90)) : beep('bad');
      Router.render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    /* شرح السؤال على البورد: سند ماسك العصاية ويكتب الحل سطر سطر */
    const ctxOf = q => { if (q[6]) return q[6]; const m1 = /^\(([أبجد])\)/.exec(q[0]); if (!m1 || !m.intro) return ''; const sec = m.intro.split(/(?=التمرين \()/).find(x => x.startsWith('التمرين (' + m1[1] + ')')); return sec ? sec.replace(/^التمرين \([أبجد]\)[^:]*:\s*/, '').split(/الأسئلة \d/)[0].trim() : ''; };
    $$('[data-qb]', view).forEach(b => b.onclick = e => { e.stopPropagation(); haptic(); const i = +b.dataset.qb, q = m.qs[i]; if (!App.Board || !App.Board.openQ) return; App.Board.openQ({ sid: s.id, title: 'سؤال ' + (i + 1) + ' · ' + m.title.replace(/\s*\(.*\)$/, ''), q: q[0].replace(/^\([أبجد]\)\s*/, ''), opts: q[1], ans: q[2], explain: q[3], steps: q[4], traps: q[5], ctx: ctxOf(q), picked: R.a[i] }); });
    const again = $('#mdlAgain');
    if (again) again.onclick = () => { R.a = {}; R.done = false; Store.save(); Router.go('model/' + s.id + '/' + m.id, { replace: true }); window.scrollTo({ top: 0 }); };
  });
  /* قسم «المراجعات النهائية»: مراجعة كل مادة + النماذج النهائية (مقفولة: لسه بتجهز) */
  Router.on('finals', view => {
    /* الامتحان الجاي قانون: على المراجعة على طول */
    { const x = self.MZBrief && MZBrief.current(); if (x && x.id === 'law' && self.Sub && Sub.vip() && App.S('law') && App.S('law').final) return Router.go('final/law', { replace: true }); }
    header(view, 'المراجعات النهائية');
    /* المراجعات النهائية للـ VIP بس */
    if (self.Sub && !Sub.vip()) { view.insertAdjacentHTML('beforeend', (App.trialCard ? App.trialCard() : '') + (App.hubCard ? App.hubCard() : '') + (App.mockCard ? App.SUBJ.map(s => App.mockCard(s)).join('') : '') + Sub.vipWallHTML('المراجعات النهائية للـ VIP بس', 'المراجعة الشاملة لكل مادة، وماراثون الأسئلة المتوقعة، والنماذج النهائية (100 سؤال لكل مادة) كلهم في باقة VIP ⭐')); return; }
    const subs = App.SUBJ.filter(s => s.final || (s.models || []).length);
    let h = '<p class="sub">الملخص، وبعده 20 سؤال تسخين، وبعدهم النماذج.</p>' + (App.hubCard ? App.hubCard() : '');
    subs.forEach(s => {
      h += '<div class="group-h">' + esc(s.name) + '</div><div class="group">';
      if (App.journeyOf && App.journeyOf(s.id)) h += '<a class="row tap" href="#journey/' + s.id + '"><span class="ic bg-' + s.color + '">🏁</span><span class="tx"><b>رحلة المراجعة النهائية</b><small>' + (App.journeyOf(s.id).teach ? '🎬 شرح السبورة ← ' : '') + '📄 ملخص ← 🔥 20 سؤال تسخين ← 🥇 النموذج الأول ← 🥈 الثاني</small></span>' + icon('chev', 'chev') + '</a>';
      if (s.exam && (!s.exam.tr || (D().track || 'reg') === s.exam.tr)) h += '<a class="row tap" href="#mock/' + s.id + '"><span class="ic bg-' + s.color + '">🎯</span><span class="tx"><b>الامتحان المتوقع</b><small>تمارين الدكتور الكبيرة + مقالي بنموذج إجابة · شرح كل سؤال على البورد</small></span>' + icon('chev', 'chev') + '</a>';
      if (s.final) h += '<a class="row tap" href="#final/' + s.id + '"><span class="ic bg-' + s.color + '">🏁</span><span class="tx"><b>المراجعة النهائية</b><small>ملخص شامل، الرسومات، وحاجات حتمًا هتيجي</small></span>' + icon('chev', 'chev') + '</a>';
      (s.models || []).forEach(m => {
        const n = m.n || m.qs.length;
        h += modelOpen(s, m) ? '<a class="row tap" href="#model/' + s.id + '/' + m.id + '"><span class="ic bg-' + s.color + '">📝</span><span class="tx"><b>' + esc(m.title) + '</b><small>(أ) (ب) (ج) (د) والتصحيح في الآخر</small></span>' + icon('chev', 'chev') + '</a>'
          : '<button class="row tap locked" data-soon="1"><span class="ic bg-gray">' + icon('lock') + '</span><span class="tx"><b>' + esc(m.title.replace(/\s*\(.*\)$/, '')) + '</b><small>🔒 بينزل أول بأول · هيوصلك في الأخبار أول ما ينزل</small></span><span class="pill">قريبًا</span></button>';
      });
      h += '</div>';
    });
    if (!subs.length) h += '<div class="empty">' + Char.html('', 80) + '<p>لسه مفيش مراجعات نهائية.</p></div>';
    view.insertAdjacentHTML('beforeend', h);
    $$('[data-soon]', view).forEach(b => b.onclick = () => { haptic(); toast('النموذج ده لسه مانزلش 🔒 النماذج بتنزل أول بأول، وهيوصلك في الأخبار أول ما ينزل', 'lock'); });
  });
})();
