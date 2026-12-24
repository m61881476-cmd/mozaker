/* «امتحني»: مادة الامتحان الجاي بس. بتتبدّل لوحدها الساعة 12 يوم الامتحان (MZBrief.current)، حتى لو الصفحة مفتوحة.
   - زرار واحد كبير يبدأ على طول، وتحته طرق تانية (غلطاتك، المتوقع، صح وخطأ)، وبعدها الدروس. باقي المواد سطر صغير في الآخر.
   - #quiz?s=… بيفتح مادة بعينها، و #quiz?l=… درس بعينه. */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const { $$, $, esc, icon, header, Router, Store, toast, haptic } = U;
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const ART = { acc: 'eco1', prod: 'stat2', law: 'law1', mkt: 'mkt1', stat: 'stat1', eco: 'eco1' };
  const exams = () => (self.MZBrief && MZBrief.EXAMS) || [];
  /** مادة الامتحان الجاي اللي عندنا أسئلتها. لو الترم خلص: أول مادة */
  const now = () => { const t = at(), x = exams().filter(e => MZBrief.endOf(e) > t).find(e => App.S(e.id)); return x ? x.id : (App.SUBJ[0] || {}).id; };
  const when = id => { const x = exams().find(e => e.id === id); if (!x) return ''; if (MZBrief.endOf(x) <= at()) return 'امتحانها خلص'; const w = MZBrief.when(x, at()); return 'الامتحان ' + w; };
  const qw = n => n + (n > 2 && n < 11 ? ' أسئلة' : ' سؤال');
  let shown = '', pinned = false, n = 10, timed = null;

  App.quizHub = (view, pre) => {
    const L = pre.l && App.LESSONS[pre.l] ? App.LESSONS[pre.l] : null;
    const want = L ? L.s : (pre.s || '').split(',').find(x => App.S(x));
    const sid = want || now(), s = App.S(sid); pinned = !!want; shown = sid;
    if (!s) { header(view, 'امتحني', {}); view.insertAdjacentHTML('beforeend', '<p class="note">لسه مفيش مواد.</p>'); return; }
    if (timed === null) timed = !!(Store.data.settings || {}).timer;
    if (pre.mode) timed = pre.mode === 'exam'; if (+pre.n) n = +pre.n;
    header(view, 'امتحني', {});
    const pool = App.questionsOf(L ? null : sid, L ? L.id : undefined), last = {};
    for (const a of Store.data.attempts) last[a.q] = a.ok;
    const done = pool.filter(q => q.id in last), wrong = done.filter(q => !last[q.id]), star = pool.filter(q => q.star), tf = pool.filter(q => q.type === 'tf');
    const start = (qs, meta) => { if (!qs.length) return toast('مفيش أسئلة'); haptic && haptic(); App.startQuiz(qs, timed ? 'exam' : 'practice', Object.assign({ lid: L ? L.id : null, sel: [sid] }, meta)); };
    const mix = a => a.slice().sort(() => Math.random() - .5);
    const box = document.createElement('div'); box.className = 'qh'; view.appendChild(box);
    const draw = () => {
      const N = [10, 20, 50].filter((k, i) => !i || k < pool.length); if (!N.includes(n)) n = 10;
      const k = Math.min(n, pool.length);
      const way = (id, t, d, c) => '<button class="row tap" data-w="' + id + '"' + (c ? '' : ' disabled') + '><span class="tx"><b>' + t + '</b><small>' + d + '</small></span><span class="qh-n">' + c + '</span></button>';
      box.innerHTML = '<section class="qh-top" style="background-image:url(icons/f/' + (ART[sid] || 'sanad') + '.webp)"><p>' + esc(L ? s.name : when(sid)) + '</p><h2>' + esc(L ? L.title : s.name) + '</h2></section>'
        + '<section class="qh-go">' + (pool.length ? '<p class="qh-st">' + (done.length ? 'حلّيت <b>' + done.length + '</b> من ' + qw(pool.length) + '، والصح منهم <b>' + Math.round((done.length - wrong.length) / done.length * 100) + '%</b>' : 'عندك <b>' + qw(pool.length) + '</b> لسه ماحلّتش منهم حاجة') + '</p>'
          + '<div class="qh-bar"><i style="width:' + (done.length / pool.length * 100) + '%"></i></div>'
          + '<button class="btn block" id="go">ابدأ ' + qw(k) + '</button>'
          + '<div class="qh-o"><div class="qh-c" role="group" aria-label="عدد الأسئلة">' + N.map(x => '<button data-n="' + x + '" aria-pressed="' + (x === n) + '">' + x + '</button>').join('') + '</div><button class="qh-t" id="qT" aria-pressed="' + timed + '">' + icon('clock') + (timed ? 'بوقت' : 'من غير وقت') + '</button></div>'
          + '<p class="note">' + (timed ? 'دقيقة ونص لكل سؤال، والتصحيح في الآخر.' : 'بعد كل سؤال تعرف الصح والشرح.') + '</p>'
          : '<p class="qh-st">أسئلة ' + esc(s.name) + ' بتفتح مع الاشتراك.</p><a class="btn block" href="#subscribe">شوف الباقات</a>') + '</section>'
        + (pool.length ? '<div class="group-h">أو ركّز على حاجة</div><div class="group">'
          + way('wrong', 'غلطاتي', wrong.length ? 'كل سؤال آخر مرة غلطت فيه' : 'السؤال اللي تغلط فيه هيتجمع هنا', wrong.length)
          + (star.length ? way('star', 'المتوقع', 'المتكرر وأمثلة الدكتور', star.length) : '')
          + (tf.length && tf.length < pool.length ? way('tf', 'صح وخطأ', 'سريعة، للمراجعة في السكة', tf.length) : '') + '</div>' : '')
        + (L || !pool.length ? '' : '<div class="group-h">درس معيّن</div><div class="group">' + s.lessons.filter(l => l.id !== s.final).map(l => { const q = App.questionsOf(null, l.id), ok = q.filter(x => last[x.id]).length; return q.length ? '<a class="row tap" href="#exam/' + l.id + '"><span class="tx"><b>' + esc(l.title) + '</b><small>' + (ok ? ok + ' صح من ' + qw(q.length) : qw(q.length)) + '</small></span>' + icon('chev', 'chev') + '</a>' : ''; }).join('') + '</div>')
        + '<div class="group-h">مادة تانية</div><div class="qh-m">' + App.SUBJ.filter(x => L || x.id !== sid).map(x => '<a href="#quiz' + (x.id === now() ? '' : '?s=' + x.id) + '">' + esc(x.short || x.name) + '</a>').join('') + '</div>'
        + (pool.length ? '<button class="btn block tint mt" id="shareX">' + icon('share') + 'ابعت امتحان لصاحبك</button>' : '') + App.sentListHTML();
      const g = $('#go', box); if (g) g.onclick = () => start(App.pickQuestions([sid], L ? L.id : null, n, false, 'all'));
      $$('[data-n]', box).forEach(b => b.onclick = () => { n = +b.dataset.n; draw(); });
      const t = $('#qT', box); if (t) t.onclick = () => { timed = !timed; draw(); };
      $$('[data-w]', box).forEach(b => b.onclick = () => { const w = b.dataset.w; if (w === 'star') return start(App.pickQuestions([sid], L ? L.id : null, n, true, 'all'), { star: true }); start(mix(w === 'wrong' ? wrong : tf).slice(0, n)); });
      const sh = $('#shareX', box); if (sh) sh.onclick = () => App.shareSheet({ sel: [sid], lid: L ? L.id : null, n, star: false, sc: 'all', mode: timed ? 'exam' : 'practice' });
    };
    draw();
  };
  setInterval(() => { const r = Router && Router.cur; if (r && r.name === 'quiz' && !r.q.run && !r.q.result && !pinned && shown && Store.data && shown !== now() && !document.querySelector('.sheet.on')) Router.render(); }, 20e3);
})();
