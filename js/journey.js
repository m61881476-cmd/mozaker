/* مذاكِر — «رحلة المراجعة النهائية»: فيديو ← ملخص ← 20 سؤال تسخين ← سند يلبس لبس الماراثون ويشرح الخطة ← محطات الماراثون (نماذج الـ100 سؤال) */
(function () {
  'use strict';
  const U = self.UI;
  const { $, $$, esc, icon, Store, Router, header, Char, haptic, beep, toast, md } = U;
  const D = () => Store.data;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';

  const J = {
    acc: { summary: 'ac9', warm: 20, teach: ['ac1', 'ac5', 'ac2', 'ac3', 'ac4', 'ac9'], warmNote: 'من التكوين والتوزيع والانضمام والانفصال' },
    mkt: { summary: 'mk9', warm: 20 }, eco: { summary: 'ec9', warm: 20 }, law: { summary: 'lw9', warm: 20 },
    stat: { summary: 'st9', warm: 20 }, prod: { summary: 'pr9', warm: 20 }
  };
  /* الخطوات الظاهرة: المواد اللي ليها شرح بورد متواصل بتبدأ بالسبورة، والباقي بيبدأ بالملخص */
  const vis = cfg => cfg && cfg.teach ? [0, 1, 2, 3] : [1, 2, 3];
  const kind = sid => App.sanadKind ? App.sanadKind(sid) : sid;
  const nModels = s => (s && s.models || []).length;
  const STEPS = [['🎬', 'شرح السبورة'], ['📄', 'الملخص'], ['🔥', 'التسخين'], ['🏃', 'الماراثون']];
  const st = sid => { const d = D(); d.journey = d.journey || {}; return d.journey[sid] || (d.journey[sid] = { done: {}, vt: 0 }); };
  const firstOpen = (R, cfg) => { for (const i of vis(cfg)) if (!R.done[i]) return i; return STEPS.length - 1; };
  const isVip = () => !self.Sub || Sub.vip();
  App.journeyOf = sid => J[sid] || null;

  /* كارت الرحلة (صفحة المادة / المراجعات النهائية / درس المراجعة) */
  App.journeyCard = s => {
    const cfg = J[s.id]; if (!cfg) return '';
    const R = (D().journey || {})[s.id] || { done: {} }, V = vis(cfg), n = V.filter(i => R.done[i]).length;
    return '<a class="card tap jcard mb" href="#journey/' + s.id + '">' + Char.html('', 54)
      + '<span style="flex:1"><b>🏁 رحلة المراجعة النهائية' + (isVip() ? '' : ' <span class="pill">VIP</span>') + '</b>'
      + '<span class="note" style="display:block">' + (cfg.teach ? '🎬 شرح السبورة ← ' : '') + '📄 ملخص ← 🔥 20 سؤال تسخين ← 🏃 ' + (nModels(s) > 1 ? nModels(s) + ' نماذج × 100 سؤال' : 'ماراثون الـ100') + '</span>'
      + '<span class="jdots">' + V.map(i => '<i class="' + (R.done[i] ? 'on' : '') + '">' + (R.done[i] ? '✓' : STEPS[i][0]) + '</i>').join('') + '<small>' + (n === V.length ? 'خلصت الرحلة 🏆' : n ? 'كمّل من الخطوة ' + (n + 1) : 'ابدأ من هنا') + '</small></span></span>'
      + icon('chev', 'chev') + '</a>';
  };

  Router.on('journey', (view, r) => {
    const sid = r.args[0], cfg = J[sid], s = cfg && App.S(sid);
    if (!s) return Router.go('finals', { replace: true });
    header(view, 'رحلة المراجعة النهائية', { back: { to: 'subject/' + sid, label: s.short } });
    if (!isVip() && !(self.Sub && Sub.vipFor(sid))) { view.insertAdjacentHTML('beforeend', Sub.vipWallHTML('رحلة المراجعة النهائية للـ VIP بس', 'الشرح والملخص الشامل و20 سؤال تسخين وماراثون نماذج الـ100 سؤال، كلهم في باقة VIP ⭐')); return; }
    const R = st(sid), V = vis(cfg), open = firstOpen(R, cfg);
    let cur = r.q.s != null ? Math.min(+r.q.s, open) : open; if (!(cur >= V[0])) cur = V[0];
    const go = k => { Router.go('journey/' + sid + '?s=' + k, { replace: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    const done = k => { if (!R.done[k]) { R.done[k] = Date.now(); Store.save(); } };

    let h = '<div class="jsteps" style="--p:' + (Math.min(1, V.filter(i => R.done[i]).length / (V.length - 1)) * 100) + '%">' + V.map(i => { const x = STEPS[i];
      const cls = i === cur ? 'cur' : R.done[i] ? 'done' : i <= open ? '' : 'lock';
      return '<button class="jst ' + cls + '" data-go="' + i + '"' + (cls === 'lock' ? ' aria-disabled="true"' : '') + '><span class="jb">' + (R.done[i] && i !== cur ? '✓' : x[0]) + '</span><small>' + (i === 3 && nModels(s) > 1 ? 'النماذج' : x[1]) + '</small></button>';
    }).join('') + '</div>';
    h += '<div class="jbody" id="jBody"></div>';
    view.insertAdjacentHTML('beforeend', h);
    $$('[data-go]', view).forEach(b => b.onclick = () => { const k = +b.dataset.go; if (k > open) { haptic(); toast('خلّص الخطوة اللي قبلها الأول 🔒', 'lock'); return; } go(k); });
    const body = $('#jBody');
    [stepVideo, stepSummary, stepWarm, stepMarathon][cur](body, { sid, s, cfg, R, go, done });
  });

  /* ---------- 1) شرح سند (البورد) + الفيديو اختياري ---------- */
  /* الدرس اللي بعد ده في الشرح المتواصل (ولو خلصوا: نعلّم الخطوة خلصت) */
  App.journeyNext = (sid, lid) => {
    const cfg = J[sid]; if (!cfg) return null; const t = (cfg.teach || []).filter(id => App.LESSONS[id] && App.Board && App.Board.has(id));
    const i = t.indexOf(lid), nx = t.slice(i + 1).find(Boolean) || null;
    if (!nx) { const R = st(sid), bd = D().board || {}; if (t.every(id => bd[id] && bd[id].done)) { R.done[0] = R.done[0] || Date.now(); Store.save(); } }
    return nx;
  };
  function stepVideo(body, { sid, cfg, R, go, done }) {
    const d = D(), bd = d.board || {}, teach = (cfg.teach || []).filter(id => App.LESSONS[id] && App.Board && App.Board.has(id));
    const fin = id => !!(bd[id] && bd[id].done), n = teach.filter(fin).length, all = n === teach.length;
    const scenes = teach.reduce((a, id) => a + App.Board.count(id), 0), from = teach.find(id => !fin(id)) || teach[0];
    let h = '<div class="jhead"><b>🎬 الخطوة 1: سند بيشرح المنهج كله على السبورة</b><span class="note">' + teach.length + ' دروس · ' + scenes + ' مشهد · بصوت واضح. دوس مرة واحدة واتفرج: القلم بيكتب ويرسم، والدروس بتمشي ورا بعض لوحدها لحد الملخص.</span></div>'
      + '<button class="jplay" id="jPlay"><span class="jp-ic">▶</span><span><b>' + (n ? (all ? 'اتفرج على الشرح تاني' : 'كمّل الشرح من «' + esc(App.LESSONS[from].title) + '»') : 'ابدأ الشرح الكامل') + '</b><small>' + (all ? 'خلصته كله ✅' : n + ' من ' + teach.length + ' دروس خلصت') + '</small></span></button>'
      + '<div class="jteach">' + teach.map((id, i) => {
        const l = App.LESSONS[id], c = App.Board.count(id), b = bd[id] || {}, ok = fin(id), at = ok ? c : Math.min(b.si || 0, c);
        return '<a class="jt' + (ok ? ' done' : at ? ' going' : '') + '" href="#board/' + id + '?j=' + sid + '"><span class="jt-n">' + (ok ? '✓' : i + 1) + '</span><span class="jt-t"><b>' + esc(l.title) + '</b><small>' + (ok ? 'خلصته ✅ · ' : at ? 'وقفت عند مشهد ' + (at + 1) + ' · ' : '') + c + ' مشهد' + (id === 'ac5' ? ' · ⭐ أسئلة الكتاب' : '') + '</small><span class="ms-bar"><i style="width:' + (at / c * 100) + '%"></i></span></span><span class="jt-go">' + (ok ? '↻' : '▶') + '</span></a>';
      }).join('') + '</div>'
      + tip(all ? 'برافو! 🎉 خلصت شرح المنهج كله. دوس <b>«التالي»</b> ونروح للملخص الشامل 📄' : 'دوس <b>«ابدأ»</b> وسيبني أشرح. ولو عايز درس معيّن دوس عليه.')
      + '<button class="btn block jnext' + (all ? ' pulse' : '') + '" id="jNext"' + (all ? '' : ' disabled') + '>التالي ← الملخص 📄</button>'
      + (all ? '' : '<p class="note center" id="jHint">🔒 الزرار هيتفتح لما الشرح يخلص</p>');
    body.innerHTML = h;
    if (all && !R.done[0]) { done(0); setTimeout(() => { App.confetti && App.confetti(60); beep('done'); }, 300); }
    $('#jPlay').onclick = () => { haptic(); App.Board.NV && App.Board.NV.unlock(); Router.go('board/' + (all ? teach[0] : from) + '?j=' + sid + '&auto=1'); };
    $('#jNext').onclick = () => { done(0); go(1); };
    setTimeout(() => { const c = $('.jtip .char'); if (c) { App.sanadDress && App.sanadDress(c, App.sanadKind ? App.sanadKind(sid) : sid); App.Props && App.Props.put(c, 'stick'); } }, 100);
  }

  /* ---------- 2) الملخص ---------- */
  function stepSummary(body, { sid, cfg, R, go, done }) {
    const l = App.LESSONS[(App.S(sid) && App.S(sid).final) || cfg.summary];
    body.innerHTML = '<div class="jhead"><b>📄 الخطوة ' + (vis(cfg).indexOf(1) + 1) + ': ملخص المراجعة النهائية</b><span class="note">اقرا للآخر بهدوء، الأرقام دي هي اللي هتشوفها في الامتحان.</span></div>'
      + (l && l.summary ? '<article class="card prose">' + md(l.summary) + '</article>' : '<div class="empty">الملخص لسه بيتحمّل…</div>')
      + '<div id="jEnd"></div>'
      + tip('خلصت الملخص؟ يلا نسخّن بـ <b>20 سؤال</b> على كل الدروس 🔥')
      + '<button class="btn block jnext" id="jNext"' + (R.done[1] ? '' : ' disabled') + '>التالي ← 20 سؤال تسخين 🔥</button><p class="note center" id="jHint">' + (R.done[1] ? '' : '🔒 انزل لآخر الملخص والزرار يتفتح') + '</p>';
    const nx = $('#jNext');
    const unlock = () => { if (!nx.disabled) return; nx.disabled = false; nx.classList.add('pulse'); $('#jHint').textContent = 'كده تمام 👌'; };
    if ('IntersectionObserver' in self) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { unlock(); io.disconnect(); } }); io.observe($('#jEnd')); } else unlock();
    nx.onclick = () => { done(1); go(2); };
  }

  /* ---------- 3) التسخين: 20 سؤال ---------- */
  function stepWarm(body, { sid, cfg, R, go }) {
    const w = R.warm;
    body.innerHTML = '<div class="jhead"><b>🔥 الخطوة ' + (vis(cfg).indexOf(2) + 1) + ': تسخين بـ ' + cfg.warm + ' سؤال</b><span class="note">من الأسئلة المتوقعة ⭐ على كل الفصول، بتصحيح فوري وشرح لكل سؤال.</span></div>'
      + '<div class="card jwarm">' + Char.html('', 70) + '<div><b>قبل الماراثون لازم نسخّن 💪</b><div class="note">' + cfg.warm + ' سؤال متلخبطين ' + (cfg.warmNote || 'من كل فصول ' + esc(App.S(sid).name)) + '. لو غلطت، دوس <b>«🎬 اشرحلي على البورد»</b> وأنا أشرحهولك بالعصاية.</div>'
      + (w ? '<div class="jscore">آخر تسخين: <b>' + w.ok + ' من ' + w.n + '</b> (' + Math.round(w.ok / w.n * 100) + '%)</div>' : '') + '</div></div>'
      + '<button class="btn block" id="jWarm">' + icon('play') + (w ? 'سخّن تاني (' + cfg.warm + ' سؤال)' : 'ابدأ التسخين (' + cfg.warm + ' سؤال)') + '</button>'
      + (R.done[2] ? '<button class="btn block green mt jnext pulse" id="jNext">التالي ← ' + (nModels(App.S(sid)) > 1 ? 'النماذج النهائية 🏃' : 'ماراثون الـ100 🏃') + '</button>' : '<p class="note center mt">🔒 الماراثون بيتفتح لما تخلص التسخين</p>');
    $('#jWarm').onclick = () => { haptic(); let qs = App.pickQuestions([sid], null, cfg.warm, true, 'all'); if (qs.length < cfg.warm) qs = App.pickQuestions([sid], null, cfg.warm, false, 'all'); if (!qs.length) return toast('مفيش أسئلة لسه'); App.startQuiz(qs, 'practice', { sel: [sid], sc: 'all', journey: sid }); };
    const nx = $('#jNext'); if (nx) nx.onclick = () => go(3);
    setTimeout(() => { const c = $('.jwarm .char'); c && App.sanadDress && App.sanadDress(c, kind(sid)); c && Char.act(c, 'fire'); }, 200);
  }
  /* لما التسخين يخلص: نسجّل النتيجة ونفتح الماراثون */
  const prevFinish = App.onQuizFinish;
  App.onQuizFinish = QZ => {
    try { if (QZ && QZ.meta && QZ.meta.journey) { const R = st(QZ.meta.journey); R.warm = { ok: QZ.qs.filter(x => x.res && x.res.ok).length, n: QZ.qs.length, at: Date.now() }; R.done[2] = R.done[2] || Date.now(); Store.save(); } } catch (e) {}
    if (prevFinish) return prevFinish(QZ);
  };
  App.journeyResultHTML = QZ => QZ.meta && QZ.meta.journey ? '<a class="card tap jresult mb" href="#journey/' + QZ.meta.journey + '?s=3">' + Char.html('', 58) + '<span style="flex:1"><b>🔥 خلصت التسخين!</b><span class="note" style="display:block">سند مستنيك عشان يجهّزك لـ <b>ماراثون الـ100 سؤال</b> 🏃</span></span><span class="btn sm">يلا ←</span></a>' : '';

  /* ---------- 4) الماراثون: سند يلبس ويشرح الخطة ---------- */
  const IDLE = ['hop', 'spin', 'dance', 'moon', 'bow', 'stretch', 'nod', 'cheer', 'bigjump', 'djump', 'wiggle', 'squash', 'roll', 'cart', 'headbang', 'tiptoe', 'run', 'slide', 'bounce', 'fist', 'clap', 'think', 'salute', 'laugh', 'love', 'fire', 'rocket', 'float', 'magic', 'wobble', 'jelly', 'swing', 'pend', 'rubber', 'tada', 'heart', 'flash', 'zoom', 'pop', 'kick', 'pushup', 'karate', 'robot', 'twist', 'bigspin', 'victory', 'drum', 'guitar', 'juggle', 'wave', 'shuffle', 'bunny', 'ninja', 'flip'];
  const TAPS = ['هيه! 😄 أنا جاهز للماراثون', 'خلي بالك من فائدة المسحوبات 😉 الشهور لآخر السنة', 'المخصص بعد المعدوم، متنساش 🛟', 'التقدير بالنسبة القديمة دايمًا 🏷️', 'قرض الشريك مش في حساب التوزيع 🤝', 'يلا بينا! 🏃💨', 'أنا بحب المحاسبة 🧾💕', 'دوس عليا تاني وأعملك حركة جديدة 🤸'];
  const TAPS_ALL = ['هيه! 😄 أنا جاهز للماراثون', 'ابدأ بالنموذج الأول وبعده التاني 🥇🥈', 'اقرا السؤال للآخر قبل ما تختار 👀', 'الصح والخطأ: كلمة واحدة بتقلب العبارة ⚠️', 'يلا بينا! 🏃💨', 'دوس عليا تاني وأعملك حركة جديدة 🤸'];
  const SCRIPT = (n, cfg, k) => [
    { say: 'استنى استنى! ✋ ' + n + '…', mv: 'pop', fx: '❗' },
    { say: 'كده إنت ' + (cfg && cfg.teach ? 'اتفرجت على شرحي على السبورة 🎬، و' : '') + 'قريت ملخص المراجعة النهائية 📄، وسخّنت بـ 20 سؤال 🔥', mv: 'clap', fx: '👏' },
    { say: 'يعني جسمك سخن ومخك صاحي… بس اللي جاي أكبر 😤', mv: 'stretch' },
    { say: 'ثانية واحدة… هغيّر هدومي وألبس لبس الماراثون 🏃', cos: 'run' },
    { say: 'تاداا! 🎽 دلوقتي لازم تجهّز نفسك… عشان داخلين <b>ماراثون الـ100 سؤال</b> 💪', mv: 'tada', fx: '🎊' },
    { say: '📋 <b>الخطة:</b> قدامك <b>' + k + ' نماذج نهائية</b>، <b>كل نموذج 100 سؤال</b> بالظبط زي الامتحان، والتصحيح في الآخر', mv: 'think', fx: '🤔' },
    { say: '🥇 ابدأ بـ <b>النموذج الأول</b>، وبعده <b>النموذج الثاني</b>. كل النماذج مفتوحة ليك دلوقتي', mv: 'magic', fx: '✨' },
    { say: '🧠 النماذج معمولة بعقل الدكتور وشكل امتحانه: الأسئلة المتوقعة وأسئلة الدكتور نفسه. اللي يقفلها كلها يدخل الامتحان وهو شايف كل الأشكال', mv: 'rocket', fx: '🚀' },
    { say: '🧑‍🏫 وبعد التصحيح، أي سؤال مش فاهمه دوس «اشرحلي على البورد» وأنا أشرحهولك بالعصاية خطوة خطوة', mv: 'salute', fx: '🫡' },
    { say: 'وكل ما تجاوب هتلاقيني بجري جنبك على التراك 🏃 لحد خط النهاية 🏁', mv: 'run', fx: '💨' },
    { say: 'جاهز؟ 🔥', mv: 'fist', fx: '💪', count: true }
  ];
  function stepMarathon(body, { sid, s, cfg, R, done }) {
    const d = D(), name = (d.name || '').split(' ')[0];
    body.innerHTML = '<div class="jhead"><b>🏃 الخطوة ' + (vis(cfg).indexOf(3) + 1) + ': ' + (nModels(s) > 1 ? 'النماذج النهائية' : 'ماراثون الـ100') + '</b><span class="note">سند عايز يقولك حاجة مهمة قبل ما تبدأ…</span></div>'
      + '<div class="jstage" id="jStage"><div class="jsun"></div><div class="jcloud c1"></div><div class="jcloud c2"></div><div class="jlane"><i></i><i></i><i></i><i></i><i></i></div><span class="jfinish">🏁</span>'
      + '<div class="jbub" id="jBub" aria-live="polite"></div><div class="stg" id="jS"><button class="stg-c" aria-label="سند">' + Char.html('', 150) + '</button></div><div class="jcount" id="jCnt"></div></div>'
      + '<div class="jctl"><button class="chip" id="jSkip">⏭ تخطّي الكلام</button><button class="chip" id="jReplay">↻ سند يعيد</button><button class="chip" id="jVoice"></button></div>'
      + '<div id="jPlan" class="jplan" hidden></div>';
    const S = $('#jS'), C = $('.stg .char', body), bub = $('#jBub');
    if (App.sanadDress) App.sanadDress(C, kind(sid));
    let tok = 0, idleT = 0, voice = d.settings.jVoice !== false && !!(App.Board && App.Board.Voice && App.Board.Voice.usable && App.Board.Voice.usable());
    const alive = () => document.body.contains(S);
    const vBtn = () => { const b = $('#jVoice'); if (b) b.textContent = voice ? '🔊 صوت سند شغال' : '🔇 صوت سند مقفول'; };
    vBtn();
    $('#jVoice').onclick = () => { voice = !voice; d.settings.jVoice = voice; Store.save(); vBtn(); if (!voice && App.Board) App.Board.Voice.stop(); };
    function move(k) {
      if (reduced()) return; const c = S.className.split(' ').filter(x => !/^mv/.test(x)); S.className = c.join(' '); void S.offsetWidth; S.classList.add('mv', 'mv-' + k);
      clearTimeout(move.t); move.t = setTimeout(() => S.classList.remove('mv', 'mv-' + k), 2000);
    }
    async function say(html, my) {
      bub.classList.remove('in'); void bub.offsetWidth; bub.innerHTML = ''; bub.classList.add('in');
      const txt = html.replace(/<[^>]+>/g, ''), ms = Math.max(1500, txt.length * 55);
      let shown = 0; const t0 = performance.now();
      const p1 = new Promise(res => { const tick = () => { if (my !== tok) return res(); const k = Math.min(txt.length, Math.round((performance.now() - t0) / 28)); if (k !== shown) { shown = k; bub.textContent = txt.slice(0, k); } if (k >= txt.length) { bub.innerHTML = html; res(); } else requestAnimationFrame(tick); }; tick(); });
      const p2 = voice && App.Board ? App.Board.Voice.say(App.Board.speakable(txt), 1.05).catch(() => {}) : wait(ms);
      C.classList.add('talk'); await Promise.all([p1, Promise.race([p2, wait(ms + 6000)])]); C.classList.remove('talk');
    }
    async function change(k) {
      if (reduced()) { App.sanadDress(C, k); return; }
      S.classList.add('chg'); const p = document.createElement('span'); p.className = 'puff big'; p.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><b>✨</b>'; S.appendChild(p); haptic();
      await wait(450); App.sanadDress(C, k); await wait(550); S.classList.remove('chg'); p.remove(); Char.fx(C, '🎽'); beep('ok');
    }
    async function countdown(my) {
      const el = $('#jCnt');
      for (const n of ['3', '2', '1', 'انطلق! 🏁']) { if (my !== tok) return; el.textContent = n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); beep(n.length > 1 ? 'done' : 'tick'); haptic(); move(n.length > 1 ? 'rocket' : 'squash'); await wait(850); }
      el.textContent = ''; $('#jStage').classList.add('go'); App.confetti && App.confetti(120);
    }
    async function run(full) {
      const my = ++tok; clearInterval(idleT); $('#jStage').classList.remove('go'); $('#jPlan').hidden = !full ? false : true;
      if (full) App.sanadDress(C, kind(sid));
      const lines = full ? SCRIPT(name ? 'يا ' + name : 'يا بطل', cfg, nModels(s)) : [{ say: 'أهلًا بيك تاني في الماراثون 🏃 محطاتك تحت، كمّل!', mv: 'wave', fx: '👋' }];
      if (!full && (C.dataset.cos || '') !== 'run') App.sanadDress(C, 'run');
      for (const L of lines) {
        if (my !== tok || !alive()) return;
        if (L.cos) { const p = say(L.say, my); await wait(900); await change(L.cos); await p; }
        else { if (L.mv) move(L.mv); if (L.fx) Char.fx(C, L.fx); await say(L.say, my); }
        if (my !== tok) return;
        if (L.count) await countdown(my);
        await wait(350);
      }
      if (my !== tok || !alive()) return;
      showPlan(); idle();
    }
    function idle() {
      clearInterval(idleT);
      idleT = setInterval(() => { if (!alive()) return clearInterval(idleT); if (document.hidden) return; move(IDLE[Math.floor(Math.random() * IDLE.length)]); }, 3200);
    }
    function showPlan() {
      done(3); const P = $('#jPlan'); P.hidden = false; P.innerHTML = planHTML(s); P.classList.add('in');
      $$('[data-soon]', P).forEach(b => b.onclick = () => { haptic(); toast('النموذج ده لسه مانزلش 🔒 هيوصلك في الأخبار أول ما ينزل', 'lock'); });
      bub.innerHTML = 'محطات الماراثون تحت 👇 اختار نموذج وابدأ!'; S.classList.add('ready');
    }
    $('.stg-c', body).onclick = () => { haptic(); const k = IDLE[Math.floor(Math.random() * IDLE.length)]; move(k); Char.fx(C, ['⭐', '💪', '🔥', '✨', '🎉'][Math.floor(Math.random() * 5)]); bub.classList.remove('in'); void bub.offsetWidth; const T = sid === 'acc' ? TAPS : TAPS_ALL; bub.textContent = T[Math.floor(Math.random() * T.length)]; bub.classList.add('in'); };
    $('#jSkip').onclick = () => { tok++; if (App.Board) App.Board.Voice.stop(); App.sanadDress(C, 'run'); C.classList.remove('talk'); $('#jCnt').textContent = ''; showPlan(); idle(); };
    $('#jReplay').onclick = () => { if (App.Board) App.Board.Voice.stop(); run(true); };
    setTimeout(() => run(!R.done[3]), 500);
  }
  function planHTML(s) {
    const ms = (s.models || []), dm = D().models || {};
    let h = '<div class="jplan-h">🗺️ خطة الماراثون</div><div class="jpts">'
      + '<div><b>💯</b><span>كل نموذج <b>100 سؤال</b> (أ) (ب) (ج) (د) والتصحيح في الآخر زي الامتحان</span></div>'
      + '<div><b>📦</b><span><b>' + (ms.length === 2 ? 'نموذجين' : ms.length + ' نماذج') + '</b> كلهم مفتوحين: ابدأ بالأول وبعده التاني</span></div>'
      + '<div><b>🎬</b><span>بعد التصحيح: <b>«اشرحلي على البورد»</b> لأي سؤال</span></div>'
      + '<div><b>🏅</b><span>90% فأكتر = ميدالية دهب 🥇، 75% فضة 🥈، 50% برونز 🥉</span></div></div>'
      + '<div class="jplan-h">🏁 محطات الماراثون</div><div class="mstations">';
    const locked = ms.filter(m => App.modelOpen && !App.modelOpen(s, m));
    ms.filter(m => !locked.includes(m)).forEach((m, i) => {
      const r = dm[m.id], n = m.n || m.qs.length, a = r ? Object.keys(r.a || {}).length : 0, pct = r && r.done ? Math.round(r.best / n * 100) : 0;
      const medal = r && r.done ? (pct >= 90 ? '🥇' : pct >= 75 ? '🥈' : pct >= 50 ? '🥉' : '🎽') : '';
      const sub = r && r.done ? 'أحسن نتيجة ' + r.best + ' من ' + n + ' · ' + pct + '%' : a ? 'جاوبت ' + a + ' من ' + n + ' · كمّل من مكانك' : n + ' سؤال · ابدأ';
      h += '<a class="mstation' + (r && r.done ? ' done' : a ? ' going' : '') + '" href="#model/' + s.id + '/' + m.id + '"><span class="ms-n">' + (i + 1) + '</span><span class="ms-t"><b>' + esc(m.title.replace(/\s*\(.*\)$/, '')) + '</b><small>' + esc(sub) + '</small><span class="ms-bar"><i style="width:' + (r && r.done ? 100 : a / n * 100) + '%"></i></span></span><span class="ms-m">' + (medal || '▶') + '</span></a>';
    });
    const open = ms.length - locked.length;
    locked.forEach((m, i) => { h += '<button class="mstation soon" data-soon="1"><span class="ms-n">' + (open + i + 1) + '</span><span class="ms-t"><b>' + esc(m.title.replace(/\s*\(.*\)$/, '')) + ' 🔒</b><small>بينزل أول بأول… هقولك أول ما ينزل 🔔</small></span><span class="ms-m">⏳</span></button>'; });
    if (false) h += '<div class="mstation soon"><span class="ms-n">' + (ms.length + 1) + '</span><span class="ms-t"><b>النموذج الجاي 🔒</b><small>بينزل أول بأول… هقولك أول ما ينزل 🔔</small></span><span class="ms-m">⏳</span></div>';
    h += '</div>';
    return h;
  }
  function tip(html) { return '<div class="jtip">' + Char.html('', 44) + '<div class="bubble" id="jTip">' + html + '</div></div>'; }
  function sayTip(t, mood) { const b = $('#jTip'); if (b) b.innerHTML = t; const c = $('.jtip .char'); c && Char.act(c, mood || 'happy'); }
})();
