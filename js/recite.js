/* مذاكِر — «سمّعلي» 🎤: سَنَد بيسمّعلك المقالي. تكتب أو تتكلم، وهو يقارن بالكلمات المفتاحية ويقولك جبت إيه ونسيت إيه.
   + «امتحان تجريبي» (أسئلة عشوائية بوقت) + «ليلة الامتحان» (هياكل الإجابات بس). متاح للكل: المجاني بيجرّب على اللي مفتوحله. */
(function () {
  'use strict';
  const U = self.UI, E = self.Engine || self.E;
  const { $, $$, esc, icon, Store, Router, header, toast, Char, md, haptic, beep } = U;
  const D = () => Store.data;
  const ST = () => { const d = D(); return d.recite || (d.recite = {}); };
  const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
  const match = (a, k) => (E && E.reciteMatch ? E.reciteMatch(a, k) : { hit: k.map(() => false), ok: 0, n: k.length, ratio: 0 });
  const keysOf = t => (E && E.essayKeys ? E.essayKeys(t) : []);
  const isVip = () => !!(self.Sub && Sub.vip());

  /** بنود التسميع لمادة (ولدرس معين لو اتحدد): المقالي المكتوب + كروت الدروس */
  /* «سمّعلي» للتخلفات بس (المواد الخاصة زي السياسة)، ومش لحساب صاحب المنصة */
  /* وقانون الانتساب كمان (الامتحان بقى 50 صح وغلط + 50 اختيار، والتسميع بيساعد في الفهم) */
  const lawExt = s => !!(s && s.id === 'law' && App.D && App.D() && App.D().track === 'ext');
  const allowed = s => !!(s && (s.only || lawExt(s) || (App.ExamDay && App.ExamDay.recite(s.id)))) && !(self.Sub && Sub.who && Sub.who() === 'owner');
  App.reciteAllowed = allowed;
  function items(sid, lid) {
    const s = App.S(sid); if (!s || !allowed(s)) return { open: [], locked: 0 };
    const ess = (s.essays || []).filter(e => !lid || e.l === lid), withEss = new Set(ess.map(e => e.l));
    let locked = 0;
    const open = ess.filter(e => { const ok = !e.vip || isVip() || e.free; if (!ok) locked++; return ok; })
      .map(e => ({ id: 'e:' + e.id, l: e.l, q: e.q, a: e.a, k: e.k, sk: e.sk, star: e.star || 0, essay: true }));
    if (!lawExt(s)) App.cardsOf(sid, lid).filter(c => !withEss.has(c.l)).forEach(c => {
      const k = keysOf(c.back); if (k.length >= 2) open.push({ id: 'c:' + c.id, l: c.l, q: c.front, a: c.back, k, star: 0 });
    });
    if (!s.unlocked && s.essaysLocked && !lid) locked = Math.max(locked, s.essaysLocked); /* المجاني: المقالي المقفول مش متحمّل عنده أصلًا */
    return { open, locked };
  }
  App.reciteItems = items;
  const lessonName = lid => { const l = App.LESSONS[lid]; return l ? l.title : ''; };
  /** ترتيب: اللي ماتسمّعش الأول، وبعده الأضعف، والنجوم قبل غيرها */
  const order = list => list.slice().sort((a, b) => { const ra = ST()[a.id], rb = ST()[b.id]; const sa = ra ? ra.l : -1, sb = rb ? rb.l : -1; return sa - sb || (b.star - a.star); });

  /* كارت «سمّعلي» في صفحة المادة والدرس */
  App.reciteCard = (s, lid) => {
    if (!allowed(s)) return '';
    const it = items(s.id, lid); if (!it.open.length && !it.locked) return '';
    const done = it.open.filter(x => ST()[x.id]).length, good = it.open.filter(x => (ST()[x.id] || {}).b >= 0.8).length;
    return '<a class="card tap modelcard mb" href="#recite/' + s.id + (lid ? '?l=' + lid : '') + '"><span class="mc-ic">🎤</span><span style="flex:1"><b>سمّعلي' + (lid ? ' الدرس ده' : '') + '</b><span class="note" style="display:block">'
      + (done ? 'سمّعت ' + done + ' من ' + it.open.length + ' · قفلت ' + good : it.open.length + ' سؤال مقالي · اكتب أو اتكلم وأنا أقولك نسيت إيه') + '</span></span>' + icon('chev', 'chev') + '</a>';
  };
  App.reciteTools = s => !allowed(s) ? '' : '<div class="group">'
    + '<a class="row tap" href="#recite/' + s.id + '"><span class="ic bg-' + s.color + '">🎤</span><span class="tx"><b>سمّعلي</b><small>سؤال سؤال: تكتب أو تتكلم، وأقولك جبت إيه ونسيت إيه</small></span>' + icon('chev', 'chev') + '</a>'
    + '<a class="row tap" href="#recite/' + s.id + '?mode=exam"><span class="ic bg-' + s.color + '">⏱️</span><span class="tx"><b>امتحان تجريبي</b><small>4 أسئلة عشوائية بوقت، والتصحيح في الآخر</small></span>' + icon('chev', 'chev') + '</a>'
    + '<a class="row tap" href="#recite/' + s.id + '?mode=night"><span class="ic bg-' + s.color + '">🌙</span><span class="tx"><b>ليلة الامتحان</b><small>هياكل كل الإجابات في صفحة واحدة</small></span>' + icon('chev', 'chev') + '</a></div>';

  const lockedNote = (n) => !n ? '' : (self.Sub && Sub.who())
    ? '<div class="card mb vipnote"><b>⭐ فيه كمان ' + n + ' سؤال مقالي بإجاباتهم النموذجية للـ VIP</b><div class="note">اللي فوق تجربة ليك. الباقي في باقة VIP.</div><a class="btn sm mt" href="#finals">شوف المراجعات النهائية</a></div>'
    : '<div class="card mb vipnote"><b>⭐ فيه كمان ' + n + ' سؤال مقالي بإجاباتهم النموذجية للمشتركين</b><div class="note">اللي فوق تجربة ليك ببلاش. اشترك ويتفتحلك كل أسئلة المادة.</div><a class="btn sm mt" href="#subscribe">اشترك</a></div>';

  /* ---------- التصحيح: لستة الكلمات المفتاحية بمربعات ---------- */
  function checklist(it, ans) {
    const m = match(ans, it.k);
    return { m, html: '<div class="rc-keys">' + it.k.map((k, i) => '<label class="rc-k' + (m.hit[i] ? ' on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (m.hit[i] ? ' checked' : '') + '><span>' + esc(k) + '</span></label>').join('') + '</div>' };
  }
  const verdict = (ok, n) => { const r = n ? ok / n : 0; return r >= 0.85 ? 'ممتاز 🔥 قفلت السؤال ده' : r >= 0.6 ? 'حلو 👏 ناقصك شوية حاجات' : r >= 0.3 ? 'نص نص 💪 راجع الناقص وجرّب تاني' : 'ولا يهمك 🤍 اقرا الإجابة وجرّب تاني'; };
  function save(it, ok, n) {
    const r = n ? ok / n : 0, st = ST(), o = st[it.id] || { b: 0, l: 0, n: 0 };
    o.l = r; o.b = Math.max(o.b || 0, r); o.n = (o.n || 0) + 1; o.t = Date.now(); st[it.id] = o; Store.save();
    if (App.logDay) App.logDay({ q: 1, ok: r >= 0.6 ? 1 : 0 });
  }
  /* الإملاء بالصوت */
  function mic(btn, ta) {
    if (!SR) { btn.hidden = true; return; }
    let rec = null;
    btn.onclick = () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = 'ar-EG'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) ta.value = (ta.value ? ta.value + ' ' : '') + e.results[i][0].transcript; ta.dispatchEvent(new Event('input')); };
      rec.onend = () => { rec = null; btn.classList.remove('on'); btn.textContent = '🎤 اتكلم'; };
      rec.onerror = () => { toast('الميكروفون مش شغال. اسمح للمتصفح بالميكروفون أو اكتب الإجابة.', 'info'); };
      try { rec.start(); btn.classList.add('on'); btn.textContent = '⏹ خلصت'; haptic(); } catch (x) { rec = null; }
    };
  }

  Router.on('recite', (view, r) => {
    const s = App.S(r.args[0]); if (!s) return Router.go('subjects', { replace: true });
    if (!allowed(s)) return Router.go('subject/' + s.id, { replace: true });
    const lid = r.q.l || '', mode = r.q.mode || '', it = items(s.id, lid);
    header(view, mode === 'exam' ? 'امتحان تجريبي' : mode === 'night' ? 'ليلة الامتحان' : 'سمّعلي 🎤', { back: { to: lid ? 'lesson/' + lid : 'subject/' + s.id, label: lid ? 'الدرس' : s.short } });
    if (!it.open.length) {
      view.insertAdjacentHTML('beforeend', '<div class="empty">' + Char.html('', 80) + '<p>لسه مفيش أسئلة مقالي هنا.</p></div>' + lockedNote(it.locked) + (self.Sub && !Sub.who() ? Sub.wallHTML('اشترك وسمّع كل الأسئلة', 'المشتركين بيسمّعوا كل أسئلة المادة بإجاباتها.') : ''));
      return;
    }
    if (mode === 'night') return night(view, s, it);
    if (mode === 'exam') return exam(view, s, it);
    return drill(view, s, it, lid);
  });

  /* ---------- سمّعلي: سؤال سؤال ---------- */
  function drill(view, s, it, lid) {
    const list = order(it.open), ses = { i: 0, res: [] };
    view.insertAdjacentHTML('beforeend', '<div class="hero">' + Char.html('', 64) + '<div class="bubble">هسألك سؤال سؤال. <b>اكتب أو اتكلم</b> بالإجابة زي ما هتكتبها في الورقة، وأنا أقولك جبت إيه من <b>الكلمات المفتاحية</b> ونسيت إيه 🎤</div></div><div id="rcBox"></div>' + lockedNote(it.locked));
    const box = $('#rcBox', view);
    const show = () => {
      if (ses.i >= list.length) return finish();
      const x = list[ses.i], prev = ST()[x.id];
      box.innerHTML = '<div class="card mb rc"><div class="rc-top"><span class="pill">' + (ses.i + 1) + ' من ' + list.length + '</span>' + (x.star ? '<span class="pill">' + '⭐'.repeat(x.star) + '</span>' : '') + (prev ? '<span class="note">آخر مرة ' + Math.round(prev.l * 100) + '%</span>' : '') + '</div>'
        + '<div class="rc-q">' + esc(x.q) + '</div><div class="note">' + esc(lessonName(x.l)) + '</div>'
        + '<textarea id="rcA" class="rc-ta" rows="6" placeholder="اكتب إجابتك هنا… أو دوس 🎤 واتكلم"></textarea>'
        + '<div class="btns mt"><button class="btn sm tint" id="rcMic">🎤 اتكلم</button><button class="btn sm" id="rcGo">صحّحلي ✓</button><button class="btn sm gray" id="rcSkip">وريني الإجابة</button></div></div>';
      const ta = $('#rcA', box); mic($('#rcMic', box), ta);
      $('#rcGo', box).onclick = () => { if (!ta.value.trim()) { toast('اكتب أو قول الإجابة الأول، أو دوس «وريني الإجابة».', 'info'); ta.focus(); return; } grade(x, ta.value); };
      $('#rcSkip', box).onclick = () => grade(x, '');
      setTimeout(() => ta.focus(), 50);
    };
    const grade = (x, ans) => {
      const c = checklist(x, ans);
      let ok = c.m.ok; const n = x.k.length;
      box.innerHTML = '<div class="card mb rc"><div class="rc-q">' + esc(x.q) + '</div>'
        + '<div class="rc-score"><b id="rcOk">' + ok + '</b> من ' + n + ' <span class="note" id="rcV">' + (ans ? verdict(ok, n) : 'علّم على اللي كنت فاكره') + '</span></div>'
        + '<div class="note">' + (ans ? 'علّمت على اللي لقيته في إجابتك. لو حاجة قلتها بكلام تاني، علّم عليها بإيدك.' : 'علّم بإيدك على الكلمات اللي كنت فاكرها:') + '</div>' + c.html
        + (ans ? '<details class="rc-mine"><summary>إجابتك</summary><div>' + esc(ans) + '</div></details>' : '')
        + '<details class="rc-ans" open><summary>✍️ الإجابة النموذجية</summary><div class="prose">' + md(x.a) + '</div>' + (x.sk ? '<div class="rc-sk">🦴 <b>هيكل الإجابة:</b> ' + esc(x.sk) + '</div>' : '') + '</details>'
        + '<div class="btns mt"><button class="btn sm" id="rcNext">' + (ses.i + 1 < list.length ? 'السؤال اللي بعده ←' : 'خلصت 🎉') + '</button><button class="btn sm gray" id="rcAgain">↻ تاني</button></div></div>';
      $$('.rc-k input', box).forEach(cb => cb.onchange = () => { cb.parentNode.classList.toggle('on', cb.checked); ok = $$('.rc-k input:checked', box).length; $('#rcOk', box).textContent = ok; $('#rcV', box).textContent = verdict(ok, n); });
      $('#rcNext', box).onclick = () => { save(x, ok, n); ses.res.push({ x, ok, n }); ok / n >= 0.85 ? (beep('ok'), haptic('success')) : haptic(); ses.i++; show(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      $('#rcAgain', box).onclick = () => show();
      if (ans) { const miss = x.k.filter((k, i) => !c.m.hit[i]); if (miss.length && miss.length < n) Char.act && Char.act(view.querySelector('.hero .char'), 'think'); }
    };
    const finish = () => {
      const tot = ses.res.reduce((a, r) => a + r.ok, 0), all = ses.res.reduce((a, r) => a + r.n, 0), pct = all ? Math.round(tot / all * 100) : 0;
      const weak = ses.res.filter(r => r.ok / r.n < 0.6);
      box.innerHTML = '<div class="card mb mdl-score"><div class="mdl-big">' + pct + '%</div><div class="note">جبت ' + tot + ' كلمة مفتاحية من ' + all + ' في ' + ses.res.length + ' سؤال</div>'
        + (weak.length ? '<div class="group-h">محتاج تسمّعهم تاني</div><div class="group">' + weak.map(r => '<div class="row noicon"><span class="tx"><b>' + esc(r.x.q) + '</b><small>' + r.ok + ' من ' + r.n + '</small></span></div>').join('') + '</div>' : '<p>كلهم فوق النص 👏</p>')
        + '<div class="btns mt"><button class="btn sm" id="rcRe">↻ سمّعلي الضعيف</button><a class="btn sm gray" href="#subject/' + s.id + '">رجوع للمادة</a></div></div>';
      pct >= 75 && App.confetti && App.confetti(80);
      $('#rcRe', box).onclick = () => { Router.render(); window.scrollTo({ top: 0 }); };
    };
    show();
  }

  /* ---------- امتحان تجريبي: 4 أسئلة عشوائية بوقت ---------- */
  function exam(view, s, it) {
    const pool = it.open.filter(x => x.essay).length >= 4 ? it.open.filter(x => x.essay) : it.open;
    const pick = pool.slice().sort((a, b) => (b.star - a.star) + (Math.random() - 0.5) * 2.2).slice(0, Math.min(4, pool.length));
    const MIN = pick.length * 15; let left = MIN * 60, timer = null;
    view.insertAdjacentHTML('beforeend', '<div class="hero">' + Char.html('', 64) + '<div class="bubble">ده امتحان تجريبي: <b>' + pick.length + ' أسئلة</b> في <b>' + MIN + ' دقيقة</b>. جاوب زي اللجنة بالظبط، وفي الآخر «سلّم» وأنا أصحّحلك 💪</div></div>'
      + '<div class="mdl-bar"><span id="rcT"></span><button class="btn" id="rcSub">سلّم الورقة</button></div>'
      + pick.map((x, i) => '<div class="card mb rc"><div class="rc-top"><span class="pill">سؤال ' + (i + 1) + '</span>' + (x.star ? '<span class="pill">' + '⭐'.repeat(x.star) + '</span>' : '') + '</div><div class="rc-q">' + esc(x.q) + '</div><textarea class="rc-ta" data-i="' + i + '" rows="7" placeholder="اكتب إجابتك…"></textarea><div class="btns mt"><button class="btn sm tint" data-mic="' + i + '">🎤 اتكلم</button></div></div>').join('') + lockedNote(it.locked));
    $$('[data-mic]', view).forEach(b => mic(b, $('textarea[data-i="' + b.dataset.mic + '"]', view)));
    const tick = () => { const el = $('#rcT', view); if (!el || !document.body.contains(el)) return clearInterval(timer); left--; el.innerHTML = '⏱️ <b>' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + '</b>'; if (left <= 0) { clearInterval(timer); toast('الوقت خلص ⏰ هصحّحلك دلوقتي', 'info'); submit(); } };
    timer = setInterval(tick, 1000); tick();
    const submit = () => {
      clearInterval(timer);
      const res = pick.map((x, i) => { const a = $('textarea[data-i="' + i + '"]', view).value, m = match(a, x.k); save(x, m.ok, x.k.length); return { x, a, m }; });
      const tot = res.reduce((s0, r) => s0 + r.m.ok, 0), all = res.reduce((s0, r) => s0 + r.x.k.length, 0), pct = all ? Math.round(tot / all * 100) : 0;
      $$('.rc, .mdl-bar', view).forEach(e => e.remove());
      view.insertAdjacentHTML('beforeend', '<div class="card mb mdl-score"><div class="mdl-big">' + pct + '%</div><div class="note">من الكلمات المفتاحية في ' + res.length + ' أسئلة · ' + verdict(tot, all) + '</div></div>'
        + res.map((r, i) => '<div class="card mb rc"><div class="rc-q">' + (i + 1) + ') ' + esc(r.x.q) + '</div><div class="rc-score"><b>' + r.m.ok + '</b> من ' + r.x.k.length + '</div><div class="rc-keys">' + r.x.k.map((k, j) => '<span class="rc-k' + (r.m.hit[j] ? ' on' : '') + '">' + (r.m.hit[j] ? '✓ ' : '✗ ') + esc(k) + '</span>').join('') + '</div>'
          + (r.a ? '<details class="rc-mine"><summary>إجابتك</summary><div>' + esc(r.a) + '</div></details>' : '') + '<details class="rc-ans"><summary>✍️ الإجابة النموذجية</summary><div class="prose">' + md(r.x.a) + '</div></details></div>').join('')
        + '<div class="btns"><button class="btn sm" id="rcNew">↻ امتحان جديد</button><a class="btn sm gray" href="#recite/' + s.id + '">سمّعلي سؤال سؤال</a></div>');
      pct >= 75 ? (beep('ok'), App.confetti && App.confetti(90)) : beep('bad');
      $('#rcNew', view).onclick = () => { Router.render(); window.scrollTo({ top: 0 }); };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('#rcSub', view).onclick = submit;
  }

  /* ---------- ليلة الامتحان: الأسئلة وهياكلها بس ---------- */
  function night(view, s, it) {
    const by = {}; it.open.forEach(x => (by[x.l] = by[x.l] || []).push(x));
    let h = '<div class="hero">' + Char.html('', 64) + '<div class="bubble">دي <b>هياكل الإجابات</b> بس. بص على كل سؤال وقول العناوين في سرك، ولو وقفت افتح الإجابة. وبعدها نام بدري 😴</div></div>';
    s.lessons.forEach(l => {
      const xs = by[l.id]; if (!xs) return;
      h += '<div class="group-h">' + esc(l.title) + '</div><div class="group">' + xs.map(x => '<details class="row noicon rc-night"><summary><b>' + esc(x.q) + '</b>' + (x.star ? ' ' + '⭐'.repeat(x.star) : '') + '<small>🦴 ' + esc(x.sk || x.k.join(' · ')) + '</small></summary><div class="prose">' + md(x.a) + '</div></details>').join('') + '</div>';
    });
    view.insertAdjacentHTML('beforeend', h + lockedNote(it.locked));
  }
})();
